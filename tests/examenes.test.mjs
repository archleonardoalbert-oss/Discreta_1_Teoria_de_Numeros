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

// ---------------------------------------------------------------- validar un examen
import { validarExamen } from '../combinatoria/motor/validar-examen.js';
import prueba1 from './fixtures/examen-prueba.js';

const copia = (ex) => ({ ...ex, preguntas: ex.preguntas.map((p) => ({ ...p })) });

test('validarExamen: el examen de prueba es válido', () => {
  assert.deepEqual(validarExamen(prueba1), []);
});

test('validarExamen: hacen falta al menos 2 pistas', () => {
  const ex = copia(prueba1); ex.preguntas[1].pistas = ['una'];
  assert.ok(validarExamen(ex).includes('p2: hacen falta al menos 2 pistas'));
});

test('validarExamen: la animación tiene tantos pasos como la solución', () => {
  const ex = copia(prueba1); ex.preguntas[0].solucion = [{ texto: 'un solo paso' }];
  assert.ok(validarExamen(ex).includes('p1: la animación tiene 2 pasos y la solución 1'));
});

test('validarExamen: ningún texto lleva caracteres de control', () => {
  const ex = copia(prueba1); ex.preguntas[2].enunciado = 'roto: \frac{1}{2}';
  assert.ok(validarExamen(ex).includes('p3: carácter de control'));
});
