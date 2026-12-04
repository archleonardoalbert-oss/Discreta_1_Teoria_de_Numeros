import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcdefgh';
const conj = (s) => `{${s.map((i) => L[i]).join(', ')}}`;

/** Dónde se sienta cada persona según el subconjunto A: dentro de la caja A (oro) o de la caja B (gris). */
function sitios(n, A) {
  const out = [], a = A.length, b = n - a;
  let ia = 0, ib = 0;
  for (let i = 0; i < n; i++) {
    if (A.includes(i)) out.push([290 + (ia++ - (a - 1) / 2) * 52, 300]);
    else out.push([810 + (ib++ - (b - 1) / 2) * 52, 300]);
  }
  return out;
}

export default {
  id: '8-3-simetria',
  titulo: 'Elegir es dejar fuera',
  origen: 'Primera propiedad de los coeficientes en la Conferencia 8, con su demostración por particiones en dos categorías.',
  pregunta: '¿Por qué $\\binom{10}{3}$ y $\\binom{10}{7}$ dan lo mismo, 120, sin hacer ninguna cuenta?',
  puente: 'Aquí se partió en dos según quién entra. En la próxima parada se parte según si un elemento concreto entra o no, y sale el triángulo de Pascal.',
  escena: {
    id: 'simetria', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'personas $n$', min: 2, max: 7, valor: 5 },
      { id: 'k', etiqueta: 'entran $k$', min: 0, max: 7, valor: 2, maxDe: (e) => e.n },
    ],
    pasos: [
      { dur: 2200, texto: 'Hay $n$ personas. Hay que elegir un comité de $k$.' },
      { dur: 3400, texto: 'Elegir quién entra en <span class="o">A</span> es, a la vez, decidir quién queda en <span class="c">B</span>: los $n - k$ restantes. Es <em>partir</em> el grupo en dos categorías.' },
      { dur: 6000, texto: 'Cambia el comité y cambia la parte de fuera; nunca hay dos comités con la misma parte de fuera. Cada <span class="o">A</span> va con un único <span class="c">B</span>.' },
      { dur: 4200, texto: 'Todos los comités a la izquierda, y lo que dejan fuera a la derecha: <b>emparejados uno a uno</b>. Contar los de la izquierda es contar los de la derecha.' },
      { dur: 2600, texto: 'A la izquierda hay $\\binom{n}{k}$; a la derecha, subconjuntos de $n - k$: $\\binom{n}{n-k}$. Por tanto <span class="o">$\\binom{n}{k} = \\binom{n}{n-k}$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = Math.min(e.k, n), P = [], todos = subconjuntos(n, k), C = todos.length;
      const fila = (i) => [550 + (i - (n - 1) / 2) * 62, 110];
      // ciclo de comités en el paso 2: interpolando entre uno y el siguiente
      const vistos = Math.min(C, 5);
      let A = todos[0], B = null, t = 0;
      if (paso === 2) { const u = ev(q(2), 0, 1) * (vistos - 1), i = Math.min(vistos - 2, Math.floor(u)); if (vistos > 1) { A = todos[i]; B = todos[i + 1]; t = ev(u - i, 0.25, 0.75); } }
      if (paso > 2) A = todos[vistos - 1];
      const enCajas = paso === 0 ? 0 : paso === 1 ? ev(q(1), 0.1, 0.7) : 1, listas = paso >= 3 ? ev(q(3), 0, 0.5) : 0;
      const cajasAlfa = (paso === 0 ? 0 : ev(q(1), 0, 0.4)) * (1 - listas);
      P.push(caja(80, 230, 420, 140, { color: ORO, radio: 18, alfa: cajasAlfa, alfaRelleno: 0.04 }));
      P.push(texto(290, 212, `A · ENTRAN (${k})`, { tam: 13, color: ORO, espaciado: 1.4, alfa: cajasAlfa, brillo: 6 }));
      P.push(caja(600, 230, 420, 140, { color: CIAN, radio: 18, alfa: cajasAlfa, alfaRelleno: 0.04 }));
      P.push(texto(810, 212, `B · SE QUEDAN FUERA (${n - k})`, { tam: 13, color: CIAN, espaciado: 1.4, alfa: cajasAlfa, brillo: 6 }));
      const s0 = sitios(n, A), s1 = B ? sitios(n, B) : s0;
      for (let i = 0; i < n; i++) {
        const [fx, fy] = fila(i), [x, y] = [mix(s0[i][0], s1[i][0], t), mix(s0[i][1], s1[i][1], t)];
        const dentro = B ? (t < 0.5 ? A.includes(i) : B.includes(i)) : A.includes(i);
        P.push(orbe(mix(fx, x, enCajas), mix(fy, y, enCajas) - (B ? Math.sin(t * Math.PI) * 40 * (A.includes(i) !== B.includes(i)) : 0), L[i], { color: enCajas > 0.5 ? (dentro ? ORO : CIAN) : VIOLETA, alfa: ev(q(0), i / n * 0.5, i / n * 0.5 + 0.4) * (1 - listas) }));
      }
      if (paso === 2 || (paso === 1 && q(1) > 0.7)) {
        const actual = B && t > 0.5 ? B : A, resto = [...Array(n).keys()].filter((i) => !actual.includes(i));
        P.push(texto(550, 450, `A = ${conj(actual)}    ⟷    B = ${conj(resto)}`, { tam: 20, color: ORO, brillo: 6 }));
      }
      // las dos listas emparejadas
      if (paso >= 3) {
        const max = 16, mostrar = todos.slice(0, max), dy = Math.min(26, 440 / mostrar.length);
        mostrar.forEach((s, r) => {
          const y = 120 + r * dy, ap = ev(q(3), 0.2 + (r / mostrar.length) * 0.5, 0.35 + (r / mostrar.length) * 0.5);
          const resto = [...Array(n).keys()].filter((i) => !s.includes(i));
          P.push(texto(380, y, conj(s), { tam: Math.min(16, dy * 0.7), color: ORO, alfa: ap, ancla: 'r' }));
          P.push(linea([400, y], [700, y], { color: GRIS, ancho: 1, alfa: ap * 0.5, hasta: ap }));
          P.push(texto(720, y, conj(resto), { tam: Math.min(16, dy * 0.7), color: CIAN, alfa: ap, ancla: 'l' }));
        });
        if (C > max) P.push(texto(550, 120 + max * dy + 4, `… y ${C - max} parejas más`, { tam: 14, color: GRIS, alfa: ev(q(3), 0.7, 1) }));
        P.push(texto(300, 80, `COMITÉS DE ${k}`, { tam: 13, color: ORO, espaciado: 1.4, alfa: listas }));
        P.push(texto(800, 80, `LO QUE DEJAN FUERA (${n - k})`, { tam: 13, color: CIAN, espaciado: 1.4, alfa: listas }));
      }
      if (paso === 4) P.push(tex(550, 580, R`\binom{${n}}{${k}} = ${C} = \binom{${n}}{${n - k}}`, { clave: 'igual', tam: 28, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(4), 0, 0.5)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Pon $k$ y luego $n - k$: las listas del paso 4 son las mismas, intercambiadas de lado.</li><li>Con $k = 0$ hay un solo comité, el vacío, y deja fuera a todos. Con $k = n$, al revés.</li><li>Mira el paso 3: dos comités distintos nunca dejan fuera a la misma gente.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Cuando eliges a los $k$ que entran, ya has elegido, sin quererlo, a los $n - k$ que se quedan fuera. Una elección determina la otra. Así que hay tantas formas de elegir $k$ como de elegir $n - k$.' },
    { tipo: 'ejemplo', texto: 'De 5 personas, comités de 2 y lo que dejan fuera:', tabla: [['{a, b}', '{c, d, e}'], ['{a, c}', '{b, d, e}'], ['…', '…'], ['{d, e}', '{a, b, c}']], cierre: 'Hay 10 filas: $\\binom{5}{2} = 10 = \\binom{5}{3}$.' },
    { tipo: 'simbolos', intro: 'Lo que dice la igualdad.', piezas: [
      { tex: R`\binom{n}{k}`, dice: 'Formas de llenar la categoría A con $k$ elementos.' },
      { tex: R`\binom{n}{n-k}`, dice: 'Formas de llenar la categoría B con los $n - k$ restantes.' },
    ], todo: R`\binom{n}{k} = \binom{n}{n-k}`, lee: '«Elegir quién entra es lo mismo que elegir quién se queda fuera».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 1', tex: '$$\\binom{n}{k} = \\binom{n}{n-k}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: '$\\binom{n}{k} = \\binom{n}{n-k}$', plan: 'Contar las particiones en dos categorías de dos formas: llenando primero A o llenando primero B.', pasos: [
      { texto: '$\\binom{n}{k}$ representa la cantidad de formas en que se pueden seleccionar $k$ elementos de un conjunto que posee $n$ elementos.', porque: 'Definición de combinación.' },
      { texto: 'Esto pudiera verse como de cuántas formas puede particionarse el conjunto de $n$ elementos en dos categorías A y B de modo que la categoría A tenga $k$ elementos y B los $n - k$ elementos restantes.', porque: 'Elegido A, la categoría B queda obligada: son los demás. Cada selección da una partición, y cada partición viene de una única selección.' },
      { texto: 'De donde el número de particiones en los conjuntos A y B también se pudiera contar a partir de conocer de cuántas formas podemos poner $n - k$ elementos en el conjunto B y dejar los $k$ restantes en el conjunto A, valor que se obtiene mediante la expresión $\\binom{n}{n-k}$.', porque: 'Es la misma partición, contada desde el otro lado: ahora se elige B y A queda obligada.' },
      { texto: 'Luego $\\binom{n}{k} = \\binom{n}{n-k}$.', porque: 'Las dos expresiones cuentan el mismo conjunto de particiones.' },
    ] },
    { tipo: 'nota', titulo: 'El esquema del doble conteo', texto: 'Esta demostración tiene la forma que vas a ver en toda la conferencia: (1) se inventa un conjunto de objetos, aquí las particiones en A y B; (2) se cuenta de una forma, y sale el lado izquierdo; (3) se cuenta de otra forma, y sale el derecho; (4) como es el mismo conjunto, los dos números son iguales. No hace falta ni una cuenta.' },
  ],
  tecnicas: [
    { titulo: 'Doble conteo', texto: 'Para probar que dos expresiones son iguales, busca un conjunto que cada una cuente de una manera distinta. La igualdad sale sola.' },
    { titulo: 'Elegir el complemento', texto: 'Si elegir $k$ es difícil, elige los $n - k$ que no están. En los cálculos, $\\binom{100}{98} = \\binom{100}{2} = 4950$ se hace de cabeza.' },
  ],
  retos: [
    { id: 'cien', tipo: 'calcular', enunciado: 'Calcula $\\binom{100}{98}$ de cabeza.', respuesta: 4950, pistas: ['$\\binom{100}{98} = \\binom{100}{2}$.'], explicacion: '$\\binom{100}{2} = \\frac{100 \\cdot 99}{2} = 4950$.' },
    { id: 'quien-falta', tipo: 'calcular', enunciado: 'De 12 jugadores, el entrenador elige 11 titulares. ¿De cuántas formas puede hacerlo?', respuesta: 12, pistas: ['Elegir 11 que juegan es elegir 1 que no juega.'], explicacion: '$\\binom{12}{11} = \\binom{12}{1} = 12$.' },
    { id: 'treinta-y-cinco', tipo: 'manipular', enunciado: 'En la escena, pon $n = 7$ y un $k$ cuyas listas tengan 35 parejas, distinto de 3.', cumple: (e) => e.n === 7 && e.k === 4, pendiente: (e) => (e.n !== 7 ? 'Primero pon $n = 7$.' : `Con $k = ${e.k}$ hay ${combinaciones(7, e.k)}.`), pistas: ['$\\binom{7}{3} = 35$. ¿Qué otro $k$ da lo mismo?'], explicacion: '$\\binom{7}{4} = \\binom{7}{3} = 35$.' },
    { id: 'cual-falla', tipo: 'elegir', enunciado: '¿Cuál de estas igualdades es un caso de la propiedad?', opciones: ['$\\binom{9}{4} = \\binom{9}{5}$', '$\\binom{9}{4} = \\binom{8}{4}$', '$\\binom{9}{4} = \\binom{4}{9}$', '$\\binom{9}{4} = \\binom{9}{3}$'], correcta: 0, explicacion: '$4 + 5 = 9$: elegir 4 es dejar 5 fuera.' },
    { id: 'tres', tipo: 'demostrar', enunciado: 'Demuestra contando que repartir $n$ personas en tres grupos con nombre, de tamaños $a$, $b$ y $c$ ($a + b + c = n$), da $\\binom{n}{a}\\binom{n-a}{b}$ formas, y que eso también es $\\binom{n}{c}\\binom{n-c}{b}$.', pistas: ['Llena los grupos en orden distinto.'], solucion: [
      { texto: 'Primero se elige el grupo de tamaño $a$: $\\binom{n}{a}$. De los que quedan, el de tamaño $b$: $\\binom{n-a}{b}$. El tercero queda obligado.', porque: 'Principio de la multiplicación.' },
      { texto: 'Si se empieza por el de tamaño $c$ y luego el de tamaño $b$: $\\binom{n}{c}\\binom{n-c}{b}$.', porque: 'El mismo razonamiento en otro orden.' },
      { texto: 'Las dos expresiones cuentan los mismos repartos, luego son iguales.', porque: 'Doble conteo.' },
    ] },
  ],
};
