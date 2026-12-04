// Las cuentas de la combinatoria, sin navegador: las escenas las usan y las pruebas las comprueban por fuerza bruta.

export function factorial(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
/** Variaciones de n en k: n · (n − 1) · … · (n − k + 1). */
export function variaciones(n, k) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; }
/** Combinaciones de n en k, sin pasar por factoriales enormes. */
export function combinaciones(n, k) {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Todos los subconjuntos de tamaño k de [0, n), en orden lexicográfico. */
export function subconjuntos(n, k) {
  const out = [], actual = [];
  (function rec(desde) {
    if (actual.length === k) { out.push(actual.slice()); return; }
    for (let i = desde; i < n; i++) { actual.push(i); rec(i + 1); actual.pop(); }
  })(0);
  return out;
}

/** Todas las ordenaciones de una lista, en orden lexicográfico de posiciones. */
export function permutaciones(lista) {
  if (lista.length <= 1) return [lista.slice()];
  const out = [];
  lista.forEach((x, i) => { for (const r of permutaciones([...lista.slice(0, i), ...lista.slice(i + 1)])) out.push([x, ...r]); });
  return out;
}

/** Secuencias de k elementos distintos de [0, n): las variaciones, agrupadas por su subconjunto. */
export function variacionesAgrupadas(n, k) {
  return subconjuntos(n, k).map((s) => permutaciones(s));
}

/** Pares (i, j) con i < j y P[i] > P[j]. La ficha vacía (null) no cuenta. */
export function inversiones(P) {
  const q = P.filter((x) => x != null), pares = [];
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (q[i] > q[j]) pares.push([q[i], q[j]]);
  return pares;
}

/** Puntos enteros con x² + y² = i. */
export function anillo(i) {
  const r = Math.ceil(Math.sqrt(i)), out = [];
  for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (x * x + y * y === i) out.push([x, y]);
  return out;
}

/** El torneo de la conferencia: cada ronda empareja vecinos; si sobra uno, pasa solo. */
export function torneo(n) {
  let vivos = Array.from({ length: n }, (_, i) => i);
  const rondas = [];
  while (vivos.length > 1) {
    const partidos = [], siguen = [];
    for (let i = 0; i + 1 < vivos.length; i += 2) {
      // gana el de número menor: da igual quién, la cuenta no depende de eso
      const [a, b] = [vivos[i], vivos[i + 1]];
      partidos.push({ a, b, gana: Math.min(a, b), pierde: Math.max(a, b) });
      siguen.push(Math.min(a, b));
    }
    if (vivos.length % 2) siguen.push(vivos[vivos.length - 1]);
    rondas.push({ partidos, pasa: vivos.length % 2 ? vivos[vivos.length - 1] : null });
    vivos = siguen;
  }
  return rondas;
}
