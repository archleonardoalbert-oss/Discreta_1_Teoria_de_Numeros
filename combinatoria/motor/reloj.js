// El reloj de n horas: la imagen de las congruencias. Las horas 0 … n − 1 en círculo, el 0 arriba.
import { CIAN, GRIS, ORO, BLANCO } from './colores.js';
import { circulo, linea, luz, texto } from './primitivas.js';

/** Posición de la hora h (puede ser fraccionaria) en un reloj de n horas. */
export function hora(cx, cy, r, n, h) {
  const ang = (h / n) * Math.PI * 2 - Math.PI / 2;
  return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
}

/**
 * Dibuja el reloj. `aguja` (fraccionaria, en horas) pinta la aguja de oro; `marcar` resalta horas concretas
 * ({ h: color }); `nombre` va debajo. `numeros: false` deja solo las marcas.
 */
export function reloj(P, cx, cy, r, n, { aguja = null, marcar = {}, alfa = 1, nombre = null, numeros = true, tam = null, colorAro = CIAN } = {}) {
  P.push(circulo(cx, cy, r, { color: colorAro, ancho: 1.6, alfa: alfa * 0.8, brillo: 8, relleno: colorAro, alfaRelleno: 0.03 }));
  const t = tam ?? Math.max(11, Math.min(18, (r * 2.4) / n));
  for (let h = 0; h < n; h++) {
    const [x, y] = hora(cx, cy, r, n, h), [xi, yi] = hora(cx, cy, r - 8, n, h), m = marcar[h];
    P.push(linea([x, y], [xi, yi], { color: m ?? GRIS, ancho: m ? 2.4 : 1.2, alfa: alfa * (m ? 1 : 0.7), brillo: m ? 10 : 0 }));
    if (numeros) { const [xn, yn] = hora(cx, cy, r - 8 - t * 0.9, n, h); P.push(texto(xn, yn, String(h), { tam: t, color: m ?? GRIS, alfa: alfa * (m ? 1 : 0.85), brillo: m ? 6 : 0 })); }
  }
  if (aguja != null) {
    const [x, y] = hora(cx, cy, r * 0.62, n, aguja);
    P.push(linea([cx, cy], [x, y], { color: ORO, ancho: 3, alfa, brillo: 14 }));
    P.push(luz(cx, cy, { r: 4, color: ORO, alfa, brillo: 10 }));
  }
  if (nombre) P.push(texto(cx, cy + r + 22, nombre, { tam: 15, color: CIAN, alfa }));
}
