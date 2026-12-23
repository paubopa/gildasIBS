(function () {
const $app = document.getElementById('app');
const img = k => `img/${k}.webp`;
const draw = (g, o) => window.gildaSVG(g, o || {});
const dib = (r, o) => r.barca ? window.capasSVG(r.barca, o && o.upto != null ? o.upto : r.pasos.length) : draw(r.g, o);
const nombres = r => r.barca ? r.pasos.map(x => x[0]) : r.g.split('').map(k => PIEZAS[k][0]);
const FIN = 'Un hilo de aceite de oliva virgen extra y de un solo bocado.';
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Guardado en el móvil
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

// Gildas inventadas: se guardan como { id: { nombre, g } } y aquí se convierten en recetas completas
function mias() {
  return Object.entries(store.get('mias')).map(([id, x]) => {
    const ks = x.g.split(''), uni = [...new Set(x.g.replace(/P/g, 'p'))], nom = k => ING[PIEZA_ING[k]].n.toLowerCase(), hay = l => uni.filter(k => l.includes(k));
    const dados = hay('njqtBH12Y'), prep = ['Escúrrelo todo y sécalo con papel.'];
    if (dados.length) prep.push('Corta en dados: ' + dados.map(nom).join(', ') + '.');
    if (hay('g').length) prep.push('Saca cintas del pepinillo con un pelador y enróllalas.');
    if (hay('h').length) prep.push('Cuece los huevos de codorniz 4 minutos, enfríalos y pélalos.');
    if (hay('E').length) prep.push('Cuece las puntas de espárrago verde 3 minutos y enfríalas en agua con hielo.');
    if (hay('N').length) prep.push('Encurte la cebolla roja: 30 minutos en vinagre, con una pizca de sal y otra de azúcar.');
    if (hay('W').length) prep.push('Corta el chorizo en rodajas de 1 cm.');
    if (hay('3').length) prep.push('Haz bolitas de melón con un sacabolas, o córtalo en dados.');
    if (hay('4').length) prep.push('Quita el hueso a los dátiles.');
    return { id, mia: 1, n: '✎', nombre: esc(x.nombre), tag: 'Creada por mí', g: x.g, prep, dif: prep.length > 1 ? 2 : 1,
      desc: 'Una gilda inventada por ti.', ing: uni.map(k => { const c = ks.filter(z => z === k || k === 'p' && z === 'P').length; return PIEZAS[k][0] + (c > 1 ? ' × ' + c : ''); }).concat('Aceite de oliva virgen extra'),
      truco: ks.length > 5 ? 'Con seis piezas usa un palillo de 12 a 15 cm. Son dos bocados.' : 'Haz una y pruébala antes de montar muchas.', lleva: uni.map(k => PIEZA_ING[k]).join(' ') + ' aove pal' };
  });
}
const todas = () => RECETAS.concat(mias());
const dif = r => r.mia ? r.dif : DIFICULTAD[r.id];
const LL = id => (LLEVA[id] || (mias().find(r => r.id === id) || { lleva: '' }).lleva).split(' ');
const corto = i => ING[i].b;
const nivel = r => `<span class="dif d${dif(r)}"><i></i><i></i><i></i>${NIVEL[dif(r)]}</span>`;

// Qué le falta a una gilda si solo tienes la cesta (los palillos no cuentan; la coca hace de pan)
const falta = r => LL(r.id).filter(i => i && i !== 'pal' && !CESTA.includes(i) && !CAMBIO[i]);
const conCesta = r => !falta(r).length;
const sello = r => conCesta(r) ? '<span class="pill ces">🎁 Con tu cesta</span>' : '';
const probadas = () => { const n = store.get('notas'); return todas().filter(r => n[r.id]).length; };
const nota = r => store.get('notas')[r.id] || 0;
const estrellas = r => `<div class="nota"><b>¿La has probado?</b><div>${[1, 2, 3, 4, 5].map(n => `<button data-nota="${r.id}" data-n="${n}" class="${n <= nota(r) ? 'on' : ''}" aria-label="${n} ${n === 1 ? 'estrella' : 'estrellas'}">★</button>`).join('')}</div></div>`;

// Filtros. Recetas y Compra tienen cada una los suyos
const FILTROS = { recetas: { al: [], dif: '', aut: '', ces: 0 }, compra: { al: [], dif: '', aut: '', ces: 0 } };
const F = () => FILTROS[location.hash.startsWith('#/compra') ? 'compra' : 'recetas'];
const tiene = (r, b) => LL(r.id).some(x => corto(x) === b);
const cumple = r => { const f = F();
  return (!f.ces || conCesta(r)) && f.al.every(b => tiene(r, b)) && (!f.dif || dif(r) === +f.dif)
    && (!f.aut || (f.aut === '-' ? !r.chef && !r.mia : f.aut === '+' ? !!r.chef : f.aut === 'yo' ? !!r.mia : r.chef === f.aut)); };
const alimentos = () => { const rs = todas(), v = {};
  Object.keys(ING).filter(i => ING[i].f !== 0 && !v[corto(i)] && (v[corto(i)] = 1)).forEach(i => { v[corto(i)] = { i, b: corto(i), c: rs.filter(r => tiene(r, corto(i))).length }; });
  return Object.values(v).filter(x => x.c).sort((p, q) => q.c - p.c); };
const GRUPOS = [['yo', 'Creadas por mí', r => r.mia], ['cesta', 'Pensadas para tu cesta', r => r.cesta], ['base', 'Clásica y variantes', r => !r.chef && !r.mia && !r.cesta], ['chef', 'De chefs y famosos', r => r.chef]];

function barra() {
  const f = F(), op = (v, t, s) => `<option value="${v}" ${s === v ? 'selected' : ''}>${t}</option>`;
  const chefs = [...new Set(RECETAS.filter(r => r.chef).map(r => r.chef))].sort((p, q) => p.localeCompare(q, 'es'));
  return `<div class="fil"><div class="filbar">
      <button id="abre">Alimento</button>
      <select id="fdif" aria-label="Dificultad">${op('', 'Dificultad', f.dif)}${[1, 2, 3].map(n => op('' + n, NIVEL[n], f.dif)).join('')}</select>
      <select id="faut" aria-label="Autor">${op('', 'Autor', f.aut)}${op('-', 'Sin autor', f.aut)}${op('+', 'Con autor', f.aut)}${mias().length ? op('yo', 'Creadas por mí', f.aut) : ''}<optgroup label="Por nombre">${chefs.map(c => op(c, c, f.aut)).join('')}</optgroup></select>
    </div><button id="fces" class="fces">🎁 Solo las que salen con mi cesta</button><p class="small" id="filinfo"></p></div>
    <div class="panel" id="panel" hidden><div class="ptop"><b>Elige alimentos</b><button data-cierra aria-label="Cerrar">✕</button></div>
      <div class="palim">${alimentos().map(x => `<button data-f="${x.b}"><i>${icono(x.i)}</i><span>${x.b}</span></button>`).join('')}</div>
      <div class="pbot"><button class="btn light" id="fal">Quitar</button><button class="btn" data-cierra id="pver"></button></div></div>`;
}
// Las fotos de la compra pesan: se cargan solo al abrir la lista
let pide = 0;
function pideFotos() {
  if (window.FOTO || pide) return;
  pide = 1; const e = document.createElement('script'); e.src = 'fotos.js?v=10';
  e.onload = () => document.querySelectorAll('img[data-foto]').forEach(x => { x.src = window.FOTO[x.dataset.foto]; });
  e.onerror = () => { pide = 0; }; document.head.appendChild(e);
}
const NADA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const foto = k => `<img data-foto="${k}" src="${window.FOTO ? window.FOTO[k] : NADA}" alt="">`;
const icono = i => window.piezaSVG(ING[i].k || i);
// Abierta desde el icono de la pantalla de inicio
const instalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const top = (t, back = '#/') => `<div class="top"><a class="back" href="${back}" aria-label="Volver">‹</a><b>${t}</b></div>`;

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

// De qué lista venía la receta, para volver al mismo sitio
let origen = '#/recetas';
const MESA = ['boqueron', 'matrimonio', 'clasica', 'dejorge', 'almendra', 'rollitocesta'];
const V = {
  home() {
    return `
    <div class="hero"><img src="${img('cover')}" alt=""><div><div class="small" style="color:#dfe6c9;">Guía de bolsillo</div><h1>Gildas</h1></div></div>
    <div class="wrap">
      <div class="tiles">
        <a class="tile big" href="#/receta/clasica"><div class="draw">${draw('opapo')}</div><div><b>Haz una gilda</b><br><span>La clásica, paso a paso</span></div></a>
        <a class="tile cesta" href="#/cesta"><div><b>🎁 Tu cesta</b><br><span>${todas().filter(r => !r.mia && conCesta(r)).length} gildas sin comprar nada más</span></div><div class="fila">${['g_anchoa', 'g_boquerones', 'g_guindilla', 'g_aceitunas', 'g_alhambra', 'g_aurora'].map(k => `<img src="${img(k)}" alt="">`).join('')}</div></a>
        <a class="tile" href="#/recetas"><div class="ic">📖</div><div><b>Recetas</b><br><span>${probadas() ? `Has probado ${probadas()} de ${todas().length}` : `${todas().length} gildas, ${RECETAS.filter(r => r.chef).length} de chefs y famosos`}</span></div></a>
        <a class="tile" href="#/inventa"><div class="ic">✨</div><div><b>Inventa la tuya</b><br><span>Gilda IBS</span></div></a>
        <a class="tile" href="#/trucos"><div class="ic">✅</div><div><b>Trucos</b><br><span>Y errores típicos</span></div></a>
        <a class="tile" href="#/acompana"><div class="ic">🍺</div><div><b>Para beber y picar</b><br><span>Cerveza, patatas, coca</span></div></a>
        <a class="tile" href="#/librito"><div class="ic">📕</div><div><b>El librito</b><br><span>Léelo en el móvil</span></div></a>
        <a class="tile" href="#/compra"><div class="ic">🛒</div><div><b>Lista de compra</b><br><span>Para cuando se acabe</span></div></a>
        ${instalada() ? '' : `<a class="tile insta" href="#/instalar"><div class="ic">📲</div><div><b>Ponla en tu iPhone</b><br><span>Con su icono, como una app</span></div></a>`}
      </div>
    </div>`;
  },

  recetas() {
    const fila = r => `
      <a class="card rec" data-r="${r.id}" href="#/receta/${r.id}">
        ${r.foto ? `<img src="${img(r.foto)}" alt="" loading="lazy">` : `<div class="ph" style="padding:4px;">${dib(r)}</div>`}
        <div><div><span class="num">${r.n}</span><b>${r.nombre}</b></div>
        ${r.chef ? `<div class="small">${r.chef}</div>` : ''}
        ${nivel(r)} ${sello(r) || `<span class="pill">${r.tag}</span>`}${nota(r) ? ` <span class="ste">${'★'.repeat(nota(r))}</span>` : ''}<div class="draw">${dib(r)}</div></div>
      </a>`;
    return top('Recetas') + barra() + `
    <div class="wrap" style="padding-top:10px;">
      ${GRUPOS.map(([k, t, q]) => { const l = todas().filter(q); return l.length ? `<section data-g="${k}"><h2>${t}</h2>${l.map(fila).join('')}</section>` : ''; }).join('')}
      <p id="nada" hidden>No hay ninguna gilda así. Quita algún filtro.</p>
      <div class="card" id="fuera"><h3>Y estas, para probar fuera</h3>${CURIOSIDADES.map(([n, s, u]) => `<p style="margin:.5em 0;"><b>${n}</b><br><span class="small">${s}${u ? ` <a href="${u}" target="_blank" rel="noopener" style="text-decoration:underline;">Ver</a>` : ''}</span></p>`).join('')}</div>
    </div>`;
  },

  receta(id) {
    const r = todas().find(x => x.id === id); if (!r) return V.home();
    const ch = CHEF[id] || {};
    const back = origen, fa = falta(r).map(i => ING[i].n.toLowerCase());
    return top(r.nombre, back) + `<div class="wrap">
      ${r.foto ? `<img class="photo" src="${img(r.foto)}" alt="">` : ''}
      <div class="bigdraw" style="margin-top:12px;">${dib(r)}</div>
      <div class="seq">${nombres(r).map(n => `<i>${n}</i>`).join('')}</div>
      ${r.chef ? `<div class="chef">${ch.foto ? `<img src="${ch.foto}" alt="${r.chef}">` : '<span>🧑‍🍳</span>'}<div><b>${r.chef}</b><br><span class="pill">${r.tag}</span></div>
        ${ch.ig ? `<a href="https://www.instagram.com/${ch.ig}/" target="_blank" rel="noopener">Instagram${ch.de ? `<br><small>${ch.de}</small>` : ''}</a>` : ''}</div>` : ''}
      <p>${nivel(r)} ${sello(r)}</p>
      <p>${r.desc}</p>
      <div class="card"><h3>Necesitas (para ${r.para || 1})</h3><ul class="ing">${r.ing.map(i => `<li>${i}</li>`).join('')}</ul>${fa.length ? `<p class="small falta">Tu cesta no trae: ${fa.join(', ')}.</p>` : LL(r.id).some(i => CAMBIO[i]) ? '<p class="small falta">🎁 Con tu cesta: la coca de Aurora hace de pan.</p>' : ''}</div>
      ${ch.yt ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${ch.yt}" title="${ch.pie}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="small">${ch.pie} <a href="https://www.youtube.com/watch?v=${ch.yt}" target="_blank" rel="noopener" style="text-decoration:underline;">Abrir en YouTube</a></p>` : ''}
      ${ch.post ? `<div class="vid ig"><iframe src="https://www.instagram.com/${ch.post}/embed/" title="${ch.pie}" loading="lazy" allowfullscreen></iframe></div><p class="small">${ch.pie} <a href="https://www.instagram.com/${ch.post}/" target="_blank" rel="noopener" style="text-decoration:underline;">Abrir en Instagram</a></p>` : ''}
      ${ch.ver ? `<a class="btn light" style="margin-bottom:14px;" href="${ch.verUrl || r.url}" target="_blank" rel="noopener">${ch.verUrl ? '▶️' : '📷'} ${ch.ver}</a>` : ''}
      <div class="tip">💡 ${r.truco}</div>
      ${estrellas(r)}
      ${r.mia ? `<button class="btn light" style="margin-top:14px;" data-manda="${r.id}">Enviar a alguien</button><button class="btn light" style="margin-top:10px;" data-borra="${r.id}">Borrar esta gilda</button>` : ''}
      ${r.casera ? `<p class="small">Versión adaptada para hacer en casa.</p>` : ''}
    </div>
    <div class="nav2"><a class="btn" href="#/paso/${r.id}/0">Empezar paso a paso ›</a></div>`;
  },

  paso(id, n) {
    const r = todas().find(x => x.id === id); if (!r) return V.home();
    const s = pasos(r); n = Math.max(0, Math.min(+n || 0, s.length - 1));
    const p = s[n];
    const d = p.upto === 0 ? `<div style="display:grid;place-items:center;height:100%;"><div style="width:120px;height:150px;">${window.piezaSVG('_pap')}</div></div>` : dib(r, { upto: p.upto, hi: p.fin ? undefined : p.hi });
    return top(r.nombre, '#/receta/' + r.id) + `<div class="wrap" id="swipe">
      <div class="steps">${s.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="bigdraw">${d}</div>
      <div style="margin-top:18px;"><div class="stepnum">${p.fin ? '✓' : n + 1}</div>
      <div class="steptext">${p.titulo}</div><div class="stepsub">${p.sub}</div></div>
      ${p.fin && r.foto ? `<img class="photo" style="margin-top:16px;" src="${img(r.foto)}" alt="">` : ''}
      ${p.fin ? `<div class="tip" style="margin-top:14px;">💡 ${r.truco}</div>${estrellas(r)}` : ''}
    </div>
    <div class="nav2">
      ${n > 0 ? `<a class="btn light" href="#/paso/${id}/${n - 1}">‹ Atrás</a>` : ''}
      ${p.fin ? `<a class="btn" href="${origen === '#/' ? '#/cesta' : origen}">Otra gilda</a>` : `<a class="btn" href="#/paso/${id}/${n + 1}">Siguiente ›</a>`}
    </div>`;
  },

  // Paso 1: elegir gildas. Paso 2: la lista de cada súper
  compra(tienda) {
    const sel = store.get('gildas_sel'), eleg = todas().filter(r => sel[r.id]);
    if (!tienda || !eleg.length) {
      const pick = r => `<button class="pick ${sel[r.id] ? 'on' : ''}" data-r="${r.id}" data-pick="${r.id}"><div>${dib(r)}</div><b>${r.nombre}</b>${r.chef ? `<small>${r.chef}</small>` : ''}${nivel(r)}</button>`;
      return top('Lista de la compra') + barra() + `<div class="wrap" style="padding-top:10px;">
        <h2>¿Qué gildas quieres hacer?</h2>
        <div class="choice"><button data-pick="todas"></button><button data-pick="ninguna"></button></div>
        ${GRUPOS.map(([k, t, q]) => { const l = todas().filter(q); return l.length ? `<section data-g="${k}"><h3>${t}</h3><div class="picks">${l.map(pick).join('')}</div></section>` : ''; }).join('')}
        <p id="nada" hidden>No hay ninguna gilda así. Quita algún filtro.</p>
      </div>
      <div class="nav2"><a class="btn ${eleg.length ? '' : 'off'}" id="verlista" href="#/compra/gourmet">Ver mi lista (${eleg.length}) ›</a></div>`;
    }
    const c = tienda === 'mercadona' ? 'm' : 'g'; tienda = c === 'm' ? 'mercadona' : 'gourmet';
    const done = store.get('compra_' + tienda), mapa = {};
    eleg.forEach(r => LL(r.id).forEach(i => (mapa[i] = mapa[i] || []).push(r.nombre)));
    const todos = Object.keys(ING).filter(i => mapa[i]);
    const row = i => {
      const x = ING[i], t = x[c], para = mapa[i], fo = FOTOS[i] || {};
      // Si esa lista no tiene fotos propias, se usan las de la otra. "fuera" = Mercadona no lo tiene seguro y se enseña dónde comprarlo
      const fuera = c === 'm' && !fo.m, fs = t.img ? [] : fo[c] || fo[c === 'm' ? 'g' : 'm'] || [], tira = fuera ? (fs.length > 1 ? fs : []) : t.img ? (c === 'm' ? (fo.m || []) : []) : fs.length > 1 ? fs : [];
      const ej = fs.length === 1 && (fuera || c === 'g' && fo.g) ? fs[0] : 0;
      return `<div class="item ${done[i] ? 'done' : ''}" data-id="${i}">
        <div class="chk">✓</div>
        <div class="pimg">${t.img ? `<img src="${img(t.img)}" alt="" loading="lazy">` : fs.length ? foto(fs[0][0]) : `<div class="ico">${icono(i)}</div>`}</div>
        <div><div class="nm">${x.n}</div>${t.no ? '' : `<div class="mk">${t.m}</div>`}
        <div class="al">${t.alt || ''}</div>
        ${(t.no || t.duda) && x.otro ? `<div class="al"><b>${t.no ? 'Dónde' : 'Si no'}:</b> ${x.otro}</div>` : ''}
        ${ej ? `<div class="al">${fuera ? 'Dónde comprarlo' : 'Por ejemplo'}: <a href="${ej[3]}" target="_blank" rel="noopener">${ej[1]}${ej[1] === ej[2] ? '' : ' · ' + ej[2]}</a></div>` : ''}
        ${t.p ? `<span class="pr">${t.regalo ? '<small>Si lo repites:</small> ' : ''}≈ ${eur(t.p)}</span>` : ''}
        ${para ? `<div class="al">Para: ${para.length > 3 ? para.length + ' de tus gildas' : para.join(', ')}</div>` : ''}</div>
        ${tira.length ? `<div class="ops"><b>${fuera ? 'Dónde comprarlo' : 'Para elegir'}</b><div>${tira.map(f => `<a href="${f[3]}" target="_blank" rel="noopener">${foto(f[0])}<span>${f[1]}</span>${f[2] === 'Mercadona' && c === 'm' || f[1] === f[2] ? '' : `<small>${f[2]}</small>`}</a>`).join('')}</div></div>` : ''}
      </div>`;
    };
    const caja = (t, s, l) => l.length ? `<div class="sec">${t}</div>${s ? `<p class="small" style="margin-top:0;">${s}</p>` : ''}${l.map(row).join('')}` : '';
    const total = l => { const con = l.filter(i => ING[i][c].p), sin = l.length - con.length;
      return con.length ? `<div class="total"><span>Total aproximado</span><span>≈ ${eur(con.reduce((s, i) => s + ING[i][c].p, 0))}</span></div>${sin ? `<p class="small" style="text-align:right;">Sin contar ${sin} ${sin === 1 ? 'producto' : 'productos'} sin precio</p>` : ''}` : ''; };
    pideFotos();
    const extra = PICAR.split(' ').filter(i => !mapa[i]), es = q => todos.filter(i => q(ING[i][c]));
    return top('Lista de la compra', '#/compra') + `<div class="wrap">
      <div class="tabs"><a href="#/compra/gourmet" class="${c === 'g' ? 'on' : ''}">Gourmet</a><a href="#/compra/mercadona" class="${c === 'm' ? 'on' : ''}">Mercadona</a></div>
      <p class="small">Para ${eleg.length === 1 ? 'una gilda: ' + eleg[0].nombre : eleg.length + ' gildas'}. <a href="#/compra" style="text-decoration:underline;">Cambiar</a><br>Toca un producto para tacharlo. Los precios son aproximados (dic. 2026).</p>
      ${c === 'g' ? caja('🎁 Ya viene en tu cesta', '', es(t => t.regalo)) + caja('Lo que falta', 'En tiendas gourmet, mercados o cualquier buen súper.', es(t => !t.regalo)) + total(es(t => !t.regalo))
        : caja('En Mercadona', '', es(t => !t.no && !t.duda)) + caja('Puede que no lo tengan', 'Mira en la tienda.', es(t => t.duda)) + caja('Mercadona no lo tiene', '', es(t => t.no)) + total(es(t => !t.no))}
      <details class="card" style="margin-top:14px;"><summary><b>Para beber y picar</b></summary><div style="margin-top:10px;">${extra.map(row).join('')}</div></details>
      <button class="btn light" id="reset">Desmarcar todo</button>
    </div>`;
  },

  inventa() {
    const st = store.get('inventa'), g = st.g == null ? 'opapo' : st.g, ks = g.split(''), sel = ks[st.sel] ? st.sel : -1, lleno = ks.length >= MAX_PIEZAS;
    const tiene = l => ks.some(k => COMBINA[l].some(c => c[0] === k.replace('P', 'p')));
    const regla = [['salado', 'Salado'], ['acido', 'Ácido'], ['verde', 'Verde']].map(([k, t]) => `<i class="${tiene(k) ? 'on' : ''}">${tiene(k) ? '✓ ' : ''}${t}</i>`).join('');
    const grupo = (k, t) => `<h3>${t}</h3><div class="piezas">${COMBINA[k].map(([c, n]) => `<button data-mete="${c}" class="${CESTA.includes(PIEZA_ING[c]) ? 'ces' : ''}" ${lleno ? 'disabled' : ''}><i>${window.piezaSVG(c)}</i><span>${n}</span></button>`).join('')}</div>`;
    return top('Inventa la tuya') + `<div class="mesa">
        <div class="bigdraw">${g ? draw(g) : '<p class="small">Toca un ingrediente para empezar.</p>'}</div>
        <div class="orden">${ks.map((k, i) => `<button data-sel="${i}" class="${i === sel ? 'on' : ''}" aria-label="${PIEZAS[k][0]}">${window.piezaSVG(k)}</button>`).join('')}${'<b></b>'.repeat(MAX_PIEZAS - ks.length)}</div>
        ${sel >= 0 ? `<div class="mueve"><button data-mueve="-1" ${sel ? '' : 'disabled'} aria-label="Mover a la izquierda">‹</button><button data-mueve="0">Quitar ${PIEZAS[ks[sel]][0].toLowerCase()}</button><button data-mueve="1" ${sel < ks.length - 1 ? '' : 'disabled'} aria-label="Mover a la derecha">›</button></div>`
          : `<p class="small">${lleno ? '<b>Completa: 6 de 6.</b> Toca una pieza para moverla o quitarla.' : `<b>${ks.length} de ${MAX_PIEZAS}.</b> Toca una pieza de arriba para moverla o quitarla.`}</p>`}
      </div>
      <div class="wrap">
      <div class="seq regla">${regla}</div>
      <p class="small" style="margin-top:0;">Una buena gilda lleva algo salado, algo ácido y algo verde. Lo demás, a tu gusto. <b class="lces">Lo del borde verde lo tienes en tu cesta.</b> <a id="vacia" style="text-decoration:underline;font-weight:600;cursor:pointer;">Empezar de cero</a></p>
      ${grupo('verde', 'Algo verde')}${grupo('acido', 'Algo ácido')}${grupo('salado', 'Algo salado')}${grupo('extra', 'Un extra')}
      <h3 style="margin-top:22px;">Ponle nombre</h3>
      <input id="nommia" maxlength="28" placeholder="Mi gilda" value="${esc(st.nombre || '')}" aria-label="Nombre de tu gilda">
      <div class="tip" id="guardada" hidden></div>
      <p class="small">Se guarda solo en este móvil. ✍️ Si es de las buenas, apúntala también en la página “Gilda IBS” del librito.</p>
    </div>
    <div class="nav2"><button class="btn ${g ? '' : 'off'}" id="guarda" data-g="${g}">＋ Guardar mi gilda</button></div>`;
  },

  cesta() {
    const ya = todas().filter(r => !r.mia && conCesta(r)), pocas = {};
    RECETAS.forEach(r => { const f = falta(r); if (f.length === 1) (pocas[f[0]] = pocas[f[0]] || []).push(r); });
    const m = store.get('mesa'), tab = MESA.map(id => RECETAS.find(r => r.id === id)), c = id => m[id] == null ? (MESA.indexOf(id) < 4 ? 2 : 0) : m[id];
    const cu = { o: 0, p: 0, a: 0, b: 0 }; let n = 0;
    tab.forEach(r => { n += c(r.id); r.g.split('').forEach(k => { (k === '6' ? ['o', 'b'] : [k.toLowerCase()]).forEach(x => { cu[x] += c(r.id); }); }); });
    return top('Tu cesta') + `<div class="wrap">
      <p>Con lo que hay en la cesta y unos palillos salen <b>${ya.length} gildas</b>. No hace falta comprar nada más.</p>
      <div class="tip">📅 <b>Al llegar a casa:</b> anchoas, boquerones y cerveza, a la nevera. Empieza por los boquerones: gástalos antes del 3 de febrero de 2027.</div>
      <h2 style="margin-top:22px;">Las que ya puedes hacer</h2>
      <div class="picks">${ya.map(r => `<a class="pick" href="#/receta/${r.id}"><div>${dib(r)}</div><b>${r.nombre}</b>${r.chef ? `<small>${r.chef}</small>` : ''}${nota(r) ? `<small class="ste">${'★'.repeat(nota(r))}</small>` : nivel(r)}</a>`).join('')}</div>
      <h2 style="margin-top:26px;">Prepara la tabla</h2>
      <p class="small">Di cuántas quieres de cada una y te digo qué sacar.</p>
      <div class="card mesa2">${tab.map(r => `<div class="fm"><div class="draw">${draw(r.g)}</div><b>${r.nombre}</b><div class="mm"><button data-mesa="${r.id}" data-d="-1" ${c(r.id) ? '' : 'disabled'} aria-label="Quitar una ${r.nombre}">−</button><i>${c(r.id)}</i><button data-mesa="${r.id}" data-d="1" ${c(r.id) < 20 ? '' : 'disabled'} aria-label="Añadir una ${r.nombre}">+</button></div></div>`).join('')}</div>
      <div class="saca"><div><b>${n}</b> ${n === 1 ? 'gilda' : 'gildas'}${n > 1 ? `<small>Para ${Math.ceil(n / 3) === Math.floor(n / 2) ? Math.floor(n / 2) : Math.ceil(n / 3) + ' o ' + Math.floor(n / 2)} ${Math.floor(n / 2) === 1 ? 'persona' : 'personas'}, a dos o tres cada una</small>` : ''}</div>
        <ul>${[['o', 'aceituna', 'aceitunas'], ['p', 'guindilla', 'guindillas'], ['a', 'anchoa', 'anchoas'], ['b', 'boquerón', 'boquerones']].map(([k, s, p]) => `<li><i>${window.piezaSVG(k)}</i><b>${cu[k]}</b> ${cu[k] === 1 ? s : p}</li>`).join('')}</ul></div>
      <p class="small">Abre las latas y cuenta anchoas y boquerones antes de empezar. Si la guindilla es larga, media vale por una. Y si el palillo es corto, quita una guindilla.</p>
      <h2 style="margin-top:26px;">Qué hace cada cosa</h2>
      ${CESTA.map(i => `<div class="card rec prod"><div class="pimg"><img src="${img(ING[i].g.img)}" alt="" loading="lazy"></div><div><span class="pill">${PAPEL[i][0]}</span><br><b>${ING[i].n}</b><div class="mk">${ING[i].g.m}</div><div class="small">${PAPEL[i][1]}</div></div></div>`).join('')}
      <h2 style="margin-top:26px;">Más adelante</h2>
      <p class="small">Cuando quieras cambiar, con <b>una sola cosa más</b> salen estas:</p>
      <div class="card">${Object.entries(pocas).map(([i, l]) => `<div class="mas"><i>${icono(i)}</i><div><b>${ING[i].n}</b><br>${l.map(r => `<a href="#/receta/${r.id}">${r.nombre}</a>`).join(' · ')}</div></div>`).join('')}</div>
    </div>`;
  },

  // Una gilda inventada que manda otra persona: #/ver/letras/nombre
  ver(g, nom) {
    const ks = (g || '').split('');
    if (!ks.length || ks.length > MAX_PIEZAS || !ks.every(k => PIEZA_ING[k])) return V.home();
    let n = ''; try { n = decodeURIComponent(nom || '').slice(0, 28); } catch (e) {}
    return top('Te mandan una gilda') + `<div class="wrap">
      <h2>${esc(n || 'Una gilda inventada')}</h2>
      <div class="bigdraw">${draw(g)}</div>
      <div class="seq">${ks.map(k => `<i>${PIEZAS[k][0]}</i>`).join('')}</div>
      <p class="small">Guárdala y la tendrás en Recetas, con su paso a paso y su lista de la compra.</p>
      <input id="nommia" type="hidden" value="${esc(n)}"><div class="tip" id="guardada" hidden></div>
    </div>
    <div class="nav2"><button class="btn" id="guarda" data-g="${g}">＋ Guardar esta gilda</button></div>`;
  },

  instalar() {
    const p = (n, ic, t, s) => `<div class="card paso"><div class="pic">${ic}</div><div><b>${n}. ${t}</b><div class="small">${s}</div></div></div>`;
    const sv = x => `<svg viewBox="0 0 32 32" fill="none" stroke="#0a7aff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${x}</svg>`;
    return top('Ponla en tu iPhone') + `<div class="wrap">
      ${instalada() ? '<div class="tip" style="margin-bottom:12px;">✓ Ya la tienes instalada.</div>' : ''}
      <p>Así tendrás la app con su icono en la pantalla de inicio. No ocupa casi nada y no hay que descargar nada de la App Store.</p>
      ${p(1, sv('<circle cx="16" cy="16" r="12"/><path d="M21 11l-3 7-7 3 3-7z"/>'), 'Abre esta página en Safari', 'Si has llegado desde el QR, ya estás en Safari.')}
      ${p(2, sv('<path d="M11 12H8v15h16V12h-3M16 20V4M11 9l5-5 5 5"/>'), 'Toca Compartir', 'Es el cuadrado con una flecha hacia arriba. ¿No lo ves? Toca antes los tres puntos <b>···</b>')}
      ${p(3, sv('<rect x="5" y="5" width="22" height="22" rx="5"/><path d="M16 11v10M11 16h10"/>'), 'Añadir a pantalla de inicio', 'Baja por la lista hasta encontrarlo. Si no sale, toca “Ver más”.')}
      ${p(4, '<img src="icon-180.png" alt="">', 'Toca Añadir', 'Ya tienes el icono de Gildas junto a tus otras apps.')}
      <div class="tip">💡 Instálala antes de guardar tus gildas: las que guardes en Safari no pasan solas al icono.</div>
      <div class="card" style="margin-top:14px;"><b>¿Tienes Android?</b><div class="small">En Chrome, toca los tres puntos <b>⋮</b> y después “Añadir a pantalla de inicio”.</div></div>
    </div>`;
  },

  trucos(n) {
    n = Math.max(0, Math.min(+n || 0, TRUCOS.length - 1));
    const t = TRUCOS[n], ult = n === TRUCOS.length - 1;
    return top('Trucos y errores') + `<a class="slide ${t.ok ? 'si' : 'no'}" href="#/trucos/${ult ? 0 : n + 1}">
      <div class="simg ${t.d ? 'dd' : t.c ? 'cc' : ''}">${t.im ? `<img src="${img(t.im)}" alt="">` : draw(t.d)}<span class="semo">${t.e}</span></div>
      <div class="stxt"><span class="smark">${t.ok ? '✓ Hazlo' : '✕ Evítalo'}</span><h2>${t.t}</h2><p>${t.s}</p></div>
    </a>
    <div class="nav2"><a class="btn light" ${n ? `href="#/trucos/${n - 1}"` : 'style="visibility:hidden"'}>‹</a><div class="cuenta">${n + 1} / ${TRUCOS.length}</div><a class="btn" href="${ult ? '#/' : '#/trucos/' + (n + 1)}">${ult ? 'Fin' : '›'}</a></div>`;
  },

  acompana() {
    const p = (im, t, s) => `<div class="card rec prod"><div class="pimg"><img src="${img(im)}" alt=""></div><div><b>${t}</b><div class="small">${s}</div></div></div>`;
    return top('Para beber y picar') + `<div class="wrap">
      <h2>Lo mejor: una cerveza bien fría</h2>
      ${p('g_alhambra', 'Alhambra Reserva 1925', 'La verde, de Granada. Muy fría y en vaso fino. Las burbujas limpian la boca y la malta suaviza la sal de la anchoa.')}
      <div class="card"><b>Dos botellas, seis zuritos</b><div class="small">Un zurito es el vaso corto de los bares vascos, de unos 10 cl. Sirve poco cada vez y guarda la botella en la nevera: así cada gilda va con cerveza fría.</div></div>
      <div class="card"><b>Otro día, también van bien</b><div class="small"><b>Vermut rojo</b>, con hielo y una rodaja de naranja.<br><b>Sidra natural</b>, muy fresca.<br><b>Txakoli</b>, el blanco vasco, ácido y con un poco de aguja.</div></div>
      <h2 style="margin-top:20px;">Para picar</h2>
      ${p('g_bonilla', 'Patatas Bonilla a la Vista', 'Fritas en aceite de oliva, con sal marina. Ponlas en un bol aparte, para que no se mojen.')}
      ${p('g_almendras', 'Almendras fritas Hernández', 'Un bol pequeño al lado de la tabla.')}
      ${p('g_aurora', 'Coca de Aurora', 'Coca de mollitas: salada, fina y muy crujiente. Lleva harina, aceite de oliva virgen extra, vino y sal.')}
      <h2 style="margin-top:20px;">La coca, también de base</h2>
      ${['cocagilda', 'cocamatri'].map(id => RECETAS.find(r => r.id === id)).map(r => `<a class="card rec coc" href="#/receta/${r.id}"><div class="draw">${dib(r)}</div><div><b>${r.nombre}</b><div class="small">${r.desc}</div></div></a>`).join('')}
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

};

function route() {
  const [, a, b, c] = (location.hash || '#/').split('/');
  let html;
  if (a === 'recetas') html = V.recetas();
  else if (a === 'receta') html = V.receta(b);
  else if (a === 'paso') html = V.paso(b, c);
  else if (a === 'compra') html = V.compra(b);
  else if (V[a] && a !== 'home') html = V[a](b, c);
  else html = V.home();
  $app.innerHTML = html;
  document.body.style.overflow = '';
  if (document.getElementById('filinfo')) filtra();
  window.scrollTo(0, 0);
}

// Enseña solo las gildas que cumplen los filtros, sin repintar la página
function filtra() {
  const f = F(), rs = todas(), ok = rs.filter(cumple), ids = ok.map(r => r.id), $ = i => document.getElementById(i);
  const activo = f.al.length || f.dif || f.aut || f.ces, num = `${ok.length} ${ok.length === 1 ? 'gilda' : 'gildas'}`;
  document.querySelectorAll('[data-r]').forEach(el => { el.hidden = !ids.includes(el.dataset.r); });
  document.querySelectorAll('section[data-g]').forEach(s => { s.hidden = !s.querySelector('[data-r]:not([hidden])'); });
  document.querySelectorAll('[data-f]').forEach(el => {
    const b = el.dataset.f, on = f.al.includes(b);
    el.className = on ? 'on' : ''; el.disabled = !on && !ok.some(r => tiene(r, b));
  });
  $('abre').textContent = f.al.length ? (f.al.length === 1 ? f.al[0] : f.al.length + ' alimentos') : 'Alimento';
  $('abre').className = f.al.length ? 'on' : ''; $('fdif').className = f.dif ? 'on' : ''; $('faut').className = f.aut ? 'on' : '';
  $('fces').classList.toggle('on', !!f.ces);
  $('fdif').value = f.dif; $('faut').value = f.aut;
  $('filinfo').innerHTML = activo ? `<b>${num}</b>${f.al.length ? ' con ' + f.al.join(' + ').toLowerCase() : ''} · <a id="filx">Quitar filtros</a>` : num;
  $('pver').textContent = 'Ver ' + num; $('nada').hidden = !!ok.length;
  if ($('fuera')) $('fuera').style.display = activo ? 'none' : '';
  const t = document.querySelector('[data-pick=todas]');
  if (t) { t.textContent = `Marcar todas (${ok.length})`; document.querySelector('[data-pick=ninguna]').textContent = 'Desmarcar todas'; }
}
const panel = si => { document.getElementById('panel').hidden = !si; document.body.style.overflow = si ? 'hidden' : ''; };

$app.addEventListener('change', e => {
  if (e.target.id === 'fdif') { F().dif = e.target.value; filtra(); }
  if (e.target.id === 'faut') { F().aut = e.target.value; filtra(); }
});
$app.addEventListener('input', e => {
  if (e.target.id === 'nommia') { const s = store.get('inventa'); s.nombre = e.target.value; store.set('inventa', s); }
});

// Clics: tachar productos, inventa, desmarcar
$app.addEventListener('click', e => {
  const fb = e.target.closest('[data-f]'), f = F();
  if (fb) { const b = fb.dataset.f; f.al = f.al.includes(b) ? f.al.filter(x => x !== b) : f.al.concat(b); filtra(); return; }
  if (e.target.id === 'abre') { panel(true); return; }
  if (e.target.closest('[data-cierra]')) { panel(false); scrollTo(0, 0); return; }
  if (e.target.id === 'fal') { f.al = []; filtra(); return; }
  if (e.target.id === 'filx') { f.al = []; f.dif = f.aut = ''; f.ces = 0; filtra(); return; }
  if (e.target.id === 'fces') { f.ces = f.ces ? 0 : 1; filtra(); return; }
  if (e.target.id === 'guarda') {
    // Una misma combinación no se guarda dos veces: solo cambia el nombre
    const g = e.target.dataset.g, m = store.get('mias'), s = store.get('gildas_sel'), ya = Object.keys(m).find(k => m[k].g === g);
    let id = ya, i = 1; while (!id) { if (!m['mia' + i]) id = 'mia' + i; i++; }
    const nombre = document.getElementById('nommia').value.trim() || (ya ? m[ya].nombre : 'Mi gilda ' + id.slice(3));
    m[id] = { nombre, g }; s[id] = true; store.set('mias', m); store.set('gildas_sel', s);
    const x = store.get('inventa'); delete x.nombre; delete x.sel; store.set('inventa', x); document.getElementById('nommia').value = '';
    const av = document.getElementById('guardada'); av.hidden = false;
    av.innerHTML = store.get('mias')[id] ? `✓ <b>${esc(nombre)}</b> está en “Creadas por mí” y en tu lista de la compra.<br><a href="#/receta/${id}">Ver receta y enviarla</a> · <a href="#/compra">Ver lista</a>` : 'Este navegador no deja guardar. Prueba fuera del modo privado.';
    av.scrollIntoView({ block: 'center' }); return;
  }
  const nt = e.target.closest('[data-nota]');
  if (nt) {
    const s = store.get('notas'), id = nt.dataset.nota, n = +nt.dataset.n;
    if (s[id] === n) delete s[id]; else s[id] = n;   // tocar la misma estrella la quita
    store.set('notas', s); nt.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.n <= (s[id] || 0))); return;
  }
  const me = e.target.closest('[data-mesa]');
  if (me) {
    const s = store.get('mesa'), id = me.dataset.mesa, n = s[id] == null ? (MESA.indexOf(id) < 4 ? 2 : 0) : s[id];
    s[id] = Math.max(0, Math.min(20, n + +me.dataset.d)); store.set('mesa', s); const y = scrollY; route(); scrollTo(0, y); return;
  }
  const ma = e.target.closest('[data-manda]');
  if (ma) {
    const x = store.get('mias')[ma.dataset.manda], url = location.href.split('#')[0] + '#/ver/' + x.g + '/' + encodeURIComponent(x.nombre);
    const copia = () => (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { ma.textContent = '✓ Enlace copiado. Pégalo en un mensaje'; }, () => { prompt('Copia este enlace:', url); });
    if (navigator.share) navigator.share({ title: x.nombre, text: 'Mira la gilda que he inventado: ' + x.nombre, url }).catch(er => { if (er.name !== 'AbortError') copia(); }); else copia();
    return;
  }
  const bo = e.target.closest('[data-borra]');
  if (bo) {
    if (!bo.dataset.seguro) { bo.dataset.seguro = 1; bo.textContent = '¿Seguro? Toca otra vez para borrarla'; return; }
    ['mias', 'gildas_sel', 'notas'].forEach(k => { const m = store.get(k); delete m[bo.dataset.borra]; store.set(k, m); });
    if (F().aut === 'yo' && !mias().length) F().aut = '';
    origen = '#/recetas'; location.hash = '#/recetas'; return;
  }
  const pk = e.target.closest('[data-pick]');
  if (pk) {
    const v = pk.dataset.pick, s = store.get('gildas_sel');
    if (v === 'todas' || v === 'ninguna') todas().filter(cumple).forEach(r => { s[r.id] = v === 'todas'; });
    else s[v] = !s[v];
    store.set('gildas_sel', s);
    document.querySelectorAll('.pick').forEach(el => el.classList.toggle('on', !!s[el.dataset.pick]));
    const n = todas().filter(r => s[r.id]).length, b = document.getElementById('verlista');
    b.textContent = `Ver mi lista (${n}) ›`; b.classList.toggle('off', !n); return;
  }
  const it = e.target.closest('.item');
  if (it && !e.target.closest('a')) {
    const t = location.hash.split('/')[2] === 'mercadona' ? 'mercadona' : 'gourmet', k = 'compra_' + t, d = store.get(k);
    d[it.dataset.id] = !d[it.dataset.id]; store.set(k, d);
    it.classList.toggle('done', d[it.dataset.id]); return;
  }
  // Inventa: meter, elegir, mover o quitar piezas
  const mete = e.target.closest('[data-mete]'), sl = e.target.closest('[data-sel]'), mv = e.target.closest('[data-mueve]');
  if (mete || sl || mv || e.target.id === 'vacia') {
    const s = store.get('inventa'); let ks = (s.g == null ? 'opapo' : s.g).split('');
    if (mete) { if (ks.length < MAX_PIEZAS) ks.push(mete.dataset.mete); delete s.sel; }
    else if (sl) { const i = +sl.dataset.sel; if (s.sel === i) delete s.sel; else s.sel = i; }
    else if (mv) { const d = +mv.dataset.mueve, i = s.sel, [k] = ks.splice(i, 1); if (d) { ks.splice(i + d, 0, k); s.sel = i + d; } else delete s.sel; }
    else { ks = []; delete s.sel; }
    // Las guindillas miran una a cada lado
    let n = 0; s.g = ks.map(k => 'pP'.includes(k) ? (n++ % 2 ? 'P' : 'p') : k).join('');
    store.set('inventa', s); const y = scrollY; route(); scrollTo(0, y); return;
  }
  if (e.target.id === 'reset') { const t = location.hash.split('/')[2] === 'mercadona' ? 'mercadona' : 'gourmet'; store.set('compra_' + t, {}); route(); }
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
  const [, , id, n] = location.hash.split('/'), max = pasos(todas().find(r => r.id === id)).length - 1;
  const m = Math.max(0, Math.min(max, +n + (dx < 0 ? 1 : -1)));
  if (m !== +n) location.hash = `#/paso/${id}/${m}`;
});

// Al volver de una receta, la lista sigue por donde estaba
const LISTAS = ['#/recetas', '#/cesta', '#/acompana', '#/compra'], alto = {}; let antes = location.hash || '#/';
window.addEventListener('hashchange', () => {
  const h = location.hash || '#/', dentro = x => x.startsWith('#/receta/') || x.startsWith('#/paso/');
  if (!dentro(antes)) { alto[antes] = scrollY; if (h.startsWith('#/receta/')) origen = LISTAS.includes(antes) ? antes : antes === '#/' ? '#/' : '#/recetas'; }
  const vuelve = dentro(antes) && LISTAS.includes(h) && alto[h]; antes = h;
  route(); if (vuelve) scrollTo(0, vuelve);
  despierta();
});
// La pantalla no se apaga mientras se monta la gilda
let luz = null;
async function despierta() {
  const si = location.hash.startsWith('#/paso/');
  if (!si) { if (luz) luz.release().catch(() => {}); luz = null; return; }
  if (luz && !luz.released || !navigator.wakeLock || document.hidden) return;
  try { luz = await navigator.wakeLock.request('screen'); if (!location.hash.startsWith('#/paso/')) { luz.release().catch(() => {}); luz = null; } } catch (e) {}
}
document.addEventListener('visibilitychange', despierta);
route(); despierta();
})();
