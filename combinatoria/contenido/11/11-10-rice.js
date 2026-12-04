import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { ovalo } from './dibujos.js';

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
  escena: {
    id: 'rice', W: 1100, H: 620,
    pasos: [
      { dur: 6400, texto: 'La <b>receta</b> para demostrar que $B$ es indecidible, en cuatro pasos. Es lo que hicimos con $A_{MT}$, HOLA y VACÍO$_{MT}$.' },
      { dur: 5200, texto: 'Los <span class="rj">errores</span> que más se repiten en los exámenes.' },
      { dur: 6200, texto: '<b>Teorema de Rice</b>: las máquinas se agrupan por su <em>lenguaje</em> (lo que hacen). Una propiedad del lenguaje toma o deja <span class="o">grupos enteros</span>. Si es no trivial (algunas máquinas la cumplen y otras no), decidirla es imposible.' },
      { dur: 7200, texto: 'Cuidado con exagerar: Rice habla de propiedades del <span class="o">lenguaje</span> (qué hace la máquina), no de propiedades de la <span class="c">máquina</span> (cómo está hecha). «¿Tiene 7 estados?» o «¿acepta $w$ en menos de 1000 pasos?» son decidibles.' },
      { dur: 5200, texto: 'En la práctica: no existe, ni existirá, el <span class="r">antivirus perfecto</span>, ni el compilador que detecte todos los ciclos infinitos, ni la herramienta que decida si dos programas son equivalentes. Lo que existe son herramientas que aciertan muchas veces y, a veces, dicen «no sé».' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso === 0) {
        RECETA.forEach((r, i) => {
          const a = ev(q(0), i * 0.22, i * 0.22 + 0.25), y = 140 + i * 100;
          P.push(circulo(130, y, 22, { color: ORO, alfa: a, relleno: ORO, alfaRelleno: 0.15, brillo: 12 }));
          P.push(texto(130, y + 1, String(i + 1), { tam: 18, color: BLANCO, alfa: a, peso: 700 }));
          const partes = r.length > 70 ? [r.slice(0, r.lastIndexOf(' ', 70)), r.slice(r.lastIndexOf(' ', 70) + 1)] : [r];
          partes.forEach((t, k) => P.push(texto(180, y - (partes.length - 1) * 12 + k * 24, t, { tam: 17, color: TEXTO, alfa: a, ancla: 'l' })));
        });
        return P;
      }
      if (paso === 1) {
        ERRORES.forEach(([e1, e2], i) => {
          const a = ev(q(1), i * 0.28, i * 0.28 + 0.3), x = 200 + i * 350;
          P.push(caja(x - 155, 170, 310, 230, { color: ROJO, radio: 16, alfa: a, alfaRelleno: 0.05 }));
          P.push(linea([x - 30, 220], [x + 30, 280], { color: ROJO, ancho: 4, alfa: a, brillo: 12 }));
          P.push(linea([x + 30, 220], [x - 30, 280], { color: ROJO, ancho: 4, alfa: a, brillo: 12 }));
          const lin = (t, y0, tam, col) => { const w = t.split(' '); let l = '', ls = []; for (const p of w) { if ((l + ' ' + p).length > 28) { ls.push(l); l = p; } else l = l ? l + ' ' + p : p; } ls.push(l); ls.forEach((s, k) => P.push(texto(x, y0 + k * (tam + 6), s, { tam, color: col, alfa: a }))); };
          lin(e1, 320, 16, BLANCO); lin(e2, 520, 14, GRIS);
        });
        P.push(texto(550, 450, '', { tam: 1 }));
        return P;
      }
      if (paso === 2) {
        // máquinas agrupadas por lenguaje; la propiedad toma grupos enteros
        const grupos = [{ x: 230, y: 250, n: 5, L: 'L = ∅', si: false }, { x: 520, y: 210, n: 4, L: 'L = Σ*', si: true }, { x: 820, y: 260, n: 6, L: 'L = {0ⁿ1ⁿ}', si: true }, { x: 380, y: 430, n: 3, L: 'L = termina en a', si: true }, { x: 720, y: 450, n: 4, L: 'L finito no vacío', si: true }];
        const elige = ev(q(2), 0.45, 0.75);
        grupos.forEach((g, i) => {
          const a = ev(q(2), i * 0.08, i * 0.08 + 0.3), col = g.si ? mezcla(CIAN, ORO, elige) : mezcla(CIAN, GRIS, elige);
          ovalo(P, g.x, g.y, 110, 70, { color: col, alfa: a, relleno: 0.04 + 0.08 * elige * (g.si ? 1 : 0), etiqueta: g.L, posEtiqueta: [g.x, g.y - 86] });
          for (let k = 0; k < g.n; k++) { const ang = (k / g.n) * Math.PI * 2; P.push(luz(g.x + Math.cos(ang) * 55, g.y + Math.sin(ang) * 30, { r: 6, color: g.si ? mezcla(VIOLETA, ORO, elige) : VIOLETA, alfa: a, brillo: 8 })); }
        });
        P.push(texto(550, 560, 'propiedad «L(M) no es vacío»: los grupos de oro la cumplen; nunca se parte un grupo', { tam: 16, color: ORO, alfa: ev(q(2), 0.75, 1) }));
        P.push(texto(550, 590, 'cada punto es una máquina; cada óvalo, todas las que reconocen el mismo lenguaje', { tam: 14, color: GRIS, alfa: ev(q(2), 0.2, 0.4) }));
        return P;
      }
      if (paso === 3) {
        P.push(caja(80, 120, 440, 420, { color: CIAN, radio: 18, alfa: 0.9, alfaRelleno: 0.03 }));
        P.push(caja(580, 120, 440, 420, { color: ROSA, radio: 18, alfa: 0.9, alfaRelleno: 0.03 }));
        P.push(texto(300, 145, 'SOBRE LA MÁQUINA: DECIDIBLE', { tam: 13, color: CIAN, espaciado: 1.2 }));
        P.push(texto(800, 145, 'SOBRE EL LENGUAJE: INDECIDIBLE (RICE)', { tam: 13, color: ROSA, espaciado: 1.2 }));
        const cuenta = [0, 0];
        PREGUNTAS.filter((p) => p[1] !== null).forEach(([t, lenguaje], i) => {
          const u = ev(q(3), i * 0.1, i * 0.1 + 0.18), lado = lenguaje ? 1 : 0, k = cuenta[lado]++;
          const [x0, y0] = [550, 590], [x1, y1] = [lado ? 800 : 300, 200 + k * 70];
          P.push(texto(mix(x0, x1, u), mix(y0, y1, u), t, { tam: 15, color: u > 0.95 ? (lado ? ROSA : CIAN) : TEXTO, alfa: Math.min(1, u * 3) }));
        });
        return P;
      }
      const items = [['antivirus perfecto', 'decidiría «¿hace algo malicioso?»'], ['compilador sin ciclos infinitos', 'decidiría PARADA'], ['comparador de programas', 'decidiría «¿L(M₁) = L(M₂)?»']];
      items.forEach(([t, d], i) => {
        const a = ev(q(4), i * 0.2, i * 0.2 + 0.3), y = 160 + i * 110;
        P.push(caja(220, y - 38, 660, 76, { color: ROSA, radio: 14, alfa: a, alfaRelleno: 0.04 }));
        P.push(texto(550, y - 10, t, { tam: 19, color: TEXTO, alfa: a }));
        P.push(texto(550, y + 16, d, { tam: 14, color: GRIS, alfa: a }));
        P.push(linea([240, y], [860, y], { color: ROJO, ancho: 2.5, alfa: a * ev(q(4), i * 0.2 + 0.25, i * 0.2 + 0.4), brillo: 10 }));
      });
      P.push(texto(550, 530, 'lo que sí existe: herramientas que responden «sí», «no»… o «no sé»', { tam: 18, color: ORO, alfa: ev(q(4), 0.75, 1), brillo: 6 }));
      P.push(texto(550, 565, 'y ahora sabes que no es pereza de quienes las programan', { tam: 15, color: GRIS, alfa: ev(q(4), 0.85, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 3, fíjate en que la propiedad nunca separa dos máquinas del mismo óvalo: si reconocen el mismo lenguaje, las dos la cumplen o ninguna.</li><li>En el paso 4, cada pregunta va a su caja: las de la izquierda se responden mirando el código o simulando un número acotado de pasos.</li><li>Pregúntate en qué caja iría «¿escribe M alguna vez una X?»: no es sobre el lenguaje, pero también es indecidible (se reduce PARADA a ella). Rice no cubre todo.</li></ul>',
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
  retos: [
    { id: 'rice-si', tipo: 'elegir', enunciado: '¿A cuál de estas preguntas se aplica el teorema de Rice?', opciones: ['¿Acepta $M$ exactamente tres cadenas?', '¿Tiene $M$ menos de 10 estados?', '¿Acepta $M$ a $w$ en menos de 50 pasos?', '¿Mueve $M$ el cabezal a la izquierda en el primer paso?'], correcta: 0, explicacion: 'Es una propiedad no trivial del lenguaje: $|L(M)| = 3$. Las otras son sobre la máquina y son decidibles.' },
    { id: 'trivial', tipo: 'elegir', enunciado: '«$L(M)$ es reconocible», ¿es una propiedad a la que se aplica Rice?', opciones: ['No: es trivial, todas las máquinas la cumplen', 'Sí: es indecidible', 'Sí, pero solo para máquinas finitas', 'No: no es una propiedad del lenguaje'], correcta: 0, explicacion: 'Todo $L(M)$ es reconocible por definición; el conjunto es el de todas las máquinas, que es decidible.' },
    { id: 'error', tipo: 'elegir', enunciado: 'Un estudiante escribe: «Para decidir PARADA, ejecuto $M$ con $w$ y, si termina, le paso el resultado a $R$». ¿Qué falla?', opciones: ['La construcción ejecuta $M$, que puede no terminar', 'Reduce en la dirección equivocada', 'Solo prueba una implicación', 'Nada'], correcta: 0, explicacion: 'Es el segundo error de la lista: la transformación solo puede escribir código.' },
    { id: 'pasos', tipo: 'calcular', enunciado: '¿Cuántos pasos tiene la receta de la conferencia?', respuesta: 4, pistas: ['Elegir, construir, demostrar, concluir.'], explicacion: '4.' },
    { id: 'finito', tipo: 'demostrar', enunciado: 'Demuestra con la técnica de $M_w$ que $\\{\\langle M \\rangle \\mid L(M) \\text{ es finito}\\}$ es indecidible.', pistas: ['$L(M_w)$ es $\\Sigma^*$ (infinito) o $\\emptyset$ (finito).'], solucion: [
      { texto: 'Supón que $R$ decide FINITO. Dada $\\langle M, w \\rangle$, construye $\\langle M_w \\rangle$.', porque: 'La construcción del Ejemplo 8.' },
      { texto: 'Si $M$ para con $w$, $L(M_w) = \\Sigma^*$, infinito. Si no, $L(M_w) = \\emptyset$, finito.', porque: 'Todo o nada.' },
      { texto: '$S$ = «construir $\\langle M_w \\rangle$; si $R$ acepta, rechazar; si $R$ rechaza, aceptar» decide PARADA. Contradicción.', porque: 'Las dos implicaciones están probadas en el paso anterior.' },
    ] },
  ],
};
