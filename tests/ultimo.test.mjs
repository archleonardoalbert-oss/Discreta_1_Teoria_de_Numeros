// El «último sitio» que visitaste y las paradas que terminaste: lo que usa la portada para continuar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearUltimo } from '../combinatoria/motor/ultimo.js';

const almacenFalso = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; } }; };

test('último sitio: se guarda y se lee, con la fecha', () => {
  const a = almacenFalso(), u = crearUltimo(a);
  assert.equal(u.leer(), null);
  u.registrar({ url: 'concepto.html?c=4-3-operar#demuestra', titulo: 'Operar en el reloj', detalle: 'Libro IV · Demuéstralo' });
  const r = crearUltimo(a).leer();
  assert.equal(r.url, 'concepto.html?c=4-3-operar#demuestra');
  assert.equal(r.titulo, 'Operar en el reloj');
  assert.equal(r.detalle, 'Libro IV · Demuéstralo');
  assert.ok(r.t > 0);
});

test('último sitio: solo direcciones relativas a combinatoria/ (nada de otras webs)', () => {
  const u = crearUltimo(almacenFalso());
  for (const url of ['https://otra.web/x', '//otra.web', 'javascript:alert(1)', '../index.html', '/combinatoria/x.html']) {
    u.registrar({ url, titulo: 'x' });
    assert.equal(u.leer(), null, url);
  }
});

test('paradas terminadas: sin repetir, y sobreviven a una recarga', () => {
  const a = almacenFalso(), u = crearUltimo(a);
  u.terminar('1-1-buen-orden'); u.terminar('1-2-induccion'); u.terminar('1-1-buen-orden');
  assert.deepEqual([...crearUltimo(a).terminadas()].sort(), ['1-1-buen-orden', '1-2-induccion']);
});

test('un almacén que falla o con basura no rompe nada', () => {
  const roto = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } };
  const u = crearUltimo(roto);
  u.registrar({ url: 'concepto.html?c=x', titulo: 'x' }); u.terminar('x');
  assert.equal(u.leer(), null);
  assert.equal(u.terminadas().size, 0);
  const a = almacenFalso(); a.setItem('ars-ultimo-sitio', '{no es json'); a.setItem('ars-paradas-terminadas', '42');
  assert.equal(crearUltimo(a).leer(), null);
  assert.equal(crearUltimo(a).terminadas().size, 0);
});
