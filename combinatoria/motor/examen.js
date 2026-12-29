// Un examen: la hoja tal como salió y, al tocar una pregunta, la «mesa de trabajo» a pantalla completa.
// A la izquierda, el enunciado y tres pestañas (Entender, Pistas, Solución); a la derecha, la escena grande que
// corresponde a la pestaña: la visualización del caso pequeño, o la animación de la solución, paso a paso.
import { crearUltimo } from './ultimo.js';
import { EXAMENES, estadoPregunta, nombreTipo } from '../contenido/examenes/indice.js';
import { buscarParada } from '../contenido/catalogo.js';
import { crearProgreso } from './progreso.js';
import { montarEscena } from './escena.js';
import { montarSolucion } from './solucion.js';
import { escenaEnGrande } from './grande.js';
import { validarExamen } from './validar-examen.js';
import { h, pintarTex, tituloEstelar } from './concepto.js';

export { validarExamen };

const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });
const gotas = (llenas, huecas) => h('span', { className: 'gotas', ariaHidden: 'true' }, ...Array.from({ length: llenas + huecas }, (_, i) => h('s', { className: i < llenas ? '' : 'no' })));

async function cargarExamen(id) {
  if (id === 'prueba') return { meta: { id, curso: '2025', tipo: 'ordinaria', titulo: 'Examen de prueba' }, ex: (await import('../../tests/fixtures/examen-prueba.js')).default };
  const meta = EXAMENES.find((x) => x.id === id);
  if (!meta) return null;
  return { meta, ex: (await meta.carga()).default };
}

/** La barra de tramos y el rótulo «paso i de n» de una escena. */
function seguimiento(n, color) {
  const tramos = h('div', { className: `tramos tramos-${color}` }, ...Array.from({ length: n }, () => h('u')));
  const cuenta = h('b');
  const fijar = (i) => { [...tramos.children].forEach((u, j) => u.classList.toggle('si', j <= i)); cuenta.textContent = `paso ${i + 1} de ${n}`; };
  fijar(0);
  return { tramos, cuenta, fijar };
}

/** Una escena para la columna derecha: rótulo, lienzo grande, subtítulo (el texto del paso) y mandos. Se monta al verse. */
function vistaEscena(def, rotulo, color) {
  const zona = h('div', { className: 'escena-lienzo' }), textos = h('div', { className: 'pasos-lista subtitulo-escena' }), controles = h('div', { className: 'escena-controles mandos-mesa' });
  const encaje = h('div', { className: 'encaje encaje-mesa' }, zona);
  encaje.style.setProperty('--ratio', String(def.W / def.H));
  const seg = seguimiento(def.pasos.length, color);
  const marco = h('div', { className: 'marco-lienzo' }, encaje);
  marco.style.setProperty('--ratio', String(def.W / def.H));
  const el = h('div', { className: 'vista-escena' }, h('p', { className: 'rotulo-escena' }, html('span', rotulo), seg.cuenta), marco, textos, h('div', { className: 'pie-escena' }, controles, seg.tramos));
  escenaEnGrande(el);
  let montada = false;
  return { el, montar() { if (montada) return; montada = true; montarEscena(zona, def, { textos, controles, teclado: false, alCambiar: (api) => seg.fijar(api.estado().paso) }); } };
}

/** La mesa de una pregunta. Se construye una vez y conserva su estado (pestaña, pistas pedidas, paso). */
function mesaPregunta(p, total, { registrar }) {
  const pestanas = [...(p.visualizar ? ['entender'] : []), 'pistas', 'solucion'];
  const nombres = { entender: ['◎', 'Entender'], pistas: ['✦', 'Pistas'], solucion: ['▶', 'Solución'] };
  const nPistas = (p.pistas ?? []).length;
  let usadas = 0, activa = pestanas[0];

  // --- columna izquierda
  const botones = Object.fromEntries(pestanas.map((id) => [id, h('button', { type: 'button', role: 'tab' }, html('em', nombres[id][0]), nombres[id][1])]));
  for (const [id, b] of Object.entries(botones)) { b.dataset.pestana = id; b.addEventListener('click', () => elegir(id)); }
  const gotasPestana = h('span');
  botones.pistas.append(gotasPestana);
  const barraPestanas = h('div', { className: 'pestanas-foco', role: 'tablist' }, ...Object.values(botones));

  const hojas = {};
  if (p.visualizar) hojas.entender = h('div', { className: 'hoja-pestana' }, html('p', 'Un caso pequeño del problema, para ubicarte en lo que pide. Mira la escena paso a paso: no adelanta la solución.', 'explica-pestana'));

  const listaPistas = h('div', { className: 'lista-pistas' });
  const bPista = h('button', { type: 'button', className: 'b b-violeta b-pista' });
  const bSolucion = h('button', { type: 'button', className: 'b b-oro b-solucion' }, html('em', '▶'), 'Ver la solución');
  const paradas = (p.conceptos ?? []).map((c) => buscarParada(c)?.parada).filter(Boolean);
  const pintarPistas = () => {
    bPista.hidden = usadas >= nPistas;
    bPista.replaceChildren(html('em', '✦'), `Pedir la pista ${usadas + 1}`, gotas(0, nPistas - usadas));
    gotasPestana.replaceChildren(gotas(usadas, nPistas - usadas));
  };
  bPista.addEventListener('click', () => {
    const tarjeta = h('div', { className: 'tarjeta-pista' }, h('h4', { textContent: `Pista ${usadas + 1}` }), html('div', p.pistas[usadas]));
    if (usadas === 0 && paradas.length) tarjeta.append(h('div', { className: 'chips' }, ...paradas.map((x) => h('a', { href: `concepto.html?c=${x.id}`, textContent: x.titulo }))));
    listaPistas.append(tarjeta); pintarTex(tarjeta);
    usadas++; pintarPistas(); registrar(0.5);
    // solo se desplaza la columna izquierda: scrollIntoView movería también el foco entero
    const col = mesa.querySelector('.mesa-izq'), caja = tarjeta.getBoundingClientRect(), vista = col.getBoundingClientRect();
    if (caja.bottom > vista.bottom) col.scrollBy({ top: caja.bottom - vista.bottom + 24, behavior: 'smooth' });
  });
  bSolucion.addEventListener('click', () => elegir('solucion'));
  pintarPistas();
  hojas.pistas = h('div', { className: 'hoja-pestana' },
    nPistas ? null : html('p', 'Esta pregunta no tiene pistas.', 'explica-pestana'),
    listaPistas, h('div', { className: 'acciones-pistas' }, bPista, bSolucion));

  // --- solución: el texto a la izquierda, la animación (si la hay) a la derecha
  const rotuloSol = p.animacion ? seguimiento(p.animacion.pasos.length, 'oro') : null;
  const sol = montarSolucion({ solucion: p.solucion, animacion: p.animacion, respuesta: p.respuesta, tecnica: p.tecnica, id: p.id, alCambiar: (api) => rotuloSol?.fijar(api.estado().paso) });
  hojas.solucion = h('div', { className: `hoja-pestana${p.animacion ? ' con-animacion' : ''}` }, sol.texto);

  const izq = h('div', { className: 'mesa-izq' },
    h('div', { className: 'cabeza-mesa' },
      h('span', { className: 'foco-titulo mono', textContent: p.opcional ? 'Pregunta opcional' : total ? `Pregunta ${p.numero} de ${total}` : `Pregunta ${p.numero}` }),
      h('div', { className: 'foco-enunciado' }, html('div', p.enunciado, 'enunciado-examen')),
      p.fueraDelCurso ? html('p', '<b>Fuera del curso.</b> Esto no se dio en la asignatura; aun así, aquí tienes una forma elegante de resolverlo.', 'marca-fuera') : null,
      barraPestanas),
    h('div', { className: 'cuerpo-pestana' }, ...Object.values(hojas)));

  // --- columna derecha: una vista por pestaña
  const vistaVis = p.visualizar ? vistaEscena(p.visualizar, 'Un caso pequeño, para entender qué se pide', 'cian') : null;
  const vistaSol = p.animacion
    ? { el: h('div', { className: 'vista-escena' }, sol.animacion), montar() {} }
    : { el: h('div', { className: 'respuesta-grande' }, p.respuesta ? html('p', `Respuesta: ${p.respuesta}`, 'respuesta-final') : html('p', 'La solución está a la izquierda, paso a paso.', 'explica-pestana'), p.tecnica ? html('p', `<b>Lo que te llevas:</b> ${p.tecnica}`, 'tecnica-ej') : null), montar() {} };
  if (p.animacion) {
    sol.animacion.prepend(h('p', { className: 'rotulo-escena' }, html('span', 'Solución animada'), rotuloSol.cuenta));
    const mandos = sol.animacion.querySelector('.escena-controles');
    mandos.classList.add('mandos-mesa');
    const pie = h('div', { className: 'pie-escena' });
    mandos.replaceWith(pie);
    pie.append(mandos, rotuloSol.tramos);
  }
  if (p.animacion) sol.animacion.querySelector('.pasos-lista')?.classList.add('subtitulo-escena');
  if (!p.animacion) { const cola = sol.texto.querySelectorAll('.respuesta-final, .tecnica-ej'); cola.forEach((x) => x.remove()); }
  const vistaVacia = { el: h('div', { className: 'der-vacia' }, html('p', 'Pide una pista o mira la solución.')), montar() {} };
  const vistas = { entender: vistaVis, pistas: vistaVis ?? vistaVacia, solucion: vistaSol };
  const der = h('div', { className: 'mesa-der' });

  const mesa = h('div', { className: 'mesa' }, izq, der);
  function elegir(id) {
    activa = id;
    for (const [k, b] of Object.entries(botones)) { b.classList.toggle('actual', k === id); b.setAttribute('aria-selected', String(k === id)); }
    for (const [k, el] of Object.entries(hojas)) el.hidden = k !== id;
    const v = vistas[id];
    if (der.firstChild !== v.el) { der.replaceChildren(v.el); pintarTex(v.el); }
    if (id === 'solucion') { sol.mostrar(); registrar(1); }
    if (mesa.isConnected) v.montar();
  }
  elegir(activa);
  return { el: mesa, alMostrar() { vistas[activa].montar(); pintarTex(izq); } };
}

export async function montarExamen(raiz, id, { progreso = crearProgreso(), ultimo = crearUltimo() } = {}) {
  const cargado = id ? await cargarExamen(id).catch(() => null) : null;
  if (!cargado) {
    raiz.replaceChildren(h('main', { className: 'mensaje' }, tituloEstelar('Ese examen no existe'), h('a', { className: 'boton-seguir', href: 'examenes.html', textContent: 'Ver todos los exámenes' })));
    return null;
  }
  const { meta, ex } = cargado, clave = `examen-${ex.id}`, total = ex.preguntas.length;
  document.title = `${meta.titulo} · Exámenes`;

  const items = ex.preguntas.map((p) => {
    const li = h('li', { className: `pregunta-hoja${p.opcional ? ' opcional' : ''}`, tabIndex: 0, role: 'button', ariaLabel: `Abrir la pregunta ${p.numero}`, value: p.numero }, html('div', p.enunciado, 'enunciado-examen'));
    const marca = h('span', { className: 'sello', hidden: true });
    li.append(marca, h('span', { className: 'abrir-hoja', ariaHidden: 'true', textContent: 'Abrir ↵' }));
    return { li, marca, p };
  });
  const hoja = h('article', { className: 'hoja-examen' }, html('header', ex.cabecera, 'cabecera-examen'), ex.nota ? html('p', ex.nota, 'nota-hoja') : null, h('ol', { className: 'preguntas-hoja' }, ...items.map((x) => x.li)));

  // --- el foco: barra con un punto por pregunta y, debajo, la mesa de la pregunta actual
  const puntos = ex.preguntas.map((p, i) => h('button', { type: 'button', className: 'punto', textContent: p.opcional ? '✱' : String(p.numero), title: p.opcional ? 'Pregunta opcional' : `Pregunta ${p.numero}` }));
  puntos.forEach((b, i) => { b.dataset.i = String(i); b.addEventListener('click', () => abrir(i)); });
  const volver = h('button', { type: 'button', className: 'foco-volver', textContent: `← ${meta.titulo}`, title: 'Volver a la hoja (Esc)' });
  const teclas = h('span', { className: 'foco-teclas' }, h('kbd', { textContent: '←' }), h('kbd', { textContent: '→' }), ' pregunta', h('button', { type: 'button', className: 'foco-cerrar', title: 'Volver a la hoja (Esc)' }, h('kbd', { textContent: 'Esc' }), ' hoja'));
  const contenido = h('div', { className: 'foco-contenido' });
  const foco = h('div', { className: 'foco', hidden: true, role: 'dialog', ariaModal: 'true', ariaLabel: meta.titulo },
    h('header', { className: 'foco-barra' }, volver, h('nav', { className: 'foco-puntos', ariaLabel: 'Preguntas' }, ...puntos), teclas), contenido);

  let actual = -1;
  const fijarMarcas = () => {
    items.forEach(({ marca, p }) => {
      const e = estadoPregunta(progreso.nota(clave, p.id));
      marca.hidden = e === 'nueva';
      marca.className = `sello ${e === 'resuelta' ? 'resuelta' : e === 'pistas' ? 'con-pistas' : ''}`;
      marca.textContent = e === 'resuelta' ? 'resuelta' : e === 'pistas' ? 'con pistas' : '';
    });
    puntos.forEach((b, i) => { const e = estadoPregunta(progreso.nota(clave, ex.preguntas[i].id)); b.classList.toggle('resuelta', e === 'resuelta'); b.classList.toggle('con-pistas', e === 'pistas'); b.classList.toggle('actual', i === actual); });
  };
  fijarMarcas();

  const mesas = new Map();
  // Una transición nueva cancela la anterior (flechas pulsadas rápido): esa cancelación no es un error.
  const transicion = (f) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { f(); return; }
    const vt = document.startViewTransition(f);
    for (const pr of [vt.ready, vt.finished, vt.updateCallbackDone]) pr?.catch(() => {});
  };
  const abrir = (i, { conHistoria = true } = {}) => {
    if (i < 0 || i >= total) return;
    const desdeHoja = actual < 0;
    actual = i;
    fijarMarcas();
    transicion(() => {
      const p = ex.preguntas[i];
      if (!mesas.has(p.id)) mesas.set(p.id, mesaPregunta(p, ex.numeracionOriginal ? null : total, { registrar: (n) => { progreso.registrar(clave, p.id, n); fijarMarcas(); } }));
      const m = mesas.get(p.id);
      contenido.replaceChildren(m.el);
      foco.hidden = false; document.body.classList.add('enfocado');
      m.alMostrar();
    });
    const url = `${location.pathname}${location.search}#p${ex.preguntas[i].numero}`;
    // el primer salto de la hoja a una pregunta deja huella, para que el «atrás» del teléfono vuelva a la hoja
    if (conHistoria && desdeHoja) history.pushState({ foco: true }, '', url); else if (conHistoria) history.replaceState(history.state, '', url);
    ultimo.registrar({ url: `examen.html?e=${ex.id}#p${ex.preguntas[i].numero}`, titulo: meta.titulo, detalle: ex.preguntas[i].opcional ? 'Pregunta opcional' : `Pregunta ${ex.preguntas[i].numero}` });
  };
  const salir = ({ yaAtras = false } = {}) => {
    if (actual < 0) return;
    const i = actual; actual = -1;
    fijarMarcas();
    transicion(() => { foco.hidden = true; document.body.classList.remove('enfocado'); });
    if (!yaAtras && history.state?.foco) history.back(); else history.replaceState(null, '', `${location.pathname}${location.search}`);
    items[i].li.focus({ preventScroll: true });
  };
  items.forEach(({ li }, i) => { li.addEventListener('click', () => abrir(i)); li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(i); } }); });
  volver.addEventListener('click', () => salir());
  addEventListener('popstate', (ev) => { if (actual >= 0 && !ev.state?.foco && !/^#p\d+$/.test(location.hash)) salir({ yaAtras: true }); });
  teclas.querySelector('.foco-cerrar').addEventListener('click', () => salir());
  document.addEventListener('keydown', (ev) => {
    if (actual < 0 || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (ev.key === 'Escape') salir();
    else if (ev.key === 'ArrowLeft') abrir(actual - 1);
    else if (ev.key === 'ArrowRight') abrir(actual + 1);
  });

  raiz.replaceChildren(h('main', { className: 'pagina-examen' },
    h('nav', { className: 'ruta-examen' }, h('a', { className: 'volver', href: 'examenes.html', textContent: '← Exámenes' }), h('span', { className: 'mono tipo-examen', textContent: `${meta.asignatura === 'II' ? 'Discreta II · ' : ''}${nombreTipo(meta.tipo)} · ${meta.curso ? `Curso ${meta.curso}` : 'Sin fecha'}` })),
    h('div', { className: 'mesa-hoja' }, hoja, h('p', { className: 'indicacion-examen', textContent: 'Toca una pregunta para trabajarla: entenderla, pedir pistas y ver la solución.' }))), foco);
  pintarTex(hoja);
  const pedida = /^#p(\d+)$/.exec(location.hash);
  if (pedida) abrir(+pedida[1] - 1, { conHistoria: false });
  return { abrir, salir, estado: () => actual };
}
