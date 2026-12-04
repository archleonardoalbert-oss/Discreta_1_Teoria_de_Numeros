// La recta numérica con saltos: la imagen de la divisibilidad, la división con resto y los múltiplos.
import { GRIS, ORO, TEXTO } from './colores.js';
import { arco, linea, poligono, texto, trazo } from './primitivas.js';

/** La función que lleva un número a su x en pantalla. */
export const escala = (desde, hasta, x0 = 70, x1 = 1030) => (v) => x0 + ((v - desde) / (hasta - desde)) * (x1 - x0);

/** La recta, con una marca por entero y número cada `cada`. */
export function recta(P, { desde, hasta, y = 400, x0 = 70, x1 = 1030, alfa = 1, cada = 1, tam = 13, resaltar = {} } = {}) {
  const X = escala(desde, hasta, x0, x1);
  P.push(linea([x0 - 14, y], [x1 + 14, y], { color: GRIS, ancho: 1.4, alfa }));
  const paso = Math.max(1, Math.ceil((hasta - desde) / 60));
  for (let v = Math.ceil(desde); v <= hasta; v += paso) {
    const r = resaltar[v];
    P.push(linea([X(v), y - (r ? 8 : 5)], [X(v), y + (r ? 8 : 5)], { color: r ?? GRIS, ancho: r ? 2 : 1, alfa: alfa * (r ? 1 : 0.7) }));
    if (v % cada === 0 || r) P.push(texto(X(v), y + 22, String(v), { tam, color: r ?? GRIS, alfa: alfa * (r ? 1 : 0.85), brillo: r ? 6 : 0 }));
  }
  return X;
}

/** Un salto de `de` a `a` por encima de la recta (por debajo si `abajo`), trazado hasta la fracción t, con su punta. */
export function salto(P, X, de, a, y, { color = ORO, t = 1, alfa = 1, abajo = false, ancho = 2 } = {}) {
  if (t <= 0) return;
  const pts = arco([X(de), y], [X(a), y], (a > de ? -1 : 1) * (abajo ? -0.42 : 0.42), 24), hasta = Math.min(1, t);
  const r = trazo(pts, { color, ancho, alfa, hasta, brillo: 8 });
  P.push(r);
  if (hasta >= 1) { const [px, py] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 4], ang = Math.atan2(py - qy, px - qx); P.push(poligono([[px, py], [px - 9 * Math.cos(ang - 0.45), py - 9 * Math.sin(ang - 0.45)], [px - 9 * Math.cos(ang + 0.45), py - 9 * Math.sin(ang + 0.45)]], { color, alfa })); }
}
