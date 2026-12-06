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
  e('extra-2024', '2024', 'extra', 'Extraordinario 2024', 6),
  e('mundial-2024', '2024', 'mundial', 'Mundial 2024', 6),
  e('tc1-2024', '2024', 'tc', 'Trabajo de control 1', 4),
  e('tc2-2024', '2024', 'tc', 'Trabajo de control 2', 3),
  e('tc3-2024', '2024', 'tc', 'Trabajo de control 3', 3),
  e('tc1-2025', '2025', 'tc', 'Trabajo de control 1', 3),
  e('tc2-2025', '2025', 'tc', 'Trabajo de control 2', 3),
  e('tc1-2025-26', '2025-26', 'tc', 'Trabajo de control 1', 3),
  e('tc2-2025-26', '2025-26', 'tc', 'Trabajo de control 2', 3),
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

/** El nombre de la tarjeta: la Ordinaria es la prueba final, el Extraordinario la reevaluación y el Mundial la última oportunidad. */
const TITULOS = { ordinaria: 'Prueba Final', extra: 'Reevaluación', mundial: 'Última oportunidad' };
export const tituloTarjeta = (x) => TITULOS[x.tipo] ?? x.titulo;

/** Los tipos principales que le faltan a un curso; un curso con solo trabajos de control no echa nada de menos. */
const PRINCIPALES = ['ordinaria', 'extra', 'mundial'];
export function faltantes(grupo) {
  const hay = new Set(grupo.examenes.map((x) => x.tipo));
  return PRINCIPALES.some((t) => hay.has(t)) ? PRINCIPALES.filter((t) => !hay.has(t)) : [];
}

/** El estado de una pregunta según su nota: 1 al ver la solución, 0,5 al pedir pistas. */
export const estadoPregunta = (nota) => (nota >= 1 ? 'resuelta' : nota > 0 ? 'pistas' : 'nueva');
