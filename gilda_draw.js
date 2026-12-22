// Librería de dibujo de gildas (horizontal, realista)
(function () {
const DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="fSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0.7" dy="1.3" stdDeviation="0.9" flood-color="#2b2410" flood-opacity=".30"/></filter>
  <radialGradient id="gOl" cx="36%" cy="28%" r="78%"><stop offset="0" stop-color="#dfe68c"/><stop offset=".38" stop-color="#a7b63f"/><stop offset=".8" stop-color="#6d7d22"/><stop offset="1" stop-color="#4d5a14"/></radialGradient>
  <radialGradient id="gUva" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#f6f8d2"/><stop offset=".6" stop-color="#cdd67f"/><stop offset="1" stop-color="#94a243"/></radialGradient>
  <radialGradient id="gCeb" cx="40%" cy="32%" r="72%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eee7e6"/><stop offset="1" stop-color="#c9b8bd"/></radialGradient>
  <radialGradient id="gCap" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#c3cd86"/><stop offset="1" stop-color="#56652a"/></radialGradient>
  <linearGradient id="gBon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dccb"/><stop offset=".6" stop-color="#dcae90"/><stop offset="1" stop-color="#b98263"/></linearGradient>
  <linearGradient id="gQue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#efe3bd"/></linearGradient>
  <linearGradient id="gPep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1c4"/><stop offset="1" stop-color="#d9cf8a"/></linearGradient>
  <linearGradient id="gStick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dcae"/><stop offset=".5" stop-color="#d8b67c"/><stop offset="1" stop-color="#a98450"/></linearGradient>
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin', DEFS);

function bez(p0, p1, p2, p3, n) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t;
  o.push([u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]); } return o; }
function line(a, b, n) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return o; }
function arc(cx, cy, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
function join(...segs) { let o = []; segs.forEach((s, i) => { o = o.concat(i ? s.slice(1) : s); }); return o; }
function tube(pts, wf, off = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const nx = -dy, ny = dx, t = i / (n - 1), w = wf(t) / 2;
    L.push([pts[i][0] + nx * (off + w), pts[i][1] + ny * (off + w)]);
    R.push([pts[i][0] + nx * (off - w), pts[i][1] + ny * (off - w)]);
  }
  const f = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2);
  return 'M' + L.map(f).join(' L') + ' L' + R.reverse().map(f).join(' L') + 'Z';
}
function poly(pts) { return 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L'); }

const W = { o: 27, r: 27, p: 13, P: 13, a: 24, b: 25, m: 21, t: 21, c: 17, s: 14, k: 15, q: 30, u: 21, e: 12, g: 23, R: 28, x: 24,
  O: 27, S: 27, U: 27, f: 25, i: 23, l: 22, G: 25, M: 25, z: 15, n: 24, j: 24, y: 23, h: 24, A: 24, B: 22, d: 15, T: 22, L: 25, J: 13, C: 20, V: 27, w: 19 };

function olive(x, stuffed) {
  const dots = [[-6, -3], [-2, 5], [4, -6], [7, 3], [-8, 4], [1, -1], [5, 7]].map(d => `<circle cx="${x + d[0]}" cy="${d[1]}" r=".45" fill="#eef2bd" opacity=".45"/>`).join('');
  return `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="13.4" ry="12" fill="url(#gOl)" stroke="#45521a" stroke-width=".35"/></g>
    ${dots}
    <ellipse cx="${x}" cy="8.3" rx="8" ry="2.6" fill="#c3cf62" opacity=".28"/>
    <ellipse cx="${x - 4.5}" cy="-5.6" rx="4.6" ry="2.6" fill="#fff" opacity=".33" transform="rotate(-22 ${x - 4.5} -5.6)"/>
    <ellipse cx="${x - 5.2}" cy="-6.4" rx="1.6" ry=".9" fill="#fff" opacity=".85" transform="rotate(-22 ${x - 5.2} -6.4)"/>
    ${stuffed ? `<ellipse cx="${x + 12.6}" cy="0" rx="1.6" ry="3.6" fill="#c9401f"/><ellipse cx="${x + 12.2}" cy="-1" rx=".6" ry="1.2" fill="#ff9a7a" opacity=".7"/>` : `<ellipse cx="${x + 12.9}" cy="0" rx=".9" ry="2.6" fill="#3d4912" opacity=".55"/>`}`;
}
function guindilla(x, flip) {
  const s = flip ? -1 : 1;
  const pts = bez([x - 2 * s, -24], [x + 3 * s, -10], [x - 3 * s, 12], [x + 9 * s, 34], 46);
  const wf = t => 8 * (t < .1 ? .72 + 2.8 * t : 1 - .86 * Math.pow((t - .1) / .9, 1.5));
  let wr = '';
  [.22, .36, .5, .63, .76].forEach(t => { const i = Math.round(t * 46), p = pts[i]; const w = wf(t) / 2 * .8;
    wr += `<path d="M${(p[0] - w).toFixed(1)} ${(p[1] - .6).toFixed(1)} q${w.toFixed(1)} 1.3 ${(2 * w).toFixed(1)} 0" fill="none" stroke="#7b8524" stroke-width=".35" opacity=".45"/>`; });
  const st = pts[0];
  return `<g filter="url(#fSh)"><path d="${tube(pts, wf)}" fill="#bcc44d" stroke="#7d8726" stroke-width=".35"/></g>
    <path d="${tube(pts, t => wf(t) * .42, s * wf(0.3) * .26)}" fill="#8f9a2d" opacity=".5"/>
    <path d="${tube(pts, t => wf(t) * .2, -s * wf(0.3) * .2)}" fill="#f5f7c6" opacity=".85"/>
    ${wr}
    <path d="M${st[0]} ${st[1]} c${-1 * s} -2 ${-4 * s} -4 ${-5 * s} -8" fill="none" stroke="#56711f" stroke-width="2.1" stroke-linecap="round"/>
    <ellipse cx="${st[0]}" cy="${st[1] + .4}" rx="3.2" ry="2" fill="#6c8a2a"/>`;
}
function fold(x, kind) {
  const base = { a: 6.6, b: 7, m: 5.6, e: 5.2, S: 7.4, U: 7.4, f: 7, i: 6, L: 7.4 }[kind];
  const sp = base * 1.22, h = kind === 'e' ? 9.5 : 12.5, r = sp / 2, layers = kind === 'e' ? 2 : 3;
  const x0 = x - sp * (layers - 1) / 2;
  const vert = (xi, y0, y1, b) => bez([xi, y0], [xi + b, y0 + (y1 - y0) * .33], [xi - b, y0 + (y1 - y0) * .66], [xi, y1], 16);
  const segs = [vert(x0, -h + 1.5, h, .9)];
  for (let i = 1; i < layers; i++) {
    const xi = x0 + sp * i, odd = i % 2 === 1;
    segs.push(odd ? arc(xi - r, h, r, Math.PI, 0, 12) : arc(xi - r, -h, r, Math.PI, 2 * Math.PI, 12));
    segs.push(odd ? vert(xi, h, -h, -1) : vert(xi, -h, h - (i === layers - 1 ? 2 : 0), 1));
  }  const pts = join(...segs);
  const C = {
    a: { out: '#4b2a20', skin: '#6f625c', sheen: '#d9d3cc', flesh: '#9c5a45', hl: '#d39478', w: base },
    b: { out: '#8f8a7e', skin: '#66727a', sheen: '#e3e8ea', flesh: '#f6f2ea', hl: '#ffffff', w: base },
    m: { out: '#3f0f0a', skin: '#5a1a12', sheen: '#9a4a3a', flesh: '#8a2a1c', hl: '#c86a54', w: base },
    e: { out: '#7d1a0e', skin: '#b42a18', sheen: '#ff9f86', flesh: '#d63b22', hl: '#ffb39f', w: base },
    S: { out: '#b9512a', skin: '#e8713c', sheen: '#ffc7a0', flesh: '#f58a52', hl: '#ffd9bd', w: base },
    U: { out: '#b4604a', skin: '#d98068', sheen: '#f7cdb9', flesh: '#eba08a', hl: '#ffe2d6', w: base },
    f: { out: '#4a3416', skin: '#6b4c22', sheen: '#c9a35a', flesh: '#e2c48e', hl: '#fbeccb', w: base },
    i: { out: '#6d1420', skin: '#efd9c4', sheen: '#fff3e6', flesh: '#a82a38', hl: '#e39a9a', w: base },
    L: { out: '#a99f94', skin: '#d9cfc6', sheen: '#ffffff', flesh: '#f7efe9', hl: '#ffffff', w: base } }[kind];
  const ends = t => (t < .05 ? .75 + 5 * t : t > .9 ? .35 + 6.5 * (1 - t) : 1);
  let g = `<g filter="url(#fSh)"><path d="${tube(pts, t => C.w * ends(t))}" fill="${C.out}"/></g>
    <path d="${tube(pts, t => C.w * .42 * ends(t), C.w * .27)}" fill="${C.skin}"/>
    <path d="${tube(pts, t => C.w * .12 * ends(t), C.w * .42)}" fill="${C.sheen}" opacity=".9"/>
    <path d="${tube(pts, t => C.w * .55 * ends(t), -C.w * .17)}" fill="${C.flesh}"/>
    <path d="${tube(pts, t => C.w * .14 * ends(t), -C.w * .3)}" fill="${C.hl}" opacity=".55"/>`;
  if (kind === 'b') g += `<path d="${tube(pts, t => .8, C.w * .2)}" fill="#2f363b" opacity=".45"/>`;
  if (kind === 'a') g += `<path d="${tube(pts, t => .35, -C.w * .05)}" fill="#6b3528" opacity=".5"/>`;
  return g;
}
function rollito(x) {
  return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="13.4" fill="#6b767e"/></g>
    <circle cx="${x}" cy="0" r="12.2" fill="#f4f0e7"/>
    <circle cx="${x}" cy="0" r="12.8" fill="none" stroke="#2f363b" stroke-width=".8" stroke-dasharray=".6 1.6" opacity=".7"/>
    <path d="M${x + 8.6} -5 a9.6 9.6 0 1 1 -3 -3" fill="none" stroke="#d6d0c3" stroke-width=".6"/>
    <circle cx="${x}" cy="0" r="7.6" fill="#7c8f8f"/><circle cx="${x}" cy="0" r="7" fill="url(#gOl)"/>
    <circle cx="${x}" cy="0" r="3" fill="#c9401f"/><circle cx="${x - .9}" cy="-1" r="1" fill="#ff9a7a" opacity=".7"/>
    <ellipse cx="${x - 5}" cy="-7" rx="3" ry="1.4" fill="#fff" opacity=".7" transform="rotate(-35 ${x - 5} -7)"/>`;
}function item(k, x) {
  switch (k) {
    case 'o': return olive(x, false);
    case 'r': return olive(x, true);
    case 'p': return guindilla(x, false);
    case 'P': return guindilla(x, true);
    case 'a': case 'b': case 'm': case 'e': case 'S': case 'U': case 'f': case 'i': case 'L': return fold(x, k);
    case 'J': return `<g filter="url(#fSh)"><path d="M${x} -10 C${x + 3} -7 ${x + 7} -2 ${x + 6} 4 C${x + 5} 10 ${x - 5} 10 ${x - 6} 4 C${x - 7} -2 ${x - 2} -6 ${x} -10z" fill="#f6ecd0" stroke="#bfa972" stroke-width=".5"/></g>
      <path d="M${x - 2} 6 C${x - 4} 1 ${x - 2} -3 ${x} -7" fill="none" stroke="#d9c896" stroke-width=".7"/><ellipse cx="${x + 2.4}" cy="-.5" rx="1.3" ry="3.4" fill="#fff" opacity=".8"/>`;
    case 'C': return `<g filter="url(#fSh)"><path d="M${x - 9} 9 C${x - 10} -5 ${x - 4} -12 ${x + 3} -13 C${x + 8} -9 ${x + 10} 2 ${x + 8} 10 C${x + 2} 13 ${x - 5} 12 ${x - 9} 9z" fill="#f7f3ea" stroke="#b9ab93" stroke-width=".5"/></g>
      <path d="M${x - 5} 9 C${x - 6} -2 ${x - 2} -8 ${x + 3} -10 M${x - 1} 10 C${x - 2} 1 ${x + 1} -4 ${x + 4} -6 M${x + 3} 10 C${x + 3} 4 ${x + 4} 1 ${x + 6} -1" fill="none" stroke="#cfc2aa" stroke-width=".9"/>`;
    case 'V': return `<g filter="url(#fSh)"><path d="M${x - 12} -12 l22 -1.5 l2.5 25 l-23 1.5z" fill="#e9a79a" stroke="#a85c50" stroke-width=".5"/></g>
      <path d="M${x - 11} -7 q11 -5 22 -1 M${x - 10.6} -1.5 q11 -5 22 -1 M${x - 10.2} 4 q11 -5 22 -1 M${x - 9.8} 9.5 q11 -5 22 -1" fill="none" stroke="#fdeee6" stroke-width="1.7" opacity=".9"/>`;
    case 'w': return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="9.4" fill="#fffefa" stroke="#d3cdbf" stroke-width=".5"/></g>
      <path d="M${x - 6} 5.5 a8 8 0 0 0 12 0" fill="none" stroke="#e4ded0" stroke-width="1.6"/><ellipse cx="${x - 3}" cy="-3.6" rx="2.6" ry="1.7" fill="#fff"/>`;
    case 'O': return `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="13.4" ry="12" fill="#2d2233" stroke="#17101c" stroke-width=".4"/></g>
      <ellipse cx="${x}" cy="7.5" rx="8" ry="2.6" fill="#7a5f80" opacity=".4"/><ellipse cx="${x - 4.8}" cy="-5.8" rx="4" ry="2" fill="#fff" opacity=".55" transform="rotate(-22 ${x - 4.8} -5.8)"/>`;
    case 'l': return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="10.6" fill="#8e3350" stroke="#5e1b32" stroke-width=".5"/></g>
      <circle cx="${x}" cy="0" r="8.2" fill="#fbeef0"/><circle cx="${x}" cy="0" r="4" fill="#f1d6dc"/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(x + 10.2 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(10.2 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="1.7" fill="#c9788f" stroke="#7a2a44" stroke-width=".4"/>`).join('')}`;
    case 'G': { const c = arc(x, 1, 8.2, -2.5, 2.3, 40), wf = t => 8.6 - 4.6 * t, tail = c[40];
      return `<g filter="url(#fSh)"><path d="${tube(c, wf)}" fill="#f7a183" stroke="#d4633f" stroke-width=".5"/>
        <path d="M${tail[0].toFixed(1)} ${tail[1].toFixed(1)} l-7 -3 l2 4 l-3 4z" fill="#e2552f"/></g>
        ${[6, 13, 20, 27, 34].map(i => { const a = -2.5 + 4.8 * i / 40, w = wf(i / 40) / 2 * .9; return `<path d="M${(x + (8.2 - w) * Math.cos(a)).toFixed(1)} ${(1 + (8.2 - w) * Math.sin(a)).toFixed(1)} L${(x + (8.2 + w) * Math.cos(a)).toFixed(1)} ${(1 + (8.2 + w) * Math.sin(a)).toFixed(1)}" stroke="#e2552f" stroke-width="1.1" opacity=".75"/>`; }).join('')}`; }
    case 'M': return `<g filter="url(#fSh)"><path d="M${x - 11} 2 c0 -9 8 -12 15 -10 c7 2 9 8 6 13 c-4 6 -21 6 -21 -3z" fill="#e8892c" stroke="#a9550f" stroke-width=".5"/></g>
      <path d="M${x - 9} 4 c5 4 14 4 18 -1" fill="none" stroke="#5a3210" stroke-width="1.6" opacity=".7"/><path d="M${x - 6} -3 c4 -4 9 -4 12 -2" fill="none" stroke="#ffd59a" stroke-width="1.5" opacity=".8"/>`;
    case 'z': return `<g filter="url(#fSh)"><rect x="${x - 6}" y="-11" width="12" height="22" rx="3" fill="#f08a24" stroke="#b85c0c" stroke-width=".5"/></g>
      <path d="M${x - 3} -9 v18 M${x + 2.5} -9 v18" stroke="#ffc27a" stroke-width="1.2" opacity=".8"/>`;
    case 'n': return `<g filter="url(#fSh)"><path d="M${x - 11} -10 l20 -2 l2 21 l-20 3z" fill="#f8d13f" stroke="#c2921a" stroke-width=".5"/></g>
      <path d="M${x - 7} -9 l2 19 M${x - 1} -10 l2 19 M${x + 5} -10 l2 18" stroke="#fff0a6" stroke-width="1.6"/><path d="M${x - 4} -9 l2 19 M${x + 2} -10 l2 19" stroke="#d9a520" stroke-width=".6"/>`;
    case 'j': return `<g filter="url(#fSh)"><path d="M${x - 11} -8 l22 0 l0 19 l-22 0z" fill="#fbf4d6" stroke="#d2c48c" stroke-width=".5"/><path d="M${x - 11} -8 q11 -7 22 0 l0 2.6 l-22 0z" fill="#8fbf3a" stroke="#5e8a1e" stroke-width=".4"/></g>
      <path d="M${x - 6} 0 h5 M${x + 1} 5 h6" stroke="#e6d9a4" stroke-width=".8"/>`;
    case 'y': return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="11" fill="#d92d20" stroke="#8f150c" stroke-width=".5"/></g>
      <path d="M${x} -9 l-4 -3 M${x} -9 l0 -5 M${x} -9 l4 -3" stroke="#4e7a24" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="${x - 4}" cy="-4" rx="3" ry="2" fill="#fff" opacity=".6" transform="rotate(-30 ${x - 4} -4)"/>`;
    case 'h': return `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="11.5" ry="10" fill="#fffdf6" stroke="#d8d0bd" stroke-width=".5"/></g>
      <circle cx="${x + 1}" cy="0" r="5.4" fill="#f5b32c"/><ellipse cx="${x - .5}" cy="-1.8" rx="2" ry="1.2" fill="#ffe08a"/>`;
    case 'A': return `<g filter="url(#fSh)"><path d="M${x - 11} 4 C${x - 10} -8 ${x - 3} -12 ${x} -13 C${x + 3} -12 ${x + 10} -8 ${x + 11} 4 C${x + 8} 12 ${x - 8} 12 ${x - 11} 4z" fill="#b9bd6e" stroke="#747a32" stroke-width=".5"/></g>
      <path d="M${x} -12 C${x - 6} -4 ${x - 6} 4 ${x - 2} 9 M${x} -12 C${x + 6} -4 ${x + 6} 4 ${x + 2} 9 M${x - 6} -8 C${x - 10} 0 ${x - 9} 5 ${x - 6} 8 M${x + 6} -8 C${x + 10} 0 ${x + 9} 5 ${x + 6} 8" fill="none" stroke="#7d8338" stroke-width=".8"/><path d="M${x - 3} 5 q3 -6 6 0" fill="#eee9b4"/>`;
    case 'B': return `<g filter="url(#fSh)"><rect x="${x - 10}" y="-10" width="20" height="20" rx="2" fill="#b8481c" stroke="#7d2a0c" stroke-width=".5"/></g>
      <rect x="${x - 8}" y="-8.4" width="16" height="4" rx="1.5" fill="#f0905a" opacity=".6"/>`;
    case 'd': return `<g filter="url(#fSh)"><path d="M${x - 5} -11.5 A11 11.5 0 0 1 ${x - 5} 11.5z" fill="url(#gOl)" stroke="#45521a" stroke-width=".4"/><ellipse cx="${x - 5}" cy="0" rx="3" ry="11.5" fill="#d5dc8c" stroke="#6d7d22" stroke-width=".5"/><ellipse cx="${x - 5}" cy="0" rx="1.4" ry="4.4" fill="#9c5a45"/></g>`;
    case 'T': return `<g filter="url(#fSh)"><rect x="${x - 10}" y="-10" width="20" height="20" rx="2.5" fill="#b3283a" stroke="#74121f" stroke-width=".5"/></g>
      <path d="M${x - 8} -4 q8 -4 16 0 M${x - 8} 1 q8 -4 16 0 M${x - 8} 6 q8 -4 16 0" fill="none" stroke="#e58a90" stroke-width=".8" opacity=".8"/>`;
    case 'R': return rollito(x);
    case 't': return `<g filter="url(#fSh)"><path d="M${x - 10} -10 l18 -2 l3 20 l-19 2 z" fill="url(#gBon)" stroke="#a26f50" stroke-width=".4"/></g>
      <path d="M${x - 8} -6 l16 -1.6 M${x - 7.5} -1 l16 -1.6 M${x - 7} 4 l16 -1.6" stroke="#f8e7da" stroke-width=".9"/>
      <path d="M${x - 8} -3.5 l16 -1.6 M${x - 7.3} 1.5 l16 -1.6" stroke="#b77e60" stroke-width=".35"/>`;
    case 'c': return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="8.6" fill="url(#gCeb)" stroke="#b9a7ad" stroke-width=".35"/></g>
      <path d="M${x - 6} -3 q6 -6 12 0 M${x - 7} 1 q7 -7 14 0 M${x - 5} 4.5 q5 -4.5 10 0" fill="none" stroke="#c8a7b4" stroke-width=".45" opacity=".8"/>
      <ellipse cx="${x - 3}" cy="-4.2" rx="2" ry="2.6" fill="#fff" opacity=".8"/>`;
    case 's': return `<g filter="url(#fSh)"><path d="M${x - 6} -10 c5 -3 9 1 7 6 c3 3 1 9 -2 11 c-4 3 -8 0 -7 -4 c-3 -4 -2 -10 2 -13z" fill="#a82c1c" stroke="#5c140b" stroke-width=".4"/></g>
      <path d="M${x - 3} -6 c2 -1 4 0 4 2 M${x - 4} 2 c2 0 4 1 4 3" fill="none" stroke="#e0705a" stroke-width=".6"/>`;
    case 'k': return `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="6.6" ry="7.8" fill="url(#gCap)" stroke="#4a5a20" stroke-width=".4"/></g>
      <path d="M${x - 3} -6 q-1 6 0 12 M${x + 1} -7 q1 7 0 14" fill="none" stroke="#e6ecc0" stroke-width=".5" opacity=".6"/>
      <path d="M${x + 1} -7.6 q2 -6 7 -9" fill="none" stroke="#6b7d35" stroke-width="1.3" stroke-linecap="round"/>`;
    case 'q': return `<g filter="url(#fSh)"><rect x="${x - 14}" y="-13" width="28" height="26" rx="1.5" fill="url(#gQue)" stroke="#cbbd8c" stroke-width=".45"/></g>
      ${[[-8, -6], [-3, 4], [5, -8], [9, 6], [-10, 8], [2, 0], [8, -1]].map(d => `<rect x="${x + d[0]}" y="${d[1]}" width="1.6" height="1.1" fill="#c8402a" opacity=".8" transform="rotate(25 ${x + d[0]} ${d[1]})"/>`).join('')}`;
    case 'u': return `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="9.6" ry="11" fill="url(#gUva)" stroke="#87943a" stroke-width=".4"/></g>
      <ellipse cx="${x - 3.5}" cy="-4.5" rx="2.2" ry="3.4" fill="#fff" opacity=".6"/>`;
    case 'g': return `<g filter="url(#fSh)"><circle cx="${x}" cy="0" r="11" fill="url(#gPep)" stroke="#3f5a18" stroke-width="1.6"/></g>
      <path d="M${x + .5} -.5 a1.5 1.5 0 1 1 -1.5 -1.5 a3.5 3.5 0 1 1 -3.5 3.5 a5.5 5.5 0 1 1 5.5 5.5 a7.5 7.5 0 0 1 -7.5 -7.5" fill="none" stroke="#3f5a18" stroke-width="1.4"/>`;
    case 'x': return `<rect x="${x - 11}" y="-13" width="22" height="26" rx="5" fill="#fff" stroke="#6f8f2f" stroke-width=".8" stroke-dasharray="2.5 1.8"/>
      <text x="${x}" y="4.5" text-anchor="middle" font-family="Fraunces, serif" font-size="12" fill="#6f8f2f">?</text>`;
  }
  return '';
}
function stick(x0, x1) {
  return `<g filter="url(#fSh)"><rect x="${x0}" y="-1.7" width="${x1 - x0}" height="3.4" rx="1.6" fill="url(#gStick)"/>
    <path d="M${x1} -1.7 L${x1 + 7} 0 L${x1} 1.7Z" fill="#d6b47a"/></g>
    <rect x="${x0 + 4}" y="-2.6" width="2.4" height="5.2" rx="1" fill="#a27b46"/>
    <path d="M${x0 + 1} -1.2 h${x1 - x0 - 2}" stroke="#fff" stroke-width=".5" opacity=".45"/>`;
}
// opts: upto (solo los n primeros), hi (índice resaltado), nums (números), rot (grados)
function gilda(items, opts = {}) {
  const keys = items.split(''), gap = 2.6;
  let x = 18; const pos = keys.map(k => { const c = x + W[k] / 2; x += W[k] + gap; return c; });
  const end = x + 6, n = opts.upto == null ? keys.length : opts.upto;
  let s = stick(4, end);
  if (opts.hi != null && opts.hi < n) s += `<rect x="${pos[opts.hi] - W[keys[opts.hi]] / 2 - 4}" y="-27" width="${W[keys[opts.hi]] + 8}" height="${'pP'.includes(keys[opts.hi]) ? 70 : 54}" rx="8" fill="#f2c94c" opacity=".32"/>`;
  const idx = keys.map((k, i) => i).slice(0, n).sort((a, b) => ('pP'.includes(keys[a]) - 'pP'.includes(keys[b])));
  idx.forEach(i => { s += item(keys[i], pos[i]); });
  if (opts.nums) keys.slice(0, n).forEach((k, i) => { s += `<line x1="${pos[i]}" y1="-28" x2="${pos[i]}" y2="-15" stroke="#2e3a1f" stroke-width=".35" stroke-dasharray="1 1"/>
      <circle cx="${pos[i]}" cy="-33" r="4.6" fill="#2e3a1f"/><text x="${pos[i]}" y="-31" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.6" font-weight="700" fill="#fff">${i + 1}</text>`; });
  const hasP = keys.some(k => 'pP'.includes(k)), top = opts.nums ? -40 : (hasP ? -33 : -16), bottom = hasP ? 39 : 16;
  const rot = opts.rot ? ` transform="rotate(${opts.rot} ${end / 2} 0)"` : '';
  return `<svg viewBox="0 ${top} ${end + 10} ${bottom - top}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;overflow:visible"><g${rot}>${s}</g></svg>`;
}
// Barquita de pepinillo: capas 1 pepinillo, 2 mayonesa, 3 anchoa, 4 bonito, 5 ajo y perejil
function barquita(n) {
  let s = `<g filter="url(#fSh)"><path d="M10 0 C18 -22 122 -24 134 -2 C124 22 20 24 10 0z" fill="#6f8f2f" stroke="#40561a" stroke-width=".8"/></g><path d="M16 0 C26 -16 116 -18 127 -2 C116 15 28 17 16 0z" fill="#dfe3a0"/>`;
  if (n < 2) s += [30, 46, 62, 78, 94, 110].map((x, i) => `<ellipse cx="${x}" cy="${i % 2 ? 3 : -3}" rx="3" ry="1.4" fill="#f6f5cf" stroke="#b9bf6c" stroke-width=".4"/>`).join('');
  if (n >= 2) s += `<path d="M24 1 l9 -8 l9 14 l9 -15 l9 15 l9 -15 l9 15 l9 -15 l9 14 l9 -13 l8 8" fill="none" stroke="#fff6d8" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (n >= 3) { const c = bez([24, 2], [54, -8], [88, 9], [119, -2], 40); s += `<g filter="url(#fSh)"><path d="${tube(c, t => 10 - 4 * t)}" fill="#9c5a45" stroke="#4b2a20" stroke-width=".7"/></g><path d="${tube(c, t => 1.4, -2)}" fill="#d39478" opacity=".8"/>`; }
  if (n >= 4) s += [[38, -3], [47, 4], [56, -4], [65, 3], [74, -3], [83, 5], [92, -2], [101, 3], [51, -1], [70, 0], [87, 1]].map(([x, y], i) => `<rect x="${x - 5}" y="${y - 3.4}" width="10" height="6.6" rx="2" fill="url(#gBon)" stroke="#a26f50" stroke-width=".4" transform="rotate(${i * 37 % 60 - 30} ${x} ${y})"/>`).join('');
  if (n >= 5) s += [[34, 1], [42, -5], [49, 6], [58, 0], [66, -5], [75, 5], [82, -3], [90, 4], [98, -4], [106, 1]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 1.1}" fill="${i % 3 ? '#3f7a22' : '#fffbe8'}"/>`).join('');
  return `<svg viewBox="0 -28 144 56" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;overflow:visible">${s}</svg>`;
}
// Dibujos por capas para las gildas que no van en palillo
const capa = (d, fill, st) => `<g filter="url(#fSh)"><path d="${d}" fill="${fill}" stroke="${st}" stroke-width=".6"/></g>`;
const rep = (a, f) => a.map(f).join('');
function anchoaH(p0, p1, p2, p3, w = 9) { const c = bez(p0, p1, p2, p3, 40);
  return capa(tube(c, t => w - w * .4 * t), '#9c5a45', '#4b2a20') + `<path d="${tube(c, () => 1.2, -w * .2)}" fill="#d39478" opacity=".8"/>`; }
function guindillaH(p0, p1, p2, p3, w = 7) { const c = bez(p0, p1, p2, p3, 40);
  return capa(tube(c, t => w * (1 - .75 * t * t)), '#bcc44d', '#7d8726') + `<path d="${tube(c, t => w * .18 * (1 - .7 * t), -w * .2)}" fill="#f5f7c6" opacity=".85"/>`; }
const CAPAS = {
  gordal: [
    () => `<g filter="url(#fSh)"><ellipse cx="72" cy="3" rx="31" ry="23" fill="url(#gOl)" stroke="#45521a" stroke-width=".6"/></g><ellipse cx="55" cy="3" rx="4" ry="8" fill="#fff" opacity=".35" transform="rotate(18 55 3)"/><ellipse cx="72" cy="-13" rx="18" ry="6.5" fill="#4a5716" stroke="#d5dc8c" stroke-width="1.6"/>`,
    () => rep([[58, -13], [62, -16], [66, -12], [70, -16], [74, -12], [78, -16], [82, -12], [86, -14], [64, -14], [72, -14], [80, -14]], ([x, y], i) => `<rect x="${x - 2.6}" y="${y - 2}" width="5.2" height="4" rx="1.2" fill="${i % 3 === 1 ? '#bcc44d' : '#9c5a45'}" stroke="${i % 3 === 1 ? '#7d8726' : '#5b3020'}" stroke-width=".4" transform="rotate(${i * 41 % 70 - 35} ${x} ${y})"/>`),
    () => capa('M61 -14 C60 -20 67 -20 69 -21 C70 -25 76 -25 77 -21 C82 -20 85 -17 82 -14 C77 -11 66 -11 61 -14z', '#fff3cf', '#d9c68c') + rep([[67, -17], [73, -21], [78, -16]], ([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#9aa534"/>`),
    () => rep(['M62 -17 q8 -11 17 -5', 'M68 -14 q10 -10 17 -2', 'M65 -22 q8 5 15 -3'], d => `<path d="${d}" fill="none" stroke="#a02c6a" stroke-width="2.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#eaa6c8" stroke-width=".9" stroke-linecap="round"/>`),
    () => rep([...Array(34).keys()], i => { const l = i % 2, x = l ? 100 + i * 7 % 24 : 22 + i * 5 % 24, y = 17 + i * 5 % 9; return `<circle cx="${x}" cy="${y}" r="${1.2 + i % 3 * .5}" fill="${i % 4 ? '#2d2233' : '#54415c'}"/>`; }),
  ],
  plato: [
    () => `<g filter="url(#fSh)"><ellipse cx="72" cy="0" rx="60" ry="25" fill="#fffdf8" stroke="#d6cfc0" stroke-width=".7"/></g><ellipse cx="72" cy="1" rx="45" ry="17.5" fill="#a9b552" stroke="#86922f" stroke-width=".6"/><path d="M38 -5 q20 -9 42 -8" fill="none" stroke="#d3dc8c" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`,
    () => rep([[52, 1, -14], [72, -3, 8], [92, 3, -6]], ([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})" filter="url(#fSh)"><rect x="${x - 10}" y="${y - 6}" width="20" height="12" rx="3" fill="#e6cdb8" stroke="#a88467" stroke-width=".5"/><rect x="${x - 10}" y="${y - 6}" width="20" height="4.6" rx="2.2" fill="#6f8390"/><path d="M${x - 7} ${y - 5} l2 3 M${x - 2} ${y - 5} l2 3 M${x + 3} ${y - 5} l2 3" stroke="#2f3b44" stroke-width=".8"/></g>`),
    () => rep([[44, 8], [62, 9], [63, -7], [82, 8], [84, -8], [104, 0]], ([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="3.2" fill="#6d7d22" stroke="#45521a" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="1.2" fill="#d5dc8c"/>` : `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.4" fill="#f0f3b8" stroke="#8f9a2d" stroke-width="1.4"/>`),
    () => rep([[56, -4], [73, 7], [91, -4], [76, -9]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.8" fill="none" stroke="#fff" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.4" fill="none" stroke="#a9c77a" stroke-width=".5"/>`),
    () => rep([[36, 2], [48, -9], [54, 13], [92, 12], [100, -7], [108, 5]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#f0c93a" stroke="#c79a17" stroke-width=".4"/><circle cx="${x - .6}" cy="${y - .7}" r=".6" fill="#fff"/>`),
  ],
  tosta: [
    () => `<g filter="url(#fSh)"><rect x="20" y="-15" width="104" height="33" rx="5" fill="#e3b169" stroke="#a26c2a" stroke-width="1"/></g><rect x="24" y="-11.5" width="96" height="26" rx="3.5" fill="#f3d59b"/>` + rep([[32, -6], [44, 9], [58, -8], [70, 10], [86, -7], [98, 9], [112, -5], [108, 10], [36, 3]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" fill="#d49f55" opacity=".8"/>`),
    () => guindillaH([28, 4], [56, -10], [84, 14], [118, 2], 10),
    () => anchoaH([32, -3], [58, 7], [84, -9], [112, 0], 9),
    () => rep([[44, 0], [62, -2], [80, 1], [98, -2]], ([x, y]) => `<g filter="url(#fSh)"><circle cx="${x}" cy="${y}" r="6.6" fill="#8b8f35" stroke="#4d5a14" stroke-width=".8"/></g><circle cx="${x}" cy="${y}" r="5" fill="#b4b45a"/><circle cx="${x}" cy="${y}" r="2.1" fill="#f3d59b" stroke="#4d5a14" stroke-width=".6"/>`),
  ],
  bocata: [
    () => capa('M16 8 C16 4 128 4 128 8 C130 22 118 25 72 25 C26 25 14 22 16 8z', '#d9984a', '#9a6224') + '<path d="M18 8 C30 5 114 5 126 8 C114 12 30 12 18 8z" fill="#f8e6bd"/>',
    () => rep([...Array(26).keys()], i => `<ellipse cx="${22 + i * 4}" cy="${6 + i * 3 % 4}" rx="3.2" ry="2.3" fill="${i % 3 ? '#8a992f' : '#b9c55a'}" stroke="#56651b" stroke-width=".4"/>`),
    () => rep([32, 58, 84, 110], x => `<g filter="url(#fSh)"><ellipse cx="${x}" cy="0" rx="15" ry="3.4" fill="#d8402c" stroke="#9a2114" stroke-width=".5"/></g><ellipse cx="${x - 3}" cy="-1" rx="8" ry="1" fill="#ff9a80" opacity=".8"/>`),
    () => '<g transform="translate(0 -7)">' + anchoaH([18, 3], [40, -3], [58, 8], [80, 2], 7.5) + anchoaH([66, 3], [86, -3], [104, 8], [128, 2], 7.5) + '</g>',
    () => '<g transform="translate(0 -6)">' + guindillaH([20, -3], [44, -9], [62, 4], [86, -3]) + guindillaH([124, -3], [104, -9], [82, 3], [58, -4]) + '</g>',
    () => '<g transform="translate(0 -7)">' + capa('M14 -5 C12 -22 34 -27 72 -27 C110 -27 132 -22 130 -5 C112 -8 32 -8 14 -5z', '#dc9c4c', '#9a6224') + rep([38, 62, 86, 108], x => `<path d="M${x - 7} -13 q8 -9 14 -8" fill="none" stroke="#f7ddaa" stroke-width="3" stroke-linecap="round"/>`) + '</g>',
  ],
};
window.capasSVG = (tipo, n) => tipo === 'pepinillo' ? barquita(n) : `<svg viewBox="${tipo === 'bocata' ? '0 -37 144 66' : '0 -30 144 60'}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;overflow:visible">${CAPAS[tipo].slice(0, n).map(f => f()).join('')}</svg>`;
window.barquitaSVG = barquita;
window.gildaSVG = gilda;
window.piezaSVG = k => 'pP'.includes(k) ? `<svg viewBox="-26 -36 52 76" style="width:100%;height:100%">${item(k, 0)}</svg>` : `<svg viewBox="-17 -17 34 34" style="width:100%;height:100%">${item(k, 0)}</svg>`;
document.querySelectorAll('[data-gilda]').forEach(el => {
  const o = {};
  if (el.dataset.hi !== undefined) o.hi = +el.dataset.hi;
  if (el.dataset.upto !== undefined) o.upto = +el.dataset.upto;
  if (el.dataset.nums !== undefined) o.nums = true;
  if (el.dataset.rot !== undefined) o.rot = +el.dataset.rot;
  el.innerHTML = gilda(el.dataset.gilda, o);
});
})();
