// Generadores de las entradas con que se comprueba cada reto.

/** Todas las cadenas sobre el alfabeto, de largo 0 a n (por largo y luego en orden). */
export function todas(alfabeto, n, { vacia = true } = {}) {
  const out = vacia ? [''] : [];
  let nivel = [''];
  for (let l = 1; l <= n; l++) { nivel = nivel.flatMap((w) => [...alfabeto].map((a) => w + a)); out.push(...nivel); }
  return out;
}

/** Los números de lo a hi escritos en base b, sin ceros a la izquierda (el cero es «0»). */
export const numeros = (lo, hi, b = 10) => Array.from({ length: hi - lo + 1 }, (_, i) => (lo + i).toString(b));

/** Todas las parejas (x, y) con 0 ≤ x, y ≤ n (o con la condición dada), como «x<sep>y». */
export function parejas(n, fmt, cond = () => true, m = n) {
  const out = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= m; y++) if (cond(x, y)) out.push(fmt(x, y));
  return out;
}

export const unario = (n) => '1'.repeat(n);
