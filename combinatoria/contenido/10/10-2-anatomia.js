import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta } from '../../motor/cinta.js';
import RETOS from './retos.js';
import pelicula from './10-2-anatomia.pelicula.js';

const R = String.raw;
const MOVS = ['I', 'P', 'D'];
const CELDAS = { 0: 'b', 1: 'b', 2: 'a', 3: 'b', 4: 'a' };

export default {
  id: '10-2-anatomia',
  titulo: 'Anatomía de la máquina',
  origen: 'Los componentes de una máquina de Turing y su definición formal, en las dos versiones de la Conferencia 9 (séxtupla y 7-tupla), con su ejemplo δ(q3, a) = (q7, b, D).',
  pregunta: 'Turing quería capturar lo que hace una persona que calcula con lápiz y papel: mira un símbolo, piensa (está en cierto «estado de ánimo»), escribe, y mira el de al lado. ¿Qué es lo mínimo que hace falta para eso?',
  puente: 'Una máquina en marcha pasa por una sucesión de «fotos»: estado, cinta y posición. La próxima parada les pone nombre: configuraciones.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una máquina de Turing es una persona calculando, reducida a lo esencial: una hoja infinita (la cinta), un lápiz que solo toca una casilla a la vez (el cabezal) y una lista finita de instrucciones que dependen de lo que tiene en la cabeza (el estado) y de lo que ve (el símbolo).' },
    { tipo: 'ejemplo', texto: 'La regla $\\delta(q_3, a) = (q_7, b, D)$, leída en voz alta:', tabla: [['Condición', 'estoy en q3 y leo a'], ['Escribir', 'b en lugar de a'], ['Cambiar de estado', 'paso a q7'], ['Moverme', 'una casilla a la derecha (D)']], cierre: 'Si no hay ninguna regla para el estado y el símbolo actuales, la máquina se detiene: se «traba».' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Definición (máquina de Turing)', tex: 'Una Máquina de Turing es un séxtuplo $(Q, \\gamma, \\Sigma, \\delta, q_0, F)$ donde: $Q$ es un conjunto finito de estados; $\\gamma$, un conjunto finito de símbolos de cinta (alfabeto de cinta); $\\Sigma$, el alfabeto de entrada; $\\delta$, la función de transición; $q_0$, el estado inicial; $F$, los estados finales. $\\delta$ se define como $\\delta : Q \\times \\gamma \\to Q \\times \\gamma \\times \\{I, D, P\\}$, donde I es moverse a la izquierda, D moverse a la derecha y P quedarse en la posición.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Definición (7-tupla)', tex: 'Una Máquina de Turing determinista clásica es una 7-tupla $M = (Q, \\Sigma, \\Gamma, \\delta, q_0, F, B)$: $Q$, conjunto finito de estados; $\\Sigma$, alfabeto de entrada; $\\Gamma$, alfabeto de cinta ($\\Sigma \\subset \\Gamma$, incluyendo el símbolo blanco <code>$</code>); $\\delta$, función de transición $Q \\times \\Gamma \\to Q \\times \\Gamma \\times \\{L, R\\}$; $q_0$, estado inicial; $F$, conjunto de estados finales; $B$, símbolo nulo (blank).', lee: 'El alfabeto de cinta es mayor que el de entrada porque la máquina puede escribir símbolos auxiliares, como la X con la que «tacha».<span class="anadido">La versión 2 escribe $\\{L, R\\}$ en la definición, pero en sus tablas usa también el movimiento 0 (quedarse), como la P de la versión 1. Las dos versiones describen el mismo modelo.</span>' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Ejemplo', tex: '$\\delta(q_3, a) = (q_7, b, D)$: esto significa que se está parado en la cinta en el carácter $a$ y en el estado $q_3$; escribo en la cinta el carácter $b$, cambio al estado $q_7$ y me muevo una casilla en la cinta a la derecha.' },
    { tipo: 'nota', titulo: 'Determinista', texto: '$\\delta$ es una <em>función</em>: para cada pareja (estado, símbolo) hay como mucho una regla. La máquina nunca duda; lo que hace está decidido por lo que hay en la cinta. Las máquinas no deterministas, que sí pueden elegir, aparecen en la última parada.' },
  ],
  tecnicas: [
    { titulo: 'Leer una regla', texto: 'Una regla son dos datos de entrada (estado, símbolo leído) y tres de salida (nuevo estado, símbolo escrito, movimiento). Si te pierdes en una tabla, léela siempre en ese orden.' },
    { titulo: 'Finito por dentro, infinito por fuera', texto: 'Los estados y las reglas son finitos; la cinta no. Todo lo que la máquina «recuerda» de más tiene que escribirlo en la cinta.' },
  ],
  retos: RETOS['10-2-anatomia'],
};
