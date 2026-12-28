import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, instante, maquinaEnMarcha } from '../../motor/cinta.js';
import { contenido, ejecutar } from '../../nucleo/turing.js';
import { ROTAR as M } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-9-rotar.pelicula.js';

const DUR = 480;
const dur = (w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const rotada = (w) => (w ? w.at(-1) + w.slice(0, -1) : '');
const TAB = { x: 790, y: 160, ancho: 280, alto: 400, tam: 12 };

export default {
  id: '10-9-rotar',
  titulo: 'Rotar: memoria en el estado',
  origen: 'El ejercicio que la Conferencia 9 (versión 2) deja a los estudiantes: rotar a la derecha una cadena sobre {a, b, c}. La máquina es una solución nuestra.',
  pregunta: 'Hay que pasar la última letra al principio: <span class="v">abc</span> → <span class="o">cab</span>. La máquina tiene que llevar esa letra de un extremo al otro de la cinta. ¿Dónde la guarda mientras viaja, si solo puede leer una casilla?',
  puente: 'Una cinta obliga a ir y venir. Con dos cintas, muchas cosas se simplifican; la última parada lo prueba con los palíndromos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Los estados de una máquina son su memoria interna: finita, pero suficiente para recordar una cantidad acotada de información, como «qué letra estoy llevando». Para una letra de un alfabeto de 3 símbolos bastan 3 estados de transporte.' },
    { tipo: 'ejemplo', texto: 'Con abc:', tabla: [['q0 va al final', '<code>a b c $</code>'], ['q1 lee c, la borra, pasa a rc', '<code>a b $ $</code>'], ['rc vuelve a la izquierda', '<code>$ a b</code>'], ['rc escribe c en el blanco', '<code>c a b</code>']], cierre: 'La cadena ha quedado una casilla más a la izquierda, pero dice cab.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejercicio', tex: 'Construya una MT cuya función sea: dado el lenguaje $L$ sobre las cadenas del alfabeto $a, b, c$, rote todos los caracteres a la derecha. Es decir, todos los caracteres se mueven una posición a la derecha excepto el último, que caería en la primera posición. La idea es trabajar sobre la cinta. Recibiremos una cadena de caracteres y, al trabarnos en un estado final, la cadena resultante en la cinta será la rotación de la cadena original. Se deja la tarea a los estudiantes.' },
    { tipo: 'demo', titulo: 'Una solución', plan: 'Ir al final, recordar el último símbolo en el estado, borrarlo y escribirlo delante.<span class="anadido">La conferencia deja el ejercicio abierto. Esta máquina es nuestra y está comprobada con todas las cadenas de hasta 5 letras.</span>', pasos: [
      { texto: '$q_0$: con a, b o c, avanzar a la derecha; con <code>$</code>, retroceder y pasar a $q_1$.', porque: 'Buscar el final.' },
      { texto: '$q_1$: con una letra $x$, escribir <code>$</code>, retroceder y pasar a $r_x$. Con <code>$</code> (cadena vacía), pasar a $q_f$.', porque: 'El estado recuerda qué letra se borró.' },
      { texto: '$r_x$: con a, b o c, retroceder sin cambiar nada. Con <code>$</code>, escribir $x$ y pasar a $q_f$, que es final.', porque: 'El primer blanco a la izquierda está justo antes de la primera letra.' },
      { texto: 'Al terminar, la cinta contiene $x$ seguido de la cadena sin su última letra: la rotación.', porque: 'Son 6 estados y 20 reglas.' },
    ] },
    { tipo: 'nota', titulo: 'Rotar en el sitio', texto: 'Si se pidiera que la cadena rotada empezara exactamente en la misma casilla, habría que desplazar todas las letras una posición a la derecha, llevando cada una en el estado a la siguiente casilla. Es la misma técnica, repetida para cada letra.' },
  ],
  tecnicas: [
    { titulo: 'Recordar en el estado', texto: 'Si hay que llevar un dato de un sitio a otro y el dato es de un conjunto finito y pequeño, crea un estado por cada valor posible. El estado actual «es» el dato.' },
    { titulo: 'Usar el espacio de la izquierda', texto: 'La cinta es infinita en las dos direcciones. Escribir delante del principio evita desplazar la cadena entera.' },
  ],
  retos: RETOS['10-9-rotar'],
};
