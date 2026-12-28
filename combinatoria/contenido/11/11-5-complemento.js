import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, grafo, vista } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { giro, lamparas, maquina } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-5-complemento.pelicula.js';

const R = String.raw;
/** Reconoce el complemento de «termina en a» (las que terminan en b, y la vacía); con las que terminan en a, no para. */
export const COMPLEMENTO = {
  id: 'complemento', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q4'], estilo: 'ID', alfabeto: 'ab',
  delta: { 'q0|a': ['q0', 'a', 1], 'q0|b': ['q0', 'b', 1], 'q0|*': ['q1', '*', -1], 'q1|b': ['q4', 'b', 0], 'q1|*': ['q4', '*', 0], 'q1|a': ['q3', 'a', 1], 'q3|a': ['q3', 'a', 1], 'q3|b': ['q3', 'b', 1], 'q3|*': ['q3', '*', 1] },
  pos: { q0: [700, 260], q1: [860, 260], q4: [1010, 200], q3: [1010, 360] },
};
const PRUEBAS = ['abba', 'abab', 'b', ''];
const POS_A = { q0: [640, 330], q1: [820, 330], q2: [1000, 330] };

/** Mini cinta con su máquina en el instante k de su ejecución. */
function mini(P, M, w, y, k, { alfa = 1, x0 = 430, nombre = '', turno = false } = {}) {
  const r = ejecutar(M, w, { max: 30 }), N = r.reglas.length, c = r.confs[Math.min(N, k)];
  cinta(P, c.cintas[0], { y, celda: 34, x0, ancho: 460, centro: vista(Math.max(w.length, 1), c.cab[0], 13), cab: c.cab[0], estado: c.q, blanco: '*', alfa, tam: 16, cabArriba: false, colorCab: turno ? ORO : GRIS });
  P.push(texto(x0 - 250, y, nombre, { tam: 16, color: turno ? ORO : TEXTO, alfa, ancla: 'r' }));
  return { r, N, c, acabado: k >= N && r.fin !== 'sigue' };
}

export default {
  id: '11-5-complemento',
  titulo: 'El complemento',
  origen: 'La sección 3.2 de la Conferencia 10: el Teorema 2 (el complemento de un decidible es decidible) y el Teorema 3 (decidible ⟺ L y su complemento reconocibles), con la ejecución en paralelo.',
  pregunta: 'Si una máquina sabe decir sí y no sobre $L$, intercambiar sus respuestas da una máquina para el complemento $\\overline{L}$. ¿Funciona ese truco si la máquina solo reconoce $L$?',
  puente: 'Ya tienes las herramientas. Falta el gran resultado: hay un lenguaje reconocible que no es decidible. Es el problema de la parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si una máquina siempre responde, cambiar sus «sí» por «no» resuelve el problema contrario. Si a veces no responde, el truco falla: el silencio sigue siendo silencio. Pero si tienes dos máquinas, una que sabe decir «sí» a $L$ y otra que sabe decir «sí» a $\\overline{L}$, ejecutándolas a la vez siempre obtienes respuesta.' },
    { tipo: 'ejemplo', texto: 'Con $L$ = «termina en a» y la entrada «ab»:', tabla: [['M₁ (reconoce L)', 'corre para siempre'], ['M₂ (reconoce L̄)', 'acepta en 4 pasos'], ['T en paralelo', 'tras 8 pasos alternados, M₂ ha aceptado: rechaza']], cierre: 'Con «ba» sería al revés: $M_1$ acepta y T acepta.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 2', tex: 'Si $L$ es decidible, entonces $\\overline{L}$ también es decidible.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Teorema 2', pasos: [
      { texto: 'Sea $M$ un decididor de $L$. Construimos $M\'$ igual que $M$ pero intercambiando estados finales y no finales ($F\' = Q \\setminus F$).', porque: 'Las reglas no cambian; solo qué estados cuentan como aceptar.' },
      { texto: 'Como $M$ se detiene con toda entrada, $M\'$ también, y acepta exactamente cuando $M$ rechaza.', porque: 'Se traban en el mismo sitio; lo que era no final ahora es final.' },
      { texto: 'Luego $M\'$ decide $\\overline{L}$.', porque: 'Definición 3.' },
    ] },
    { tipo: 'nota', titulo: '¿Y si M solo reconoce L?', texto: 'No funciona: con las cadenas donde $M$ no se detiene, $M\'$ tampoco se detiene, y por tanto no las acepta. El caso incómodo otra vez.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 3', tex: '$L$ es decidible si y solo si $L$ y $\\overline{L}$ son ambos reconocibles.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Teorema 3', pasos: [
      { texto: '(⇒) Si $L$ es decidible, $\\overline{L}$ también (Teorema 2), y todo lenguaje decidible es reconocible.', porque: 'Un decididor es, en particular, un reconocedor.' },
      { texto: '(⇐) Sean $M_1$ y $M_2$ máquinas que reconocen $L$ y $\\overline{L}$. Construimos $T$ = «Con entrada $w$: 1. Ejecutar $M_1$ y $M_2$ sobre $w$ en paralelo: un paso de $M_1$, un paso de $M_2$, un paso de $M_1$, un paso de $M_2$… (con dos cintas, una para cada simulación). 2. Si $M_1$ acepta, aceptar. Si $M_2$ acepta, rechazar.»', porque: 'Es la ejecución alternada del paso 3.' },
      { texto: 'Toda cadena $w$ está en $L$ o en $\\overline{L}$, así que $M_1$ o $M_2$ la acepta tras una cantidad finita de pasos: $T$ siempre se detiene, y acepta exactamente las cadenas de $L$.', porque: 'Y no pueden aceptar las dos: $L$ y $\\overline{L}$ son disjuntos.' },
      { texto: 'Noten por qué hace falta la ejecución en paralelo: si ejecutáramos primero $M_1$ «hasta que termine» y después $M_2$, con una cadena de $\\overline{L}$ podríamos quedarnos esperando a $M_1$ para siempre.', porque: 'Es el paso 4 de la escena.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Ejecutar en paralelo (dovetailing)', texto: 'Cuando varias búsquedas pueden no terminar, avanza todas un paso cada vez, por turnos. Si alguna termina, te enteras, aunque las otras sigan para siempre.' },
    { titulo: 'Usar el complemento', texto: 'Para probar que algo no es reconocible, a menudo basta ver que su complemento es reconocible pero no decidible: si los dos lo fueran, sería decidible.' },
  ],
  retos: RETOS['11-5-complemento'],
};
