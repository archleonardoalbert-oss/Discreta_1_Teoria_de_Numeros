import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;
export const D = { x: 420, y: 320, r: 150 }, E = { x: 670, y: 320, r: 210 };
const U = { x0: 60, x1: 1040, y0: 80, y1: 530 };
const dentro = (c, x, y, m = 0) => Math.hypot(x - c.x, y - c.y) < c.r - m;
const fueraDe = (c, x, y, m = 0) => Math.hypot(x - c.x, y - c.y) > c.r + m;

const cache = new Map();
/** Posiciones de los puntos de cada región del diagrama: solo D, ambos, solo E, ninguno. */
export function regiones(ambos) {
  if (cache.has(ambos)) return cache.get(ambos);
  const cuantos = [50 - ambos, ambos, 140 - ambos, 10 + ambos], s = 15, m = 8, libres = [[], [], [], []];
  for (let f = 0, y = U.y0 + 14; y < U.y1 - 10; y += s * 0.866, f++) for (let x = U.x0 + 14 + (f % 2) * s / 2; x < U.x1 - 10; x += s) {
    const r = dentro(D, x, y, m) && fueraDe(E, x, y, m) ? 0 : dentro(D, x, y, m) && dentro(E, x, y, m) ? 1 : dentro(E, x, y, m) && fueraDe(D, x, y, m) ? 2 : fueraDe(D, x, y, m) && fueraDe(E, x, y, m) ? 3 : -1;
    if (r >= 0) libres[r].push([x, y]);
  }
  const centros = [[D.x - 60, D.y], [(D.x + D.r + E.x - E.r) / 2, D.y], [E.x + 60, E.y], [900, 470]];
  const out = libres.map((L, r) => L.sort((a, b) => Math.hypot(a[0] - centros[r][0], a[1] - centros[r][1]) - Math.hypot(b[0] - centros[r][0], b[1] - centros[r][1])).slice(0, cuantos[r]));
  cache.set(ambos, out);
  return out;
}
const COLOR = [VIOLETA, mezcla(VIOLETA, CIAN, 0.5), CIAN, GRIS];

export default {
  id: '9-1-fiesta',
  titulo: 'Inclusión-exclusión',
  origen: 'El principio de inclusión-exclusión de la Conferencia 9, con su ejemplo: los 200 estudiantes y la fiesta.',
  pregunta: 'De 200 estudiantes, 50 toman Discreta, 140 Economía y 24 las dos. Solo van a la fiesta los que no tienen examen mañana, es decir, los que no están en ninguno. ¿Cuántos van?',
  puente: 'Con dos conjuntos se ve a simple vista. ¿Y con tres, o con $n$? La próxima parada demuestra la fórmula general mirando a un solo elemento.',
  escena: {
    id: 'fiesta', W: 1100, H: 620,
    entradas: [{ id: 'ambos', etiqueta: 'toman las dos', min: 0, max: 50, valor: 24 }],
    pasos: [
      { dur: 3000, texto: 'Los 200 estudiantes. Cada punto es uno.' },
      { dur: 4200, texto: 'Se colocan en el diagrama: <span class="v">Discreta</span> ($A_1$, 50) y <span class="c">Economía</span> ($A_2$, 140). Los 24 que toman las dos quedan en la intersección.' },
      { dur: 3800, texto: 'Si sumas $|A_1| + |A_2| = 50 + 140 = 190$, los de la intersección se cuentan <span class="r">dos veces</span>: una por cada curso.' },
      { dur: 3400, texto: 'Se resta la intersección una vez: <span class="o">$|A_1 \\cup A_2| = 50 + 140 - 24 = 166$</span>. Ahora cada uno cuenta una sola vez.' },
      { dur: 3600, texto: 'Los que no están en ninguno van a la fiesta: <span class="o">$200 - 166 = 34$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const a = e.ambos, P = [], reg = regiones(a), union = 190 - a, fiesta = 200 - union;
      const coloca = paso >= 1 ? ev(q(1), 0.1, 0.85) : 0, doble = paso === 2 ? ev(q(2), 0.2, 0.6) : 0, fiestaT = paso >= 4 ? ev(q(4), 0, 0.6) : 0;
      // caja del universo y conjuntos
      P.push(caja(U.x0, U.y0, U.x1 - U.x0, U.y1 - U.y0, { color: GRIS, radio: 16, alfa: 0.5, brillo: 0, alfaRelleno: 0.02 }));
      P.push(texto(U.x0 + 20, U.y0 - 16, 'U · 200 estudiantes', { tam: 14, color: GRIS, ancla: 'l' }));
      P.push(circulo(D.x, D.y, D.r, { color: VIOLETA, ancho: 2, alfa: coloca, brillo: 10 }));
      P.push(circulo(E.x, E.y, E.r, { color: CIAN, ancho: 2, alfa: coloca, brillo: 10 }));
      P.push(texto(D.x - 70, D.y - D.r - 18, `A₁ · Discreta (${50})`, { tam: 15, color: VIOLETA, alfa: coloca }));
      P.push(texto(E.x + 80, E.y - E.r - 14 < U.y0 + 14 ? U.y0 + 22 : E.y - E.r - 14, `A₂ · Economía (${140})`, { tam: 15, color: CIAN, alfa: coloca }));
      // los puntos: de una rejilla de 20 × 10 a su región
      let idx = 0;
      reg.forEach((pts, r) => pts.forEach(([x, y]) => {
        const i = idx++, [gx, gy] = [U.x0 + 60 + (i % 20) * 45, U.y0 + 50 + Math.floor(i / 20) * 40];
        const ap = ev(q(0), (i / 200) * 0.6, (i / 200) * 0.6 + 0.25);
        const col = paso === 0 ? VIOLETA : r === 3 ? mezcla(GRIS, ORO, fiestaT) : COLOR[r];
        const px = mix(gx, x, coloca), py = mix(gy, y, coloca) + (r === 3 && fiestaT > 0 ? Math.sin(fiestaT * Math.PI * 4 + i) * 3 * fiestaT : 0);
        P.push(luz(px, py, { r: r === 3 ? mix(3.6, 4.6, fiestaT) : 3.6, color: col, alfa: ap * (paso === 4 && r !== 3 ? 1 - 0.55 * fiestaT : 1), brillo: r === 3 ? 6 + 10 * fiestaT : 6 }));
        if (r === 1 && doble > 0) P.push(circulo(px, py, 7, { color: ROSA, ancho: 1.2, alfa: doble * (paso === 2 ? 1 : 0) }));
      }));
      if (paso === 2) P.push(texto((D.x + D.r + E.x - E.r) / 2, D.y + 120, '× 2', { tam: 22, color: ROSA, alfa: doble, brillo: 10 }));
      if (paso >= 1) P.push(texto((D.x + D.r + E.x - E.r) / 2, 150, `ambos: ${a}`, { tam: 14, color: mezcla(VIOLETA, CIAN, 0.5), alfa: coloca }));
      if (paso >= 1) P.push(texto(900, 548, `ninguno: ${fiesta}`, { tam: 14, color: paso >= 4 ? ORO : GRIS, alfa: coloca }));
      // las cuentas
      const t = paso <= 1 ? null : paso === 2 ? R`|A_1| + |A_2| = 50 + 140 = 190` : paso === 3 ? R`|A_1 \cup A_2| = |A_1| + |A_2| - |A_1 \cap A_2| = 50 + 140 - ${a} = ${union}` : R`200 - |A_1 \cup A_2| = 200 - ${union} = ${fiesta}\ \text{van a la fiesta}`;
      if (t) P.push(tex(550, 580, t, { clave: `c${paso}`, tam: 23, color: paso === 2 ? ROSA : ORO, brillo: 8, alfa: Math.max(0.001, ev(q(paso), 0.3, 0.8)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Mueve «toman las dos»: si nadie toma las dos, no hay nada que restar y $|A_1 \\cup A_2| = 190$.</li><li>Cuantos más toman las dos, más estudiantes quedan libres para la fiesta. ¿Por qué? Porque los dos cursos se «solapan» más.</li><li>Fíjate en el paso 3: los anillos rosas son los que se contaron dos veces.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para contar los elementos de una unión, suma los tamaños de los conjuntos. Pero los que están en varios se cuentan de más, así que se restan las intersecciones de dos. Con eso, los que están en tres se han restado de más, y se suman las intersecciones de tres… Se alterna: incluir, excluir, incluir.' },
    { tipo: 'ejemplo', texto: 'Los 200 estudiantes de la conferencia:', tabla: [['$|A_1| + |A_2|$', '50 + 140 = 190'], ['Menos los contados dos veces', '− 24'], ['$|A_1 \\cup A_2|$', '166'], ['Van a la fiesta', '200 − 166 = 34']], cierre: 'Comprobación por regiones: 26 solo Discreta, 24 las dos, 116 solo Economía, 34 ninguna. Suman 200.' },
    { tipo: 'simbolos', intro: 'La fórmula general, pieza a pieza.', piezas: [
      { tex: R`\Bigl|\bigcup_{i=1}^{n} A_i\Bigr|`, dice: 'Los elementos que están en al menos uno de los $n$ conjuntos.' },
      { tex: R`\sum_{k=1}^{n} (-1)^{k+1}`, dice: 'Una suma por cada tamaño $k$ de intersección: con signo $+$ si $k$ es impar y $-$ si es par.' },
      { tex: R`\sum_{\substack{I \subseteq \{1,\ldots,n\} \\ |I| = k}} \Bigl|\bigcap_{i \in I} A_i\Bigr|`, dice: 'Todas las intersecciones de exactamente $k$ de los conjuntos: hay $\\binom{n}{k}$.' },
    ], todo: R`|A_1 \cup A_2 \cup A_3| = |A_1| + |A_2| + |A_3| - |A_1 \cap A_2| - |A_1 \cap A_3| - |A_2 \cap A_3| + |A_1 \cap A_2 \cap A_3|`, lee: 'Con tres conjuntos: los tres, menos las tres parejas, más el trío.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Principio de inclusión-exclusión', tex: 'Permite calcular la cardinalidad de la unión de varios conjuntos: $$\\Bigl|\\bigcup_{i=1}^{n} A_i\\Bigr| = \\sum_{k=1}^{n} (-1)^{k+1} \\sum_{\\substack{I \\subseteq \\{1, 2, \\ldots, n\\} \\\\ |I| = k}} \\Bigl|\\bigcap_{i \\in I} A_i\\Bigr|$$' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo', tex: 'De 200 estudiantes 50 toman el curso de matemáticas discretas, 140 el curso de economía y 24 ambos. Como ambos cursos programaron exámenes para el día siguiente, sólo los estudiantes que no estén en ninguno de estos cursos podrán ir a la fiesta de la noche. Se quiere ver cuántos estudiantes irán a la fiesta.<br>Si $A_1$ es el conjunto que estudia discreta y $A_2$ el de los que estudian economía entonces $|A_1 \\cup A_2| = 50 + 140 - 24 = 166$, por lo que irán a la fiesta $200 - 166 = 34$.' },
    { tipo: 'nota', titulo: 'Contar el complemento', texto: 'La pregunta era por los que <em>no</em> están en ningún conjunto. Es lo habitual: contar «los que no cumplen nada» directamente es difícil; contar la unión con inclusión-exclusión y restarla del total es fácil. La conferencia lo escribe más adelante como $|A_1^c \\cap \\cdots \\cap A_m^c| = S_0 - S_1 + S_2 - \\cdots$.' },
  ],
  tecnicas: [
    { titulo: 'Suma, resta lo repetido', texto: 'Si una suma cuenta algunos elementos varias veces, corrige restando exactamente las veces de más. Inclusión-exclusión es hacerlo de forma sistemática.' },
    { titulo: 'Ninguno = total − al menos uno', texto: '«Los que no cumplen ninguna condición» es el total menos la unión. Es la forma más común de usar el principio.' },
  ],
  retos: [
    { id: 'multiplos', tipo: 'calcular', enunciado: '¿Cuántos números del 1 al 100 son divisibles por 2 o por 3?', respuesta: 67, pistas: ['50 por 2, 33 por 3, 16 por 6.'], explicacion: '$50 + 33 - 16 = 67$.' },
    { id: 'ninguno', tipo: 'calcular', enunciado: '¿Cuántos números del 1 al 100 no son divisibles ni por 2, ni por 3, ni por 5?', respuesta: 26, pistas: ['Por 2: 50, por 3: 33, por 5: 20. Por 6: 16, por 10: 10, por 15: 6. Por 30: 3.'], explicacion: '$100 - (50 + 33 + 20 - 16 - 10 - 6 + 3) = 100 - 74 = 26$.' },
    { id: 'cincuenta', tipo: 'manipular', enunciado: 'En la escena, ¿cuántos tendrían que tomar las dos asignaturas para que vayan exactamente 50 a la fiesta?', cumple: (e) => 200 - (190 - e.ambos) === 50, pendiente: (e) => `Con ${e.ambos}, van ${200 - (190 - e.ambos)}.`, pistas: ['Van a la fiesta $200 - (190 - x) = 10 + x$.'], explicacion: '$x = 40$: $200 - 150 = 50$.' },
    { id: 'signo', tipo: 'elegir', enunciado: 'Con 4 conjuntos, ¿qué signo lleva el término $|A_1 \\cap A_2 \\cap A_3|$?', opciones: ['$+$', '$-$', 'No aparece', 'Depende de los conjuntos'], correcta: 0, explicacion: 'Las intersecciones de un número impar de conjuntos suman: $(-1)^{3+1} = +1$.' },
    { id: 'tres', tipo: 'demostrar', enunciado: 'Deduce la fórmula para $|A \\cup B \\cup C|$ aplicando dos veces la de dos conjuntos.', pistas: ['$A \\cup B \\cup C = (A \\cup B) \\cup C$.'], solucion: [
      { texto: '$|(A \\cup B) \\cup C| = |A \\cup B| + |C| - |(A \\cup B) \\cap C|$.', porque: 'Fórmula de dos conjuntos.' },
      { texto: '$(A \\cup B) \\cap C = (A \\cap C) \\cup (B \\cap C)$, y su tamaño es $|A \\cap C| + |B \\cap C| - |A \\cap B \\cap C|$.', porque: 'Distributiva y fórmula de dos conjuntos otra vez.' },
      { texto: 'Sustituyendo $|A \\cup B| = |A| + |B| - |A \\cap B|$ sale la fórmula de tres conjuntos.', porque: 'Sumar y reordenar.' },
    ] },
  ],
};
