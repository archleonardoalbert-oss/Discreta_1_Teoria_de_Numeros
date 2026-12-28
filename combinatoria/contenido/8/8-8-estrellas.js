import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-8-estrellas.pelicula.js';

const R = String.raw;
const FILA_Y = 410;

/** Barras repartidas: el reparto más parejo posible. */
export function barrasPorDefecto(n, k) {
  const out = []; let acc = 0;
  for (let c = 0; c < k - 1; c++) { acc += Math.floor((n + c) / k); out.push(acc + c); }
  return out;
}
const validas = (b, n, k) => Array.isArray(b) && b.length === k - 1 && b.every((x, i) => x >= 0 && x < n + k - 1 && (i === 0 || x > b[i - 1]));
export const barrasDe = (e, n, k) => (validas(e.estado?.barras, n, k) ? e.estado.barras : barrasPorDefecto(n, k));
/** Cuántas luces caen en cada categoría, leyendo la fila de izquierda a derecha. */
export function reparto(barras, n, k) {
  const out = []; let prev = -1;
  for (const b of [...barras, n + k - 1]) { out.push(b - prev - 1); prev = b; }
  return out;
}
const slotX = (m, i) => 550 + (i - (m - 1) / 2) * Math.min(76, 900 / m);
const cajaX = (k, c) => 550 + (c - (k - 1) / 2) * Math.min(250, 960 / k);

/** Las categorías con sus luces dentro. */
function categorias(P, k, cuenta, alfa, { extra = null } = {}) {
  for (let c = 0; c < k; c++) {
    const x = cajaX(k, c);
    P.push(caja(x - 90, 100, 180, 150, { color: CIAN, radio: 16, alfa, alfaRelleno: 0.04 }));
    P.push(texto(x, 84, `categoría ${c + 1}`, { tam: 13, color: CIAN, alfa }));
    for (let j = 0; j < cuenta[c]; j++) {
      const reservada = extra && j === 0;
      P.push(luz(x - 60 + (j % 5) * 30, 135 + Math.floor(j / 5) * 34, { r: 8, color: reservada ? ROSA : ORO, alfa, brillo: 12 }));
    }
    P.push(texto(x, 272, String(cuenta[c]), { tam: 20, color: ORO, alfa, brillo: 6 }));
  }
}

export default {
  id: '8-8-estrellas',
  titulo: 'Estrellas y barras',
  origen: 'Los teoremas de la Conferencia 8 sobre repartir objetos iguales en categorías diferentes: con categorías vacías y sin ellas.',
  pregunta: 'Hay 7 caramelos <em>iguales</em> y 3 niños. ¿De cuántas formas se pueden repartir, si algún niño puede quedarse sin nada? ¿Y si todos reciben al menos uno?',
  puente: 'Los repartos de la parada son, leídos como listas de números, las composiciones de $n$. La próxima parada las define y cuenta todas a la vez.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si los objetos son iguales, un reparto es una lista de números: cuántos van a cada categoría. Esa lista se dibuja como una fila de estrellas separadas por barras, y la fila se decide eligiendo qué huecos son barras.' },
    { tipo: 'ejemplo', texto: '7 caramelos iguales para 3 niños:', tabla: [['★★★ | | ★★★★', '(3, 0, 4)'], ['★★ | ★★★ | ★★', '(2, 3, 2)'], ['| ★★★★★★★ |', '(0, 7, 0)'], ['Total de filas', 'C(9, 2) = 36']], cierre: 'Si cada niño debe recibir al menos uno: se da uno a cada uno y se reparten los 4 restantes, $\\binom{6}{2} = 15$.' },
    { tipo: 'simbolos', intro: 'Las dos fórmulas.', piezas: [
      { tex: R`n + k - 1`, dice: 'Los huecos de la fila: $n$ estrellas y $k - 1$ barras.' },
      { tex: R`\binom{n+k-1}{k-1}`, dice: 'Qué huecos son barras. El resto, estrellas.' },
      { tex: R`\binom{n-1}{k-1}`, dice: 'Lo mismo tras dar una a cada categoría: quedan $n - k$ objetos, y $(n - k) + k - 1 = n - 1$.' },
    ], todo: R`\binom{n+k-1}{k-1} \quad\text{y}\quad \binom{n-1}{k-1}`, lee: '«Con vacías permitidas» y «sin vacías».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de formas de particionar $n$ objetos iguales en $k$ categorías diferentes es $$\\binom{n+k-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Estrellas y barras', plan: 'Una biyección entre repartos y filas con $k - 1$ separadores.', pasos: [
      { texto: 'Este problema es equivalente a tener una secuencia de $n + k - 1$ elementos iguales y convertir a $k - 1$ de estos elementos en separadores.', porque: 'Cada reparto $(x_1, \\ldots, x_k)$ se escribe como $x_1$ estrellas, una barra, $x_2$ estrellas, una barra… Y cada fila con $k - 1$ barras se lee como un reparto: las estrellas antes de la primera barra van a la categoría 1, etc.' },
      { texto: 'Luego, la solución es el conjunto de todas las posibles combinaciones de $k - 1$ posiciones que pueden ser seleccionadas como separadores, y esto es $\\binom{n+k-1}{k-1}$.', porque: 'La fila queda decidida por el conjunto de posiciones de las barras: una combinación de $n + k - 1$ en $k - 1$.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de formas de particionar $n$ objetos iguales en $k$ categorías diferentes de modo que ninguna categoría quede vacía es $$\\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Sin categorías vacías', plan: 'Reducirlo al teorema anterior: primero se garantiza uno en cada categoría.', pasos: [
      { texto: 'La idea de solución es igual que la anterior de tomar $n + k - 1$ y de ellos seleccionar $k - 1$ como separadores, pero es necesario garantizar que ninguna categoría quede vacía.', porque: 'Con el teorema anterior saldrían también los repartos con categorías vacías.' },
      { texto: 'Entonces de mis $n$ elementos iniciales tomo $k$, para garantizar que puedo asignar uno de ellos a cada categoría,', porque: 'Un reparto sin vacías, quitando un objeto de cada categoría, da un reparto cualquiera de $n - k$ objetos; y añadiéndolo se vuelve. Es una biyección.' },
      { texto: 'y luego procedo a agregar las $k - 1$ barritas, teniendo $\\binom{n-k+k-1}{k-1} = \\binom{n-1}{k-1}$.', porque: 'Teorema anterior con $n - k$ objetos.' },
    ] },
    { tipo: 'nota', titulo: 'Otra forma de verlo', texto: 'Pon las $n$ estrellas en fila: entre ellas hay $n - 1$ huecos. Un reparto sin vacías es elegir $k - 1$ de esos huecos para cortar (no puede haber dos cortes en el mismo hueco, ni en los extremos). Sale $\\binom{n-1}{k-1}$ directamente. La próxima parada usa esta idea.<span class="anadido">La conferencia no da este argumento.</span>' },
  ],
  tecnicas: [
    { titulo: 'Iguales en distintas: estrellas y barras', texto: 'Objetos iguales en cajas distintas: $\\binom{n+k-1}{k-1}$. Es la fórmula de las soluciones enteras no negativas de $x_1 + \\cdots + x_k = n$.' },
    { titulo: 'Mínimos: resta y reparte', texto: 'Si la categoría $i$ debe recibir al menos $m_i$, da primero esos $m_i$ y reparte libremente lo que queda: $x_i = y_i + m_i$ con $y_i \\ge 0$.' },
  ],
  retos: RETOS['8-8-estrellas'],
};
