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
];
