/* The Boathouse: 44 oar blades. The pattern on each blade shows how its trick works. Facts come from assets/data/blades.json. */
(function () {
  'use strict';
  var V = window.V, H = V.h, M = Math;
  var FAM = { loop: ['Loops', 1], data: ['Layout', 2], ctrl: ['Control', 5], red: ['Sums', 4], perm: ['Moving', 3], batch: ['Batching', 6], hw: ['Hardware', 7], algo: ['Algorithms', 8] };
  var BY = { Y: 'you', F: 'a library', C: 'the compiler', I: 'you (with intrinsics)', H: 'the chip' };
  /* blade area 64 x 92. w paper, i ink, s soft paper; background is the club colour */
  function r(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="b' + (c || 'w') + '"/>'; }
  function o(x, y, q, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" class="b' + (c || 'w') + '"/>'; }
  function l(d, c, w) { return '<path d="' + d + '" class="l' + (c || 'w') + '" style="stroke-width:' + (w || 4) + '"/>'; }
  function R(n, f) { var s = ''; for (var i = 0; i < n; i++) s += f(i); return s; }
  function grid(c, rw, f) { return R(rw, function (y) { return R(c, function (x) { var k = f(x, y); return k ? r(6 + x * 52 / c + 1, 8 + y * 78 / rw + 1, 52 / c - 2, 78 / rw - 2, k) : ''; }); }); }
  var A = {
    Sm: function () { return R(4, function (i) { return r(0, 8 + i * 17, 64, 11); }) + r(0, 76, 26, 11); },
    Lv: function () { return grid(4, 5, function (x, y) { return y === 2 ? 'w' : 's'; }); },
    Ov: function () { return grid(4, 5, function (x) { return x === 1 ? 'w' : 's'; }); },
    Ma: function () { return R(4, function (i) { return l('M' + (11 + i * 14) + ' 0V48L32 74', 'w', 5); }) + l('M32 72V92', 'w', 9); },
    Ix: function () { return R(6, function (i) { var y = 6 + i * 15; return l('M0 ' + y + 'H' + M.max(0, 64 - y * .7), 'w', 6); }) + R(5, function (i) { var x = 8 + i * 13; return l('M' + x + ' 96V' + (92 - x * 1.3 + 8), 'i', 5); }); },
    Fs: function () { return l('M14 0V22Q14 44 32 46V92M50 0V22Q50 44 32 46', 'w', 10); },
    Fi: function () { return l('M32 0V40Q14 46 14 66V92M32 40Q50 46 50 66V92', 'w', 10); },
    Tl: function () { return grid(3, 4, function (x, y) { return x === 1 && y === 1 ? 'i' : (x + y) % 2 ? 'w' : ''; }); },
    Sk: function () { return R(9, function (i) { return l('M-6 ' + (i * 18 + 4) + 'L70 ' + (i * 18 - 62), 'w', 7); }); },
    Pe: function () { return r(0, 6, 64, 6) + r(0, 22, 64, 70) + r(0, 16, 64, 3, 'i'); },
    Uj: function () { return r(0, 0, 9, 92) + r(55, 0, 9, 92, 'i') + R(3, function (i) { return r(0, 8 + i * 29, 46, 9) + r(18, 22.5 + i * 29, 46, 9, 'i'); }); },
    Sa: function () { return R(9, function (i) { return r(0, i * 5, 64, 5, 'wis'[i % 3]); }) + r(0, 47, 64, 15, 'w') + r(0, 62, 64, 15, 'i') + r(0, 77, 64, 15, 's'); },
    Ab: function () { return R(2, function (k) { return R(3, function (i) { return r(0, k * 48 + i * 14, 64, 14, 'wis'[i]); }); }); },
    Pd: function () { return R(5, function (i) { var w = [40, 58, 24, 64, 34][i]; return r(0, 6 + i * 17, w, 11) + r(w, 6 + i * 17, 64 - w, 11, 's'); }); },
    Al: function () { return R(5, function (i) { return r(20, 8 + i * 16, [38, 26, 44, 20, 32][i], 10); }) + r(13, 0, 4, 92, 'i'); },
    Tr: function () { return '<path d="M0 0H64L0 92Z" class="bw"/>' + o(46, 22, 8, 'i') + o(18, 70, 8, 'w') + l('M64 0L0 92', 'i', 2.5); },
    Pk: function () { return l('M8 8H56V24H8V40H56V56H8V72H56V88H8', 'w', 6); },
    If: function () { return r(0, 0, 32, 92) + r(32, 0, 32, 92, 'i') + R(3, function (i) { return r(32, 10 + i * 30, 14, 14, 'w') + r(18, 25 + i * 30, 14, 14, 'i'); }); },
    Mk: function () { return grid(2, 4, function (x, y) { return [1, 0, 1, 1, 0, 1, 0, 1][y * 2 + x] ? 'w' : 's'; }); },
    Cp: function () { return o(12, 12, 5) + o(44, 18, 5) + o(26, 32, 5) + o(54, 38, 5) + o(10, 46, 5) + R(5, function (i) { return o(8 + i * 12, 80, 5.5); }) + r(0, 58, 64, 3, 'i'); },
    Bn: function () { return R(4, function (i) { return o(16, 14 + i * 21, 8) + r(41, 7 + i * 21, 14, 14, 'i'); }) + r(31, 0, 2.5, 92, 's'); },
    Ff: function () { return R(4, function (i) { return r(8, 6 + i * 14, 48, 9); }) + r(0, 63, 64, 8, 'i') + R(2, function (i) { return r(8, 75 + i * 11, 48, 5, 's'); }); },
    Rd: function () { return R(4, function (x) { return R(4, function (y) { return r(4 + x * 15, 5 + y * 13, 11, 9, 's'); }) + l('M' + (9.5 + x * 15) + ' 56V68', 'w', 3) + r(4 + x * 15, 68, 11, 18); }); },
    Ht: function () { return R(8, function (i) { return l('M' + (4 + i * 8) + ' 8V24H' + (8 + M.floor(i / 2) * 16), 'w', 3); }) + R(4, function (i) { return l('M' + (8 + i * 16) + ' 24V44H' + (16 + M.floor(i / 2) * 32), 'w', 3.5); }) + R(2, function (i) { return l('M' + (16 + i * 32) + ' 44V64H32', 'w', 4); }) + l('M32 64V92', 'w', 6); },
    Sc: function () { return R(6, function (i) { return r(4 + i * 9.6, 78 - i * 13, 7.6, 14 + i * 13); }); },
    Hg: function () { return R(3, function (k) { return R(3, function (i) { return r(5 + k * 20 + i * 5, 34 - [12, 22, 8, 18, 9, 14, 8, 26, 16][k * 3 + i], 4, [12, 22, 8, 18, 9, 14, 8, 26, 16][k * 3 + i]); }); }) + R(3, function (i) { return r(8 + i * 17, 88 - [30, 44, 28][i], 14, [30, 44, 28][i], 'i'); }); },
    Cd: function () { return l('M8 0L27 54M56 0L37 54', 'w', 6) + r(18, 58, 28, 24, 'i') + l('M24 64L40 76M40 64L24 76', 'w', 3); },
    Bc: function () { return R(5, function (i) { return l('M32 14L' + (8 + i * 12) + ' 74', 'w', 2.5) + o(8 + i * 12, 76, 5.5); }) + o(32, 14, 10, 'i'); },
    Sh: function () { return R(4, function (i) { return l('M' + (10 + i * 15) + ' 6C' + (10 + i * 15) + ' 50 ' + (10 + [2, 0, 3, 1][i] * 15) + ' 42 ' + (10 + [2, 0, 3, 1][i] * 15) + ' 88', i % 2 ? 'i' : 'w', 5); }); },
    Ga: function () { return [[10, 10], [48, 6], [30, 28], [56, 40]].map(function (q, i) { return l('M' + q[0] + ' ' + q[1] + 'L' + (11 + i * 14) + ' 76', 's', 2.5) + o(q[0], q[1], 5); }).join('') + R(4, function (i) { return r(5 + i * 14, 72, 12, 14, 'w'); }); },
    Lu: function () { return grid(4, 4, function (x, y) { return y > 2 ? '' : x === 2 && y === 1 ? 'i' : 's'; }) + l('M39 38V66', 'i', 3) + r(29, 66, 20, 18); },
    Il: function () { return R(5, function (i) { return i % 2 ? r(0, 4 + i * 17.5, 48, 13, 'i') : r(16, 4 + i * 17.5, 48, 13); }); },
    Bt: function () { return R(4, function (i) { return r(4 + i * 7, 10 + i * 12, 34, 34, i % 2 ? 'i' : 'w'); }); },
    Vm: function () { return R(4, function (i) { return '<rect x="' + (4 + i * 7) + '" y="' + (6 + i * 10) + '" width="' + (56 - i * 14) + '" height="' + (80 - i * 20) + '" class="l' + (i > 2 ? 'i' : 'w') + '" style="stroke-width:3.5"/>'; }) + r(28, 40, 8, 12, 'i'); },
    Xi: function () { return R(4, function (x) { return l('M' + (10 + x * 15) + ' 4V88', 's', 2) + R(4, function (y) { return o(10 + x * 15, 14 + y * 21, 5); }); }); },
    Sw: function () { return R(3, function (k) { return R(8, function (i) { return r(4 + i * 7, 8 + k * 29, 6, 18, [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1][k * 8 + i] ? 'w' : 'i'); }); }); },
    Mm: function () { return r(4, 32, 12, 54, 'i') + r(20, 8, 40, 18, 'i') + r(20, 32, 40, 54); },
    Sy: function () { return grid(4, 5, function (x, y) { var d = x + y; return d === 3 ? 'w' : d === 2 || d === 4 ? 's' : 'i'; }); },
    Wd: function () { return R(2, function (k) { return R(4, function (i) { return r(4 + i * 14.5, 6 + k * 44, 12, 12, 's'); }) + r(4, 22 + k * 44, 55.5, 20); }); },
    Lp: function () { return r(4, 6, 56, 22) + R(2, function (i) { return r(4 + i * 29, 34, 27, 22); }) + R(4, function (i) { return r(4 + i * 14.5, 62, 12.5, 22); }); },
    Rf: function () { return o(32, 23, 17) + R(3, function (y) { return R(3, function (x) { return r(11 + x * 14.5, 46 + y * 14.5, 13, 13); }); }); },
    On: function () { return R(6, function (i) { return o(18, 8 + i * 15, 5.5); }) + r(36, 34, 22, 24, 'i') + l('M26 46H36', 'w', 3); },
    Px: function () { return l('M4 82C30 78 48 58 58 6', 'w', 5) + [[8, 81], [22, 75], [36, 62], [48, 40], [56, 14]].map(function (q) { return o(q[0], q[1], 4.6, 'i'); }).join(''); },
    Sn: function () { return R(4, function (i) { return l('M' + (10 + i * 15) + ' 0V92', 's', 3); }) + [[0, 1, 14], [2, 3, 14], [0, 2, 34], [1, 3, 50], [1, 2, 70]].map(function (q) { return l('M' + (10 + q[0] * 15) + ' ' + q[2] + 'H' + (10 + q[1] * 15), 'w', 4) + o(10 + q[0] * 15, q[2], 4.5) + o(10 + q[1] * 15, q[2], 4.5); }).join(''); }
  };
  V._art = A;
  V.blade = function (b) {
    var id = 'bl' + b.y + M.random().toString(36).slice(2, 7), e = H('div'), d = 'M41 22H59C63 34 74 38 78 50L82 118Q82 126 74 126H26Q18 126 18 118L22 50C26 38 37 34 41 22Z';
    e.innerHTML = '<svg viewBox="0 0 100 130" aria-hidden="true" style="--k:var(--c' + FAM[b.f][1] + ')"><defs><clipPath id="' + id + '"><path d="' + d + '"/></clipPath></defs><path d="M46 0H54V30H46Z" class="loom"/><path d="' + d + '" class="bk"/><g clip-path="url(#' + id + ')"><g transform="translate(18 34)">' + A[b.y]() + '</g></g><path d="' + d + '" class="be"/></svg>'; return e.firstChild;
  };
  function wall(el, B) {
    var fam = '', cur = B[(new URLSearchParams(location.search).get('b') && B.findIndex(function (b) { return b.y === location.search.slice(3); })) || 0] || B[0], base = window.KIT.base, pan = H('div', { class: 'bh-p', 'aria-live': 'polite' }), row = H('div', { class: 'bh-r' }), bar = H('div', { class: 'bh-f', role: 'group', 'aria-label': 'Families' });
    var fs = [['', 'All 44']].concat(Object.keys(FAM).map(function (k) { return [k, FAM[k][0]]; })).map(function (f) { return H('button', { type: 'button', style: '--k:var(--' + (f[0] ? 'c' + FAM[f[0]][1] : 'ink-3') + ')', on: { click: function () { fam = f[0]; mark(); } } }, f[1]); });
    var bs = B.map(function (b) { return H('button', { type: 'button', class: 'bh-b', title: b.w, on: { click: function () { cur = b; show(); } } }, [V.blade(b), H('span', {}, b.t)]); });
    function mark() { fs.forEach(function (x, i) { x.setAttribute('aria-pressed', String((i ? Object.keys(FAM)[i - 1] : '') === fam)); }); bs.forEach(function (x, i) { x.classList.toggle('no', !!fam && B[i].f !== fam); x.setAttribute('aria-pressed', String(B[i] === cur)); }); }
    function show() {
      pan.textContent = ''; pan.style.setProperty('--k', 'var(--c' + FAM[cur.f][1] + ')'); var ti = window.BH_TITLES || {};
      pan.appendChild(V.blade(cur)); pan.appendChild(H('div', {}, [H('h2', {}, cur.t), H('p', {}, cur.w), H('p', { style: 'color:var(--ink-3)' }, 'On the blade: ' + cur.s[0].toLowerCase() + cur.s.slice(1))]));
      var dl = [['You may, if', cur.legal], ['It pays when', cur.pays], ['It goes wrong with', cur.breaks], ['Done by', cur.by.map(function (x) { return BY[x]; }).join(', ')], ['Read on', cur.ch.map(function (c) { return '<a href="' + base + '/' + c + '.html">chapter ' + (+c.slice(0, 2)) + '</a>'; }).join(', ') + (cur.card ? ', <a href="' + base + '/10_technique_catalogue.html#card-' + cur.y.toLowerCase() + '">its card</a>' : '')]];
      pan.appendChild(H('dl', { html: dl.map(function (q) { return '<div><dt>' + q[0] + '</dt><dd>' + q[1] + '</dd></div>'; }).join('') })); mark();
    }
    el.textContent = ''; fs.forEach(function (x) { bar.appendChild(x); }); bs.forEach(function (x) { row.appendChild(x); }); [bar, pan, row].forEach(function (x) { el.appendChild(x); }); show();
  }
  addEventListener('DOMContentLoaded', function () { [].forEach.call(document.querySelectorAll('.bh'), function (el) { fetch(window.KIT.base + '/assets/data/blades.json').then(function (r) { return r.json(); }).then(function (B) { V._blades = B; wall(el, B); }); }); });
})();
