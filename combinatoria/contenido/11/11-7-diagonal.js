import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { ovalo } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-7-diagonal.pelicula.js';

const R = String.raw;
/** La tabla de la conferencia (filas M1..M4) y dos filas más. true = «para». */
export const TABLA0 = [
  [true, false, true, true, false, true],
  [false, false, false, true, true, false],
  [true, true, true, false, false, true],
  [false, true, false, false, true, true],
  [true, false, false, true, true, false],
  [false, true, true, false, true, false],
];
const N = 6, X0 = 250, Y0 = 120, CW = 100, CH = 52;
const celda = (i, j) => [X0 + j * CW, Y0 + i * CH];
export const tablaDe = (e) => (Array.isArray(e.estado?.tabla) && e.estado.tabla.length === N ? e.estado.tabla : TABLA0);
export const filaD = (T) => T.map((fila, i) => !fila[i]);

export default {
  id: '11-7-diagonal',
  titulo: 'Diagonalización',
  origen: 'La tabla infinita de la Conferencia 10 que explica por qué la prueba de la parada se llama diagonalización, el Corolario 6 y la clasificación de los lenguajes en tres niveles.',
  pregunta: 'Pon todas las máquinas en fila y anota, para cada una, con qué códigos se detiene. ¿Puede haber una máquina cuya fila sea distinta de todas las filas de la tabla?',
  puente: 'Ya hay un problema indecidible. Para los demás no hace falta repetir la diagonal: basta <em>reducir</em> la parada a ellos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si todas las máquinas caben en una lista, se puede construir una «máquina» que difiere de cada una en un punto: en su propia casilla de la diagonal. Esa máquina no puede estar en la lista. Como $D$ se construye con $H$, si $H$ existiera $D$ sería una máquina más: contradicción.' },
    { tipo: 'ejemplo', texto: 'Con el trozo de tabla de la conferencia:', tabla: [['Diagonal', 'para, no, para, no'], ['Fila de D', 'no, para, no, para'], ['D vs M₃', 'difieren en la columna 3']], cierre: 'Es la tabla de la conferencia, con dos filas más en la escena.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: '¿Por qué se llama diagonalización?', tex: 'Pongamos todas las máquinas en fila ($M_1, M_2, \\ldots$) y hagamos una tabla infinita: en la fila $i$ y la columna $j$ anotamos si $M_i$ se detiene con la entrada $\\langle M_j \\rangle$. La máquina $D$ se construye mirando la diagonal y haciendo lo contrario. La fila de $D$ difiere de la fila de cada $M_i$ al menos en la columna $i$. Pero $D$ es una MT, así que su fila tendría que ser una de las de la tabla: en la casilla donde la fila de $D$ se cruza con la columna $\\langle D \\rangle$ tendría que diferir de sí misma. Es el mismo argumento con el que Cantor demostró que hay más números reales que naturales.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Corolario 6', tex: '$\\overline{\\text{PARADA}}$ (las parejas $\\langle M, w \\rangle$ tales que $M$ no se detiene con $w$) no es reconocible.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Corolario 6', pasos: [
      { texto: 'PARADA es reconocible.', porque: 'Teorema 4.' },
      { texto: 'Si $\\overline{\\text{PARADA}}$ también lo fuera, por el Teorema 3 PARADA sería decidible.', porque: 'Decidible ⟺ ella y su complemento reconocibles.' },
      { texto: 'Contradicción con el Teorema 5: $\\overline{\\text{PARADA}}$ no es reconocible.', porque: 'PARADA no es decidible.' },
    ] },
    { tipo: 'nota', titulo: 'Casi todos los lenguajes son no reconocibles', texto: 'Hay tantas máquinas de Turing como números naturales (parada 2), pero tantos lenguajes como números reales: un lenguaje es un subconjunto de $\\Sigma^*$, y el argumento diagonal de Cantor muestra que no se pueden poner en lista. Así que «casi todos» los lenguajes no los reconoce ninguna máquina. La conferencia lo deja para la clase práctica.' },
  ],
  tecnicas: [
    { titulo: 'Diagonalizar', texto: 'Para probar que una lista no contiene algo, construye ese algo eligiendo, en la posición $i$, lo contrario de lo que hace el elemento $i$ de la lista.' },
    { titulo: 'Tres niveles', texto: 'Ante un lenguaje nuevo, pregúntate en qué nivel está: ¿decidible?, ¿reconocible pero no decidible?, ¿ni siquiera reconocible? El Teorema 3 conecta los tres.' },
  ],
  retos: RETOS['11-7-diagonal'],
};
