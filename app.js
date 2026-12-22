(function () {
const $app = document.getElementById('app');
const img = k => `img/${k}.webp`;
const draw = (g, o) => window.gildaSVG(g, o || {});
const dib = (r, o) => r.barca ? window.capasSVG(r.barca, o && o.upto != null ? o.upto : r.pasos.length) : draw(r.g, o);
const nombres = r => r.barca ? r.pasos.map(x => x[0]) : r.g.split('').map(k => PIEZAS[k][0]);
const FIN = 'Un hilo de aceite de oliva virgen extra y de un solo bocado.';
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const top = (t, back = '#/') => `<div class="top"><a class="back" href="${back}" aria-label="Volver">‹</a><b>${t}</b></div>`;
const TAG = { imp: 'Imprescindible', rec: 'Recomendado', opt: 'Opcional' };

// Guardado de la lista de la compra en el móvil
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

// Construye los pasos de una receta
function pasos(r) {
  if (r.barca) return (r.prep || []).map(t => ({ titulo: 'Prepara', sub: t, upto: 0 }))
    .concat(r.pasos.map(([titulo, sub], i) => ({ titulo, sub, upto: i + 1 })), { titulo: '¡Lista!', sub: r.fin, upto: r.pasos.length, fin: true });
  const keys = r.g.split('');
  const s = r.prep.map(t => ({ titulo: 'Prepara', sub: t, upto: 0 }));
  keys.forEach((k, i) => {
    let [n, sub] = PIEZAS[k];
    if (i === 0) sub = 'Hasta el nudo del palillo. ' + sub;
    if (i === keys.length - 1 && 'or'.includes(k)) sub = 'Cierra la gilda y aprieta un poco.';
    s.push({ titulo: n, sub, upto: i + 1, hi: i });
  });
  s.push({ titulo: '¡Lista!', sub: (r.extraFin ? r.extraFin + ' ' : '') + (r.fin || FIN), upto: keys.length, fin: true });
  return s;
}

const V = {
  home() {
    return `
    <div class="hero"><img src="${img('cover')}" alt=""><div><div class="small" style="color:#dfe6c9;">Guía de bolsillo</div><h1>Gildas</h1></div></div>
    <div class="wrap">
      <div class="tiles">
        <a class="tile big" href="#/receta/clasica"><div class="draw">${draw('opapo')}</div><div><b>Haz una gilda</b><br><span>La clásica, paso a paso</span></div></a>
        <a class="tile" href="#/recetas"><div class="ic">📖</div><div><b>Recetas</b><br><span>${RECETAS.length} gildas, ${RECETAS.filter(r => r.chef).length} de chefs</span></div></a>
        <a class="tile" href="#/compra/carrefour"><div class="ic">🛒</div><div><b>Lista de compra</b><br><span>Carrefour o Mercadona</span></div></a>
        <a class="tile" href="#/inventa"><div class="ic">✨</div><div><b>Inventa la tuya</b><br><span>Gilda IBS</span></div></a>
        <a class="tile" href="#/trucos"><div class="ic">✅</div><div><b>Trucos</b><br><span>Y errores típicos</span></div></a>
        <a class="tile" href="#/acompana"><div class="ic">🍺</div><div><b>Para beber y picar</b><br><span>Cerveza, txakoli, patatas</span></div></a>
        <a class="tile" href="#/librito"><div class="ic">📕</div><div><b>El librito</b><br><span>Léelo en el móvil</span></div></a>
      </div>
    </div>
    <div class="foot"><a href="#/creditos">Créditos de fotos</a></div>`;
  },

  recetas() {
    const fila = r => `
      <a class="card rec" href="#/receta/${r.id}">
        ${r.foto ? `<img src="${img(r.foto)}" alt="" loading="lazy">` : `<div class="ph" style="padding:4px;">${dib(r)}</div>`}
        <div><div><span class="num">${r.n}</span><b>${r.nombre}</b></div>
        ${r.chef ? `<div class="small">${r.chef}</div>` : ''}
        <span class="pill">${r.tag}</span><div class="draw">${dib(r)}</div></div>
      </a>`;
    return top('Recetas') + `<div class="wrap">
      ${RECETAS.filter(r => !r.chef).map(fila).join('')}
      <h2 style="margin:26px 0 4px;">De grandes chefs</h2>
      <p class="small" style="margin-top:0;">Con estrellas Michelin (★), premiadas o de cocineros conocidos. Todas se pueden hacer en casa.</p>
      ${RECETAS.filter(r => r.chef).map(fila).join('')}
      <div class="card"><h3>Y tres para probar fuera</h3>${CURIOSIDADES.map(([n, s]) => `<p style="margin:.5em 0;"><b>${n}</b><br><span class="small">${s}</span></p>`).join('')}</div>
    </div>`;
  },

  receta(id) {
    const r = RECETAS.find(x => x.id === id); if (!r) return V.home();
    const back = id === 'clasica' ? '#/' : '#/recetas';
    return top(r.nombre, back) + `<div class="wrap">
      ${r.foto ? `<img class="photo" src="${img(r.foto)}" alt="">` : ''}
      <div class="bigdraw" style="margin-top:12px;">${dib(r)}</div>
      <div class="seq">${nombres(r).map(n => `<i>${n}</i>`).join('')}</div>
      ${r.chef ? `<p style="margin-bottom:0;"><b>${r.chef}</b> <span class="pill">${r.tag}</span></p>` : ''}
      <p>${r.desc}</p>
      <div class="card"><h3>Necesitas (para ${r.para || 1})</h3><ul class="ing">${r.ing.map(i => `<li>${i}</li>`).join('')}</ul></div>
      <div class="tip">💡 ${r.truco}</div>
      ${r.origen ? `<p class="small">${r.origen} <a href="${r.url}" target="_blank" rel="noopener" style="text-decoration:underline;">Ver fuente</a></p>` : ''}
    </div>
    <div class="nav2"><a class="btn" href="#/paso/${r.id}/0">Empezar paso a paso ›</a></div>`;
  },

  paso(id, n) {
    const r = RECETAS.find(x => x.id === id); if (!r) return V.home();
    const s = pasos(r); n = Math.max(0, Math.min(+n || 0, s.length - 1));
    const p = s[n];
    const d = p.upto === 0 ? `<div style="display:grid;place-items:center;height:100%;font-size:4rem;">🧻</div>` : dib(r, { upto: p.upto, hi: p.fin ? undefined : p.hi });
    return top(r.nombre, '#/receta/' + r.id) + `<div class="wrap" id="swipe">
      <div class="steps">${s.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="bigdraw">${d}</div>
      <div style="margin-top:18px;"><div class="stepnum">${p.fin ? '✓' : n + 1}</div>
      <div class="steptext">${p.titulo}</div><div class="stepsub">${p.sub}</div></div>
      ${p.fin && r.foto ? `<img class="photo" style="margin-top:16px;" src="${img(r.foto)}" alt="">` : ''}
      ${p.fin ? `<div class="tip" style="margin-top:14px;">💡 ${r.truco}</div>` : ''}
    </div>
    <div class="nav2">
      ${n > 0 ? `<a class="btn light" href="#/paso/${id}/${n - 1}">‹ Atrás</a>` : ''}
      ${p.fin ? `<a class="btn" href="#/recetas">Otra receta</a>` : `<a class="btn" href="#/paso/${id}/${n + 1}">Siguiente ›</a>`}
    </div>`;
  },

  compra(tienda) {
    const T = COMPRA[tienda] || COMPRA.carrefour; tienda = COMPRA[tienda] ? tienda : 'carrefour';
    const done = store.get('compra_' + tienda);
    let total = 0, extra = 0;
    const row = it => {
      if (it.sec) return `<div class="sec">${it.sec}</div>`;
      if (it.extra) extra += it.p; else total += it.p;
      return `<div class="item ${done[it.id] ? 'done' : ''}" data-id="${it.id}">
        <div class="chk">✓</div>
        <div class="pimg">${it.img ? `<img class="${it.frame ? 'frame' : ''}" src="${img(it.img)}" alt="" loading="lazy">` : '<span style="font-size:2rem;">🧺</span>'}</div>
        <div><div class="nm">${it.n}</div><div class="mk">${it.m}</div>
        <div class="al">${it.alt || ''}</div>
        <div style="margin-top:4px;"><span class="pr">≈ ${eur(it.p)}</span> ${it.t ? `<span class="pill t-${it.t}">${TAG[it.t]}</span>` : ''}</div></div>
      </div>`;
    };
    const lista = T.items.map(row).join('');
    const fuera = COMPRA.fuera.map(row).join('');
    return top('Lista de la compra') + `<div class="wrap">
      <div class="tabs"><a href="#/compra/carrefour" class="${tienda === 'carrefour' ? 'on' : ''}">Carrefour</a><a href="#/compra/mercadona" class="${tienda === 'mercadona' ? 'on' : ''}">Mercadona</a></div>
      <p class="small">Toca un producto para tacharlo. Se queda guardado en este móvil. Precios orientativos (dic. 2026).</p>
      ${lista}
      <div class="sec">Fuera del súper</div>${fuera}
      <div class="total"><span>Kit básico</span><span>≈ ${eur(total)}</span></div>
      <p class="small" style="text-align:right;">Extras para picar: ≈ ${eur(extra)} más</p>
      <div class="card"><h3>¿Quieres hacer las variantes?</h3>
        ${COMPRA.variantes.map(v => `<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--linea);"><span>${v.n}</span><span class="small">${v.para}</span></div>`).join('')}
      </div>
      <button class="btn light" id="reset">Desmarcar todo</button>
    </div>`;
  },

  inventa() {
    const sel = Object.assign({ verde: 'o', salado: 'a', acido: 'p', extra: '' }, store.get('inventa'));
    const g = sel.verde + sel.acido + sel.salado + sel.extra + sel.verde;
    const grupo = (k, t) => `<h3>${t}</h3><div class="choice">${COMBINA[k].map(([c, n]) => `<button data-k="${k}" data-v="${c}" class="${sel[k] === c ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    return top('Inventa la tuya') + `<div class="wrap">
      <h2>Gilda IBS</h2>
      <p class="small">La regla: algo <b>salado</b>, algo <b>ácido</b> y algo <b>verde</b>, y que quepa en un bocado.</p>
      <div class="bigdraw" style="height:170px;">${draw(g)}</div>
      <div class="seq">${g.split('').map(k => `<i>${PIEZAS[k][0]}</i>`).join('')}</div>
      ${grupo('verde', '1 · Algo verde')}${grupo('acido', '2 · Algo ácido')}${grupo('salado', '3 · Algo salado')}${grupo('extra', '4 · Un extra')}
      <div class="tip">✍️ Cuando des con la buena, apúntala en la página “Gilda IBS” del librito.</div>
    </div>`;
  },

  trucos() {
    return top('Trucos y errores') + `<div class="wrap">` + TRUCOS.map(([ok, t, s]) => `
      <div class="card truco"><div class="s" style="background:${ok ? 'var(--oliva)' : 'var(--rojo)'}">${ok ? '✓' : '✕'}</div>
      <div><b>${t}</b><div class="small">${s}</div></div></div>`).join('') + `</div>`;
  },

  acompana() {
    const p = (im, t, s) => `<div class="card rec"><div class="pimg" style="width:70px;height:70px;"><img src="${img(im)}" alt=""></div><div><b>${t}</b><div class="small">${s}</div></div></div>`;
    return top('Para beber y picar') + `<div class="wrap">
      <h2>Para beber</h2>
      ${p('b_estrella', 'Estrella Galicia Especial', 'La cerveza de la gilda clásica. Muy fría, en vaso fino y sin mucha espuma. La malta contrasta la sal; las burbujas limpian la boca.')}
      ${p('b_txakoli', 'Txakoli', 'El blanco vasco, ácido y con aguja. La pareja natural en Donostia. Txomin Etxaniz, Ameztoi o Gaintza.')}
      <div class="card"><b>Otras opciones</b><div class="small">Vermut rojo con hielo y naranja · Manzanilla de Sanlúcar bien fría · Sidra natural · Para la de boquerón, una radler; para queso, una IPA suave.</div></div>
      <h2 style="margin-top:20px;">Para picar</h2>
      ${p('p_bonilla', 'Patatas Bonilla a la Vista', 'Fritas en aceite de oliva. Si no hay: San Nicasio o Torres.')}
      ${p('p_almendras', 'Almendra marcona frita', 'Un bol al lado de la tabla.')}
      ${p('p_berberechos', 'Berberechos al natural', 'Lata abierta, unas gotas de salsa Espinaler y pimienta negra.')}
      ${p('p_espinaler', 'Salsa Espinaler', 'La de las bodegas de Barcelona a la hora del vermut.')}
    </div>`;
  },

  librito() {
    return top('El librito') + `<div class="wrap">
      <img class="photo" src="${img('belarra')}" alt="">
      <h2 style="margin-top:16px;">El librito de las gildas</h2>
      <p>Historia, ingredientes, recetas, bebidas y los mejores sitios de Donostia, Madrid, Valencia y Barcelona. En PDF, para leer en el móvil.</p>
      <a class="btn" href="librito.pdf" target="_blank" rel="noopener">Abrir el librito (PDF)</a>
      <p class="small" style="margin-top:10px;">Si pesa mucho, espera unos segundos a que cargue.</p>
    </div>`;
  },

  creditos() {
    return top('Créditos') + `<div class="wrap small">
      <p><b>Fotos de Wikimedia Commons:</b> portada, Biskuit (CC BY-SA 2.0) · aceitunas, Juan Emilio Prades Bel (CC BY-SA 4.0) · Belarra, Christian Fenske / Gozatu! (CC BY-SA 4.0).</p>
      <p><b>Fotos de producto:</b> colaboradores de Open Food Facts (openfoodfacts.org), CC BY-SA, recortadas. Las marcas pertenecen a sus propietarios.</p>
      <p><b>Gildas de chefs:</b> cada receta enlaza su fuente. Paco Roncero: Google Arts &amp; Culture. Mano Lenta: Gasteiz Hoy. Disfrutar: Gastronomía &amp; Cía. Esta guía no tiene relación con los chefs ni con sus restaurantes.</p>
      <p><b>Ilustraciones:</b> hechas para esta guía.</p>
      <p>Guía personal, no comercial, hecha como regalo. Diciembre de 2026.</p>
    </div>`;
  },
};

function route() {
  const [, a, b, c] = (location.hash || '#/').split('/');
  let html;
  if (a === 'recetas') html = V.recetas();
  else if (a === 'receta') html = V.receta(b);
  else if (a === 'paso') html = V.paso(b, c);
  else if (a === 'compra') html = V.compra(b);
  else if (V[a] && a !== 'home') html = V[a]();
  else html = V.home();
  $app.innerHTML = html;
  window.scrollTo(0, 0);
}

// Clics: tachar productos, inventa, desmarcar
$app.addEventListener('click', e => {
  const it = e.target.closest('.item');
  if (it) {
    const t = location.hash.split('/')[2] || 'carrefour', k = 'compra_' + t, d = store.get(k);
    d[it.dataset.id] = !d[it.dataset.id]; store.set(k, d);
    it.classList.toggle('done', d[it.dataset.id]); return;
  }
  const ch = e.target.closest('.choice button');
  if (ch) { const s = store.get('inventa'); s[ch.dataset.k] = ch.dataset.v; store.set('inventa', s); const y = scrollY; route(); scrollTo(0, y); return; }
  if (e.target.id === 'reset') { const t = location.hash.split('/')[2] || 'carrefour'; store.set('compra_' + t, {}); route(); }
});

// Deslizar el dedo en el paso a paso
let x0 = null;
$app.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
$app.addEventListener('touchend', e => {
  if (x0 === null || !location.hash.startsWith('#/paso/')) return;
  const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) < 60) return;
  const [, , id, n] = location.hash.split('/'), max = pasos(RECETAS.find(r => r.id === id)).length - 1;
  const m = Math.max(0, Math.min(max, +n + (dx < 0 ? 1 : -1)));
  if (m !== +n) location.hash = `#/paso/${id}/${m}`;
});

window.addEventListener('hashchange', route);
route();
})();
