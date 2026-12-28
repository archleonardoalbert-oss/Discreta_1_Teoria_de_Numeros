// Combinatoria: las cuentas se comprueban por fuerza bruta, y cada escena se recorre entera sin navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { combinaciones, factorial, variaciones, subconjuntos, permutaciones, inversiones, anillo, torneo } from '../combinatoria/nucleo/cuentas.js';
import { recorrerEstados } from '../combinatoria/motor/escena.js';
import { cajaAprox } from '../combinatoria/motor/primitivas.js';
import { LIBROS } from '../combinatoria/contenido/catalogo.js';
import { mover, INICIAL } from '../combinatoria/contenido/7/7-9-invariantes.js';
import { particiones, stirling } from '../combinatoria/contenido/8/8-10-particiones.js';
import { usados, Sk } from '../combinatoria/contenido/9/9-4-caminos.js';
import { regiones } from '../combinatoria/contenido/9/9-1-fiesta.js';
import { aporte, aporteAlMenos } from '../combinatoria/contenido/9/9-3-exactamente.js';
import { triangulo as trianguloK, pares as paresK } from '../combinatoria/contenido/9/9-8-seis.js';

test('factorial, variaciones y combinaciones', () => {
  assert.equal(factorial(0), 1);
  assert.equal(factorial(10), 3628800);
  assert.equal(variaciones(10, 3), 720);
  assert.equal(combinaciones(10, 3), 120);
  for (let n = 0; n <= 9; n++) for (let k = 0; k <= n; k++) {
    assert.equal(subconjuntos(n, k).length, combinaciones(n, k));
    assert.equal(variaciones(n, k), combinaciones(n, k) * factorial(k));
  }
  assert.equal(permutaciones([1, 2, 3, 4]).length, 24);
});

test('los 21 pares de la conferencia y los anillos vacíos', () => {
  const total = [0, 1, 2, 3, 4, 5].reduce((s, i) => s + anillo(i).length, 0);
  assert.equal(total, 21);
  assert.equal(anillo(3).length, 0);
  let b = 0; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (x * x + y * y <= 13) b++;
  assert.equal([...Array(14).keys()].reduce((s, i) => s + anillo(i).length, 0), b);
});

test('el torneo siempre juega n − 1 partidos', () => {
  for (let n = 1; n <= 40; n++) assert.equal(torneo(n).reduce((s, r) => s + r.partidos.length, 0), n - 1);
});

test('8-puzzle: ninguna jugada cambia la paridad de las inversiones', () => {
  let t = INICIAL.slice();
  let semilla = 7;
  for (let k = 0; k < 2000; k++) {
    semilla = (semilla * 1103515245 + 12345) % 2147483648;
    const u = mover(t, semilla % 9);
    if (u) { assert.equal(inversiones(u).length % 2, inversiones(t).length % 2); t = u; }
  }
  assert.equal(inversiones([3, 1, 4, 2]).length, 3);
});

// ---------------------------------------------------------------- clase práctica 7, por fuerza bruta
const subconj = (n) => { const out = []; for (let m = 0; m < 1 << n; m++) out.push(m); return out; };

test('CP7: respuestas comprobadas contando', () => {
  // 1. sin consecutivos, n = 10, k = 4
  assert.equal(subconjuntos(10, 4).filter((s) => s.every((v, i) => i === 0 || v - s[i - 1] >= 2)).length, 35);
  // 2. cinco cifras, divisibles por 3, con algún 9
  let c2 = 0; for (let x = 10000; x <= 99999; x++) if (x % 3 === 0 && String(x).includes('9')) c2++;
  assert.equal(c2, 12504);
  // 3. los bucles, N = 5 y la fórmula
  for (const N of [1, 2, 3, 5, 8]) {
    let c = 0; for (let i = 1; i <= N; i++) for (let j = i; j <= N; j++) for (let k = 1; k <= N; k++) if (k !== i && k !== j) c++;
    assert.equal(c, (N * N * (N - 1)) / 2);
  }
  // 4. cadenas A1 ⊆ … ⊆ Ak con intersección vacía: k^n (n = 3, k = 3)
  let c4 = 0; const S3 = subconj(3);
  for (const a of S3) for (const b of S3) for (const c of S3) if ((a & ~b) === 0 && (b & ~c) === 0 && (a & b & c) === 0) c4++;
  assert.equal(c4, 27);
  // 5. pares no ordenados de no vacíos disjuntos, n = 3
  let c5 = 0; for (const a of S3) for (const b of S3) if (a && b && (a & b) === 0 && a < b) c5++;
  assert.equal(c5, 6);
  // 6. relaciones antisimétricas en un conjunto de 3
  let c6 = 0;
  for (let m = 0; m < 1 << 9; m++) {
    const r = (i, j) => (m >> (i * 3 + j)) & 1;
    let ok = true; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j && r(i, j) && r(j, i)) ok = false;
    if (ok) c6++;
  }
  assert.equal(c6, 216);
  // 7. collares de 5 perlas distintas: filas que coinciden al girar o dar la vuelta
  const vistos = new Set(); let c7 = 0;
  for (const p of permutaciones([0, 1, 2, 3, 4])) {
    if (vistos.has(p.join())) continue;
    c7++;
    for (let r = 0; r < 5; r++) { const g = [...p.slice(r), ...p.slice(0, r)]; vistos.add(g.join()); vistos.add([...g].reverse().join()); }
  }
  assert.equal(c7, 12);
  // 8. casi crecientes, n = 5
  assert.equal(permutaciones([1, 2, 3, 4, 5]).filter((p) => p.filter((v, i) => i < 4 && v > p[i + 1]).length === 1).length, 26);
});

test('Conferencia 7: los otros ejemplos', () => {
  assert.equal(subconjuntos(31, 5).filter((s) => s.every((v, i) => i === 0 || v - s[i - 1] >= 2)).length, 80730);
  let c2 = 0; for (const a of subconj(4)) for (const b of subconj(4)) if ((a & ~b) === 0) c2++;
  assert.equal(c2, 81);
  // caminos en una matriz de 4 × 5
  const caminos = (n, m) => (n === 1 || m === 1 ? 1 : caminos(n - 1, m) + caminos(n, m - 1));
  assert.equal(caminos(4, 5), 35);
  // dígitos 1, 3, 5, 7 sin repetir
  let cuenta = 0, suma = 0;
  for (let k = 1; k <= 4; k++) for (const s of subconjuntos(4, k)) for (const p of permutaciones(s)) { cuenta++; suma += +p.map((i) => '1357'[i]).join(''); }
  assert.equal(cuenta, 64);
  assert.equal(suma, 117856);
});

test('las respuestas de la práctica coinciden con las comprobadas', async () => {
  const cp = (await import('../combinatoria/contenido/7/practica.js')).default;
  const esperadas = { 'cp7-1': 35, 'cp7-2': 12504, 'cp7-3': 50, 'cp7-4': 27, 'cp7-5': 6, 'cp7-6': 216, 'cp7-7': 12, 'cp7-8': 26, 'conf7-1': 80730, 'conf7-2': 81, 'conf7-3': 35, 'conf7-5': 117856 };
  for (const ej of cp.ejercicios) if (ej.comprobar) assert.equal(ej.comprobar.respuesta, esperadas[ej.id], ej.id);
});

// ---------------------------------------------------------------- clase práctica 8 y 9, y los ejemplos de la Conferencia 9
test('CP8: respuestas comprobadas contando', () => {
  // 1. 2n + 1 caramelos, nadie con más que los otros dos juntos
  for (const n of [1, 2, 3, 4, 5]) {
    let c = 0; const T = 2 * n + 1;
    for (let a = 0; a <= T; a++) for (let b = 0; a + b <= T; b++) { const d = T - a - b; if (a <= b + d && b <= a + d && d <= a + b) c++; }
    assert.equal(c, (n * (n + 1)) / 2);
  }
  // 2. cuatro impares que suman 50
  let c2 = 0; for (let a = 1; a < 50; a += 2) for (let b = 1; a + b < 50; b += 2) for (let d = 1; a + b + d < 50; d += 2) { const x = 50 - a - b - d; if (x > 0 && x % 2) c2++; }
  assert.equal(c2, 2600);
  // 3. diez cifras de {1, 2, 3}, dos treses, divisibles por 9
  let c3 = 0; (function rec(i, s, t) { if (i === 10) { if (t === 2 && s % 9 === 0) c3++; return; } for (const d of [1, 2, 3]) rec(i + 1, s + d, t + (d === 3)); })(0, 0, 0);
  assert.equal(c3, 3150);
  // 4. las tres identidades, para n = 0..10
  for (let n = 0; n <= 10; n++) {
    let a = 0, b = 0, d = 0; for (let k = 0; k <= n; k++) { a += (-1) ** k * combinaciones(n, k); b += combinaciones(n, k) ** 2; d += k * combinaciones(n, k); }
    if (n >= 1) assert.equal(a, 0);
    assert.equal(b, combinaciones(2 * n, n)); assert.equal(d, n * 2 ** Math.max(0, n - 1) * (n > 0 ? 1 : 0));
  }
  // 5. formas cerradas
  for (let n = 1; n <= 12; n++) {
    let s1 = 0, s2 = 0; for (let k = 1; k <= n; k++) { for (let i = 1; i <= k; i++) s1 += i; s2 += k * k; }
    assert.equal(s1, combinaciones(n + 2, 3)); assert.equal(s2, (n * (n + 1) * (2 * n + 1)) / 6);
  }
  // 6. separados al menos 3
  for (const [n, k] of [[10, 3], [12, 4], [7, 2], [9, 3]]) assert.equal(subconjuntos(n, k).filter((s) => s.every((v, i) => i === 0 || v - s[i - 1] >= 3)).length, combinaciones(n - 2 * k + 2, k));
  // 7. arreglos no decrecientes
  for (const n of [2, 3, 4, 5]) { let c = 0; (function rec(i, m) { if (i === n) { c++; return; } for (let x = m; x <= n; x++) rec(i + 1, x); })(0, 1); assert.equal(c, combinaciones(2 * n - 1, n)); }
  // 8. los bombillos
  const memo = new Map(), go = (m) => { if (m === (1 << 12) - 1) return 1; if (memo.has(m)) return memo.get(m); let s = 0; for (let i = 0; i < 12; i++) if (!((m >> i) & 1) && ((i > 0 && (m >> (i - 1)) & 1) || (i < 11 && (m >> (i + 1)) & 1))) s += go(m | (1 << i)); memo.set(m, s); return s; };
  assert.equal(go((1 << 2) | (1 << 6) | (1 << 10)), 80640);
  // 9. particiones de 6 en dos bloques de 1 y dos de 2
  assert.equal(particiones(6).filter((p) => p.map((b) => b.length).sort().join() === '1,1,2,2').length, 45);
  // 10. coeficiente de x²yz en (x + y + z)⁴
  let c10 = 0; for (let m = 0; m < 81; m++) { const d = [0, 1, 2, 3].map((i) => Math.floor(m / 3 ** i) % 3); if (d.filter((v) => v === 0).length === 2 && d.filter((v) => v === 1).length === 1) c10++; }
  assert.equal(c10, 12);
});

test('CP9 y Conferencia 9: respuestas comprobadas contando', () => {
  // 1. Stirling: la fórmula de inclusión-exclusión coincide con contar particiones
  for (let n = 1; n <= 6; n++) for (let m = 1; m <= n; m++) {
    let s = 0; for (let k = 0; k <= m; k++) s += (-1) ** k * combinaciones(m, k) * (m - k) ** n;
    assert.equal(s / factorial(m), particiones(n).filter((p) => p.length === m).length);
    assert.equal(stirling(n, m), particiones(n).filter((p) => p.length === m).length);
  }
  for (let n = 1; n <= 5; n++) for (let m = n + 1; m <= 7; m++) { let s = 0; for (let k = 0; k <= m; k++) s += (-1) ** k * combinaciones(m, k) * (m - k) ** n; assert.equal(s, 0); }
  // 2. en todo subconjunto de n + 1 de {1..2n} uno divide a otro (n = 4, todos)
  for (const S of subconjuntos(8, 5)) assert.ok(S.some((a) => S.some((b) => a !== b && (b + 1) % (a + 1) === 0)));
  // 3. puntos fijos
  const D = (n, r, k) => { let c = 0; const usado = Array(n + 1).fill(false); (function rec(i, f) { if (i > r) { if (f === k) c++; return; } for (let v = 1; v <= n; v++) if (!usado[v]) { usado[v] = true; rec(i + 1, f + (v === i)); usado[v] = false; } })(1, 0); return c; };
  const Df = (n, r, k) => { let s = 0; for (let j = 0; j <= r - k; j++) s += (-1) ** j * combinaciones(r - k, j) * factorial(n - k - j) / factorial(n - r); return combinaciones(r, k) * s; };
  for (const [n, r, k] of [[5, 3, 1], [6, 4, 2], [5, 5, 0], [6, 3, 0], [7, 4, 1]]) { assert.equal(D(n, r, k), Df(n, r, k)); assert.equal(D(n, r, k), combinaciones(r, k) * D(n - k, r - k, 0)); }
  for (let n = 3; n <= 7; n++) assert.equal(D(n, n, 0), (n - 1) * (D(n - 1, n - 1, 0) + D(n - 2, n - 2, 0)));
  // 4. soluciones acotadas
  let c4 = 0; for (let a = 2; a <= 5; a++) for (let b = 3; b <= 7; b++) for (let d = 0; d <= 6; d++) { const x = 21 - a - b - d; if (x >= 2 && x <= 10) c4++; }
  assert.equal(c4, 89);
  // 6. Erdős–Szekeres con n = 2: toda lista de 5 distintos tiene monótona de 3
  for (const p of permutaciones([1, 2, 3, 4, 5])) assert.ok(subconjuntos(5, 3).some(([i, j, k]) => (p[i] < p[j] && p[j] < p[k]) || (p[i] > p[j] && p[j] > p[k])));
  // ejemplo de los caminos: contar los 3003 caminos uno a uno
  const cuenta = Array(5).fill(0);
  for (const s of subconjuntos(15, 5)) { const movs = Array.from({ length: 15 }, (_, i) => (s.includes(i) ? 'U' : 'R')).join(''); cuenta[usados(movs).length]++; }
  assert.deepEqual(cuenta, [1374, 1068, 411, 150, 0]);
  assert.deepEqual([0, 1, 2, 3, 4].map(Sk), [3003, 2340, 861, 150, 0]);
  // el diagrama de la fiesta tiene sitio para todos con cualquier valor de «ambos»
  for (let a = 0; a <= 50; a++) assert.deepEqual(regiones(a).map((r) => r.length), [50 - a, a, 140 - a, 10 + a]);
  // exactamente R: el aporte de un elemento con t propiedades es 1 si t = R y 0 si no
  for (let t = 0; t <= 6; t++) for (let r = 0; r <= 6; r++) { assert.equal(aporte(t, r), t === r ? 1 : 0); if (r >= 1) assert.equal(aporteAlMenos(t, r), t >= r ? 1 : 0); }
  // seis personas: todo coloreado de K6 tiene triángulo; el pentágono no
  for (let m = 0; m < 1 << 15; m += 7) assert.ok(trianguloK(6, Array.from({ length: 15 }, (_, i) => (m >> i) & 1)));
  assert.equal(trianguloK(5, paresK(5).map(([i, j]) => ((j - i) % 5 === 1 || (j - i) % 5 === 4 ? 1 : 0))), null);
});

test('las respuestas de las prácticas 8 y 9 coinciden con las comprobadas', async () => {
  const esperadas = { 'cp8-1': 6, 'cp8-2': 2600, 'cp8-3': 3150, 'cp8-5': 385, 'cp8-6': 20, 'cp8-7': 35, 'cp8-8': 80640, 'cp8-9': 45, 'cp8-10': 12, 'cp9-1': 25, 'cp9-3': 44, 'cp9-4': 89, 'cp9-7': 4 };
  for (const l of [8, 9]) {
    const cp = (await import(`../combinatoria/contenido/${l}/practica.js`)).default;
    for (const ej of cp.ejercicios) if (ej.comprobar) assert.equal(ej.comprobar.respuesta, esperadas[ej.id], ej.id);
  }
});

// ---------------------------------------------------------------- teoría de números: el núcleo aritmético
test('aritmética: mcd, Bézout, factores, φ e inverso', async () => {
  const A = await import('../combinatoria/nucleo/aritmetica.js');
  assert.equal(A.mcd(1071, 462), 21);
  assert.equal(A.mcd(-12, 18), 6);
  const { d, x, y } = A.bezout(240, 46); assert.equal(d, 2); assert.equal(240 * x + 46 * y, 2);
  assert.deepEqual(A.euclides(1071, 462).map((f) => f.r), [147, 21, 0]);
  assert.deepEqual(A.factorizar(360), [[2, 3], [3, 2], [5, 1]]);
  assert.ok(A.esPrimo(97) && !A.esPrimo(91) && !A.esPrimo(1));
  assert.equal(A.phi(36), 12);
  assert.equal(A.inverso(3, 7), 5); assert.equal(A.inverso(2, 4), null);
  assert.equal(A.diofantica(6, 9, 4), null);
  const s = A.diofantica(6, 9, 3); for (let t = -2; t <= 2; t++) assert.equal(6 * (s.x0 + t * s.dx) + 9 * (s.y0 + t * s.dy), 3);
});

test('aritmética: teorema chino del resto', async () => {
  const A = await import('../combinatoria/nucleo/aritmetica.js');
  assert.deepEqual(A.restoChino([2, 3, 2], [3, 5, 7]), { x: 23, M: 105 });
  assert.deepEqual(A.llavesChinas([3, 5, 7]), [70, 21, 15]);
  assert.equal(A.restoChino([1, 1], [4, 6]), null);
  assert.equal(new Set(A.recorridoChino(3, 5).map((c) => c.join())).size, 15);
  assert.equal(new Set(A.recorridoChino(4, 6).map((c) => c.join())).size, 12);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) { const r = A.restoChino([a, b], [3, 5]); assert.ok(r.x % 3 === a && r.x % 5 === b && r.x < 15); }
});

test('aritmética: la baraja de Fermat', async () => {
  const A = await import('../combinatoria/nucleo/aritmetica.js');
  assert.deepEqual([...new Set(A.barajaFermat(3, 7))].sort(), [1, 2, 3, 4, 5, 6]);
  assert.ok(new Set(A.barajaFermat(2, 6)).size < 5);
  assert.ok(A.barajaFermat(7, 7).every((v) => v === 0));
  for (let p = 2; p < 30; p++) if (A.esPrimo(p)) for (let a = 1; a < 3 * p; a++) if (a % p) { let r = 1; for (let k = 0; k < p - 1; k++) r = (r * a) % p; assert.equal(r, 1, `${a}^${p - 1} mod ${p}`); }
});

// ---------------------------------------------------------------- computabilidad: las máquinas de las conferencias
test('máquinas de Turing: cada una reconoce lo que dice, o falla como se afirma', async () => {
  const T = await import('../combinatoria/nucleo/turing.js');
  const M = await import('../combinatoria/contenido/10/maquinas.js');
  const { TRES, A_PARADA, A_FINAL } = await import('../combinatoria/contenido/10/10-7-aceptar.js');
  const { COMPLEMENTO } = await import('../combinatoria/contenido/11/11-5-complemento.js');
  const L0n1n = (w) => /^0*1*$/.test(w) && w.split('0').length === w.split('1').length;
  const dyck = (w) => { let b = 0; for (const c of w) { b += c === '0' ? 1 : -1; if (b < 0) return false; } return b === 0; };
  const pal = (w) => w === [...w].reverse().join('');
  const lenguaje = (maq, pred, n = 8) => T.cadenas(maq.alfabeto, n).every((w) => (T.ejecutar(maq, w, { max: 3000 }).fin === 'acepta') === pred(w));
  assert.ok(lenguaje(M.TERMINA_A, (w) => w.endsWith('a')));
  assert.ok(lenguaje(M.CEROS_UNOS_V1, L0n1n), 'la v1 corregida reconoce 0ⁿ1ⁿ');
  assert.equal(T.ejecutar(M.CEROS_UNOS_LITERAL, '01').fin, 'rechaza', 'la figura literal de la v1 falla con 01');
  assert.ok(lenguaje(M.CEROS_UNOS_TABLA, dyck, 10), 'la tabla de la v2 reconoce exactamente los paréntesis balanceados');
  assert.equal(T.ejecutar(M.CEROS_UNOS_TABLA, '0101').fin, 'acepta');
  assert.ok(lenguaje(M.CEROS_UNOS_REVISA, L0n1n, 10), 'con la revisión de la Conferencia 10, 0ⁿ1ⁿ');
  assert.equal(T.ejecutar(M.EJERCICIO_LITERAL, '0011').fin, 'rechaza', 'la figura del ejercicio se traba con 0011');
  assert.equal(T.ejecutar(M.EJERCICIO_LITERAL, '1').fin, 'acepta', 'y acepta 1');
  assert.ok(lenguaje(M.EJERCICIO_CORREGIDO, L0n1n), 'el ejercicio corregido reconoce 0ⁿ1ⁿ');
  assert.ok(T.cadenas('ab', 8).every((w) => T.ejecutar(M.PALINDROMO_LITERAL, w).fin === 'acepta'), 'la tabla de palíndromos acepta todo');
  assert.ok(lenguaje(M.PALINDROMO, pal), 'la corregida reconoce los palíndromos');
  assert.ok(lenguaje(M.ALGUN_UNO, (w) => w.includes('1')));
  for (let x = 0; x <= 6; x++) { const r = T.ejecutar(M.SUMA_UNO, '1'.repeat(x)); assert.equal(T.contenido(r.confs.at(-1).cintas[0], '*'), '1'.repeat(x + 1)); }
  for (let x = 0; x <= 6; x++) for (let y = 0; y <= 4; y++) { const r = T.ejecutar(M.SUMA_XY, '1'.repeat(x) + '0' + '1'.repeat(y)); assert.equal(T.contenido(r.confs.at(-1).cintas[0], '*'), '1'.repeat(x + y)); }
  for (const w of T.cadenas('abc', 5)) { const r = T.ejecutar(M.ROTAR, w); assert.equal(T.contenido(r.confs.at(-1).cintas[0]), w ? w.at(-1) + w.slice(0, -1) : ''); }
  // los tres destinos y las transformaciones de criterio
  assert.deepEqual(['ba', '', 'ab'].map((w) => T.ejecutar(TRES, w, { max: 50 }).fin), ['acepta', 'rechaza', 'sigue']);
  assert.deepEqual(['ba', '', 'ab'].map((w) => T.ejecutar(A_PARADA, w, { max: 50 }).fin), ['acepta', 'sigue', 'sigue']);
  assert.deepEqual(['ba', '', 'ab'].map((w) => T.ejecutar(A_FINAL, w, { max: 50 }).fin), ['acepta', 'acepta', 'sigue']);
  // M₂ reconoce el complemento de «termina en a» (y no para con las que terminan en a)
  for (const w of T.cadenas('ab', 6)) { const f = T.ejecutar(COMPLEMENTO, w, { max: 60 }).fin; assert.equal(f, w.endsWith('a') ? 'sigue' : 'acepta', w); }
  // la codificación del Ejemplo 1
  assert.equal(T.codificar(M.ALGUN_UNO), '0101010100' + '11' + '01001001001000');
  assert.deepEqual(T.decodificar('00101000100100'), [[2, 1, 3, 2, 2]]);
});

test('computabilidad: las cuentas de las escenas', async () => {
  const { aporte, aporteAlMenos } = await import('../combinatoria/contenido/9/9-3-exactamente.js');
  const { eventos } = await import('../combinatoria/contenido/11/11-3-universal.js');
  const { rondas } = await import('../combinatoria/contenido/11/11-4-decidir.js');
  const { TABLA0, filaD } = await import('../combinatoria/contenido/11/11-7-diagonal.js');
  const ev = eventos();
  assert.equal(ev.r.fin, 'acepta');
  assert.equal(ev.out.filter((x) => x.tipo === 'busca' && !x.ok).length, 3, 'U examina 3 reglas que no coinciden');
  assert.equal(rondas({ v: Array(6).fill(0), e: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]] }).length - 1, 3);
  const D = filaD(TABLA0);
  assert.deepEqual(D.slice(0, 4), [false, true, false, true], 'la fila de D de la conferencia: no, para, no, para');
  TABLA0.forEach((fila, i) => assert.notEqual(fila[i], D[i]));
});

// ---------------------------------------------------------------- escenas: todos los pasos, todas las entradas
function combinacionesDeEntradas(def) {
  const ent = def.entradas ?? [];
  let out = [{}];
  for (const d of ent) {
    const vals = []; for (let v = d.min; v <= d.max; v += d.paso ?? 1) vals.push(v);
    out = out.flatMap((o) => vals.map((v) => ({ ...o, [d.id]: v })));
  }
  return out.filter((o) => ent.every((d) => !d.maxDe || o[d.id] <= d.maxDe(o)));
}

function recorrerEscena(nombre, esc) {
  for (const vals of combinacionesDeEntradas(esc)) {
    const e = { raton: null, estado: esc.estadoInicial ? esc.estadoInicial() : {}, ...vals };
    for (const { paso, prims } of recorrerEstados(esc, e)) {
      for (const q of prims) {
        for (const k of ['x', 'y']) if (q[k] !== undefined) assert.ok(Number.isFinite(q[k]), `${nombre} paso ${paso}: ${q.tipo}.${k} no es finito`);
        const b = cajaAprox(q);
        if (b && (q.alfa ?? 1) > 0.05 && q.t) assert.ok(b.x0 > -4 && b.x1 < esc.W + 4 && b.y0 > -4 && b.y1 < esc.H + 4, `${nombre} ${JSON.stringify(vals)} paso ${paso}: «${q.t}» se sale del lienzo`);
        // un «\f» o «\b» escrito con una sola barra en una cadena de JS rompe la fórmula sin avisar
        if (q.t) assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(q.t), `${nombre} paso ${paso}: carácter de control en «${q.t}»`);
      }
    }
  }
}

for (const libro of LIBROS.filter((l) => l.practica)) {
  test(`escenas de la clase práctica ${libro.numero}`, async () => {
    const cp = (await import(`../combinatoria/contenido/${libro.numero}/practica.js`)).default;
    for (const ej of cp.ejercicios) {
      assert.ok(ej.solucion?.length, `${ej.id} tiene solución`);
      if (ej.escena) { assert.ok(ej.escena.pasos.every((p) => p.texto)); recorrerEscena(`${ej.id}`, ej.escena); }
      // combinatoria (7–9): cada paso de la solución tiene su paso de animación
      if (libro.numero >= 7) {
        assert.ok(ej.animacion, `${ej.id} tiene animación`);
        assert.equal(ej.animacion.pasos.length, ej.solucion.length, `${ej.id}: un paso de animación por paso de solución`);
        assert.ok(ej.animacion.pasos.every((p) => p.texto && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(p.texto)), `${ej.id}: cada paso de la animación tiene su texto, sin caracteres de control`);
        recorrerEscena(`${ej.id} (animación)`, ej.animacion);
      }
    }
  });
}

for (const libro of LIBROS.filter((l) => l.disponible)) {
  for (const parada of libro.paradas) {
    test(`escena ${parada.id}: todos los pasos dibujan, y el texto cabe en el lienzo`, async () => {
      const c = (await parada.carga()).default;
      assert.ok(c.retos.length >= 3, 'al menos 3 retos');
      assert.ok(c.escena || c.pelicula, 'tiene escena o película');
      if (!c.escena) return; // las películas se recorren en peliculas.test.mjs
      assert.ok(c.escena.pasos.every((p) => p.texto), 'cada paso tiene su texto');
      for (const vals of combinacionesDeEntradas(c.escena)) {
        const e = { raton: null, estado: c.escena.estadoInicial ? c.escena.estadoInicial() : {}, ...vals };
        for (const { paso, p, prims } of recorrerEstados(c.escena, e)) {
          for (const q of prims) {
            for (const k of ['x', 'y']) if (q[k] !== undefined) assert.ok(Number.isFinite(q[k]), `${parada.id} paso ${paso} p ${p}: ${q.tipo}.${k} no es finito`);
            const b = cajaAprox(q);
            if (b && (q.alfa ?? 1) > 0.05 && q.t) assert.ok(b.x0 > -4 && b.x1 < c.escena.W + 4 && b.y0 > -4 && b.y1 < c.escena.H + 4, `${parada.id} ${JSON.stringify(vals)} paso ${paso}: «${q.t}» se sale del lienzo`);
          }
        }
      }
    });
  }
}

// ---------------------------------------------------------------- enlaces antiguos de Teoría de Números
test('los enlaces antiguos llevan a la parada nueva que contiene el elemento', async () => {
  const { destino } = await import('../motor/redirigir.js');
  assert.equal(await destino('libro', new URLSearchParams('l=2')), 'combinatoria/libro.html?l=2');
  assert.equal(await destino('elemento', new URLSearchParams('l=4&e=teo-fermat')), 'combinatoria/concepto.html?c=4-4-fermat');
  assert.equal(await destino('elemento', new URLSearchParams('l=5&e=ej-chino')), 'combinatoria/concepto.html?c=5-4-chino');
  assert.equal(await destino('elemento', new URLSearchParams('l=1&e=no-existe')), 'combinatoria/libro.html?l=1');
  assert.equal(await destino('ejercicio', new URLSearchParams('l=3&x=cp3-1')), 'combinatoria/practica.html?l=3#cp3-1-menos');
  assert.equal(await destino('ejercicio', new URLSearchParams('l=3&x=cp3-2')), 'combinatoria/practica.html?l=3#cp3-2');
  assert.equal(await destino('libro', new URLSearchParams('')), 'index.html');
});
