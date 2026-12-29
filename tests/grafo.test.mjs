// El grafo del taller en un teléfono de pie: se coloca de arriba abajo y las etiquetas no pisan sus flechas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { colocar, geometria, ladoLibre } from '../combinatoria/motor/taller/grafo.js';

const M = { inicial: 'q0', finales: ['q2'], reglas: [
  { q: 'q0', lee: 'a', a: 'q0', escribe: 'a', mueve: 1 }, { q: 'q0', lee: 'b', a: 'q1', escribe: 'b', mueve: 1 },
  { q: 'q1', lee: 'a', a: 'q2', escribe: 'a', mueve: 0 }] };

test('en horizontal las capas avanzan hacia la derecha, como siempre', () => {
  const p = colocar(M);
  assert.ok(p.q0[0] < p.q1[0] && p.q1[0] < p.q2[0]); assert.equal(p.q0[1], p.q2[1]);
});

test('de pie las capas bajan y la columna no se mueve', () => {
  const p = colocar(M, {}, { dePie: true });
  assert.ok(p.q0[1] < p.q1[1] && p.q1[1] < p.q2[1]); assert.equal(p.q0[0], p.q2[0]);
});

test('de pie, lo que ya tenía sitio no se mueve', () => {
  assert.deepEqual(colocar(M, { q1: [7, 9] }, { dePie: true }).q1, [7, 9]);
});

test('la etiqueta de una flecha vertical se escribe a un lado, no encima', () => {
  const f = { de: 'a', a: 'b', reglas: [{}] }, baja = geometria(f, { a: [0, 0], b: [0, 200] }, false, { movil: true });
  assert.equal(baja.ancla, 'end'); assert.ok(baja.lx < -8);
  const sube = geometria(f, { a: [0, 200], b: [0, 0] }, true, { movil: true });
  assert.equal(sube.ancla, 'start'); assert.ok(sube.lx > 30);
  assert.equal(geometria(f, { a: [0, 0], b: [200, 0] }, false, { movil: true }).ancla, 'middle');
});

test('el lazo busca el lado por el que no entra ni sale ninguna flecha', () => {
  const pos = { a: [0, 0], b: [0, 200], c: [200, 0] };
  const fl = [{ de: 'a', a: 'b' }, { de: 'a', a: 'a' }];
  assert.equal(ladoLibre('a', pos, fl, ['derecha', 'izquierda', 'arriba', 'abajo']), 'derecha');
  assert.equal(ladoLibre('a', pos, [...fl, { de: 'c', a: 'a' }], ['derecha', 'izquierda', 'arriba', 'abajo']), 'izquierda');
});
