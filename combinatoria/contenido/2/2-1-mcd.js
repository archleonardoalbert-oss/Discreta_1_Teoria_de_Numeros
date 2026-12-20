import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-1-mcd.pelicula.js';

const R = String.raw;
const D = deParada('2-1-mcd');
const X0 = 120, ANCHO = 860;

/** Una varilla de longitud n, con marcas cada d si se da d (oro si caben justo). */
function varilla(P, n, y, escala, { color = CIAN, d = null, alfa = 1, nombre = '' } = {}) {
  const w = n * escala;
  P.push(caja(X0, y - 16, w, 32, { color, radio: 6, alfa, alfaRelleno: 0.12, brillo: 8 }));
  P.push(texto(X0 - 16, y, nombre, { tam: 17, color, alfa, ancla: 'r' }));
  if (d) {
    const exacto = n % d === 0, col = exacto ? ORO : ROSA;
    for (let k = 1; k * d <= n; k++) P.push(linea([X0 + k * d * escala, y - 22], [X0 + k * d * escala, y + 22], { color: col, ancho: 1.6, alfa }));
    if (!exacto) P.push(caja(X0 + Math.floor(n / d) * d * escala, y - 16, (n % d) * escala, 32, { color: ROSA, radio: 3, alfa, alfaRelleno: 0.35 }));
  }
}
export const comunes = (a, b) => [...Array(Math.min(a, b)).keys()].map((i) => i + 1).filter((d) => a % d === 0 && b % d === 0);

export default {
  id: '2-1-mcd',
  titulo: 'Máximo común divisor',
  origen: 'La definición de máximo común divisor de la Conferencia 2, el signo, el caso a | b y los primos relativos.',
  pregunta: 'Tienes dos varillas, de 12 y de 18. Quieres partir las dos en trozos iguales, todos del mismo tamaño y sin que sobre nada. ¿De qué tamaño pueden ser los trozos? ¿Cuál es el más grande?',
  puente: 'El mcd es el mayor divisor común. Pero tiene otra cara sorprendente: es también el número más pequeño que se puede «fabricar» sumando y restando $a$ y $b$.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un divisor común de $a$ y $b$ es un tamaño de trozo que mide las dos varillas sin que sobre nada. El mcd es el más grande de esos tamaños.' },
    { tipo: 'ejemplo', texto: 'Con 12 y 18:', tabla: [['Divisores de 12', '1, 2, 3, 4, 6, 12'], ['Divisores de 18', '1, 2, 3, 6, 9, 18'], ['Comunes', '1, 2, 3, 6'], ['mcd', '6']], cierre: 'Trozos de 6: dos para la varilla de 12 y tres para la de 18.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-1-mcd'],
};
