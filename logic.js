// Everyday economics calculators. No dependencies.
const realReturn = (nominalPct, inflationPct) => ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
const cagr = (start, end, years) => (Math.pow(end / start, 1 / years) - 1) * 100;
const futureValue = (amount, ratePct, years) => amount * Math.pow(1 + ratePct / 100, years);
const purchasingPower = (amount, inflationPct, years) => amount / Math.pow(1 + inflationPct / 100, years);
const doublingYears = ratePct => Math.log(2) / Math.log(1 + ratePct / 100);
const rule72 = ratePct => 72 / ratePct;
const priceAfter = (price, inflationPct, years) => price * Math.pow(1 + inflationPct / 100, years);
// Relative PPP: expected exchange rate change from inflation differences
const pppRate = (spot, domesticInflPct, foreignInflPct, years) =>
  spot * Math.pow((1 + domesticInflPct / 100) / (1 + foreignInflPct / 100), years);
// Years for a lower income country to catch up if it grows faster
function catchUpYears(gdpA, growthA, gdpB, growthB) {
  if (growthA <= growthB || gdpA >= gdpB) return NaN;
  return Math.log(gdpB / gdpA) / (Math.log(1 + growthA / 100) - Math.log(1 + growthB / 100));
}
// Real value of a loan or deposit: what you really earn or pay after inflation
const realRate = realReturn;
if (typeof module !== "undefined") module.exports = { realReturn, cagr, futureValue, purchasingPower, doublingYears, rule72, priceAfter, pppRate, catchUpYears, realRate };
