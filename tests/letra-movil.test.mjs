// La letra de las películas en pantallas pequeñas: crece hasta un mínimo legible, pero con tope para no romper la escena.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { letra, letraMinima, rotulo, rotuloColores, cuenta, binomio, globo, COL } from '../combinatoria/motor/pinceles.js';

const papel = () => { const F = []; return { F, set font(v) { F.push(+/([\d.]+)px/.exec(v)[1]); this._f = v; }, get font() { return this._f; }, measureText: (t) => ({ width: 8 * t.length }), fillText() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, quadraticCurveTo() {}, roundRect() {} }; };
const con = (min, fn) => { letraMinima(min); try { const c = papel(); fn(c); return Math.max(...c.F); } finally { letraMinima(0); } };

test('sin mínimo, cada rótulo sale con el tamaño que pidió', () => {
  assert.equal(letra(11), 11);
  assert.equal(con(0, (c) => rotulo(c, 'a', 0, 0, COL.oro, 13)), 13);
});
test('con mínimo, lo pequeño crece hasta él, con un aumento máximo, y lo grande no cambia', () => {
  letraMinima(20);
  assert.equal(letra(16), 20); assert.equal(letra(10), 17); assert.equal(letra(28), 28);
  letraMinima(0);
});
test('ningún pincel agranda dos veces', () => {
  assert.equal(con(30, (c) => rotulo(c, 'a', 0, 0, COL.oro, 10)), 17);
  assert.equal(con(30, (c) => rotuloColores(c, [['a', COL.oro]], 0, 0, 10)), 17);
  assert.equal(con(60, (c) => binomio(c, 5, 2, 0, 0, 22)), 22 * 1.7);
  assert.equal(con(60, (c) => globo(c, 'a', 0, 0)), 14 * 1.7);
});
test('una clase de rótulo con tope no pasa de él, y nunca queda por debajo de lo que pidió', () => {
  letraMinima(24, { '13c400': 15, '20l600': 12 });
  assert.equal(letra(13, 'c400'), 15); assert.equal(letra(13, 'l400'), 13 * 1.7); assert.equal(letra(20, 'l600'), 20);
  assert.equal(letra(13.4, 'c400'), 15, 'un tamaño animado usa el tope de su entero'); assert.equal(letra(12, 'c400'), 15, 'y si no hay, el del vecino');
  letraMinima(0);
});
test('el nombre de una cuenta crece sin salirse del disco', () => {
  const t = con(60, (c) => cuenta(c, 0, 0, 20, COL.oro, 1, '12'));
  assert.ok(t > 18.4 && 2 * 0.6 * t < 2 * 20 * 0.95, String(t));
});
