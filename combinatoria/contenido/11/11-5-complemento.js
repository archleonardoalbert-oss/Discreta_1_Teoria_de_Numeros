import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, grafo, vista } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { giro, lamparas, maquina } from './dibujos.js';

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
  escena: {
    id: 'complemento', W: 1100, H: 620,
    pasos: [
      { dur: 5600, texto: '<b>Teorema 2.</b> Toma un decididor de $L$ (aquí, «termina en a») e <span class="o">intercambia estados finales y no finales</span>. Como siempre se detiene, la nueva máquina también, y acepta exactamente cuando la original rechazaba: decide $\\overline{L}$.' },
      { dur: 5200, texto: '¿Y con un reconocedor? Esta máquina acepta las que terminan en a, pero con las que terminan en b <span class="r">no se detiene</span>. Intercambiar finales no cambia eso: con «ab», ni la original ni la nueva aceptan. El caso incómodo, otra vez.' },
      { dur: 8000, texto: '<b>Teorema 3.</b> Si $M_1$ reconoce $L$ y $M_2$ reconoce $\\overline{L}$, se ejecutan <b>en paralelo</b>: un paso de $M_1$, un paso de $M_2$, otro de $M_1$… Toda cadena está en $L$ o en $\\overline{L}$, así que una de las dos acaba aceptando, y entonces se responde.' },
      { dur: 5200, texto: '¿Por qué en paralelo? Si se ejecutara primero $M_1$ «hasta que termine», con «ab» <span class="r">esperaríamos a $M_1$ para siempre</span>, y $M_2$, que sí iba a responder, nunca llegaría a empezar.' },
      { dur: 3800, texto: 'Resumen: $L$ es decidible <span class="o">si y solo si</span> $L$ y $\\overline{L}$ son ambos reconocibles. Saber decir «sí» a $L$ y «sí» a su complemento es saber decir «sí» y «no».' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso === 0) {
        const cambia = ev(q(0), 0.3, 0.6), M2 = cambia > 0.5 ? { ...TERMINA_A, finales: ['q0', 'q1'] } : TERMINA_A;
        grafo(P, { ...M2, pos: POS_A }, { marcadas: cambia > 0.5 ? [] : [], tam: 13 });
        P.push(texto(820, 220, cambia > 0.5 ? 'finales: q0, q1  (antes q2)' : 'finales: q2', { tam: 15, color: cambia > 0.5 ? ORO : CIAN }));
        PRUEBAS.forEach((w, i) => {
          const r = ejecutar(TERMINA_A, w), acepta = r.fin === 'acepta', y = 170 + i * 80, a = ev(q(0), i * 0.06, i * 0.06 + 0.2);
          P.push(texto(140, y, `«${w || 'ε'}»`, { tam: 18, mono: true, color: VIOLETA, alfa: a, ancla: 'l' }));
          P.push(texto(300, y, `L: ${acepta ? 'sí' : 'no'}`, { tam: 17, color: acepta ? ORO : ROJO, alfa: a, ancla: 'l' }));
          P.push(texto(420, y, `L̄: ${acepta ? 'no' : 'sí'}`, { tam: 17, color: acepta ? ROJO : ORO, alfa: a * ev(q(0), 0.55 + i * 0.08, 0.7 + i * 0.08), ancla: 'l' }));
        });
        P.push(texto(550, 560, 'siempre se detiene, así que intercambiar sí y no es intercambiar L y su complemento', { tam: 16, color: GRIS, alfa: ev(q(0), 0.85, 1) }));
        return P;
      }
      if (paso === 1) {
        const t = q(1);
        mini(P, TRES, 'ab', 200, Math.floor(t * 16), { nombre: 'original' });
        mini(P, { ...TRES, finales: ['q0', 'q1', 'q3'] }, 'ab', 400, Math.floor(t * 16), { nombre: 'finales cambiados' });
        if (t > 0.5) { giro(P, 900, 200, t * 3, { r: 16 }); giro(P, 900, 400, t * 3 + 1, { r: 16 }); }
        P.push(texto(550, 540, 'con «ab» ninguna de las dos acepta: la nueva máquina no reconoce L̄', { tam: 17, color: ROSA, alfa: ev(q(1), 0.6, 0.9) }));
        return P;
      }
      if (paso === 2) {
        // T: un paso de cada una, alternando
        const total = 14, s = Math.floor(ev(q(2), 0.05, 0.92) * total), k1 = Math.ceil(s / 2), k2 = Math.floor(s / 2);
        const a1 = mini(P, TRES, 'ab', 190, k1, { nombre: 'M₁ (reconoce L)', turno: s % 2 === 1 });
        const a2 = mini(P, COMPLEMENTO, 'ab', 360, k2, { nombre: 'M₂ (reconoce L̄)', turno: s % 2 === 0 && s > 0 });
        maquina(P, 550, 500, 300, 64, 'T: un paso de cada una', { color: ORO, alfa: 0.9 });
        P.push(texto(950, 190, `pasos: ${k1}`, { tam: 14, color: GRIS }));
        P.push(texto(950, 360, `pasos: ${k2}`, { tam: 14, color: GRIS }));
        if (a2.acabado && a2.r.fin === 'acepta') { P.push(texto(550, 580, 'M₂ aceptó → T rechaza «ab»', { tam: 17, color: ROJO, brillo: 8 })); lamparas(P, 760, 500, 'no', { alfa: 1 }); }
        return P;
      }
      if (paso === 3) {
        const t = q(3);
        mini(P, TRES, 'ab', 220, Math.floor(t * 30), { nombre: 'primero M₁…' });
        giro(P, 900, 220, t * 4, { r: 16, texto: 'esperando…' });
        mini(P, COMPLEMENTO, 'ab', 420, 0, { nombre: '…luego M₂', alfa: 0.35 });
        P.push(texto(900, 420, 'nunca le toca', { tam: 15, color: ROSA, alfa: ev(t, 0.4, 0.7) }));
        return P;
      }
      const a = (i) => ev(q(4), i * 0.25, i * 0.25 + 0.3);
      P.push(tex(550, 230, R`L \text{ decidible} \iff L \text{ y } \overline{L} \text{ reconocibles}`, { clave: 'iff', tam: 34, color: ORO, brillo: 10, alfa: Math.max(0.001, a(0)) }));
      P.push(texto(550, 330, '⇒  si L es decidible, L̄ también (Teorema 2), y todo decidible es reconocible', { tam: 17, color: TEXTO, alfa: a(1) }));
      P.push(texto(550, 370, '⇐  si los dos son reconocibles, se ejecutan en paralelo y uno acaba respondiendo', { tam: 17, color: TEXTO, alfa: a(2) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 3, el cabezal de oro marca a quién le toca dar un paso: se alternan.</li><li>Con «ab», $M_1$ no para nunca, pero $M_2$ acepta enseguida; en paralelo, la respuesta llega igual.</li><li>Compara los pasos 3 y 4: es la misma pareja de máquinas, ejecutadas en paralelo o una detrás de otra.</li></ul>',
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
  retos: [
    { id: 'pasos-t', tipo: 'calcular', enunciado: 'Con «ab», $M_2$ acepta en su paso 4. ¿Cuántos pasos en total (de las dos máquinas) ha dado $T$ al enterarse?', respuesta: 8, pistas: ['Alternan: $M_1$, $M_2$, $M_1$, $M_2$…'], explicacion: 'El cuarto paso de $M_2$ es el octavo paso alternado.' },
    { id: 'complemento-dec', tipo: 'elegir', enunciado: 'Si $L$ es decidible, ¿qué se puede decir de $\\overline{L}$?', opciones: ['Que es decidible', 'Que es reconocible pero quizá no decidible', 'Que no es reconocible', 'Nada'], correcta: 0, explicacion: 'Teorema 2: se intercambian finales y no finales.' },
    { id: 'por-que-paralelo', tipo: 'elegir', enunciado: '¿Qué falla si $T$ ejecuta primero $M_1$ hasta que termine y luego $M_2$?', opciones: ['Con cadenas de $\\overline{L}$, $M_1$ puede no terminar nunca y $M_2$ no llega a empezar', 'Tarda el doble', 'Las dos podrían aceptar', 'Nada'], correcta: 0, explicacion: 'Esperar a una máquina que no para es esperar para siempre.' },
    { id: 'no-reconocible', tipo: 'demostrar', enunciado: 'Sea $L$ reconocible pero no decidible. Demuestra que $\\overline{L}$ no es reconocible.', pistas: ['Usa el Teorema 3.'], solucion: [
      { texto: 'Supón que $\\overline{L}$ fuera reconocible.', porque: 'Reducción al absurdo.' },
      { texto: 'Entonces $L$ y $\\overline{L}$ serían ambos reconocibles, y por el Teorema 3, $L$ sería decidible.', porque: 'Es la dirección (⇐).' },
      { texto: 'Contradicción con que $L$ no es decidible: $\\overline{L}$ no es reconocible.', porque: 'Este es el argumento del Corolario 6 (parada 7).' },
    ] },
  ],
};
