// En el teléfono una escena de 960 de ancho se ve a menos de la mitad y sus etiquetas quedarían a 8 px. Aquí se decide
// cuánto crece cada una: hasta el mínimo legible, y menos si fuera a pisar a otra, a un orbe, a salirse del lienzo o de
// su caja. Se miran de una vez muchos cuadros de la escena para que el tamaño no baile mientras se mueve.

const AIRE = 3, MAXIMO = 2;
export const claveDe = (q) => `${q.tipo}|${tamDe(q)}|${q.peso ?? ''}|${q.mono ? 'm' : ''}`;
const nombre = (q) => `${claveDe(q)}|${q.t.replace(/\d+/g, '#')}`;
const tamDe = (q) => q.tam ?? (q.tipo === 'tex' ? 20 : 16);
const esLetra = (q) => q && (q.tipo === 'texto' || q.tipo === 'tex') && q.t && (q.alfa ?? 1) > 0.05;

/** La caja de una etiqueta de tamaño [w, h] si creciera `f`. */
const cajaDe = (q, [w, h], f) => { const an = q.ancla ?? 'c', x = an === 'l' ? q.x : an === 'r' ? q.x - w * f : q.x - (w * f) / 2; return [x, q.y - (h * f) / 2, x + w * f, q.y + (h * f) / 2]; };
const chocan = (a, b, m = 0) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m;
/** Cuánto de la etiqueta más pequeña tapa la otra: casi todo si una sustituye a la otra, poco si solo se rozan. */
const tapa = (a, b) => (Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))) / Math.max(1, Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])));
const dentro = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];
/** El mayor factor entre 1 y `tope` que cumple `vale` (que se cumple en 1). */
const mayor = (tope, vale) => { if (vale(tope)) return tope; let a = 1, b = tope; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (vale(m)) a = m; else b = m; } return a; };

/** Quita de cada cuadro las etiquetas que van de paso: las que no están en el mismo sitio en el cuadro anterior ni en el siguiente. */
export function sinLasQueVuelan(cuadros) {
  const huella = (q) => `${q.t}|${Math.round(q.x)}|${Math.round(q.y)}`, H = cuadros.map((c) => new Set(c.filter(esLetra).map(huella)));
  return cuadros.map((c, i) => c.filter((q) => !esLetra(q) || H[i - 1]?.has(huella(q)) || H[i + 1]?.has(huella(q))));
}

/**
 * cuadros: listas de primitivas; medir(q) → [ancho, alto] a su tamaño original; escala: píxeles de pantalla por unidad.
 * Devuelve una función: el factor por el que hay que multiplicar el tamaño de una etiqueta.
 */
export function crecerLetra(cuadros, { W, H, escala, medir, minimo = 12 }) {
  const topes = new Map(), quiere = (q) => Math.min(MAXIMO, Math.max(1, minimo / (tamDe(q) * escala)));
  const bajar = (q, f) => { const k = nombre(q); topes.set(k, Math.min(topes.get(k) ?? quiere(q), f)); };
  for (const cuadro of cuadros) {
    const L = cuadro.filter(esLetra).map((q) => ({ q, m: medir(q), f: quiere(q) })), lienzo = [2, 2, W - 2, H - 2];
    const solidos = cuadro.filter((q) => q && (q.alfa ?? 1) > 0.05 && (q.tipo === 'orbe' || q.tipo === 'caja' || (q.tipo === 'circulo' && q.desde === undefined)))
      .map((q) => (q.tipo === 'caja' ? [q.x, q.y, q.x + q.w, q.y + q.h] : [q.x - (q.r ?? 17), q.y - (q.r ?? 17), q.x + (q.r ?? 17), q.y + (q.r ?? 17)]));
    for (const a of L) {
      const c = (f) => cajaDe(a.q, a.m, f), c1 = c(1);
      if (dentro(c1, lienzo)) a.f = mayor(a.f, (f) => dentro(c(f), lienzo));
      for (const s of solidos) { if (dentro(c1, s)) a.f = mayor(a.f, (f) => dentro(c(f), s)); else if (!chocan(c1, s)) a.f = mayor(a.f, (f) => !chocan(c(f), s, 1)); }
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (a.f === 1 && b.f === 1) continue;
      const a1 = cajaDe(a.q, a.m, 1), b1 = cajaDe(b.q, b.m, 1);
      if (chocan(a1, b1)) { if (tapa(a1, b1) < 0.35) a.f = b.f = 1; continue; }
      if (!chocan(cajaDe(a.q, a.m, a.f), cajaDe(b.q, b.m, b.f), AIRE)) continue;
      // se busca el mayor tamaño de letra común: así crece antes la que peor se lee
      const ta = tamDe(a.q), tb = tamDe(b.q), menor = Math.min(ta, tb), fa = (s) => Math.max(1, Math.min(a.f, (s * menor) / ta)), fb = (s) => Math.max(1, Math.min(b.f, (s * menor) / tb));
      const s = mayor(Math.max(a.f * ta, b.f * tb) / menor, (g) => g === 1 || !chocan(cajaDe(a.q, a.m, fa(g)), cajaDe(b.q, b.m, fb(g)), AIRE));
      [a.f, b.f] = [fa(s), fb(s)];
    }
    for (const { q, f } of L) bajar(q, f);
  }
  return (q) => topes.get(nombre(q)) ?? quiere(q);
}
