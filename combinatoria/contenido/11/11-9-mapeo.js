import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cadenas } from '../../nucleo/turing.js';
import { cable, lamparas, maquina, ovalo } from './dibujos.js';

const R = String.raw;
/** Puntos de la figura 5: dentro de A van dentro de B; fuera de A, fuera de B. */
const PUNTOS = [[-0.4, -0.3, true], [0.1, 0.35, true], [0.35, -0.2, true], [-0.15, 0.1, true], [-0.8, 0.6, false], [0.75, 0.55, false], [0.6, -0.75, false], [-0.7, -0.65, false]];

export default {
  id: '11-9-mapeo',
  titulo: 'Vacío y reducción por mapeo',
  origen: 'El Ejemplo 8 (VACÍO_MT) y la sección 4.3 de la Conferencia 10: la máquina M_w, las reducciones por mapeo (Definiciones 5 y 6), el Teorema 7 y el Corolario 8.',
  pregunta: '¿Se puede decidir si una máquina acepta <em>alguna</em> cadena? Parece más fácil que la parada: no hay que saber qué hace con una entrada concreta, solo si acepta algo.',
  puente: 'La receta funciona siempre igual. El teorema de Rice dice hasta dónde llega: ninguna pregunta interesante sobre lo que hace una máquina es decidible.',
  escena: {
    id: 'mapeo', W: 1100, H: 620,
    pasos: [
      { dur: 5600, texto: 'Para cada $M$ y cada $w$ se construye una máquina nueva, $M_w$, que lleva a $M$ y a $w$ <span class="o">dentro de su descripción</span>. Con cualquier entrada $x$: <span class="r">ignora $x$</span>, simula $M$ con $w$ y, si se detiene, acepta.' },
      { dur: 5200, texto: '$M_w$ trata igual a todas sus entradas, así que hay solo dos posibilidades: si $M$ se detiene con $w$, $M_w$ acepta <span class="o">todo</span> ($\\Sigma^*$); si no, <span class="r">nada</span> ($\\emptyset$).' },
      { dur: 6000, texto: 'Si $R$ decidiera $\\text{VACÍO}_{MT} = \\{\\langle M \\rangle \\mid L(M) = \\emptyset\\}$: $S$ escribe $\\langle M_w \\rangle$, pregunta a $R$ y <span class="r">invierte</span> la respuesta. «Vacío» significa que $M$ no para; «no vacío», que para. $S$ decidiría PARADA: contradicción.' },
      { dur: 6200, texto: 'Cuando la reducción traduce cada pregunta sobre $A$ en <em>una</em> pregunta sobre $B$ con la <em>misma</em> respuesta, es una <b>reducción por mapeo</b>, $A \\le_m B$: hay una función computable $f$ con $w \\in A \\iff f(w) \\in B$. Lo de dentro de $A$ cae dentro de $B$; lo de fuera, fuera.' },
      { dur: 5200, texto: '<b>Teorema 7</b>: si $A \\le_m B$ y $B$ es decidible (o reconocible), $A$ también lo es: se calcula $f(w)$ y se pregunta a la máquina de $B$. Al revés (<b>Corolario 8</b>): si $A$ es indecidible (o no reconocible), $B$ también.' },
      { dur: 5600, texto: 'Releídos así: $\\text{PARADA} \\le_m A_{MT}$ (Ejemplo 6). Y el Ejemplo 8 da $\\overline{\\text{PARADA}} \\le_m \\text{VACÍO}_{MT}$, y como $\\overline{\\text{PARADA}}$ no es reconocible, <span class="r">$\\text{VACÍO}_{MT}$ ni siquiera es reconocible</span>.' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso === 0) {
        const a = ev(q(0), 0, 0.3);
        P.push(caja(330, 170, 440, 260, { color: ORO, radio: 20, alfa: a, alfaRelleno: 0.04, brillo: 10 }));
        P.push(texto(360, 196, 'Mw', { tam: 22, color: ORO, alfa: a, peso: 700, ancla: 'l' }));
        maquina(P, 460, 300, 130, 70, 'M', { color: CIAN, alfa: a });
        P.push(caja(600, 278, 120, 44, { color: VIOLETA, radio: 10, alfa: a, alfaRelleno: 0.08 }));
        P.push(texto(660, 300, 'w (fija)', { tam: 15, color: VIOLETA, alfa: a }));
        cable(P, [[600, 300], [527, 300]], { alfa: a, color: VIOLETA });
        // la entrada x llega y rebota
        const t = ev(q(0), 0.3, 0.9), x = t < 0.5 ? mix(120, 320, t * 2) : mix(320, 180, (t - 0.5) * 2), y = t < 0.5 ? 300 : 300 - Math.sin((t - 0.5) * 2 * Math.PI) * 80;
        P.push(texto(x, y - 22, 'x', { tam: 20, color: ROSA, alfa: q(0) > 0.3 ? 1 : 0 }));
        P.push(luz(x, y, { r: 7, color: ROSA, alfa: q(0) > 0.3 ? 1 : 0, brillo: 16 }));
        if (t > 0.5) P.push(texto(180, 345, 'ignorada', { tam: 15, color: ROSA, alfa: ev(t, 0.6, 0.9) }));
        cable(P, [[770, 300], [920, 300]], { alfa: a, t: ev(q(0), 0.6, 0.95), etiqueta: 'si M para con w: acepta', colorPaquete: ORO });
        P.push(texto(550, 500, 'S no ejecuta Mw: solo escribe su código, con M y w copiados dentro', { tam: 16, color: GRIS, alfa: ev(q(0), 0.8, 1) }));
        return P;
      }
      if (paso === 1) {
        const ws = cadenas('ab', 3), a = (i) => ev(q(1), i * 0.3, i * 0.3 + 0.35);
        [[300, 'M se detiene con w', true], [800, 'M no se detiene con w', false]].forEach(([cx, t, si], k) => {
          P.push(texto(cx, 110, t, { tam: 17, color: si ? ORO : ROSA, alfa: a(k) }));
          ws.forEach((w, i) => { const x = cx - 180 + (i % 5) * 90, y = 180 + Math.floor(i / 5) * 60; P.push(texto(x, y, w || 'ε', { tam: 17, mono: true, color: si ? ORO : GRIS, alfa: a(k) * (si ? 1 : 0.3), brillo: si ? 8 : 0 })); if (!si) P.push(linea([x - 18, y + 8], [x + 18, y - 8], { color: ROSA, ancho: 1.2, alfa: a(k) * 0.7 })); });
          P.push(tex(cx, 420, si ? R`L(M_w) = \Sigma^*` : R`L(M_w) = \emptyset`, { clave: `l${k}`, tam: 28, color: si ? ORO : ROSA, brillo: 8, alfa: Math.max(0.001, a(k + 0.5)) }));
        });
        return P;
      }
      if (paso === 2) {
        const t = q(2), y = 300;
        P.push(caja(190, y - 110, 760, 220, { color: CIAN, radio: 20, alfa: 1, alfaRelleno: 0.03, brillo: 6 }));
        P.push(texto(570, y - 88, 'S: decididor para PARADA', { tam: 15, color: CIAN, espaciado: 1 }));
        maquina(P, 340, y, 180, 80, 'escribir ⟨Mw⟩', { color: VIOLETA, tam: 15 });
        maquina(P, 620, y, 180, 80, 'R ¿L = ∅?', { color: ORO, tam: 15, discontinua: true });
        maquina(P, 840, y, 90, 60, 'NO', { color: ROSA, tam: 16 });
        cable(P, [[60, y], [248, y]], { t: ev(t, 0, 0.25), etiqueta: '⟨M, w⟩' });
        cable(P, [[432, y], [528, y]], { t: ev(t, 0.3, 0.5), etiqueta: '⟨Mw⟩' });
        cable(P, [[712, y], [793, y]], { t: ev(t, 0.55, 0.7), etiqueta: '¿vacío?', colorPaquete: ORO, tam: 12 });
        cable(P, [[887, y], [1010, y]], { t: ev(t, 0.75, 0.95), etiqueta: 'invertido', colorPaquete: ORO, tam: 12 });
        P.push(texto(570, 470, 'R dice «vacío» ⟺ M no para con w   →   S responde «no»', { tam: 16, color: TEXTO, alfa: ev(t, 0.6, 0.9) }));
        P.push(texto(570, 500, 'R dice «no vacío» ⟺ M para con w   →   S responde «sí»', { tam: 16, color: TEXTO, alfa: ev(t, 0.65, 0.95) }));
        return P;
      }
      if (paso === 3) {
        const a = ev(q(3), 0, 0.3);
        ovalo(P, 280, 300, 220, 200, { color: GRIS, alfa: a, etiqueta: 'Σ*', relleno: 0.02 });
        ovalo(P, 820, 300, 220, 200, { color: GRIS, alfa: a, etiqueta: 'Σ*', relleno: 0.02 });
        ovalo(P, 280, 290, 110, 90, { color: VIOLETA, alfa: a, etiqueta: 'A', posEtiqueta: [280, 185] });
        ovalo(P, 820, 290, 110, 90, { color: ORO, alfa: a, etiqueta: 'B', posEtiqueta: [820, 185] });
        PUNTOS.forEach(([u, v, dentro], i) => {
          const t = ev(q(3), 0.25 + i * 0.07, 0.45 + i * 0.07), p1 = [280 + u * (dentro ? 100 : 200), 290 + v * (dentro ? 80 : 180)], p2 = [820 + u * (dentro ? 90 : 190) * 0.9, 290 + v * (dentro ? 80 : 170) * 0.9];
          P.push(luz(...p1, { r: 5, color: dentro ? VIOLETA : GRIS, brillo: 8 }));
          P.push(trazo(arco(p1, p2, dentro ? -0.12 : 0.12), { color: dentro ? ORO : GRIS, ancho: 1.2, alfa: 0.8, hasta: t }));
          if (t > 0.98) P.push(luz(...p2, { r: 5, color: dentro ? ORO : GRIS, brillo: 8 }));
        });
        P.push(tex(550, 580, R`w \in A \iff f(w) \in B`, { clave: 'mapeo', tam: 26, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.8, 1)) }));
        return P;
      }
      if (paso === 4) {
        const y = 270, t = q(4);
        P.push(caja(190, y - 90, 720, 180, { color: CIAN, radio: 20, alfaRelleno: 0.03, brillo: 6 }));
        P.push(texto(550, y - 68, 'S: máquina para A', { tam: 15, color: CIAN, espaciado: 1 }));
        maquina(P, 380, y, 180, 70, 'calcular f(w)', { color: VIOLETA, tam: 15 });
        maquina(P, 700, y, 200, 70, 'máquina de B', { color: ORO, tam: 15 });
        cable(P, [[70, y], [288, y]], { t: ev(t, 0, 0.3), etiqueta: 'w' });
        cable(P, [[472, y], [598, y]], { t: ev(t, 0.3, 0.55), etiqueta: 'f(w)' });
        cable(P, [[802, y], [1010, y]], { t: ev(t, 0.6, 0.85), etiqueta: 'misma respuesta', colorPaquete: ORO, tam: 12 });
        P.push(texto(550, 430, 'Teorema 7: si B es decidible (o reconocible), A también', { tam: 18, color: ORO, alfa: ev(t, 0.5, 0.75) }));
        P.push(texto(550, 470, 'Corolario 8: si A es indecidible (o no reconocible), B también', { tam: 18, color: ROSA, alfa: ev(t, 0.65, 0.9) }));
        return P;
      }
      const filas = [[R`\text{PARADA} \le_m A_{MT}`, 'f(⟨M, w⟩) = ⟨M′, w⟩ (Ejemplo 6)', CIAN], [R`\overline{\text{PARADA}} \le_m \text{VACÍO}_{MT}`, 'f(⟨M, w⟩) = ⟨Mw⟩ (Ejemplo 8)', ROSA]];
      filas.forEach(([t, d, c], i) => { const a = ev(q(5), i * 0.3, i * 0.3 + 0.3); P.push(tex(550, 170 + i * 120, t, { clave: `r${i}`, tam: 28, color: c, alfa: Math.max(0.001, a) })); P.push(texto(550, 210 + i * 120, d, { tam: 15, color: GRIS, alfa: a })); });
      P.push(texto(550, 450, 'como el complemento de PARADA no es reconocible (Corolario 6),', { tam: 17, color: TEXTO, alfa: ev(q(5), 0.65, 0.85) }));
      P.push(texto(550, 480, 'VACÍO_MT no es ni siquiera reconocible: más fuerte de lo que habíamos probado', { tam: 17, color: ROSA, alfa: ev(q(5), 0.75, 0.95), brillo: 6 }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 1, la entrada $x$ choca con $M_w$ y rebota: no se usa para nada.</li><li>En el paso 4, cada punto de dentro de $A$ cae dentro de $B$ y cada punto de fuera cae fuera. Eso es todo lo que pide una reducción por mapeo.</li><li>En el paso 3, la caja NO invierte la respuesta de $R$: por eso esta reducción no es por mapeo hacia VACÍO, sino hacia su complemento.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para preguntar por PARADA a una máquina que solo sabe de «lenguajes vacíos», se fabrica una máquina $M_w$ cuyo lenguaje es todo o nada según si $M$ para con $w$. Preguntar si $L(M_w)$ es vacío es preguntar si $M$ no para. Y si la traducción es una función que conserva la respuesta, la reducción es «por mapeo» y transmite también la no reconocibilidad.' },
    { tipo: 'ejemplo', texto: 'Dos casos de $M_w$:', tabla: [['M = «termina en a», w = ba', 'M para: L(Mw) = Σ*'], ['M = la máquina que corre sin fin, w cualquiera', 'M no para: L(Mw) = ∅']], cierre: 'En ningún momento hace falta ejecutar $M$ para escribir $M_w$.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Ejemplo 8: VACÍO$_{MT}$ es indecidible', pasos: [
      { texto: 'Sea $\\text{VACÍO}_{MT} = \\{\\langle M \\rangle \\mid L(M) = \\emptyset\\}$. Para cada máquina $M$ y cada cadena $w$ definimos $M_w$ = «Con entrada $x$: 1. Ignorar $x$ y simular $M$ con la entrada $w$. 2. Si $M$ se detiene, aceptar.»', porque: '$M_w$ lleva a $M$ y a $w$ incrustadas en su descripción.' },
      { texto: '$M_w$ trata igual a todas sus entradas, así que $L(M_w) = \\Sigma^*$ si $M$ se detiene con $w$, y $L(M_w) = \\emptyset$ si $M$ no se detiene con $w$.', porque: 'El resultado no depende de $x$.' },
      { texto: 'Supongamos ahora que $R$ decide $\\text{VACÍO}_{MT}$, y construyamos $S$ = «Con entrada $\\langle M, w \\rangle$: 1. Construir $\\langle M_w \\rangle$. 2. Ejecutar $R$ con la entrada $\\langle M_w \\rangle$. 3. Si $R$ acepta (es decir, $L(M_w) = \\emptyset$), rechazar; si $R$ rechaza, aceptar.»', porque: '$S$ invierte la respuesta de $R$.' },
      { texto: '$S$ decide PARADA. Contradicción: $\\text{VACÍO}_{MT}$ es indecidible.', porque: '$S$ siempre termina: escribir $\\langle M_w \\rangle$ es mecánico y $R$ siempre responde.' },
    ] },
    { tipo: 'nota', titulo: 'Dos detalles que conviene mirar con lupa', texto: '<b>$S$ nunca ejecuta $M_w$ (¡ni $M$!).</b> $S$ solo escribe el código de $M_w$, tarea mecánica que siempre termina, y se lo entrega a $R$. Quien «razona» sobre $M_w$ es $R$. <b>$S$ invierte la respuesta de $R$.</b> Podemos usar la subrutina como queramos: una vez, varias veces, negando su respuesta… siempre que $S$ termine.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definiciones 5 y 6', tex: 'Una función $f : \\Sigma^* \\to \\Sigma^*$ es <b>computable</b> si existe una MT que, con cualquier entrada $w$, se detiene dejando $f(w)$ en la cinta. Un lenguaje $A$ es <b>reducible por mapeo</b> a un lenguaje $B$, y escribimos $A \\le_m B$, si existe una función computable $f$ tal que, para toda cadena $w$, $w \\in A \\iff f(w) \\in B$. A la función $f$ se le llama reducción de $A$ a $B$.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 7 y Corolario 8', tex: 'Supongamos que $A \\le_m B$. (1) Si $B$ es decidible, entonces $A$ es decidible. (2) Si $B$ es reconocible, entonces $A$ es reconocible. <br><b>Corolario 8.</b> Supongamos que $A \\le_m B$. Si $A$ es indecidible, entonces $B$ es indecidible. Si $A$ no es reconocible, entonces $B$ no es reconocible.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Teorema 7', pasos: [
      { texto: 'Sea $f$ la reducción y $R$ un decididor (respectivamente, un reconocedor) de $B$. La máquina $S$ = «Con entrada $w$: 1. Calcular $f(w)$. 2. Ejecutar $R$ con la entrada $f(w)$ y responder lo mismo que $R$.»', porque: 'Calcular $f$ siempre termina: $f$ es computable.' },
      { texto: '$S$ acepta $w$ si y solo si $f(w) \\in B$, es decir, si y solo si $w \\in A$. Si $R$ es un decididor, $S$ también lo es.', porque: 'Es la equivalencia de la definición de $\\le_m$.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Una máquina que ignora su entrada', texto: 'El truco de $M_w$: una máquina que hace lo mismo con todas las entradas tiene un lenguaje «todo o nada». Sirve para convertir una pregunta sobre una ejecución concreta en una pregunta sobre lenguajes.' },
    { titulo: 'Mapeo para transmitir no reconocibilidad', texto: 'Con una reducción por mapeo de un lenguaje no reconocible (como $\\overline{\\text{PARADA}}$), se obtiene que el destino tampoco es reconocible. Una reducción general, que invierte respuestas, solo transmite indecidibilidad.' },
  ],
  retos: [
    { id: 'todo-nada', tipo: 'elegir', enunciado: 'Si $M$ se detiene con $w$, ¿cuál es $L(M_w)$?', opciones: ['$\\Sigma^*$', '$\\emptyset$', '$\\{w\\}$', '$L(M)$'], correcta: 0, explicacion: '$M_w$ acepta cualquier $x$, porque ignora $x$ y la simulación de $M$ con $w$ termina.' },
    { id: 'invierte', tipo: 'elegir', enunciado: '¿Por qué el Ejemplo 8 no es una reducción por mapeo de PARADA a VACÍO$_{MT}$?', opciones: ['Porque $S$ invierte la respuesta: lo que está en PARADA va a parar fuera de VACÍO', 'Porque $f$ no es computable', 'Porque $M_w$ no existe', 'Sí lo es'], correcta: 0, explicacion: 'Es una reducción por mapeo de $\\overline{\\text{PARADA}}$ a VACÍO$_{MT}$.' },
    { id: 'direccion-mapeo', tipo: 'elegir', enunciado: 'Si $A \\le_m B$ y $A$ no es reconocible, ¿qué sabes de $B$?', opciones: ['Que no es reconocible', 'Que es decidible', 'Que es reconocible', 'Nada'], correcta: 0, explicacion: 'Corolario 8.' },
    { id: 'todo', tipo: 'demostrar', enunciado: 'Demuestra que $\\text{TODO}_{MT} = \\{\\langle M \\rangle \\mid L(M) = \\Sigma^*\\}$ es indecidible.', pistas: ['La misma $M_w$: ¿cuándo acepta todo?'], solucion: [
      { texto: 'Supón que $R$ decide $\\text{TODO}_{MT}$. Dada $\\langle M, w \\rangle$, construye $\\langle M_w \\rangle$.', porque: 'La misma construcción del Ejemplo 8.' },
      { texto: '$L(M_w) = \\Sigma^*$ $\\iff$ $M$ se detiene con $w$.', porque: 'Todo o nada.' },
      { texto: '$R(\\langle M_w \\rangle)$ decidiría PARADA, sin invertir nada: $\\text{PARADA} \\le_m \\text{TODO}_{MT}$. Contradicción.', porque: 'Es incluso una reducción por mapeo.' },
    ] },
  ],
};
