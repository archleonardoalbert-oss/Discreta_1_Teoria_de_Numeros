import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;
const L = 'abcd';
const CAT = 'ABCD';

/** Todas las palabras de tamaño k con n letras, en orden alfabético (como números en base n). */
export function palabras(n, k) {
  const out = [];
  for (let m = 0; m < n ** k; m++) { let w = '', x = m; for (let i = 0; i < k; i++) { w = L[x % n] + w; x = Math.floor(x / n); } out.push(w); }
  return out;
}
/** La palabra de ejemplo: «bab…» recortada a k letras y a las n letras del alfabeto. */
const ejemplo = (n, k) => Array.from({ length: k }, (_, i) => L[[1, 0, 1, 2][i] % n]).join('');
const casilla = (k, i) => ({ x: 550 + (i - (k - 1) / 2) * 110, y: 170 });

export default {
  id: '8-1-palabras',
  titulo: 'Palabras y repartos',
  origen: 'Los dos primeros teoremas de la Conferencia 8: palabras de tamaño k y repartos de objetos en categorías.',
  pregunta: 'Con las letras <span class="v">a, b, c</span>, ¿cuántas «palabras» de 3 letras hay, aunque no signifiquen nada (aab, cba, ccc…)? ¿Y de cuántas formas se meten 3 objetos distintos en 3 cajas?',
  puente: 'Una palabra de a y b es justo lo que sale al multiplicar $(a + b)$ por sí mismo. La próxima parada abre el binomio de Newton con esta idea.',
  escena: {
    id: 'palabras', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'letras (categorías) $n$', min: 2, max: 4, valor: 3 },
      { id: 'k', etiqueta: 'posiciones (objetos) $k$', min: 1, max: 4, valor: 3 },
    ],
    pasos: [
      { dur: 2400, texto: 'Un alfabeto de <span class="v">$n$ letras</span> y una palabra de <span class="c">$k$ posiciones</span>. Las letras se pueden repetir y el orden importa: <span class="v">aab</span> y <span class="v">aba</span> son palabras distintas.' },
      { dur: 4200, texto: 'Se llena posición a posición. En cada una caben <em>todas</em> las letras, sin importar lo que se puso antes: $n$ opciones, otra vez $n$, otra vez $n$…' },
      { dur: 3600, texto: 'Por el principio de la multiplicación: <span class="o">$n \\cdot n \\cdots n = n^k$</span> palabras. Aquí están todas.' },
      { dur: 4600, texto: 'Ahora la misma palabra se lee de otra forma. Las posiciones son <span class="v">objetos distintos</span> (1, 2, 3…) y las letras son <span class="c">categorías</span>. La palabra dice a qué caja va cada objeto.' },
      { dur: 3000, texto: 'Repartir objetos en categorías <em>es</em> escribir una palabra: cada objeto elige su caja. Con los nombres de la conferencia, $n$ objetos y $k$ categorías dan <span class="o">$k^n$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = e.k, P = [], w = ejemplo(n, k);
      const apA = ev(q(0), 0, 0.5);
      // el alfabeto
      for (let j = 0; j < n; j++) P.push(orbe(80 + j * 52, 70, L[j], { color: VIOLETA, alfa: apA * (1 - ev(q(3), 0, 0.3)) }));
      P.push(texto(80 + ((n - 1) * 52) / 2, 30, 'ALFABETO', { tam: 12, color: GRIS, espaciado: 1.2, alfa: apA * (1 - ev(q(3), 0, 0.3)) }));
      // las posiciones, que se llenan una a una
      const lleno = (i) => ev(q(1), i / k, (i + 0.8) / k);
      for (let i = 0; i < k; i++) {
        const s = casilla(k, i), salir = ev(q(3), 0, 0.5);
        const y = mix(s.y, 110, salir);
        P.push(caja(s.x - 34, y - 34, 68, 68, { color: CIAN, radio: 10, alfa: apA * (1 - salir * 0.6) }));
        P.push(texto(s.x, y + 52, `posición ${i + 1}`, { tam: 12, color: CIAN, alfa: apA * (1 - salir) }));
        // abanico de opciones mientras se llena
        const f = lleno(i), abanico = Math.sin(Math.min(1, f * 1.4) * Math.PI);
        if (paso === 1 && abanico > 0.02) for (let j = 0; j < n; j++) {
          const ang = -Math.PI / 2 + (j - (n - 1) / 2) * 0.55;
          const [x, yy] = [s.x + Math.cos(ang) * 70, s.y + Math.sin(ang) * 70 - 10];
          P.push(texto(x, yy, L[j], { tam: 18, color: L[j] === w[i] ? ORO : VIOLETA, alfa: abanico * 0.9, brillo: 6 }));
          P.push(linea([s.x, s.y - 30], [x, yy + 10], { color: GRIS, ancho: 1, alfa: abanico * 0.4 }));
        }
        if (f > 0.55 || paso > 1) P.push(orbe(s.x, y, w[i], { color: VIOLETA, alfa: paso > 1 ? 1 : ev(f, 0.55, 0.8) }));
        if (paso === 1 && f > 0.6) P.push(texto(s.x, s.y + 76, `${n}`, { tam: 22, color: ORO, alfa: ev(f, 0.6, 0.9), brillo: 8 }));
        if (paso === 1 && i < k - 1 && lleno(i + 1) > 0.6) P.push(texto(s.x + 55, s.y + 76, '·', { tam: 22, color: ORO }));
      }
      if (paso === 1) {
        const hechas = Array.from({ length: k }, (_, i) => lleno(i)).filter((f) => f > 0.6).length;
        if (hechas) P.push(tex(550, 380, R`${Array(hechas).fill(n).join(R` \cdot `)} = ${n ** hechas}\ \text{palabras de ${hechas} letra${hechas > 1 ? 's' : ''}}`, { clave: `prog${hechas}`, tam: 26, color: ORO, brillo: 8 }));
      }
      // todas las palabras
      if (paso === 2) {
        const todas = palabras(n, k), N = todas.length, cols = Math.ceil(Math.sqrt(N * 2.2)), filas = Math.ceil(N / cols);
        const dx = Math.min(78, 900 / cols), dy = Math.min(34, 300 / filas), tam = Math.min(18, dx / (k * 0.7), dy * 0.75);
        todas.forEach((t, i) => {
          const c = i % cols, f = Math.floor(i / cols), ap = ev(q(2), (i / N) * 0.6, (i / N) * 0.6 + 0.2);
          P.push(texto(550 + (c - (cols - 1) / 2) * dx, 390 + (f - (filas - 1) / 2) * dy, t, { tam, mono: true, color: t === w ? ORO : VIOLETA, alfa: ap, brillo: t === w ? 8 : 0 }));
        });
        P.push(tex(550, 580, R`\underbrace{${Array(k).fill(n).join(R` \cdot `)}}_{${k}} = ${n}^{${k}} = ${n ** k}`, { clave: 'cuenta', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.5, 0.9)) }));
      }
      // repartos: los objetos vuelan a su caja
      if (paso >= 3) {
        const cajaX = (j) => 550 + (j - (n - 1) / 2) * 230, vuela = ev(q(3), 0.4, 1);
        for (let j = 0; j < n; j++) {
          P.push(caja(cajaX(j) - 95, 320, 190, 150, { color: CIAN, radio: 16, alfa: ev(q(3), 0.2, 0.5), alfaRelleno: 0.04 }));
          P.push(texto(cajaX(j), 300, `CATEGORÍA ${CAT[j]}  ·  letra ${L[j]}`, { tam: 13, color: CIAN, espaciado: 1, alfa: ev(q(3), 0.2, 0.5) }));
        }
        const dentro = Array(n).fill(0);
        for (let i = 0; i < k; i++) {
          const j = L.indexOf(w[i]), s = casilla(k, i), slot = dentro[j]++;
          const [tx, ty] = [cajaX(j) - 40 + (slot % 3) * 40, 375 + Math.floor(slot / 3) * 45];
          P.push(orbe(mix(s.x, tx, vuela), mix(110, ty, vuela) - Math.sin(vuela * Math.PI) * 60, String(i + 1), { color: VIOLETA, alfa: vuela }));
        }
        P.push(texto(550, 250, `la palabra «${w}» dice: ${[...w].map((c, i) => `${i + 1}→${CAT[L.indexOf(c)]}`).join('  ')}`, { tam: 15, color: ORO, alfa: ev(q(3), 0.6, 1), brillo: 4 }));
      }
      if (paso === 4) P.push(tex(550, 560, R`${k}\ \text{objetos},\ ${n}\ \text{categorías}:\quad \underbrace{${Array(k).fill(n).join(R` \cdot `)}}_{\text{cada objeto elige}} = ${n}^{${k}} = ${n ** k}`, { clave: 'rep', tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(4), 0, 0.5)) }));
      if (paso === 3 && q(3) > 0.9) P.push(texto(550, 560, 'Misma palabra, otra lectura', { tam: 15, color: GRIS }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$ y $k$ y mira el paso 3: el número de palabras es siempre $n^k$. Con 4 letras y 4 posiciones ya son 256.</li><li>En el paso 4, la palabra de ejemplo decide la caja de cada objeto. Dos objetos pueden ir a la misma caja, igual que una letra se puede repetir.</li><li>Fíjate en quién va en el exponente: <em>lo que elige</em> (las posiciones, o los objetos) va arriba; <em>entre qué elige</em> (las letras, o las cajas) va abajo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una <b>palabra</b> es una fila de posiciones donde en cada una puede ir cualquier letra, repetida o no. Es lo contrario de una variación: allí, una persona sentada ya no se podía volver a sentar; aquí, una letra usada se puede volver a usar.' },
    { tipo: 'ejemplo', texto: 'Con las letras a, b, c y palabras de 3 letras:', tabla: [['Primera posición', '3 opciones'], ['Segunda posición', '3 opciones (aunque repita)'], ['Tercera posición', '3 opciones'], ['Total', '3 · 3 · 3 = 27']], cierre: 'Y meter 3 objetos distintos en 3 cajas también da 27: el objeto 1 elige caja, el 2 elige caja, el 3 elige caja.' },
    { tipo: 'simbolos', intro: 'Dos fórmulas que son la misma, con los papeles cambiados.', piezas: [
      { tex: R`n^k`, dice: '$k$ posiciones, y cada una elige entre $n$ letras.' },
      { tex: R`k^n`, dice: '$n$ objetos, y cada uno elige entre $k$ categorías. El que <em>elige</em> va en el exponente.' },
    ], todo: R`\#\{\text{palabras}\} = (\text{opciones})^{(\text{quienes eligen})}`, lee: '«Las opciones, multiplicadas tantas veces como elecciones hay».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de palabras de tamaño $k$ en un alfabeto de $n$ letras es $n^k$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Palabras: $n^k$', plan: 'Una palabra se construye posición a posición, y las opciones de cada posición no dependen de las anteriores.', pasos: [
      { texto: 'Por principio de la multiplicación tenemos $n$ opciones para cada posición de la palabra,', porque: 'Las letras se pueden repetir: lo que se puso antes no quita opciones.' },
      { texto: 'y son $k$ posiciones, por tanto $n^k$.', porque: 'Se multiplican $k$ factores iguales a $n$.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'Repartir $n$ objetos distintos en $k$ categorías diferentes es $k^n$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Repartos: $k^n$', plan: 'El mismo argumento, pero ahora quien elige es cada objeto.', pasos: [
      { texto: 'Para cada uno de los objetos se decide en cuál de las <span class="corregido" title="En el PDF: «en cual de las n categorías». Son k categorías.">$k$ categorías</span> va a estar.', porque: 'Un reparto queda descrito al decir la caja de cada objeto.' },
      { texto: 'Como para cada uno hay $k$ opciones, por principio de multiplicación es $k^n$.', porque: 'Hay $n$ objetos, y cada caja admite cualquier cantidad: las elecciones no se estorban.' },
    ] },
    { tipo: 'nota', titulo: 'Pensamiento combinatorio: es el mismo problema', texto: 'Numera los objetos 1, 2, …, $n$ y llama a las categorías con letras. Escribe en la posición $i$ la letra de la caja del objeto $i$. Cada reparto da una palabra de tamaño $n$ con $k$ letras, y cada palabra da un reparto. Es una biyección, y por eso las dos fórmulas son la misma.<span class="anadido">La conferencia no menciona esta biyección, pero la usa en la demostración del teorema de las particiones.</span>' },
  ],
  tecnicas: [
    { titulo: '¿Quién elige y entre qué?', texto: 'En estos problemas siempre hay alguien que elige (posiciones, objetos, personas) y un menú (letras, cajas, opciones). La respuesta es $(\\text{menú})^{(\\text{quienes eligen})}$. Si te sale al revés, pregúntate quién decide.' },
    { titulo: 'Con o sin repetición', texto: 'Si una opción se puede usar varias veces, es una palabra: $n^k$. Si no, es una variación: $n(n-1)\\cdots(n-k+1)$.' },
  ],
  retos: [
    { id: 'contrasenas', tipo: 'calcular', enunciado: 'Una contraseña tiene 4 cifras del 0 al 9 y se pueden repetir. ¿Cuántas contraseñas hay?', respuesta: 10000, pistas: ['Cada posición tiene 10 opciones.'], explicacion: '$10^4 = 10\\,000$: palabras de tamaño 4 en un alfabeto de 10 letras.' },
    { id: 'regalos', tipo: 'calcular', enunciado: 'Se reparten 5 regalos distintos entre 3 niños, y un niño puede quedarse sin regalo. ¿De cuántas formas?', respuesta: 243, pistas: ['¿Quién elige? Cada regalo elige un niño.'], explicacion: 'Cada uno de los 5 regalos elige entre 3 niños: $3^5 = 243$.' },
    { id: 'ochenta-y-uno', tipo: 'manipular', enunciado: 'En la escena, busca $n$ y $k$ que den exactamente <span class="o">81</span> palabras.', cumple: (e) => e.n ** e.k === 81, pendiente: (e) => `Ahora hay ${e.n ** e.k}.`, pistas: ['$81 = 3^4$.'], explicacion: '3 letras y 4 posiciones: $3^4 = 81$.' },
    { id: 'quien-elige', tipo: 'elegir', enunciado: 'Se reparten 4 camisetas distintas entre 6 jugadores (un jugador puede llevarse varias). ¿Cuántas formas hay?', opciones: ['$4^6$', '$6^4$', '$\\binom{6}{4}$', '$V^6_4$'], correcta: 1, porQueNo: { 0: 'Ahí cada jugador elegiría camiseta, pero un jugador puede llevarse varias o ninguna.', 2: 'Las camisetas son distintas y se pueden repetir jugadores.', 3: 'En una variación un jugador no puede llevarse dos camisetas.' }, explicacion: 'Quien elige es cada camiseta (4), y elige entre 6 jugadores: $6^4 = 1296$.' },
    { id: 'biyeccion', tipo: 'demostrar', enunciado: 'Demuestra que el número de funciones $f : \\{1, \\ldots, n\\} \\to \\{1, \\ldots, k\\}$ es $k^n$.', pistas: ['Una función es un reparto: el elemento $i$ va a la «caja» $f(i)$.'], solucion: [
      { texto: 'Una función queda determinada por la lista $(f(1), f(2), \\ldots, f(n))$.', porque: 'Dos funciones son iguales si coinciden en cada elemento.' },
      { texto: 'Esa lista es una palabra de tamaño $n$ en el alfabeto $\\{1, \\ldots, k\\}$, y cualquier palabra define una función.', porque: 'No hay ninguna restricción sobre los valores.' },
      { texto: 'Por el teorema de las palabras hay $k^n$.', porque: 'Biyección entre funciones y palabras.' },
    ] },
  ],
};
