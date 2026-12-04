// Máquinas de Turing sin navegador: las escenas las ejecutan para dibujar y las pruebas las comprueban con todas las
// cadenas cortas. Una máquina es un objeto de datos:
//   { cintas: 1, inicial: 'q0', finales: ['q3'], blanco: '$', delta: { 'q0|0': ['q1', 'X', +1], … } }
// Con varias cintas, la clave lleva un símbolo por cinta ('q0|a|$') y el valor es [q', [e1, e2], [m1, m2]].
// Los movimientos son −1 (izquierda), +1 (derecha) y 0 (quedarse).

export const clave = (q, simbolos) => [q, ...simbolos].join('|');

/** La regla que toca en (q, símbolos leídos), normalizada a varias cintas, o null si la máquina se traba. */
export function regla(M, q, leidos) {
  const r = M.delta[clave(q, leidos)];
  if (!r) return null;
  return M.cintas > 1 ? { q: r[0], escribe: r[1], mueve: r[2] } : { q: r[0], escribe: [r[1]], mueve: [r[2]] };
}

const leer = (cinta, i, blanco) => cinta[i] ?? blanco;

/** Configuración inicial: la entrada desde la posición 0 de la primera cinta, cabezales en 0. */
export function inicio(M, entrada) {
  const cintas = Array.from({ length: M.cintas }, () => ({}));
  [...entrada].forEach((s, i) => { cintas[0][i] = s; });
  return { q: M.inicial, cintas, cab: Array(M.cintas).fill(0) };
}

/** Un paso: la configuración siguiente y la regla usada, o null si no hay transición. */
export function paso(M, c) {
  const leidos = c.cab.map((i, k) => leer(c.cintas[k], i, M.blanco));
  const r = regla(M, c.q, leidos);
  if (!r) return null;
  const cintas = c.cintas.map((t, k) => {
    const u = { ...t };
    if (r.escribe[k] === M.blanco) delete u[c.cab[k]]; else u[c.cab[k]] = r.escribe[k];
    return u;
  });
  return { conf: { q: r.q, cintas, cab: c.cab.map((i, k) => i + r.mueve[k]) }, regla: { de: c.q, lee: leidos, ...r } };
}

const cache = new Map();
/**
 * Ejecuta la máquina desde la entrada hasta que se traba o hasta `max` pasos.
 * Devuelve { confs, reglas, fin } con fin = 'acepta' | 'rechaza' | 'sigue' (no se detuvo dentro del límite).
 */
export function ejecutar(M, entrada, { max = 400 } = {}) {
  const k = `${M.id ?? ''}|${M.finales.join(",")}|${Object.keys(M.delta).length}#${entrada}#${max}`;
  if (M.id && cache.has(k)) return cache.get(k);
  const confs = [inicio(M, entrada)], reglas = [];
  while (reglas.length < max) {
    const s = paso(M, confs[confs.length - 1]);
    if (!s) break;
    confs.push(s.conf); reglas.push(s.regla);
  }
  const ult = confs[confs.length - 1], parada = reglas.length < max || !paso(M, ult);
  const out = { confs, reglas, fin: !parada ? 'sigue' : M.finales.includes(ult.q) ? 'acepta' : 'rechaza' };
  if (M.id) cache.set(k, out);
  return out;
}

/** El contenido de una cinta como cadena, de la primera a la última celda no blanca. */
export function contenido(cinta, blanco = '$') {
  const pos = Object.keys(cinta).map(Number);
  if (!pos.length) return '';
  let s = '';
  for (let i = Math.min(...pos); i <= Math.max(...pos); i++) s += cinta[i] ?? blanco;
  return s;
}

/** Todas las cadenas sobre el alfabeto, de longitud 0 a n, en orden por longitud y luego alfabético. */
export function cadenas(alfabeto, n) {
  const out = [''];
  let nivel = [''];
  for (let l = 1; l <= n; l++) { nivel = nivel.flatMap((w) => [...alfabeto].map((a) => w + a)); out.push(...nivel); }
  return out;
}

/** Las reglas de una máquina como filas de tabla: [estado, lee, escribe, mueve, nuevo]. */
export function filas(M) {
  return Object.entries(M.delta).map(([k, v]) => {
    const [q, ...lee] = k.split('|');
    return M.cintas > 1 ? { q, lee, escribe: v[1], mueve: v[2], a: v[0], k } : { q, lee, escribe: [v[1]], mueve: [v[2]], a: v[0], k };
  });
}

// ---------------------------------------------------------------- codificación de la Conferencia 10
/**
 * ⟨M⟩ según la Definición 1: estados q1, q2, … (q1 inicial, q2 el único final), símbolos X1 = 0, X2 = 1, X3 = $,
 * movimientos D1 = −1, D2 = +1, D3 = 0. Cada transición δ(qi, Xj) = (qk, Xl, Dm) es 0^i 1 0^j 1 0^k 1 0^l 1 0^m.
 * `M.estados` y `M.simbolos` fijan la numeración (en ese orden, empezando en 1).
 */
export function codigoTransicion(M, q, x, q2, x2, m) {
  const i = M.estados.indexOf(q) + 1, j = M.simbolos.indexOf(x) + 1, k = M.estados.indexOf(q2) + 1, l = M.simbolos.indexOf(x2) + 1;
  const mm = { [-1]: 1, 1: 2, 0: 3 }[m];
  return ['0'.repeat(i), '0'.repeat(j), '0'.repeat(k), '0'.repeat(l), '0'.repeat(mm)].join('1');
}
export function codificar(M) {
  return filas(M).map((f) => codigoTransicion(M, f.q, f.lee[0], f.a, f.escribe[0], f.mueve[0])).join('11');
}
/** Lee ⟨M⟩ de vuelta: la lista de transiciones como números (i, j, k, l, m). */
export function decodificar(codigo) {
  return codigo.split('11').filter(Boolean).map((c) => c.split('1').map((z) => z.length));
}
