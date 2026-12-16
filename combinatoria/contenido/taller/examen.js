// Retos que salen de preguntas de examen: la máquina de la solución, para ejecutarla y comprobarla en el taller.
// No cuentan en los 43 retos ni en sus niveles; la lista los muestra en su propia sección.

const m = (txt) => txt.trim().split('\n').map((l) => l.trim()).join('\n');

/** Todas las cadenas sobre `alf` de largo 0 a n. */
const sobre = (alf, n) => {
  const out = [''];
  let capa = [''];
  for (let k = 1; k <= n; k++) { capa = capa.flatMap((s) => [...alf].map((c) => s + c)); out.push(...capa); }
  return out;
};

/** ¿La expresión de cotejo E (sobre 0, 1, ?, con a lo sumo un *) coteja con la cadena binaria w? */
export function coteja(E, w) {
  const casa = (e, x) => e.length === x.length && [...e].every((c, i) => c === '?' || c === x[i]);
  const k = E.indexOf('*');
  if (k < 0) return casa(E, w);
  const pre = E.slice(0, k), suf = E.slice(k + 1);
  return w.length >= pre.length + suf.length && casa(pre, w.slice(0, pre.length)) && casa(suf, w.slice(w.length - suf.length));
}
const bienFormada = (s) => { const p = s.split('|'); return p.length === 2 && /^[01?]*\*?[01?]*$/.test(p[0]) && /^[01]*$/.test(p[1]); };

export const RETOS_EXAMEN = [
  {
    id: 'ex-cotejo', nivel: 3, tipo: 'reconocer', titulo: 'Expresiones de cotejo', alfabeto: '01?*|',
    examen: { id: 'final-2026-27', pregunta: 5 },
    enunciado: 'Del Final 2026-27, pregunta 5. La entrada es <code>E|w</code>: <code>E</code> es una expresión sobre {0, 1, ?, *} con a lo sumo un <code>*</code> y <code>w</code> una cadena binaria. <code>0</code> y <code>1</code> cotejan consigo mismos, <code>?</code> con un símbolo cualquiera y <code>*</code> con cualquier cantidad, incluso ninguno. Acepta exactamente las entradas en las que <code>w</code> satisface <code>E</code>.',
    ejemplos: [['1?*0|10110', true], ['1?0|100', true], ['1?0|1000', false], ['*|', true], ['**|0', false]],
    casos: () => sobre('01?*|', 5).concat(['1?*0|10110', '??*??|0101', '0*1|0111101', '?*?|1', '1*|1000001']),
    esperado: (s) => bienFormada(s) && coteja(...s.split('|')),
    pistas: [
      'Primero comprueba que la entrada está bien formada: un solo <code>|</code>, como mucho un <code>*</code> y <code>w</code> sin <code>?</code> ni <code>*</code>.',
      'Antes del <code>*</code>, empareja <code>E</code> con <code>w</code> de izquierda a derecha, tachando un símbolo de cada lado por vuelta.',
      'Después del <code>*</code>, empareja desde el final: el último símbolo de <code>E</code> con el último sin tachar de <code>w</code>. Lo que sobre en medio lo absorbe el <code>*</code>.',
    ],
    idea: 'Una pasada valida la forma. Luego, mientras E tenga símbolos antes del *, tacha el primero (X) y el primero sin tachar de w (Y) si casan. Al llegar al *, tacha desde la derecha: el último de E (Z) con el último sin tachar de w. Si E se acaba sin * y w también, acepta; si E se acaba tras el *, acepta: el * se queda con lo que sobre.',
    referencia: m(`
      # Expresiones de cotejo E|w (Final 2026-27, pregunta 5)
      inicial: v0
      finales: si
      # 1. validar: E sobre {0,1,?} con a lo sumo un *, un solo | y w binaria
      v0, 0 -> v0, 0, D
      v0, 1 -> v0, 1, D
      v0, ? -> v0, ?, D
      v0, * -> v1, *, D
      v0, | -> v2, |, D
      v1, 0 -> v1, 0, D
      v1, 1 -> v1, 1, D
      v1, ? -> v1, ?, D
      v1, | -> v2, |, D
      v2, 0 -> v2, 0, D
      v2, 1 -> v2, 1, D
      v2, _ -> r0, _, I
      r0, 0 -> r0, 0, I
      r0, 1 -> r0, 1, I
      r0, ? -> r0, ?, I
      r0, * -> r0, *, I
      r0, | -> r0, |, I
      r0, _ -> a0, _, D
      # 2. antes del *: el primer símbolo de E con el primero sin tachar de w
      a0, X -> a0, X, D
      a0, 0 -> c0, X, D
      a0, 1 -> c1, X, D
      a0, ? -> cq, X, D
      a0, | -> f0, |, D
      a0, * -> b1, *, D
      c0, 0 -> c0, 0, D
      c0, 1 -> c0, 1, D
      c0, ? -> c0, ?, D
      c0, * -> c0, *, D
      c0, | -> d0, |, D
      c1, 0 -> c1, 0, D
      c1, 1 -> c1, 1, D
      c1, ? -> c1, ?, D
      c1, * -> c1, *, D
      c1, | -> d1, |, D
      cq, 0 -> cq, 0, D
      cq, 1 -> cq, 1, D
      cq, ? -> cq, ?, D
      cq, * -> cq, *, D
      cq, | -> dq, |, D
      d0, Y -> d0, Y, D
      d0, 0 -> gA, Y, I
      d1, Y -> d1, Y, D
      d1, 1 -> gA, Y, I
      dq, Y -> dq, Y, D
      dq, 0 -> gA, Y, I
      dq, 1 -> gA, Y, I
      gA, Y -> gA, Y, I
      gA, | -> gA, |, I
      gA, 0 -> gA, 0, I
      gA, 1 -> gA, 1, I
      gA, ? -> gA, ?, I
      gA, * -> gA, *, I
      gA, X -> a0, X, D
      # E se acabó sin *: w tiene que estar toda tachada
      f0, Y -> f0, Y, D
      f0, _ -> si, _, P
      # 3. después del *: el último símbolo de E con el último sin tachar de w
      b1, 0 -> b1, 0, D
      b1, 1 -> b1, 1, D
      b1, ? -> b1, ?, D
      b1, Z -> b1, Z, D
      b1, | -> b2, |, I
      b2, Z -> b2, Z, I
      b2, 0 -> e0, Z, D
      b2, 1 -> e1, Z, D
      b2, ? -> eq, Z, D
      b2, * -> si, *, P
      e0, Z -> e0, Z, D
      e0, | -> e0, |, D
      e0, Y -> e0, Y, D
      e0, 0 -> e0, 0, D
      e0, 1 -> e0, 1, D
      e0, _ -> h0, _, I
      e1, Z -> e1, Z, D
      e1, | -> e1, |, D
      e1, Y -> e1, Y, D
      e1, 0 -> e1, 0, D
      e1, 1 -> e1, 1, D
      e1, _ -> h1, _, I
      eq, Z -> eq, Z, D
      eq, | -> eq, |, D
      eq, Y -> eq, Y, D
      eq, 0 -> eq, 0, D
      eq, 1 -> eq, 1, D
      eq, _ -> hq, _, I
      h0, Y -> h0, Y, I
      h0, 0 -> gB, Y, I
      h1, Y -> h1, Y, I
      h1, 1 -> gB, Y, I
      hq, Y -> hq, Y, I
      hq, 0 -> gB, Y, I
      hq, 1 -> gB, Y, I
      gB, Y -> gB, Y, I
      gB, 0 -> gB, 0, I
      gB, 1 -> gB, 1, I
      gB, | -> gB, |, I
      gB, Z -> gB, Z, I
      gB, ? -> gB, ?, I
      gB, * -> b1, *, D`),
  },
  {
    id: 'ex-unario-binario', nivel: 3, tipo: 'calcular', titulo: 'De unario a binario (≤ 11 estados)', alfabeto: '1#',
    examen: { id: 'extra-2026-27', pregunta: 5 },
    enunciado: 'Del Extraordinario 2026-27, pregunta 5. La cinta trae <code>1ⁿ#</code> y debe quedar <code>1ⁿ|⟨n⟩₂#</code>: los mismos unos, una barra y <code>n</code> en binario. Por ejemplo, <code>1111#</code> → <code>1111|100#</code>. Con 11 estados como mucho.',
    ejemplos: [['1111#', '1111|100#'], ['#', '|0#'], ['1#', '1|1#']],
    casos: () => Array.from({ length: 61 }, (_, n) => '1'.repeat(n) + '#'),
    esperado: (w) => { const n = w.length - 1; return `${'1'.repeat(n)}|${n.toString(2)}#`; },
    pistas: [
      'Cambia el <code>#</code> por <code>|</code> y escribe detrás un contador en binario que empiece en <code>0</code>, seguido de un nuevo <code>#</code>.',
      'Repite: tacha un 1 (con <code>X</code>) y suma 1 al contador. Al final, devuelve las <code>X</code> a 1.',
      'Sumar 1 en binario: desde la derecha, los 1 pasan a 0 hasta encontrar un 0, que pasa a 1. ¿Y si todo eran unos? Entonces el contador es todo ceros: su primera cifra pasa a 1 y se añade un 0 al final.',
    ],
    idea: 'Prepara 1ⁿ|0#. Mientras quede un 1 sin tachar, tacha el último (X), ve al # y suma 1: los 1 del final pasan a 0 y el primer 0 pasa a 1. Si el acarreo llega a la barra, el contador es 00…0: su primera cifra pasa a 1 y el # se corre una casilla con un 0 delante. Cuando no queden unos, vuelve a poner las X como 1. Usa 10 estados.',
    referencia: m(`
      # 1ⁿ# → 1ⁿ|⟨n⟩₂# con 10 estados (Extraordinario 2026-27, pregunta 5)
      inicial: q0
      finales: qf
      # preparar: el # pasa a ser la barra y detrás va el contador 0 y un # nuevo
      q0, 1 -> q0, 1, D
      q0, # -> q9, |, D
      q9, _ -> q10, 0, D
      q10, _ -> q3, #, I
      # volver a la barra y buscar el último 1 sin tachar
      q3, 0 -> q3, 0, I
      q3, 1 -> q3, 1, I
      q3, | -> q4, |, I
      q4, X -> q4, X, I
      q4, 1 -> q5, X, D
      q4, _ -> q7, _, D
      # ir al # y sumar 1
      q5, X -> q5, X, D
      q5, | -> q5, |, D
      q5, 0 -> q5, 0, D
      q5, 1 -> q5, 1, D
      q5, # -> q6, #, I
      q6, 1 -> q6, 0, I
      q6, 0 -> q3, 1, I
      # acarreo hasta la barra: 11…1 + 1 = 100…0
      q6, | -> q8, |, D
      q8, 0 -> q9, 1, D
      q9, 0 -> q9, 0, D
      q9, # -> q10, 0, D
      # sin unos: las X vuelven a ser 1
      q7, X -> q7, 1, D
      q7, | -> qf, |, P`),
  },
];
