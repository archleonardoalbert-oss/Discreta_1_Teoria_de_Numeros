import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { arbol, dibujarArbol, hojas, profundidad } from './arbol.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-2-fundamental.pelicula.js';

const R = String.raw;
const D = deParada('3-2-fundamental');

export default {
  id: '3-2-fundamental',
  titulo: 'El Teorema Fundamental',
  origen: 'El Teorema Fundamental de la Aritmética de la Conferencia 3: todo entero mayor que 1 se descompone en producto de primos, de forma única salvo el orden; con su demostración por inducción fuerte.',
  pregunta: '60 = 6 · 10, y también 60 = 4 · 15. Si sigues partiendo cada uno hasta que no se pueda más, ¿acabas con las mismas piezas por los dos caminos?',
  puente: 'Si las piezas son únicas, se pueden contar y agrupar: la descomposición canónica.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Partir un número en factores hasta que no se pueda más siempre termina en primos. Y da igual cómo partas: las piezas finales son las mismas. La unicidad viene del lema de Euclides: un primo de una lista tiene que aparecer en la otra.' },
    { tipo: 'ejemplo', texto: 'Con 60:', tabla: [['60 = 6 · 10', '6 = 2 · 3, 10 = 2 · 5'], ['60 = 4 · 15', '4 = 2 · 2, 15 = 3 · 5'], ['Hojas', '2, 2, 3, 5 en los dos casos']], cierre: '$60 = 2 \\cdot 2 \\cdot 3 \\cdot 5$, y no hay otra forma.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-2-fundamental'],
};
