(function () {
const $app = document.getElementById('app');
const img = k => `img/${k}.webp`;
const draw = (g, o) => window.gildaSVG(g, o || {});
const dib = (r, o) => r.barca ? window.capasSVG(r.barca, o && o.upto != null ? o.upto : r.pasos.length) : draw(r.g, o);
const nombres = r => r.barca ? r.pasos.map(x => x[0]) : r.g.split('').map(k => PIEZAS[k][0]);
const FIN = 'Un hilo de aceite de oliva virgen extra y de un solo bocado.';
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const LL = id => LLEVA[id].split(' ');
// Ingredientes del buscador, del más usado al menos. Se agrupan por nombre corto (Pan, Queso…)
const corto = i => ING[i].b;
const FILTRO = Object.keys(ING).filter(i => ING[i].f !== 0)
  .map(i => ({ i, b: corto(i), c: RECETAS.filter(r => LL(r.id).some(x => corto(x) === corto(i))).length }))
  .filter(x => x.c).sort((a, b) => b.c - a.c);
let filtro = [];
const cumple = r => filtro.every(b => LL(r.id).some(x => corto(x) === b));
const icono = i => ING[i].k ? window.piezaSVG(ING[i].k) : `<span>${ING[i].e}</span>`;
const top = (t, back = '#/') => `<div class="top"><a class="back" href="${back}" aria-label="Volver">‹</a><b>${t}</b></div>`;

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
        <a class="tile" href="#/recetas"><div class="ic">📖</div><div><b>Recetas</b><br><span>${RECETAS.length} gildas, ${RECETAS.filter(r => r.chef).length} de chefs y famosos</span></div></a>
        <a class="tile" href="#/compra"><div class="ic">🛒</div><div><b>Lista de compra</b><br><span>Elige gildas y sal a comprar</span></div></a>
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
      <a class="card rec" data-r="${r.id}" href="#/receta/${r.id}">
        ${r.foto ? `<img src="${img(r.foto)}" alt="" loading="lazy">` : `<div class="ph" style="padding:4px;">${dib(r)}</div>`}
        <div><div><span class="num">${r.n}</span><b>${r.nombre}</b></div>
        ${r.chef ? `<div class="small">${r.chef}</div>` : ''}
        <span class="pill">${r.tag}</span><div class="draw">${dib(r)}</div></div>
      </a>`;
    return top('Recetas') + `
    <div class="fil"><div class="filbar">${FILTRO.map(x => `<button data-f="${x.b}"><i>${icono(x.i)}</i>${x.b}</button>`).join('')}</div></div>
    <div class="wrap" style="padding-top:10px;">
      <p class="small" id="filinfo" style="margin:0 0 10px;"></p>
      ${RECETAS.filter(r => !r.chef).map(fila).join('')}
      <h2 id="hchef" style="margin:26px 0 4px;">De chefs y famosos</h2>
      <p class="small" id="pchef" style="margin-top:0;">Con estrellas Michelin (★), premiadas, de MasterChef o de YouTube. Todas se pueden hacer en casa.</p>
      ${RECETAS.filter(r => r.chef).map(fila).join('')}
      <div class="card" id="fuera"><h3>Y estas, para probar fuera</h3>${CURIOSIDADES.map(([n, s, u]) => `<p style="margin:.5em 0;"><b>${n}</b><br><span class="small">${s}${u ? ` <a href="${u}" target="_blank" rel="noopener" style="text-decoration:underline;">Ver</a>` : ''}</span></p>`).join('')}</div>
    </div>`;
  },

  receta(id) {
    const r = RECETAS.find(x => x.id === id); if (!r) return V.home();
    const ch = CHEF[id] || {};
    const back = id === 'clasica' ? '#/' : '#/recetas';
    return top(r.nombre, back) + `<div class="wrap">
      ${r.foto ? `<img class="photo" src="${img(r.foto)}" alt="">` : ''}
      <div class="bigdraw" style="margin-top:12px;">${dib(r)}</div>
      <div class="seq">${nombres(r).map(n => `<i>${n}</i>`).join('')}</div>
      ${r.chef ? `<div class="chef">${ch.foto ? `<img src="${ch.foto}" alt="${r.chef}">` : '<span>🧑‍🍳</span>'}<div><b>${r.chef}</b><br><span class="pill">${r.tag}</span></div>
        ${ch.ig ? `<a href="https://www.instagram.com/${ch.ig}/" target="_blank" rel="noopener">Instagram${ch.de ? `<br><small>${ch.de}</small>` : ''}</a>` : ''}</div>` : ''}
      <p>${r.desc}</p>
      <div class="card"><h3>Necesitas (para ${r.para || 1})</h3><ul class="ing">${r.ing.map(i => `<li>${i}</li>`).join('')}</ul></div>
      ${ch.yt ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${ch.yt}" title="${ch.pie}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="small">${ch.pie}</p>` : ''}
      ${ch.post ? `<div class="vid ig"><iframe src="https://www.instagram.com/${ch.post}/embed/" title="${ch.pie}" loading="lazy" allowfullscreen></iframe></div><p class="small">${ch.pie} <a href="https://www.instagram.com/${ch.post}/" target="_blank" rel="noopener" style="text-decoration:underline;">Abrir en Instagram</a></p>` : ''}
      ${ch.ver ? `<a class="btn light" style="margin-bottom:14px;" href="${ch.verUrl || r.url}" target="_blank" rel="noopener">${ch.verUrl ? '▶️' : '📷'} ${ch.ver}</a>` : ''}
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

  // Paso 1: elegir gildas. Paso 2: la lista de cada súper
  compra(tienda) {
    const sel = store.get('gildas_sel'), eleg = RECETAS.filter(r => sel[r.id]);
    if (!tienda || !eleg.length) {
      return top('Lista de la compra') + `<div class="wrap">
        <h2>¿Qué gildas quieres hacer?</h2>
        <div class="choice"><button data-pick="todas">Todas</button><button data-pick="chefs">Chefs y famosos</button><button data-pick="ninguna">Ninguna</button></div>
        <div class="picks">${RECETAS.map(r => `<button class="pick ${sel[r.id] ? 'on' : ''}" data-pick="${r.id}"><div>${dib(r)}</div><span>${r.nombre}</span></button>`).join('')}</div>
      </div>
      <div class="nav2"><a class="btn ${eleg.length ? '' : 'off'}" id="verlista" href="#/compra/carrefour">Ver mi lista (${eleg.length}) ›</a></div>`;
    }
    const c = tienda === 'mercadona' ? 'm' : 'c'; tienda = c === 'm' ? 'mercadona' : 'carrefour';
    const nom = c === 'm' ? 'Mercadona' : 'Carrefour', otra = c === 'm' ? 'c' : 'm', onom = c === 'm' ? 'Carrefour' : 'Mercadona';
    const done = store.get('compra_' + tienda), mapa = {};
    eleg.forEach(r => LL(r.id).forEach(i => (mapa[i] = mapa[i] || []).push(r.nombre)));
    const todos = Object.keys(ING).filter(i => mapa[i]);
    const row = i => {
      const x = ING[i], t = x[c], para = mapa[i];
      return `<div class="item ${done[i] ? 'done' : ''}" data-id="${i}">
        <div class="chk">✓</div>
        <div class="pimg">${t.img ? `<img class="${t.frame ? 'frame' : ''}" src="${img(t.img)}" alt="" loading="lazy">` : `<div class="ico">${icono(i)}</div>`}</div>
        <div><div class="nm">${x.n}</div>${t.no ? '' : `<div class="mk">${t.m}</div>`}
        <div class="al">${t.alt || ''}</div>
        ${(t.no || t.duda) && x.otro ? `<div class="al"><b>${t.no ? 'Dónde' : 'Si no'}:</b> ${x.otro}</div>` : ''}
        ${t.p ? `<span class="pr">≈ ${eur(t.p)}</span>` : ''}
        ${para ? `<div class="al">Para: ${para.length > 3 ? para.length + ' de tus gildas' : para.join(', ')}</div>` : ''}</div>
      </div>`;
    };
    const si = todos.filter(i => !ING[i][c].no && !ING[i][c].duda), duda = todos.filter(i => ING[i][c].duda), no = todos.filter(i => ING[i][c].no);
    const nada = no.filter(i => ING[i][otra].no), alli = no.filter(i => !ING[i][otra].no);
    const extra = PICAR.split(' ').filter(i => !mapa[i]);
    const total = si.concat(duda).reduce((s, i) => s + (ING[i][c].p || 0), 0), sin = si.concat(duda).filter(i => !ING[i][c].p).length;
    const caja = (t, s, l) => l.length ? `<div class="sec">${t}</div>${s ? `<p class="small" style="margin-top:0;">${s}</p>` : ''}${l.map(row).join('')}` : '';
    return top('Lista de la compra', '#/compra') + `<div class="wrap">
      <div class="tabs"><a href="#/compra/carrefour" class="${c === 'c' ? 'on' : ''}">Carrefour</a><a href="#/compra/mercadona" class="${c === 'm' ? 'on' : ''}">Mercadona</a></div>
      <p class="small">Para ${eleg.length === 1 ? 'una gilda: ' + eleg[0].nombre : eleg.length + ' gildas'}. <a href="#/compra" style="text-decoration:underline;">Cambiar</a><br>Toca un producto para tacharlo. Los productos y precios (dic. 2026) pueden cambiar según la tienda.</p>
      ${caja('En ' + nom, '', si)}
      ${caja('Puede que no lo tengan', 'Mira en la tienda. Si no está, abajo te digo dónde.', duda)}
      ${caja('Solo en ' + onom, '', alli)}
      ${caja('Ni en Carrefour ni en Mercadona', 'No lo hemos encontrado en ninguno de los dos. Hay que comprarlo en otro sitio.', nada)}
      ${total ? `<div class="total"><span>Con precio</span><span>≈ ${eur(total)}</span></div>${sin ? `<p class="small" style="text-align:right;">Faltan por sumar ${sin} ${sin === 1 ? 'producto' : 'productos'} sin precio</p>` : ''}` : ''}
      <details class="card" style="margin-top:14px;"><summary><b>Para beber y picar</b></summary><div style="margin-top:10px;">${extra.map(row).join('')}</div></details>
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

  trucos(n) {
    n = Math.max(0, Math.min(+n || 0, TRUCOS.length - 1));
    const t = TRUCOS[n], ult = n === TRUCOS.length - 1;
    return top('Trucos y errores') + `<a class="slide ${t.ok ? 'si' : 'no'}" href="#/trucos/${ult ? 0 : n + 1}">
      <div class="simg ${t.d ? 'dd' : ''}">${t.im ? `<img src="${img(t.im)}" alt="">` : draw(t.d)}<span class="semo">${t.e}</span></div>
      <div class="stxt"><span class="smark">${t.ok ? '✓ Hazlo' : '✕ Evítalo'}</span><h2>${t.t}</h2><p>${t.s}</p></div>
    </a>
    <div class="nav2"><a class="btn light" ${n ? `href="#/trucos/${n - 1}"` : 'style="visibility:hidden"'}>‹</a><div class="cuenta">${n + 1} / ${TRUCOS.length}</div><a class="btn" href="${ult ? '#/' : '#/trucos/' + (n + 1)}">${ult ? 'Fin' : '›'}</a></div>`;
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
      <p><b>Gildas de chefs:</b> cada receta enlaza su fuente. Paco Roncero: Google Arts &amp; Culture. Mano Lenta: Gasteiz Hoy. Disfrutar: Gastronomía &amp; Cía. Jordi Cruz: Rísbel Magazine. Esta guía no tiene relación con los chefs ni con sus restaurantes.</p>
      <p><b>Foto de Pedro Subijana:</b> Marcodidio, Wikimedia Commons (CC BY-SA 4.0), recortada. Los vídeos y publicaciones se ven desde YouTube e Instagram y son de sus autores.</p>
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
  else if (V[a] && a !== 'home') html = V[a](b);
  else html = V.home();
  $app.innerHTML = html;
  if (a === 'recetas') filtra();
  window.scrollTo(0, 0);
}

// Enseña solo las gildas que llevan los ingredientes marcados, sin repintar la página
function filtra() {
  const ok = RECETAS.filter(cumple), ids = ok.map(r => r.id);
  document.querySelectorAll('[data-r]').forEach(el => { el.style.display = ids.includes(el.dataset.r) ? '' : 'none'; });
  document.querySelectorAll('[data-f]').forEach(el => {
    const b = el.dataset.f, on = filtro.includes(b);
    el.className = on ? 'on' : '';
    el.disabled = !on && !ok.some(r => LL(r.id).some(x => corto(x) === b));
  });
  document.getElementById('filinfo').innerHTML = filtro.length ? `<b>${ok.length}</b> ${ok.length === 1 ? 'gilda' : 'gildas'} con ${filtro.join(' + ').toLowerCase()} · <a id="filx" style="text-decoration:underline;cursor:pointer;">Quitar filtro</a>` : 'Toca un ingrediente para ver sus gildas. Puedes marcar varios.';
  const chef = ok.some(r => r.chef);
  ['hchef', 'pchef'].forEach(i => { document.getElementById(i).style.display = chef ? '' : 'none'; });
  document.getElementById('fuera').style.display = filtro.length ? 'none' : '';
}

// Clics: tachar productos, inventa, desmarcar
$app.addEventListener('click', e => {
  const fb = e.target.closest('[data-f]');
  if (fb) { const b = fb.dataset.f; filtro = filtro.includes(b) ? filtro.filter(x => x !== b) : filtro.concat(b); filtra(); return; }
  if (e.target.id === 'filx') { filtro = []; filtra(); return; }
  const pk = e.target.closest('[data-pick]');
  if (pk) {
    const v = pk.dataset.pick, s = store.get('gildas_sel');
    if (v === 'todas' || v === 'chefs' || v === 'ninguna') RECETAS.forEach(r => { s[r.id] = v === 'todas' || (v === 'chefs' && !!r.chef); });
    else s[v] = !s[v];
    store.set('gildas_sel', s);
    document.querySelectorAll('.pick').forEach(el => el.classList.toggle('on', !!s[el.dataset.pick]));
    const n = RECETAS.filter(r => s[r.id]).length, b = document.getElementById('verlista');
    b.textContent = `Ver mi lista (${n}) ›`; b.classList.toggle('off', !n); return;
  }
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
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) < 60) return;
  if (location.hash.startsWith('#/trucos')) {
    const n = +location.hash.split('/')[2] || 0, m = Math.max(0, Math.min(TRUCOS.length - 1, n + (dx < 0 ? 1 : -1)));
    if (m !== n) location.hash = '#/trucos/' + m; return;
  }
  if (!location.hash.startsWith('#/paso/')) return;
  const [, , id, n] = location.hash.split('/'), max = pasos(RECETAS.find(r => r.id === id)).length - 1;
  const m = Math.max(0, Math.min(max, +n + (dx < 0 ? 1 : -1)));
  if (m !== +n) location.hash = `#/paso/${id}/${m}`;
});

window.addEventListener('hashchange', route);
route();
})();
