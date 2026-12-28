import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, caja, circulo, linea, luz, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, maquinaEnMarcha } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { PALINDROMO_LITERAL as L, PALINDROMO as F } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-10-varias-cintas.pelicula.js';

const DUR = 560;
const dur = (M, w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const esPal = (w) => w === [...w].reverse().join('');
const OP = { conTabla: false, grafoOp: { tam: 12 } };

/** Un árbol de cómputo no determinista: cada nivel se ramifica; se acepta si alguna hoja acepta. */
function arbol(P, t, alfa) {
  const niveles = 4, x0 = 550, y0 = 150, dy = 100;
  const nodos = [[{ x: x0, ok: false }]];
  for (let l = 1; l < niveles; l++) {
    const prev = nodos[l - 1], fila = [];
    prev.forEach((n, i) => { const h = l === 1 ? 2 : (i + l) % 3 === 0 ? 1 : 2; for (let k = 0; k < h; k++) fila.push({ x: 0, padre: i }); });
    fila.forEach((n, i) => { n.x = x0 + (i - (fila.length - 1) / 2) * Math.min(130, 900 / fila.length); });
    nodos.push(fila);
  }
  const hojas = nodos[niveles - 1], acepta = Math.floor(hojas.length * 0.6);
  nodos.forEach((fila, l) => fila.forEach((n, i) => {
    const a = alfa * ev(t, l * 0.18, l * 0.18 + 0.2), y = y0 + l * dy, esHoja = l === niveles - 1;
    const camino = esHoja ? i === acepta : (() => { let j = acepta; for (let k = niveles - 1; k > l; k--) j = nodos[k][j].padre; return j === i; })();
    const brilla = camino && t > 0.8;
    if (l > 0) { const p = nodos[l - 1][n.padre]; P.push(linea([p.x, y - dy + 16], [n.x, y - 16], { color: brilla ? ORO : GRIS, ancho: brilla ? 2.4 : 1.2, alfa: a, brillo: brilla ? 10 : 0 })); }
    const col = esHoja ? (i === acepta ? ORO : ROJO) : brilla ? ORO : CIAN;
    P.push(circulo(n.x, y, 15, { color: col, alfa: a, relleno: col, alfaRelleno: 0.12, brillo: brilla || (esHoja && i === acepta) ? 16 : 4 }));
    if (esHoja) P.push(texto(n.x, y + 30, i === acepta ? 'acepta' : 'no', { tam: 12, color: col, alfa: a }));
  }));
}

export default {
  id: '10-10-varias-cintas',
  titulo: 'Varias cintas',
  origen: 'Las variantes de la Conferencia 9 (versión 2): máquinas multicinta y no deterministas, y su ejemplo de los palíndromos con dos cintas.',
  pregunta: 'Si a una máquina le das dos cintas, o la dejas elegir entre varios caminos a la vez, ¿puede reconocer lenguajes que una máquina normal no puede?',
  puente: 'Has terminado el Libro X. El Libro XI cumple la promesa de esta conferencia: el problema de la parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Dar más cintas o permitir elegir hace las máquinas más cómodas de diseñar, pero no más poderosas: todo lo que hacen se puede simular con una sola cinta y sin elecciones, aunque con más pasos. Es un primer indicio de la tesis de Church-Turing (Libro XI).' },
    { tipo: 'ejemplo', texto: 'La máquina corregida con abba:', tabla: [['Ir al final de la cinta 1', 'q0'], ['Copiar al revés en la cinta 2', 'q1: cinta 2 = a b b a'], ['Rebobinar la cinta 2', "q1'"], ['Comparar casilla a casilla, las dos hacia la derecha', 'q2: a=a, b=b, b=b, a=a'], ['Blanco en las dos', 'q3: acepta']], cierre: 'Con aab, la cinta 2 queda b a a, y q2 compara a con b: se traba.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Variantes de máquinas de Turing', tex: '<b>Máquinas multicinta:</b> tienen varias cintas independientes, cada una con su propio cabezal de lectura/escritura. <b>Máquinas no deterministas:</b> en cada paso pueden realizar múltiples elecciones simultáneamente. Aunque teóricamente útiles, no ofrecen mayor poder computacional que la MT determinista. Todas estas variantes son equivalentes en poder computacional a la MT clásica determinista, es decir, cualquier tarea que una de estas máquinas puede hacer, también la puede hacer una MT determinista estándar.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejemplo: palíndromos con dos cintas', tex: 'Queremos una MT de 2 cintas que acepte el lenguaje de las palabras palíndromas sobre $\\{a, b\\}$. La idea es copiar la entrada en la segunda cinta en orden inverso y luego comparar símbolo a símbolo. Posicionarse al final de la cinta 1 ($q_0$), copiar en reverso desde la cinta 1 a la 2 ($q_1$, movimientos −1, +1) y comparar símbolo a símbolo ($q_2$, movimientos +1, −1).' },
    { tipo: 'demo', titulo: 'La tabla acepta cualquier cadena', plan: 'Se sigue dónde queda cada símbolo.<span class="anadido">Esta revisión no está en la conferencia. Las dos versiones se comprobaron con todas las cadenas de hasta 8 símbolos: la literal acepta las 511; la corregida, exactamente los palíndromos.</span>', pasos: [
      { texto: 'Tras $q_0$, el cabezal 1 está sobre la última letra $w_n$ y el cabezal 2 en la casilla $-1$.', porque: 'La última regla de $q_0$ mueve los dos a la izquierda.' },
      { texto: '$q_1$ escribe $w_n, w_{n-1}, \\ldots, w_1$ en la cinta 2, de izquierda a derecha. El cabezal 2 termina justo a la derecha de $w_1$.', porque: 'La cinta 1 va hacia atrás (−1) y la 2 hacia delante (+1).' },
      { texto: 'La regla de $q_1$ con (<code>$</code>, <code>$</code>) deja el cabezal 1 sobre $w_1$ y el 2 sobre la última casilla escrita, que contiene $w_1$.', porque: 'Movimientos +1 y −1.' },
      { texto: '$q_2$ compara y mueve la cinta 1 a la derecha y la 2 a la izquierda: compara $w_1$ con $w_1$, $w_2$ con $w_2$… Siempre coinciden, y al final las dos leen <code>$</code>: acepta.', porque: 'Recorrer hacia atrás una copia invertida da la cadena original.' },
      { texto: 'Corrección: rebobinar la cinta 2 hasta su principio (estado $q_1\'$) y comparar con movimientos +1, +1. Ahora se compara $w_i$ con $w_{n+1-i}$.', porque: 'El principio de la cinta 2 contiene $w_n$.' },
    ] },
    { tipo: 'nota', titulo: 'Por qué no ganan poder', texto: 'Una cinta puede simular $k$ cintas guardándolas intercaladas en casillas (una de cada $k$ es de la cinta 1, etc.) y marcando dónde está cada cabezal. Una máquina determinista simula una no determinista recorriendo su árbol de cómputo por niveles. Cuestan más pasos, pero reconocen los mismos lenguajes.<span class="anadido">La conferencia afirma la equivalencia sin dar estas ideas de simulación.</span>' },
  ],
  tecnicas: [
    { titulo: 'Una cinta auxiliar como memoria', texto: 'Con una segunda cinta puedes guardar una copia, un contador o la pila de un algoritmo, sin estropear la entrada.' },
    { titulo: 'Leer una copia invertida', texto: 'Si copias al revés, para obtener el orden invertido hay que leer la copia en el mismo sentido en que se escribió. Leerla al revés deshace la inversión.' },
  ],
  retos: RETOS['10-10-varias-cintas'],
};
