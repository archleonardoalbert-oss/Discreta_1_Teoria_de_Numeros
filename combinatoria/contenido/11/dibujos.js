// Piezas de dibujo del Libro XI: máquinas como cajas negras conectadas por cables por los que viajan paquetes de
// datos, lámparas de sí/no y el anillo giratorio de «no responde». Es el lenguaje de los diagramas de Sipser.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, poligono, recortar, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';

/** Una máquina como caja: título arriba y, opcionalmente, una línea de detalle. */
export function maquina(P, x, y, w, h, nombre, { color = CIAN, alfa = 1, detalle = null, brillo = 10, tam = 18, relleno = 0.06, discontinua = false } = {}) {
  P.push(caja(x - w / 2, y - h / 2, w, h, { color, radio: 14, alfa, alfaRelleno: relleno, brillo, ancho: discontinua ? 1.2 : 1.8 }));
  P.push(texto(x, detalle ? y - 10 : y, nombre, { tam, color: BLANCO, alfa, peso: 600 }));
  if (detalle) P.push(texto(x, y + 14, detalle, { tam: 12, color: GRIS, alfa }));
}

/** Un cable con flecha; si se da `t`, un paquete con `etiqueta` viaja por él. */
export function cable(P, puntos, { color = GRIS, alfa = 1, t = null, etiqueta = null, colorPaquete = VIOLETA, ancho = 1.6, tam = 14 } = {}) {
  P.push(trazo(puntos, { color, ancho, alfa }));
  const a = puntos[puntos.length - 1], b = puntos[puntos.length - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
  P.push(poligono([a, [a[0] - 10 * Math.cos(ang - 0.42), a[1] - 10 * Math.sin(ang - 0.42)], [a[0] - 10 * Math.cos(ang + 0.42), a[1] - 10 * Math.sin(ang + 0.42)]], { color, alfa }));
  if (t != null && t > 0 && t < 1) {
    const r = recortar(puntos, t), p = r[r.length - 1];
    P.push(luz(p[0], p[1], { r: 6, color: colorPaquete, alfa, brillo: 18 }));
    if (etiqueta) P.push(texto(p[0], p[1] - 18, etiqueta, { tam, color: colorPaquete, alfa, brillo: 6 }));
  }
}

/** Las dos lámparas de respuesta, una encima de otra: `valor` es 'si', 'no' o null. */
export function lamparas(P, x, y, valor, { alfa = 1, sep = 34, textos = ['sí', 'no'] } = {}) {
  [['si', ORO, textos[0]], ['no', ROJO, textos[1]]].forEach(([v, c, t], i) => {
    const on = valor === v, yy = y + (i - 0.5) * sep;
    P.push(circulo(x, yy, 12, { color: c, alfa: alfa * (on ? 1 : 0.35), relleno: c, alfaRelleno: on ? 0.45 : 0.03, brillo: on ? 22 : 0 }));
    P.push(texto(x + 22, yy, t, { tam: 14, color: c, alfa: alfa * (on ? 1 : 0.5), ancla: 'l' }));
  });
}

/** El anillo de «no se detiene»: luces que giran sin parar, con un contador de pasos que no termina. */
export function giro(P, x, y, t, { alfa = 1, r = 18, color = ROSA, texto: t1 = 'no se detiene' } = {}) {
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + t * 18, cola = ((i - Math.floor(t * 18 * 12 / (Math.PI * 2))) % 12 + 12) % 12;
    P.push(luz(x + Math.cos(ang) * r, y + Math.sin(ang) * r, { r: 2.6, color, alfa: alfa * (0.25 + 0.75 * (i / 12)), brillo: i > 9 ? 10 : 0 }));
  }
  if (t1) P.push(texto(x, y + r + 18, t1, { tam: 12, color, alfa }));
}

/** Un bloque de código monoespaciado, con líneas resaltables. */
export function codigo(P, x, y, lineas, { alfa = 1, tam = 15, resalta = -1, colorResalta = ORO, dy = 22, ancho = 520 } = {}) {
  P.push(caja(x - 14, y - dy, ancho, lineas.length * dy + dy * 0.8, { color: GRIS, radio: 10, alfa: alfa * 0.7, alfaRelleno: 0.05, brillo: 0 }));
  lineas.forEach((l, i) => {
    const yy = y + i * dy, on = i === resalta || (Array.isArray(resalta) && resalta.includes(i));
    if (on) P.push(caja(x - 8, yy - dy / 2 + 1, ancho - 12, dy - 2, { color: colorResalta, radio: 5, alfa, alfaRelleno: 0.12, brillo: 8, ancho: 1 }));
    const esComentario = l.trim().startsWith('#');
    P.push(texto(x, yy, l, { tam, mono: true, color: on ? BLANCO : esComentario ? GRIS : TEXTO, alfa, ancla: 'l' }));
  });
}

/** Un óvalo de conjunto (para Σ*, A, B, regiones del panorama). */
export function ovalo(P, x, y, rx, ry, { color = CIAN, alfa = 1, relleno = 0.04, ancho = 1.6, brillo = 6, etiqueta = null, posEtiqueta = null } = {}) {
  const pts = []; for (let i = 0; i <= 72; i++) { const a = (i / 72) * Math.PI * 2; pts.push([x + rx * Math.cos(a), y + ry * Math.sin(a)]); }
  if (relleno > 0) P.push({ tipo: 'poligono', puntos: pts, color, alfaRelleno: relleno * alfa });
  P.push(trazo(pts, { color, ancho, alfa, brillo }));
  if (etiqueta) { const [ex, ey] = posEtiqueta ?? [x, y - ry - 16]; P.push(texto(ex, ey, etiqueta, { tam: 15, color, alfa })); }
}
