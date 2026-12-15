// El taller de máquinas de Turing: núcleo (texto, ejecución, comprobador) y catálogo de retos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLANCO, leerTexto, escribirTexto, validar, correr, reconstruir, comprobar } from '../combinatoria/nucleo/taller.js';

const SUMAR1 = `
# sumar 1 en binario
inicial: q0
finales: qf
q0, 0 -> q0, 0, D
q0, 1 -> q0, 1, D
q0, _ -> q1, _, I
q1, 1 -> q1, 0, I
q1, 0 -> qf, 1, P
q1, □ -> qf, 1, P
`;
const maquina = (t) => { const r = leerTexto(t); assert.deepEqual(r.errores, []); return r.maquina; };

test('leerTexto: inicial, finales y reglas; _ y □ son el blanco', () => {
  const M = maquina(SUMAR1);
  assert.equal(M.inicial, 'q0');
  assert.deepEqual(M.finales, ['qf']);
  assert.equal(M.reglas.length, 6);
  assert.deepEqual(M.reglas[2], { q: 'q0', lee: BLANCO, a: 'q1', escribe: BLANCO, mueve: -1 });
});

test('escribirTexto y leerTexto son inversas', () => {
  const M = maquina(SUMAR1);
  assert.deepEqual(maquina(escribirTexto(M)), M);
});

test('leerTexto señala la línea de cada error', () => {
  const { errores } = leerTexto('inicial: q0\nq0, a -> q1, b\nq0 a q1 b D\nq1, a -> q2, b, X');
  assert.deepEqual(errores.map((e) => e.linea), [2, 3, 4]);
  assert.ok(errores.every((e) => e.mensaje.length > 10));
});

test('validar: sin inicial y reglas en conflicto', () => {
  const M = maquina('q0, a -> q0, a, D\nq0, a -> q1, b, I');
  const v = validar(M);
  assert.ok(v.some((m) => m.includes('inicial')));
  assert.ok(v.some((m) => m.includes('q0') && m.includes('a')));
  assert.deepEqual(validar(maquina(SUMAR1)), []);
});

test('correr: sumar 1 en binario, también con la entrada vacía', () => {
  const M = maquina(SUMAR1);
  assert.deepEqual([correr(M, '1011').fin, correr(M, '1011').cinta], ['acepta', '1100']);
  assert.equal(correr(M, '111').cinta, '1000');
  assert.deepEqual([correr(M, '').fin, correr(M, '').cinta], ['acepta', '1']);
});

test('correr: una máquina que se traba dice dónde, y un bucle llega al límite', () => {
  const t = correr(maquina('inicial: q0\nq0, a -> q0, a, D'), 'aab');
  assert.equal(t.fin, 'rechaza');
  assert.deepEqual(t.traba, { q: 'q0', lee: 'b' });
  const b = correr(maquina('inicial: q0\nq0, _ -> q0, _, D'), '', { max: 5000 });
  assert.equal(b.fin, 'limite');
  assert.equal(b.pasos, 5000);
});

test('reconstruir: cada paso del historial deja la cinta de una ejecución hasta ese paso', () => {
  const M = maquina(SUMAR1), r = correr(M, '1011', { historial: true });
  for (let k = 0; k <= r.historial.length; k++) {
    const c = reconstruir('1011', r.historial, k);
    const parcial = correr(M, '1011', { max: k });
    const cinta = [...c.cinta.entries()].filter(([, s]) => s !== BLANCO).sort((a, b) => a[0] - b[0]);
    const texto = cinta.length ? Array.from({ length: cinta.at(-1)[0] - cinta[0][0] + 1 }, (_, i) => c.cinta.get(cinta[0][0] + i) ?? BLANCO).join('') : '';
    assert.equal(texto, parcial.cinta, `paso ${k}`);
  }
});

test('comprobar: la máquina buena pasa y la rota falla en la primera entrada mala', () => {
  const reto = { tipo: 'calcular', casos: () => ['0', '1', '10', '11', '111'], esperado: (w) => (parseInt(w, 2) + 1).toString(2) };
  const bien = comprobar(reto, maquina(SUMAR1));
  assert.deepEqual([bien.aprobadas, bien.total, bien.fallo], [5, 5, null]);
  const rota = maquina(SUMAR1.replace('q1, □ -> qf, 1, P', ''));
  const mal = comprobar(reto, rota);
  assert.equal(mal.fallo.entrada, '1');
  assert.equal(mal.fallo.esperado, '10');
  assert.match(mal.fallo.motivo, /q1/);
});
