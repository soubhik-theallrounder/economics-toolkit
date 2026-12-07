// "Run the Economy": a small macro simulation. You set the policy rate, tax and spending for 20 quarters.
// Simplified textbook relationships: IS curve, Phillips curve, Okun's law and debt dynamics.
// Browser and node compatible. No dependencies.

const TARGET_INFLATION = 4, NEUTRAL_REAL_RATE = 1.5, BASE_TAX = 20, BASE_SPEND = 28, POTENTIAL = 6;
const QUARTERS = 20;

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  rnd.gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  return rnd;
}

const EVENTS = [
  { id: "oil", title: "Oil price spike", text: "Crude jumps and fuel costs ripple through the economy. A supply shock pushes inflation up and growth down at the same time.", lesson: "Supply shocks are hard: raising rates fights the inflation but deepens the slowdown.", demand: -0.4, supply: 1.4 },
  { id: "recession", title: "Global recession", text: "Exports collapse as the world slows down.", lesson: "A demand shock. Cutting rates or spending more can cushion it.", demand: -2.2, supply: -0.2 },
  { id: "tech", title: "Tech and investment boom", text: "New investment lifts both demand and the economy's productive capacity.", lesson: "A boom is welcome, but a hot economy can overheat, so watch inflation.", demand: 1.6, supply: 0, potential: 0.3 },
  { id: "monsoon", title: "Failed monsoon", text: "Food prices surge after a poor harvest.", lesson: "Food shocks lift headline inflation even when demand is weak.", demand: -0.4, supply: 1.0 },
  { id: "banking", title: "Banking scare", text: "Lenders turn cautious and credit dries up.", lesson: "Credit crunches hit demand hard. Policy needs to lean against it.", demand: -1.6, supply: 0 },
  { id: "inflow", title: "Foreign capital surge", text: "Investors pour money in, boosting spending and the currency.", lesson: "Strong inflows cool imported inflation but can overheat demand.", demand: 1.2, supply: -0.5 },
];

function newGame(seed, difficulty = "Normal") {
  return {
    seed, difficulty, q: 0, gap: 0, infl: 4.5, unemp: 6.0, growth: 6.0, debt: 55, approval: 60,
    rate: 6, tax: BASE_TAX, spend: BASE_SPEND, demandShock: 0, supplyShock: 0, potential: POTENTIAL,
    over: false, outcome: null, scores: [], history: [], eventsSeen: 0, maxRateMove: 0, shocksSurvived: 0,
  };
}

// Plain English drivers for the quarter, so the player learns what moved things
function explain(prev, cur, p, ev) {
  const notes = [];
  const realRate = p.rate - (0.5 * prev.infl + 0.5 * TARGET_INFLATION);
  if (realRate > 3) notes.push("Real interest rates are high, which holds spending back.");
  else if (realRate < 0) notes.push("Real interest rates are negative, which encourages borrowing and spending.");
  if (p.spend - p.tax > 10) notes.push("A big budget deficit is adding demand and debt.");
  if (p.tax > 24) notes.push("High taxes are squeezing household spending.");
  if (cur.gap > 1.5) notes.push("The economy is running hot, which feeds inflation.");
  if (cur.gap < -1.5) notes.push("There is spare capacity, so unemployment is rising and prices are cooling.");
  if (cur.infl > 7) notes.push("Inflation is well above target, and people expect it to stay high.");
  if (ev) notes.push(ev.lesson);
  return notes.slice(0, 3);
}

function step(state, policy, event, rng) {
  const hard = state.difficulty === "Hard" ? 1.6 : state.difficulty === "Easy" ? 0.6 : 1;
  const s = { ...state, history: state.history.slice(), scores: state.scores.slice() };
  const p = {
    rate: Math.min(12, Math.max(0, policy.rate)), tax: Math.min(32, Math.max(12, policy.tax)), spend: Math.min(36, Math.max(20, policy.spend)),
  };
  s.maxRateMove = Math.max(s.maxRateMove, Math.abs(p.rate - state.rate));
  const dShock = state.demandShock * 0.5 + (event ? event.demand : 0);
  const sShock = state.supplyShock * 0.5 + (event ? event.supply : 0);
  if (event && event.potential) s.potential = state.potential + event.potential;
  const expected = 0.5 * state.infl + 0.5 * TARGET_INFLATION;
  const realRate = p.rate - expected;
  let gap = 0.6 * state.gap - 0.30 * (realRate - NEUTRAL_REAL_RATE) + 0.25 * (p.spend - BASE_SPEND) - 0.20 * (p.tax - BASE_TAX) + dShock + 0.25 * hard * rng.gauss();
  gap = Math.min(6, Math.max(-8, gap));
  let infl = 0.6 * state.infl + 0.4 * TARGET_INFLATION + 0.25 * gap + sShock + 0.2 * hard * rng.gauss();
  infl = Math.max(-1, infl);
  const unemp = Math.min(20, Math.max(2, 0.7 * state.unemp + 0.3 * (6 - 0.7 * gap)));
  const growth = s.potential + 0.7 * gap + 0.4 * (gap - state.gap);
  const debt = Math.max(0, state.debt + (p.spend - p.tax) / 4 + state.debt * (p.rate - (growth + infl)) / 400);
  const target = 70 - 6 * Math.max(0, infl - 5) - 8 * Math.max(0, infl - 8) - 4 * Math.max(0, 2 - infl) - 6 * Math.max(0, unemp - 6) - 0.35 * Math.max(0, debt - 70) + 0.5 * (p.spend - BASE_SPEND) - 0.7 * (p.tax - BASE_TAX);
  const approval = Math.min(100, Math.max(0, 0.7 * state.approval + 0.3 * target));
  const qScore = Math.min(100, Math.max(0, 100 - 14 * Math.abs(infl - TARGET_INFLATION) - 7 * Math.max(0, unemp - 6) - 2 * Math.max(0, 5 - unemp) - 0.3 * Math.max(0, debt - 60) - 3 * Math.abs(gap)));
  Object.assign(s, { q: state.q + 1, gap, infl, unemp, growth, debt, approval, rate: p.rate, tax: p.tax, spend: p.spend, demandShock: dShock, supplyShock: sShock });
  if (event) { s.eventsSeen++; if (approval > 45) s.shocksSurvived++; }
  s.scores.push(qScore);
  s.history.push({ q: s.q, infl, unemp, growth, debt, approval, gap, rate: p.rate, score: qScore, event: event ? event.title : null, notes: explain(state, s, p, event) });
  if (approval < 15) { s.over = true; s.outcome = "removed"; }
  else if (s.q >= QUARTERS) { s.over = true; s.outcome = "full term"; }
  return s;
}

function drawEvent(rng, state) {
  if (state.q === 0) return null;
  const chance = state.difficulty === "Hard" ? 0.5 : state.difficulty === "Easy" ? 0.25 : 0.38;
  if (rng() > chance) return null;
  return EVENTS[Math.floor(rng() * EVENTS.length)];
}

function finalScore(s) {
  if (!s.scores.length) return 0;
  const avg = s.scores.reduce((a, b) => a + b, 0) / s.scores.length;
  const completion = s.scores.length / QUARTERS;
  return Math.round(avg * completion + (s.outcome === "full term" ? 10 : 0) * (avg / 100));
}
function rank(score, outcome) {
  if (outcome === "removed") return "Removed from office";
  return score >= 80 ? "Master Steward" : score >= 65 ? "Seasoned Economist" : score >= 50 ? "Steady Hand" : score >= 35 ? "Rookie Economist" : "Chaos Agent";
}
function achievements(s) {
  const out = [], last = s.history[s.history.length - 1];
  if (!last || s.outcome !== "full term") return out;
  if (last.infl >= 3 && last.infl <= 5 && last.unemp < 7) out.push(["Soft landing", "Finished with inflation near target and low unemployment."]);
  if (last.debt < 60) out.push(["Debt hawk", "Ended with debt under 60% of GDP."]);
  if (last.approval > 70) out.push(["Crowd favourite", "Finished with public support above 70."]);
  if (s.eventsSeen >= 3 && s.shocksSurvived === s.eventsSeen) out.push(["Crisis manager", "Kept public support healthy through every shock."]);
  if (s.maxRateMove <= 1.0) out.push(["Steady as she goes", "Never moved the policy rate more than one point in a quarter."]);
  if (Math.max(...s.history.map(h => h.infl)) < 7) out.push(["Price guardian", "Inflation never passed 7 percent."]);
  return out;
}
// A rule of thumb central bankers use: lean against inflation and the output gap
function taylorRate(s) { return Math.min(12, Math.max(0, s.infl + NEUTRAL_REAL_RATE + 0.5 * (s.infl - TARGET_INFLATION) + 0.5 * s.gap)); }

function seedFromDate(d) { const t = d.toISOString().slice(0, 10).replace(/-/g, ""); return parseInt(t, 10); }

if (typeof module !== "undefined") module.exports = { makeRng, newGame, step, drawEvent, finalScore, rank, achievements, taylorRate, seedFromDate, EVENTS, QUARTERS, TARGET_INFLATION };
