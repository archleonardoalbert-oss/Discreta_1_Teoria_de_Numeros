import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { ovalo } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-10-rice.pelicula.js';

const R = String.raw;
const RECETA = [
  'Elegir un problema indecidible conocido A (casi siempre PARADA o A_MT).',
  'Dada una instancia ⟨M, w⟩ de A, construir una instancia de B: típicamente una máquina nueva que simula M con w.',
  'Demostrar las dos implicaciones: si M para con w, la instancia tiene (o no) la propiedad; si no para, lo contrario.',
  'Concluir: un decididor para B daría un decididor para A. Contradicción.',
];
const ERRORES = [
  ['Reducir en la dirección equivocada', 'hay que reducir lo conocido a B, no B a lo conocido'],
  ['«Ejecuto M con w y veo si se detiene»', 'si la construcción ejecuta M, puede no terminar'],
  ['Probar una sola implicación', 'hace falta el «si y solo si»'],
];
/** Preguntas sobre máquinas: ¿sobre el lenguaje (Rice: indecidible) o sobre la máquina (decidible)? */
export const PREGUNTAS = [
  ['¿tiene M exactamente 7 estados?', false], ['¿acepta M alguna cadena?', true], ['¿acepta M a w en menos de 1000 pasos?', false],
  ['¿es L(M) finito?', true], ['¿escribe M alguna vez una X?', null], ['¿es L(M) regular?', true], ['¿hace M lo mismo que esta otra máquina?', true], ['¿tiene M alguna regla que mueva a la izquierda?', false],
];

export default {
  id: '11-10-rice',
  titulo: 'La receta y el teorema de Rice',
  origen: 'Las secciones 4.4 y 4.5 de la Conferencia 10: la receta para demostrar indecidibilidad, los errores frecuentes y el teorema de Rice, con el panorama final.',
  pregunta: '¿Los problemas indecidibles son rarezas, o son la norma? ¿Qué preguntas sobre programas tienen respuesta algorítmica y cuáles no?',
  puente: 'Has terminado el Libro XI y las dos conferencias de computabilidad. Vuelve a la biblioteca cuando quieras repasar.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Toda pregunta no trivial sobre <em>lo que hace</em> una máquina (su lenguaje) es indecidible. Las preguntas sobre <em>cómo está hecha</em> (cuántos estados tiene, qué hace en los primeros 1000 pasos) pueden ser perfectamente decidibles.' },
    { tipo: 'ejemplo', texto: 'Clasificación de preguntas:', tabla: [['¿tiene 7 estados?', 'decidible: se cuenta en el código'], ['¿acepta w en menos de 1000 pasos?', 'decidible: se simula con un límite'], ['¿acepta alguna cadena?', 'indecidible (Rice, y Ejemplo 8)'], ['¿es L(M) finito? ¿regular?', 'indecidibles (Rice)']], cierre: 'La línea divisoria: ¿depende la respuesta solo de $L(M)$, y no es trivial? Entonces es indecidible.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Receta para demostrar que B es indecidible', tex: '(1) Elegir un problema indecidible conocido $A$ (casi siempre PARADA o $A_{MT}$). (2) Dada una instancia $\\langle M, w \\rangle$ de $A$, describir cómo construir una instancia de $B$; típicamente una máquina nueva que, en algún momento, simula $M$ con $w$. (3) Demostrar las dos implicaciones: si $M$ se detiene con $w$, la instancia construida tiene (o no tiene) la propiedad; si no se detiene, ocurre lo contrario. (4) Concluir: un decididor para $B$ daría un decididor para $A$. Contradicción.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Errores frecuentes', tex: '<b>Reducir en la dirección equivocada.</b> Para probar que $B$ es indecidible hay que reducir el problema conocido a $B$, no $B$ al conocido. Mostrar que «con un decididor de PARADA podría resolver $B$» no dice nada malo de $B$. <b>«Ejecuto $M$ con $w$ y veo si se detiene.»</b> Si la construcción ejecuta $M$, puede no terminar, y entonces no es una construcción válida. La transformación solo escribe código; la simulación de $M$ ocurre dentro de la máquina construida, que nadie ejecuta. <b>Probar una sola implicación.</b> Hace falta el «si y solo si».' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 9 (Rice, 1953)', tex: 'Sea $\\mathcal{P}$ una propiedad no trivial de los lenguajes reconocibles (alguna MT reconoce un lenguaje que la cumple y alguna otra reconoce un lenguaje que no). Entonces $\\{\\langle M \\rangle \\mid L(M) \\text{ cumple } \\mathcal{P}\\}$ es indecidible.', lee: 'Ninguna pregunta interesante sobre lo que hace una máquina (¿acepta alguna cadena?, ¿acepta todas?, ¿su lenguaje es finito?, ¿es regular?, ¿hace lo mismo que esta otra máquina?) se puede responder algorítmicamente en general.' },
    { tipo: 'demo', titulo: 'Idea de la prueba de Rice', plan: 'La conferencia la deja para la clase práctica: es la técnica del Ejemplo 8, generalizada.<span class="anadido">Este esquema de demostración no está en la conferencia.</span>', pasos: [
      { texto: 'Sin pérdida de generalidad, $\\emptyset$ no cumple $\\mathcal{P}$ (si la cumple, se trabaja con la propiedad contraria, que también es no trivial). Sea $T$ una máquina cuyo lenguaje sí cumple $\\mathcal{P}$.', porque: '$\\mathcal{P}$ es no trivial.' },
      { texto: 'Dada $\\langle M, w \\rangle$, construye $N$ = «Con entrada $x$: simular $M$ con $w$; si se detiene, simular $T$ con $x$ y responder lo mismo».', porque: 'Es la $M_w$ del Ejemplo 8 con $T$ en lugar de «aceptar».' },
      { texto: 'Si $M$ para con $w$, $L(N) = L(T)$, que cumple $\\mathcal{P}$. Si no, $L(N) = \\emptyset$, que no la cumple.', porque: 'Todo o nada, otra vez.' },
      { texto: 'Un decididor de $\\{\\langle M \\rangle \\mid L(M) \\text{ cumple } \\mathcal{P}\\}$ aplicado a $\\langle N \\rangle$ decidiría PARADA. Contradicción.', porque: 'Reducción de PARADA.' },
    ] },
    { tipo: 'nota', titulo: 'El panorama: casi nada es decidible', texto: 'En la práctica esto significa que no existe, ni existirá, el antivirus perfecto, ni el compilador que detecte todos los ciclos infinitos, ni la herramienta que decida si dos programas son equivalentes o si un fragmento de código jamás se ejecuta. Lo que sí existe son herramientas que aciertan en muchos casos y que, de vez en cuando, responden «no sé». Ahora ya saben que no es pereza de quienes las programan.' },
  ],
  tecnicas: [
    { titulo: '¿Lenguaje o máquina?', texto: 'Antes de aplicar Rice, comprueba que la pregunta depende solo de $L(M)$: si dos máquinas con el mismo lenguaje pudieran dar respuestas distintas, Rice no se aplica (aunque la pregunta pueda ser indecidible por otra reducción).' },
    { titulo: 'La receta como plantilla', texto: 'Casi todas las pruebas de indecidibilidad del curso siguen los cuatro pasos. Escríbelos siempre, aunque sea en una línea cada uno: así no te olvidas del «si y solo si».' },
  ],
  retos: RETOS['11-10-rice'],
};
