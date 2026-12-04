// Lo que dibuja una escena, en píxeles lógicos del lienzo (W × H). Son datos puros: las pruebas los inspeccionan
// sin navegador y el renderizador los dibuja en orden.

/** Una persona, un elemento: una luz con su letra. */
export const orbe = (x, y, letra, op = {}) => ({ tipo: 'orbe', x, y, letra, ...op });
/** Un punto de luz sin letra. */
export const luz = (x, y, op = {}) => ({ tipo: 'luz', x, y, ...op });
export const linea = (de, a, op = {}) => ({ tipo: 'linea', de, a, ...op });
/** Una polilínea; `hasta` la deja a medio trazar, terminando justo en su punta. */
export const trazo = (puntos, op = {}) => ({ tipo: 'trazo', puntos, ...op });
export const caja = (x, y, w, h, op = {}) => ({ tipo: 'caja', x, y, w, h, ...op });
export const circulo = (x, y, r, op = {}) => ({ tipo: 'circulo', x, y, r, ...op });
export const poligono = (puntos, op = {}) => ({ tipo: 'poligono', puntos, ...op });
/** Texto llano, dibujado en el lienzo. */
export const texto = (x, y, t, op = {}) => ({ tipo: 'texto', x, y, t, ...op });
/** Fórmula KaTeX en la capa de encima. `clave` la identifica entre cuadros para no volver a componerla. */
export const tex = (x, y, t, op = {}) => ({ tipo: 'tex', x, y, t, ...op });

/** Arco de x1 a x2 por encima (o por debajo, con curva negativa): para unir pares. */
export function arco([x1, y1], [x2, y2], curva = 0.35, n = 40) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / (d || 1), ny = (x2 - x1) / (d || 1);
  const cx = mx + nx * d * curva, cy = my + ny * d * curva, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2]);
  }
  return pts;
}

/** Recorta una polilínea a la fracción `hasta` de su longitud. */
export function recortar(puntos, hasta = 1) {
  if (hasta >= 1) return puntos;
  if (hasta <= 0) return [puntos[0]];
  const lon = [0];
  for (let i = 1; i < puntos.length; i++) lon.push(lon[i - 1] + Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]));
  const meta = lon[lon.length - 1] * hasta, out = [puntos[0]];
  for (let i = 1; i < puntos.length; i++) {
    if (lon[i] < meta) { out.push(puntos[i]); continue; }
    const t = (meta - lon[i - 1]) / (lon[i] - lon[i - 1] || 1);
    out.push([puntos[i - 1][0] + (puntos[i][0] - puntos[i - 1][0]) * t, puntos[i - 1][1] + (puntos[i][1] - puntos[i - 1][1]) * t]);
    break;
  }
  return out;
}

/** Caja que ocupa cada primitiva con texto, aproximada: la usan las pruebas para detectar textos fuera del lienzo. */
export function cajaAprox(q) {
  const tam = q.tam ?? 16;
  if (q.tipo !== 'texto' && q.tipo !== 'tex') return null;
  const largo = q.tipo === 'texto' ? q.t.length * tam * 0.52 : q.t.replace(/\\[a-z]+|[{}^_]/gi, '').length * tam * 0.55;
  const a = q.ancla ?? 'c', x0 = a === 'l' ? q.x : a === 'r' ? q.x - largo : q.x - largo / 2;
  return { x0, x1: x0 + largo, y0: q.y - tam * 0.7, y1: q.y + tam * 0.7 };
}
