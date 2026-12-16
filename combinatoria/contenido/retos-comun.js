// Utilidades para los retos de varios casos: azar con el rng que se pasa, y la aritmética para comprobar por fuerza bruta.
export const entero = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const uno = (rng, xs) => xs[Math.floor(rng() * xs.length)];
export const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const mcm = (a, b) => (a && b ? Math.abs(a * b) / mcd(a, b) : 0);
export const mod = (a, n) => ((a % n) + n) % n;
export const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export const menorPrimo = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
export const divisores = (n) => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
export const factorizar = (n) => { const f = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) f.push([p, e]); } if (n > 1) f.push([n, 1]); return f; };
export const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
export const factorial = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
export const potMod = (b, e, m) => { let r = 1n, x = BigInt(mod(b, m)); let k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) r = (r * x) % M; x = (x * x) % M; k >>= 1n; } return Number(r); };
export const phi = (n) => { let r = 0; for (let k = 1; k <= n; k++) if (mcd(k, n) === 1) r++; return r; };
/** Escribe un entero para KaTeX con los negativos entre paréntesis cuando hace falta. */
export const par = (x) => (x < 0 ? `(${x})` : `${x}`);
/** Primos menores o iguales que n. */
export const primosHasta = (n) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 2).filter(esPrimo);
