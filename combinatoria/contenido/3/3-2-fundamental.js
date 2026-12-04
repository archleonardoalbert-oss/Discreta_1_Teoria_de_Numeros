import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { arbol, dibujarArbol, hojas, profundidad } from './arbol.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-2-fundamental');

export default {
  id: '3-2-fundamental',
  titulo: 'El Teorema Fundamental',
  origen: 'El Teorema Fundamental de la Aritmética de la Conferencia 3: todo entero mayor que 1 se descompone en producto de primos, de forma única salvo el orden; con su demostración por inducción fuerte.',
  pregunta: '60 = 6 · 10, y también 60 = 4 · 15. Si sigues partiendo cada uno hasta que no se pueda más, ¿acabas con las mismas piezas por los dos caminos?',
  puente: 'Si las piezas son únicas, se pueden contar y agrupar: la descomposición canónica.',
  escena: {
    id: 'fundamental', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 4, max: 360, valor: 60 }],
    pasos: [
      { dur: (e) => 1200 + 900 * profundidad(arbol(e.n, 'menor')), texto: '<b>Existencia.</b> Si $n$ no es primo, se parte en dos factores más pequeños, $n = ab$. Cada uno se vuelve a partir. Como los números bajan, se acaba: las hojas son <span class="o">primos</span>.' },
      { dur: (e) => 1200 + 900 * profundidad(arbol(e.n, 'equilibrado')), texto: 'A la derecha, otro árbol: el mismo $n$, partido de otra manera desde el principio. Las ramas no se parecen…' },
      { dur: 3800, texto: '…pero las hojas, ordenadas, son <span class="o">exactamente las mismas</span>. Eso es la <b>unicidad</b>.' },
      { dur: 5200, texto: 'Por qué: si $p_1 p_2 \\cdots = q_1 q_2 \\cdots$, el primo $p_1$ divide al producto de los $q$, así que es uno de ellos (lema de Euclides). Se tacha en los dos lados, queda un número más pequeño, y se repite.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, A = arbol(n, 'menor'), B = arbol(n, 'equilibrado'), hs = hojas(A).sort((x, y) => x - y);
      const dA = profundidad(A), dB = profundidad(B), dy = Math.min(72, 330 / Math.max(dA, dB, 1));
      if (paso <= 2) {
        dibujarArbol(P, A, 40, 530, 70, { dy, t: paso === 0 ? q(0) * (dA + 1) : 99 });
        if (paso >= 1) dibujarArbol(P, B, 570, 1060, 70, { dy, t: paso === 1 ? q(1) * (dB + 1) : 99 });
        P.push(linea([550, 60], [550, 450], { color: GRIS, ancho: 1, alfa: paso >= 1 ? 0.4 : 0 }));
        if (paso === 2) {
          const u = ev(q(2), 0.1, 0.6);
          [hojas(A).sort((x, y) => x - y), hojas(B).sort((x, y) => x - y)].forEach((lista, j) => lista.forEach((v, i) => {
            const x = (j === 0 ? 285 : 815) + (i - (lista.length - 1) / 2) * 46;
            P.push(orbe(x, 520, String(v), { r: 18, color: ORO, alfa: u, brillo: 14 }));
          }));
          P.push(tex(550, 590, R`${n} = ${hs.join(R` \cdot `)}`, { clave: `f${n}`, tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(2), 0.5, 0.9)) }));
        }
        return P;
      }
      // la cancelación: dos filas iguales que se van tachando a pares
      const otra = hojas(B).sort((x, y) => x - y), k = hs.length, u = q(3) * (k + 0.5);
      hs.forEach((v, i) => {
        const x = 550 + (i - (k - 1) / 2) * 70, tach = u > i + 0.5;
        P.push(orbe(x, 220, String(v), { r: 22, color: tach ? ROSA : CIAN, alfa: tach ? 0.35 : 1, brillo: tach ? 0 : 10 }));
        P.push(orbe(x, 360, String(otra[i]), { r: 22, color: tach ? ROSA : VIOLETA, alfa: tach ? 0.35 : 1, brillo: tach ? 0 : 10 }));
        if (u > i && u < i + 1) P.push(linea([x, 244], [x, 336], { color: ORO, ancho: 2.5, brillo: 12 }));
      });
      P.push(texto(140, 220, 'p₁ p₂ ⋯', { tam: 18, color: CIAN, ancla: 'r' }));
      P.push(texto(140, 360, 'q₁ q₂ ⋯', { tam: 18, color: VIOLETA, ancla: 'r' }));
      P.push(texto(550, 470, u >= k ? 'no sobra nada en ningún lado: las dos listas eran la misma' : 'cada primo de arriba divide al producto de abajo, así que está abajo: se tachan juntos', { tam: 17, color: u >= k ? ORO : TEXTO, brillo: u >= k ? 6 : 0 }));
      return P;
    },
  },
  manipulacion: '<ul><li>Prueba $n = 360$: los dos árboles son muy distintos, pero las hojas coinciden.</li><li>Con un primo, el árbol es una sola hoja.</li><li>Con una potencia, como 64, todas las hojas son iguales.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Partir un número en factores hasta que no se pueda más siempre termina en primos. Y da igual cómo partas: las piezas finales son las mismas. La unicidad viene del lema de Euclides: un primo de una lista tiene que aparecer en la otra.' },
    { tipo: 'ejemplo', texto: 'Con 60:', tabla: [['60 = 6 · 10', '6 = 2 · 3, 10 = 2 · 5'], ['60 = 4 · 15', '4 = 2 · 2, 15 = 3 · 5'], ['Hojas', '2, 2, 3, 5 en los dos casos']], cierre: '$60 = 2 \\cdot 2 \\cdot 3 \\cdot 5$, y no hay otra forma.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'hojas', tipo: 'calcular', enunciado: '¿Cuántas hojas (contando repeticiones) tiene cualquier árbol de factores de 360?', respuesta: 6, pistas: ['$360 = 2^3 \\cdot 3^2 \\cdot 5$.'], explicacion: '$3 + 2 + 1 = 6$.' },
    { id: 'mayor', tipo: 'calcular', enunciado: '¿Cuál es el mayor factor primo de 1001?', respuesta: 13, pistas: ['$1001 = 7 \\cdot 143$.'], explicacion: '$1001 = 7 \\cdot 11 \\cdot 13$.' },
    { id: 'alto', tipo: 'manipular', enunciado: 'En la escena, elige un $n$ cuyo árbol de la izquierda tenga al menos 7 niveles.', cumple: (e) => profundidad(arbol(e.n, 'menor')) >= 7, pendiente: (e) => `Ahora tiene ${profundidad(arbol(e.n, 'menor'))}.`, pistas: ['Muchas piezas: una potencia de 2.'], explicacion: '$256 = 2^8$ da 7 niveles por debajo de la raíz.' },
    { id: 'falla', tipo: 'elegir', enunciado: 'En los números pares $2, 4, 6, 8, \\ldots$ (sin los impares), 60 = 6 · 10 = 2 · 30, y 6, 10, 2, 30 no se pueden partir en pares más pequeños. ¿Qué falla ahí?', opciones: ['No hay lema de Euclides: 6 divide a 2 · 30 sin dividir a 2 ni a 30', 'No existe la factorización', '60 no es par', 'Nada, la factorización es única'], correcta: 0, explicacion: 'Sin el lema de Euclides la unicidad se pierde: por eso es la pieza clave.' },
    { id: 'existe', tipo: 'demostrar', enunciado: 'Demuestra que todo $n \\ge 2$ es producto de primos.', pistas: ['Inducción fuerte.'], solucion: [
      { texto: 'Si $n$ es primo, ya está.', porque: 'Un primo es producto de un solo primo.' },
      { texto: 'Si no, $n = ab$ con $1 < a, b < n$.', porque: 'Definición de compuesto.' },
      { texto: 'Por hipótesis de inducción, $a$ y $b$ son productos de primos; juntando, $n$ también.', porque: 'Inducción fuerte: vale para todos los menores que $n$.' },
    ] },
  ],
};
