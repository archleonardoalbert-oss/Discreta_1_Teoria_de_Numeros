// El curso con el dedo: las palabras, el giro y los puntos donde se prueba suerte alrededor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { palabrasDeDedo, fraccion, alrededor } from '../combinatoria/motor/dedo.js';

test('las instrucciones hablan de tocar, no de hacer clic', () => {
  assert.equal(palabrasDeDedo('Haz clic en el 7, o haz clic en una arista.'), 'Toca el 7, o toca una arista.');
  assert.equal(palabrasDeDedo('haz clic en alguien y haz clic entre dos fichas'), 'toca a alguien y toca entre dos fichas');
  assert.equal(palabrasDeDedo('Un clic en la carta; doble clic en vacío'), 'Un toque en la carta; doble toque en vacío');
});
test('ninguna instrucción de «Tócalo» deja un «clic» tras el cambio', () => {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../combinatoria/contenido');
  for (const f of fs.readdirSync(raiz, { recursive: true }).filter((x) => x.endsWith('.pelicula.js'))) {
    const textos = fs.readFileSync(path.join(raiz, f), 'utf8').match(/(['"`])(?:(?!\1)[^\\\n]|\\.)*\bclic\b(?:(?!\1)[^\\\n]|\\.)*\1/g) ?? [];
    for (const t of textos) assert.doesNotMatch(palabrasDeDedo(t.slice(1, -1)), /\bclic\b/i, f);
  }
});
test('girada un cuarto de vuelta, la esquina de arriba a la derecha de la pantalla es el origen del lienzo', () => {
  assert.deepEqual(fraccion(1, 0, true), [0, 0]); assert.deepEqual(fraccion(0, 1, true), [1, 1]); assert.deepEqual(fraccion(1, 1, true), [1, 0]);
  assert.deepEqual(fraccion(0.2, 0.7, false), [0.2, 0.7]);
});
test('alrededor: primero el punto exacto, después cada vez más lejos, siempre dentro del lienzo', () => {
  const P = alrededor(500, 300, 50, 1000, 620); assert.deepEqual(P[0], [500, 300]); assert.equal(P.length, 25);
  const d = P.map(([x, y]) => Math.hypot(x - 500, y - 300).toFixed(3) * 1); assert.deepEqual(d, [...d].sort((a, b) => a - b)); assert.equal(d.at(-1), 50);
  assert.ok(alrededor(2, 2, 50, 1000, 620).every(([x, y]) => x >= 0 && y >= 0));
});
