// Librería de dibujo de gildas. Las piezas están en dibujos.js (window.DIB)
(function () {
const D = window.DIB, U = {};
D[6] = D.R;   // rollito con aceituna sin relleno: el mismo dibujo con una aceituna hueca en el centro
// Cada imagen se convierte en un enlace interno una sola vez, para no repetirla en cada dibujo
function src(k) {
  if (U[k]) return U[k];
  const b = atob(D[k][8]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return (U[k] = URL.createObjectURL(new Blob([a], { type: 'image/webp' })));
}
const im = (k, x, y, s = 1, r = 0) => { const d = D[k];
  return `<image href="${src(k)}" x="${d[0]}" y="${d[1]}" width="${d[2]}" height="${d[3]}" preserveAspectRatio="none" transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}"/>`; };
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gStick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf98"/><stop offset=".3" stop-color="#f7e6bf"/><stop offset=".62" stop-color="#d3ac6c"/><stop offset="1" stop-color="#97713c"/></linearGradient>
  <filter id="fSh" x="-20%" y="-60%" width="140%" height="260%"><feDropShadow dx=".5" dy="1.1" stdDeviation=".9" flood-color="#2b220e" flood-opacity=".34"/></filter></defs></svg>`);

// ¿Esta pieza va con el dibujo anterior?
const V = window.ANTES, viejo = k => !!V && ((window.ESTILO || {}).antes || []).includes(k === 'P' ? 'p' : k === '6' ? 'R' : k);
const SC = { E: .62, I: .62, F: .92, 5: .92, X: .92, D: .95 };   // piezas que van algo más pequeñas en el palillo
const ANCHO = { p: 12, P: 12, k: 13.5, x: 24 };                   // las que cuelgan o tienen rabito
const esc = k => SC[k] || 1;
const ancho = k => viejo(k) && V.W[k] ? V.W[k] + 1.6 : ANCHO[k] || (D[k][6] - D[k][4]) * esc(k);
const medio = k => ANCHO[k] ? 0 : (D[k][6] + D[k][4]) / 2 * esc(k);
function item(k, x) {
  if (viejo(k)) return V.item(k, x);
  if (k === 'x') return `<rect x="${x - 11}" y="-13" width="22" height="26" rx="5" fill="#fff" stroke="#6f8f2f" stroke-width=".8" stroke-dasharray="2.5 1.8"/>
    <text x="${x}" y="4.5" text-anchor="middle" font-family="Fraunces, serif" font-size="12" fill="#6f8f2f">?</text>`;
  if (k === '6') return im('R', x - medio(k), 0) + im('_aol', x, 0, 1.3);
  return im(k === 'r' ? 'r_' : k, x - medio(k), 0, esc(k));   // la rellena, un poco girada para que se vea el relleno
}
function stick(x1) {
  return `<g filter="url(#fSh)"><path d="M9 0 C5 -7 -1 -5 1 0 C3 5 9 4 12 0" fill="none" stroke="#c79c5a" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M9 0 C5 -7 -1 -5 1 0 C3 5 9 4 12 0" fill="none" stroke="#f3deb0" stroke-width=".7" stroke-linecap="round" transform="translate(-.3 -.4)"/>
    <path d="M10 -1.6 H${x1} L${x1 + 8} 0 L${x1} 1.6 H10 a1.6 1.6 0 0 1 0 -3.2z" fill="url(#gStick)"/><rect x="11" y="-2.6" width="4" height="5.2" rx="1.6" fill="#b98f50"/><rect x="11.4" y="-2" width="3.2" height="1.3" rx=".6" fill="#f0d8a4"/></g>`;
}
// opts: upto (solo los n primeros), hi (índice resaltado), nums (números), rot (grados)
function gilda(items, opts = {}) {
  const keys = items.split(''), gap = 1, p = k => 'pP'.includes(k);
  let x = 18; const pos = keys.map(k => { const w = ancho(k), c = x + w / 2; x += w + gap; return c; });
  const end = x + 6, n = opts.upto == null ? keys.length : opts.upto;
  let s = viejo('palillo') ? V.stick(4, end) : stick(end);
  if (opts.hi != null && opts.hi < n) { const w = ancho(keys[opts.hi]); s = `<rect x="${pos[opts.hi] - w / 2 - 4}" y="${p(keys[opts.hi]) ? -36 : -23}" width="${w + 8}" height="${p(keys[opts.hi]) ? 74 : 46}" rx="8" fill="#f2c94c" opacity=".34"/>` + s; }
  keys.map((k, i) => i).slice(0, n).sort((a, b) => p(keys[a]) - p(keys[b])).forEach(i => { s += item(keys[i], pos[i]); });
  const hasP = keys.some(p);
  if (opts.nums) keys.slice(0, n).forEach((k, i) => { s += `<line x1="${pos[i]}" y1="-38" x2="${pos[i]}" y2="${p(k) ? -34 : -19}" stroke="#2e3a1f" stroke-width=".35" stroke-dasharray="1 1"/>
      <circle cx="${pos[i]}" cy="-42" r="4.6" fill="#2e3a1f"/><text x="${pos[i]}" y="-40" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.6" font-weight="700" fill="#fff">${i + 1}</text>`; });
  const top = opts.nums ? -48 : hasP ? -36 : -20, bottom = hasP ? 38 : 21;
  const rot = opts.rot ? ` transform="rotate(${opts.rot} ${end / 2} 0)"` : '';
  return `<svg viewBox="-2 ${top} ${end + 12} ${bottom - top}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;overflow:visible"><g${rot}>${s}</g></svg>`;
}
// Dibujos por capas para las gildas que no van en palillo
const rep = (a, f) => a.map(f).join('');
const CAPAS = {
  pepinillo: [
    () => im('_pep', 72, 0),
    () => im('_may', 72, -2, .95),
    () => im('_anl', 72, -3, .98),
    () => rep([[36, -5], [47, 1], [57, -6], [66, 1], [76, -6], [85, 2], [95, -5], [105, 0], [52, -4], [71, -3], [90, -2]], ([x, y], i) => im('t', x, y, .34, i * 47 % 80 - 40)),
    () => rep([...Array(26).keys()], i => `<path transform="translate(${30 + i * 37 % 83} ${-10 + i * 5 % 13}) rotate(${i * 50})" d="M0 -1.3 C1.6 -1.3 1.5 1 0 1.3 C-1.2 .8 -1.2 -.7 0 -1.3z" fill="${i % 4 ? (i % 3 ? '#3f7d22' : '#5f9e34') : '#fff8dc'}" stroke="#2c4a14" stroke-width=".12"/>`),
  ],
  gordal: [
    () => im('_gor', 72, 4),
    () => im('_tar', 72, -14, .9),
    () => im('mayo', 72, -23, .62),
    () => im('_ceb', 64, -26, .8, -14) + im('_ceb', 78, -24, .8, 18) + im('_ceb', 72, -31, .7, 4),
    () => im('_neg', 24, 18, 1.1) + im('_neg', 120, 18, 1.1, 180),
  ],
  plato: [
    () => im('_pla', 72, 2),
    () => im('caba', 48, 2, .78, -10) + im('caba', 74, -6, .78, 8) + im('caba', 95, 6, .78, -14),
    () => rep([[34, 10], [60, 13], [62, -12], [80, 14], [96, -10], [110, 1]], ([x, y], i) => im(i % 2 ? '_aol' : '_agu', x, y, .95, i * 20)),
    () => rep([[47, -4], [73, 5], [94, -1], [79, -13], [59, 5]], ([x, y], i) => im('_ace', x, y, 1, i * 25)),
    () => rep([[30, 0], [43, -12], [48, 16], [93, 16], [108, -8], [115, 8], [70, 17]], ([x, y], i) => im('_got', x, y, .62 + i % 3 * .14)),
  ],
  tosta: [
    () => im('_tos', 72, 0),
    () => im('_gui', 64, -2, 1.55, -90),
    () => im('_anl', 74, 1, .98, -2),
    () => rep([[42, -1], [62, -4], [83, 1], [103, -3]], ([x, y], i) => im('_aol', x, y, 1.65, i * 30)),
  ],
  coca: [
    () => im('_tos', 72, 0),
    () => im('b', 44, 1, .82, 62) + im('b', 62, 1, .82, 62),
    () => im('_anl', 97, 0, .5, 4) + im('_anl', 96, 6, .46, -3),
    () => rep([[36, -8], [53, 9], [71, -7], [80, 5], [92, -8], [109, 8], [117, -4]], ([x, y], i) => im('_agu', x, y, .85, i * 25)),
  ],
  bocata: [
    () => im('_pbo', 72, 12),
    () => im('_pic', 72, 9, .97),
    () => rep([30, 58, 86, 113], x => im('_tom', x, 4, .98)),
    () => im('_anl', 46, 0, .66, 3) + im('_anl', 98, 1, .66, -3),
    () => im('_gui', 40, -3, .95, -86) + im('_gui', 102, -4, .95, 94),
    () => im('_pta', 72, -7),
  ],
};
const VB = { pepinillo: '4 -28 136 56', gordal: '0 -40 144 72', plato: '6 -29 132 62', tosta: '10 -26 124 52', coca: '10 -26 124 52', bocata: '8 -34 128 62' };
window.capasSVG = (tipo, n) => viejo(tipo) ? V.capas(tipo, n) : `<svg viewBox="${VB[tipo]}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;overflow:visible">${CAPAS[tipo].slice(0, n).map(f => f()).join('')}</svg>`;
window.gildaSVG = gilda;
// Un dibujo suelto: letra de pieza o nombre de ingrediente
window.piezaSVG = k => { if (viejo(k)) return V.pieza(k); k = D[k + '_'] ? k + '_' : k; const d = D[k], w = d[6] - d[4], h = d[7] - d[5], l = Math.max(w, h) * 1.1;
  return `<svg viewBox="${d[4] + w / 2 - l / 2} ${d[5] + h / 2 - l / 2} ${l} ${l}" style="width:100%;height:100%;overflow:visible">${im(k, 0, 0)}</svg>`; };
document.querySelectorAll('[data-gilda]').forEach(el => {
  const o = {};
  if (el.dataset.hi !== undefined) o.hi = +el.dataset.hi;
  if (el.dataset.upto !== undefined) o.upto = +el.dataset.upto;
  if (el.dataset.nums !== undefined) o.nums = true;
  if (el.dataset.rot !== undefined) o.rot = +el.dataset.rot;
  el.innerHTML = gilda(el.dataset.gilda, o);
});
})();
