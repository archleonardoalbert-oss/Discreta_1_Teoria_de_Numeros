// El núcleo del taller de máquinas de Turing: una cinta, un cabezal, determinista. Sin navegador: lo usan la página,
// el comprobador (en un Worker) y las pruebas.
//
// Formato de texto, una línea por cosa (una línea que empieza por # es un comentario):
//   inicial: q0
//   finales: qf, qa
//   q0, 1 -> q1, X, D        (estado, lee -> nuevo estado, escribe, mueve: I izquierda, D derecha, P quedarse)
// El blanco se escribe □ o _.

export const BLANCO = '□';
const MOV = { I: -1, D: 1, P: 0 };
const LETRA = { [-1]: 'I', 1: 'D', 0: 'P' };
const simbolo = (s) => (s === '_' || s === BLANCO ? BLANCO : s);
const REGLA = /^(\S+)\s*,\s*(\S)\s*(?:->|→)\s*(\S+)\s*,\s*(\S)\s*,\s*(\S+)$/u;

/** Lee el texto de una máquina. Devuelve la máquina (con lo que se pudo leer) y los errores con su número de línea. */
export function leerTexto(txt) {
  const maquina = { inicial: null, finales: [], reglas: [] }, errores = [];
  String(txt).split('\n').forEach((bruta, i) => {
    // solo es comentario una línea que empieza por #: así # queda libre como símbolo de cinta
    const linea = bruta.trim(), n = i + 1;
    if (!linea || linea.startsWith('#')) return;
    const cab = /^(inicial|finales)\s*:\s*(.*)$/i.exec(linea);
    if (cab) {
      const valores = cab[2].split(/[\s,]+/).filter(Boolean);
      if (cab[1].toLowerCase() === 'inicial') {
        if (valores.length !== 1) errores.push({ linea: n, mensaje: 'Tras «inicial:» va exactamente un estado, por ejemplo «inicial: q0».' });
        else maquina.inicial = valores[0];
      } else maquina.finales.push(...valores.filter((v) => !maquina.finales.includes(v)));
      return;
    }
    const m = REGLA.exec(linea);
    if (!m) { errores.push({ linea: n, mensaje: 'No se entiende la regla. Se escribe así: «q0, 1 -> q1, X, D».' }); return; }
    const mueve = MOV[m[5].toUpperCase()];
    if (mueve === undefined) { errores.push({ linea: n, mensaje: `El movimiento «${m[5]}» no existe: usa I (izquierda), D (derecha) o P (quedarse).` }); return; }
    maquina.reglas.push({ q: m[1], lee: simbolo(m[2]), a: m[3], escribe: simbolo(m[4]), mueve });
  });
  return { maquina, errores };
}

/** El texto de una máquina (la inversa de leerTexto). */
export function escribirTexto(M) {
  const lineas = [];
  if (M.inicial) lineas.push(`inicial: ${M.inicial}`);
  if (M.finales.length) lineas.push(`finales: ${M.finales.join(', ')}`);
  for (const r of M.reglas) lineas.push(`${r.q}, ${r.lee} -> ${r.a}, ${r.escribe}, ${LETRA[r.mueve]}`);
  return lineas.join('\n');
}

/** Problemas que impiden ejecutar la máquina, como frases. Vacío si está lista. */
export function validar(M) {
  const out = [];
  if (!M.inicial) out.push('Falta el estado inicial: marca uno como inicial (o escribe «inicial: q0»).');
  const vistos = new Map();
  for (const r of M.reglas) {
    const k = `${r.q}\u0000${r.lee}`;
    if (vistos.has(k)) out.push(`El estado ${r.q} leyendo «${r.lee}» tiene dos reglas; una máquina determinista solo puede tener una.`);
    else vistos.set(k, r);
  }
  return [...new Set(out)];
}

/** Índice de reglas por (estado, símbolo). */
function indice(M) {
  const idx = new Map();
  for (const r of M.reglas) { const k = `${r.q}\u0000${r.lee}`; if (!idx.has(k)) idx.set(k, r); }
  return idx;
}

/** La cinta (Map posición → símbolo) como texto, sin los blancos de los lados. */
export function textoCinta(cinta) {
  let lo = Infinity, hi = -Infinity;
  for (const [p, s] of cinta) if (s !== BLANCO) { if (p < lo) lo = p; if (p > hi) hi = p; }
  if (lo === Infinity) return '';
  let t = '';
  for (let p = lo; p <= hi; p++) t += cinta.get(p) ?? BLANCO;
  return t;
}

const cintaInicial = (entrada) => { const c = new Map(); [...entrada].forEach((s, i) => c.set(i, s)); return c; };

/**
 * Ejecuta la máquina. fin: 'acepta' (se detiene en un final), 'rechaza' (se detiene en otro estado) o 'limite'
 * (sigue tras `max` pasos). `traba` dice dónde se detuvo si no fue en un final. Con historial, cada paso guarda lo
 * que cambia: { q, pos, lee, a, escribe, mueve }.
 */
export function correr(M, entrada, { max = 100000, historial = false } = {}) {
  const idx = indice(M), cinta = cintaInicial(entrada), hist = historial ? [] : null;
  let q = M.inicial, pos = 0, pasos = 0;
  while (true) {
    const lee = cinta.get(pos) ?? BLANCO, r = idx.get(`${q}\u0000${lee}`);
    if (!r) {
      const acepta = M.finales.includes(q);
      return { fin: acepta ? 'acepta' : 'rechaza', q, pos, pasos, cinta: textoCinta(cinta), traba: acepta ? null : { q, lee }, ...(hist ? { historial: hist } : {}) };
    }
    if (pasos >= max) return { fin: 'limite', q, pos, pasos, cinta: textoCinta(cinta), traba: null, ...(hist ? { historial: hist } : {}) };
    hist?.push({ q, pos, lee, a: r.a, escribe: r.escribe, mueve: r.mueve });
    if (r.escribe === BLANCO) cinta.delete(pos); else cinta.set(pos, r.escribe);
    pos += r.mueve; q = r.a; pasos++;
  }
}

/** El estado tras k pasos de un historial: cinta (Map), posición del cabezal y estado. */
export function reconstruir(entrada, historial, k, inicial = null) {
  const cinta = cintaInicial(entrada);
  let pos = 0, q = historial[0]?.q ?? inicial;
  for (let i = 0; i < Math.min(k, historial.length); i++) {
    const h = historial[i];
    if (h.escribe === BLANCO) cinta.delete(h.pos); else cinta.set(h.pos, h.escribe);
    pos = h.pos + h.mueve; q = h.a;
  }
  return { cinta, pos, q };
}

/** Por qué una ejecución no da lo que se esperaba, en una frase. */
function motivo(reto, r, esperado) {
  if (r.fin === 'limite') return `No se detuvo en ${r.pasos.toLocaleString('es')} pasos: probablemente hay un bucle.`;
  if (r.fin === 'rechaza') {
    const leido = r.traba.lee === BLANCO ? '□ (blanco)' : `«${r.traba.lee}»`;
    return reto.tipo === 'reconocer' && esperado === false ? '' : `Se detuvo en ${r.traba.q} leyendo ${leido}: no hay regla para eso y ${r.traba.q} no es un estado final.`;
  }
  if (reto.tipo === 'reconocer') return `Se detuvo en ${r.q}, que es final: aceptó una cadena que debía rechazar.`;
  return `Se detuvo en ${r.q} (final), pero lo que quedó en la cinta no es el resultado.`;
}

/**
 * Prueba la máquina con todos los casos del reto, en orden, hasta el primer fallo.
 * Reconocer: acepta ⟺ esperado. Calcular: acepta y la cinta es exactamente lo esperado.
 */
export function comprobar(reto, M, { alAvanzar = null, max = 100000 } = {}) {
  const problemas = validar(M);
  if (problemas.length) return { total: 0, aprobadas: 0, fallo: null, error: problemas[0] };
  const casos = reto.casos();
  for (let i = 0; i < casos.length; i++) {
    const w = casos[i], esperado = reto.esperado(w), r = correr(M, w, { max });
    const ok = reto.tipo === 'reconocer' ? (r.fin === 'acepta') === esperado : r.fin === 'acepta' && r.cinta === esperado;
    if (!ok) {
      const obtenido = reto.tipo === 'reconocer' ? ({ acepta: 'acepta', rechaza: 'rechaza', limite: 'no se detiene' })[r.fin] : r.fin === 'limite' ? 'no se detiene' : r.cinta;
      return { total: casos.length, aprobadas: i, fallo: { indice: i, entrada: w, esperado: reto.tipo === 'reconocer' ? (esperado ? 'acepta' : 'rechaza') : esperado, obtenido, motivo: motivo(reto, r, esperado) || 'Se detuvo sin aceptar una cadena que debía aceptar.' } };
    }
    alAvanzar?.(i + 1, casos.length);
  }
  return { total: casos.length, aprobadas: casos.length, fallo: null };
}
