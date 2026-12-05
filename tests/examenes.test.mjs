// La fila Exámenes: el índice, su orden y el filtro; y la validez de cada examen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agrupar, TIPOS } from '../combinatoria/contenido/examenes/indice.js';

const prueba = [
  { id: 'a', curso: '2024', tipo: 'tc' }, { id: 'b', curso: '2025', tipo: 'mundial' },
  { id: 'c', curso: '2024', tipo: 'extra' }, { id: 'd', curso: '2025', tipo: 'ordinaria' },
  { id: 'e', curso: '2025', tipo: 'tc' }, { id: 'f', curso: '2025', tipo: 'extra' }, { id: 'g', curso: '2024', tipo: 'mundial' },
];

test('agrupar: cursos del más reciente al más antiguo y tipos en orden fijo', () => {
  assert.deepEqual(TIPOS.map((t) => t.id), ['ordinaria', 'extra', 'mundial', 'tc']);
  const g = agrupar(prueba, 'todos');
  assert.deepEqual(g.map((x) => x.curso), ['2025', '2024']);
  assert.deepEqual(g[0].examenes.map((e) => e.tipo), ['ordinaria', 'extra', 'mundial', 'tc']);
  assert.deepEqual(g[1].examenes.map((e) => e.tipo), ['extra', 'mundial', 'tc']);
});

test('agrupar: el filtro deja un solo tipo y quita los cursos vacíos', () => {
  const g = agrupar(prueba, 'ordinaria');
  assert.deepEqual(g.map((x) => x.curso), ['2025']);
  assert.deepEqual(g[0].examenes.map((e) => e.id), ['d']);
});

test('agrupar: un filtro desconocido se trata como «todos»', () => {
  assert.deepEqual(agrupar(prueba, 'xyz'), agrupar(prueba, 'todos'));
});

// ---------------------------------------------------------------- validar un examen
import { validarExamen } from '../combinatoria/motor/validar-examen.js';
import prueba1 from './fixtures/examen-prueba.js';

const copia = (ex) => ({ ...ex, preguntas: ex.preguntas.map((p) => ({ ...p })) });

test('validarExamen: el examen de prueba es válido', () => {
  assert.deepEqual(validarExamen(prueba1), []);
});

test('validarExamen: hacen falta al menos 2 pistas', () => {
  const ex = copia(prueba1); ex.preguntas[1].pistas = ['una'];
  assert.ok(validarExamen(ex).includes('p2: hacen falta al menos 2 pistas'));
});

test('validarExamen: la animación tiene tantos pasos como la solución', () => {
  const ex = copia(prueba1); ex.preguntas[0].solucion = [{ texto: 'un solo paso' }];
  assert.ok(validarExamen(ex).includes('p1: la animación tiene 2 pasos y la solución 1'));
});

test('validarExamen: ningún texto lleva caracteres de control', () => {
  const ex = copia(prueba1); ex.preguntas[2].enunciado = 'roto: \frac{1}{2}';
  assert.ok(validarExamen(ex).includes('p3: carácter de control'));
});

// ---------------------------------------------------------------- cada examen real del índice
import { EXAMENES } from '../combinatoria/contenido/examenes/indice.js';
import { buscarParada } from '../combinatoria/contenido/catalogo.js';
import { recorrerEscena } from './escenas-comun.mjs';

for (const meta of EXAMENES) {
  test(`examen ${meta.id}: válido, con sus conceptos y escenas`, async () => {
    const ex = (await meta.carga()).default;
    assert.deepEqual(validarExamen(ex), []);
    assert.equal(ex.preguntas.length, meta.preguntas, 'número de preguntas del índice');
    for (const p of ex.preguntas) {
      for (const c of p.conceptos) assert.ok(buscarParada(c), `${p.id}: la parada ${c} no existe`);
      if (p.visualizar) recorrerEscena(`${meta.id} ${p.id} (visualizar)`, p.visualizar);
      if (p.animacion) recorrerEscena(`${meta.id} ${p.id} (animación)`, p.animacion);
    }
  });
}

// ---------------------------------------------------------------- Ordinaria 2025: las cuentas, por fuerza bruta
import { stirlingIE, embaldosados, sumaEmbaldosados } from '../combinatoria/contenido/examenes/final-2025.js';

const esPrimo = (n) => { if (n < 2) return false; for (let d = 2n; d * d <= n; d++) if (n % d === 0n) return false; return true; };

test('Ordinaria 2025 · p1: 834 es múltiplo par de 15 más múltiplo par de 21 de 4 formas', () => {
  let c = 0;
  for (let a = 30; a < 834; a += 30) if ((834 - a) % 42 === 0) c++;
  assert.equal(c, 4);
});

test('Ordinaria 2025 · p2: las factorizaciones crecientes de un libre de cuadrados con m primos son S(m, k)', () => {
  const primos = [2, 3, 5, 7, 11, 13];
  for (let m = 1; m <= 6; m++) {
    const n = primos.slice(0, m).reduce((a, b) => a * b, 1);
    const cuenta = (resto, minimo, k) => (k === 0 ? (resto === 1 ? 1 : 0) : [...Array(resto + 1).keys()].filter((d) => d > minimo && resto % d === 0).reduce((s, d) => s + cuenta(resto / d, d, k - 1), 0));
    for (let k = 1; k <= m; k++) assert.equal(cuenta(n, 1, k), stirlingIE(m, k), `m = ${m}, k = ${k}`);
  }
});

test('Ordinaria 2025 · p3: entre los n pares ≤ 60 solo n = 2 da primos para todo k', () => {
  const buenos = [];
  for (let n = 2n; n <= 60n; n += 2n) { let ok = true; for (let k = 2n; k <= n && ok; k++) ok = esPrimo(2n ** k * n - 1n); if (ok) buenos.push(Number(n)); }
  assert.deepEqual(buenos, [2]);
});

test('Ordinaria 2025 · p4: 201 personas en 5 · 5 · 2 casillas obligan a 5 en una', () => {
  assert.equal(Math.ceil(201 / (5 * 5 * 2)), 5);
});

test('Ordinaria 2025 · p5: embaldosados de 2 × n, por fuerza bruta, la suma y la forma cerrada', () => {
  // fuerza bruta: rellenar la casilla libre más a la izquierda (arriba primero)
  const contar = (n) => {
    const libre = Array.from({ length: 2 }, () => Array(n).fill(true));
    const rec = () => {
      let c = -1, f = -1;
      for (let j = 0; j < n && c < 0; j++) for (let i = 0; i < 2; i++) if (libre[i][j]) { c = j; f = i; break; }
      if (c < 0) return 1;
      let t = 0;
      const poner = (celdas) => { if (celdas.every(([i, j]) => j < n && libre[i]?.[j])) { celdas.forEach(([i, j]) => { libre[i][j] = false; }); t += rec(); celdas.forEach(([i, j]) => { libre[i][j] = true; }); } };
      poner([[f, c], [f + 1, c]]); poner([[f, c], [f, c + 1]]); if (f === 0) poner([[0, c], [1, c], [0, c + 1], [1, c + 1]]);
      return t;
    };
    return rec();
  };
  for (let n = 1; n <= 12; n++) {
    assert.equal(contar(n), embaldosados(n), `n = ${n}`);
    assert.equal(sumaEmbaldosados(n), BigInt(embaldosados(n)), `suma, n = ${n}`);
    assert.equal(embaldosados(n), (2 ** (n + 1) + (-1) ** n) / 3, `forma cerrada, n = ${n}`);
  }
  assert.equal(sumaEmbaldosados(1000), (2n ** 1001n + 1n) / 3n);
});

