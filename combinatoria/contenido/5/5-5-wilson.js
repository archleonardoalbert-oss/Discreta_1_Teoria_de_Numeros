import W, { factorialMod } from '../3/3-4-wilson.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const D = deParada('5-5-wilson');

// La misma escena de parejas del Libro III, contada ahora con inversos y congruencias.
export default {
  id: '5-5-wilson',
  titulo: 'Wilson con inversos',
  origen: 'El Teorema de Wilson en la forma de la Conferencia 6: p > 1 es primo si y solo si (p − 1)! ≡ −1 (mod p). La prueba con inversos está añadida.',
  pregunta: 'Ahora que cada hora tiene su inverso, mira otra vez el producto $1 \\cdot 2 \\cdots (p - 1)$ en el reloj de $p$. ¿Cuánto vale?',
  puente: 'No todas las horas tienen inverso cuando $n$ no es primo. ¿Cuántas sí? Eso cuenta la función de Euler.',
  escena: {
    ...W.escena,
    id: 'wilson-inversos',
    pasos: [
      { dur: 2800, texto: 'El reloj de $p$ horas con $1, 2, \\ldots, p - 1$.' },
      { dur: 5200, texto: 'Cada hora se une con su <b>inverso</b> $\\bar x$: $x \\bar x \\equiv 1$. Con $p$ primo todas lo tienen, porque $(x, p) = 1$.' },
      { dur: 4200, texto: 'Las únicas que son su propio inverso son $1$ y $p - 1 \\equiv -1$ (en <span class="o">oro</span>): $x^2 \\equiv 1$ significa $p \\mid (x-1)(x+1)$.' },
      { dur: 4600, texto: 'Las parejas se anulan: $(p - 1)! \\equiv 1 \\cdot (p - 1) \\equiv$ <span class="o">$-1 \\pmod p$</span>.' },
      { dur: 4200, texto: 'Si $p$ es compuesto, las horas que comparten factor con $p$ <span class="r">no tienen inverso</span>, y $(p - 1)! \\not\\equiv -1$.' },
    ],
  },
  manipulacion: W.manipulacion,
  entender: [
    { tipo: 'idea', texto: 'En el reloj de un primo, cada hora tiene inverso. Al multiplicar todas, cada hora se encuentra con su inverso y el producto de la pareja es 1. Solo quedan $1$ y $-1$, que son su propio inverso: el total es $-1$.' },
    { tipo: 'ejemplo', texto: 'Con $p = 11$:', tabla: [['Parejas', '2·6, 3·4, 5·9, 7·8, todas ≡ 1'], ['Solos', '1 y 10 ≡ −1'], ['10!', `≡ ${factorialMod(11)} ≡ −1 (mod 11)`]], cierre: `Con $p = 12$, que no es primo: $11! \\equiv ${factorialMod(12)}$.` },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'w17', tipo: 'calcular', enunciado: '¿Qué resto deja $16!$ al dividir entre 17?', respuesta: 16, pistas: ['$-1 \\equiv 16$.'], explicacion: 'Wilson: $16! \\equiv -1 \\equiv 16 \\pmod{17}$.' },
    { id: 'w15', tipo: 'calcular', enunciado: '¿Qué resto deja $15!$ al dividir entre 17?', respuesta: 1, pistas: ['$16! = 16 \\cdot 15!$ y $16 \\equiv -1$.'], explicacion: '$-1 \\equiv 16! \\equiv -15!$, así que $15! \\equiv 1$.' },
    { id: 'compuesto', tipo: 'manipular', enunciado: 'En la escena, busca un $p$ compuesto con el que $(p - 1)! \\equiv 0$.', cumple: (e) => !esPrimo(e.p) && factorialMod(e.p) === 0, pendiente: (e) => (esPrimo(e.p) ? `${e.p} es primo.` : `(${e.p} − 1)! ≡ ${factorialMod(e.p)}.`), pistas: ['Cualquier compuesto mayor que 4.'], explicacion: 'Con $n = ab$ compuesto y $n > 4$, $a$ y $b$ (o $a$ y $2a$) aparecen en $(n-1)!$.' },
    { id: 'menos-uno', tipo: 'elegir', enunciado: '¿Por qué $p - 1$ es su propio inverso módulo $p$?', opciones: ['Porque $(p - 1)^2 = p^2 - 2p + 1 \\equiv 1$', 'Porque $p - 1$ es par', 'Porque $p - 1 < p$', 'No lo es'], correcta: 0, explicacion: '$p - 1 \\equiv -1$ y $(-1)^2 = 1$.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que si $x^2 \\equiv 1 \\pmod p$ con $p$ primo, entonces $x \\equiv \\pm 1$.', pistas: ['Factoriza $x^2 - 1$.'], solucion: [
      { texto: '$p \\mid x^2 - 1 = (x - 1)(x + 1)$.', porque: 'Definición de congruencia.' },
      { texto: '$p \\mid x - 1$ o $p \\mid x + 1$.', porque: 'Lema de Euclides.' },
      { texto: 'Es decir, $x \\equiv 1$ o $x \\equiv -1 \\pmod p$.', porque: 'Definición de congruencia.' },
    ] },
  ],
};
