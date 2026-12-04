import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import { enRejilla } from './8-4-pascal.js';

const R = String.raw;
const L = 'abcdef';
const PANEL = [185, 550, 915];

/** El comité de ejemplo, repartido, y su líder: el segundo miembro (o el único). */
export function ejemplo(n, k) {
  const m = Array.from({ length: k }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, k - 1)));
  const miembros = k === 1 ? [Math.floor(n / 2)] : [...new Set(m)];
  return { miembros, lider: miembros[Math.min(1, miembros.length - 1)] };
}

const MODOS = [
  { titulo: 'Primero el comité, luego el líder', a: 'elige el comité', b: 'elige al líder entre ellos', f: (n, k) => [R`\binom{${n}}{${k}} \cdot ${k}`, combinaciones(n, k), k] },
  { titulo: 'Primero k − 1, luego el líder de fuera', a: 'elige k − 1 miembros', b: 'elige al líder entre los demás', f: (n, k) => [R`\binom{${n}}{${k - 1}} \cdot ${n - k + 1}`, combinaciones(n, k - 1), n - k + 1] },
  { titulo: 'Primero el líder, luego el resto', a: 'elige al líder entre todos', b: 'elige k − 1 de los demás', f: (n, k) => [R`${n} \cdot \binom{${n - 1}}{${k - 1}}`, n, combinaciones(n - 1, k - 1)] },
];

/** Un panel: las n personas y la construcción del comité con líder según el modo, con progreso t ∈ [0, 1]. */
function panel(P, modo, n, k, t, alfa) {
  const cx = PANEL[modo], { miembros, lider } = ejemplo(n, k), d = Math.min(48, 290 / n), y0 = 250;
  const a = ev(t, 0.05, 0.45), b = ev(t, 0.55, 0.95);
  // qué se elige en cada fase
  const faseA = modo === 0 ? miembros : modo === 1 ? miembros.filter((x) => x !== lider) : [lider];
  const candidatosB = modo === 0 ? miembros : modo === 1 ? [...Array(n).keys()].filter((x) => !faseA.includes(x)) : [...Array(n).keys()].filter((x) => x !== lider);
  const candidatosA = modo === 2 ? [...Array(n).keys()] : [];
  P.push(caja(cx - 170, 90, 340, 330, { color: GRIS, radio: 18, alfa: alfa * 0.5, brillo: 0, alfaRelleno: 0.02 }));
  P.push(texto(cx, 115, MODOS[modo].titulo.replace('k − 1', `${k - 1}`), { tam: 14, color: CIAN, alfa, peso: 600 }));
  for (let i = 0; i < n; i++) {
    const x = cx + (i - (n - 1) / 2) * d;
    const subeA = faseA.includes(i) ? a : 0, subeB = (modo === 2 ? faseA.concat(miembros.filter((m) => m !== lider)) : miembros).includes(i) && !faseA.includes(i) ? b : 0;
    const sube = Math.max(subeA, subeB), esLider = i === lider;
    const corona = esLider ? (modo === 0 ? b : modo === 1 ? b : a) : 0;
    const candidato = (candidatosB.includes(i) && t > 0.45 && t < 0.98 ? Math.sin(ev(t, 0.45, 0.98) * Math.PI) : 0) + (candidatosA.includes(i) && t < 0.45 ? Math.sin(ev(t, 0, 0.45) * Math.PI) : 0);
    const col = corona > 0.5 ? ORO : sube > 0.5 ? mezcla(VIOLETA, ORO, 0.55) : VIOLETA;
    if (candidato > 0.05) P.push(circulo(x, y0 - 60 * sube, d * 0.42, { color: CIAN, ancho: 1.3, alfa: alfa * candidato, discontinua: [3, 4] }));
    P.push(orbe(x, y0 - 60 * sube, L[i], { r: Math.min(16, d * 0.36), color: col, alfa, brillo: corona > 0.5 ? 26 : 14 }));
    if (corona > 0.02) P.push(texto(x, y0 - 60 * sube - 30, '★', { tam: 20, color: ORO, alfa: alfa * corona, brillo: 14 }));
  }
  P.push(texto(cx, 300, `1.º ${MODOS[modo].a.replace('k − 1', `${k - 1}`)}`, { tam: 13, color: GRIS, alfa: alfa * ev(t, 0, 0.2) }));
  P.push(texto(cx, 322, `2.º ${MODOS[modo].b.replace("k − 1", `${k - 1}`)}`, { tam: 13, color: GRIS, alfa: alfa * ev(t, 0.5, 0.6) }));
  const [f, x1, x2] = MODOS[modo].f(n, k);
  P.push(tex(cx, 375, R`${f} = ${x1} \cdot ${x2} = ${x1 * x2}`, { clave: `f${modo}`, tam: 19, color: ORO, alfa: Math.max(0.001, alfa * ev(t, 0.85, 1)), brillo: 6 }));
}

export default {
  id: '8-5-lider',
  titulo: 'Un comité con líder',
  origen: 'Tercera propiedad de los coeficientes en la Conferencia 8: tres formas de contar los comités con líder.',
  pregunta: 'De 5 personas se forma un comité de 3 y uno de ellos es el líder. Se puede contar eligiendo primero el comité, o primero el líder… ¿Da lo mismo? ¿Qué igualdad sale de ahí?',
  puente: 'La última propiedad es una suma de muchos términos. Se demuestra igual: un conjunto, contado de dos formas. Pero ahora se clasifica según el elemento más grande.',
  escena: {
    id: 'lider', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'personas $n$', min: 3, max: 6, valor: 5 },
      { id: 'k', etiqueta: 'comité $k$', min: 1, max: 6, valor: 3, maxDe: (e) => e.n },
    ],
    pasos: [
      { dur: 2600, texto: 'Lo que se cuenta: <b>un comité de $k$ personas con un líder</b> <span class="o">★</span> dentro. Las tres columnas muestran el mismo comité con el mismo líder.' },
      { dur: 4200, texto: '<b>Forma 1.</b> Primero el comité: $\\binom{n}{k}$. Luego, de los $k$ elegidos, el líder: $k$ opciones. Total: <span class="o">$k\\binom{n}{k}$</span>.' },
      { dur: 4600, texto: '<b>Forma 2.</b> Primero los $k - 1$ que no son líder: $\\binom{n}{k-1}$. Luego el líder, entre los $n - k + 1$ que quedan <span class="c">fuera</span>. Total: <span class="o">$(n - k + 1)\\binom{n}{k-1}$</span>.' },
      { dur: 4600, texto: '<b>Forma 3.</b> Primero el líder, entre <span class="c">todos</span>: $n$ opciones. Luego los otros $k - 1$ entre los $n - 1$ restantes. Total: <span class="o">$n\\binom{n-1}{k-1}$</span>.' },
      { dur: 4000, texto: 'Abajo están <em>todos</em> los comités con líder, cada uno una vez. Las tres formas los cuentan sin repetir ni olvidar ninguno, así que dan el mismo número.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = Math.min(e.k, n), P = [];
      for (let m = 0; m < 3; m++) {
        const alfa = ev(q(0), m * 0.15, m * 0.15 + 0.5);
        const t = paso === 0 ? 1 : paso - 1 === m ? q(m + 1) : paso - 1 > m ? 1 : 0;
        panel(P, m, n, k, t, alfa);
      }
      if (paso === 4) {
        const pares = subconjuntos(n, k).flatMap((s) => s.map((l) => ({ s, l }))), fw = n * 10 + 20;
        const pos = enRejilla(pares.length, 60, 1040, 440, 560, fw, 30);
        const sc = Math.min(1.4, (pos.length > 1 ? Math.min(...pos.slice(1).map((p, i) => (p[1] === pos[i][1] ? p[0] - pos[i][0] : Infinity))) : fw) / fw);
        const { miembros, lider } = ejemplo(n, k);
        pares.forEach(({ s, l }, i) => {
          const [x, y] = pos[i], ap = ev(q(4), (i / pares.length) * 0.5, (i / pares.length) * 0.5 + 0.3), d = 10 * sc, x0 = x - ((n - 1) * d) / 2;
          const esEj = s.join() === miembros.join() && l === lider;
          for (let j = 0; j < n; j++) {
            const on = s.includes(j);
            P.push(luz(x0 + j * d, y, { r: j === l ? 4 * sc : on ? 2.8 * sc : 1.4 * sc, color: j === l ? ORO : on ? VIOLETA : GRIS, alfa: ap * (on ? 1 : 0.45), brillo: j === l ? 10 : 0 }));
          }
          if (esEj) P.push(caja(x0 - 6, y - 9, (n - 1) * d + 12, 18, { color: ORO, radio: 6, alfa: ap, ancho: 1.2, alfaRelleno: 0 }));
        });
        P.push(tex(550, 595, R`${k}\binom{${n}}{${k}} = ${n - k + 1}\binom{${n}}{${k - 1}} = ${n}\binom{${n - 1}}{${k - 1}} = ${pares.length}`, { clave: 'tres', tam: 23, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(4), 0.5, 0.9)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$ y $k$: los tres números de oro coinciden siempre.</li><li>En la forma 2 fíjate en los <span class="c">anillos cian</span>: son los candidatos a líder, los que <em>no</em> se eligieron antes. Son $n - k + 1$.</li><li>En el paso 5, cada ficha es un comité (violeta) con su líder (oro). La que tiene marco es la de las columnas.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Inventa un objeto, aquí «un comité con un líder», y cuéntalo construyéndolo en distinto orden. Cada orden de construcción da una fórmula. Como todas cuentan lo mismo, son iguales.' },
    { tipo: 'ejemplo', texto: 'De 5 personas, comités de 3 con líder:', tabla: [['Comité y luego líder', '10 · 3 = 30'], ['2 miembros y luego líder de fuera', '10 · 3 = 30'], ['Líder y luego 2 miembros', '5 · 6 = 30']], cierre: 'Tres caminos distintos, un único número: 30 comités con líder.' },
    { tipo: 'simbolos', intro: 'Cada factor es una decisión.', piezas: [
      { tex: R`k\binom{n}{k}`, dice: 'Comité, y luego el líder entre sus $k$ miembros.' },
      { tex: R`(n-k+1)\binom{n}{k-1}`, dice: 'Los $k - 1$ sin cargo, y luego el líder entre los $n - (k - 1)$ que quedan.' },
      { tex: R`n\binom{n-1}{k-1}`, dice: 'El líder entre los $n$, y luego los otros $k - 1$ entre los $n - 1$ que quedan.' },
    ], todo: R`k\binom{n}{k} = (n-k+1)\binom{n}{k-1} = n\binom{n-1}{k-1}`, lee: '«Tres formas de construir el mismo comité con líder».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 3', tex: '$$k\\binom{n}{k} = (n - k + 1)\\binom{n}{k-1} = n\\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Tres formas de elegir un comité con líder', plan: 'Las tres expresiones cuentan el número de formas de seleccionar un subgrupo de $k$ personas de un grupo de $n$ personas y asignar a uno como líder.', pasos: [
      { texto: 'La primera expresión cuenta de cuántas formas se puede seleccionar $k$ de $n$ y de los $k$ seleccionados escoger uno de ellos para ser el líder, lo cual por principio de multiplicación queda $k\\binom{n}{k}$.', porque: 'Elegido el comité, el líder sale de sus $k$ miembros; el número de opciones no depende de qué comité fue.' },
      { texto: 'La segunda expresión cuenta de cuántas formas se puede seleccionar $k - 1$ personas del grupo y de las restantes seleccionar a una como líder y agregarla a la selección anterior, teniéndose finalmente cuántos subgrupos hay de $k$ personas y una de ellas líder: $(n - k + 1)\\binom{n}{k-1}$.', porque: 'Tras elegir $k - 1$ quedan $n - k + 1$ candidatos. Cada comité con líder sale exactamente una vez: los $k - 1$ son el comité sin el líder.' },
      { texto: 'La tercera expresión cuenta de cuántas formas se puede seleccionar al líder entre las $n$ personas del grupo y luego seleccionar a $k - 1$ miembros de las $n - 1$ personas restantes, contando de igual modo los subgrupos de $k$ personas donde una de ellas es líder.', porque: '$n$ opciones de líder, y para cada una $\\binom{n-1}{k-1}$ formas de completar.' },
      { texto: 'Las tres cuentan el mismo conjunto, luego son iguales.', porque: 'Doble (aquí, triple) conteo.' },
    ] },
    { tipo: 'nota', titulo: 'Por qué ninguna forma repite', texto: 'La clave es que cada construcción da <em>cada</em> comité con líder exactamente una vez. En la forma 2, por ejemplo, el comité {a, c, d} con líder c sale solo de elegir primero {a, d} y luego c. Si una construcción pudiera llegar al mismo objeto por dos caminos, habría que dividir.<span class="anadido">Esta observación no está en la conferencia: es lo que justifica el principio de la multiplicación en cada forma.</span>' },
  ],
  tecnicas: [
    { titulo: 'Construye en otro orden', texto: 'Si tienes una fórmula con un producto, léela como «primero esto, luego aquello». Cambiar el orden de las decisiones da otra fórmula para el mismo número.' },
    { titulo: 'Añade una marca', texto: 'Un objeto con una marca (un líder, un elemento distinguido) es un truco clásico: $k\\binom{n}{k}$ aparece en muchas identidades, como $\\sum_k k\\binom{n}{k} = n2^{n-1}$ de la Clase práctica 8.' },
  ],
  retos: [
    { id: 'presidente', tipo: 'calcular', enunciado: 'De 8 personas se forma un comité de 4 con un presidente dentro. ¿Cuántas formas hay?', respuesta: 280, pistas: ['$4\\binom{8}{4}$ o $8\\binom{7}{3}$.'], explicacion: '$8 \\cdot 35 = 280$.' },
    { id: 'despeja', tipo: 'calcular', enunciado: 'Usa $k\\binom{n}{k} = n\\binom{n-1}{k-1}$ para calcular $\\binom{10}{4}$ sabiendo que $\\binom{9}{3} = 84$.', respuesta: 210, pistas: ['$4\\binom{10}{4} = 10 \\cdot 84$.'], explicacion: '$\\binom{10}{4} = \\frac{10 \\cdot 84}{4} = 210$.' },
    { id: 'sesenta', tipo: 'manipular', enunciado: 'En la escena, busca $n$ y $k$ con exactamente 60 comités con líder.', cumple: (e) => Math.min(e.k, e.n) * combinaciones(e.n, Math.min(e.k, e.n)) === 60, pendiente: (e) => `Ahora hay ${Math.min(e.k, e.n) * combinaciones(e.n, Math.min(e.k, e.n))}.`, pistas: ['Prueba con $n = 6$.'], explicacion: '$n = 6$, $k = 3$: $3 \\cdot 20 = 60 = 6 \\cdot \\binom{5}{2}$.' },
    { id: 'por-que-n-k-1', tipo: 'elegir', enunciado: 'En la forma 2, ¿por qué el líder se elige entre $n - k + 1$ personas?', opciones: ['Porque ya se eligieron $k - 1$, y el líder debe ser otra persona', 'Porque el líder no puede estar en el comité', 'Porque hay que restar el líder dos veces', 'Por la simetría $\\binom{n}{k} = \\binom{n}{n-k}$'], correcta: 0, explicacion: '$n - (k - 1) = n - k + 1$ personas siguen disponibles.' },
    { id: 'suma-k', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_{k=0}^{n} k\\binom{n}{k} = n\\,2^{n-1}$.', pistas: ['Cuenta los comités de cualquier tamaño con un líder.'], solucion: [
      { texto: 'Contemos los pares (comité, líder) donde el comité tiene cualquier tamaño.', porque: 'El objeto que se inventa.' },
      { texto: 'Por tamaños: con $k$ miembros hay $k\\binom{n}{k}$. Sumando todos los tamaños, el lado izquierdo.', porque: 'Principio de la suma.' },
      { texto: 'Líder primero: $n$ opciones. Cada uno de los otros $n - 1$ está o no en el comité: $2^{n-1}$. Total $n\\,2^{n-1}$.', porque: 'Principio de la multiplicación.' },
      { texto: 'Los dos lados cuentan lo mismo.', porque: 'Doble conteo.' },
    ] },
  ],
};
