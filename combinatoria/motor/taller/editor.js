// El editor del grafo: gestos sobre el SVG y los dos recuadros flotantes (menú de un estado y reglas de una flecha).
//   doble clic en vacío → estado nuevo · arrastrar desde el borde de un estado → flecha nueva (al soltar sobre otro)
//   arrastrar desde el centro → mover el estado · clic en un estado → menú · clic en una flecha → sus reglas
//   rueda → zoom · arrastrar el fondo → desplazar la vista
// Con el dedo: tocar un estado → menú · arrastrarlo → moverlo · «↗ Transición» y tocar dos estados → flecha nueva ·
//   doble toque en vacío → estado nuevo · pellizcar → zoom. Los símbolos se eligen con fichas, sin teclado.
import { BLANCO } from '../../nucleo/taller.js';
import { R, etiquetaRegla } from './grafo.js';
import { h } from '../concepto.js';
import { conDedo, alrededor } from '../dedo.js';

const NS = 'http://www.w3.org/2000/svg';
const LETRA = { [-1]: 'I', 1: 'D', 0: 'P' };

/**
 * ctx: { grafo, zona, M(), pos(), simbolos(), dePie(), cambiar(fn, { deshacer = true }), repintar(), mover(id, [x, y]) }
 * `cambiar` recibe una función que modifica { M, pos } y se encarga de guardar, deshacer y reiniciar la ejecución.
 */
export function montarEditor(ctx) {
  const { grafo, zona } = ctx, svg = grafo.svg;
  const punto = (ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const m = grafo.capa.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; };
  const nombreLibre = () => { const usados = new Set(Object.keys(ctx.pos())); let i = 0; while (usados.has(`q${i}`)) i++; return `q${i}`; };

  // ---------------------------------------------------------------- recuadros flotantes
  const menu = h('div', { className: 'menu-estado flotante', hidden: true });
  const form = h('div', { className: 'form-regla flotante', hidden: true });
  zona.append(menu, form);
  // se mide ya visible para que no se salga de la zona del grafo
  const colocarEn = (el, ev) => {
    el.hidden = false;
    const b = zona.getBoundingClientRect(), w = el.offsetWidth, alto = el.offsetHeight;
    el.style.left = `${Math.max(8, Math.min(b.width - w - 8, ev.clientX - b.left + 14))}px`;
    el.style.top = `${Math.max(8, Math.min(b.height - alto - 8, ev.clientY - b.top + 14))}px`;
  };
  const cerrar = () => { menu.hidden = true; form.hidden = true; };
  const equis = () => { const b = h('button', { type: 'button', className: 'cerrar-hoja', textContent: '✕', ariaLabel: 'Cerrar' }); b.addEventListener('click', (e) => { e.stopPropagation(); cerrar(); }); return b; };

  function abrirMenu(id, ev) {
    cerrar();
    const M = ctx.M(), esFinal = M.finales.includes(id);
    const b = (accion, texto, activo = false) => { const x = h('button', { type: 'button', className: activo ? 'activo' : '', textContent: texto }); x.dataset.accion = accion; return x; };
    const desde = b('desde-aqui', '↗ Transición desde aquí'); desde.classList.add('solo-dedo');
    menu.replaceChildren(h('p', { className: 'titulo-flotante', textContent: `Estado ${id}` }), equis(), desde,
      b('inicial', M.inicial === id ? '▸ Inicial' : 'Marcar como inicial', M.inicial === id),
      b('final', esFinal ? '◎ Final (quitar)' : 'Marcar como final', esFinal),
      b('renombrar', 'Renombrar'), b('borrar', 'Borrar el estado'));
    menu.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.accion;
      if (a === 'desde-aqui') { cerrar(); empezarEnlace(id); }
      else if (a === 'inicial') { ctx.cambiar((m) => { m.M.inicial = id; }); cerrar(); }
      else if (a === 'final') { ctx.cambiar((m) => { m.M.finales = esFinal ? m.M.finales.filter((f) => f !== id) : [...m.M.finales, id]; }); cerrar(); }
      else if (a === 'borrar') {
        ctx.cambiar((m) => {
          m.M.reglas = m.M.reglas.filter((r) => r.q !== id && r.a !== id);
          m.M.finales = m.M.finales.filter((f) => f !== id);
          if (m.M.inicial === id) m.M.inicial = null;
          delete m.pos[id];
        });
        cerrar();
      } else if (a === 'renombrar') {
        const inp = h('input', { className: 'campo-nombre', value: id, spellcheck: false, maxLength: 12, autocapitalize: 'off', autocomplete: 'off', enterKeyHint: 'done' });
        const listo = h('button', { type: 'button', className: 'b b-oro solo-dedo', textContent: 'Cambiar el nombre' });
        menu.replaceChildren(h('p', { className: 'titulo-flotante', textContent: `Nuevo nombre para ${id}` }), equis(), inp, listo);
        inp.focus(); inp.select();
        inp.addEventListener('keydown', (k) => { if (k.key === 'Escape') cerrar(); if (k.key === 'Enter') renombrar(); });
        listo.addEventListener('click', () => renombrar());
        const renombrar = () => {
          const nuevo = inp.value.trim().replace(/[\s,#]/g, '');
          if (!nuevo || nuevo === id) { cerrar(); return; }
          if (ctx.pos()[nuevo]) { inp.classList.add('mal'); return; }
          ctx.cambiar((m) => {
            for (const r of m.M.reglas) { if (r.q === id) r.q = nuevo; if (r.a === id) r.a = nuevo; }
            m.M.finales = m.M.finales.map((f) => (f === id ? nuevo : f));
            if (m.M.inicial === id) m.M.inicial = nuevo;
            m.pos[nuevo] = m.pos[id]; delete m.pos[id];
          });
          cerrar();
        };
      }
    };
    colocarEn(menu, ev); menu.hidden = false;
  }

  function abrirReglas(de, a, ev, { elegir = false } = {}) {
    cerrar();
    const lee = h('input', { className: 'simbolo', maxLength: 1, placeholder: '□', ariaLabel: 'lee', spellcheck: false, autocapitalize: 'off', autocomplete: 'off' });
    const escribe = h('input', { className: 'simbolo', maxLength: 1, placeholder: '=', ariaLabel: 'escribe', spellcheck: false, autocapitalize: 'off', autocomplete: 'off' });
    // con el dedo, los símbolos se tocan: la ficha elegida es la que manda el campo (vacío = □ al leer, = al escribir)
    const enfocar = () => { if (!conDedo()) lee.focus(); };
    const fichas = (clase, campo, vacio, extra) => {
      const f = h('div', { className: `fichas-simbolo ${clase} solo-dedo` });
      const pintar = () => f.replaceChildren(...[...extra, ...ctx.simbolos()].map((s) => { const v = s === vacio ? '' : s === '□' ? '_' : s; const b = h('button', { type: 'button', textContent: s === '=' ? 'lo mismo' : s, className: campo.value === v ? 'activo' : '' }); b.dataset.s = s; b.addEventListener('click', () => { campo.value = v; pintar(); }); return b; }));
      campo.addEventListener('input', pintar); pintar(); return Object.assign(f, { pintar });
    };
    const fLee = fichas('fichas-lee', lee, '□', ['□']), fEscribe = fichas('fichas-escribe', escribe, '=', ['=', '□']);
    let mueve = 1;
    const mov = [-1, 0, 1].map((m) => { const b = h('button', { type: 'button', className: `mov${m === mueve ? ' activo' : ''}`, textContent: LETRA[m], title: { [-1]: 'izquierda', 0: 'quedarse', 1: 'derecha' }[m] }); b.dataset.m = String(m); return b; });
    const pintarMov = () => mov.forEach((b) => b.classList.toggle('activo', Number(b.dataset.m) === mueve));
    mov.forEach((b) => b.addEventListener('click', () => { mueve = Number(b.dataset.m); pintarMov(); enfocar(); }));
    const existentes = h('ul', { className: 'reglas-flecha' });
    const pintarExistentes = () => {
      const M = ctx.M();
      existentes.replaceChildren(...M.reglas.map((r, i) => [r, i]).filter(([r]) => r.q === de && r.a === a).map(([r, i]) => {
        const x = h('button', { type: 'button', className: 'quitar', textContent: '×', title: 'Quitar esta regla' });
        x.addEventListener('click', () => { ctx.cambiar((m) => { m.M.reglas.splice(i, 1); }); pintarExistentes(); });
        return h('li', {}, h('code', { textContent: etiquetaRegla(r) }), x);
      }));
    };
    const anadir = () => {
      const l = lee.value === '' || lee.value === '_' ? BLANCO : lee.value;
      const e = escribe.value === '' ? l : escribe.value === '_' ? BLANCO : escribe.value;
      ctx.cambiar((m) => { m.M.reglas.push({ q: de, lee: l, a, escribe: e, mueve }); });
      lee.value = ''; escribe.value = ''; fLee.pintar(); fEscribe.pintar(); pintarExistentes(); enfocar();
    };
    const bAnadir = h('button', { type: 'button', className: 'b b-oro anadir', textContent: 'Añadir' });
    bAnadir.addEventListener('click', anadir);
    form.onkeydown = (k) => { if (k.key === 'Enter') { k.preventDefault(); anadir(); } if (k.key === 'Escape') cerrar(); };
    pintarExistentes();
    const titulo = () => (de === a ? `Reglas de ${de} sin cambiar de estado` : `Reglas de ${de} a ${a}`);
    const cabeza = h('p', { className: 'titulo-flotante', textContent: elegir ? 'Nueva transición' : titulo() });
    let selectores = null;
    if (elegir) {
      const estados = Object.keys(ctx.pos());
      const sel = (clase, valor) => { const x = h('select', { className: clase }, ...estados.map((e) => h('option', { value: e, textContent: e }))); x.value = valor; return x; };
      const sDe = sel('sel-de', de), sA = sel('sel-a', a);
      const cambio = () => { de = sDe.value; a = sA.value; pintarExistentes(); };
      sDe.addEventListener('change', cambio); sA.addEventListener('change', cambio);
      selectores = h('div', { className: 'fila-estados' },
        h('label', {}, h('span', { textContent: 'desde' }), sDe), h('span', { className: 'flecha-sel', textContent: '→' }), h('label', {}, h('span', { textContent: 'hasta' }), sA));
    }
    form.replaceChildren(cabeza, equis(), ...(selectores ? [selectores] : []), existentes,
      h('div', { className: 'fila-regla' },
        h('label', {}, h('span', { textContent: 'lee' }), lee), fLee, h('label', {}, h('span', { textContent: 'escribe' }), escribe), fEscribe,
        h('span', { className: 'movs' }, ...mov), bAnadir),
      h('p', { className: 'ayuda-flotante', textContent: 'Vacío = blanco □. Si «escribe» se deja vacío, escribe lo mismo que lee. Enter añade.' }));
    colocarEn(form, ev); form.hidden = false; form.scrollTop = 0; enfocar();
  }

  // ---------------------------------------------------------------- construir con botones
  /** Un estado nuevo en un hueco libre: a la derecha del último, o en el centro si no hay ninguno. */
  function nuevoEstado() {
    const ps = Object.values(ctx.pos()), id = nombreLibre();
    let p;
    if (!ps.length) p = [grafo.vista.x + grafo.vista.w / 2, grafo.vista.y + grafo.vista.h / 2];
    else {
      const der = ps.reduce((m, q) => (q[0] > m[0] ? q : m));
      const baja = ps.reduce((m, q) => (q[1] > m[1] ? q : m));
      p = ctx.dePie() ? [baja[0], baja[1] + 170] : [der[0] + 200, der[1]];
      while (ps.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 120)) p = [p[0], p[1] + 140];
    }
    grafo.vista.fija = false;
    ctx.cambiar((m) => { m.pos[id] = p; if (!m.M.inicial) m.M.inicial = id; });
  }
  const enBoton = (b) => { const r = b.getBoundingClientRect(); return { clientX: r.left, clientY: r.bottom }; };
  function nuevaTransicion(b) {
    const estados = Object.keys(ctx.pos());
    if (!estados.length) { nuevoEstado(); return; }
    if (conDedo()) { if (enlace) terminarEnlace(); else if (estados.length === 1) abrirReglas(estados[0], estados[0], enBoton(b)); else empezarEnlace(); return; }
    abrirReglas(estados[0], estados[1] ?? estados[0], enBoton(b), { elegir: true });
  }

  // con el dedo una flecha se hace en dos toques: el estado de salida y el de llegada
  let enlace = null;
  const avisoTexto = h('span'), avisoCerrar = h('button', { type: 'button', textContent: '✕', ariaLabel: 'Cancelar la transición' });
  const aviso = h('div', { className: 'aviso-enlace', hidden: true, role: 'status' }, avisoTexto, avisoCerrar);
  zona.append(aviso);
  const marcar = () => { for (const n of svg.querySelectorAll('.nodo')) n.classList.toggle('sel', !!enlace?.de && n.dataset.estado === enlace.de); };
  function empezarEnlace(de = null) {
    cerrar(); enlace = { de }; aviso.hidden = false; svg.classList.add('enlazando'); bTrans.classList.add('activo');
    avisoTexto.innerHTML = de ? `Sale de <b>${de}</b>. Toca el estado de llegada, o <b>${de}</b> otra vez.` : 'Toca el estado de <b>salida</b>.';
    marcar();
  }
  function terminarEnlace() { enlace = null; aviso.hidden = true; svg.classList.remove('enlazando'); bTrans.classList.remove('activo'); marcar(); }
  avisoCerrar.addEventListener('click', terminarEnlace);
  const boton = (accion, texto, titulo, clase = '') => { const x = h('button', { type: 'button', className: `herr-grafo ${clase}`, textContent: texto, title: titulo }); x.dataset.accion = accion; return x; };
  const bEstado = boton('nuevo-estado', '＋ Estado', 'Añadir un estado (o doble clic en el fondo)', 'principal');
  const bTrans = boton('nueva-transicion', '↗ Transición', 'Añadir una regla entre dos estados (o arrastra desde el borde de un estado hasta otro)', 'principal');
  bEstado.addEventListener('click', nuevoEstado);
  bTrans.addEventListener('click', () => nuevaTransicion(bTrans));
  const bGuia = boton('guia', '? Cómo se usa', 'Ver cómo se construye la máquina');
  let guiaVista = false;
  try { guiaVista = localStorage.getItem('taller-guia-vista') === '1'; } catch { /* sin almacén */ }
  if (!guiaVista) bGuia.classList.add('nuevo');
  zona.append(h('div', { className: 'construir-grafo' }, bEstado, bTrans, bGuia));

  // ---------------------------------------------------------------- la guía de gestos
  const C = (x, y, cls = '') => `<circle cx="${x}" cy="${y}" r="17" class="g-nodo ${cls}"/>`;
  const PUNTERO = conDedo() ? '<circle class="g-dedo" r="9"/>' : '<path class="g-puntero" d="M0 0 L0 15 L4 11 L7 18 L10 17 L7 10 L12 10 Z"/>';
  const DIBUJOS = {
    estado: `${C(60, 40, 'g-aparece')}<g class="g-mano g-doble" transform="translate(66 46)">${PUNTERO}</g>`,
    enlazar: `${C(28, 40)}${C(102, 40)}<path class="g-traza" d="M45 40 L84 40"/><g class="g-mano g-viaja">${PUNTERO}</g>`,
    mover: `${C(40, 40, 'g-desliza')}`,
    editar: `${C(34, 40, 'g-final')}<path class="g-arco" d="M51 40 L84 40"/><text x="68" y="31" class="g-etq">1:0,D</text>${C(102, 40)}`,
    vista: `<g class="g-zoom">${C(40, 40)}${C(84, 40)}<path class="g-arco" d="M57 40 L67 40"/></g>`,
    deshacer: `${C(76, 46, 'g-aparece g-deshecho')}<path class="g-arco" d="M58 22 A20 20 0 1 0 60 50"/><path class="g-arco" d="M50 14 L59 22 L49 29"/>`,
    teclas: `<rect x="14" y="24" width="42" height="32" rx="6" class="g-tecla"/><text x="35" y="45" class="g-etq">Ctrl</text><rect x="64" y="24" width="42" height="32" rx="6" class="g-tecla g-pulsa"/><text x="85" y="45" class="g-etq">Z</text>`,
  };
  const tarjeta = (dib, titulo, texto) => h('div', { className: 'tarjeta-guia' },
    h('div', { className: 'dibujo-guia', innerHTML: `<svg viewBox="0 0 120 80" aria-hidden="true">${DIBUJOS[dib]}</svg>` }),
    h('div', {}, h('h4', { textContent: titulo }), h('p', { innerHTML: texto })));
  const CON_RATON = [
    tarjeta('estado', '1 · Crear un estado', '<b>Doble clic</b> en un hueco del fondo, o el botón <b>＋ Estado</b>. El primero que crees es el inicial (lo señala una flecha).'),
    tarjeta('enlazar', '2 · Unir dos estados', 'Pulsa sobre el <b>borde</b> (el aro) de un estado y <b>arrastra hasta otro</b>. Al soltar escribes qué lee, qué escribe y si va a la izquierda (I), se queda (P) o va a la derecha (D). Si sueltas sobre el mismo estado, la regla no cambia de estado.'),
    tarjeta('mover', '3 · Colocar los estados', 'Pulsa en el <b>centro</b> de un estado y arrástralo. <b>✥ Ordenar</b> los coloca solos.'),
    tarjeta('editar', '4 · Editar', '<b>Clic en un estado</b>: marcarlo inicial o final (doble aro), renombrarlo o borrarlo. <b>Clic en una flecha</b> o en su texto: ver, añadir o quitar sus reglas.'),
    tarjeta('vista', '5 · Moverse por el grafo', '<b>Rueda</b> del ratón: zoom. <b>Arrastrar el fondo</b>: desplazar la vista. <b>⤢ Encuadrar</b> vuelve a ver la máquina entera.'),
    tarjeta('teclas', '6 · Atajos', '<b>Ctrl+Z</b> deshace y <b>Ctrl+Y</b> rehace. En el recuadro de reglas, <b>Enter</b> añade. Con la máquina hecha: <b>←</b> <b>→</b> paso a paso y <b>espacio</b> para reproducir.'),
  ];
  const CON_DEDO = [
    tarjeta('estado', '1 · Crear un estado', 'Toca <b>＋ Estado</b>, o da un <b>doble toque</b> en un hueco del fondo. El primero que crees es el inicial (lo señala una flecha).'),
    tarjeta('enlazar', '2 · Unir dos estados', 'Toca <b>↗ Transición</b>, después el estado de <b>salida</b> y luego el de <b>llegada</b> (el mismo, si no cambia). Eliges qué lee, qué escribe y si va a la izquierda (I), se queda (P) o va a la derecha (D).'),
    tarjeta('mover', '3 · Colocar los estados', '<b>Arrastra</b> un estado con el dedo. En <b>⋯</b> tienes <b>Ordenar</b>, que los coloca solos.'),
    tarjeta('editar', '4 · Editar', '<b>Toca un estado</b>: marcarlo inicial o final (doble aro), renombrarlo o borrarlo. <b>Toca una flecha</b> o su texto: ver, añadir o quitar sus reglas.'),
    tarjeta('vista', '5 · Moverse por el grafo', '<b>Pellizca</b> para acercar o alejar y <b>arrastra el fondo</b> para desplazarte. En <b>⋯</b>, <b>Encuadrar</b> vuelve a ver la máquina entera.'),
    tarjeta('deshacer', '6 · Deshacer', '<b>↶</b> quita el último cambio, también si borraste un estado sin querer. Para rehacerlo, <b>⋯</b> y <b>Rehacer</b>.'),
  ];
  const bCerrarGuia = h('button', { type: 'button', className: 'b b-oro', textContent: 'Entendido' });
  const guia = h('div', { className: 'guia-taller', hidden: true, role: 'dialog', ariaLabel: 'Cómo se construye la máquina' },
    h('h3', { textContent: 'Cómo se construye una máquina' }),
    h('p', { className: 'lema-guia', textContent: 'Una máquina son estados unidos por transiciones. Cada transición dice qué lee el cabezal, qué escribe encima y hacia dónde se mueve.' }),
    h('div', { className: 'rejilla-guia' },
      ...(conDedo() ? CON_DEDO : CON_RATON)),
    h('p', { className: 'pie-guia', innerHTML: '¿Prefieres escribir? En <b>≡ Reglas → Texto</b> va una regla por línea: <code>q0, 1 -> q1, 0, D</code>. El grafo se dibuja solo.' }),
    h('div', { className: 'acciones-panel' }, bCerrarGuia));
  zona.parentElement ? zona.parentElement.append(guia) : zona.append(guia);
  const abrirGuia = () => {
    cerrar(); guia.hidden = false; bCerrarGuia.focus(); bGuia.classList.remove('nuevo');
    try { localStorage.setItem('taller-guia-vista', '1'); } catch { /* sin almacén */ }
  };
  const cerrarGuia = () => { guia.hidden = true; };
  bGuia.addEventListener('click', abrirGuia);
  bCerrarGuia.addEventListener('click', cerrarGuia);
  guia.addEventListener('click', (e) => { if (e.target === guia) cerrarGuia(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !guia.hidden) cerrarGuia(); });
  const bPrimero = h('button', { type: 'button', className: 'b b-oro', textContent: '＋ Crear el primer estado' });
  bPrimero.dataset.accion = 'nuevo-estado';
  bPrimero.addEventListener('click', nuevoEstado);
  const bGuiaVacio = h('button', { type: 'button', className: 'enlace-guia', textContent: 'Ver la guía con dibujos →' });
  bGuiaVacio.addEventListener('click', abrirGuia);
  const vacio = h('div', { className: 'vacio-grafo' },
    h('h3', { textContent: 'Tu máquina está vacía' }),
    h('p', { textContent: 'Crea los estados y luego une cada par con una transición: qué lee, qué escribe y hacia dónde se mueve.' }),
    bPrimero,
    h('ul', { className: 'no-dedo' }, h('li', { textContent: 'Doble clic en el fondo: estado nuevo' }), h('li', { textContent: 'Arrastra desde el borde de un estado hasta otro: transición' }),
      h('li', { textContent: 'Clic en un estado: inicial, final, renombrar, borrar' }), h('li', { textContent: 'O escribe las reglas como texto en «≡ Reglas»' })),
    bGuiaVacio);
  zona.append(vacio);
  const actualizar = () => { const ids = Object.keys(ctx.pos()); vacio.hidden = ids.length > 0; bTrans.disabled = ids.length === 0; if (enlace && (!ids.length || (enlace.de && !ids.includes(enlace.de)))) terminarEnlace(); else if (enlace) marcar(); };

  // ---------------------------------------------------------------- gestos
  let gesto = null;
  const temporal = document.createElementNS(NS, 'path');
  temporal.setAttribute('class', 'flecha temporal');
  temporal.setAttribute('marker-end', 'url(#punta-activa)');

  // --- el dedo: puntería generosa, dos toques y pellizco
  let ultimoDedo = -1e4, toque = null; // cuándo tocó un dedo por última vez, y el último toque suelto en el fondo
  const dedos = new Map(), trasDedo = () => performance.now() - ultimoDedo < 800;
  const nodoCerca = (ev) => {
    const p = punto(ev), k = 1 / (grafo.capa.getScreenCTM()?.a || 1);
    const [id, d] = Object.entries(ctx.pos()).map(([s, [x, y]]) => [s, Math.hypot(p.x - x, p.y - y)]).sort((a, b) => a[1] - b[1])[0] ?? [null, Infinity];
    return d <= Math.max(R + 4, 30 * k) ? id : null;
  };
  const flechaCerca = (ev) => { for (const [x, y] of alrededor(ev.clientX, ev.clientY, 18, innerWidth, innerHeight)) { const f = document.elementsFromPoint(x, y).find((e) => e.matches?.('.etiqueta, .etiqueta tspan, .flecha-toque')); if (f) return f.closest('.etiqueta, .flecha-toque'); } return null; };
  const ponerVista = () => svg.setAttribute('viewBox', `${grafo.vista.x} ${grafo.vista.y} ${grafo.vista.w} ${grafo.vista.h}`);
  const pellizco = () => { const [a, b] = [...dedos.values()]; return { clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
  function pellizcar() {
    const q = pellizco(), v = grafo.vista, g = gesto, s = Math.max(200 / g.vista.w, Math.min(5000 / g.vista.w, g.d / q.d));
    Object.assign(v, { fija: true, x: g.vista.x, y: g.vista.y, w: g.vista.w * s, h: g.vista.h * s }); ponerVista();
    const p = punto(q); v.x += g.ancla.x - p.x; v.y += g.ancla.y - p.y; ponerVista(); // lo que hay entre los dedos no se escapa
  }
  function crearEn(ev) {
    const p = punto(ev), id = nombreLibre();
    ctx.cambiar((m) => { m.pos[id] = [p.x, p.y]; if (!m.M.inicial) m.M.inicial = id; });
    grafo.vista.fija = true;
  }

  svg.addEventListener('dblclick', (ev) => {
    if (trasDedo() || ev.target.closest('.nodo, .etiqueta, .flecha-toque')) return;
    crearEn(ev);
  });

  svg.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    if (ev.pointerType === 'touch') {
      ultimoDedo = performance.now(); dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); svg.setPointerCapture(ev.pointerId);
      if (dedos.size === 2) { temporal.remove(); if (gesto?.tipo === 'mover' && gesto.movido) ctx.cambiar(() => {}, { soloPosiciones: true }); const q = pellizco(); gesto = { tipo: 'pellizco', d: q.d, ancla: punto(q), vista: { ...grafo.vista } }; return; }
      if (dedos.size > 2) return;
      const id = nodoCerca(ev), p = punto(ev);
      if (id) { const [cx, cy] = ctx.pos()[id]; gesto = { tipo: enlace ? 'enlazar' : 'mover', id, x0: ev.clientX, y0: ev.clientY, dx: p.x - cx, dy: p.y - cy, movido: false }; }
      else gesto = { tipo: 'desplazar', flecha: flechaCerca(ev), x0: ev.clientX, y0: ev.clientY, vista: { ...grafo.vista }, movido: false };
      cerrar(); return;
    }
    const nodo = ev.target.closest('.nodo'), p = punto(ev);
    if (nodo) {
      const id = nodo.dataset.estado, [cx, cy] = ctx.pos()[id], d = Math.hypot(p.x - cx, p.y - cy);
      gesto = { tipo: d > R * 0.6 ? 'enlazar' : 'mover', id, x0: ev.clientX, y0: ev.clientY, dx: p.x - cx, dy: p.y - cy, movido: false };
    } else if (!ev.target.closest('.etiqueta, .flecha-toque')) {
      gesto = { tipo: 'desplazar', x0: ev.clientX, y0: ev.clientY, vista: { ...grafo.vista }, movido: false };
    } else return;
    svg.setPointerCapture(ev.pointerId);
    cerrar();
  });

  svg.addEventListener('pointermove', (ev) => {
    if (dedos.has(ev.pointerId)) dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (!gesto) return;
    if (gesto.tipo === 'pellizco') { if (dedos.size === 2) pellizcar(); return; }
    if (Math.hypot(ev.clientX - gesto.x0, ev.clientY - gesto.y0) > (ev.pointerType === 'touch' ? 9 : 4)) gesto.movido = true;
    if (!gesto.movido) return;
    const p = punto(ev);
    if (gesto.tipo === 'mover') { ctx.mover(gesto.id, [p.x - gesto.dx, p.y - gesto.dy]); grafo.vista.fija = true; }
    else if (gesto.tipo === 'enlazar') {
      const [cx, cy] = ctx.pos()[gesto.id];
      if (!temporal.isConnected) grafo.capa.append(temporal);
      temporal.setAttribute('d', `M ${cx} ${cy} L ${p.x} ${p.y}`);
    } else if (gesto.tipo === 'desplazar') {
      const b = svg.getBoundingClientRect(), k = Math.max(gesto.vista.w / b.width, gesto.vista.h / b.height);
      grafo.vista.fija = true;
      grafo.vista.x = gesto.vista.x - (ev.clientX - gesto.x0) * k; grafo.vista.y = gesto.vista.y - (ev.clientY - gesto.y0) * k;
      svg.setAttribute('viewBox', `${grafo.vista.x} ${grafo.vista.y} ${grafo.vista.w} ${grafo.vista.h}`);
    }
  });

  svg.addEventListener('pointerup', (ev) => {
    const eraDedo = dedos.delete(ev.pointerId), g = gesto; gesto = null;
    temporal.remove();
    if (!g || g.tipo === 'pellizco') return;
    if (eraDedo) { ultimoDedo = performance.now(); soltarDedo(g, ev); return; }
    if (g.tipo === 'mover' && g.movido) ctx.cambiar(() => {}, { soloPosiciones: true });
    else if (g.tipo === 'mover' || (g.tipo === 'enlazar' && !g.movido)) abrirMenu(g.id, ev);
    else if (g.tipo === 'enlazar') {
      const destino = document.elementsFromPoint(ev.clientX, ev.clientY).map((e) => e.closest?.('.nodo')).find(Boolean);
      if (destino) abrirReglas(g.id, destino.dataset.estado, ev);
    }
  });

  /** Lo que hace un dedo al levantarse: terminar el arrastre, o contar como toque. */
  function soltarDedo(g, ev) {
    if (g.tipo === 'mover') { if (g.movido) ctx.cambiar(() => {}, { soloPosiciones: true }); else abrirMenu(g.id, ev); return; }
    if (g.tipo === 'enlazar') {
      const a = g.movido ? nodoCerca(ev) : g.id, de = g.movido ? g.id : enlace?.de;
      if (!a) return;
      if (de) { terminarEnlace(); abrirReglas(de, a, ev); } else empezarEnlace(a);
      return;
    }
    if (g.movido) return;
    if (g.flecha && !enlace) { abrirReglas(g.flecha.dataset.de, g.flecha.dataset.a, ev); return; }
    const doble = toque && performance.now() - toque.t < 380 && Math.hypot(ev.clientX - toque.x, ev.clientY - toque.y) < 34;
    toque = doble ? null : { t: performance.now(), x: ev.clientX, y: ev.clientY };
    if (doble && !enlace) crearEn(ev);
  }
  // sin esto, el mismo toque que abre un panel pulsaría después el botón que acaba de aparecer bajo el dedo
  svg.addEventListener('touchend', (ev) => { if (ev.cancelable) ev.preventDefault(); }, { passive: false });
  svg.addEventListener('pointercancel', (ev) => { dedos.delete(ev.pointerId); gesto = null; temporal.remove(); });

  svg.addEventListener('click', (ev) => {
    if (trasDedo()) return;
    const f = ev.target.closest('.etiqueta, .flecha-toque');
    if (f) abrirReglas(f.dataset.de, f.dataset.a, ev);
  });

  svg.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const p = punto(ev), k = ev.deltaY > 0 ? 1.12 : 1 / 1.12, v = grafo.vista;
    grafo.vista.fija = true;
    v.x = p.x - (p.x - v.x) * k; v.y = p.y - (p.y - v.y) * k; v.w *= k; v.h *= k;
    svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  }, { passive: false });

  document.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('.flotante') && !svg.contains(ev.target)) cerrar(); });
  actualizar();
  return { cerrar, actualizar, abrirGuia };
}
