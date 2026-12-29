import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
const D = 'vendor/fuentes/', css = readFileSync(`${D}fuentes.css`, 'utf8'), usadas = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
test('las letras pesan poco: con datos móviles se cargan antes de empezar a leer', () => {
  for (const f of usadas) { assert.ok(existsSync(D + f), `falta ${f}`); assert.match(f, /\.woff2$/); assert.ok(statSync(D + f).size < 100e3, `${f} pesa ${Math.round(statSync(D + f).size / 1024)} KB`); }
  assert.deepEqual(readdirSync(D).filter((f) => /\.(ttf|otf|woff2)$/.test(f) && !usadas.includes(f)), [], 'hay letras que nadie usa');
});
test('nadie pide «Noto Serif» sin pasar antes por «Lectura», la copia que viaja con el curso', () => {
  for (const f of ['css/portada.css', 'css/biblioteca.css', 'combinatoria/css/ars.css', 'combinatoria/css/movil.css']) assert.doesNotMatch(readFileSync(f, 'utf8'), /[ :]'Noto Serif'/, f);
});
