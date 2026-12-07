const assert = require("assert");
const L = require("./logic.js");
const close = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} vs ${b}`);
close(L.realReturn(10, 6), (1.10 / 1.06 - 1) * 100);
close(L.realReturn(6, 6), 0);
assert(L.realReturn(4, 6) < 0);
close(L.cagr(100, 200, 10), 7.1773, 1e-3);
close(L.cagr(100, 100, 5), 0);
close(L.futureValue(1000, 10, 2), 1210);
close(L.purchasingPower(1210, 10, 2), 1000);
close(L.doublingYears(7.1773), 10, 1e-3);
close(L.rule72(8), 9);
close(L.priceAfter(100, 5, 1), 105);
// 4 percent inflation at home vs 2 percent abroad weakens the home currency by about 2 percent a year
close(L.pppRate(80, 4, 2, 1), 80 * 1.04 / 1.02, 1e-9);
close(L.catchUpYears(1000, 7, 2000, 2), Math.log(2) / (Math.log(1.07) - Math.log(1.02)), 1e-9);
assert(Number.isNaN(L.catchUpYears(1000, 2, 2000, 2)));
console.log("all economics tests passed");
