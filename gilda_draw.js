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

const W = { o: 27, r: 27, p: 13, P: 13, a: 24, b: 25, m: 21, t: 21, c: 17, s: 14, k: 15, q: 30, u: 21, e: 12, g: 23, R: 28, x: 24 };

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
  const base = { a: 6.6, b: 7, m: 5.6, e: 5.2 }[kind];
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
    e: { out: '#7d1a0e', skin: '#b42a18', sheen: '#ff9f86', flesh: '#d63b22', hl: '#ffb39f', w: base } }[kind];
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
    case 'a': case 'b': case 'm': case 'e': return fold(x, k);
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
window.gildaSVG = gilda;
document.querySelectorAll('[data-gilda]').forEach(el => {
  const o = {};
  if (el.dataset.hi !== undefined) o.hi = +el.dataset.hi;
  if (el.dataset.upto !== undefined) o.upto = +el.dataset.upto;
  if (el.dataset.nums !== undefined) o.nums = true;
  if (el.dataset.rot !== undefined) o.rot = +el.dataset.rot;
  el.innerHTML = gilda(el.dataset.gilda, o);
});
})();
