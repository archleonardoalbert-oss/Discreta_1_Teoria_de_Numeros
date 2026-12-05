// Los exámenes de la asignatura: por curso (el más reciente primero) y, dentro, en un orden fijo de tipos.
export const TIPOS = [
  { id: 'ordinaria', nombre: 'Ordinaria', explica: 'la prueba final' },
  { id: 'extra', nombre: 'Extraordinario', explica: 'la reevaluación' },
  { id: 'mundial', nombre: 'Mundial', explica: 'la última oportunidad' },
  { id: 'tc', nombre: 'Trabajo de control', explica: 'durante el semestre' },
];

const e = (id, curso, tipo, titulo, preguntas) => ({ id, curso, tipo, titulo, preguntas, carga: () => import(`./${id}.js`) });

export const EXAMENES = [
  e('final-2025', '2025', 'ordinaria', 'Prueba Final 2025', 5),
  e('extra-2025', '2025', 'extra', 'Extraordinario 2025', 5),
  e('mundial-2025', '2025', 'mundial', 'Mundial 2025', 5),
];

export const nombreTipo = (id) => TIPOS.find((t) => t.id === id)?.nombre ?? id;

/** Los exámenes agrupados por curso, del más reciente al más antiguo; un filtro desconocido equivale a «todos». */
export function agrupar(examenes, filtro = 'todos') {
  const f = TIPOS.some((t) => t.id === filtro) ? filtro : 'todos';
  const orden = (t) => TIPOS.findIndex((x) => x.id === t);
  const cursos = [...new Set(examenes.map((x) => x.curso))].sort((a, b) => b.localeCompare(a));
  return cursos
    .map((curso) => ({ curso, examenes: examenes.filter((x) => x.curso === curso && (f === 'todos' || x.tipo === f)).sort((a, b) => orden(a.tipo) - orden(b.tipo)) }))
    .filter((g) => g.examenes.length);
}
