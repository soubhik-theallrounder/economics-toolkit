const assert = require("assert");
const G = require("./game.js");

function play(seed, policyFn, diff = "Normal") {
  const rng = G.makeRng(seed); let s = G.newGame(seed, diff);
  while (!s.over) { const ev = G.drawEvent(rng, s); s = G.step(s, policyFn(s), ev, rng); }
  return s;
}
const taylor = s => ({ rate: G.taylorRate(s), tax: 20, spend: 28 });
const reckless = () => ({ rate: 0, tax: 12, spend: 36 });
const austerity = () => ({ rate: 12, tax: 32, spend: 20 });

// determinism
assert.deepStrictEqual(play(7, taylor).history, play(7, taylor).history);
assert.notDeepStrictEqual(play(7, taylor).history.map(h => h.infl), play(8, taylor).history.map(h => h.infl));

// direction checks from the same starting point and the same random draws
const base = G.newGame(1);
const one = pol => G.step(base, pol, null, G.makeRng(5));
assert(one({ rate: 10, tax: 20, spend: 28 }).gap < one({ rate: 3, tax: 20, spend: 28 }).gap, "higher rates cool demand");
assert(one({ rate: 6, tax: 20, spend: 34 }).gap > one({ rate: 6, tax: 20, spend: 24 }).gap, "spending lifts demand");
assert(one({ rate: 6, tax: 26, spend: 28 }).gap < one({ rate: 6, tax: 16, spend: 28 }).gap, "taxes cool demand");
assert(one({ rate: 6, tax: 14, spend: 34 }).debt > one({ rate: 6, tax: 26, spend: 22 }).debt, "deficits add debt");
assert(one({ rate: 1, tax: 20, spend: 28 }).infl > one({ rate: 11, tax: 20, spend: 28 }).infl, "low rates mean more inflation");

// events work and decay
const oil = G.EVENTS.find(e => e.id === "oil");
const shocked = G.step(base, { rate: 6, tax: 20, spend: 28 }, oil, G.makeRng(5));
const calm = G.step(base, { rate: 6, tax: 20, spend: 28 }, null, G.makeRng(5));
assert(shocked.infl > calm.infl);

// bounds hold for every quarter of many runs
for (let seed = 1; seed <= 40; seed++) for (const pol of [taylor, reckless, austerity]) {
  const s = play(seed, pol);
  for (const h of s.history) {
    assert(h.approval >= 0 && h.approval <= 100); assert(h.score >= 0 && h.score <= 100);
    assert(h.unemp >= 2 && h.unemp <= 20); assert(h.infl >= -1 && Number.isFinite(h.debt));
  }
  assert(s.q <= G.QUARTERS);
}

// skill matters: sensible policy beats the extremes on average
const avg = pol => { let t = 0; for (let seed = 1; seed <= 60; seed++) t += G.finalScore(play(seed, pol)); return t / 60; };
const a = avg(taylor), b = avg(reckless), c = avg(austerity);
assert(a > b + 10, `taylor ${a} vs reckless ${b}`); assert(a > c + 10, `taylor ${a} vs austerity ${c}`);
assert(a > 55, "a sensible player should do well, got " + a);
// a sensible player is rarely voted out
let out = 0; for (let seed = 1; seed <= 60; seed++) if (play(seed, taylor).outcome === "removed") out++;
assert(out <= 6, "taylor voted out " + out);
// recklessness usually ends badly
let rOut = 0; for (let seed = 1; seed <= 60; seed++) if (play(seed, reckless).outcome === "removed") rOut++;
assert(rOut > out, "reckless voted out " + rOut);

// ranks and seeds
assert.strictEqual(G.rank(90, "full term"), "Master Steward"); assert.strictEqual(G.rank(90, "removed"), "Removed from office");
assert.strictEqual(G.seedFromDate(new Date("2026-12-07T10:00:00Z")), 20261207);
console.log("all game tests passed", { taylor: a.toFixed(1), reckless: b.toFixed(1), austerity: c.toFixed(1), taylorVotedOut: out, recklessVotedOut: rOut });
