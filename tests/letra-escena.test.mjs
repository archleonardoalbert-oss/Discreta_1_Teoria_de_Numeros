// Las etiquetas de una escena crecen en el teléfono hasta leerse, pero nunca hasta pisarse ni salirse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crecerLetra, sinLasQueVuelan } from '../combinatoria/motor/letra-escena.js';

const medir = (q) => [q.t.length * q.tam * 0.6, q.tam];
const T = (t, x, y, mas = {}) => ({ tipo: 'texto', t, x, y, tam: 20, ...mas });
const ops = { W: 1000, H: 500, escala: 0.4, medir, minimo: 12 };

test('una etiqueta suelta crece hasta el mínimo legible', () => {
  const f = crecerLetra([[T('hola', 500, 250)]], ops);
  assert.equal(f(T('hola', 500, 250)) * 20 * 0.4, 12);
});
test('lo que ya se lee no cambia', () => assert.equal(crecerLetra([[T('hola', 500, 250)]], { ...ops, escala: 1 })(T('hola', 500, 250)), 1));
test('dos vecinas se frenan antes de tocarse, y las dos quedan iguales', () => {
  const a = T('aaaa', 470, 100), b = T('bbbb', 530, 100), f = crecerLetra([[a, b]], ops);
  assert.ok(f(a) > 1 && f(a) < 1.25); assert.equal(f(a), f(b)); assert.ok(48 * f(a) <= 60);
});
test('no se sale del lienzo ni de la caja que la contiene', () => {
  const borde = T('aaaaaaaaaa', 70, 100), f = crecerLetra([[borde]], ops); assert.ok(60 * f(borde) <= 70);
  const dentro = T('abcd', 500, 100, { tam: 21 }), caja = { tipo: 'caja', x: 465, y: 80, w: 70, h: 40 }, g = crecerLetra([[caja, dentro]], ops); assert.ok(21 * 0.6 * 4 * g(dentro) <= 70); assert.ok(g(dentro) > 1);
});
test('no pisa un orbe que tiene al lado', () => { const t = T('abcd', 500, 100), o = { tipo: 'orbe', x: 550, y: 100, r: 17 }, f = crecerLetra([[t, o]], ops); assert.ok(500 + 24 * f(t) <= 533); });
test('lo que se ve en un solo cuadro también cuenta, y los números que cambian comparten tamaño', () => {
  const f = crecerLetra([[T('n = 3', 200, 100)], [T('n = 12', 200, 100), T('vecina', 280, 100)]], ops); assert.equal(f(T('n = 7', 0, 0)), f(T('n = 12', 0, 0))); assert.ok(f(T('n = 7', 0, 0)) < 1.3);
});
test('lo que ya se tocaba en el original no obliga a encoger a nadie', () => { const a = T('aaaa', 500, 100), b = T('bbbb', 505, 100, { alfa: 0.4 }), f = crecerLetra([[a, b]], ops); assert.equal(f(a), 1.5); });
test('dos líneas que ya se rozaban no crecen: se rozarían más', () => { const a = T('aaaa', 500, 100), b = T('bbbb', 500, 118), f = crecerLetra([[a, b]], ops); assert.equal(f(a), 1); });
test('una etiqueta que pasa volando no frena a las quietas', () => {
  const a = T('aaaa', 500, 100), v = (x) => T('bb', x, 108), C = [[a, v(300)], [a, v(480)], [a, v(700)], [a, v(700)]], L = sinLasQueVuelan(C);
  assert.deepEqual(L.map((c) => c.length), [1, 1, 2, 2]); assert.equal(crecerLetra(L, ops)(a), 1.5);
});
test('si no caben las dos, crece antes la pequeña', () => { const g = T('aaaa', 450, 100, { tam: 26 }), p = T('bbbb', 505, 100, { tam: 11 }), f = crecerLetra([[g, p]], ops); assert.ok(f(p) > 1.5, String(f(p))); assert.ok(f(g) < 1.1); });
