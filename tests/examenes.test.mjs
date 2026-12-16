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
  assert.deepEqual(TIPOS.map((t) => t.id), ['ordinaria', 'extra', 'mundial', 'tc', 'ejercicios']);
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


// ---------------------------------------------------------------- Extraordinario 2025: las cuentas, por fuerza bruta
import { ternarias, visitantesParque, totalVisitantes } from '../combinatoria/contenido/examenes/extra-2025.js';

test('Extra 2025 · p1: a^p ≡ a (mod p) para p ≤ 31 y a ≤ 50', () => {
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n]) for (let a = 0n; a <= 50n; a++) assert.equal(a ** p % p, a % p, `p = ${p}, a = ${a}`);
});

test('Extra 2025 · p2: en m(m+1)…(m+n−1), m = 1…a, hay n^x · a ⁄ d múltiplos de d', () => {
  // d libre de cuadrados, sin primos menores que n, y d | a
  const casos = [[2, 3, 30], [2, 15, 60], [3, 5, 40], [3, 35, 70], [3, 385, 770], [4, 35, 140], [5, 7, 21], [5, 77, 154]];
  for (const [n, d, a] of casos) {
    const x = [2, 3, 5, 7, 11, 13].filter((p) => d % p === 0).length;
    let c = 0;
    for (let m = 1; m <= a; m++) { let r = 1; for (let j = 0; j < n; j++) r = (r * ((m + j) % d)) % d; if (r === 0) c++; }
    assert.equal(c, n ** x * (a / d), `n = ${n}, d = ${d}, a = ${a}`);
  }
});

test('Extra 2025 · p3: Σ C(n,k)² k² = C(2n−2, n−1) n² para n ≤ 12', () => {
  const C = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1); return r; };
  for (let n = 1; n <= 12; n++) { let s = 0; for (let k = 1; k <= n; k++) s += C(n, k) ** 2 * k ** 2; assert.equal(s, C(2 * n - 2, n - 1) * n ** 2, `n = ${n}`); }
});

test('Extra 2025 · p4: listas ternarias sin 012, por fuerza bruta y por la recurrencia', () => {
  for (let n = 0; n <= 9; n++) {
    let c = 0;
    for (let v = 0; v < 3 ** n; v++) { let s = ''; for (let t = v, i = 0; i < n; i++, t = Math.floor(t / 3)) s += t % 3; if (!s.includes('012')) c++; }
    assert.equal(ternarias(n), c, `n = ${n}`);
  }
  assert.deepEqual([...Array(9)].map((_, i) => ternarias(i + 1)), [3, 9, 26, 75, 216, 622, 1791, 5157, 14849]);
});

test('Extra 2025 · p5: los parques, simulados día a día con enteros grandes', () => {
  // 2024 es bisiesto: el 31 de diciembre es el día 366
  let total = 0n;
  for (let i = 1n; i <= 500n; i++) {
    let [a, b] = [i, i + 1n];
    for (let dia = 3; dia <= 366; dia++) [a, b] = [b, 2n * a - b];
    assert.equal(visitantesParque(i, 366), b, `parque ${i}`);
    total += b;
  }
  assert.equal(visitantesParque(7n, 5), 2n); // 7, 8, 6, 10, 2: día 5 = 7 + (1 − 16) ⁄ 3
  assert.equal(totalVisitantes(366), total);
  assert.equal(total, 125250n + (500n * (2n ** 365n + 1n)) / 3n);
});

// ---------------------------------------------------------------- Mundial 2025: las cuentas, por fuerza bruta
import { cadenasImpares, etiquetasES } from '../combinatoria/contenido/examenes/mundial-2025.js';

test('Mundial 2025 · p1: los perfectos hasta 10⁵ son exactamente los 2^(a−1)(2^a − 1) con 2^a − 1 primo', () => {
  const primo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const sigma = new Array(100001).fill(0);
  for (let d = 1; d <= 100000; d++) for (let m = 2 * d; m <= 100000; m += d) sigma[m] += d;
  const perfectos = []; for (let n = 2; n <= 100000; n++) if (sigma[n] === n) perfectos.push(n);
  const euclides = []; for (let a = 2; 2 ** (a - 1) * (2 ** a - 1) <= 100000; a++) if (primo(2 ** a - 1)) euclides.push(2 ** (a - 1) * (2 ** a - 1));
  assert.deepEqual(perfectos, euclides);
  assert.deepEqual(perfectos, [6, 28, 496, 8128]);
});

test('Mundial 2025 · p2: entre los primos < 3000, solo p = 3 hace de 1 + p + p² + p³ + p⁴ un cuadrado', () => {
  const buenos = [];
  for (let p = 2; p < 3000; p++) {
    let primo = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { primo = false; break; }
    if (!primo) continue;
    const s = 1n + BigInt(p) + BigInt(p) ** 2n + BigInt(p) ** 3n + BigInt(p) ** 4n;
    let r = BigInt(Math.floor(Math.sqrt(Number(s)))); while (r * r > s) r--; while ((r + 1n) * (r + 1n) <= s) r++;
    if (r * r === s) buenos.push(p);
  }
  assert.deepEqual(buenos, [3]);
});

test('Mundial 2025 · p3: (4!)ⁿ divide a (4n)! para n ≤ 30, y con n = 2 hay 70 repartos en dos equipos de 4', () => {
  let f = 1n;
  for (let n = 1n; n <= 30n; n++) { for (let k = 4n * n - 3n; k <= 4n * n; k++) f *= k; assert.equal(f % (24n ** n), 0n, `n = ${n}`); }
  let c = 0; for (let m = 0; m < 256; m++) { let b = 0; for (let t = m; t; t >>= 1) b += t & 1; if (b === 4) c++; }
  assert.equal(c, 70);
});

test('Mundial 2025 · p4: toda lista de largo ntr + 1 tiene la subsecuencia, y las etiquetas la delatan', () => {
  const largo = (l, cmp) => { const L = l.map(() => 1); for (let i = l.length - 1; i >= 0; i--) for (let j = i + 1; j < l.length; j++) if (cmp(l[i], l[j])) L[i] = Math.max(L[i], L[j] + 1); return L; };
  for (const [n, t, r] of [[1, 1, 1], [2, 1, 1], [1, 2, 2], [2, 2, 1], [2, 1, 2], [2, 2, 2]]) {
    const N = n * t * r + 1, V = Math.min(N, 4);
    for (let code = 0; code < V ** N; code++) {
      const l = []; for (let x = code, i = 0; i < N; i++, x = Math.floor(x / V)) l.push(x % V);
      const et = etiquetasES(l);
      assert.deepEqual(et.map((e) => e[0]), largo(l, (a, b) => a < b));
      assert.deepEqual(et.map((e) => e[1]), largo(l, (a, b) => a > b));
      assert.deepEqual(et.map((e) => e[2]), largo(l, (a, b) => a === b));
      assert.ok(et.some(([i, d, e]) => i > n || d > t || e > r), `${n}, ${t}, ${r}: ${l}`);
    }
  }
});

test('Mundial 2025 · p5: cadenas binarias con bloques maximales impares, por fuerza bruta', () => {
  for (let n = 1; n <= 14; n++) {
    let c = 0;
    for (let m = 0; m < 2 ** n; m++) { const s = m.toString(2).padStart(n, '0'); if (s.match(/0+|1+/g).every((b) => b.length % 2 === 1)) c++; }
    assert.equal(cadenasImpares(n), c, `n = ${n}`);
  }
  assert.deepEqual([...Array(12)].map((_, i) => cadenasImpares(i + 1)), [2, 2, 4, 6, 10, 16, 26, 42, 68, 110, 178, 288]);
});

// ---------------------------------------------------------------- la lista rediseñada: títulos, huecos y estado
import { tituloTarjeta, faltantes, estadoPregunta } from '../combinatoria/contenido/examenes/indice.js';

test('tituloTarjeta: nombre propio de cada tipo; los trabajos de control conservan su título', () => {
  assert.equal(tituloTarjeta({ tipo: 'ordinaria', titulo: 'Prueba Final 2025' }), 'Prueba Final');
  assert.equal(tituloTarjeta({ tipo: 'extra', titulo: 'x' }), 'Reevaluación');
  assert.equal(tituloTarjeta({ tipo: 'mundial', titulo: 'x' }), 'Última oportunidad');
  assert.equal(tituloTarjeta({ tipo: 'tc', titulo: 'Trabajo de control 1' }), 'Trabajo de control 1');
});

test('faltantes: los tipos principales que faltan, solo si el curso tiene alguno de ellos', () => {
  const g = (...tipos) => ({ curso: '2024', examenes: tipos.map((tipo) => ({ tipo })) });
  assert.deepEqual(faltantes(g('ordinaria', 'extra')), ['mundial']);
  assert.deepEqual(faltantes(g('extra', 'mundial', 'tc')), ['ordinaria']);
  assert.deepEqual(faltantes(g('tc', 'tc')), []);
  assert.deepEqual(faltantes(g('ordinaria', 'extra', 'mundial')), []);
});

test('estadoPregunta: resuelta con nota 1, con pistas entre 0 y 1, nueva con 0', () => {
  assert.equal(estadoPregunta(1), 'resuelta');
  assert.equal(estadoPregunta(0.5), 'pistas');
  assert.equal(estadoPregunta(0), 'nueva');
  assert.equal(estadoPregunta(undefined), 'nueva');
});

// ---------------------------------------------------------------- Extraordinario 2024: las cuentas, por fuerza bruta
import { domino3, especiales, tableroColores } from '../combinatoria/contenido/examenes/extra-2024.js';

test('Extra 2024 · p1: 29 divide a 22!·6! + 1 (el enunciado dice «es primo»: errata)', () => {
  let f = 1n; for (let i = 2n; i <= 22n; i++) f *= i;
  const N = f * 720n + 1n;
  assert.equal(N % 29n, 0n);
  assert.ok(N > 29n);
});

test('Extra 2024 · p2: los cubos módulo 9 son 0, 1 u 8, y ninguna suma de 3 o menos da 4 = 2002^2002 (mod 9)', () => {
  const cubos = new Set(); for (let x = 0; x < 9; x++) cubos.add(x ** 3 % 9);
  assert.deepEqual([...cubos].sort((a, b) => a - b), [0, 1, 8]);
  let r = 1n; for (let i = 0; i < 2002; i++) r = (r * 2002n) % 9n;
  assert.equal(r, 4n);
  const sumas = new Set([0]);
  for (let t = 1; t <= 3; t++) for (const s of [...sumas]) for (const c of cubos) sumas.add((s + c) % 9);
  assert.ok(!sumas.has(4));
});

test('Extra 2024 · p3: dominós en 3 × 2n por fuerza bruta, bloques indivisibles y recurrencia', () => {
  const contar = (W, cortes = false) => {
    // rellena por columnas; con cortes = true solo cuenta los que no se pueden partir por una vertical interior
    const memo = new Map();
    const g = (col, mask, roto) => {
      if (col === W) return mask === 0 ? 1 : 0;
      if (cortes && col > 0 && mask === 0) return 0;
      const k = `${col},${mask}`; if (memo.has(k)) return memo.get(k);
      let t = 0;
      const llenar = (r, cur, nxt) => {
        if (r === 3) { t += g(col + 1, nxt); return; }
        if (cur >> r & 1) { llenar(r + 1, cur, nxt); return; }
        llenar(r + 1, cur | 1 << r, nxt | 1 << r);
        if (r + 1 < 3 && !(cur >> (r + 1) & 1)) llenar(r + 2, cur | 3 << r, nxt);
      };
      llenar(0, mask, 0);
      memo.set(k, t); return t;
    };
    return g(0, 0);
  };
  for (let n = 0; n <= 6; n++) assert.equal(domino3(n), contar(2 * n), `n = ${n}`);
  assert.deepEqual([1, 2, 3, 4].map((k) => contar(2 * k, true)), [3, 2, 2, 2]);
  assert.deepEqual([0, 1, 2, 3, 4].map(domino3), [1, 3, 11, 41, 153]);
});

test('Extra 2024 · p4: 10 puntos en 9 cuadraditos de lado 1; la diagonal mide √2', () => {
  assert.ok(10 > 9);
  assert.equal(Math.hypot(1, 1), Math.SQRT2);
});

test('Extra 2024 · p5: permutaciones especiales por fuerza bruta = 2^(n−1)', () => {
  const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  for (let n = 1; n <= 7; n++) {
    const c = perms([...Array(n)].map((_, i) => i + 1)).filter((p) => p.every((v, i) => i === n - 1 || p.slice(i + 1).some((w) => Math.abs(v - w) === 1))).length;
    assert.equal(c, especiales(n), `n = ${n}`);
    assert.equal(c, 2 ** (n - 1));
  }
});

test('Extra 2024 · p6: simulando todas las partidas, los tableros llenos son 1, 3, 7, 25, 81', () => {
  const finales = (n) => {
    const vistos = new Set(), res = new Set();
    const rec = (fichas) => {
      const k = [...fichas].sort().join('|'); if (vistos.has(k)) return; vistos.add(k);
      const filas = new Set([...fichas].map((f) => f[0])), cols = new Set([...fichas].map((f) => f[2]));
      if (fichas.size === n) { res.add(k); return; }
      for (let i = 0; i < n; i++) if (!filas.has(String(i))) for (let j = 0; j < n; j++) if (!cols.has(String(j))) {
        const nuevo = new Set(fichas); nuevo.add(`${i},${j}R`);
        if (i !== j && !filas.has(String(j)) && !cols.has(String(i))) nuevo.add(`${j},${i}A`);
        rec(nuevo);
      }
    };
    rec(new Set());
    return res.size;
  };
  for (let n = 1; n <= 5; n++) assert.equal(finales(n), tableroColores(n), `n = ${n}`);
  assert.deepEqual([1, 2, 3, 4, 5].map(tableroColores), [1, 3, 7, 25, 81]);
});

// ---------------------------------------------------------------- Mundial 2024: las cuentas, por fuerza bruta
import { repartosUrnas, sinConsecutivosCirculo, hanoi } from '../combinatoria/contenido/examenes/mundial-2024.js';

test('Mundial 2024 · p1: (a + b)! ⁄ (a! b!) es entero para a, b ≤ 12', () => {
  const f = (n) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
  for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) assert.equal(f(a + b) % (f(a) * f(b)), 0n, `a = ${a}, b = ${b}`);
});

test('Mundial 2024 · p2: x⁵⁹ ≡ 604 (mod 2013) solo para x ≡ 10', () => {
  const pot = (b, e, m) => { let r = 1n, x = BigInt(b) % m; let k = BigInt(e); while (k > 0n) { if (k & 1n) r = (r * x) % m; x = (x * x) % m; k >>= 1n; } return r; };
  const sol = []; for (let x = 0; x < 2013; x++) if (pot(x, 59, 2013n) === 604n) sol.push(x);
  assert.deepEqual(sol, [10]);
  assert.equal(3 * 11 * 61, 2013);
});

test('Mundial 2024 · p3: 1000 parejas de consecutivos cubren {1, …, 2000}, y dos consecutivos son coprimos', () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const vistos = new Set();
  for (let k = 1; k <= 1000; k++) { vistos.add(2 * k - 1); vistos.add(2 * k); assert.equal(gcd(2 * k - 1, 2 * k), 1); }
  assert.equal(vistos.size, 2000);
});

test('Mundial 2024 · p4: 3 rojas, 3 azules y 3 verdes en 8 urnas sin vacías, sin usar todas a la fuerza: 10080', () => {
  const memo = new Map();
  const u = (k, r, a, v) => {
    if (k === 0) return 1;
    const c = `${k},${r},${a},${v}`; if (memo.has(c)) return memo.get(c);
    let t = 0;
    for (let x = 0; x <= r; x++) for (let y = 0; y <= a; y++) for (let z = 0; z <= v; z++) if (x + y + z > 0) t += u(k - 1, r - x, a - y, v - z);
    memo.set(c, t); return t;
  };
  assert.equal(u(8, 3, 3, 3), 10080);
  assert.equal(repartosUrnas(), 10080);
});

test('Mundial 2024 · p5: subconjuntos sin consecutivos ni 1 y n a la vez = F(n−1) + F(n+1)', () => {
  for (let n = 3; n <= 14; n++) {
    let c = 0;
    for (let m = 0; m < 1 << n; m++) if (!(m & (m >> 1)) && !((m & 1) && (m >> (n - 1) & 1))) c++;
    assert.equal(sinConsecutivosCirculo(n), c, `n = ${n}`);
  }
  assert.deepEqual([3, 4, 5, 6, 7].map(sinConsecutivosCirculo), [4, 7, 11, 18, 29]);
});

test('Mundial 2024 · p6: Torres de Hanói, el mínimo de movimientos por búsqueda en anchura = 2ⁿ − 1', () => {
  for (let n = 1; n <= 6; n++) {
    // estado: la torre de cada disco (disco 0 el más pequeño)
    const inicio = '0'.repeat(n), meta = '2'.repeat(n);
    const dist = new Map([[inicio, 0]]), cola = [inicio];
    while (cola.length) {
      const s = cola.shift();
      if (s === meta) break;
      const arriba = [-1, -1, -1];
      for (let d = n - 1; d >= 0; d--) arriba[+s[d]] = d;
      for (let de = 0; de < 3; de++) if (arriba[de] >= 0) for (let a = 0; a < 3; a++) if (a !== de && (arriba[a] < 0 || arriba[a] > arriba[de])) {
        const t = s.slice(0, arriba[de]) + a + s.slice(arriba[de] + 1);
        if (!dist.has(t)) { dist.set(t, dist.get(s) + 1); cola.push(t); }
      }
    }
    assert.equal(dist.get(meta), hanoi(n), `n = ${n}`);
    assert.equal(hanoi(n), 2 ** n - 1);
  }
});

// ---------------------------------------------------------------- Trabajos de control de 2024
import { sumaCoprimos } from '../combinatoria/contenido/examenes/tc1-2024.js';
import { formaCerradaA, cadenas010 } from '../combinatoria/contenido/examenes/tc3-2024.js';

const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const esPrimoN = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };

test('TC1 2024 · p1: con p, q, r primos y n ≥ 2, pⁿ + qⁿ nunca es r²', () => {
  const P = []; for (let p = 2; P.length < 30; p++) if (esPrimoN(p)) P.push(p);
  for (const p of P) for (const q of P) for (let n = 2n; n <= 7n; n++) {
    const s = BigInt(p) ** n + BigInt(q) ** n;
    let r = BigInt(Math.floor(Math.sqrt(Number(s)))); while (r * r > s) r--; while ((r + 1n) * (r + 1n) <= s) r++;
    assert.ok(!(r * r === s && esPrimoN(Number(r))), `${p}, ${q}, ${n}`);
  }
});

test('TC1 2024 · p2: C = A + B y A, B, C coprimos dos a dos', () => {
  for (let a = 1; a <= 40; a++) for (let b = 1; b <= 40; b++) {
    const g = mcd(a, b), A = a / g, B = b / g, C = (a + b) / g;
    assert.equal(A + B, C); assert.equal(mcd(A, B), 1); assert.equal(mcd(A, C), 1); assert.equal(mcd(B, C), 1);
  }
});

test('TC1 2024 · p3: la suma de los i ≤ 2n coprimos con n es 2nφ(n) (y 3 si n = 1)', () => {
  for (let n = 1; n <= 150; n++) {
    let s = 0; for (let i = 1; i <= 2 * n; i++) if (mcd(i, n) === 1) s += i;
    assert.equal(sumaCoprimos(n), s, `n = ${n}`);
  }
});

test('TC1 2024 · variante: con (a, b) = 1, a + b | aⁿ + bⁿ para todos si n es impar y solo para a = b = 1 si es par', () => {
  for (let n = 1; n <= 6; n++) for (let a = 1; a <= 25; a++) for (let b = 1; b <= 25; b++) if (mcd(a, b) === 1) {
    const divide = (BigInt(a) ** BigInt(n) + BigInt(b) ** BigInt(n)) % BigInt(a + b) === 0n;
    assert.equal(divide, n % 2 === 1 || (a === 1 && b === 1), `n = ${n}, a = ${a}, b = ${b}`);
  }
});

test('TC2 2024 · p2: dos binomiales de la misma fila (1 < a ≠ b < n) nunca son coprimos, y p | C(2p, p) − 2', () => {
  for (let n = 4; n <= 40; n++) for (let a = 2; a < n; a++) for (let b = 2; b < n; b++) if (a !== b) assert.ok(mcd(binom(n, a), binom(n, b)) > 1, `${n}, ${a}, ${b}`);
  for (const p of [2, 3, 5, 7, 11, 13]) assert.equal((binom(2 * p, p) - 2) % p, 0);
});

test('TC2 2024 · p3: Σ k(n−k) = Σ C(k, 2) = C(n+1, 3), y Σ k²C(n, k) = 2ⁿ⁻²n(n+1) (con k sin cuadrado no vale)', () => {
  for (let n = 1; n <= 25; n++) {
    let izq = 0, der = 0, k2 = 0, k1 = 0;
    for (let k = 1; k <= n; k++) { izq += k * (n - k); der += binom(k, 2); k2 += k * k * binom(n, k); k1 += k * binom(n, k); }
    assert.equal(izq, der); assert.equal(izq, binom(n + 1, 3));
    assert.equal(4 * k2, 2 ** n * n * (n + 1));
    if (n >= 2) assert.notEqual(4 * k1, 2 ** n * n * (n + 1));
  }
});

test('TC3 2024 · p1: la forma cerrada coincide con la recurrencia', () => {
  const A = [1, 5];
  for (let n = 2; n <= 20; n++) A.push(2 * A[n - 1] - A[n - 2] + 4 + n * 2 ** n);
  for (let n = 0; n <= 20; n++) assert.equal(formaCerradaA(n), A[n], `n = ${n}`);
});

test('TC3 2024 · p2: cadenas que empiezan y terminan en 0, sin 00 ni 111, por fuerza bruta', () => {
  for (let n = 1; n <= 18; n++) {
    let c = 0;
    for (let m = 0; m < 2 ** n; m++) { const s = m.toString(2).padStart(n, '0'); if (s[0] === '0' && s[n - 1] === '0' && !s.includes('00') && !s.includes('111')) c++; }
    assert.equal(cadenas010(n), c, `n = ${n}`);
  }
});

test('TC3 2024 · p3: 1022 subconjuntos propios no vacíos, sumas entre 1 y 855', () => {
  assert.equal(2 ** 10 - 2, 1022);
  assert.equal([91, 92, 93, 94, 95, 96, 97, 98, 99].reduce((s, x) => s + x, 0), 855);
  assert.ok(1022 > 855);
});

// ---------------------------------------------------------------- Trabajos de control de 2025
import { mcdFactorial } from '../combinatoria/contenido/examenes/tc1-2025.js';
import { paresMcm } from '../combinatoria/contenido/examenes/tc2-2025.js';

test('TC1 2025 · p1: los cuadrados dejan resto 0 o 1 entre 4; 10083 deja 3 y no es suma de dos cuadrados', () => {
  assert.deepEqual([0, 1, 2, 3].map((x) => (x * x) % 4), [0, 1, 0, 1]);
  assert.equal(10083 % 4, 3);
  for (let a = 0; a * a <= 10083; a++) { const b2 = 10083 - a * a; const b = Math.round(Math.sqrt(b2)); assert.notEqual(b * b, b2); }
});

test('TC1 2025 · p2: (n! + 1, (n+1)!) = n + 1 si n + 1 es primo y 1 si no', () => {
  const mcdB = (a, b) => (b ? mcdB(b, a % b) : a);
  let f = 1n;
  for (let n = 2; n <= 40; n++) {
    f *= BigInt(n);
    const esperado = BigInt(mcdFactorial(n));
    assert.equal(mcdB(f + 1n, f * BigInt(n + 1)), esperado, `n = ${n}`);
  }
});

test('TC1 2025 · p3: solo n = 1, 3, 9 hacen que toda permutación de cifras de un múltiplo sea múltiplo', () => {
  const perms = (s) => (s.length <= 1 ? [s] : [...new Set([...s].flatMap((c, i) => perms(s.slice(0, i) + s.slice(i + 1)).map((p) => c + p)))]);
  const buenos = [];
  for (let n = 1; n <= 60; n++) {
    let ok = true;
    for (let m = n; m < 20000 && ok; m += n) for (const p of perms(String(m))) if (Number(p) % n) { ok = false; break; }
    if (ok) buenos.push(n);
  }
  assert.deepEqual(buenos, [1, 3, 9]);
  // el múltiplo que empieza por «10»: siempre hay uno en [10·10^k, 11·10^k) con 10^k ≥ n
  for (let n = 1; n <= 500; n++) { const k = String(n).length; const lo = 10 * 10 ** k; const m = Math.ceil(lo / n) * n; assert.ok(m < 11 * 10 ** k); }
});

test('TC2 2025 · p1: los pares (a, b) con mcm(a, b) = n son ∏(2eᵢ + 1)', () => {
  const mcdN = (a, b) => (b ? mcdN(b, a % b) : a);
  for (let n = 1; n <= 400; n++) {
    let c = 0;
    for (let a = 1; a <= n; a++) if (n % a === 0) for (let b = 1; b <= n; b++) if (n % b === 0 && (a / mcdN(a, b)) * b === n) c++;
    assert.equal(paresMcm(n), c, `n = ${n}`);
  }
});

test('TC2 2025 · p2: (3!)ⁿ divide a (3n)! para n ≤ 30', () => {
  let f = 1n;
  for (let n = 1n; n <= 30n; n++) { for (let k = 3n * n - 2n; k <= 3n * n; k++) f *= k; assert.equal(f % 6n ** n, 0n); }
});

test('TC2 2025 · p3: toda lista de A·B + 1 enteros distintos tiene creciente > A o decreciente > B', () => {
  const largo = (l, cmp) => { const L = l.map(() => 1); for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) if (cmp(l[j], l[i])) L[i] = Math.max(L[i], L[j] + 1); return Math.max(...L); };
  const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  for (const [A, B] of [[1, 1], [2, 1], [1, 2], [2, 2], [3, 2]]) for (const p of perms([...Array(A * B + 1).keys()])) assert.ok(largo(p, (x, y) => x < y) > A || largo(p, (x, y) => x > y) > B);
});

// ---------------------------------------------------------------- Trabajos de control del curso 2025-26
import { phiNP } from '../combinatoria/contenido/examenes/tc1-2025-26.js';
import { sumaAlternante, sinDosEnTres } from '../combinatoria/contenido/examenes/tc2-2025-26.js';

test('TC-1 2025-26 · p1: φ(np) = pφ(n) si p | n y (p − 1)φ(n) si no', () => {
  const mcdN = (a, b) => (b ? mcdN(b, a % b) : a);
  const phi = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (mcdN(i, n) === 1) c++; return c; };
  for (const p of [2, 3, 5, 7, 11]) for (let n = 1; n <= 60; n++) assert.equal(phiNP(n, p, phi(n)), phi(n * p), `n = ${n}, p = ${p}`);
});

test('TC-1 2025-26 · p2: (20!)⁴⁶ deja resto 6 al dividir por 23', () => {
  let f = 1n; for (let i = 2n; i <= 20n; i++) f *= i;
  let r = 1n, b = f % 23n; for (let i = 0; i < 46; i++) r = (r * b) % 23n;
  assert.equal(r, 6n);
  assert.equal(f % 23n, 11n);
});

test('TC-1 2025-26 · p3: ningún n > 1 divide a 2ⁿ − 1 (hasta 5000)', () => {
  for (let n = 2n; n <= 5000n; n++) {
    let r = 1n, b = 2n % n, e = n; while (e > 0n) { if (e & 1n) r = (r * b) % n; b = (b * b) % n; e >>= 1n; }
    assert.notEqual((r - 1n + n) % n, 0n, `n = ${n}`);
  }
});

test('TC-2 2025-26 · p1: con más de 2ⁿ⁻¹ subconjuntos, dos son disjuntos (n ≤ 4, todas las familias de ese tamaño mínimo)', () => {
  for (let n = 1; n <= 4; n++) {
    const total = 1 << n, k = (1 << (n - 1)) + 1;
    // recorrer todas las familias de k subconjuntos
    const rec = (desde, elegidos) => {
      if (elegidos.length === k) { assert.ok(elegidos.some((a, i) => elegidos.some((b, j) => i < j && (a & b) === 0)), `n = ${n}`); return; }
      for (let s = desde; s < total; s++) rec(s + 1, [...elegidos, s]);
    };
    rec(0, []);
  }
});

test('TC-2 2025-26 · p2: la suma de las sumas alternantes de todos los subconjuntos de Nₙ es n·2ⁿ⁻¹', () => {
  for (let n = 1; n <= 12; n++) {
    let t = 0;
    for (let m = 0; m < 1 << n; m++) {
      const S = []; for (let i = n; i >= 1; i--) if (m >> (i - 1) & 1) S.push(i);
      t += S.reduce((s, x, i) => s + (i % 2 ? -x : x), 0);
    }
    assert.equal(sumaAlternante(n), t, `n = ${n}`);
    assert.equal(t, n * 2 ** (n - 1));
  }
});

test('TC-2 2025-26 · p3: subconjuntos de N₁₂ con a lo sumo un elemento en cada tres consecutivos: 129', () => {
  for (let n = 1; n <= 16; n++) {
    let c = 0;
    for (let m = 0; m < 1 << n; m++) { let ok = true; for (let i = 0; i + 2 < n && ok; i++) if (((m >> i) & 1) + ((m >> (i + 1)) & 1) + ((m >> (i + 2)) & 1) > 1) ok = false; if (n === 2 && (m & 1) && (m & 2)) ok = false; if (ok) c++; }
    assert.equal(sinDosEnTres(n), c, `n = ${n}`);
  }
  assert.equal(sinDosEnTres(12), 129);
});

// ---------------------------------------------------------------- fase 4: sin fecha, modelo B, Discreta II, numeración original
test('agrupar: los exámenes sin curso van a un grupo «sin fecha» al final', () => {
  const g = agrupar([{ id: 'x', curso: null, tipo: 'ejercicios' }, { id: 'y', curso: '2006-07', tipo: 'ordinaria' }, { id: 'z', curso: '2026-27', tipo: 'extra' }]);
  assert.deepEqual(g.map((x) => x.curso), ['2026-27', '2006-07', null]);
});

test('agrupar: el filtro «md2» deja solo los de Discreta II', () => {
  const g = agrupar([{ id: 'a', curso: '2025', tipo: 'ordinaria' }, { id: 'b', curso: '2023-24', tipo: 'ordinaria', asignatura: 'II' }], 'md2');
  assert.deepEqual(g.flatMap((x) => x.examenes.map((e) => e.id)), ['b']);
});

test('tituloTarjeta y faltantes: modelo B, hoja de ejercicios y grupo sin fecha', () => {
  assert.equal(tituloTarjeta({ tipo: 'extra', titulo: 'x', modelo: 'B' }), 'Reevaluación · modelo B');
  assert.equal(tituloTarjeta({ tipo: 'ejercicios', titulo: 'Ejercicios extra' }), 'Ejercicios extra');
  assert.deepEqual(faltantes({ curso: null, examenes: [{ tipo: 'ordinaria' }] }), []);
});

test('validarExamen: con numeración original los números solo tienen que crecer', () => {
  const base = { numeracionOriginal: true, preguntas: [1, 5].map((numero, i) => ({ ...prueba1.preguntas[0], id: `p${i + 1}`, numero })) };
  assert.deepEqual(validarExamen(base), []);
  assert.ok(validarExamen({ ...base, preguntas: [...base.preguntas].reverse() }).length);
});

// ---------------------------------------------------------------- Final 2026-27
import { coteja, sumasParciales, permutacionResidual } from '../combinatoria/contenido/examenes/final-2026-27.js';
import { buscarReto, RETOS_EXAMEN } from '../combinatoria/contenido/taller/retos.js';
import { leerTexto, validar as validarMT, correr, comprobar as comprobarMT, textoCinta as textoCintaMT } from '../combinatoria/nucleo/taller.js';

test('Final 2026-27 · p1: el mcd de n¹³ − n para n ≤ 300 es 2730 = 2·3·5·7·13, los primos con p − 1 | 12', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  let g = 0n;
  for (let n = 1n; n <= 300n; n++) g = mcd(g, n ** 13n - n);
  assert.equal(g, 2730n);
  const primos = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
  assert.deepEqual(primos.filter((p) => 12 % (p - 1) === 0), [2, 3, 5, 7, 13]);
  assert.equal(2n ** 13n - 2n, 8190n);
  assert.notEqual((3n ** 13n - 3n) % 9n, 0n, 'n = 3 descarta el 9');
});

test('Final 2026-27 · p2: 3960 tiene 16 divisores de tres cifras (los de su pareja entre 4 y 39) y hay 884 que no lo son', () => {
  const div = [...Array(3960).keys()].map((i) => i + 1).filter((d) => 3960 % d === 0);
  assert.equal(div.length, 48);
  const tres = div.filter((d) => d >= 100 && d <= 999);
  assert.equal(tres.length, 16);
  assert.equal(div.filter((e) => e >= 4 && e <= 39).length, 16);
  assert.deepEqual(tres.map((d) => 3960 / d).sort((a, b) => a - b), div.filter((e) => e >= 4 && e <= 39));
  assert.equal(900 - tres.length, 884);
});

test('Final 2026-27 · p3: la permutación existe exactamente para n = 1 y n par (fuerza bruta hasta 9; construcción hasta 80)', () => {
  const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
  const sirve = (p, n) => new Set(sumasParciales(p).map((s) => s % n)).size === n;
  for (let n = 1; n <= 9; n++) {
    const existe = perms([...Array(n).keys()].map((i) => i + 1)).some((p) => sirve(p, n));
    assert.equal(existe, n === 1 || n % 2 === 0, `n = ${n}`);
  }
  for (let n = 2; n <= 80; n += 2) {
    const p = permutacionResidual(n);
    assert.deepEqual([...p].sort((a, b) => a - b), [...Array(n).keys()].map((i) => i + 1));
    assert.ok(sirve(p, n), `construcción n = ${n}`);
  }
  assert.deepEqual(permutacionResidual(6), [6, 1, 4, 3, 2, 5]);
});

test('Final 2026-27 · p4: todo K6 bicolor tiene un triángulo de un color (las 2¹⁵ coloraciones)', () => {
  const aristas = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) aristas.push([i, j]);
  const idx = (i, j) => aristas.findIndex(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j));
  for (let m = 0; m < 1 << 15; m++) {
    const c = (i, j) => (m >> idx(i, j)) & 1;
    let hay = false;
    for (let a = 0; a < 6 && !hay; a++) for (let b = a + 1; b < 6 && !hay; b++) for (let d = b + 1; d < 6 && !hay; d++) hay = c(a, b) === c(a, d) && c(a, b) === c(b, d);
    assert.ok(hay, `coloración ${m}`);
  }
  assert.equal(Math.ceil(16 / 3), 6);
});

test('Final 2026-27 · p5: la máquina del cotejo decide E|w igual que el cotejador, y rechaza las entradas mal formadas', () => {
  const r = buscarReto('ex-cotejo');
  assert.ok(r && RETOS_EXAMEN.includes(r));
  const M = leerTexto(r.referencia).maquina;
  assert.deepEqual(validarMT(M), []);
  const sobre = (alf, n) => { const out = ['']; for (let k = 1; k <= n; k++) for (let i = 0; i < alf.length ** k; i++) { let s = '', x = i; for (let j = 0; j < k; j++) { s = alf[x % alf.length] + s; x = Math.floor(x / alf.length); } out.push(s); } return out; };
  // todas las cadenas sobre {0,1,?,*,|} hasta largo 6: bien y mal formadas
  for (const s of sobre('01?*|', 6)) {
    const partes = s.split('|');
    const bien = partes.length === 2 && /^[01?]*\*?[01?]*$/.test(partes[0]) && /^[01]*$/.test(partes[1]);
    const esperado = bien && coteja(partes[0], partes[1]);
    assert.equal(correr(M, s).fin === 'acepta', esperado, `«${s}»`);
  }
  assert.ok(coteja('1?*0', '10110'));
  assert.equal(comprobarMT(r, M).fallo, null);
});

test('Final 2026-27 · p6: el decisor de C termina siempre y no encuentra contraejemplos hasta 20 000', async () => {
  const { enC } = await import('../combinatoria/contenido/examenes/final-2026-27.js');
  for (let n = 0; n <= 20000; n++) assert.equal(enC(n), false, `n = ${n}`);
});

// ---------------------------------------------------------------- Extraordinario 2026-27
import { cifrasImpares, sumaCoprimos as sumaCoprimos2627, repartosAscensor } from '../combinatoria/contenido/examenes/extra-2026-27.js';

test('Extra 2026-27 · p1: para n ≤ 40 hay un número de n cifras impares múltiplo de 5ⁿ, y la construcción lo da', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => cifrasImpares(n)), [5n, 75n, 375n, 9375n, 59375n]);
  for (let n = 1; n <= 40; n++) {
    const x = cifrasImpares(n), s = x.toString();
    assert.equal(s.length, n);
    assert.ok(/^[13579]+$/.test(s), s);
    assert.equal(x % 5n ** BigInt(n), 0n);
  }
});

test('Extra 2026-27 · p2: Σ i ≤ 2n con (i, n) = 1 es 2n·k(n) para 2 ≤ n ≤ 400', () => {
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  for (let n = 2; n <= 400; n++) {
    let k = 0; for (let i = 1; i < n; i++) if (mcd(i, n) === 1) k++;
    assert.equal(sumaCoprimos2627(n), 2 * n * k, `n = ${n}`);
    let s = 0; for (let i = 1; i <= 2 * n; i++) if (mcd(i, n) === 1) s += i;
    assert.equal(s, 2 * n * k);
  }
});

test('Extra 2026-27 · p3: 8 personas en 4 pisos, cada piso con alguien: 40824 (y 65536 sin esa condición)', () => {
  let sobre = 0;
  for (let m = 0; m < 4 ** 8; m++) { const pisos = new Set(); let x = m; for (let i = 0; i < 8; i++) { pisos.add(x % 4); x = Math.floor(x / 4); } if (pisos.size === 4) sobre++; }
  assert.equal(sobre, 40824);
  assert.equal(4 ** 8 - 4 * 3 ** 8 + 6 * 2 ** 8 - 4, 40824);
  assert.equal(repartosAscensor(8, 4), 40824);
  assert.equal(24 * 1701, 40824);
});

test('Extra 2026-27 · p4: cadenas ternarias con algún 2, por la posición del primero: Σ 2ʲ 3ⁿ⁻¹⁻ʲ = 3ⁿ − 2ⁿ', () => {
  for (let n = 1; n <= 8; n++) {
    const porPrimero = Array(n).fill(0);
    for (let m = 0; m < 3 ** n; m++) { let x = m; const s = []; for (let i = 0; i < n; i++) { s.push(x % 3); x = Math.floor(x / 3); } const j = s.indexOf(2); if (j >= 0) porPrimero[j]++; }
    porPrimero.forEach((c, j) => assert.equal(c, 2 ** j * 3 ** (n - 1 - j), `n = ${n}, j = ${j}`));
    assert.equal(porPrimero.reduce((a, b) => a + b, 0), 3 ** n - 2 ** n);
  }
});

test('Extra 2026-27 · p5: la máquina 1ⁿ# → 1ⁿ|⟨n⟩₂# tiene a lo sumo 11 estados y acierta para n ≤ 70', () => {
  const r = buscarReto('ex-unario-binario');
  const M = leerTexto(r.referencia).maquina;
  assert.deepEqual(validarMT(M), []);
  assert.ok(new Set(M.reglas.flatMap((x) => [x.q, x.a])).size <= 11);
  for (let n = 0; n <= 70; n++) {
    const res = correr(M, '1'.repeat(n) + '#');
    assert.equal(res.fin, 'acepta');
    const cinta = typeof res.cinta === 'string' ? res.cinta : textoCintaMT(res.cinta);
    assert.equal(cinta.replace(/^[□_ ]+|[□_ ]+$/g, ''), `${'1'.repeat(n)}|${n.toString(2)}#`, `n = ${n}`);
  }
  assert.equal(comprobarMT(r, M).fallo, null);
});

// ---------------------------------------------------------------- Extraordinario 2025 · modelo B
import { cadenasSinAB, comiteDosOpciones } from '../combinatoria/contenido/examenes/extra-2025-b.js';

test('Extra 2025 B · p1: 3ᵃ + 1 = 2ᵇ solo con (0, 1) y (1, 2) para a, b ≤ 80; 3ᵃ + 1 deja 2 o 4 entre 8', () => {
  const sol = [];
  for (let a = 0n; a <= 80n; a++) for (let b = 0n; b <= 130n; b++) if (3n ** a + 1n === 2n ** b) sol.push([Number(a), Number(b)]);
  assert.deepEqual(sol, [[0, 1], [1, 2]]);
  for (let a = 0n; a <= 40n; a++) assert.ok([2n, 4n].includes((3n ** a + 1n) % 8n));
});

test('Extra 2025 B · p2: si φ(n) | n − 1 entonces n es libre de cuadrados (n ≤ 100 000)', () => {
  const N = 100000, phi = Array.from({ length: N + 1 }, (_, i) => i);
  for (let p = 2; p <= N; p++) if (phi[p] === p) for (let m = p; m <= N; m += p) phi[m] -= phi[m] / p;
  for (let n = 1; n <= N; n++) if ((n - 1) % phi[n] === 0) for (let d = 2; d * d <= n; d++) assert.notEqual(n % (d * d), 0, `n = ${n}`);
});

test('Extra 2025 B · p3: cadenas sobre {a, b, c} sin «ab», por fuerza bruta, siguen sₙ = 3sₙ₋₁ − sₙ₋₂', () => {
  for (let n = 0; n <= 9; n++) {
    let c = 0;
    for (let m = 0; m < 3 ** n; m++) { let s = '', x = m; for (let i = 0; i < n; i++) { s += 'abc'[x % 3]; x = Math.floor(x / 3); } if (!s.includes('ab')) c++; }
    assert.equal(cadenasSinAB(n), c, `n = ${n}`);
  }
  assert.deepEqual([0, 1, 2, 3, 4].map(cadenasSinAB), [1, 3, 8, 21, 55]);
});

test('Extra 2025 B · p4: Σ 2ᵏ C(n, k) k = 2n·3ⁿ⁻¹, y cuenta comités con líder y dos opciones por miembro', () => {
  const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
  for (let n = 1; n <= 14; n++) {
    let suma = 0; for (let k = 1; k <= n; k++) suma += 2 ** k * C(n, k) * k;
    assert.equal(suma, 2 * n * 3 ** (n - 1));
    assert.equal(comiteDosOpciones(n), suma);
  }
});

test('Extra 2025 B · p5: x₁ + x₂ + x₃ + x₄ = 26 con exactamente dos > 5: 2160 = 6 · 360', () => {
  let c = 0;
  for (let a = 0; a <= 26; a++) for (let b = 0; a + b <= 26; b++) for (let d = 0; a + b + d <= 26; d++) { const e = 26 - a - b - d; if ([a, b, d, e].filter((x) => x > 5).length === 2) c++; }
  assert.equal(c, 2160);
  assert.equal(680 - 2 * 165 + 10, 360);
});

// ---------------------------------------------------------------- Prueba Final 2025 · modelo B
import { palabrasEspeciales, distanciaRepetida } from '../combinatoria/contenido/examenes/final-2025-b.js';

test('Final 2025 B · p1: a³ ≡ a (mod 6) y 2018²⁰¹⁸ deja resto 4 entre 6; una secuencia de prueba lo confirma', () => {
  for (let a = 0; a <= 2000; a++) assert.equal((a ** 3 - a) % 6, 0);
  let r = 1n; for (let i = 0; i < 2018; i++) r = (r * 2018n) % 6n;
  assert.equal(r, 4n);
  // una secuencia estrictamente creciente concreta: 1, 2, …, 2017 y lo que falte
  const N = 2018n ** 2018n, base = (2017n * 2018n) / 2n, ultimo = N - base;
  let cubos = 0n; for (let a = 1n; a <= 2017n; a++) cubos += a ** 3n;
  assert.equal((cubos + ultimo ** 3n) % 6n, 4n);
});

test('Final 2025 B · p2: el mayor n con n + 10 | n³ + 100 es 890 (n ≤ 200 000)', () => {
  let mayor = 0; for (let n = 1; n <= 200000; n++) if ((BigInt(n) ** 3n + 100n) % BigInt(n + 10) === 0n) mayor = n;
  assert.equal(mayor, 890);
});

test('Final 2025 B · p3: los divisores de 2004²⁰⁰⁴ con exactamente 2004 divisores son 54', () => {
  let c = 0;
  for (let x = 1; x <= 2004; x++) if (2004 % x === 0) for (let y = 1; y <= 2004 / x; y++) if ((2004 / x) % y === 0) { const z = 2004 / x / y; if (x - 1 <= 4008 && y - 1 <= 2004 && z - 1 <= 2004) c++; }
  assert.equal(c, 54);
  assert.equal(2 ** 2 * 3 * 167, 2004);
});

test('Final 2025 B · p4: palabras de largo 7: 192 con «justo después» y 21 con «en algún lugar después»', () => {
  let justo = 0, luego = 0;
  for (let m = 0; m < 3 ** 7; m++) {
    let s = '', x = m; for (let i = 0; i < 7; i++) { s += 'abc'[x % 3]; x = Math.floor(x / 3); }
    if (!/ab|bc|ca/.test(s)) justo++;
    if (!/a.*b|b.*c|c.*a/.test(s)) luego++;
  }
  assert.equal(justo, 192); assert.equal(luego, 21);
  assert.equal(palabrasEspeciales(7), 192);
});

test('Final 2025 B · p5: en cada bloque de k + 1 posiciones hay una repetición a distancia ≤ k', () => {
  let semilla = 7; const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let k = 1; k <= 6; k++) for (let prueba = 0; prueba < 200; prueba++) {
    const bloque = Array.from({ length: k + 1 }, () => Math.floor(azar() * k));
    const t = distanciaRepetida(bloque);
    assert.ok(t >= 1 && t <= k);
    assert.ok(bloque.some((c, i) => i + t < bloque.length && bloque[i + t] === c));
  }
});

// ---------------------------------------------------------------- Final 2006-07
import { listas0607 } from '../combinatoria/contenido/examenes/final-2006-07.js';

test('Final 2006-07 · p1: 43 | 7ᵖ − 6ᵖ − 1 para los primos 5 ≤ p < 3000, y (a + b)ᵖ ≡ aᵖ + bᵖ', () => {
  const pot = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; };
  const primo = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
  for (let p = 5; p < 3000; p++) if (primo(p)) assert.equal((pot(7n, BigInt(p), 43n) - pot(6n, BigInt(p), 43n) - 1n + 86n) % 43n, 0n, `p = ${p}`);
  for (const p of [2, 3, 5, 7, 11, 13]) for (let a = -10; a <= 20; a++) for (let b = -10; b <= 20; b++) {
    const P = BigInt(p), m = (x) => ((x % P) + P) % P;
    assert.equal(m((BigInt(a) + BigInt(b)) ** P), m(BigInt(a) ** P + BigInt(b) ** P));
  }
});

test('Final 2006-07 · p2: listas de k números entre 0 y n, por fuerza bruta (n ≤ 5)', () => {
  const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
  const fact = (x) => (x <= 1 ? 1 : x * fact(x - 1));
  for (let n = 1; n <= 5; n++) for (let k = 1; k <= n; k++) {
    let total = 0, rep = 0, noCrece = 0, decrece = 0, menor = 0;
    for (let m = 0; m < (n + 1) ** k; m++) {
      const l = []; let x = m; for (let i = 0; i < k; i++) { l.push(x % (n + 1)); x = Math.floor(x / (n + 1)); }
      total++;
      if (new Set(l).size < k) rep++;
      if (l.every((v, i) => i === 0 || l[i - 1] >= v)) noCrece++;
      if (l.every((v, i) => i === 0 || l[i - 1] > v)) decrece++;
      if (l.reduce((a, b) => a + b, 0) < n) menor++;
    }
    const f = listas0607(n, k);
    assert.deepEqual([total, rep, noCrece, decrece, menor], [f.total, f.repetidas, f.noCrecientes, f.decrecientes, f.sumaMenor], `n = ${n}, k = ${k}`);
    assert.equal(f.repetidas, (n + 1) ** k - fact(n + 1) / fact(n + 1 - k));
    assert.equal(f.sumaMenor, C(n + k - 1, k));
    assert.notEqual(f.sumaMenor, C(n + k + 1, k + 1), 'la respuesta a mano de la d) es C(n + k + 1, k + 1): falla');
  }
});

test('Final 2006-07 · p3: 3 × n con losas 1 × 2: 4aₙ₋₂ − aₙ₋₄ (la respuesta a mano 3aₙ₋₂ + 2aₙ₋₄ da 39 con n = 6)', () => {
  const a = [1, 0, 3, 0]; for (let n = 4; n <= 14; n++) a.push(4 * a[n - 2] - a[n - 4]);
  assert.deepEqual(a.slice(0, 13), [1, 0, 3, 0, 11, 0, 41, 0, 153, 0, 571, 0, 2131]);
  for (let m = 0; m <= 6; m++) assert.equal(domino3(m), a[2 * m]);
  assert.equal(3 * a[4] + 2 * a[2], 39);
});

test('Final 2006-07 · p4: los subgrupos de los grupos cíclicos ℤₙ (n ≤ 12) son todos cíclicos', () => {
  for (let n = 1; n <= 12; n++) for (let m = 0; m < 1 << n; m++) {
    if (!(m & 1)) continue; // contiene al 0
    const H = [...Array(n).keys()].filter((x) => (m >> x) & 1);
    if (!H.every((x) => H.every((y) => (m >> ((x + y) % n)) & 1))) continue; // cerrado bajo la suma (finito: basta)
    assert.ok(H.some((g) => H.every((x) => [...Array(n).keys()].some((t) => (t * g) % n === x))), `n = ${n}, H = ${H}`);
  }
});

test('Final 2006-07 · p5: 12 divide al producto de las diferencias, y k^(n−k) también (n ≤ 7)', () => {
  let s = 11; const azar = () => (s = (s * 1103515245 + 12345) % 2147483648) % 60 - 30;
  for (let prueba = 0; prueba < 3000; prueba++) {
    const n = 4 + (prueba % 4), a = Array.from({ length: n }, azar);
    let prod = 1n; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) prod *= BigInt(a[j] - a[i]);
    if (n === 4) assert.equal(prod % 12n, 0n);
    for (let k = 2; k <= n - 1; k++) assert.equal(prod % BigInt(k) ** BigInt(n - k), 0n, `${a}, k = ${k}`);
  }
});

// ---------------------------------------------------------------- Ejercicios extra
import { BEZOUT3 } from '../combinatoria/contenido/examenes/ejercicios-extra.js';

const potmX = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; };
const esPrimoX = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

test('Ejercicios extra · 1: el único primo suma y diferencia de dos primos (p < 50 000) es 5', () => {
  const sirven = [];
  for (let p = 2; p < 50000; p++) {
    if (!esPrimoX(p)) continue;
    let suma = false; for (let q = 2; q <= p / 2 && !suma; q++) suma = esPrimoX(q) && esPrimoX(p - q);
    let dif = false; for (let s = 2; s < 60 && !dif; s++) dif = esPrimoX(s) && esPrimoX(p + s);
    if (suma && dif) sirven.push(p);
  }
  assert.deepEqual(sirven, [5]);
});

test('Ejercicios extra · 2: con x = 2n − 1, n divide a x + 1, xˣ + 1 y x^(xˣ) + 1 (n ≤ 40)', () => {
  for (let n = 1n; n <= 40n; n++) {
    const x = 2n * n - 1n;
    assert.equal((x + 1n) % n, 0n);
    assert.equal((potmX(x, x, n) + 1n) % n, 0n);
    assert.equal((potmX(x, x ** x, n) + 1n) % n, 0n);
  }
});

test('Ejercicios extra · 3: 20801 = 11 · 31 · 61 divide a 20¹⁵ − 1', () => {
  assert.equal(11 * 31 * 61, 20801);
  assert.equal((20n ** 15n - 1n) % 20801n, 0n);
  for (const p of [11n, 31n, 61n]) assert.equal(potmX(20n, 15n, p), 1n);
});

test('Ejercicios extra · 4: 495 | 273x49y5 solo con x = 7, y = 8', () => {
  const sol = [];
  for (let x = 0; x <= 9; x++) for (let y = 0; y <= 9; y++) if (Number(`273${x}49${y}5`) % 495 === 0) sol.push([x, y]);
  assert.deepEqual(sol, [[7, 8]]);
});

test('Ejercicios extra · 5: 2ⁿ⁺² | a^(2ⁿ) − 1 para a impar (a < 200, n ≤ 8)', () => {
  for (let a = 1n; a < 200n; a += 2n) for (let n = 1n; n <= 8n; n++) assert.equal(potmX(a, 2n ** n, 2n ** (n + 2n)), 1n);
});

test('Ejercicios extra · 6: 9^(9⁹) termina en 89', () => {
  assert.equal(potmX(9n, 9n ** 9n, 100n), 89n);
  assert.equal(potmX(9n, 10n, 100n), 1n);
});

test('Ejercicios extra · 7: (198, 288, 512) = 2 = 198x + 288y + 512z con los coeficientes de la solución', () => {
  const [x, y, z] = BEZOUT3;
  assert.equal(198 * x + 288 * y + 512 * z, 2);
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  assert.equal(mcd(mcd(198, 288), 512), 2);
});

test('Ejercicios extra · 8: n² + 2ⁿ es compuesto para 1 < n ≤ 300 que no es 6k + 3 (divisible entre 2 o entre 3)', () => {
  for (let n = 2n; n <= 300n; n++) {
    if (n % 6n === 3n) continue;
    const v = n * n + 2n ** n;
    assert.ok(v % 2n === 0n || v % 3n === 0n, `n = ${n}`);
    assert.ok(v > 3n);
  }
});

// ---------------------------------------------------------------- Discreta II: las máquinas de las soluciones
const sobreAlf = (alf, n) => { const out = ['']; let capa = ['']; for (let k = 1; k <= n; k++) { capa = capa.flatMap((s) => [...alf].map((c) => s + c)); out.push(...capa); } return out; };
const cintaFinal = (res) => (typeof res.cinta === 'string' ? res.cinta : textoCintaMT(res.cinta)).replace(/^[□_ ]+|[□_ ]+$/g, '');

for (const [id, maxEstados] of [['ex-modales', 30], ['ex-potencia-2', 20], ['ex-doble-dolar', 12], ['ex-potencias-0', 12]]) {
  test(`Discreta II · la máquina ${id} pasa todas sus pruebas del taller`, () => {
    const r = buscarReto(id);
    assert.ok(r, id);
    const M = leerTexto(r.referencia).maquina;
    assert.deepEqual(validarMT(M), []);
    assert.ok(new Set(M.reglas.flatMap((x) => [x.q, x.a])).size <= maxEstados);
    const c = comprobarMT(r, M);
    assert.equal(c.fallo, null, JSON.stringify(c.fallo));
  });
}

test('Discreta II · modales: por fuerza bruta contra el conteo, para todas las cadenas sobre {a, b, c} de largo ≤ 7', () => {
  const M = leerTexto(buscarReto('ex-modales').referencia).maquina;
  for (const w of sobreAlf('abc', 7)) {
    const cuenta = [...'abc'].map((l) => [...w].filter((c) => c === l).length), max = Math.max(...cuenta);
    const esperado = max === 0 ? '' : [...'abc'].filter((l, i) => cuenta[i] === max).join('');
    const res = correr(M, w);
    assert.equal(res.fin, 'acepta', w);
    assert.equal(cintaFinal(res), esperado, `«${w}»`);
  }
});

test('Discreta II · 0^(2ⁿ) con n ≥ 1: acepta exactamente los largos 2, 4, 8, … (hasta 130)', () => {
  const M = leerTexto(buscarReto('ex-potencias-0').referencia).maquina;
  for (let n = 0; n <= 130; n++) assert.equal(correr(M, '0'.repeat(n)).fin === 'acepta', n >= 2 && (n & (n - 1)) === 0, `largo ${n}`);
});

import { conParidadImpar } from '../combinatoria/contenido/examenes/md2-final-b.js';
test('Discreta II · impar: M para en w ⇔ M\' para en w tras un número impar de transiciones (máquinas al azar)', () => {
  let s = 3; const azar = (k) => (s = (s * 1103515245 + 12345) % 2147483648) % k;
  for (let prueba = 0; prueba < 400; prueba++) {
    const estados = ['q0', 'q1', 'q2'], simb = ['0', '1', '□'], reglas = [];
    for (const q of estados) for (const l of simb) if (azar(4)) reglas.push({ q, lee: l, a: estados[azar(3)], escribe: simb[azar(3)], mueve: [-1, 0, 1][azar(3)] });
    const M = { inicial: 'q0', finales: [], reglas };
    const w = ['', '0', '1', '01', '110'][prueba % 5];
    const r1 = correr(M, w, { max: 3000 }), r2 = correr(conParidadImpar(M), w, { max: 6100 });
    assert.equal(r1.fin !== 'limite', r2.fin !== 'limite', `prueba ${prueba}`);
    if (r2.fin !== 'limite') assert.equal(r2.pasos % 2, 1, `prueba ${prueba}: ${r2.pasos} pasos`);
  }
});

test('Final 2025 · opcional: sin exigir n par, solo n = 2 y n = 3; y el k de cada caso da un múltiplo (n ≤ 3000)', async () => {
  const ex = (await import('../combinatoria/contenido/examenes/final-2025.js')).default;
  const op = ex.preguntas.find((p) => p.opcional);
  assert.ok(op && op.numero === 6, 'la pregunta opcional existe');
  const pr = (n) => { if (n < 2n) return false; for (let d = 2n; d * d <= n; d++) if (n % d === 0n) return false; return true; };
  const ok = []; for (let n = 2n; n <= 120n; n++) { let b = true; for (let k = 2n; k <= n && b; k++) b = pr((1n << k) * n - 1n); if (b) ok.push(Number(n)); }
  assert.deepEqual(ok, [2, 3]);
  for (let n = 4n; n <= 3000n; n++) {
    let m = n - 1n; while (m % 2n === 0n) m /= 2n;
    let p, k;
    if (m > 1n) { p = 3n; while (m % p !== 0n) p += 2n; k = p - 1n; } // un primo impar de n − 1
    else { const e = BigInt((n - 1n).toString(2).length - 1); if (e % 2n === 0n) { p = 3n; k = 3n; } else { p = 5n; k = n % 5n === 4n ? 2n : 5n; } }
    assert.ok(k >= 2n && k <= n, `n = ${n}`);
    const v = (1n << k) * n - 1n;
    assert.equal(v % p, 0n, `n = ${n}`); assert.ok(v > p);
  }
});
