import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta } from '../../motor/cinta.js';

const R = String.raw;
const MOVS = ['I', 'P', 'D'];
const CELDAS = { 0: 'b', 1: 'b', 2: 'a', 3: 'b', 4: 'a' };

export default {
  id: '10-2-anatomia',
  titulo: 'Anatomía de la máquina',
  origen: 'Los componentes de una máquina de Turing y su definición formal, en las dos versiones de la Conferencia 9 (séxtupla y 7-tupla), con su ejemplo δ(q3, a) = (q7, b, D).',
  pregunta: 'Turing quería capturar lo que hace una persona que calcula con lápiz y papel: mira un símbolo, piensa (está en cierto «estado de ánimo»), escribe, y mira el de al lado. ¿Qué es lo mínimo que hace falta para eso?',
  puente: 'Una máquina en marcha pasa por una sucesión de «fotos»: estado, cinta y posición. La próxima parada les pone nombre: configuraciones.',
  escena: {
    id: 'anatomia', W: 1100, H: 620,
    entradas: [{ id: 'mov', etiqueta: 'movimiento (paso 5): I · P · D', min: 0, max: 2, valor: 2 }],
    pasos: [
      { dur: 3000, texto: 'Primero, una <span class="c">cinta</span> dividida en casillas, <em>potencialmente infinita</em> en las dos direcciones. Es la memoria: nunca se acaba.' },
      { dur: 2800, texto: 'Un <span class="o">cabezal</span> se sitúa en una casilla. Puede leer el símbolo, escribir otro en su lugar y moverse una casilla a la izquierda o a la derecha.' },
      { dur: 2600, texto: 'La <span class="v">cadena de entrada</span> viene escrita en la cinta. Todo lo demás son blancos.' },
      { dur: 3400, texto: 'Y un <b>control</b>: un conjunto finito de <b>estados</b> y unas <b>reglas de transición</b>. Cada regla dice: «en el estado $q$, si lees $s$, escribe $s\'$, muévete y pasa al estado $q\'$».' },
      { dur: 4800, texto: 'El ejemplo de la conferencia: $\\delta(q_3, a) = (q_7, b, D)$. Parado en una <span class="v">a</span> en el estado $q_3$: escribe <span class="o">b</span>, pasa a $q_7$ y se mueve una casilla a la <b>derecha</b>. Prueba con el deslizador I, P, D.' },
      { dur: 4400, texto: 'Todo junto es la definición formal: una tupla. Cada pieza de la tupla es una parte del dibujo.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], aCinta = ev(q(0), 0, 0.6), aCab = paso >= 1 ? ev(q(1), 0, 0.5) : 0, aEnt = paso >= 2 ? ev(q(2), 0, 0.6) : 0, aCtrl0 = paso >= 3 ? ev(q(3), 0, 0.5) : 0;
      const aCtrl = paso === 5 ? aCtrl0 * (1 - ev(q(5), 0, 0.3)) : aCtrl0, aEstado = paso >= 3 ? 1 : 0;
      const celdas = aEnt > 0 ? CELDAS : {};
      // el ejemplo δ(q3, a) = (q7, b, D): primero escribir, luego moverse
      const mov = [-1, 0, 1][e.mov];
      const tw = paso === 4 ? ev(q(4), 0.25, 0.5) : paso > 4 ? 1 : 0, tm = paso === 4 ? ev(q(4), 0.55, 0.85) : paso > 4 ? 1 : 0;
      const cab = 2 + mov * tm, estado = tm > 0.5 ? 'q7' : paso >= 4 ? 'q3' : 'q0';
      const vista = paso >= 4 ? { ...CELDAS } : celdas;
      cinta(P, vista, { y: 150, centro: 2, alfa: aCinta, blanco: '$', cab: aCab > 0.02 ? cab : null, estado: aEstado ? estado : null, colorCab: ORO, cabArriba: false,
        escritura: paso >= 4 ? { pos: 2, de: 'a', a: 'b', t: tw } : null });
      if (aCab > 0 && aCab < 1) P.push(caja(550 - 30, 120, 60, 60, { color: ORO, radio: 10, alfa: aCab * (1 - aCab) * 4, brillo: 30, alfaRelleno: 0 }));
      // flechas de «infinita»
      for (const s of [-1, 1]) { const x = 550 + s * 505; P.push(poligono([[x, 150], [x - s * 14, 140], [x - s * 14, 160]], { color: CIAN, alfa: aCinta * 0.8 })); }
      P.push(texto(550, 82, 'CINTA · infinita en las dos direcciones', { tam: 13, color: CIAN, alfa: aCinta * (paso < 5 ? 1 : 0.5), espaciado: 1 }));
      if (paso >= 1 && paso < 5) P.push(texto(550 + (cab - 2) * 54, 285, 'cabezal: lee, escribe, se mueve', { tam: 13, color: ORO, alfa: aCab }));
      // el control: estados y reglas
      if (aCtrl > 0) {
        const x0 = 330, y0 = 330;
        P.push(caja(x0, y0, 440, 190, { color: GRIS, radio: 18, alfa: aCtrl * 0.8, alfaRelleno: 0.04, brillo: 0 }));
        P.push(texto(x0 + 220, y0 + 22, 'CONTROL FINITO', { tam: 13, color: GRIS, alfa: aCtrl, espaciado: 1.5 }));
        ['q0', 'q3', 'q7'].forEach((s, i) => {
          const activo = s === estado && paso >= 4;
          P.push(caja(x0 + 30 + i * 70, y0 + 48, 56, 34, { color: activo ? ORO : CIAN, radio: 17, alfa: aCtrl, alfaRelleno: activo ? 0.2 : 0.04, brillo: activo ? 16 : 4 }));
          P.push(texto(x0 + 58 + i * 70, y0 + 66, s, { tam: 15, color: activo ? BLANCO : TEXTO, alfa: aCtrl }));
        });
        P.push(texto(x0 + 250, y0 + 66, '…', { tam: 20, color: GRIS, alfa: aCtrl }));
        const reglas = [R`\delta(q_3, a) = (q_7, b, D)`, R`\delta(q_7, b) = (q_7, b, D)`, R`\delta(q_7, \$) = (q_0, \$, I)`];
        reglas.forEach((r, i) => P.push(tex(x0 + 220, y0 + 112 + i * 28, i === 0 && paso === 4 ? R`\delta(q_3, a) = (q_7, b, ${MOVS[e.mov]})` : r, { clave: `r${i}${i === 0 ? e.mov : ''}${paso === 4}`, tam: 17, color: i === 0 && paso >= 4 ? ORO : TEXTO, alfa: Math.max(0.001, aCtrl * (i === 0 ? 1 : 0.6)), brillo: i === 0 && paso >= 4 ? 8 : 0 })));
      }
      if (paso === 4) {
        const a = ev(q(4), 0.85, 1);
        P.push(texto(550, 570, mov === 1 ? 'D: una casilla a la derecha' : mov === -1 ? 'I: una casilla a la izquierda' : 'P: se queda parado en la misma casilla', { tam: 17, color: ORO, alfa: a, brillo: 6 }));
      }
      // la tupla
      if (paso === 5) {
        const a = ev(q(5), 0, 0.4);
        const piezas = [
          ['Q', 'estados', CIAN, [400, 380]], ['\\Sigma', 'alfabeto de entrada', VIOLETA, [600, 150]], ['\\Gamma', 'alfabeto de cinta', CIAN, [760, 150]],
          ['\\delta', 'reglas de transición', GRIS, [550, 460]], ['q_0', 'estado inicial', CIAN, [360, 380]], ['F', 'estados finales', CIAN, [480, 380]], ['B', 'el blanco: $ o ∗', GRIS, [880, 150]],
        ];
        P.push(tex(550, 560, R`M = (Q,\ \Sigma,\ \Gamma,\ \delta,\ q_0,\ F,\ B)`, { clave: 'tupla', tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, a) }));
        piezas.forEach(([s, d, c], i) => { // símbolo y su nombre, en fila
          const ai = ev(q(5), 0.2 + i * 0.09, 0.35 + i * 0.09);
          P.push(tex(120 + i * 145, 300, s, { clave: `p${i}`, tam: 26, color: c, alfa: Math.max(0.001, ai), brillo: 6 }));
          P.push(texto(120 + i * 145, 334, d, { tam: 12, color: GRIS, alfa: ai }));
        });
        P.push(texto(550, 400, 'La versión 1 de la conferencia usa una séxtupla (Q, γ, Σ, δ, q₀, F) con movimientos I, D, P;', { tam: 14, color: GRIS, alfa: ev(q(5), 0.8, 1) }));
        P.push(texto(550, 424, 'la versión 2, esta 7-tupla con el blanco B aparte y movimientos L, R (que escribe −1, +1).', { tam: 14, color: GRIS, alfa: ev(q(5), 0.85, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 5, mueve el deslizador: con I el cabezal acaba sobre la b de la izquierda; con P se queda sobre la b que acaba de escribir; con D, sobre la b de la derecha.</li><li>Fíjate en el orden: primero se escribe, después se mueve.</li><li>En el paso 6, cada símbolo de la tupla tiene el color de la parte del dibujo que nombra.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una máquina de Turing es una persona calculando, reducida a lo esencial: una hoja infinita (la cinta), un lápiz que solo toca una casilla a la vez (el cabezal) y una lista finita de instrucciones que dependen de lo que tiene en la cabeza (el estado) y de lo que ve (el símbolo).' },
    { tipo: 'ejemplo', texto: 'La regla $\\delta(q_3, a) = (q_7, b, D)$, leída en voz alta:', tabla: [['Condición', 'estoy en q3 y leo a'], ['Escribir', 'b en lugar de a'], ['Cambiar de estado', 'paso a q7'], ['Moverme', 'una casilla a la derecha (D)']], cierre: 'Si no hay ninguna regla para el estado y el símbolo actuales, la máquina se detiene: se «traba».' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Definición (máquina de Turing)', tex: 'Una Máquina de Turing es un séxtuplo $(Q, \\gamma, \\Sigma, \\delta, q_0, F)$ donde: $Q$ es un conjunto finito de estados; $\\gamma$, un conjunto finito de símbolos de cinta (alfabeto de cinta); $\\Sigma$, el alfabeto de entrada; $\\delta$, la función de transición; $q_0$, el estado inicial; $F$, los estados finales. $\\delta$ se define como $\\delta : Q \\times \\gamma \\to Q \\times \\gamma \\times \\{I, D, P\\}$, donde I es moverse a la izquierda, D moverse a la derecha y P quedarse en la posición.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Definición (7-tupla)', tex: 'Una Máquina de Turing determinista clásica es una 7-tupla $M = (Q, \\Sigma, \\Gamma, \\delta, q_0, F, B)$: $Q$, conjunto finito de estados; $\\Sigma$, alfabeto de entrada; $\\Gamma$, alfabeto de cinta ($\\Sigma \\subset \\Gamma$, incluyendo el símbolo blanco \\$); $\\delta$, función de transición $Q \\times \\Gamma \\to Q \\times \\Gamma \\times \\{L, R\\}$; $q_0$, estado inicial; $F$, conjunto de estados finales; $B$, símbolo nulo (blank).', lee: 'El alfabeto de cinta es mayor que el de entrada porque la máquina puede escribir símbolos auxiliares, como la X con la que «tacha».<span class="anadido">La versión 2 escribe $\\{L, R\\}$ en la definición, pero en sus tablas usa también el movimiento 0 (quedarse), como la P de la versión 1. Las dos versiones describen el mismo modelo.</span>' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Ejemplo', tex: '$\\delta(q_3, a) = (q_7, b, D)$: esto significa que se está parado en la cinta en el carácter $a$ y en el estado $q_3$; escribo en la cinta el carácter $b$, cambio al estado $q_7$ y me muevo una casilla en la cinta a la derecha.' },
    { tipo: 'nota', titulo: 'Determinista', texto: '$\\delta$ es una <em>función</em>: para cada pareja (estado, símbolo) hay como mucho una regla. La máquina nunca duda; lo que hace está decidido por lo que hay en la cinta. Las máquinas no deterministas, que sí pueden elegir, aparecen en la última parada.' },
  ],
  tecnicas: [
    { titulo: 'Leer una regla', texto: 'Una regla son dos datos de entrada (estado, símbolo leído) y tres de salida (nuevo estado, símbolo escrito, movimiento). Si te pierdes en una tabla, léela siempre en ese orden.' },
    { titulo: 'Finito por dentro, infinito por fuera', texto: 'Los estados y las reglas son finitos; la cinta no. Todo lo que la máquina «recuerda» de más tiene que escribirlo en la cinta.' },
  ],
  retos: [
    { id: 'reglas-max', tipo: 'calcular', enunciado: 'Una máquina tiene 4 estados y su alfabeto de cinta tiene 3 símbolos. ¿Cuántas reglas puede tener como mucho?', respuesta: 12, pistas: ['Una regla por pareja (estado, símbolo).'], explicacion: '$4 \\cdot 3 = 12$: $\\delta$ es una función de $Q \\times \\Gamma$.' },
    { id: 'posicion', tipo: 'calcular', enunciado: 'El cabezal está en la casilla 5 y aplica, en este orden, reglas con movimientos D, D, I, P, D. ¿En qué casilla acaba?', respuesta: 7, pistas: ['D suma 1, I resta 1, P no cambia.'], explicacion: '$5 + 1 + 1 - 1 + 0 + 1 = 7$.' },
    { id: 'quedarse', tipo: 'manipular', enunciado: 'En el paso 5, haz que el cabezal se quede sobre la b que acaba de escribir.', cumple: (e) => e.mov === 1, pendiente: () => 'Ese movimiento lo saca de la casilla.', pistas: ['Es la P.'], explicacion: 'P: quedarse en la posición.' },
    { id: 'gamma', tipo: 'elegir', enunciado: '¿Por qué $\\Sigma \\subset \\Gamma$ y no al revés?', opciones: ['Porque la máquina puede escribir en la cinta símbolos que no vienen en la entrada, como X o el blanco', 'Porque la entrada es más larga que la cinta', 'Porque $\\Gamma$ es infinito', 'Da igual el orden'], correcta: 0, explicacion: 'La entrada solo usa $\\Sigma$; la cinta, además, el blanco y las marcas auxiliares.' },
    { id: 'determinista', tipo: 'demostrar', enunciado: 'Explica por qué una máquina de Turing, con una entrada fija, hace siempre lo mismo cada vez que se ejecuta.', pistas: ['¿De qué depende cada paso?'], solucion: [
      { texto: 'Cada paso depende solo del estado actual y del símbolo bajo el cabezal.', porque: 'Así está definida $\\delta$.' },
      { texto: '$\\delta$ es una función: para esa pareja hay como mucho una regla, así que el paso siguiente está determinado.', porque: 'No hay elección posible.' },
      { texto: 'Por inducción sobre el número de pasos, toda la ejecución está determinada por la entrada.', porque: 'El primer paso lo fija la configuración inicial, y cada paso fija el siguiente.' },
    ] },
  ],
};
