// Las cuentas de la teoría de números: las escenas las dibujan y las pruebas las comprueban por fuerza bruta.

export const mod = (a, n) => ((a % n) + n) % n;

export function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/** Las filas del algoritmo de Euclides: a = b·q + r, hasta que r = 0. */
export function euclides(a, b) {
  const out = [];
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const q = Math.floor(a / b), r = a % b; out.push({ a, b, q, r }); [a, b] = [b, r]; }
  return out;
}

/** Bézout: d = mcd(a, b) y enteros x, y con a·x + b·y = d. */
export function bezout(a, b) {
  let [r0, r1, x0, x1, y0, y1] = [a, b, 1, 0, 0, 1];
  while (r1) { const q = Math.trunc(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [x0, x1] = [x1, x0 - q * x1]; [y0, y1] = [y1, y0 - q * y1]; }
  return r0 < 0 ? { d: -r0, x: -x0, y: -y0 } : { d: r0, x: x0, y: y0 };
}

export function esPrimo(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }

/** Descomposición canónica: [[p, e], …] con los primos en orden. */
export function factorizar(n) {
  const out = [];
  for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) out.push([p, e]); }
  if (n > 1) out.push([n, 1]);
  return out;
}

export const phi = (n) => factorizar(n).reduce((s, [p, e]) => s * (p - 1) * p ** (e - 1), 1);

export function inverso(a, n) { const { d, x } = bezout(mod(a, n), n); return d === 1 ? mod(x, n) : null; }

/** ax + by = c: una solución y el paso entre soluciones, o null si no hay. */
export function diofantica(a, b, c) {
  const { d, x, y } = bezout(a, b);
  if (c % d) return null;
  return { x0: x * (c / d), y0: y * (c / d), dx: b / d, dy: -a / d };
}

/** Las «llaves» de la Conferencia 5: pⱼsⱼ, que vale 1 módulo nⱼ y 0 módulo los demás. */
export function llavesChinas(modulos) {
  const M = modulos.reduce((s, n) => s * n, 1);
  return modulos.map((n) => { const p = M / n; return mod(p * inverso(p, n), M); });
}

/** La única solución módulo M = n₁ ⋯ nₖ, o null si los módulos no son coprimos dos a dos. */
export function restoChino(restos, modulos) {
  for (let i = 0; i < modulos.length; i++) for (let j = i + 1; j < modulos.length; j++) if (mcd(modulos[i], modulos[j]) !== 1) return null;
  const M = modulos.reduce((s, n) => s * n, 1), L = llavesChinas(modulos);
  return { x: mod(restos.reduce((s, a, i) => s + a * L[i], 0), M), M };
}

/** Las casillas (t mod m, t mod n) para t = 0 … mn − 1: el recorrido en diagonal de la rejilla. */
export const recorridoChino = (m, n) => Array.from({ length: m * n }, (_, t) => [t % m, t % n]);

/** Los múltiplos a, 2a, …, (p − 1)a reducidos módulo p. */
export const barajaFermat = (a, p) => Array.from({ length: p - 1 }, (_, k) => mod((k + 1) * a, p));
