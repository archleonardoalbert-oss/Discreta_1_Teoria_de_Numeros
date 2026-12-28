import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, colorSimbolo } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A as M } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-3-configuracion.pelicula.js';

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
  pelicula,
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
  retos: RETOS['10-3-configuracion'],
};
