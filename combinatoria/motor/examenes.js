// La lista de exámenes: por curso, con un filtro por tipo que se guarda en la dirección (?tipo=mundial).
import { EXAMENES, TIPOS, agrupar, nombreTipo } from '../contenido/examenes/indice.js';
import { crearProgreso } from './progreso.js';
import { h, tituloEstelar } from './concepto.js';

export function montarExamenes(raiz, { progreso = crearProgreso() } = {}) {
  let filtro = new URLSearchParams(location.search).get('tipo') ?? 'todos';
  if (!TIPOS.some((t) => t.id === filtro)) filtro = 'todos';
  const filtros = h('div', { className: 'filtro-examenes', role: 'group', ariaLabel: 'Tipo de examen' });
  const lista = h('div', { className: 'lista-examenes' });
  const vistas = (x) => { let n = 0; for (let i = 1; i <= x.preguntas; i++) if (progreso.nota(`examen-${x.id}`, `p${i}`) > 0) n++; return n; };
  const tarjeta = (x) => h('a', { className: `tarjeta-examen t-${x.tipo}`, href: `examen.html?e=${x.id}` },
    h('span', { className: 'tipo-examen mono', textContent: nombreTipo(x.tipo) }),
    h('span', { className: 'titulo-examen', textContent: x.titulo }),
    h('span', { className: 'datos-examen', textContent: `${x.preguntas} preguntas · ${vistas(x)} trabajadas` }));
  const pintar = () => {
    filtros.replaceChildren(...[{ id: 'todos', nombre: 'Todos' }, ...TIPOS].map((t) => {
      const b = h('button', { type: 'button', textContent: t.id === 'tc' ? 'Trabajos de control' : t.nombre, className: t.id === filtro ? 'actual' : '' });
      b.setAttribute('aria-pressed', String(t.id === filtro));
      b.addEventListener('click', () => { filtro = t.id; const u = new URL(location.href); if (filtro === 'todos') u.searchParams.delete('tipo'); else u.searchParams.set('tipo', filtro); history.replaceState(null, '', u); pintar(); });
      return b;
    }));
    const grupos = agrupar(EXAMENES, filtro);
    lista.replaceChildren(...(grupos.length ? grupos.map((g) => h('section', { className: 'curso-examenes' }, h('h2', { textContent: `Curso ${g.curso}` }), h('div', { className: 'tarjetas-examen' }, ...g.examenes.map(tarjeta))))
      : [h('p', { className: 'vacio-examenes', textContent: 'No hay exámenes de este tipo todavía.' })]));
  };
  document.title = 'Exámenes · Discreta I y Computabilidad';
  raiz.replaceChildren(h('main', { className: 'pagina-libro pagina-examenes' },
    h('a', { className: 'volver', href: '../index.html', textContent: '← Biblioteca' }),
    h('p', { className: 'antetitulo', textContent: 'Libro XII' }),
    tituloEstelar('Exámenes'),
    h('p', { className: 'subtitulo', textContent: 'Las pruebas reales de la asignatura. Abre una, toca una pregunta y trabájala: primero entiende qué pide, luego pide pistas y, al final, mira la solución.' }),
    filtros, lista));
  pintar();
  return { pintar };
}
