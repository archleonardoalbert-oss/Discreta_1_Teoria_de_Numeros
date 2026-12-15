// El editor del grafo: gestos sobre el SVG y los dos recuadros flotantes (menú de un estado y reglas de una flecha).
//   doble clic en vacío → estado nuevo · arrastrar desde el borde de un estado → flecha nueva (al soltar sobre otro)
//   arrastrar desde el centro → mover el estado · clic en un estado → menú · clic en una flecha → sus reglas
//   rueda → zoom · arrastrar el fondo → desplazar la vista
import { BLANCO } from '../../nucleo/taller.js';
import { R, etiquetaRegla } from './grafo.js';
import { h } from '../concepto.js';

const NS = 'http://www.w3.org/2000/svg';
const LETRA = { [-1]: 'I', 1: 'D', 0: 'P' };

/**
 * ctx: { grafo, zona, M(), pos(), cambiar(fn, { deshacer = true }), repintar(), mover(id, [x, y]) }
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

  function abrirMenu(id, ev) {
    cerrar();
    const M = ctx.M(), esFinal = M.finales.includes(id);
    const b = (accion, texto, activo = false) => { const x = h('button', { type: 'button', className: activo ? 'activo' : '', textContent: texto }); x.dataset.accion = accion; return x; };
    menu.replaceChildren(h('p', { className: 'titulo-flotante', textContent: `Estado ${id}` }),
      b('inicial', M.inicial === id ? '▸ Inicial' : 'Marcar como inicial', M.inicial === id),
      b('final', esFinal ? '◎ Final (quitar)' : 'Marcar como final', esFinal),
      b('renombrar', 'Renombrar'), b('borrar', 'Borrar el estado'));
    menu.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.accion;
      if (a === 'inicial') { ctx.cambiar((m) => { m.M.inicial = id; }); cerrar(); }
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
        const inp = h('input', { className: 'campo-nombre', value: id, spellcheck: false, maxLength: 12 });
        menu.replaceChildren(h('p', { className: 'titulo-flotante', textContent: `Nuevo nombre para ${id}` }), inp);
        inp.focus(); inp.select();
        inp.addEventListener('keydown', (k) => {
          if (k.key === 'Escape') cerrar();
          if (k.key !== 'Enter') return;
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
        });
      }
    };
    colocarEn(menu, ev); menu.hidden = false;
  }

  function abrirReglas(de, a, ev, { elegir = false } = {}) {
    cerrar();
    const lee = h('input', { className: 'simbolo', maxLength: 1, placeholder: '□', ariaLabel: 'lee', spellcheck: false });
    const escribe = h('input', { className: 'simbolo', maxLength: 1, placeholder: '=', ariaLabel: 'escribe', spellcheck: false });
    let mueve = 1;
    const mov = [-1, 0, 1].map((m) => { const b = h('button', { type: 'button', className: `mov${m === mueve ? ' activo' : ''}`, textContent: LETRA[m], title: { [-1]: 'izquierda', 0: 'quedarse', 1: 'derecha' }[m] }); b.dataset.m = String(m); return b; });
    const pintarMov = () => mov.forEach((b) => b.classList.toggle('activo', Number(b.dataset.m) === mueve));
    mov.forEach((b) => b.addEventListener('click', () => { mueve = Number(b.dataset.m); pintarMov(); lee.focus(); }));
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
      lee.value = ''; escribe.value = ''; pintarExistentes(); lee.focus();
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
    form.replaceChildren(cabeza, ...(selectores ? [selectores] : []), existentes,
      h('div', { className: 'fila-regla' },
        h('label', {}, h('span', { textContent: 'lee' }), lee), h('label', {}, h('span', { textContent: 'escribe' }), escribe),
        h('span', { className: 'movs' }, ...mov), bAnadir),
      h('p', { className: 'ayuda-flotante', textContent: 'Vacío = blanco □. Si «escribe» se deja vacío, escribe lo mismo que lee. Enter añade.' }));
    colocarEn(form, ev); form.hidden = false; lee.focus();
  }

  // ---------------------------------------------------------------- construir con botones
  /** Un estado nuevo en un hueco libre: a la derecha del último, o en el centro si no hay ninguno. */
  function nuevoEstado() {
    const ps = Object.values(ctx.pos()), id = nombreLibre();
    let p;
    if (!ps.length) p = [grafo.vista.x + grafo.vista.w / 2, grafo.vista.y + grafo.vista.h / 2];
    else {
      const der = ps.reduce((m, q) => (q[0] > m[0] ? q : m));
      p = [der[0] + 200, der[1]];
      while (ps.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 120)) p = [p[0], p[1] + 140];
    }
    grafo.vista.fija = false;
    ctx.cambiar((m) => { m.pos[id] = p; if (!m.M.inicial) m.M.inicial = id; });
  }
  const enBoton = (b) => { const r = b.getBoundingClientRect(); return { clientX: r.left, clientY: r.bottom }; };
  function nuevaTransicion(b) {
    const estados = Object.keys(ctx.pos());
    if (!estados.length) { nuevoEstado(); return; }
    abrirReglas(estados[0], estados[1] ?? estados[0], enBoton(b), { elegir: true });
  }
  const boton = (accion, texto, titulo, clase = '') => { const x = h('button', { type: 'button', className: `herr-grafo ${clase}`, textContent: texto, title: titulo }); x.dataset.accion = accion; return x; };
  const bEstado = boton('nuevo-estado', '＋ Estado', 'Añadir un estado (o doble clic en el fondo)', 'principal');
  const bTrans = boton('nueva-transicion', '↗ Transición', 'Añadir una regla entre dos estados (o arrastra desde el borde de un estado hasta otro)', 'principal');
  bEstado.addEventListener('click', nuevoEstado);
  bTrans.addEventListener('click', () => nuevaTransicion(bTrans));
  zona.append(h('div', { className: 'construir-grafo' }, bEstado, bTrans));
  const bPrimero = h('button', { type: 'button', className: 'b b-oro', textContent: '＋ Crear el primer estado' });
  bPrimero.dataset.accion = 'nuevo-estado';
  bPrimero.addEventListener('click', nuevoEstado);
  const vacio = h('div', { className: 'vacio-grafo' },
    h('h3', { textContent: 'Tu máquina está vacía' }),
    h('p', { textContent: 'Crea los estados y luego une cada par con una transición: qué lee, qué escribe y hacia dónde se mueve.' }),
    bPrimero,
    h('ul', {}, h('li', { textContent: 'Doble clic en el fondo: estado nuevo' }), h('li', { textContent: 'Arrastra desde el borde de un estado hasta otro: transición' }),
      h('li', { textContent: 'Clic en un estado: inicial, final, renombrar, borrar' }), h('li', { textContent: 'O escribe las reglas como texto en «≡ Reglas»' })));
  zona.append(vacio);
  const actualizar = () => { const n = Object.keys(ctx.pos()).length; vacio.hidden = n > 0; bTrans.disabled = n === 0; };

  // ---------------------------------------------------------------- gestos
  let gesto = null;
  const temporal = document.createElementNS(NS, 'path');
  temporal.setAttribute('class', 'flecha temporal');
  temporal.setAttribute('marker-end', 'url(#punta-activa)');

  svg.addEventListener('dblclick', (ev) => {
    if (ev.target.closest('.nodo, .etiqueta, .flecha-toque')) return;
    const p = punto(ev), id = nombreLibre();
    ctx.cambiar((m) => { m.pos[id] = [p.x, p.y]; if (!m.M.inicial) m.M.inicial = id; });
    grafo.vista.fija = true;
  });

  svg.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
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
    if (!gesto) return;
    if (Math.hypot(ev.clientX - gesto.x0, ev.clientY - gesto.y0) > 4) gesto.movido = true;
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
    const g = gesto; gesto = null;
    temporal.remove();
    if (!g) return;
    if (g.tipo === 'mover' && g.movido) ctx.cambiar(() => {}, { soloPosiciones: true });
    else if (g.tipo === 'mover' || (g.tipo === 'enlazar' && !g.movido)) abrirMenu(g.id, ev);
    else if (g.tipo === 'enlazar') {
      const destino = document.elementsFromPoint(ev.clientX, ev.clientY).map((e) => e.closest?.('.nodo')).find(Boolean);
      if (destino) abrirReglas(g.id, destino.dataset.estado, ev);
    }
  });

  svg.addEventListener('click', (ev) => {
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
  return { cerrar, actualizar };
}
