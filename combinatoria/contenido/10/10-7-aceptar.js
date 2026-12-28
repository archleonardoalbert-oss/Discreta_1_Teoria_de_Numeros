import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, grafo, vista } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import RETOS from './retos.js';
import pelicula from './10-7-aceptar.pelicula.js';

const R = String.raw;
/** Una máquina con los tres destinos: acepta si termina en a, rechaza la vacía y se queda corriendo si termina en b. */
export const TRES = {
  id: 'tres-destinos', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q2'], estilo: 'ID', alfabeto: 'ab',
  delta: { 'q0|a': ['q0', 'a', 1], 'q0|b': ['q0', 'b', 1], 'q0|*': ['q1', '*', -1], 'q1|a': ['q2', 'a', 0], 'q1|b': ['q3', 'b', 1], 'q3|a': ['q3', 'a', 1], 'q3|b': ['q3', 'b', 1], 'q3|*': ['q3', '*', 1] },
  pos: { q0: [700, 260], q1: [860, 260], q2: [1010, 200], q3: [1010, 360] }, curvas: {},
};
/** De estado final a parada: los atascos en estados no finales se convierten en un ciclo. */
export const A_PARADA = { ...TRES, id: 'a-parada', finales: ['q2'], delta: { ...TRES.delta, 'q1|*': ['q∞', '*', 0], 'q∞|*': ['q∞', '*', 0] }, pos: { ...TRES.pos, 'q∞': [860, 470] } };
/** De parada a estado final: todos los atascos van a un estado final nuevo. */
export const A_FINAL = { ...TRES, id: 'a-final', finales: ['qF'], delta: { ...TRES.delta, 'q1|*': ['qF', '*', 0], 'q2|a': ['qF', 'a', 0] }, pos: { ...TRES.pos, qF: [860, 470] } };
const CARRILES = [{ w: 'ba', y: 150 }, { w: '', y: 320 }, { w: 'ab', y: 490 }];
const PASOS_MAX = 14;

function carril(P, M, w, y, t, { alfa = 1, criterio = 'final' } = {}) {
  const r = ejecutar(M, w, { max: PASOS_MAX }), N = r.reglas.length, k = Math.min(N, Math.floor(t * PASOS_MAX)), c = r.confs[k];
  const termino = k >= N && r.fin !== 'sigue';
  cinta(P, c.cintas[0], { y, celda: 34, x0: 280, ancho: 440, centro: vista(Math.max(w.length, 1), c.cab[0], 12), cab: c.cab[0], estado: c.q, blanco: M.blanco, alfa, tam: 16, colorCab: termino ? (r.fin === 'acepta' ? ORO : ROJO) : ORO });
  P.push(texto(40, y, `«${w || 'ε'}»`, { tam: 16, mono: true, color: VIOLETA, alfa, ancla: 'l' }));
  P.push(texto(40, y + 24, `paso ${k}`, { tam: 12, color: GRIS, alfa, ancla: 'l' }));
  // la puerta del destino
  let t1, col;
  if (!termino) { t1 = k >= PASOS_MAX ? 'sigue… sigue… no se detiene' : 'en marcha'; col = k >= PASOS_MAX ? ROSA : GRIS; }
  else if (criterio === 'final') { t1 = r.fin === 'acepta' ? `se detiene en ${c.q}, final: ACEPTA` : `se detiene en ${c.q}, no final: RECHAZA`; col = r.fin === 'acepta' ? ORO : ROJO; }
  else { t1 = `se detiene: ACEPTA (por parada)`; col = ORO; }
  P.push(texto(280, y + 62, t1, { tam: 15, color: col, alfa, brillo: termino ? 8 : 0 }));
  if (!termino && k >= PASOS_MAX) for (let i = 0; i < 3; i++) P.push(luz(510 + i * 14, y + 62, { r: 3, color: ROSA, alfa: alfa * (0.4 + 0.6 * ((Math.floor(t * 30) + i) % 3 === 0)) }));
  return { termino, fin: r.fin };
}

export default {
  id: '10-7-aceptar',
  titulo: 'Aceptar: dos criterios',
  origen: 'Los tres destinos de una máquina, los criterios de aceptación por estado final y por parada, y las transformaciones entre ellos, de la Conferencia 9 (versión 2).',
  pregunta: 'Una máquina puede detenerse en un estado final, detenerse en uno que no lo es… o no detenerse nunca. ¿Cuándo decimos que «acepta»? ¿Y qué pasa con la que nunca para?',
  puente: 'Las máquinas no solo dicen sí o no: lo que dejan escrito en la cinta puede ser una respuesta. La próxima parada calcula sumas.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Con una entrada, a una máquina le pasa una de tres cosas: se detiene en un estado final, se detiene en uno no final, o no se detiene nunca. Los dos criterios de aceptación reparten esos tres destinos de forma distinta, pero cualquier máquina de un criterio se puede convertir en una del otro que acepte lo mismo.' },
    { tipo: 'ejemplo', texto: 'La máquina de la escena:', tabla: [['«ba»', 'para en q2 (final)'], ['«ε»', 'para en q1 (no final)'], ['«ab»', 'no para nunca (q3 avanza sin fin)']], cierre: 'Por estado final acepta solo «ba». Por parada aceptaría «ba» y «ε».' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Criterio de estado final', tex: '¿Cómo se detiene la ejecución? Cuando nos «trabamos». Esto significa que para el estado actual, con el carácter actual en el cabezal, no existe transición. Una máquina de Turing acepta una cadena si, después de procesarla, entra en un estado final. Si la máquina se detiene en un estado que no es final, o si entra en un ciclo infinito, la cadena se considera rechazada.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Criterio de parada', tex: 'Por criterio de parada, una TM acepta una cadena si se detiene en algún momento de su procesamiento. Ambos criterios son equivalentes desde el punto de vista computacional: cualquier máquina con criterio de estado final puede transformarse en una con criterio de parada, y viceversa, sin alterar el lenguaje que reconoce.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Transformaciones posibles', tex: '<b>De estado final a parada:</b> puedes modificar la MT para que, al alcanzar un estado final, detenga inmediatamente su ejecución. Si la máquina original no llegaba a un estado final, haces que la nueva máquina entre en un ciclo infinito, manteniendo así el criterio original. <b>De parada a estado final:</b> puedes modificar la MT para que todas las detenciones se dirijan a un estado explícitamente marcado como final.' },
    { tipo: 'demo', titulo: 'Por qué las transformaciones funcionan', plan: 'En cada caso se comprueba que cada entrada termina aceptada en la nueva máquina si y solo si lo estaba en la original.<span class="anadido">La conferencia describe las transformaciones; este razonamiento las justifica.</span>', pasos: [
      { texto: 'Final → parada. Para cada pareja ($q$, $s$) con $q$ no final y sin regla, se añade $\\delta(q, s) = (q_\\infty, s, 0)$ y $q_\\infty$ se queda dando vueltas.', porque: 'En la máquina nueva, las únicas formas de parar son trabarse en un estado final.' },
      { texto: 'Si $M$ aceptaba $w$ (paraba en un final), la nueva también para ahí: acepta por parada. Si $M$ paraba en un no final, la nueva entra en $q_\\infty$ y no para. Si $M$ no paraba, la nueva tampoco.', porque: 'Las reglas originales no cambian; solo se añaden donde no había.' },
      { texto: 'Parada → final. Para cada pareja ($q$, $s$) sin regla, se añade $\\delta(q, s) = (q_F, s, 0)$, y $q_F$ es el único final, sin reglas.', porque: 'Toda detención pasa ahora por $q_F$.' },
      { texto: 'Si $M$ paraba con $w$, la nueva llega a $q_F$ y se traba: acepta por estado final. Si $M$ no paraba, la nueva tampoco, y no acepta.', porque: 'Lo mismo: las reglas originales se conservan.' },
    ] },
    { tipo: 'nota', titulo: 'Lo que no se puede', texto: 'La conferencia termina con un aviso: no siempre se puede convertir una máquina que acepta por parada en otra que se detenga con <em>toda</em> entrada, parando en un estado no final con las que no acepta. Hacerlo exigiría saber de antemano si la máquina original va a parar. Ese es el problema de la parada, y la Conferencia 10 demuestra que no tiene solución.' },
  ],
  tecnicas: [
    { titulo: 'Rellenar los huecos de δ', texto: 'Para cambiar lo que pasa cuando una máquina se traba, añade reglas justo en las parejas (estado, símbolo) que no tenían. Las reglas existentes no se tocan, así que el resto del comportamiento se conserva.' },
    { titulo: 'Un ciclo a propósito', texto: 'Un estado que lee cualquier cosa, la deja igual, no se mueve y vuelve a sí mismo es un ciclo infinito. Sirve para que la máquina «no responda» cuando conviene.' },
  ],
  retos: RETOS['10-7-aceptar'],
};
