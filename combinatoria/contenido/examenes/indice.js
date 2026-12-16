// Los exámenes de la asignatura: por curso (el más reciente primero) y, dentro, en un orden fijo de tipos.
export const TIPOS = [
  { id: 'ordinaria', nombre: 'Ordinaria', explica: 'la prueba final' },
  { id: 'extra', nombre: 'Extraordinario', explica: 'la reevaluación' },
  { id: 'mundial', nombre: 'Mundial', explica: 'la última oportunidad' },
  { id: 'tc', nombre: 'Trabajo de control', explica: 'durante el semestre' },
  { id: 'ejercicios', nombre: 'Hoja de ejercicios', explica: 'para practicar' },
];

/** Filtros que no son un tipo: los exámenes de Discreta II (de los que solo entran las preguntas de computabilidad). */
export const FILTROS_EXTRA = [{ id: 'md2', nombre: 'Discreta II' }];

const e = (id, curso, tipo, titulo, preguntas, extra = {}) => ({ id, curso, tipo, titulo, preguntas, ...extra, carga: () => import(`./${id}.js`) });

export const EXAMENES = [
  e('final-2026-27', '2026-27', 'ordinaria', 'Examen Final 2026-27', 6),
  e('extra-2026-27', '2026-27', 'extra', 'Extraordinario 2026-27', 6),
  e('final-2025', '2025', 'ordinaria', 'Prueba Final 2025', 6),
  e('final-2025-b', '2025', 'ordinaria', 'Prueba Final 2025 · modelo B', 5, { modelo: 'B' }),
  e('extra-2025', '2025', 'extra', 'Extraordinario 2025', 5),
  e('extra-2025-b', '2025', 'extra', 'Extraordinario 2025 · modelo B', 5, { modelo: 'B' }),
  e('mundial-2025', '2025', 'mundial', 'Mundial 2025', 5),
  e('extra-2024', '2024', 'extra', 'Extraordinario 2024', 6),
  e('final-2006-07', '2006-07', 'ordinaria', 'Examen Final 2006-07', 5),
  e('mundial-2024', '2024', 'mundial', 'Mundial 2024', 6),
  e('tc1-2024', '2024', 'tc', 'Trabajo de control 1', 4),
  e('tc2-2024', '2024', 'tc', 'Trabajo de control 2', 3),
  e('tc3-2024', '2024', 'tc', 'Trabajo de control 3', 3),
  e('tc1-2025', '2025', 'tc', 'Trabajo de control 1', 3),
  e('tc2-2025', '2025', 'tc', 'Trabajo de control 2', 3),
  e('tc1-2025-26', '2025-26', 'tc', 'Trabajo de control 1', 3),
  e('tc2-2025-26', '2025-26', 'tc', 'Trabajo de control 2', 3),
  e('ejercicios-extra', null, 'ejercicios', 'Ejercicios extra', 8),
  e('md2-final-2023-24-a', '2023-24', 'ordinaria', 'Examen Final 2023-24 · modelo A (Discreta II)', 2, { asignatura: 'II', modelo: 'A' }),
  e('md2-final-2023-24-b', '2023-24', 'ordinaria', 'Examen Final 2023-24 · modelo B (Discreta II)', 2, { asignatura: 'II', modelo: 'B' }),
  e('md2-extra-2023-24', '2023-24', 'extra', 'Extraordinario 2023-24 (Discreta II)', 2, { asignatura: 'II' }),
  e('md2-mundial-2023-24', '2023-24', 'mundial', 'Mundial 2023-24 (Discreta II)', 2, { asignatura: 'II' }),
  e('md2-intra2-2023-24', '2023-24', 'tc', '2.º Intrasemestral', 2, { asignatura: 'II' }),
  e('md2-final-a', null, 'ordinaria', 'Prueba Final · modelo A (Discreta II)', 2, { asignatura: 'II', modelo: 'A' }),
  e('md2-final-b', null, 'ordinaria', 'Prueba Final · modelo B (Discreta II)', 2, { asignatura: 'II', modelo: 'B' }),
];

export const nombreTipo = (id) => TIPOS.find((t) => t.id === id)?.nombre ?? id;

/** Los exámenes agrupados por curso, del más reciente al más antiguo; un filtro desconocido equivale a «todos». */
export function agrupar(examenes, filtro = 'todos') {
  const f = [...TIPOS, ...FILTROS_EXTRA].some((t) => t.id === filtro) ? filtro : 'todos';
  const pasa = (x) => f === 'todos' || (f === 'md2' ? x.asignatura === 'II' : x.tipo === f);
  const orden = (t) => TIPOS.findIndex((x) => x.id === t);
  // el curso más reciente primero; los que no tienen curso («sin fecha»), al final
  const cursos = [...new Set(examenes.map((x) => x.curso ?? null))].sort((a, b) => (a === null) - (b === null) || (b ?? '').localeCompare(a ?? ''));
  return cursos
    .map((curso) => ({ curso, examenes: examenes.filter((x) => (x.curso ?? null) === curso && pasa(x)).sort((a, b) => orden(a.tipo) - orden(b.tipo) || (a.asignatura === 'II') - (b.asignatura === 'II')) }))
    .filter((g) => g.examenes.length);
}

/** El nombre de la tarjeta: la Ordinaria es la prueba final, el Extraordinario la reevaluación y el Mundial la última oportunidad. */
const TITULOS = { ordinaria: 'Prueba Final', extra: 'Reevaluación', mundial: 'Última oportunidad' };
export const tituloTarjeta = (x) => (TITULOS[x.tipo] ? `${TITULOS[x.tipo]}${x.modelo ? ` · modelo ${x.modelo}` : ''}` : x.titulo);

/** Los tipos principales que le faltan a un curso; un curso con solo trabajos de control no echa nada de menos. */
const PRINCIPALES = ['ordinaria', 'extra', 'mundial'];
export function faltantes(grupo) {
  if (grupo.curso === null) return [];
  const hay = new Set(grupo.examenes.map((x) => x.tipo));
  return PRINCIPALES.some((t) => hay.has(t)) ? PRINCIPALES.filter((t) => !hay.has(t)) : [];
}

/** El estado de una pregunta según su nota: 1 al ver la solución, 0,5 al pedir pistas. */
export const estadoPregunta = (nota) => (nota >= 1 ? 'resuelta' : nota > 0 ? 'pistas' : 'nueva');
