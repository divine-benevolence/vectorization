/* The race on the home page: four boats, one stroke rate, and speeds that were measured. */
(function () {
  'use strict';
  var V = window.V, C = window.C, H = V.h, M = Math, el = document.getElementById('race'); if (!el) return;
  var LEV = [['L1', 'in the nearest cache', '4,096 numbers'], ['L2', 'in the second cache', '65,536 numbers'], ['L3', 'in the shared cache', 'a million numbers'], ['DRAM', 'in main memory', '67 million numbers']], K = ['5', '4', '2', '1'], lev = 'L1', raf = 0;
  var box = H('div', { role: 'img' }), say = H('p', { class: 'race-o', 'aria-live': 'polite' }), bs = LEV.map(function (l) { return H('button', { type: 'button', role: 'radio', on: { click: function () { lev = l[0]; go(); } } }, l[1]); });
  el.textContent = ''; [H('div', { class: 'race' }, box), H('div', { class: 'race-c' }, [H('span', {}, 'The numbers are waiting'), H('div', { role: 'radiogroup', 'aria-label': 'Where the numbers are' }, bs), H('button', { type: 'button', class: 'go', on: { click: go } }, 'Race again')]), say].forEach(function (x) { el.appendChild(x); });
  var boats = [], geo;
  function build() {
    var nar = box.clientWidth < 700, w = nar ? 560 : 1360, lh = nar ? 86 : 92, h = lh * 4 + 14, sw = nar ? 11 : 17, len = V.boatW(16, sw) + (nar ? 4 : 20), x0 = len + 4, x1 = w - 26, g = []; boats = [];
    for (var i = 0; i <= 4; i++) g.push.apply(g, V.buoys(7, 7 + i * lh, w, nar ? 22 : 34, nar ? 2.6 : 3.8));
    for (i = 0; i < 2; i++) for (var k = 0; k < (h - 14) / 7; k++) g.push(V.rect(x1 + i * 7, 7 + k * 7, 7, 7, '', { style: 'fill:var(--' + ((i + k) % 2 ? 'surface' : 'ink') + ')' }));
    C.M.lanes.forEach(function (n, i) { var cy = 7 + lh * (i + .5) + (nar ? 9 : 7), b = V.g(0, 0, [V.boat(0, 0, n, { sw: sw, r: nar ? 4.3 : 6.6, k: K[i], b: 'c' + K[i], ol: nar ? 17 : 24 })]), t = V.t(nar ? 14 : 18, 7 + lh * i + (nar ? 20 : 25), '', nar ? 'sm' : '', { style: 'font-weight:600;font-size:' + (nar ? 15 : 17) + 'px' }); boats.push({ g: b, w: V.boatW(n, sw), y: cy, t: t, oars: b.querySelectorAll('.oar,.bl') }); g.push(b, t); });
    box.textContent = ''; box.appendChild(V.svg(w, h, g)); geo = [x0, x1];
  }
  function at(p, ph) { var f = C.race(lev); boats.forEach(function (b, i) { var x = geo[0] + (geo[1] - geo[0]) * f[i] * p; b.g.setAttribute('transform', 'translate(' + (x - b.w) + ' ' + b.y + ')'); var s = 3.2 * M.sin(ph); [].forEach.call(b.oars, function (o) { o.setAttribute('transform', 'translate(' + s + ' 0)'); }); }); }
  function done() {
    var t = C.M.saxpy[lev], b = M.min.apply(M, t), w = t.indexOf(b), r = t[0] / b, nm = ['One oar', 'Four oars', 'Eight oars', 'Sixteen oars'];
    boats.forEach(function (o, i) { o.t.textContent = nm[i] + (box.clientWidth < 700 ? ', ' : ': ') + t[i].toFixed(3) + ' ns a number'; }); box.setAttribute('aria-label', 'Race of four boats. ' + nm.map(function (n, i) { return n + ': ' + t[i] + ' nanoseconds per number'; }).join('. '));
    say.innerHTML = { L1: 'When the sixteen is home, the single has done a ninth of the course. Not sixteen times as fast, but <b>' + V.fmt(r, 1) + ' times</b>. Now let the numbers come from further away.', L2: 'Here the <b>eight beats the sixteen</b>. The big crew is ready sooner than its numbers arrive, and a longer boat does not make the water flow faster.', L3: 'Four, eight or sixteen, it hardly matters any more. Everyone is waiting at the landing stage for numbers.', DRAM: 'Sixteen oars, and only <b>' + V.fmt(r, 1) + ' times</b> as fast as one. Main memory hands over the numbers, and it does not care how many people are sitting in the boat.' }[lev] + ' <span style="color:var(--ink-3)">y = a·x + y, ' + LEV.filter(function (l) { return l[0] === lev; })[0][2] + ', one core of a Xeon. <a href="09_profitability.html">How it was measured</a></span>';
  }
  function go() { cancelAnimationFrame(raf); bs.forEach(function (b, i) { b.setAttribute('aria-checked', String(LEV[i][0] === lev)); }); done(); if (V.still) return at(1, 0); var t0; raf = requestAnimationFrame(function f(ts) { t0 = t0 || ts; var p = M.min(1, (ts - t0) / 2600); at(p, p < 1 ? (ts - t0) / 75 : 0); if (p < 1) raf = requestAnimationFrame(f); }); }
  build(); go(); var was = innerWidth; addEventListener('resize', function () { if (innerWidth !== was) { was = innerWidth; build(); bs.forEach(function () {}); at(1, 0); done(); } });
})();
