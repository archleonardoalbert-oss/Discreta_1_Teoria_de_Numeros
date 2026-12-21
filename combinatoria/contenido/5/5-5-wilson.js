import W, { factorialMod } from '../3/3-4-wilson.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';

const D = deParada('5-5-wilson');

// La misma escena de parejas del Libro III, contada ahora con inversos y congruencias.
export default {
  id: '5-5-wilson',
  titulo: 'Wilson con inversos',
  origen: 'El Teorema de Wilson en la forma de la Conferencia 6: p > 1 es primo si y solo si (p − 1)! ≡ −1 (mod p). La prueba con inversos está añadida.',
  pregunta: 'Ahora que cada hora tiene su inverso, mira otra vez el producto $1 \\cdot 2 \\cdots (p - 1)$ en el reloj de $p$. ¿Cuánto vale?',
  puente: 'No todas las horas tienen inverso cuando $n$ no es primo. ¿Cuántas sí? Eso cuenta la función de Euler.',
  pelicula: W.pelicula, // provisional: tendrá su propia película (el baile de parejas)
  entender: [
    { tipo: 'idea', texto: 'En el reloj de un primo, cada hora tiene inverso. Al multiplicar todas, cada hora se encuentra con su inverso y el producto de la pareja es 1. Solo quedan $1$ y $-1$, que son su propio inverso: el total es $-1$.' },
    { tipo: 'ejemplo', texto: 'Con $p = 11$:', tabla: [['Parejas', '2·6, 3·4, 5·9, 7·8, todas ≡ 1'], ['Solos', '1 y 10 ≡ −1'], ['10!', `≡ ${factorialMod(11)} ≡ −1 (mod 11)`]], cierre: `Con $p = 12$, que no es primo: $11! \\equiv ${factorialMod(12)}$.` },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-5-wilson'],
};
