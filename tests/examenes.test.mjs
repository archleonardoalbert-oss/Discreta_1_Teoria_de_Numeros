// La fila Exámenes: el índice, su orden y el filtro; y la validez de cada examen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agrupar, TIPOS } from '../combinatoria/contenido/examenes/indice.js';

const prueba = [
  { id: 'a', curso: '2024', tipo: 'tc' }, { id: 'b', curso: '2025', tipo: 'mundial' },
  { id: 'c', curso: '2024', tipo: 'extra' }, { id: 'd', curso: '2025', tipo: 'ordinaria' },
  { id: 'e', curso: '2025', tipo: 'tc' }, { id: 'f', curso: '2025', tipo: 'extra' }, { id: 'g', curso: '2024', tipo: 'mundial' },
];

test('agrupar: cursos del más reciente al más antiguo y tipos en orden fijo', () => {
  assert.deepEqual(TIPOS.map((t) => t.id), ['ordinaria', 'extra', 'mundial', 'tc']);
  const g = agrupar(prueba, 'todos');
  assert.deepEqual(g.map((x) => x.curso), ['2025', '2024']);
  assert.deepEqual(g[0].examenes.map((e) => e.tipo), ['ordinaria', 'extra', 'mundial', 'tc']);
  assert.deepEqual(g[1].examenes.map((e) => e.tipo), ['extra', 'mundial', 'tc']);
});

test('agrupar: el filtro deja un solo tipo y quita los cursos vacíos', () => {
  const g = agrupar(prueba, 'ordinaria');
  assert.deepEqual(g.map((x) => x.curso), ['2025']);
  assert.deepEqual(g[0].examenes.map((e) => e.id), ['d']);
});

test('agrupar: un filtro desconocido se trata como «todos»', () => {
  assert.deepEqual(agrupar(prueba, 'xyz'), agrupar(prueba, 'todos'));
});
