/* Arithmetic behind the newer labs, the home page and the Big Picture. Pure functions, tested by tools/test_core.js.
   C.M holds measured numbers; the test compares each of them with tools/measurements/results.json. */
(function (root) {
  'use strict';
  var C = {}, M = Math;
  C.M = {
    lanes: [1, 4, 8, 16], names: ['one oar', 'four oars', 'eight oars', 'sixteen oars'], isa: ['scalar', 'SSE2', 'AVX2', 'AVX-512'],
    saxpy: { L1: [.3483, .0937, .0546, .0383], L2: [.3868, .1224, .0879, .0977], L3: [.4707, .3120, .3079, .3225], DRAM: [1.0286, .6564, .5902, .5779] },
    peak: [12.9, 51.7, 103.1, 185.8], amx: 2414, stride: { 1: .301, 2: .456, 4: .738, 8: 1.459, 16: 2.479, 32: 8.02 },
    ladder: [42.1, 1.67, 1.18, .488, .502, .0674, .0863, .0505], call: [[1, 233], [10, 24.6], [100, 2.48], [1e3, .549], [1e4, .319], [1e5, .284], [1e6, .490], [1e7, .779]], listcomp: 128.3,
    dot: { 1: 28.1, 2: 51.5, 4: 69.8, 8: 65.1 }, ulps: { 'one after the other': 127.9, 'in 4 lanes': 84.1, 'in 8 lanes': 24.1, 'in 16 lanes': 10.9, 'in pairs': .054 }
  };
  /* energy per number: one order costs 70 pJ, a multiply and an add 4.6 pJ (45 nm; Horowitz 2014, Dally et al. 2008) */
  C.energy = function (l) { var o = 70 / l, w = 4.6; return { order: o, work: w, per: o + w, share: o / (o + w) }; };
  /* how far each boat has come when the first one is home */
  C.race = function (lev) { var t = C.M.saxpy[lev], b = M.min.apply(M, t); return t.map(function (x) { return b / x; }); };
  C.seats = function (bits, type) { return bits / type; };
  /* a cache line or register is a row of seats; which order of swaps leads where: seat i holds number i ^ k */
  C.swap = function (a, how) { var n = a.length; return a.map(function (_, i) { return how === 'rot' ? a[(i + 1) % n] : a[i ^ { one: 1, two: 2, four: 4 }[how]]; }); };
  /* sweep over a grid where every cell needs the one above and the one to its left */
  C.sweep = function (r, c, v) { var steps = 0, d; for (d = 0; d < r + c - 1; d++) steps += M.ceil((M.min(d, r - 1, c - 1, r + c - 2 - d) + 1) / v); return { cells: r * c, diagonals: r + c - 1, steps: steps }; };
  /* n chained operations spread over `acc` chains on `ports` units, each result ready after `lat` ticks */
  C.sched = function (n, acc, lat, ports) {
    var ready = [], out = [], t = 0, i = 0, a; for (a = 0; a < acc; a++) ready.push(0);
    while (i < n) { for (var p = 0; p < ports && i < n; p++) { a = i % acc; if (ready[a] <= t) { out.push({ t: t, p: p, a: a }); ready[a] = t + lat; i++; } else break; } t++; }
    return { ops: out, end: M.max.apply(M, ready), rate: M.min(ports, acc / lat) };
  };
  /* records with f fields of 4 bytes, u of them used: bytes fetched per record in 64-byte lines */
  C.fields = function (f, u) { return { aos: f * 4, soa: u * 4, useful: u / f, lanesPerLine: { aos: 16 / f, soa: 16 } }; };
  C.scan = function (a) { var r = [a.slice()], s, x = a, adds = 0; for (s = 1; s < a.length; s *= 2) { x = x.map(function (v, i) { if (i >= s) adds++; return i >= s ? v + x[i - s] : v; }); r.push(x); } return { rounds: r, adds: adds }; };
  /* NumPy: nanoseconds per element in one call of n elements, read off the measured points on a log scale */
  C.callNs = function (n) { var P = C.M.call, i = 1; while (i < P.length - 1 && P[i][0] < n) i++; var a = P[i - 1], b = P[i], k = M.log(n / a[0]) / M.log(b[0] / a[0]); return M.exp(M.log(a[1]) + k * M.log(b[1] / a[1])); };
  C.vsetvl = function (n, max) { var o = []; while (n > 0) { var v = M.min(n, max); o.push(v); n -= v; } return o; };
  C.waves = function (blocks, sm) { var w = M.ceil(blocks / sm); return { waves: w, last: blocks - (w - 1) * sm, eff: blocks / (w * sm) }; };
  C.square = function (n) { return { work: n * n * n, fetched: 2 * n * n, reuse: n / 2 }; };
  C.TYPES = { fp32: { bits: 32, m: 24 }, fp16: { bits: 16, m: 11 }, bf16: { bits: 16, m: 8 }, int8: { bits: 8, m: 8 }, 'fp8 E4M3': { bits: 8, m: 4 } };
  C.area = function (t) { return M.pow(C.TYPES[t].m / 24, 2); };
  /* exp from a short sum of powers, with or without splitting off powers of two first */
  C.taylor = function (r, d) { var s = 1, i; for (i = d; i > 0; i--) s = 1 + r / i * s; return s; };
  C.exp = function (x, d, split) { var k = split ? M.round(x / M.LN2) : 0, r = x - k * M.LN2; return { k: k, r: r, p: C.taylor(r, d), v: C.taylor(r, d) * M.pow(2, k) }; };
  C.expErr = function (d, split) { var m = 0; for (var x = -4; x <= 4.0001; x += .01) m = M.max(m, M.abs(C.exp(x, d, split).v / M.exp(x) - 1)); return m; };
  C.kernel = function (mr, nv) { return { regs: mr * nv + nv + 1, fma: mr * nv, loads: mr + nv, ratio: mr * nv / (mr + nv) }; };
  /* requests on `b` seats: 'wait' lets everybody off together, 'swap' refills a seat at once */
  C.serve = function (how, len, b) {
    var out = [], t = 0, i = 0, free = [], q = 0, sum = len.reduce(function (a, c) { return a + c; }, 0);
    if (how === 'wait') for (; i < len.length; i += b) { var g = len.slice(i, i + b); g.forEach(function (l, k) { out.push({ seat: k, t: t, l: l, id: i + k }); }); t += M.max.apply(M, g); }
    else { for (; q < b; q++) free.push(0); len.forEach(function (l, id) { var s = free.indexOf(M.min.apply(M, free)); out.push({ seat: s, t: free[s], l: l, id: id }); free[s] += l; }); t = M.max.apply(M, free); }
    return { plan: out, end: t, use: sum / (t * b) };
  };
  C.pack = function (len, cap) { var rows = []; len.forEach(function (l, id) { var r = rows.filter(function (q) { return q.sum + l <= cap; })[0]; if (!r) rows.push(r = { sum: 0, in: [] }); r.in.push([id, l]); r.sum += l; }); return rows; };
  /* f(w, x) = w · x with batch axes on either or both */
  C.axes = function (w, x) { return w && x ? 'pairs' : w || x ? 'one' : 'none'; };
  C.dot = function (a, b) { return a.reduce(function (s, v, i) { return s + v * b[i]; }, 0); };
  root.C = C; if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
