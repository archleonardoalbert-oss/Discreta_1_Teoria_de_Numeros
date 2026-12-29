import test from 'node:test';
import assert from 'node:assert/strict';
import { admiteNegativos, cambiarSigno } from '../combinatoria/motor/campo-numero.js';
import { leerEntero } from '../combinatoria/motor/concepto.js';
test('«±» pone y quita el signo', () => { assert.equal(cambiarSigno('7'), '-7'); assert.equal(cambiarSigno('-7'), '7'); assert.equal(cambiarSigno('−7'), '7'); assert.equal(cambiarSigno(''), '-'); });
test('solo se ofrece donde alguna respuesta es negativa', () => { assert.equal(admiteNegativos((r) => ({ respuesta: r() < 0.3 ? -1 : 4 })), true); assert.equal(admiteNegativos((r) => ({ respuesta: Math.floor(r() * 9) })), false); });
test('el signo menos tipográfico también cuenta', () => { assert.equal(leerEntero('−7'), -7); assert.equal(leerEntero('-'), null); });
