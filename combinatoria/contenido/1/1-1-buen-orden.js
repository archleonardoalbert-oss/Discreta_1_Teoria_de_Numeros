import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { linea, luz, orbe, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';

const D = deParada('1-1-buen-orden');
export const CONJUNTOS = [[7, 12, 15, 18], [3, 9, 10, 16], [14, 17, 20], [1, 5, 11]];
const Y = 380;

export default {
  id: '1-1-buen-orden',
  titulo: 'Buen orden',
  origen: 'El Principio del Buen Ordenamiento de la Conferencia 1.',
  pregunta: 'Escoge cualquier montón de enteros positivos: los que quieras, incluso infinitos. ¿Tiene siempre un más pequeño? ¿Y si se permiten negativos?',
  puente: 'El buen orden dice «hay un primero». La inducción dice «si el primero vale y cada uno empuja al siguiente, valen todos». La próxima parada.',
  escena: {
    id: 'buen-orden', W: 1100, H: 620,
    entradas: [{ id: 'c', etiqueta: 'conjunto $A$', min: 0, max: CONJUNTOS.length - 1, valor: 0 }],
    pasos: [
      { dur: 2800, texto: 'Un conjunto $A$ de enteros positivos, en <span class="o">oro</span> sobre la recta. Puede ser cualquiera; solo pedimos que tenga algún elemento.' },
      { dur: (e) => 700 + 380 * Math.min(...CONJUNTOS[e.c]), texto: 'Un cursor sale del <b>1</b> y avanza de uno en uno. Como $A$ tiene algún elemento, en algún momento pisa uno. <span class="o">El primero que pisa es el mínimo.</span>' },
      { dur: 3000, texto: 'Todos los demás elementos de $A$ quedan a su derecha: $m \\le x$ para todo $x \\in A$. Y funciona por una sola razón: <em>hay un sitio desde donde salir</em>, el 1.' },
      { dur: 4600, texto: 'En los enteros $\\mathbb{Z}$ no hay ese sitio. El conjunto $\\{\\ldots, -3, -2, -1\\}$ sigue y sigue hacia la izquierda: <span class="rj">no tiene mínimo</span>, y el cursor no sabría por dónde empezar.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], A = CONJUNTOS[e.c], m = Math.min(...A);
      if (paso <= 2) {
        const X = recta(P, { desde: 0, hasta: 21, y: Y, cada: 1, alfa: ev(q(0), 0, 0.3) });
        A.forEach((v, i) => P.push(luz(X(v), Y - 30, { r: 9, color: v === m && paso >= 1 && q(1) > 0.9 ? ORO : ORO, alfa: ev(q(0), 0.2 + i * 0.1, 0.4 + i * 0.1), brillo: v === m && paso >= 2 ? 26 : 12 })));
        P.push(texto(X(A[A.length - 1]) + 40, Y - 30, 'A', { tam: 20, color: ORO, alfa: ev(q(0), 0.5, 0.8), ancla: 'l' }));
        if (paso >= 1) {
          const pos = paso === 1 ? mix(1, m, ev(q(1), 0.05, 0.92)) : m, entero = Math.floor(pos + 0.001);
          for (let v = 1; v < entero; v++) P.push(luz(X(v), Y, { r: 4, color: GRIS, alfa: 0.6 }));
          P.push(orbe(X(pos), Y - 78, '', { r: 14, color: VIOLETA, brillo: 16 }));
          P.push(linea([X(pos), Y - 62], [X(pos), Y - 8], { color: VIOLETA, ancho: 1.4, alfa: 0.7 }));
          if (paso === 1 && q(1) > 0.93) P.push(texto(X(m), Y - 120, `¡pisa ${m}!`, { tam: 18, color: ORO, brillo: 8 }));
        }
        if (paso === 2) {
          P.push(texto(X(m), Y - 120, `m = ${m}, el mínimo`, { tam: 19, color: ORO, brillo: 10 }));
          A.filter((v) => v !== m).forEach((v, i) => P.push(texto(X(v), Y + 60, `${v} ≥ ${m}`, { tam: 15, color: TEXTO, alfa: ev(q(2), 0.2 + i * 0.15, 0.4 + i * 0.15) })));
          P.push(texto(X(1), Y + 100, 'salida', { tam: 14, color: VIOLETA, alfa: ev(q(2), 0.5, 0.8) }));
        }
        return P;
      }
      // en ℤ no hay salida
      const X = recta(P, { desde: -20, hasta: 6, y: Y, cada: 2 }), u = ev(q(3), 0, 0.6);
      for (let v = -20; v <= -1; v++) P.push(luz(X(v), Y - 30, { r: 7, color: ORO, alfa: (v < -14 ? (v + 21) / 7 : 1) * ev(u, (-v) / 20 * 0.8, (-v) / 20 * 0.8 + 0.2), brillo: 10 }));
      P.push(texto(X(-20) - 20, Y - 30, '…', { tam: 26, color: ORO, ancla: 'r' }));
      const pos = mix(-1, -20, ev(q(3), 0.4, 1));
      P.push(orbe(X(pos), Y - 78, '?', { r: 14, color: ROJO, brillo: 16 }));
      P.push(texto(550, 160, '¿dónde empezar? siempre hay uno más pequeño', { tam: 19, color: ROJO, alfa: ev(q(3), 0.6, 0.9), brillo: 8 }));
      P.push(texto(550, 520, 'el buen orden vale en ℤ₊ (y en cualquier conjunto acotado por abajo), no en ℤ', { tam: 16, color: GRIS, alfa: ev(q(3), 0.8, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el conjunto: el cursor tarda más cuanto mayor es el mínimo, pero siempre llega.</li><li>Fíjate en el paso 4: el problema no es que haya infinitos elementos, sino que no hay un primer número desde el que salir.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Entre los enteros positivos hay un primero, el 1. Si recorres desde él, uno a uno, cualquier conjunto no vacío te sale al paso en algún momento, y lo primero que pisas es su mínimo. Esa es toda la idea, y es la base de muchas demostraciones: «toma el más pequeño que falla».' },
    { tipo: 'ejemplo', texto: 'Algunos conjuntos y su mínimo:', tabla: [['{7, 12, 15, 18}', '7'], ['los pares positivos', '2'], ['los primos mayores que 100', '101'], ['{…, −3, −2, −1}', 'no tiene: no son positivos']], cierre: 'Incluso un conjunto infinito de positivos tiene mínimo: lo que hace falta es un suelo.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-1-buen-orden'],
};
