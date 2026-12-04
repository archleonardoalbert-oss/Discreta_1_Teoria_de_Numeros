import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, caja, circulo, linea, luz, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, maquinaEnMarcha } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { PALINDROMO_LITERAL as L, PALINDROMO as F } from './maquinas.js';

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
  escena: {
    id: 'varias-cintas', W: 1100, H: 620,
    estadoInicial: () => ({ entrada: 'abba' }),
    alClic(e, pos, { paso }) { return paso === 6 ? (editarEntrada(e, pos, { alfabeto: 'ab', maxLargo: 8 }) ? true : false) : false; },
    pasos: [
      { dur: 3600, texto: 'Una <b>máquina multicinta</b> tiene varias cintas, cada una con su propio cabezal. En cada paso lee un símbolo de cada cinta, escribe en cada una y mueve cada cabezal por separado.' },
      { dur: () => dur(L, 'ab'), texto: 'La máquina de la conferencia para palíndromos: va al final de la cinta 1, copia la entrada <em>al revés</em> en la cinta 2 y luego compara. Con <span class="v">ab</span>, que no es palíndromo… <span class="rj">acepta</span>.' },
      { dur: 4600, texto: '¿Por qué? La cinta 2 guarda la entrada al revés: <span class="v">ba</span>. La tabla la recorre de derecha a izquierda (−1), y leer al revés algo que ya está al revés da la entrada original. <span class="r">Compara la cadena consigo misma</span>: acepta todo.' },
      { dur: () => dur(F, 'abba'), texto: 'La corrección: un estado nuevo, $q_1\'$, <span class="o">rebobina la cinta 2</span> hasta su principio, y la comparación avanza las dos cintas hacia la derecha (+1, +1). Ahora el primer símbolo se compara con el último. Con <span class="v">abba</span>: acepta.' },
      { dur: () => dur(F, 'aab'), texto: 'Con <span class="v">aab</span>: compara a con b en la primera casilla, no hay regla y <span class="rj">rechaza</span>.' },
      { dur: 5200, texto: 'Una <b>máquina no determinista</b> puede tener varias reglas para el mismo estado y símbolo: el cómputo se ramifica en un árbol. Acepta si <em>alguna</em> rama acepta. Una determinista puede recorrer el árbol nivel a nivel, así que <b>no ganan poder</b>: reconocen los mismos lenguajes.' },
      { dur: 1800, texto: 'Escribe una cadena de a y b con clics; debajo ves qué responde cada versión de la máquina.' },
      { dur: (e) => dur(F, e.estado.entrada), texto: 'Tu cadena en la máquina corregida.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        const a = ev(q(0), 0, 0.4), u = ev(q(0), 0.4, 0.9);
        cinta(P, { 0: 'a', 1: 'b', 2: 'b' }, { y: 150, centro: 1 + u, cab: 1 + u, blanco: '$', alfa: a, etiqueta: 'cinta 1', ancho: 900, x0: 590, cabArriba: false, estado: 'q' });
        cinta(P, { 0: 'b' }, { y: 330, centro: 0, cab: -u, blanco: '$', alfa: a, etiqueta: 'cinta 2', ancho: 900, x0: 590, cabArriba: false });
        P.push(texto(590, 520, 'un paso: (q, a, b) → (q′, escribe en 1, escribe en 2, mueve 1, mueve 2)', { tam: 16, color: GRIS, alfa: ev(q(0), 0.6, 1) }));
        return P;
      }
      if (paso === 1) { maquinaEnMarcha(P, L, 'ab', q(1) * ejecutar(L, 'ab').reglas.length, OP); if (q(1) > 0.97) P.push(texto(550, 575, '¡ab no es un palíndromo!', { tam: 18, color: ROJO, brillo: 10 })); return P; }
      if (paso === 2) {
        const a = ev(q(2), 0, 0.3);
        cinta(P, { 0: 'a', 1: 'b' }, { y: 150, centro: 1, blanco: '$', alfa: a, etiqueta: 'cinta 1', ancho: 900, x0: 590 });
        cinta(P, { [-1]: 'b', 0: 'a' }, { y: 330, centro: 1, blanco: '$', alfa: a, etiqueta: 'cinta 2', ancho: 900, x0: 590 });
        const u1 = ev(q(2), 0.3, 0.6), u2 = ev(q(2), 0.6, 0.9);
        P.push(trazo([[590 - 54 - 20, 210], [590 + 0 + 20, 210]], { color: CIAN, ancho: 2, alfa: u1, hasta: u1 }));
        P.push(texto(590 - 27, 235, 'la cinta 1 se lee →', { tam: 14, color: CIAN, alfa: u1 }));
        P.push(trazo([[590 - 54 + 20, 390], [590 - 108 - 20, 390]], { color: ROSA, ancho: 2, alfa: u1, hasta: u1 }));
        P.push(texto(590 - 81, 415, 'la cinta 2 se lee ←: «a b»', { tam: 14, color: ROSA, alfa: u1 }));
        P.push(texto(550, 510, 'a = a, b = b: siempre coinciden, sea o no palíndromo', { tam: 17, color: ROJO, alfa: u2, brillo: 6 }));
        return P;
      }
      if (paso === 3 || paso === 4) {
        const w = paso === 3 ? 'abba' : 'aab';
        maquinaEnMarcha(P, F, w, q(paso) * ejecutar(F, w).reglas.length, { ...OP, grafoOp: { tam: 12, marcadas: paso === 3 ? ["q1|$|$", "q1'|a|$", "q1'|b|$", 'q2|a|a', 'q2|b|b'] : [], colorMarca: ORO, brilloMarca: 0.5 } });
        return P;
      }
      if (paso === 5) { arbol(P, q(5), 1); P.push(texto(550, 590, 'una determinista recorre el árbol nivel a nivel: tarda más, pero llega a la misma respuesta', { tam: 15, color: GRIS, alfa: ev(q(5), 0.85, 1) })); return P; }
      if (paso === 6) {
        const w = e.estado.entrada;
        cintaEditable(P, F, w); grafo(P, F, { alfa: 0.45, tam: 12 });
        const res = (M) => (ejecutar(M, w).fin === 'acepta' ? 'acepta' : 'rechaza');
        P.push(texto(550, 572, `la tabla de la conferencia: ${res(L)}   ·   la corregida: ${res(F)}`, { tam: 16, color: res(L) === res(F) ? GRIS : ROJO }));
        P.push(texto(550, 600, esPal(w) ? `«${w || 'ε'}» es un palíndromo` : `«${w}» no es un palíndromo`, { tam: 15, color: esPal(w) ? ORO : TEXTO }));
        return P;
      }
      maquinaEnMarcha(P, F, e.estado.entrada, q(7) * ejecutar(F, e.estado.entrada).reglas.length, OP);
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 7, cualquier cadena que no sea palíndromo hace discrepar a las dos versiones: la de la conferencia acepta todo.</li><li>Mientras corre, mira los dos cabezales: en la copia se mueven en direcciones opuestas; en la comparación corregida, en la misma.</li><li>En el paso 6, la rama de oro es la que acepta: basta una.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Dar más cintas o permitir elegir hace las máquinas más cómodas de diseñar, pero no más poderosas: todo lo que hacen se puede simular con una sola cinta y sin elecciones, aunque con más pasos. Es un primer indicio de la tesis de Church-Turing (Libro XI).' },
    { tipo: 'ejemplo', texto: 'La máquina corregida con abba:', tabla: [['Ir al final de la cinta 1', 'q0'], ['Copiar al revés en la cinta 2', 'q1: cinta 2 = a b b a'], ['Rebobinar la cinta 2', "q1'"], ['Comparar casilla a casilla, las dos hacia la derecha', 'q2: a=a, b=b, b=b, a=a'], ['Blanco en las dos', 'q3: acepta']], cierre: 'Con aab, la cinta 2 queda b a a, y q2 compara a con b: se traba.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Variantes de máquinas de Turing', tex: '<b>Máquinas multicinta:</b> tienen varias cintas independientes, cada una con su propio cabezal de lectura/escritura. <b>Máquinas no deterministas:</b> en cada paso pueden realizar múltiples elecciones simultáneamente. Aunque teóricamente útiles, no ofrecen mayor poder computacional que la MT determinista. Todas estas variantes son equivalentes en poder computacional a la MT clásica determinista, es decir, cualquier tarea que una de estas máquinas puede hacer, también la puede hacer una MT determinista estándar.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejemplo: palíndromos con dos cintas', tex: 'Queremos una MT de 2 cintas que acepte el lenguaje de las palabras palíndromas sobre $\\{a, b\\}$. La idea es copiar la entrada en la segunda cinta en orden inverso y luego comparar símbolo a símbolo. Posicionarse al final de la cinta 1 ($q_0$), copiar en reverso desde la cinta 1 a la 2 ($q_1$, movimientos −1, +1) y comparar símbolo a símbolo ($q_2$, movimientos +1, −1).' },
    { tipo: 'demo', titulo: 'La tabla acepta cualquier cadena', plan: 'Se sigue dónde queda cada símbolo.<span class="anadido">Esta revisión no está en la conferencia. Las dos versiones se comprobaron con todas las cadenas de hasta 8 símbolos: la literal acepta las 511; la corregida, exactamente los palíndromos.</span>', pasos: [
      { texto: 'Tras $q_0$, el cabezal 1 está sobre la última letra $w_n$ y el cabezal 2 en la casilla $-1$.', porque: 'La última regla de $q_0$ mueve los dos a la izquierda.' },
      { texto: '$q_1$ escribe $w_n, w_{n-1}, \\ldots, w_1$ en la cinta 2, de izquierda a derecha. El cabezal 2 termina justo a la derecha de $w_1$.', porque: 'La cinta 1 va hacia atrás (−1) y la 2 hacia delante (+1).' },
      { texto: 'La regla de $q_1$ con (\\$, \\$) deja el cabezal 1 sobre $w_1$ y el 2 sobre la última casilla escrita, que contiene $w_1$.', porque: 'Movimientos +1 y −1.' },
      { texto: '$q_2$ compara y mueve la cinta 1 a la derecha y la 2 a la izquierda: compara $w_1$ con $w_1$, $w_2$ con $w_2$… Siempre coinciden, y al final las dos leen \\$: acepta.', porque: 'Recorrer hacia atrás una copia invertida da la cadena original.' },
      { texto: 'Corrección: rebobinar la cinta 2 hasta su principio (estado $q_1\'$) y comparar con movimientos +1, +1. Ahora se compara $w_i$ con $w_{n+1-i}$.', porque: 'El principio de la cinta 2 contiene $w_n$.' },
    ] },
    { tipo: 'nota', titulo: 'Por qué no ganan poder', texto: 'Una cinta puede simular $k$ cintas guardándolas intercaladas en casillas (una de cada $k$ es de la cinta 1, etc.) y marcando dónde está cada cabezal. Una máquina determinista simula una no determinista recorriendo su árbol de cómputo por niveles. Cuestan más pasos, pero reconocen los mismos lenguajes.<span class="anadido">La conferencia afirma la equivalencia sin dar estas ideas de simulación.</span>' },
  ],
  tecnicas: [
    { titulo: 'Una cinta auxiliar como memoria', texto: 'Con una segunda cinta puedes guardar una copia, un contador o la pila de un algoritmo, sin estropear la entrada.' },
    { titulo: 'Leer una copia invertida', texto: 'Si copias al revés, para obtener el orden invertido hay que leer la copia en el mismo sentido en que se escribió. Leerla al revés deshace la inversión.' },
  ],
  retos: [
    { id: 'pal-4', tipo: 'calcular', enunciado: '¿Cuántos palíndromos de largo 4 hay sobre {a, b}?', respuesta: 4, pistas: ['Las dos primeras letras deciden las dos últimas.'], explicacion: '$2^2 = 4$: aaaa, abba, baab, bbbb.' },
    { id: 'literal-acepta', tipo: 'calcular', enunciado: '¿Cuántas de las 8 cadenas de largo 3 sobre {a, b} acepta la tabla de la conferencia?', respuesta: 8, pistas: ['Mira el paso 3.'], explicacion: 'Todas: compara cada cadena consigo misma.' },
    { id: 'discrepa', tipo: 'manipular', enunciado: 'En el paso 7, escribe una cadena de 5 letras en la que las dos versiones de la máquina discrepen.', cumple: (e) => { const w = e.estado.entrada; return w.length === 5 && (ejecutar(L, w).fin === 'acepta') !== (ejecutar(F, w).fin === 'acepta'); }, pendiente: (e) => `Con «${e.estado.entrada || 'ε'}» coinciden o no tiene 5 letras.`, pistas: ['Cualquier cadena de 5 letras que no sea palíndromo.'], explicacion: 'Por ejemplo aabbb: la tabla la acepta y la corregida la rechaza.' },
    { id: 'no-det', tipo: 'elegir', enunciado: '¿Cuándo acepta una máquina no determinista?', opciones: ['Si alguna rama de su cómputo acepta', 'Si todas las ramas aceptan', 'Si la mayoría acepta', 'Si la primera rama acepta'], correcta: 0, explicacion: 'Basta un camino de elecciones que lleve a aceptar.' },
    { id: 'sin-segunda', tipo: 'demostrar', enunciado: 'Describe cómo reconocer palíndromos con una sola cinta.', pistas: ['Compara y tacha los extremos.'], solucion: [
      { texto: 'Lee el primer símbolo $x$, bórralo y recuérdalo en el estado.', porque: 'Memoria en el estado, como en la rotación.' },
      { texto: 'Ve al último símbolo. Si es distinto de $x$, rechaza; si es igual, bórralo.', porque: 'Se comparan los extremos.' },
      { texto: 'Vuelve al principio y repite. Si la cinta queda vacía (o queda un símbolo), acepta.', porque: 'Cada vuelta quita dos símbolos que coinciden.' },
    ] },
  ],
};
