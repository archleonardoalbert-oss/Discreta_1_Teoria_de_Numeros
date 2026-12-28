import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import { enRejilla } from './8-4-pascal.js';
import RETOS from './retos.js';
import pelicula from './8-6-hockey.pelicula.js';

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
  pelicula,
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
  retos: RETOS['8-6-hockey'],
};
