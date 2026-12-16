// Las reglas de los retos de una parada. Devuelve la lista de problemas (vacía si todo está bien).
// Puro: lo usan los tests (y la página para avisar en desarrollo).
//   casos      varios casos generados al azar; se aprueba acertándolos todos (la fórmula, no un número suelto)
//   elegir     opciones barajadas; cada distractor es un error típico, con su explicación
//   vf         un bloque de afirmaciones verdaderas o falsas, cada una con su porqué
//   error      un razonamiento por pasos con uno falso: hay que señalarlo
//   demostrar  una demostración con solución modelo
export const TIPOS_RETO = ['casos', 'elegir', 'vf', 'error', 'demostrar'];

/** Un generador de números pseudoaleatorios reproducible, para los tests. */
export function rngSemilla(semilla = 1) {
  let s = semilla >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function validarReto(r, { muestras = 40 } = {}) {
  const f = [], id = r?.id ?? '¿?';
  if (!r?.id) f.push('reto sin id');
  if (!TIPOS_RETO.includes(r?.tipo)) return [`${id}: tipo «${r?.tipo}» no permitido`];
  if (!r.enunciado) f.push(`${id}: sin enunciado`);
  if (r.tipo === 'casos') {
    if (typeof r.caso !== 'function') return [...f, `${id}: sin generador de casos`];
    if ((r.n ?? 4) < 3) f.push(`${id}: hacen falta al menos 3 casos`);
    const rng = rngSemilla(7), vistos = new Set();
    for (let k = 0; k < muestras; k++) {
      const c = r.caso(rng);
      if (!c?.dato) { f.push(`${id}: un caso sin dato`); break; }
      if (!Number.isInteger(c.respuesta)) { f.push(`${id}: respuesta no entera en «${c.dato}»: ${c.respuesta}`); break; }
      if (r.fuerzaBruta && r.fuerzaBruta(c.p) !== c.respuesta) { f.push(`${id}: en «${c.dato}» la fórmula da ${c.respuesta} y la fuerza bruta ${r.fuerzaBruta(c.p)}`); break; }
      vistos.add(c.dato);
    }
    if (vistos.size < Math.min(6, muestras)) f.push(`${id}: el generador repite demasiado (${vistos.size} casos distintos)`);
  } else if (r.tipo === 'elegir') {
    const ops = r.opciones ?? [], buenas = r.correctas ?? (r.correcta != null ? [r.correcta] : []);
    if (ops.length < 4) f.push(`${id}: hacen falta al menos 4 opciones`);
    if (!buenas.length || buenas.some((i) => !(i >= 0 && i < ops.length))) f.push(`${id}: correcta fuera de rango`);
    ops.forEach((_, i) => { if (!buenas.includes(i) && !r.porQueNo?.[i]) f.push(`${id}: la opción ${i + 1} no explica qué error refleja`); });
    if (!r.explicacion) f.push(`${id}: sin explicación de la correcta`);
  } else if (r.tipo === 'vf') {
    const a = r.afirmaciones ?? [];
    if (a.length < 4) f.push(`${id}: hacen falta al menos 4 afirmaciones`);
    if (!a.some((x) => x.verdad === true) || !a.some((x) => x.verdad === false)) f.push(`${id}: tiene que haber verdaderas y falsas`);
    a.forEach((x, i) => { if (!x.texto || typeof x.verdad !== 'boolean' || !x.porque) f.push(`${id}: la afirmación ${i + 1} necesita texto, verdad y porqué`); });
  } else if (r.tipo === 'error') {
    const p = r.pasos ?? [];
    if (p.length < 3) f.push(`${id}: hacen falta al menos 3 pasos`);
    if (!(r.falla >= 0 && r.falla < p.length)) f.push(`${id}: el paso que falla está fuera de rango`);
    if (!r.explicacion) f.push(`${id}: sin explicación del error`);
  } else if (r.tipo === 'demostrar') {
    if ((r.solucion?.length ?? 0) < 2) f.push(`${id}: la solución modelo necesita al menos 2 pasos`);
  }
  return f;
}

/** Las reglas de una parada: al menos 4 retos, de 3 tipos distintos, y al menos uno de casos o de verdadero/falso. */
export function validarRetos(retos) {
  const f = [];
  if (!Array.isArray(retos) || retos.length < 4) f.push(`hacen falta al menos 4 retos (hay ${retos?.length ?? 0})`);
  const ids = new Set();
  for (const r of retos ?? []) { if (ids.has(r.id)) f.push(`${r.id}: id repetido`); ids.add(r.id); f.push(...validarReto(r)); }
  const tipos = new Set((retos ?? []).map((r) => r.tipo));
  if (tipos.size < 3) f.push(`hacen falta al menos 3 tipos de reto distintos (hay ${[...tipos].join(', ')})`);
  if (!tipos.has('casos') && !tipos.has('vf')) f.push('falta un reto de varios casos o de verdadero/falso');
  return f;
}
