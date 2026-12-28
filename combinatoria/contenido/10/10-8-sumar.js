import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO } from '../../motor/colores.js';
import { luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { maquinaEnMarcha } from '../../motor/cinta.js';
import { contenido, ejecutar } from '../../nucleo/turing.js';
import { SUMA_UNO, SUMA_XY } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-8-sumar.pelicula.js';

const R = String.raw;
const DUR = 620;
const uno = (e) => '1'.repeat(e.x), dos = (e) => '1'.repeat(e.x) + '0' + '1'.repeat(e.y);
const TAB = { x: 780, y: 250, ancho: 290, alto: 170 };

export default {
  id: '10-8-sumar',
  titulo: 'Calcular: sumar en unario',
  origen: 'Las máquinas 3 y 4 de la Conferencia 9 (versión 1): f(x) = x + 1 y f(x, y) = x + y, con los números escritos como palotes.',
  pregunta: 'Una máquina de Turing también puede <em>calcular</em>: lo que deja escrito en la cinta al terminar es la respuesta. ¿Cómo se suma con una máquina que solo cambia un símbolo cada vez?',
  puente: 'Sumar en unario es casi no hacer nada. El ejercicio que la conferencia deja abierto exige mover información de un extremo al otro: rotar una cadena.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una máquina calcula una función cuando, al detenerse, deja la respuesta escrita en la cinta. En unario las cuentas se vuelven manipulaciones de palotes: sumar 1 es añadir un palote al final, y sumar dos números es pegarlos quitando el separador.' },
    { tipo: 'ejemplo', texto: 'La suma 3 + 2:', tabla: [['Entrada', '1 1 1 0 1 1'], ['Tras cambiar el 0 por 1', '1 1 1 1 1 1'], ['Tras borrar el último 1', '1 1 1 1 1'], ['Respuesta', '5 unos: 5']], cierre: 'Con 0 + 0 la entrada es solo «0»: se convierte en 1, se borra, y la cinta queda vacía: 0.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Calcular funciones', tex: 'Las Máquinas de Turing también se utilizan no solo para reconocer lenguajes, sino también para computar funciones. En estos casos la salida es lo que se deja escrito en la cinta. Un ejemplo es computar $f(x) = x + 1$. Una idea aquí es representar la entrada como 1\'s consecutivos. Otro ejemplo es computar $f(x, y) = x + y$. Aquí de nuevo cada número se representa en la entrada como 1\'s consecutivos pero se toma al 0 como separador entre números.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Las dos máquinas', tex: '$x + 1$: $\\delta(q_0, 1) = (q_0, 1, D)$, $\\delta(q_0, *) = (q_1, 1, P)$, con $q_1$ final.<br>$x + y$: $\\delta(q_0, 1) = (q_0, 1, D)$, $\\delta(q_0, 0) = (q_1, 1, D)$, $\\delta(q_1, 1) = (q_1, 1, D)$, $\\delta(q_1, *) = (q_2, *, I)$, $\\delta(q_2, 1) = (q_3, *, P)$, con $q_3$ final.', lee: 'Leídas de las figuras de la conferencia, con el orden (estado, símbolo, movimiento).' },
    { tipo: 'nota', titulo: 'Con la Conferencia 9 de la otra versión', texto: 'La versión 2 lo dice así: una MT puede validar la entrada (acepta o no) o computar una salida. Depende de cómo la interpretemos nos interesará lo que quede en la cinta o no. Es la misma máquina vista con otros ojos.' },
  ],
  tecnicas: [
    { titulo: 'Elegir la representación', texto: 'Cómo se escriben los datos en la cinta decide lo difícil que es la máquina. En unario, sumar es trivial; en binario la máquina sería más corta en pasos pero más complicada en reglas.' },
    { titulo: 'Arreglar al final', texto: 'A veces es más fácil hacer «un poco de más» y corregirlo después: convertir el separador en 1 sobra un palote, que se borra al final.' },
  ],
  retos: RETOS['10-8-sumar'],
};
