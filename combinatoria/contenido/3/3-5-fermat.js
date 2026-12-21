import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { collar, collares } from '../4/4-4-fermat.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-5-fermat.pelicula.js';

const R = String.raw;
const D = deParada('3-5-fermat');
/** Las filas ordenadas: primero los lisos, luego las demás por tamaño. */
const filasDe = (p) => collares(p).sort((u, v) => u.length - v.length);

export default {
  id: '3-5-fermat',
  titulo: 'Fermat con collares',
  origen: 'El pequeño teorema de Fermat y su corolario p | aᵖ − a, tal como los enuncia la Conferencia 3. La prueba con collares es añadida; la prueba de la conferencia (la baraja de horas) está en el Libro IV.',
  pregunta: '$2^5 - 2 = 30$, múltiplo de 5. $2^7 - 2 = 126$, múltiplo de 7. $2^6 - 2 = 62$ no es múltiplo de 6. ¿Qué tienen los primos?',
  puente: 'Una última idea del libro: hay tramos de números tan largos como quieras sin ningún primo.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Girar un collar de $p$ cuentas, con $p$ primo, produce $p$ collares distintos, salvo que sea de un solo color. Así que los $a^p$ collares (con posición fija), quitando los $a$ lisos, se agrupan de $p$ en $p$. Eso es $p \\mid a^p - a$.' },
    { tipo: 'ejemplo', texto: 'Con 5 cuentas y 2 colores:', tabla: [['Collares fijos', '2⁵ = 32'], ['Lisos', '2'], ['Filas de 5', '30 ÷ 5 = 6'], ['Con 6 cuentas', 'filas de 1, 2, 3 y 6: 62 no se reparte en filas de 6']], cierre: 'El primo garantiza que ningún collar se repite antes de dar la vuelta completa.' },
    { tipo: 'nota', titulo: 'Por qué el primo importa', texto: 'Si un collar coincide consigo mismo tras girar $k$ posiciones ($0 < k < p$), también coincide tras girar $\\mcd(k, p)$ posiciones. Si $p$ es primo ese mcd es 1, y un collar que coincide al girar una posición es de un solo color.<span class="anadido">Esta prueba no está en la conferencia, que solo enuncia el teorema aquí.</span>' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-5-fermat'],
};
