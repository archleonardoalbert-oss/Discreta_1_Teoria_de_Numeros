import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import { enRejilla } from './8-4-pascal.js';

const R = String.raw;

/** Ficha de un subconjunto de {1, …, N}: los elegidos encendidos, el mayor en oro, lo de su derecha apagado. */
function ficha(P, x, y, N, s, { alfa = 1, esc = 1, marcaMayor = 0 } = {}) {
  const d = 12 * esc, x0 = x - ((N - 1) * d) / 2, mayor = s[s.length - 1];
  P.push(caja(x0 - 8 * esc, y - 9 * esc, (N - 1) * d + 16 * esc, 18 * esc, { color: GRIS, radio: 7, alfa: alfa * 0.45, brillo: 0, alfaRelleno: 0.03, ancho: 1 }));
  for (let i = 0; i < N; i++) {
    const on = s.includes(i), esMayor = i === mayor, derecha = i > mayor;
    P.push(luz(x0 + i * d, y, { r: on ? 3.6 * esc : 2 * esc, color: esMayor ? mezcla(VIOLETA, ORO, marcaMayor) : on ? VIOLETA : GRIS, alfa: alfa * (on ? 1 : 0.5) * (derecha ? 1 - 0.6 * marcaMayor : 1), brillo: on ? 8 : 0 }));
  }
}

export default {
  id: '8-6-hockey',
  titulo: 'El palo de hockey',
  origen: 'Cuarta propiedad de los coeficientes en la Conferencia 8: la suma de una diagonal del triángulo, contando según el mayor elemento elegido.',
  pregunta: '$\\binom{2}{2} + \\binom{3}{2} + \\binom{4}{2} + \\binom{5}{2} = 1 + 3 + 6 + 10 = 20 = \\binom{6}{3}$. ¿Casualidad? En el triángulo de Pascal esa suma dibuja un palo de hockey.',
  puente: 'Hasta aquí, todos los objetos eran distintos. En la próxima parada aparecen objetos repetidos: letras iguales que, al intercambiarse, no cambian nada.',
  escena: {
    id: 'hockey', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'hasta $n$', min: 3, max: 6, valor: 5 },
      { id: 'k', etiqueta: '$k$', min: 1, max: 5, valor: 2, maxDe: (e) => e.n - 1 },
    ],
    pasos: [
      { dur: 2800, texto: 'Lo que se cuenta: subconjuntos de <span class="o">$k + 1$</span> elementos de $\\{1, 2, \\ldots, n + 1\\}$. Hay $\\binom{n+1}{k+1}$. Aquí están todos.' },
      { dur: 3000, texto: 'Mira el <span class="o">mayor</span> elemento de cada subconjunto, el de más a la derecha. Lo que hay a su derecha queda vacío.' },
      { dur: 4200, texto: 'Se agrupan por la posición del mayor. Si el mayor está en la posición $j + 1$, los otros $k$ están entre las posiciones $1, \\ldots, j$: hay <span class="v">$\\binom{j}{k}$</span>.' },
      { dur: 3400, texto: 'El mayor puede estar en $k + 1, k + 2, \\ldots, n + 1$. Sumando los grupos sale el total: <span class="o">$\\binom{k}{k} + \\binom{k+1}{k} + \\cdots + \\binom{n}{k} = \\binom{n+1}{k+1}$</span>.' },
      { dur: 4200, texto: 'En el triángulo de Pascal, los sumandos bajan por una diagonal (el mango) y el resultado queda justo debajo, torcido (la pala). Por eso se llama <b>palo de hockey</b>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = Math.min(e.k, n - 1), N = n + 1, P = [], todos = subconjuntos(N, k + 1), T = todos.length;
      const esc = 1.15, fw = (N * 12 + 20) * esc, fh = 26 * esc;
      const g0 = enRejilla(T, 70, 1030, 110, 500, fw, fh);
      const agrupa = paso >= 2 ? ev(q(2), 0, 0.8) : 0, fuera = paso >= 4 ? ev(q(4), 0, 0.4) : 0;
      const grupos = n - k + 1, colW = Math.min(200, 1000 / grupos), maxC = combinaciones(n, k), dy = Math.min(fh * 1.05, 360 / maxC);
      const cuenta = Array(N).fill(0);
      todos.forEach((s, i) => {
        const m = s[s.length - 1], g = m - k, r = cuenta[m]++;
        const [bx, by] = [550 + (g - (grupos - 1) / 2) * colW, 160 + r * dy];
        const sc = mix(1, Math.min(1, (colW - 10) / fw, dy / fh), agrupa);
        ficha(P, mix(g0[i][0], bx, agrupa), mix(g0[i][1], by, agrupa), N, s, { alfa: ev(q(0), (i / T) * 0.6, (i / T) * 0.6 + 0.3) * (1 - fuera), esc: esc * sc, marcaMayor: paso >= 1 ? ev(q(1), 0, 0.6) : 0 });
      });
      if (paso >= 2) for (let g = 0; g < grupos; g++) {
        const j = g + k, x = 550 + (g - (grupos - 1) / 2) * colW, a = ev(q(2), 0.5, 0.9) * (1 - fuera);
        P.push(texto(x, 118, `mayor en ${j + 1}`, { tam: 13, color: ORO, alfa: a }));
        P.push(tex(x, 160 + combinaciones(j, k) * dy + 14, R`\binom{${j}}{${k}} = ${combinaciones(j, k)}`, { clave: `g${g}`, tam: 18, color: VIOLETA, alfa: Math.max(0.001, a) }));
      }
      if (paso === 0) P.push(texto(550, 545, `${T} subconjuntos de ${k + 1} elementos de {1, …, ${N}}`, { tam: 16, color: ORO, alfa: ev(q(0), 0.6, 1) }));
      if (paso >= 3) {
        const suma = Array.from({ length: n - k + 1 }, (_, g) => R`\binom{${g + k}}{${k}}`).join(' + ');
        P.push(tex(550, 592, R`${suma} = \binom{${N}}{${k + 1}} = ${T}`, { clave: 'suma', tam: n - k > 3 ? 20 : 23, color: ORO, brillo: 8, alfa: Math.max(0.001, paso === 3 ? ev(q(3), 0.2, 0.7) : 1) }));
      }
      if (paso === 4) {
        const dx = 66, dyT = Math.min(62, 440 / (N + 1)), y0 = 80, cx = 550, pos = (f, j) => [cx + (j - f / 2) * dx, y0 + f * dyT];
        for (let f = 0; f <= N; f++) for (let j = 0; j <= f; j++) {
          const mango = j === k && f >= k && f <= n, pala = f === N && j === k + 1;
          const [x, y] = pos(f, j);
          P.push(texto(x, y, String(combinaciones(f, j)), { tam: pala ? 26 : mango ? 22 : 17, color: pala ? ORO : mango ? VIOLETA : GRIS, alfa: fuera * (mango || pala ? 1 : 0.55), brillo: pala ? 14 : mango ? 8 : 0 }));
        }
        const pts = []; for (let f = k; f <= n; f++) pts.push(pos(f, k));
        pts.push(pos(N, k + 1));
        P.push(trazo(pts.map(([x, y]) => [x - 26, y]), { color: VIOLETA, ancho: 2, alfa: fuera * 0.7, hasta: ev(q(4), 0.4, 0.9), brillo: 8 }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$ y $k$: en el paso 3, cada columna tiene $\\binom{j}{k}$ fichas, y las columnas crecen como una diagonal de Pascal.</li><li>En cada ficha, lo que está a la derecha del punto de oro está apagado: por eso el resto se elige solo entre las posiciones anteriores.</li><li>En el paso 5, el trazo violeta recorre el mango y termina en la pala de oro.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para contar los subconjuntos de $k + 1$ elementos de $\\{1, \\ldots, n + 1\\}$, clasifícalos según cuál es su elemento <b>más grande</b>. Si el más grande es $j + 1$, los otros $k$ están por debajo, en $\\{1, \\ldots, j\\}$. Cada clase es un $\\binom{j}{k}$, y todas juntas son el total.' },
    { tipo: 'ejemplo', texto: 'Subconjuntos de 3 elementos de $\\{1, \\ldots, 6\\}$, según su mayor:', tabla: [['Mayor 3', '{1,2,3} → 1 = C(2,2)'], ['Mayor 4', '3 = C(3,2)'], ['Mayor 5', '6 = C(4,2)'], ['Mayor 6', '10 = C(5,2)'], ['Total', '20 = C(6,3)']], cierre: 'El mayor no puede ser 1 ni 2: debajo no cabrían los otros dos.' },
    { tipo: 'simbolos', intro: 'La suma, escrita con sumatorio.', piezas: [
      { tex: R`\sum_{j=k}^{n}`, dice: 'Una clase por cada posición posible del mayor, que es $j + 1$, con $j$ de $k$ a $n$.' },
      { tex: R`\binom{j}{k}`, dice: 'Los otros $k$ elementos, elegidos entre los $j$ que hay por debajo del mayor.' },
      { tex: R`\binom{n+1}{k+1}`, dice: 'Todos los subconjuntos de $k + 1$ de $\\{1, \\ldots, n + 1\\}$, sin clasificar.' },
    ], todo: R`\sum_{j=k}^{n} \binom{j}{k} = \binom{n+1}{k+1}`, lee: '«Clasificar por el mayor y sumar las clases da el total».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 4', tex: '$$\\binom{k}{k} + \\binom{k+1}{k} + \\binom{k+2}{k} + \\cdots + \\binom{n}{k} = \\binom{n+1}{k+1}$$ o lo que es lo mismo $\\sum_{j=k}^{n} \\binom{j}{k} = \\binom{n+1}{k+1}$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'El palo de hockey', plan: 'El lado derecho cuenta subconjuntos de $k + 1$ elementos; el izquierdo, los mismos, clasificados según la posición del último elegido.', pasos: [
      { texto: 'El miembro derecho de la igualdad representa el número de formas en que se pueden seleccionar $k + 1$ elementos de un conjunto de $n + 1$ elementos.', porque: 'Definición de $\\binom{n+1}{k+1}$.' },
      { texto: 'Cada sumando de la parte izquierda representa de cuántas formas seleccionar $k + 1$ elementos, pero en cada uno fijando que el $(k + 1)$-ésimo elemento es el que ocupa la posición $k + i + 1$ y que los restantes $k$ elementos se toman de la posición 1 a la $k + i$.', porque: 'Ordenando los elegidos de menor a mayor, el $(k + 1)$-ésimo es el mayor. Los demás tienen que estar antes que él.' },
      { texto: '$\\binom{k}{k}$ cuenta los casos donde se toman $k$ elementos desde el 1 al $k$ y el elemento $k + 1$ es el que toma la posición $k + 1$; $\\binom{k+1}{k}$ cuenta los casos donde se toman $k$ elementos desde el 1 al $k + 1$ y el elemento $k + 1$ toma la posición $k + 2$;', porque: 'Es el caso $i = 0$ y el caso $i = 1$.' },
      { texto: 'y así sucesivamente hasta que $\\binom{n}{k}$ cuenta los casos donde se toman $k$ elementos desde el 1 al $n$ y el elemento $k + 1$ es el que toma la posición $n + 1$.', porque: 'El mayor no puede estar más allá de $n + 1$.' },
      { texto: 'Al sumar todos estos términos se obtiene en general el número de formas de escoger $k + 1$ elementos de un conjunto de $n + 1$ elementos.', porque: 'Principio de la suma: cada subconjunto tiene un único mayor, así que está en exactamente una clase.' },
    ] },
    { tipo: 'nota', titulo: 'Para qué sirve', texto: 'Convierte sumas en una sola combinación. Por ejemplo, $1 + 2 + \\cdots + n = \\binom{1}{1} + \\binom{2}{1} + \\cdots + \\binom{n}{1} = \\binom{n+1}{2}$. La Clase práctica 8 la usa para sumar cuadrados.' },
  ],
  tecnicas: [
    { titulo: 'Clasifica por el mayor', texto: 'Para contar subconjuntos, caminos o palabras, clasifícalos por su último elemento (el mayor, la última posición, el último paso). Cada clase es un problema más pequeño.' },
    { titulo: 'Sumas de una diagonal', texto: 'Una suma $\\sum_j \\binom{j}{k}$ con $k$ fijo es el palo de hockey. Si la reconoces, la suma se colapsa en un solo número.' },
  ],
  retos: [
    { id: 'triangulares', tipo: 'calcular', enunciado: 'Calcula $\\binom{2}{2} + \\binom{3}{2} + \\cdots + \\binom{9}{2}$.', respuesta: 120, pistas: ['Es el palo de hockey con $k = 2$, $n = 9$.'], explicacion: '$\\binom{10}{3} = 120$.' },
    { id: 'gauss', tipo: 'calcular', enunciado: 'Calcula $1 + 2 + \\cdots + 20$ como un palo de hockey.', respuesta: 210, pistas: ['$j = \\binom{j}{1}$.'], explicacion: '$\\sum_{j=1}^{20} \\binom{j}{1} = \\binom{21}{2} = 210$.' },
    { id: 'treinta-y-cinco', tipo: 'manipular', enunciado: 'En la escena, busca $n$ y $k$ con 35 subconjuntos en total.', cumple: (e) => combinaciones(e.n + 1, Math.min(e.k, e.n - 1) + 1) === 35, pendiente: (e) => `Ahora hay ${combinaciones(e.n + 1, Math.min(e.k, e.n - 1) + 1)}.`, pistas: ['$35 = \\binom{7}{3} = \\binom{7}{4}$.'], explicacion: '$n = 6$ y $k = 2$ o $k = 3$.' },
    { id: 'cual-clase', tipo: 'elegir', enunciado: 'El subconjunto $\\{2, 5, 6\\}$ de $\\{1, \\ldots, 7\\}$, ¿en qué sumando se cuenta?', opciones: ['$\\binom{5}{2}$: el mayor es 6 y los otros dos salen de $\\{1, \\ldots, 5\\}$', '$\\binom{6}{2}$', '$\\binom{2}{2}$', 'En dos sumandos'], correcta: 0, explicacion: 'Mayor en la posición 6 = $j + 1$, así que $j = 5$.' },
    { id: 'clasifica', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_{j=0}^{n-1} 2^j = 2^n - 1$.', pistas: ['Clasifica los subconjuntos no vacíos de $\\{1, \\ldots, n\\}$ por su mayor elemento.'], solucion: [
      { texto: 'Hay $2^n - 1$ subconjuntos no vacíos de $\\{1, \\ldots, n\\}$.', porque: 'Todos menos el vacío.' },
      { texto: 'Si el mayor es $j + 1$, el resto es cualquier subconjunto de $\\{1, \\ldots, j\\}$: $2^j$ opciones.', porque: 'Cada uno de los $j$ elementos de debajo está o no está.' },
      { texto: 'Sumando sobre $j = 0, \\ldots, n - 1$ se cuentan todos, una vez cada uno.', porque: 'Cada subconjunto no vacío tiene un único mayor.' },
    ] },
  ],
};
