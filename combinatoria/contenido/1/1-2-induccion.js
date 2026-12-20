import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-2-induccion.pelicula.js';

const R = String.raw;
const D = deParada('1-2-induccion');

/** Una ficha de dominó apoyada en su esquina inferior derecha, inclinada `ang` radianes. */
function ficha(P, x, y, ang, { color = CIAN, alfa = 1, etiqueta = '' } = {}) {
  const w = 16, h = 90, c = Math.cos(ang), s = Math.sin(ang);
  const rot = ([px, py]) => [x + px * c - py * s, y + px * s + py * c];
  P.push(poligono([[0, 0], [-w, 0], [-w, -h], [0, -h]].map(rot), { color, alfaRelleno: 0.85 * alfa }));
  if (etiqueta) P.push(texto(x - w / 2, y + 22, etiqueta, { tam: 14, color: TEXTO, alfa }));
}

export default {
  id: '1-2-induccion',
  titulo: 'Inducción',
  origen: 'El Principio de Inducción Matemática de la Conferencia 1, con su ejemplo de la suma de los impares.',
  pregunta: 'Una fila infinita de fichas de dominó. Sabes dos cosas: la primera cae, y cada ficha que cae tumba a la siguiente. ¿Caen todas? ¿Cómo lo explicarías sin mirarlas una a una?',
  puente: 'El buen orden y la inducción parecen distintos, pero son la misma idea dicha de dos formas. La próxima parada lo demuestra.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'La inducción tiene dos piezas. La base enciende el primer caso. El paso inductivo es una plantilla que vale para cualquier caso: si este vale, el siguiente también. Juntas no dejan ningún caso sin encender.' },
    { tipo: 'ejemplo', texto: 'La suma de los primeros impares:', tabla: [['1', '1 = 1²'], ['1 + 3', '4 = 2²'], ['1 + 3 + 5', '9 = 3²'], ['1 + 3 + 5 + 7', '16 = 4²']], cierre: 'El paso: si los primeros $n$ suman $n^2$, añadir $2n + 1$ da $n^2 + 2n + 1 = (n+1)^2$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-2-induccion'],
};
