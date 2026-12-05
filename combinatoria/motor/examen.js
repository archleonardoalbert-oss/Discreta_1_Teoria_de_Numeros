// Un examen: la hoja tal como salió, y un modo foco por pregunta. En el foco: el enunciado, una visualización
// (solo donde ayuda a entender lo que se pide), pistas de una en una y la solución, animada cuando aporta.
import { EXAMENES, nombreTipo } from '../contenido/examenes/indice.js';
import { buscarParada } from '../contenido/catalogo.js';
import { crearProgreso } from './progreso.js';
import { montarEscena } from './escena.js';
import { montarSolucion } from './solucion.js';
import { validarExamen } from './validar-examen.js';
import { h, pintarTex, tituloEstelar, zonaPistas } from './concepto.js';

export { validarExamen };

const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });

async function cargarExamen(id) {
  if (id === 'prueba') return { meta: { id, curso: '2025', tipo: 'ordinaria', titulo: 'Examen de prueba' }, ex: (await import('../../tests/fixtures/examen-prueba.js')).default };
  const meta = EXAMENES.find((x) => x.id === id);
  if (!meta) return null;
  return { meta, ex: (await meta.carga()).default };
}

/** El panel de una pregunta en el foco. Se construye una vez y conserva su estado (pistas pedidas, escenas). */
function panelPregunta(p, total, { registrar }) {
  const cuerpo = h('div', { className: 'foco-cuerpo' });
  cuerpo.append(h('div', { className: 'foco-enunciado' }, html('div', p.enunciado, 'enunciado-examen')));
  if (p.fueraDelCurso) cuerpo.append(html('p', '<b>Fuera del curso.</b> Este contenido no se dio en la asignatura; aun así, aquí tienes una forma elegante de resolverlo.', 'marca-fuera'));
  const enlaces = (p.conceptos ?? []).map((c) => buscarParada(c)?.parada).filter(Boolean);

  if (p.visualizar) {
    const zona = h('div', { className: 'escena-lienzo' }), textos = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' });
    const encaje = h('div', { className: 'encaje encaje-practica' }, zona);
    encaje.style.setProperty('--ratio', String(p.visualizar.W / p.visualizar.H));
    const caja = h('div', { className: 'foco-visual', hidden: true }, encaje, textos, controles);
    const b = h('button', { type: 'button', className: 'boton-visualizar', textContent: 'Visualizar' });
    let montada = false;
    b.addEventListener('click', () => { caja.hidden = !caja.hidden; b.textContent = caja.hidden ? 'Visualizar' : 'Ocultar la visualización'; if (!montada) { montarEscena(zona, p.visualizar, { textos, controles, teclado: false }); montada = true; } });
    cuerpo.append(h('section', { className: 'foco-seccion' }, h('p', { className: 'foco-rotulo', textContent: 'Para entender qué se pide' }), b, caja));
  }

  const pistas = zonaPistas(p.pistas ?? []);
  pistas.el.addEventListener('click', (ev) => { if (ev.target.closest('.boton-pista')) registrar(0.5); });
  const conceptos = enlaces.length ? html('p', `Paradas relacionadas: ${enlaces.map((x) => `<a href="concepto.html?c=${x.id}">${x.titulo}</a>`).join(' · ')}`, 'foco-conceptos') : '';
  const conceptosCaja = h('div', { hidden: true }, conceptos);
  pistas.el.addEventListener('click', () => { if (pistas.usadas() >= 1) conceptosCaja.hidden = false; });
  cuerpo.append(h('section', { className: 'foco-seccion' }, h('p', { className: 'foco-rotulo', textContent: 'Pistas' }), pistas.el, conceptosCaja));

  const sol = montarSolucion({ solucion: p.solucion, animacion: p.animacion, respuesta: p.respuesta, tecnica: p.tecnica, id: p.id });
  const ver = h('button', { type: 'button', className: 'boton-secundario', textContent: p.animacion ? 'Ver la solución animada, paso a paso' : 'Ver la solución paso a paso' });
  ver.addEventListener('click', () => { ver.hidden = true; sol.mostrar(); registrar(1); });
  cuerpo.append(h('section', { className: 'foco-seccion' }, h('p', { className: 'foco-rotulo', textContent: 'Solución' }), ver, sol.el));
  return cuerpo;
}

export async function montarExamen(raiz, id, { progreso = crearProgreso() } = {}) {
  const cargado = id ? await cargarExamen(id).catch(() => null) : null;
  if (!cargado) {
    raiz.replaceChildren(h('main', { className: 'mensaje' }, tituloEstelar('Ese examen no existe'), h('a', { className: 'boton-seguir', href: 'examenes.html', textContent: 'Ver todos los exámenes' })));
    return null;
  }
  const { meta, ex } = cargado, clave = `examen-${ex.id}`, total = ex.preguntas.length;
  document.title = `${meta.titulo} · Exámenes`;

  const items = ex.preguntas.map((p) => {
    const li = h('li', { className: 'pregunta-hoja', tabIndex: 0, role: 'button', ariaLabel: `Abrir la pregunta ${p.numero}` }, html('div', p.enunciado, 'enunciado-examen'));
    const marca = h('span', { className: 'marca-hoja' });
    li.append(marca);
    return { li, marca, p };
  });
  const fijarMarcas = () => items.forEach(({ marca, p }) => { const n = progreso.nota(clave, p.id); marca.textContent = n >= 1 ? 'resuelta' : n > 0 ? 'con pistas' : ''; });
  fijarMarcas();
  const hoja = h('article', { className: 'hoja-examen' }, html('header', ex.cabecera, 'cabecera-examen'), h('ol', { className: 'preguntas-hoja' }, ...items.map((x) => x.li)));

  const paneles = new Map();
  const titulo = h('span', { className: 'foco-titulo' });
  const ant = h('button', { type: 'button', className: 'foco-nav', textContent: '←', title: 'Pregunta anterior (←)' });
  const sig = h('button', { type: 'button', className: 'foco-nav', textContent: '→', title: 'Pregunta siguiente (→)' });
  const cerrar = h('button', { type: 'button', className: 'foco-cerrar', textContent: '✕', title: 'Volver a la hoja (Esc)' });
  const contenido = h('div', { className: 'foco-contenido' });
  const foco = h('div', { className: 'foco', hidden: true, role: 'dialog', ariaModal: 'true' },
    h('div', { className: 'foco-fondo' }),
    h('div', { className: 'foco-panel' }, h('header', { className: 'foco-cabecera' }, ant, titulo, sig, cerrar), contenido));

  let actual = -1;
  // Una transición nueva cancela la anterior (flechas pulsadas rápido): esa cancelación no es un error.
  const transicion = (f) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { f(); return; }
    const vt = document.startViewTransition(f);
    for (const pr of [vt.ready, vt.finished, vt.updateCallbackDone]) pr?.catch(() => {});
  };
  const abrir = (i, { conHistoria = true } = {}) => {
    if (i < 0 || i >= total) return;
    actual = i;
    transicion(() => {
      const p = ex.preguntas[i];
      if (!paneles.has(p.id)) paneles.set(p.id, panelPregunta(p, total, { registrar: (n) => { progreso.registrar(clave, p.id, n); fijarMarcas(); } }));
      contenido.replaceChildren(paneles.get(p.id));
      titulo.textContent = `Pregunta ${p.numero} de ${total}`;
      ant.disabled = i === 0; sig.disabled = i === total - 1;
      foco.hidden = false; document.body.classList.add('enfocado');
      pintarTex(contenido);
      contenido.scrollTop = 0;
    });
    if (conHistoria) history.replaceState(null, '', `${location.pathname}${location.search}#p${ex.preguntas[i].numero}`);
  };
  const salir = () => {
    if (actual < 0) return;
    const i = actual; actual = -1;
    transicion(() => { foco.hidden = true; document.body.classList.remove('enfocado'); });
    history.replaceState(null, '', `${location.pathname}${location.search}`);
    items[i].li.focus({ preventScroll: true });
  };
  items.forEach(({ li }, i) => { li.addEventListener('click', () => abrir(i)); li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(i); } }); });
  ant.addEventListener('click', () => abrir(actual - 1));
  sig.addEventListener('click', () => abrir(actual + 1));
  cerrar.addEventListener('click', salir);
  foco.querySelector('.foco-fondo').addEventListener('click', salir);
  document.addEventListener('keydown', (ev) => {
    if (actual < 0 || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (ev.key === 'Escape') salir();
    else if (ev.key === 'ArrowLeft') abrir(actual - 1);
    else if (ev.key === 'ArrowRight') abrir(actual + 1);
  });

  raiz.replaceChildren(h('main', { className: 'pagina-examen' },
    h('nav', { className: 'ruta-examen' }, h('a', { className: 'volver', href: 'examenes.html', textContent: '← Exámenes' }), h('span', { className: 'mono tipo-examen', textContent: `${nombreTipo(meta.tipo)} · Curso ${meta.curso}` })),
    h('p', { className: 'indicacion-examen', textContent: 'Toca una pregunta para trabajarla.' }),
    hoja), foco);
  pintarTex(hoja);
  const pedida = /^#p(\d+)$/.exec(location.hash);
  if (pedida) abrir(+pedida[1] - 1, { conHistoria: false });
  return { abrir, salir, estado: () => actual };
}
