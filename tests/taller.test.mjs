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

// ---------------------------------------------------------------- el catálogo de retos
import { RETOS } from '../combinatoria/contenido/taller/retos.js';

// Un cálculo directo de lo esperado, escrito aparte para no fiarse del propio reto.
const B = (s) => parseInt(s, 2);
const DIRECTO = {
  'termina-a': (w) => w.at(-1) === 'a',
  'mismo-extremo': (w) => w !== '' && w[0] === w[w.length - 1],
  'contiene-aba': (w) => /aba/.test(w),
  'par-unos': (w) => (w.split('1').length - 1) % 2 === 0,
  'largo-3': (w) => w.length % 3 === 0,
  'bin-par': (w) => B(w) % 2 === 0,
  'unario-par': (w) => w.length % 2 === 0,
  complemento: (w) => w.replace(/[01]/g, (c) => 1 - c),
  'a-por-b': (w) => w.split('a').join('b'),
  'sumar1-unario': (w) => '1'.repeat(w.length + 1),
  'restar1-unario': (w) => '1'.repeat(Math.max(0, w.length - 1)),
  'sumar-unario': (w) => '1'.repeat(w.length - 1),
  paridad: (w) => ((w.split('1').length - 1) % 2 ? '1' : '0'),
  'por2-bin': (w) => (B(w) * 2).toString(2),
  'bin-div3': (w) => B(w) % 3 === 0,
  'dec-div3': (w) => Number(w) % 3 === 0,
  'ceros-unos': (w) => { let i = 0; while (w[i] === '0') i++; return w.slice(i) === '1'.repeat(i) ; },
  parentesis: (w) => { let s = w; while (s.includes('()')) s = s.replace('()', ''); return s === ''; },
  'unario-mayor-igual': (w) => { const [a, b] = w.split('#'); return a.length >= b.length; },
  'sumar1-bin': (w) => (B(w) + 1).toString(2),
  'restar1-bin': (w) => (B(w) - 1).toString(2),
  'sumar1-dec': (w) => String(Number(w) + 1),
  'duplicar-unario': (w) => '1'.repeat(2 * w.length),
  'contar-a': (w) => '1'.repeat(w.split('a').length - 1),
  'restar-unario': (w) => { const [a, b] = w.split('-'); return '1'.repeat(a.length - b.length); },
  palindromo: (w) => w === w.split('').reverse().join(''),
  anbncn: (w) => { const k = w.length / 3; return /^a*b*c*$/.test(w) && w.split('a').length - 1 === k && w.split('b').length - 1 === k; },
  'bin-menor': (w) => { const [x, y] = w.split('<'); return B(x) < B(y); },
  'sumar-bin': (w) => { const [x, y] = w.split('+'); return (B(x) + B(y)).toString(2); },
  copiar: (w) => w + '#' + w,
  invertir: (w) => w.split('').reverse().join(''),
  'mult-unario': (w) => { const [x, y] = w.split('*'); return '1'.repeat(x.length * y.length); },
  'bin-a-unario': (w) => '1'.repeat(B(w)),
};

test('catálogo: ids únicos, campos completos y niveles en orden', () => {
  assert.equal(new Set(RETOS.map((r) => r.id)).size, RETOS.length);
  for (const r of RETOS) {
    for (const k of ['titulo', 'enunciado', 'alfabeto', 'idea', 'referencia']) assert.ok(r[k], `${r.id}: falta ${k}`);
    assert.ok(r.pistas.length >= 2, `${r.id}: pistas`);
    assert.ok(['reconocer', 'calcular'].includes(r.tipo));
    assert.ok(r.nivel >= 1 && r.nivel <= 5);
  }
  assert.deepEqual(RETOS.map((r) => r.nivel), [...RETOS.map((r) => r.nivel)].sort((a, b) => a - b));
});

for (const r of RETOS) {
  test(`reto ${r.id} (nivel ${r.nivel}): lo esperado es correcto y la máquina de referencia pasa`, () => {
    const casos = r.casos();
    assert.ok(casos.length >= 20 && casos.length <= 2500, `${casos.length} casos`);
    if (DIRECTO[r.id]) for (const w of casos) assert.equal(r.esperado(w), DIRECTO[r.id](w), `esperado(${w})`);
    for (const [w, s] of r.ejemplos) assert.equal(r.esperado(w), s, `ejemplo ${w}`);
    const { maquina, errores } = leerTexto(r.referencia);
    assert.deepEqual(errores, []);
    assert.deepEqual(validar(maquina), []);
    const t0 = Date.now(), res = comprobar(r, maquina);
    assert.equal(res.fallo, null, res.fallo && `${res.fallo.entrada}: esperaba ${res.fallo.esperado}, dio ${res.fallo.obtenido} (${res.fallo.motivo})`);
    assert.ok(Date.now() - t0 < 3000, 'comprobar tarda más de 3 s');
  });
}

test('nivel 5: máquinas de referencia grandes (al menos 200 reglas) y 43 retos en total', () => {
  for (const r of RETOS.filter((x) => x.nivel === 5)) assert.ok(leerTexto(r.referencia).maquina.reglas.length >= 200, r.id);
  assert.equal(RETOS.length, 43);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => RETOS.filter((r) => r.nivel === n).length), [14, 11, 8, 6, 4]);
});
