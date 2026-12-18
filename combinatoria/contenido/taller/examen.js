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

/** Caracteres modales: el estado lleva el conjunto S de letras tachadas en la vuelta actual; al final de cada vuelta
 * con S no vacío, S se apunta detrás de la barra. Cuando una vuelta no tacha nada, lo apuntado es la respuesta. */
function maquinaModales() {
  const subs = ['', 'a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'], nom = (S) => S || '0', L = [];
  const r = (q, lee, a, esc, mv) => L.push(`${q}, ${lee} -> ${a}, ${esc}, ${mv}`);
  for (const S of subs) {
    const q = `s${nom(S)}`;
    for (const l of 'abc') if (S.includes(l)) r(q, l, q, l, 'D'); else r(q, l, `s${[...S, l].sort().join('')}`, 'X', 'D');
    r(q, 'X', q, 'X', 'D');
    if (!S) { r(q, '|', 'borra', '_', 'I'); r(q, '_', 'si', '_', 'P'); } else { r(q, '|', `w${S}`, '|', 'D'); r(q, '_', `w${S}`, '|', 'D'); }
  }
  for (const T of subs.filter(Boolean)) for (const sig of ['a', 'b', 'c', '_']) r(`w${T}`, sig, T.length > 1 ? `w${T.slice(1)}` : 'limpia', T[0], 'D');
  for (const l of 'abc') r('limpia', l, 'limpia', '_', 'D');
  // al borrar el apunte viejo quedan blancos detrás del nuevo: se saltan antes de volver, o parecerían el borde izquierdo
  r('limpia', '_', 'vuelta0', '_', 'I');
  r('vuelta0', '_', 'vuelta0', '_', 'I');
  for (const l of 'abc') r('vuelta0', l, 'vuelta', l, 'I');
  for (const sig of ['a', 'b', 'c', 'X', '|']) r('vuelta', sig, 'vuelta', sig, 'I');
  r('vuelta', '_', 's0', '_', 'D');
  r('borra', 'X', 'borra', '_', 'I');
  r('borra', '_', 'si', '_', 'P');
  return ['# Caracteres modales (Discreta II, Final 2023-24 A, pregunta 2)', 'inicial: s0', 'finales: si', ...L].join('\n');
}
const modales = (w) => { const c = [...'abc'].map((l) => [...w].filter((x) => x === l).length), m = Math.max(...c); return m === 0 ? '' : [...'abc'].filter((l, i) => c[i] === m).join(''); };

RETOS_EXAMEN.push(
  {
    id: 'ex-modales', nivel: 3, tipo: 'calcular', titulo: 'Caracteres modales', alfabeto: 'abc',
    examen: { id: 'md2-final-2023-24-a', pregunta: 2 },
    enunciado: 'De Discreta II, Final 2023-24 (modelo A), pregunta 2. Recibe una cadena de {a, b, c}* y deja en la cinta los caracteres modales (los que aparecen el mayor número de veces), una vez cada uno y en orden alfabético. Por ejemplo, <code>abcab</code> → <code>ab</code>. Con la cadena vacía no aparece ninguno: la cinta queda vacía.',
    ejemplos: [['abcab', 'ab'], ['cab', 'abc'], ['cccb', 'c'], ['', '']],
    casos: () => sobre('abc', 6), esperado: modales,
    pistas: [
      'Cuenta en paralelo: en cada vuelta tacha una a, una b y una c (las que queden).',
      'Las letras modales son las que todavía se pueden tachar en la última vuelta en la que se tacha algo.',
      'Apunta al final de la cinta, detrás de una barra, qué letras se tacharon en cada vuelta: cuando una vuelta no tache nada, lo apuntado es la respuesta.',
    ],
    idea: 'El estado lleva el conjunto de letras tachadas en la vuelta (8 posibilidades). Al llegar a la barra, si tachó algo, reescribe detrás de ella ese conjunto y vuelve a empezar; si no tachó nada, borra todo lo de la izquierda y deja solo lo apuntado.',
    referencia: maquinaModales(),
  },
  {
    id: 'ex-potencia-2', nivel: 3, tipo: 'calcular', titulo: 'De n a 2ⁿ en unario', alfabeto: '1',
    examen: { id: 'md2-final-2023-24-b', pregunta: 1 },
    enunciado: 'De Discreta II, Final 2023-24 (modelo B), pregunta 1. Recibe <code>n</code> en unario y devuelve <code>2ⁿ</code> en unario. Por ejemplo, <code>111</code> → <code>11111111</code>.',
    ejemplos: [['111', '11111111'], ['', '1'], ['1', '11']],
    casos: () => Array.from({ length: 9 }, (_, n) => '1'.repeat(n)), esperado: (w) => '1'.repeat(2 ** w.length),
    pistas: [
      'Empieza con un bloque <code>1</code> a la derecha de una barra: es $2^0$.',
      'Por cada 1 de la entrada (tachándolo), duplica el bloque.',
      'Duplicar en unario: por cada 1 del bloque, márcalo y añade una marca nueva al final; al acabar, todas las marcas vuelven a ser 1.',
    ],
    idea: 'Pone una barra y un 1 detrás. Mientras quede un 1 sin tachar en la entrada, lo tacha y duplica el bloque: cada 1 del bloque se marca con Y y añade una Z al final; luego Y y Z vuelven a ser 1. Al final borra la entrada y la barra.',
    referencia: m(`
      # n en unario → 2ⁿ en unario (Discreta II, Final 2023-24 B, pregunta 1)
      inicial: s0
      finales: qf
      s0, 1 -> s0, 1, D
      s0, _ -> s1, |, D
      s1, _ -> bk, 1, I
      bk, 1 -> bk, 1, I
      bk, X -> bk, X, I
      bk, | -> bk, |, I
      bk, _ -> pick, _, D
      pick, X -> pick, X, D
      pick, 1 -> d0, X, D
      pick, | -> er, _, I
      er, X -> er, _, I
      er, _ -> qf, _, P
      d0, 1 -> d0, 1, D
      d0, X -> d0, X, D
      d0, | -> d1, |, D
      d1, Y -> d1, Y, D
      d1, 1 -> d2, Y, D
      d1, Z -> cvR, 1, D
      d2, 1 -> d2, 1, D
      d2, Z -> d2, Z, D
      d2, _ -> d3, Z, I
      d3, 1 -> d3, 1, I
      d3, Z -> d3, Z, I
      d3, Y -> d3, Y, I
      d3, | -> d1, |, D
      cvR, Z -> cvR, 1, D
      cvR, _ -> cvL, _, I
      cvL, 1 -> cvL, 1, I
      cvL, Y -> cvL, 1, I
      cvL, | -> bk, |, I`),
  },
  {
    id: 'ex-doble-dolar', nivel: 2, tipo: 'calcular', titulo: 'Unos y su doble', alfabeto: '1$',
    examen: { id: 'md2-final-a', pregunta: 4 },
    enunciado: 'De Discreta II, Prueba Final (sin fecha, modelo A), pregunta 4. Recibe una sucesión de unos con el cabezal sobre el primero y devuelve la misma sucesión, el símbolo <code>$</code> y a su derecha el doble de unos. Por ejemplo, <code>111</code> → <code>111$111111</code>.',
    ejemplos: [['111', '111$111111'], ['1', '1$11'], ['', '$']],
    casos: () => Array.from({ length: 41 }, (_, n) => '1'.repeat(n)), esperado: (w) => `${w}$${w}${w}`,
    pistas: ['Escribe primero el <code>$</code> al final.', 'Por cada 1 de la izquierda (tachándolo con X), añade dos unos al final.', 'Al terminar, las X vuelven a ser 1.'],
    idea: 'Pone el <code>$</code> al final. Mientras quede un 1 sin tachar antes del <code>$</code>, lo tacha con X y escribe dos 1 al final de la cinta. Cuando llega al <code>$</code> sin encontrar ninguno, vuelve hacia la izquierda cambiando las X por 1.',
    referencia: m(`
      # 1ⁿ → 1ⁿ$1²ⁿ (Discreta II, Prueba Final A, pregunta 4)
      inicial: s0
      finales: qf
      s0, 1 -> s0, 1, D
      s0, _ -> bk, $, I
      bk, 1 -> bk, 1, I
      bk, X -> bk, X, I
      bk, $ -> bk, $, I
      bk, _ -> pick, _, D
      pick, X -> pick, X, D
      pick, 1 -> go, X, D
      pick, $ -> rs, $, I
      go, 1 -> go, 1, D
      go, $ -> go, $, D
      go, _ -> go2, 1, D
      go2, _ -> bk, 1, I
      rs, X -> rs, 1, I
      rs, _ -> qf, _, P`),
  },
  {
    id: 'ex-potencias-0', nivel: 2, tipo: 'reconocer', titulo: 'Ceros en potencia de dos', alfabeto: '0',
    examen: { id: 'md2-final-b', pregunta: 3 },
    enunciado: 'De Discreta II, Prueba Final (sin fecha, modelo B), pregunta 3. Reconoce el lenguaje de las cadenas de ceros cuya longitud es una potencia de dos, $L = \\{0^{2^n} : n \\ge 1\\}$: <code>00</code>, <code>0000</code>, <code>00000000</code>… (la cadena <code>0</code> no, porque $n \\ge 1$).',
    ejemplos: [['0000', true], ['00', true], ['0', false], ['000000', false]],
    casos: () => Array.from({ length: 70 }, (_, n) => '0'.repeat(n)), esperado: (w) => w.length >= 2 && (w.length & (w.length - 1)) === 0,
    pistas: ['En cada pasada, tacha uno de cada dos ceros: la cantidad se divide entre 2.', 'Si en una pasada queda una cantidad impar mayor que 1, no es potencia de dos.', 'Antes de empezar, comprueba que hay al menos dos ceros: así se excluye $n = 0$.'],
    idea: 'Comprueba que hay al menos dos ceros. Después, en cada pasada tacha uno de cada dos ceros (el primero lo convierte en blanco como marca del borde); si queda un número impar de ceros mayor que 1, rechaza; si queda uno solo, acepta.',
    referencia: m(`
      # 0^(2ⁿ) con n ≥ 1 (Discreta II, Prueba Final B, pregunta 3)
      inicial: p0
      finales: si
      p0, 0 -> p1, 0, D
      p1, 0 -> q1, 0, I
      q1, 0 -> q2, _, D
      q2, x -> q2, x, D
      q2, _ -> si, _, P
      q2, 0 -> q3, x, D
      q3, x -> q3, x, D
      q3, 0 -> q4, 0, D
      q3, _ -> q5, _, I
      q4, x -> q4, x, D
      q4, 0 -> q3, x, D
      q5, 0 -> q5, 0, I
      q5, x -> q5, x, I
      q5, _ -> q2, _, D`),
  },
);
