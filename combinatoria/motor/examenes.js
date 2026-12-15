// La lista de exámenes: un bloque por curso (el año como sello) y, en cada tarjeta, una barrita por pregunta que
// dice cómo la llevas. El filtro por tipo se guarda en la dirección (?tipo=mundial).
import { EXAMENES, TIPOS, FILTROS_EXTRA, agrupar, estadoPregunta, faltantes, nombreTipo, tituloTarjeta } from '../contenido/examenes/indice.js';
import { crearProgreso } from './progreso.js';
import { h, tituloEstelar } from './concepto.js';

const COLOR = { ordinaria: 'var(--oro)', extra: 'var(--cian)', mundial: 'var(--rosa)', tc: 'var(--violeta)', ejercicios: 'var(--verde, #78dc8c)' };

/** «sin empezar», o «a resueltas · b con pistas» sin las partes que valen cero. */
function resumen(estados) {
  const r = estados.filter((e) => e === 'resuelta').length, p = estados.filter((e) => e === 'pistas').length;
  const partes = [r ? `${r} ${r === 1 ? 'resuelta' : 'resueltas'}` : '', p ? `${p} con pistas` : ''].filter(Boolean);
  return partes.length ? partes.join(' · ') : 'sin empezar';
}

export function montarExamenes(raiz, { progreso = crearProgreso() } = {}) {
  let filtro = new URLSearchParams(location.search).get('tipo') ?? 'todos';
  if (![...TIPOS, ...FILTROS_EXTRA].some((t) => t.id === filtro)) filtro = 'todos';
  const filtros = h('div', { className: 'filtro-examenes', role: 'group', ariaLabel: 'Tipo de examen' });
  const lista = h('div', { className: 'lista-examenes' });

  const tarjeta = (x) => {
    const estados = Array.from({ length: x.preguntas }, (_, i) => estadoPregunta(progreso.nota(`examen-${x.id}`, `p${i + 1}`)));
    const a = h('a', { className: `tarjeta-examen t-${x.tipo}`, href: `examen.html?e=${x.id}` },
      h('span', { className: 'tipo-examen', textContent: nombreTipo(x.tipo) }, x.asignatura === 'II' ? h('b', { className: 'sello-md2', textContent: 'Discreta II' }) : null),
      h('span', { className: 'titulo-examen', textContent: tituloTarjeta(x) }),
      h('span', { className: 'avance', ariaHidden: 'true' }, ...estados.map((e) => h('u', { className: e === 'resuelta' ? 'resuelta' : e === 'pistas' ? 'con-pistas' : '' }))),
      h('span', { className: 'datos-examen', textContent: resumen(estados) }));
    a.style.setProperty('--c', COLOR[x.tipo]);
    return a;
  };
  const hueco = (tipo) => h('div', { className: 'tarjeta-hueco', textContent: `${nombreTipo(tipo)}: no está en el archivo` });

  const pintar = () => {
    filtros.replaceChildren(...[{ id: 'todos', nombre: 'Todos' }, ...TIPOS, ...FILTROS_EXTRA].map((t) => {
      const b = h('button', { type: 'button', className: t.id === filtro ? 'actual' : '' });
      if (t.id !== 'todos') { const pt = h('i', { className: 'punto-tipo' }); pt.style.background = COLOR[t.id]; b.append(pt); }
      b.append(t.id === 'tc' ? 'Trabajos de control' : t.nombre);
      b.setAttribute('aria-pressed', String(t.id === filtro));
      b.addEventListener('click', () => { filtro = t.id; const u = new URL(location.href); if (filtro === 'todos') u.searchParams.delete('tipo'); else u.searchParams.set('tipo', filtro); history.replaceState(null, '', u); pintar(); });
      return b;
    }));
    const grupos = agrupar(EXAMENES, filtro);
    lista.replaceChildren(...(grupos.length
      ? grupos.map((g) => h('section', { className: 'curso-examenes' },
        h('h2', { className: `anio-curso${g.curso === null ? ' sin-fecha' : ''}`, textContent: g.curso ?? 'Sin fecha' }),
        h('div', { className: 'tarjetas-examen' }, ...g.examenes.map(tarjeta), ...(filtro === 'todos' ? faltantes(g).map(hueco) : []))))
      : [h('p', { className: 'vacio-examenes', textContent: 'Aún no hay exámenes de este tipo. Prueba con «Todos».' })]));
  };
  document.title = 'Exámenes · Discreta I y Computabilidad';
  raiz.replaceChildren(h('main', { className: 'pagina-examenes' },
    h('a', { className: 'volver', href: '../index.html', textContent: '← Biblioteca' }),
    tituloEstelar('Exámenes'),
    h('p', { className: 'lema-examenes', textContent: 'Las pruebas reales de la asignatura. Abre una y trabaja cada pregunta: primero entiende qué pide, luego pide pistas y, al final, mira la solución.' }),
    filtros, lista));
  pintar();
  return { pintar };
}
