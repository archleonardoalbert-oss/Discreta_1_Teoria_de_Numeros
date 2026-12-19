// Los retos de las paradas: las reglas que los hacen útiles (varios casos, distractores con su error, V/F en bloque…).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarReto, validarRetos, rngSemilla } from '../combinatoria/motor/validar-retos.js';
import { LIBROS } from '../combinatoria/contenido/catalogo.js';

const casos = { id: 'c', tipo: 'casos', enunciado: 'x', caso: (r) => { const a = 1 + Math.floor(r() * 50); return { dato: `${a}`, respuesta: a * 2, p: a }; }, fuerzaBruta: (a) => a + a };
const elegir = { id: 'e', tipo: 'elegir', enunciado: 'x', opciones: ['a', 'b', 'c', 'd'], correcta: 2, porQueNo: ['err a', 'err b', null, 'err d'], explicacion: 'por esto' };
const vf = { id: 'v', tipo: 'vf', enunciado: 'x', afirmaciones: [{ texto: '1', verdad: true, porque: 'p' }, { texto: '2', verdad: false, porque: 'p' }, { texto: '3', verdad: true, porque: 'p' }, { texto: '4', verdad: false, porque: 'p' }] };
const error = { id: 'r', tipo: 'error', enunciado: 'x', pasos: ['a', 'b', 'c'], falla: 1, explicacion: 'p' };
const demostrar = { id: 'd', tipo: 'demostrar', enunciado: 'x', solucion: [{ texto: 'a', porque: 'b' }, { texto: 'c', porque: 'd' }] };

test('validarRetos: una parada bien hecha pasa', () => {
  assert.deepEqual(validarRetos([casos, elegir, vf, error, demostrar]), []);
});

test('validarReto: fuera los de manipular la escena y los de calcular un número suelto', () => {
  assert.ok(validarReto({ id: 'm', tipo: 'manipular', enunciado: 'x' }).length);
  assert.ok(validarReto({ id: 'k', tipo: 'calcular', enunciado: 'x', respuesta: 3 }).length);
});

test('validarReto: casos — la fuerza bruta delata una fórmula mal escrita, y un generador que repite', () => {
  assert.ok(validarReto({ ...casos, fuerzaBruta: (a) => a * 3 }).length);
  assert.ok(validarReto({ ...casos, caso: () => ({ dato: 'siempre', respuesta: 1 }) }).length);
  assert.ok(validarReto({ ...casos, caso: (r) => ({ dato: String(r()), respuesta: 0.5 }) }).length, 'respuestas enteras');
});

test('validarReto: elegir — 4 opciones y cada distractor explica su error', () => {
  assert.ok(validarReto({ ...elegir, opciones: ['a', 'b', 'c'], porQueNo: ['x', 'y', null] }).length);
  assert.ok(validarReto({ ...elegir, porQueNo: ['err a', null, null, 'err d'] }).length);
  assert.deepEqual(validarReto({ ...elegir, correcta: undefined, correctas: [0, 2], porQueNo: [null, 'b', null, 'd'] }), []);
});

test('validarReto: vf necesita verdaderas y falsas; error, un paso que falle', () => {
  assert.ok(validarReto({ ...vf, afirmaciones: vf.afirmaciones.map((a) => ({ ...a, verdad: true })) }).length);
  assert.ok(validarReto({ ...error, falla: 7 }).length);
});

test('validarRetos: al menos 4 retos, 3 tipos y uno de casos o vf', () => {
  assert.ok(validarRetos([demostrar, { ...demostrar, id: 'd2' }, elegir, error]).length, 'sin casos ni vf');
  assert.ok(validarRetos([casos, elegir, vf]).length, 'solo 3 retos');
  assert.ok(validarRetos([casos, { ...casos, id: 'c2' }, vf, { ...vf, id: 'v2' }]).length, 'solo 2 tipos');
});

test('rngSemilla: reproducible y en [0, 1)', () => {
  const a = rngSemilla(3), b = rngSemilla(3), xs = Array.from({ length: 200 }, a);
  assert.deepEqual(xs.slice(0, 5), Array.from({ length: 5 }, b));
  assert.ok(xs.every((x) => x >= 0 && x < 1));
});

for (const libro of LIBROS.filter((l) => l.paradas.length)) {
  test(`retos del Libro ${libro.romano}: cumplen las reglas`, async () => {
    for (const p of libro.paradas) {
      const c = (await p.carga()).default;
      assert.deepEqual(validarRetos(c.retos), [], `${p.id}`);
    }
  });
}
