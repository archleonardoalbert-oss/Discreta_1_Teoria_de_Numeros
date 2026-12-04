import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, colorSimbolo } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A as M } from './maquinas.js';

const R = String.raw;
export const CADENAS = ['abba', 'abab', 'ba', 'b', ''];

/** Una configuración como fila compacta: el estado a la izquierda y la cinta con el cabezal marcado. */
function fila(P, conf, y, { alfa = 1, celda = 30, x0 = 330, desde = -1, hasta = 6, resalta = false, final = null } = {}) {
  const col = final === 'acepta' ? ORO : final === 'rechaza' ? ROJO : resalta ? ORO : CIAN;
  P.push(caja(x0 - 120, y - 13, 70, 26, { color: col, radio: 13, alfa, alfaRelleno: resalta || final ? 0.18 : 0.05, brillo: resalta || final ? 10 : 0 }));
  P.push(texto(x0 - 85, y + 1, conf.q, { tam: 14, color: BLANCO, alfa }));
  for (let i = desde; i <= hasta; i++) {
    const x = x0 + (i - desde) * celda, s = conf.cintas[0][i] ?? M.blanco, cab = conf.cab[0] === i;
    P.push(caja(x - celda / 2 + 1, y - celda / 2 + 2, celda - 2, celda - 4, { color: cab ? col : CIAN, radio: 4, alfa: alfa * (cab ? 1 : 0.4), alfaRelleno: cab ? 0.14 : 0.02, brillo: cab ? 10 : 0, ancho: cab ? 1.8 : 1 }));
    P.push(texto(x, y, s, { tam: 15, mono: true, color: colorSimbolo(s, M.blanco), alfa: alfa * (s === M.blanco ? 0.35 : 1) }));
  }
}

export default {
  id: '10-3-configuracion',
  titulo: 'Configuraciones',
  origen: 'Configuración, el paso ⊢, el ⊢* de «después de un número finito de pasos» y la definición de aceptar, de la Conferencia 9.',
  pregunta: 'Si paras una máquina a mitad de cálculo y le sacas una foto, ¿qué datos necesitas apuntar para poder seguir exactamente desde ahí mañana?',
  puente: 'Ya sabes leer una ejecución entera. En la próxima parada, la máquina que reconoce las cadenas que terminan en a, en marcha, con su grafo y su tabla.',
  escena: {
    id: 'configuracion', W: 1100, H: 620,
    entradas: [{ id: 'c', etiqueta: 'entrada (paso 4): abba · abab · ba · b · ε', min: 0, max: CADENAS.length - 1, valor: 0 }],
    pasos: [
      { dur: 3600, texto: 'Una foto de la máquina necesita tres datos: el <span class="c">estado</span> $q$, el <span class="v">contenido de la cinta</span> $c$ y la <span class="o">posición</span> $i$ del cabezal. Esa terna $(q, c, i)$ es una <b>configuración</b>.' },
      { dur: 4200, texto: 'Un paso transforma una configuración en otra, y se escribe $\\vdash$. Si $\\delta(q, S_i) = (q\', S, D)$, se cambia $S_i$ por $S$, el estado pasa a $q\'$ y la posición sube de $i$ a $i + 1$.' },
      { dur: 7000, texto: 'Una ejecución entera es una cadena de pasos: $C_0 \\vdash C_1 \\vdash C_2 \\vdash \\cdots$. Apiladas, las fotos forman un <b>diagrama espacio-tiempo</b>: la cinta va a lo ancho y el tiempo hacia abajo.' },
      { dur: 3600, texto: '$\\vdash^*$ significa «después de un número finito de pasos». La máquina <b>reconoce</b> $w$ si $(q_0, w, 1) \\vdash^* (q, S, i)$ con $q \\in F$ y sin regla para $\\delta(q, S_i)$: <span class="o">se traba en un estado final</span>.' },
      { dur: 6000, texto: 'Elige la entrada con el deslizador y mira su diagrama. Si la última foto tiene un estado final, la cadena es aceptada; si no, rechazada.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        const r = ejecutar(M, 'abba'), conf = r.confs[3], a = ev(q(0), 0, 0.4);
        cinta(P, conf.cintas[0], { y: 220, centro: 2, cab: conf.cab[0], estado: conf.q, blanco: M.blanco, alfa: a, indices: true });
        const ap = (i) => ev(q(0), 0.3 + i * 0.18, 0.5 + i * 0.18);
        P.push(tex(550, 420, R`(\,{\color{#5fd4e8} q_0},\ {\color{#b48cff} abba},\ {\color{#f4d345} 4}\,)`, { clave: 'terna', tam: 40, color: TEXTO, alfa: Math.max(0.001, ev(q(0), 0.3, 0.6)) }));
        [['estado q', CIAN, 380], ['contenido c', VIOLETA, 550], ['posición i', ORO, 710]].forEach(([t, c, x], i) => P.push(texto(x, 490, t, { tam: 15, color: c, alfa: ap(i) })));
        P.push(texto(550, 560, 'Con estos tres datos se puede seguir la ejecución exactamente igual.', { tam: 15, color: GRIS, alfa: ev(q(0), 0.85, 1) }));
      }
      if (paso === 1) {
        const r = ejecutar(M, 'abba'), c1 = r.confs[1], c2 = r.confs[2], u = ev(q(1), 0.3, 0.8);
        fila(P, c1, 200, { x0: 400, resalta: true });
        P.push(tex(550, 270, R`\vdash`, { clave: 'paso', tam: 34, color: ORO, alfa: Math.max(0.001, ev(q(1), 0.1, 0.3)) }));
        fila(P, c2, 340, { x0: 400, alfa: u, resalta: true });
        P.push(tex(550, 440, R`\delta(q_0, b) = (q_0, b, D):\quad (q_0,\ abba,\ 2) \vdash (q_0,\ abba,\ 3)`, { clave: 'ej', tam: 22, color: ORO, alfa: Math.max(0.001, ev(q(1), 0.5, 0.9)) }));
        P.push(tex(550, 510, R`\delta(q, S_i) = (q', S, D) \;\Rightarrow\; (q, S_1 \ldots S_i \ldots S_n, i) \vdash (q', S_1 \ldots S \ldots S_n, i+1)`, { clave: 'gen', tam: 19, color: TEXTO, alfa: Math.max(0.001, ev(q(1), 0.7, 1)) }));
      }
      if (paso >= 2) {
        const w = paso === 4 ? CADENAS[e.c] : 'abba', r = ejecutar(M, w), N = r.confs.length;
        const dy = Math.min(48, 470 / N), vistos = paso === 2 || paso === 4 ? Math.max(1, Math.ceil(ev(q(paso), 0.05, 0.9) * N)) : N;
        r.confs.slice(0, vistos).forEach((c, k) => {
          const ult = k === N - 1 && vistos === N;
          fila(P, c, 70 + k * dy, { alfa: k === vistos - 1 ? 1 : 0.8, final: ult ? r.fin : null, resalta: k === vistos - 1 && !ult, celda: 34, x0: 380 });
          if (k > 0) P.push(texto(230, 70 + k * dy - dy / 2, '⊢', { tam: 15, color: GRIS }));
          if (k < N - 1 && k < vistos - 1) {
            const rg = r.reglas[k];
            P.push(texto(670, 70 + k * dy + dy / 2, `δ(${rg.de}, ${rg.lee[0]}) = (${rg.q}, ${rg.escribe[0]}, ${{ [-1]: 'I', 1: 'D', 0: 'P' }[rg.mueve[0]]})`, { tam: 13, mono: true, color: GRIS, alfa: 0.9, ancla: 'l' }));
          }
        });
        P.push(texto(380 + 3.5 * 34 - 34, 34, 'espacio →', { tam: 12, color: GRIS, espaciado: 1 }));
        P.push(texto(140, 70 + Math.min(vistos, N) * dy / 2, 'tiempo ↓', { tam: 12, color: GRIS, espaciado: 1 }));
        if (paso >= 3 && vistos === N) {
          const ult = r.confs[N - 1], ok = r.fin === 'acepta', a = paso === 3 ? ev(q(3), 0.2, 0.6) : 1;
          P.push(tex(730, 520, ok ? R`(q_0, ${w || '\varepsilon'}, 1) \vdash^* (${ult.q}, \ldots)` : R`(q_0, ${w || '\varepsilon'}, 1) \vdash^* (${ult.q}, \ldots)`, { clave: `fin${w}`, tam: 20, color: ok ? ORO : ROJO, alfa: Math.max(0.001, a) }));
          P.push(texto(730, 560, ok ? `${ult.q} ∈ F y no hay regla: reconoce «${w}»` : `${ult.q} ∉ F: no reconoce «${w || 'ε'}»`, { tam: 16, color: ok ? ORO : ROJO, alfa: a, brillo: 6 }));
          P.push(texto(730, 590, `${N - 1} pasos`, { tam: 14, color: GRIS, alfa: a }));
        }
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 5 cambia la entrada: el diagrama tiene una fila por paso, más la inicial.</li><li>Fíjate en que cada fila se obtiene de la anterior cambiando solo la casilla del cabezal, el estado y la posición.</li><li>Con la cadena vacía hay solo 2 fotos: la máquina lee el blanco, retrocede y se traba.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una configuración es todo lo que hay que saber de la máquina en un instante: en qué estado está, qué hay escrito en la cinta y dónde está el cabezal. Una ejecución es la sucesión de configuraciones, cada una obtenida de la anterior con una regla.' },
    { tipo: 'ejemplo', texto: 'La máquina «termina en a» con la entrada ab:', tabla: [['C₀', '(q0, ab, posición 1)'], ['C₁', '(q0, ab, posición 2)'], ['C₂', '(q0, ab, posición 3): lee el blanco'], ['C₃', '(q1, ab, posición 2): lee b, sin regla']], cierre: '$C_0 \\vdash C_1 \\vdash C_2 \\vdash C_3$, y $C_3$ tiene un estado no final: no reconoce ab.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (configuración)', tex: 'Una configuración es una terna $(q, c, i)$ donde $q \\in Q$, $c \\in \\gamma^*$ e $i \\in \\mathbb{N}$.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (paso)', tex: 'Considere en una Máquina de Turing $T$ una transformación de la configuración $(q, c_1, i)$ en <span class="corregido" title="En el PDF: (q′, c2, 1). La posición nueva no es siempre 1: es i + 1, i − 1 o i.">$(q\', c_2, j)$</span>; esto se denotaría como $(q, c_1, i) \\vdash (q\', c_2, j)$. Ejemplos: $\\delta(q, S_i) = (q\', S, D) \\Rightarrow (q, S_1, S_2, \\ldots, S_n, i) \\vdash (q\', S_1, S_2, \\ldots, S_n, i + 1)$; $\\delta(q, S_i) = (q\', S, I) \\Rightarrow (q, S_1, S_2, \\ldots, S_n, i) \\vdash (q\', S_1, S_2, \\ldots, S_n, i - 1)$.', lee: 'En los ejemplos la cinta de la derecha debería tener $S$ en la posición $i$, en lugar de $S_i$: la regla escribe $S$.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (reconocer)', tex: 'Una Máquina de Turing $T$ asume o reconoce una cadena $w$ si $(q_0, w, 1) \\vdash^* (q, S, i)$ donde $q \\in F$, $S \\in \\gamma^*$ e $i \\in \\mathbb{N}$, y $\\delta(q, S_i)$ no está definida. $\\vdash^*$ se define como: después de un conjunto finito de pasos se transforma en.', lee: '<span class="anadido">En el PDF la configuración inicial se escribe $(q, w, 1)$; el estado de partida es el inicial, $q_0$.</span>' },
    { tipo: 'nota', titulo: 'El diagrama espacio-tiempo', texto: 'Dibujar las configuraciones una debajo de otra es la forma más clara de depurar una máquina a mano: se ve de un vistazo por dónde pasó el cabezal, qué escribió y en qué estado estaba cada vez. Es también la idea detrás de muchas demostraciones de la teoría de la computación.' },
  ],
  tecnicas: [
    { titulo: 'Tracear con fotos', texto: 'Para entender una máquina, escribe sus configuraciones en filas. Cada fila cambia solo en tres cosas: el estado, la casilla del cabezal y su posición.' },
    { titulo: 'Aceptar = trabarse en un final', texto: 'Con el criterio de la conferencia, aceptar exige dos cosas: no haber regla aplicable y estar en un estado de $F$.' },
  ],
  retos: [
    { id: 'fotos-abba', tipo: 'calcular', enunciado: '¿Cuántas configuraciones (contando la inicial) tiene la ejecución de «termina en a» con la entrada abba?', respuesta: 7, pistas: ['Son 6 pasos.'], explicacion: '6 pasos dan 7 configuraciones: $C_0, \\ldots, C_6$.' },
    { id: 'posicion', tipo: 'calcular', enunciado: 'Si $(q, c, 4) \\vdash (q\', c\', j)$ con una regla que mueve a la izquierda, ¿cuánto vale $j$?', respuesta: 3, pistas: ['I resta 1.'], explicacion: '$j = 4 - 1 = 3$.' },
    { id: 'rechazo', tipo: 'manipular', enunciado: 'En el paso 5, elige una entrada que la máquina no reconozca y que tenga al menos una letra.', cumple: (e) => CADENAS[e.c].length > 0 && ejecutar(M, CADENAS[e.c]).fin !== 'acepta', pendiente: (e) => `Con «${CADENAS[e.c] || 'ε'}» ${ejecutar(M, CADENAS[e.c]).fin === 'acepta' ? 'la reconoce' : 'no tiene letras'}.`, pistas: ['Una que termine en b.'], explicacion: 'abab o b: terminan en b y la máquina se traba en $q_1$.' },
    { id: 'tres-datos', tipo: 'elegir', enunciado: '¿Por qué una configuración no necesita guardar las reglas de la máquina?', opciones: ['Porque las reglas no cambian durante la ejecución: son parte de la máquina, no del instante', 'Porque las reglas están en la cinta', 'Porque solo hay una regla', 'Sí que las necesita'], correcta: 0, explicacion: 'La máquina (sus reglas) es fija; lo que cambia de un instante a otro es el estado, la cinta y la posición.' },
    { id: 'finito', tipo: 'demostrar', enunciado: 'Demuestra que, en cada configuración de una ejecución que empieza con una entrada finita, solo hay un número finito de casillas no blancas.', pistas: ['¿Cuántas casillas puede cambiar un paso?'], solucion: [
      { texto: 'Al principio, las casillas no blancas son las de la entrada: un número finito.', porque: 'La entrada es una cadena, y las cadenas son finitas.' },
      { texto: 'Cada paso cambia como mucho una casilla: la del cabezal.', porque: 'Una regla escribe un solo símbolo.' },
      { texto: 'Tras $k$ pasos hay como mucho $|w| + k$ casillas no blancas.', porque: 'Inducción sobre $k$. Por eso $c \\in \\gamma^*$ en la definición: el contenido es una cadena finita.' },
    ] },
  ],
};
