/* Checks the arithmetic of the newer labs, every measured number they use, and what the pages say about it. node tools/test_core.js */
const C = require('../assets/js/core.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const eq = (a, b, m, t = 1e-9) => { n++; const ok = typeof b === 'number' ? Math.abs(a - b) <= t : JSON.stringify(a) === JSON.stringify(b); if (!ok) { bad++; console.log('FAIL', m, a, b); } };
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const E = JSON.parse(read('tools/measurements/results.json')).experiments, M = C.M;
const near = (a, b, m) => eq(a / b, 1, m, .006), find = (r, q) => r.find(x => Object.keys(q).every(k => x[k] === q[k]));
/* measured numbers against the file they come from */
const V = ['scalar', 'sse2', 'avx2', 'avx512'], N = { L1: 4096, L2: 65536, L3: 1048576, DRAM: 67108864 };
for (const l in N) V.forEach((v, i) => near(M.saxpy[l][i], find(E.saxpy_memory_levels, { variant: v, n: N[l] }).ns_per_elem, `saxpy ${l} ${v}`));
M.lanes.forEach((l, i) => near(M.peak[i], find(E.peak_fma, { lanes: l }).gflops, 'peak ' + l)); near(M.amx, E.amx_peak.gflops, 'AMX');
for (const s in M.stride) near(M.stride[s], find(E.stride_sweep, { variant: 'avx512', stride: +s }).ns_per_elem, 'stride ' + s);
M.call.forEach(([k, v]) => near(v, find(E.numpy_call_overhead, { n: k }).ns_per_elem, 'call ' + k)); near(M.listcomp, E.np_vectorize.list_comprehension_sec / 1e5 * 1e9, 'list comprehension');
const R = E.reduction_orders.results, ulp = k => Math.abs(R[Object.keys(R).find(x => k.test(x))].ulp_error); near(M.ulps['one after the other'], ulp(/seq/), 'ulps in order'); near(M.ulps['in pairs'], ulp(/pairwise/), 'pairwise'); [[4, 'in 4 lanes'], [8, 'in 8 lanes'], [16, 'in 16 lanes']].forEach(([k, s]) => near(M.ulps[s], ulp(new RegExp('lanes?_?' + k + '$|_' + k + '$|\\b' + k + '\\b')), s));
const py = k => E.pdist_python.find(x => x.rung === k).ns_per_pair_dim; near(M.ladder[0], py('python_loops'), 'ladder 1'); near(M.ladder[1], py('numpy_broadcast'), 'ladder 2'); near(M.ladder[2], py('numpy_rowloop'), 'ladder 3');
const pd = E.pdist_c.map(x => x.ns_per_pair_dim); [3, 4, 5, 7].forEach(i => { n++; if (!pd.some(x => Math.abs(x / M.ladder[i] - 1) < .006)) { bad++; console.log('FAIL ladder', i + 1, M.ladder[i]); } });
const dot = E.dot_accumulators_L1.map(x => x.gflops); [28.1, 51.5, 69.8, 65.1, 3.2, 1.77, 26.5].forEach(v => { n++; if (!dot.some(x => Math.abs(x - v) < .06)) { bad++; console.log('FAIL dot', v, dot); } });
/* what the pages say */
eq(M.ladder[0] / M.ladder[7], 834, 'a factor of 834', 1); eq(M.amx / M.peak[3], 13, 'thirteen times', .05); eq(M.saxpy.L1[0] / M.saxpy.L1[3], 9.1, 'nine times', .05); eq(C.race('L1')[0], 1 / 9, 'a ninth of the course', .002); eq(M.saxpy.DRAM[0] / M.saxpy.DRAM[3], 1.8, 'not even twice', .03);
n++; if (!(M.saxpy.L2[2] < M.saxpy.L2[3])) { bad++; console.log('FAIL the eight beats the sixteen in L2'); } eq(M.stride[16] / M.stride[1], 8.2, 'eight times as long', .1); eq(69.8 / 3.2, 21.8, 'up to twenty-two times', .1);
eq(C.energy(16).order, 4.375, 'order shared by sixteen'); eq(C.energy(16).per, 8.975, 'per number, chapter 0 says about 9'); eq(70 / 4.6, 15.2, 'fifteen times', .05);
/* labs */
eq(C.seats(512, 8), 64, 'seats'); eq(C.swap(C.swap(C.swap([0, 1, 2, 3, 4, 5, 6, 7], 'one'), 'two'), 'four'), [7, 6, 5, 4, 3, 2, 1, 0], 'back to front in three'); eq(C.swap([0, 1, 2, 3], 'rot'), [1, 2, 3, 0], 'one to the left'); eq(C.swap(C.swap([0, 1, 2, 3, 4, 5, 6, 7], 'two'), 'four'), [6, 7, 4, 5, 2, 3, 0, 1], 'pairs back to front in two');
{ const src = read('assets/js/figs.js').match(/var GOAL = (\{.*\});/)[1], G = eval('(' + src + ')'), S = String([0, 1, 2, 3, 4, 5, 6, 7]), seen = { [S]: 0 }, q = [S]; while (q.length) { const a = q.shift(); if (seen[a] > 4) break; for (const o of ['one', 'two', 'four', 'rot']) { const b = String(C.swap(a.split(',').map(Number), o)); if (!(b in seen)) { seen[b] = seen[a] + 1; q.push(b); } } } for (const k in G) eq(seen[String(G[k][1])], G[k][2], 'shortest way: ' + k); }
eq(C.sweep(6, 10, 16), { cells: 60, diagonals: 15, steps: 15 }, 'slanting sweep'); eq(C.sched(24, 1, 4, 2).end, 96, 'one sum'); eq(C.sched(24, 8, 4, 2).end, 15, 'eight sums'); eq(C.sched(24, 12, 4, 2).end, 15, 'twelve are no better'); { const s = C.sched(24, 3, 4, 2).ops, last = {}; let ok = 1; s.forEach(o => { if (o.a in last && o.t - last[o.a] < 4) ok = 0; last[o.a] = o.t; }); eq(ok, 1, 'every step waits four ticks'); }
eq(C.scan([1, 2, 3, 4, 5, 6, 7, 8]).rounds[3], [1, 3, 6, 10, 15, 21, 28, 36], 'running totals'); eq(C.scan([1, 1, 1, 1, 1, 1, 1, 1]).adds, 17, 'more additions than 7');
eq(C.callNs(1), 233, 'call', 1e-6); eq(C.callNs(1e4), .319, 'call at a measured point', 1e-6); eq(C.vsetvl(27, 8), [8, 8, 8, 3], 'vsetvl'); eq(C.waves(109, 108).eff, .505, 'chapter 15: 50.5%', .0005); eq(C.square(32).reuse, 16, 'reuse N/2'); eq(C.square(8).work / C.square(8).fetched, 4, 'reuse is work over fetched');
eq(C.area('fp16'), .21, 'fp16 area', .001); eq(C.area('bf16'), .11, 'bf16 area', .002); eq(C.area('fp8 E4M3'), .03, 'fp8 area', .003);
eq(C.exp(3, 7, true).k, 4, 'chapter 18: k = 4'); eq(C.exp(3, 7, true).r, .2274, 'chapter 18: r', .0001); eq(C.exp(3, 7, true).v, 20.0855, 'e cubed', .0001); n++; if (!(C.expErr(7, true) < 6e-8 && C.expErr(5, true) < 4e-6 && C.expErr(7, false) > .5)) { bad++; console.log('FAIL exp errors'); }
eq(C.kernel(6, 2), { regs: 15, fma: 12, loads: 8, ratio: 1.5 }, 'microkernel 6 × 32'); eq(C.kernel(14, 2).regs, 31, '14 × 32'); eq(C.kernel(14, 2).ratio, 1.75, '14 × 32 ratio');
const L = [3, 9, 4, 12, 5, 2, 8, 3, 6, 4, 10, 2]; eq(C.serve('wait', L, 4).end, 30, 'static batching'); eq(C.serve('swap', L, 4).end, 22, 'continuous batching'); for (const h of ['wait', 'swap']) { const p = C.serve(h, L, 4).plan; eq(p.length, 12, 'all are answered'); eq(p.some((a, i) => p.some((b, j) => i < j && a.seat === b.seat && a.t < b.t + b.l && b.t < a.t + a.l)), false, 'nobody sits on anybody'); }
eq(C.pack([11, 4, 16, 7, 9, 5], 16).length, 4, 'chapter 19: four rows'); eq(52 / 64, .8125, '81%'); eq(52 / 96, .54, '54%', .002); eq(C.fields(12, 1).useful, 1 / 12, 'one field of twelve');
eq([C.axes('', ''), C.axes('1', ''), C.axes('1', '1')], ['none', 'one', 'pairs'], 'axes');
/* the years lab against the table of machines */
global.window = global; global.addEventListener = () => {}; require('../assets/js/viz.js'); require('../assets/js/figs.js'); const J = JSON.parse(read('assets/data/isas.json'));
C.ERAS.forEach(e => { const k = e[1].split(/[ ,]/)[0], d = J.find(x => (x.name.includes(k) || k === 'TPU' && x.name.includes(e[1].slice(4))) && x.year === e[0] && x.width_bits === e[2]); n++; if (!d) { bad++; console.log('FAIL no such machine in isas.json:', e); } });
/* the Boathouse */
global.document = undefined; const B = JSON.parse(read('assets/data/blades.json')); require('../assets/js/blades.js'); eq(B.length, 44, 'forty-four blades'); eq(Object.keys(global.V._art).sort(), B.map(b => b.y).sort(), 'a pattern for every blade'); B.forEach(b => { const a = global.V._art[b.y](); eq(/undefined|NaN/.test(a), false, 'pattern of ' + b.y); eq(!!(b.w && b.s && b.breaks), true, 'words of ' + b.y); });
eq((read('big_picture.md').match(/class="stop-card"/g) || []).length, 18, 'eighteen stops'); require('../assets/js/bigpic.js'); eq(global.V._pages.length, 18, 'eighteen pictures');
/* labs.md shows every lab */
const ids = Object.keys(global.V._ids().labs).map(i => global.V._ids().labs[i]), bench = read('labs.md'); ids.filter(i => i !== 'deal').forEach(i => eq(bench.includes(`data-lab="${i}"`), true, 'on the bench: ' + i));
console.log(bad ? `${bad} of ${n} checks failed` : `ok: ${n} checks`); process.exit(bad ? 1 : 0);
