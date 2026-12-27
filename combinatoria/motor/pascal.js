// El triángulo de Pascal: sus números y dónde se dibuja cada casilla.
const T = [[1]];
/** n sobre k, exacto hasta la fila 50. */
export const C = (n, k) => { if (k < 0 || k > n) return 0; while (T.length <= n) { const a = T[T.length - 1]; T.push(Array.from({ length: a.length + 1 }, (_, i) => (a[i - 1] ?? 0) + (a[i] ?? 0))); } return T[n][k]; };
/** Un triángulo con la cima en (cx, y0): devuelve el sitio de la casilla (n, k). */
export const triangulo = (cx, y0, dx, dy) => (n, k) => [cx + (k - n / 2) * dx, y0 + n * dy];
