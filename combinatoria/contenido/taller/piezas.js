// Piezas para fabricar por programa las máquinas grandes (niveles 4 y 5). Todas siguen el mismo esquema:
//   1) cada operando, escrito en base b, se pasa a unario (u…u) al final de la cinta, restándole 1 cada vez;
//   2) se opera en unario, marcando en vez de borrar para que la cinta nunca tenga huecos;
//   3) el resultado unario se cuenta con un contador en base b al final de la cinta;
//   4) se borra todo lo que hay a la izquierda del contador.
// Es una construcción general: sirve para números de cualquier tamaño (solo tarda más).

const MARCAS = ['|', '&', '=', ';', 'r', 'u', 'x', 'y', 'z', 'v'];

export class Constructor {
  constructor(simbolos) { this.S = [...new Set([...simbolos, ...MARCAS])]; this.reglas = []; this.vistas = new Set(); }
  /** Una regla; «_» es el blanco. Movimiento I, D o P. */
  r(q, lee, a, escribe = lee, m = 'P') {
    const k = `${q}|${lee}`;
    if (this.vistas.has(k)) throw new Error(`regla repetida: ${q}, ${lee}`);
    this.vistas.add(k);
    this.reglas.push(`${q}, ${lee} -> ${a}, ${escribe}, ${m}`);
  }
  /** En q, pasa sin tocar por los símbolos dados en la dirección m. */
  pasa(q, simbolos, m) { for (const s of simbolos) this.r(q, s, q, s, m); }
  /** En q, avanza en dirección m hasta encontrar `objetivo` (un símbolo o «_»); allí pasa a `sig` moviendo `mov`. */
  buscar(q, objetivo, m, sig, { escribe = objetivo, mov = 'P' } = {}) {
    this.pasa(q, this.S.filter((s) => s !== objetivo), m);
    if (objetivo !== '_') this.r(q, objetivo, sig, escribe, mov); else this.r(q, '_', sig, escribe, mov);
  }
  texto(inicial, finales) { return [`inicial: ${inicial}`, `finales: ${finales}`, ...this.reglas].join('\n'); }
}

const cifras = (b) => Array.from({ length: b }, (_, i) => i.toString(b));

/**
 * Pasa a unario el operando cuya última cifra está bajo el cabezal (estado `p.d`): le resta 1 y añade una u al final
 * de la cinta, una y otra vez; cuando restar llega a `izq` sin encontrar una cifra distinta de 0, valía 0 y sigue en
 * `salida`. `der` es el símbolo que hay justo a la derecha del operando (para volver a su última cifra).
 */
export function aUnario(C, p, { base, izq, der, salida }) {
  const D = cifras(base);
  C.r(`${p}d`, D[0], `${p}d`, D[base - 1], 'I');
  for (let i = 1; i < base; i++) C.r(`${p}d`, D[i], `${p}a`, D[i - 1], 'D');
  C.r(`${p}d`, izq, salida, izq, 'D');
  C.buscar(`${p}a`, '_', 'D', `${p}v`, { escribe: 'u', mov: 'I' });
  C.buscar(`${p}v`, der, 'I', `${p}d`, { mov: 'I' });
}

/**
 * Cuenta en base b las marcas `cuenta` que hay entre el símbolo `ancla` y `fin` (saltando `salta`), escribiendo
 * `sep` y un contador al final de la cinta. Cada marca contada se vuelve z. El contador está en orden normal (la
 * cifra más significativa a la izquierda): al desbordar, la primera cifra pasa a 1 y se añade un 0 al final.
 */
export function deUnario(C, p, { base, ancla, cuenta, salta, fin, sep, salida }) {
  const D = cifras(base);
  C.buscar(`${p}i`, '_', 'D', `${p}j`, { escribe: sep, mov: 'D' });
  C.r(`${p}j`, '_', `${p}b`, D[0], 'I');
  C.buscar(`${p}b`, ancla, 'I', `${p}c`, { mov: 'D' });
  C.pasa(`${p}c`, salta, 'D');
  for (const s of cuenta) C.r(`${p}c`, s, `${p}f`, 'z', 'D');
  C.r(`${p}c`, fin, salida, fin, 'P');
  C.buscar(`${p}f`, '_', 'D', `${p}n`, { mov: 'I' });
  C.r(`${p}n`, D[base - 1], `${p}n`, D[0], 'I');
  for (let i = 0; i < base - 1; i++) C.r(`${p}n`, D[i], `${p}b`, D[i + 1], 'I');
  C.r(`${p}n`, sep, `${p}o`, sep, 'D');
  C.r(`${p}o`, D[0], `${p}t`, D[1], 'D');
  C.buscar(`${p}t`, '_', 'D', `${p}b`, { escribe: D[0], mov: 'I' });
}

/** Va al final de la cinta y borra todo lo que hay a la izquierda del «;» (incluido); para en `fin`. */
export function barrer(C, p, { fin }) {
  C.buscar(`${p}s`, '_', 'D', `${p}t`, { mov: 'I' });
  C.buscar(`${p}t`, ';', 'I', `${p}e`, { escribe: '_', mov: 'I' });
  for (const s of C.S.filter((x) => x !== ';')) C.r(`${p}e`, s, `${p}e`, '_', 'I');
  C.r(`${p}e`, '_', fin, '_', 'P');
}

/**
 * Prepara dos operandos «x op y»: escribe | al final, pasa x a unario, escribe & y pasa y a unario.
 * Queda: x' op y' | u^x & u^y. Termina en `salida`.
 */
export function dosOperandos(C, p, { base, op, salida }) {
  C.buscar(`${p}0`, '_', 'D', `${p}1`, { escribe: '|', mov: 'I' });
  C.buscar(`${p}1`, op, 'I', `${p}Xd`, { mov: 'I' });
  aUnario(C, `${p}X`, { base, izq: '_', der: op, salida: `${p}2` });
  C.buscar(`${p}2`, '_', 'D', `${p}3`, { escribe: '&', mov: 'I' });
  C.buscar(`${p}3`, '|', 'I', `${p}Yd`, { mov: 'I' });
  aUnario(C, `${p}Y`, { base, izq: op, der: '|', salida });
}

/** Un operando: escribe | al final y lo pasa a unario. Queda: x' | u^x. */
export function unOperando(C, p, { base, salida }) {
  C.buscar(`${p}0`, '_', 'D', `${p}Xd`, { escribe: '|', mov: 'I' });
  aUnario(C, `${p}X`, { base, izq: '_', der: '|', salida });
}

/** Producto en unario: con | u^x & u^y, escribe = al final y luego x·y unidades u tras él. */
export function multiplicarUnario(C, p, { salida }) {
  C.buscar(`${p}0`, '_', 'D', `${p}1`, { escribe: '=', mov: 'I' });
  C.buscar(`${p}1`, '|', 'I', `${p}A`, { mov: 'D' });
  C.r(`${p}A`, 'x', `${p}A`, 'x', 'D');
  C.r(`${p}A`, 'u', `${p}B`, 'x', 'D');
  C.r(`${p}A`, '&', salida, '&', 'P');
  C.buscar(`${p}B`, '&', 'D', `${p}C`, { mov: 'D' });
  C.r(`${p}C`, 'y', `${p}C`, 'y', 'D');
  C.r(`${p}C`, 'u', `${p}D`, 'y', 'D');
  C.r(`${p}C`, '=', `${p}E`, '=', 'I');
  C.buscar(`${p}D`, '_', 'D', `${p}G`, { escribe: 'u', mov: 'I' });
  C.buscar(`${p}G`, 'y', 'I', `${p}C`, { mov: 'D' });
  C.r(`${p}E`, 'y', `${p}E`, 'u', 'I');
  C.r(`${p}E`, '&', `${p}H`, '&', 'I');
  C.buscar(`${p}H`, 'x', 'I', `${p}A`, { mov: 'D' });
}

/**
 * División en unario: con | u^x & u^y (y > 0), escribe = al final y añade una u tras él por cada vez que cabe y
 * en x. Lo que sobra queda contado por las v de la zona de y. Termina en `salida`.
 */
export function dividirUnario(C, p, { salida }) {
  C.buscar(`${p}0`, '_', 'D', `${p}1`, { escribe: '=', mov: 'I' });
  // empieza una vuelta: desmarca y (v → u) y busca la primera u de y
  C.buscar(`${p}1`, '&', 'I', `${p}C`, { mov: 'D' });
  C.r(`${p}C`, 'v', `${p}C`, 'v', 'D');
  C.r(`${p}C`, 'u', `${p}R`, 'y', 'I');
  C.r(`${p}C`, '=', `${p}Q`, '=', 'D');
  // quita una unidad de x: la primera u tras el | se vuelve z; si no hay, se acabó
  C.buscar(`${p}R`, '|', 'I', `${p}S`, { mov: 'D' });
  C.r(`${p}S`, 'z', `${p}S`, 'z', 'D');
  C.r(`${p}S`, 'u', `${p}T`, 'z', 'D');
  C.r(`${p}S`, '&', `${p}F`, '&', 'D');
  C.buscar(`${p}T`, 'y', 'D', `${p}C`, { escribe: 'v', mov: 'D' });
  // vuelta completa: un 1 más en el cociente y se desmarcan las v
  C.buscar(`${p}Q`, '_', 'D', `${p}W`, { escribe: 'u', mov: 'I' });
  C.buscar(`${p}W`, '=', 'I', `${p}V`, { mov: 'I' });
  C.r(`${p}V`, 'v', `${p}V`, 'u', 'I');
  C.r(`${p}V`, '&', `${p}C`, '&', 'D');
  // x se acabó a mitad: la y marcada (y) vuelve a u; las v cuentan el resto
  C.buscar(`${p}F`, 'y', 'D', salida, { escribe: 'u', mov: 'P' });
}

/**
 * Raíz cuadrada entera en unario: con | u^n, escribe = al final y va quitando de n los impares 1, 3, 5…
 * (2k + 1 en la vuelta k); por cada vuelta completa añade una u tras el =. Termina en `salida`.
 */
export function raizUnario(C, p, { salida }) {
  C.buscar(`${p}0`, '_', 'D', `${p}K`, { escribe: '=', mov: 'D' });
  // en la zona de k (tras =), busca una u sin marcar; por cada una quita dos unidades de n
  C.r(`${p}K`, 'v', `${p}K`, 'v', 'D');
  C.r(`${p}K`, 'u', `${p}Q1`, 'v', 'I');
  C.r(`${p}K`, '_', `${p}Q3`, '_', 'I');
  // quitar una unidad de n (tres copias de la misma pieza, con distinta continuación)
  const quitar = (q, sig) => {
    C.buscar(q, '|', 'I', `${q}b`, { mov: 'D' });
    C.r(`${q}b`, 'z', `${q}b`, 'z', 'D');
    C.r(`${q}b`, 'u', sig, 'z', 'D');
    C.r(`${q}b`, '=', `${p}F`, '=', 'D');
  };
  quitar(`${p}Q1`, `${p}Q2`);
  quitar(`${p}Q2`, `${p}V`);
  quitar(`${p}Q3`, `${p}N`);
  C.buscar(`${p}V`, '=', 'D', `${p}K`, { mov: 'D' });
  // vuelta completa: desmarca k y añade una u
  C.buscar(`${p}N`, '=', 'D', `${p}M`, { mov: 'D' });
  C.r(`${p}M`, 'v', `${p}M`, 'u', 'D');
  C.r(`${p}M`, 'u', `${p}M`, 'u', 'D');
  C.r(`${p}M`, '_', `${p}H`, 'u', 'I');
  C.buscar(`${p}H`, '=', 'I', `${p}K`, { mov: 'D' });
  // n se acabó: k es la raíz (marcadas o no)
  C.r(`${p}F`, '_', salida, '_', 'P');
  C.pasa(`${p}F`, ['u', 'v'], 'D');
}
