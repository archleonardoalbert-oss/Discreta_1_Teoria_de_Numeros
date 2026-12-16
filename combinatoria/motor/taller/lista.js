// La lista de retos del taller: filtros por tipo, aritmética y nivel; dificultad en puntos y si ya está resuelto.
import { RETOS, RETOS_EXAMEN } from '../../contenido/taller/retos.js';
import { resueltos } from './comprobador.js';
import { h, tituloEstelar } from '../concepto.js';

const FILTROS = [
  ['todos', 'Todos', () => true], ['reconocer', 'Reconocer', (r) => r.tipo === 'reconocer'], ['calcular', 'Calcular', (r) => r.tipo === 'calcular'],
  ['aritmetica', 'Aritmética en base b', (r) => r.etiquetas?.includes('aritmetica')],
  ...[1, 2, 3, 4, 5].map((n) => [`nivel${n}`, n === 1 ? 'Nivel 1' : String(n), (r) => r.nivel === n]),
];
const COLOR = ['', 'var(--verde-taller)', 'var(--cian)', 'var(--violeta)', 'var(--rosa)', 'var(--rojo)'];
const resumen = (r) => (r.base ? (r.base === 1 ? 'en unario' : `base ${r.base}`) : `sobre {${[...r.alfabeto].join(', ')}}`);

export function montarLista(raiz) {
  document.title = 'Taller de máquinas · Discreta I y Computabilidad';
  let filtro = new URLSearchParams(location.search).get('f') ?? 'todos';
  if (!FILTROS.some(([id]) => id === filtro)) filtro = 'todos';
  const hechos = resueltos();
  const barra = h('div', { className: 'filtros-taller' });
  const rejilla = h('div', { className: 'rejilla-retos' });
  const contador = h('p', { className: 'contador-retos' });
  const tarjetaExamen = (r) => {
    const a = h('a', { className: `tarjeta-reto de-examen${hechos.has(r.id) ? ' resuelto' : ''}`, href: `maquina.html?r=${r.id}` },
      h('span', { className: 'fila-reto' }, h('span', { className: 'pips-taller', title: `dificultad ${r.nivel} de 5` }, ...[1, 2, 3, 4, 5].map((i) => h('i', { className: i <= r.nivel ? 'on' : '' }))),
        hechos.has(r.id) ? h('span', { className: 'marca-resuelto', textContent: '✓ resuelto' }) : h('span', { className: `chip-tipo t-${r.tipo}`, textContent: r.tipo })),
      h('b', { className: 'titulo-reto', textContent: r.titulo }),
      h('small', { innerHTML: `<a class="de-que-examen" href="examen.html?e=${r.examen.id}#p${r.examen.pregunta}">${r.examen.id.replace(/-/g, ' ')} · pregunta ${r.examen.pregunta}</a>` }));
    a.dataset.tipo = r.tipo; a.style.setProperty('--c', COLOR[r.nivel]);
    return a;
  };
  const seccionExamen = RETOS_EXAMEN.length ? h('section', { className: 'retos-de-examen' },
    h('h2', { className: 'titulo-seccion-retos', textContent: 'De examen' }),
    h('p', { className: 'contador-retos', textContent: 'Las máquinas que piden los exámenes de la biblioteca. Intenta la tuya antes de mirar la solución.' }),
    h('div', { className: 'rejilla-retos' }, ...RETOS_EXAMEN.map(tarjetaExamen))) : null;
  const pintar = () => {
    barra.replaceChildren(...FILTROS.map(([id, t]) => { const b = h('button', { type: 'button', className: id === filtro ? 'actual' : '', textContent: t }); b.dataset.f = id; b.addEventListener('click', () => { filtro = id; const u = new URL(location.href); if (id === 'todos') u.searchParams.delete('f'); else u.searchParams.set('f', id); history.replaceState(null, '', u); pintar(); }); return b; }));
    const cond = FILTROS.find(([id]) => id === filtro)[2], lista = RETOS.filter(cond);
    rejilla.replaceChildren(...lista.map((r) => {
      const a = h('a', { className: `tarjeta-reto${hechos.has(r.id) ? ' resuelto' : ''}`, href: `maquina.html?r=${r.id}` },
        h('span', { className: 'fila-reto' }, h('span', { className: 'pips-taller', title: `dificultad ${r.nivel} de 5` }, ...[1, 2, 3, 4, 5].map((i) => h('i', { className: i <= r.nivel ? 'on' : '' }))),
          hechos.has(r.id) ? h('span', { className: 'marca-resuelto', textContent: '✓ resuelto' }) : h('span', { className: `chip-tipo t-${r.tipo}`, textContent: r.tipo })),
        h('b', { className: 'titulo-reto', textContent: r.titulo }),
        h('small', { textContent: resumen(r) }));
      a.dataset.tipo = r.tipo; a.style.setProperty('--c', COLOR[r.nivel]);
      return a;
    }));
    contador.textContent = `${lista.length} retos · ${lista.filter((r) => hechos.has(r.id)).length} resueltos`;
  };
  raiz.replaceChildren(h('main', { className: 'pagina-retos' },
    h('a', { className: 'volver', href: '../index.html', textContent: '← Biblioteca' }),
    tituloEstelar('Taller de máquinas'),
    h('p', { className: 'lema-examenes', textContent: 'Diseña una máquina de Turing de una cinta para cada reto, ejecútala paso a paso y compruébala con todas las entradas cortas. La dificultad va de 1 a 5: el 5 es trabajo de semanas.' }),
    h('div', { className: 'cabeza-retos' }, barra, h('a', { className: 'b b-violeta', href: 'maquina.html?r=libre', textContent: '✥ Taller libre' })),
    contador, rejilla, seccionExamen));
  pintar();
  return { pintar };
}
