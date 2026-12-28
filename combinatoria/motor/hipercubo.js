// Un cubo de n dimensiones (n ≤ 6) proyectado en la pantalla. Cada vértice es una lista de ceros y unos, y dos vértices
// se unen si se diferencian en una sola cifra. Las cuatro primeras dimensiones giran; la 5.ª y la 6.ª se dibujan como
// copias desplazadas, que es lo que el ojo todavía puede seguir.
const rota = (p, i, j, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[i], y = p[j]; p[i] = c * x - s * y; p[j] = s * x + c * y; };

/** Los bits del vértice v, del primer elemento al último. */
export const bits = (v, n) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1);
/** ¿Son vecinos (difieren en un solo bit)? */
export const vecinos = (u, v) => { const d = u ^ v; return d !== 0 && (d & (d - 1)) === 0; };

/**
 * Posición en pantalla de cada vértice. `giro` = [horizontal, vertical, en la cuarta dimensión]; `dim` (con decimales)
 * hace crecer las dimensiones de una en una: con 3,4 el cubo empieza a separarse en un teseracto.
 */
export function proyectar(n, { cx = 500, cy = 320, r = 150, giro = [0.6, 0.35, 0], dim = n, ancho = 400, alto = 215 } = {}) {
  const P = [];
  for (let v = 0; v < 2 ** n; v++) {
    const b = bits(v, n), q = [0, 0, 0, 0];
    for (let i = 0; i < Math.min(4, n); i++) q[i] = (b[i] ? 1 : -1) * Math.max(0, Math.min(1, dim - i));
    rota(q, 0, 3, giro[2]); rota(q, 1, 2, giro[2] * 0.6); rota(q, 0, 2, giro[0]); rota(q, 1, 2, giro[1]);
    const kw = 4.6 / (4.6 - q[3]), z = q[2] * kw, kz = 7.5 / (7.5 - z);
    let x = cx + q[0] * kw * kz * r, y = cy - q[1] * kw * kz * r;
    if (n > 4) { const a = Math.max(0, Math.min(1, dim - 4)); x += (b[4] ? 1 : -1) * r * 0.42 * a; y += (b[4] ? 1 : -1) * r * 0.2 * a; }
    if (n > 5) { const a = Math.max(0, Math.min(1, dim - 5)); x += (b[5] ? 1 : -1) * r * 0.16 * a; y -= (b[5] ? 1 : -1) * r * 0.5 * a; }
    P.push({ v, b, x, y, z, k: kw * kz });
  }
  // si algún vértice se acerca demasiado al borde, todo el cubo se encoge a la vez
  const f = Math.min(1, ...P.map((p) => Math.min(ancho / Math.max(1, Math.abs(p.x - cx)), alto / Math.max(1, Math.abs(p.y - cy)))));
  if (f < 1) for (const p of P) { p.x = cx + (p.x - cx) * f; p.y = cy + (p.y - cy) * f; }
  return P;
}

/** Las aristas [u, v], con la dimensión que cambia. */
export function aristas(n) { const A = []; for (let v = 0; v < 2 ** n; v++) for (let i = 0; i < n; i++) { const u = v ^ (1 << (n - 1 - i)); if (u > v) A.push([v, u, i]); } return A; }
