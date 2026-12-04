import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { grafo } from '../../motor/cinta.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { cable, codigo, lamparas, maquina } from './dibujos.js';

const R = String.raw;
/** El esquema de la Figura 4: S es «transformar la pregunta» seguido de R. */
function esquema(P, t, { alfa = 1, entrada = '⟨M, w⟩', transformar = 'transformar la pregunta', salida = '⟨ … ⟩', nombreR = 'R: decididor para B', invertir = false, y = 300 } = {}) {
  P.push(caja(190, y - 110, 720, 220, { color: CIAN, radio: 20, alfa, alfaRelleno: 0.03, brillo: 6 }));
  P.push(texto(550, y - 88, 'S: decididor para PARADA', { tam: 15, color: CIAN, alfa, espaciado: 1 }));
  maquina(P, 360, y, 200, 80, transformar, { color: VIOLETA, alfa, tam: 15 });
  maquina(P, 690, y, 200, 80, nombreR, { color: ORO, alfa, tam: 15, discontinua: true });
  cable(P, [[60, y], [258, y]], { alfa, t: ev(t, 0, 0.3), etiqueta: entrada, colorPaquete: VIOLETA });
  cable(P, [[462, y], [588, y]], { alfa, t: ev(t, 0.35, 0.6), etiqueta: salida, colorPaquete: VIOLETA, tam: 13 });
  if (invertir) { maquina(P, 850, y, 60, 50, 'NO', { color: ROSA, alfa, tam: 14 }); cable(P, [[792, y], [818, y]], { alfa }); }
  cable(P, [[invertir ? 882 : 792, y], [1000, y]], { alfa, t: ev(t, 0.65, 0.9), etiqueta: 'sí / no', colorPaquete: ORO });
}

export default {
  id: '11-8-reducir',
  titulo: 'Reducir',
  origen: 'Las secciones 4.1 y 4.2 de la Conferencia 10: la idea de reducción, el esquema para demostrar indecidibilidad y los Ejemplos 6 (A_MT) y 7 (HOLA).',
  pregunta: 'Ya sabemos que PARADA no tiene algoritmo. ¿Hay que inventar una diagonal nueva para cada problema? ¿O se puede aprovechar lo que ya sabemos?',
  puente: 'La próxima parada da un paso más: una reducción en la que la máquina construida ignora su entrada, y la forma más limpia de reducir, la reducción por mapeo.',
  escena: {
    id: 'reducir', W: 1100, H: 620,
    pasos: [
      { dur: 6400, texto: 'Un chiste viejo. ¿Cómo hervir agua con una tetera vacía? Llenarla, encender la hornilla, ponerla encima. ¿Y si la tetera ya está llena? La ingeniera: encender y poner. <b>El matemático: vaciarla</b>, y el problema se reduce al anterior, que ya está resuelto.' },
      { dur: 4600, texto: '$A$ <b>se reduce a</b> $B$ si cualquier método para resolver $B$ sirve para resolver $A$. Entonces $A$ «no es más difícil» que $B$: si $B$ es decidible, $A$ también; y lo que importa hoy, <span class="r">si $A$ es indecidible, $B$ también</span>.' },
      { dur: 6000, texto: 'La receta: suponer que $R$ decide $B$ y, usándolo como pieza, construir $S$ que decide PARADA. Como $S$ no puede existir, $R$ tampoco. El paso creativo es <span class="v">transformar la pregunta</span> «¿para $M$ con $w$?» en una que $R$ sepa responder.' },
      { dur: 6200, texto: '<b>Ejemplo 6</b>: $A_{MT}$ es indecidible. Dada $M$, sea $M\'$ igual pero con <span class="o">todos los estados finales</span>. Entonces $M\'$ acepta $w$ ⟺ $M\'$ se detiene con $w$ ⟺ $M$ se detiene con $w$. Si $R$ decidiera $A_{MT}$, $R(\\langle M\', w\\rangle)$ decidiría PARADA.' },
      { dur: 6600, texto: '<b>Ejemplo 7</b>: ¿imprime un programa «hola mundo»? Si existiera <span class="c">imprime_hola</span>, se escribe un programa $Q$ que ejecuta $P$ con $x$ (sin imprimir nada) y <em>después</em> saluda. $Q$ saluda ⟺ $P$ termina. Ni siquiera esto se puede decidir.' },
      { dur: 4200, texto: 'Lo que <b>no</b> hicimos: ejecutar $M$. $S$ solo <span class="v">reescribe código</span> y se lo pasa a $R$, y escribir código siempre termina. Quien «razona» sobre la máquina construida es $R$.' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso === 0) {
        const t = q(0);
        [['ingeniera', 200], ['matemático', 680]].forEach(([n, x], k) => {
          P.push(texto(x + 110, 110, n, { tam: 18, color: k ? ORO : CIAN, peso: 600 }));
          const pasos = k ? ['tetera llena', 'vaciarla', '= problema anterior ✓'] : ['tetera llena', 'encender la hornilla', 'poner la tetera'];
          pasos.forEach((s, i) => {
            const a = ev(t, 0.15 + i * 0.22, 0.3 + i * 0.22);
            P.push(caja(x, 160 + i * 110, 220, 70, { color: k && i === 2 ? ORO : k && i === 1 ? ROSA : CIAN, radio: 14, alfa: a, alfaRelleno: 0.05 }));
            P.push(texto(x + 110, 195 + i * 110, s, { tam: 16, color: TEXTO, alfa: a }));
            if (i < 2) P.push(texto(x + 110, 252 + i * 110, '↓', { tam: 20, color: GRIS, alfa: a }));
          });
        });
        P.push(texto(550, 560, 'reducir = transformar un problema nuevo en uno que ya sabes resolver', { tam: 17, color: ORO, alfa: ev(t, 0.85, 1) }));
        return P;
      }
      if (paso === 1) {
        const a = (i) => ev(q(1), i * 0.2, i * 0.2 + 0.3);
        maquina(P, 300, 220, 160, 80, 'A', { color: VIOLETA, alfa: a(0) });
        maquina(P, 800, 220, 160, 80, 'B', { color: ORO, alfa: a(0) });
        cable(P, [[385, 220], [715, 220]], { alfa: a(0), t: ev(q(1), 0.1, 0.4), etiqueta: 'se reduce a', colorPaquete: VIOLETA });
        P.push(texto(550, 340, 'si B es decidible  ⟹  A es decidible', { tam: 19, color: ORO, alfa: a(1) }));
        P.push(texto(550, 390, 'si A es indecidible  ⟹  B es indecidible', { tam: 19, color: ROSA, alfa: a(2), brillo: 6 }));
        P.push(texto(550, 470, 'Ejemplos: el área de un rectángulo se reduce a medir sus lados;', { tam: 15, color: GRIS, alfa: a(3) }));
        P.push(texto(550, 495, 'reconocer con varias cintas se reduce a reconocer con una.', { tam: 15, color: GRIS, alfa: a(3) }));
        return P;
      }
      if (paso === 2) { esquema(P, q(2)); P.push(texto(550, 500, 'si R existiera, S decidiría PARADA: imposible. Luego R no existe y B es indecidible.', { tam: 16, color: ROSA, alfa: ev(q(2), 0.85, 1) })); return P; }
      if (paso === 3) {
        const u = ev(q(3), 0.15, 0.45);
        const M = { ...TRES, pos: { q0: [180, 200], q1: [340, 200], q2: [500, 140], q3: [500, 270] } };
        grafo(P, u > 0.5 ? { ...M, finales: ['q0', 'q1', 'q2', 'q3'] } : M, { tam: 12, alfa: 0.95 });
        P.push(texto(340, 345, u > 0.5 ? 'M′: todos los estados son finales' : 'M', { tam: 16, color: u > 0.5 ? ORO : CIAN }));
        P.push(texto(820, 150, 'M′ acepta w', { tam: 18, color: ORO, alfa: ev(q(3), 0.45, 0.6) }));
        P.push(texto(820, 185, '⟺  M′ se detiene con w', { tam: 18, color: TEXTO, alfa: ev(q(3), 0.5, 0.65) }));
        P.push(texto(820, 220, '⟺  M se detiene con w', { tam: 18, color: TEXTO, alfa: ev(q(3), 0.55, 0.7) }));
        P.push(texto(820, 270, '(trabarse es parar, y todo estado es final)', { tam: 13, color: GRIS, alfa: ev(q(3), 0.6, 0.75) }));
        const y = 470;
        maquina(P, 360, y, 220, 70, 'escribir ⟨M′⟩', { color: VIOLETA, alfa: ev(q(3), 0.65, 0.8), tam: 15 });
        maquina(P, 700, y, 200, 70, 'R ¿acepta?', { color: ORO, alfa: ev(q(3), 0.65, 0.8), tam: 15, discontinua: true });
        cable(P, [[90, y], [248, y]], { t: ev(q(3), 0.7, 0.8), etiqueta: '⟨M, w⟩', alfa: ev(q(3), 0.65, 0.8) });
        cable(P, [[472, y], [598, y]], { t: ev(q(3), 0.8, 0.9), etiqueta: '⟨M′, w⟩', alfa: ev(q(3), 0.65, 0.8) });
        cable(P, [[802, y], [1000, y]], { t: ev(q(3), 0.9, 0.99), etiqueta: 'sí / no', colorPaquete: ORO, alfa: ev(q(3), 0.65, 0.8) });
        return P;
      }
      if (paso === 4) {
        codigo(P, 90, 140, ['def termina(P, x):', '    Q = """ programa que:', '          1) ejecuta P con entrada x, sin imprimir nada;', '          2) después imprime "hola mundo" """', '    return imprime_hola(Q, "")   # Q no se ejecuta'], { tam: 15, dy: 30, ancho: 640, resalta: q(4) < 0.35 ? [1, 2, 3] : [4] });
        P.push(texto(940, 160, 'Q saluda', { tam: 18, color: ORO, alfa: ev(q(4), 0.4, 0.55) }));
        P.push(texto(940, 195, '⟺ Q llega al paso 2', { tam: 16, color: TEXTO, alfa: ev(q(4), 0.45, 0.6) }));
        P.push(texto(940, 230, '⟺ P termina con x', { tam: 16, color: TEXTO, alfa: ev(q(4), 0.5, 0.65) }));
        P.push(texto(550, 380, 'Si imprime_hola existiera, termina decidiría PARADA.', { tam: 18, color: ROSA, alfa: ev(q(4), 0.65, 0.85), brillo: 6 }));
        P.push(texto(550, 420, 'Contradicción: HOLA es indecidible.', { tam: 18, color: ROSA, alfa: ev(q(4), 0.75, 0.9) }));
        P.push(texto(550, 480, 'Ni siquiera podemos decidir algo tan inocente como si un programa saluda.', { tam: 15, color: GRIS, alfa: ev(q(4), 0.85, 1) }));
        return P;
      }
      esquema(P, q(5), { transformar: 'reescribir código', salida: '⟨M′, w⟩', nombreR: 'R' });
      const a = ev(q(5), 0.4, 0.7);
      P.push(caja(270, 358, 180, 44, { color: ROJO, radio: 6, alfa: a, alfaRelleno: 0.12, brillo: 14, ancho: 2.5 }));
      P.push(texto(360, 380, 'NO EJECUTA M', { tam: 15, color: ROJO, alfa: a, espaciado: 2, peso: 700 }));
      P.push(texto(550, 480, 'escribir el código de M′ es mecánico y siempre termina; ejecutar M podría no terminar', { tam: 16, color: TEXTO, alfa: ev(q(5), 0.7, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 3, mira el paquete: entra una pregunta sobre PARADA y sale, transformada, una pregunta para $R$.</li><li>En el paso 4, los estados de la máquina se vuelven finales de golpe: es lo único que cambia de $M$ a $M\'$.</li><li>En el paso 6, la etiqueta roja recuerda el error más común: la transformación nunca ejecuta la máquina.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Reducir $A$ a $B$ es mostrar que un solucionador de $B$ resolvería $A$. Si $A$ es imposible, $B$ también. Para probar que un problema nuevo es indecidible se reduce PARADA a él: se supone un decididor del problema nuevo y se fabrica con él un decididor de PARADA, que no puede existir.' },
    { tipo: 'ejemplo', texto: 'Los dos ejemplos, en una línea cada uno:', tabla: [['A_MT', '⟨M, w⟩ ↦ ⟨M′, w⟩ con todos los estados finales'], ['HOLA', '(P, x) ↦ Q = «ejecuta P(x) en silencio; luego saluda»']], cierre: 'En los dos, la transformación solo escribe código.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definición 4 (reducción, informalmente)', tex: 'Un problema $A$ se reduce a un problema $B$ si cualquier método para resolver $B$ se puede usar para resolver $A$. Si $A$ se reduce a $B$, entonces $A$ «no es más difícil» que $B$: si $B$ es decidible, entonces $A$ es decidible; si $A$ es indecidible, entonces $B$ es indecidible.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Cómo demostrar que un problema es indecidible', tex: 'Ya tenemos un problema indecidible: PARADA. Para demostrar que otro problema $B$ es indecidible no hace falta repetir la diagonalización; basta reducir PARADA a $B$: (1) suponemos, buscando una contradicción, que existe un decididor $R$ para $B$; (2) usando a $R$ como subrutina, construimos un decididor $S$ para PARADA; (3) como PARADA es indecidible, $S$ no puede existir; luego $R$ tampoco.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Ejemplo 6: $A_{MT}$ es indecidible', pasos: [
      { texto: 'Supongamos que $R$ decide $A_{MT}$. Dada una máquina $M$, sea $M\'$ la máquina idéntica a $M$ pero con todos sus estados declarados finales.', porque: 'Una transformación del código.' },
      { texto: 'Entonces $M\'$ acepta $w$ $\\iff$ $M\'$ se detiene con $w$ $\\iff$ $M$ se detiene con $w$.', porque: 'Con todos los estados finales, trabarse es aceptar; y $M\'$ tiene las mismas reglas que $M$, así que se traba exactamente cuando $M$.' },
      { texto: '$S$ = «Con entrada $\\langle M, w \\rangle$: 1. Construir $\\langle M\' \\rangle$ (basta reescribir el código de $M$). 2. Ejecutar $R$ con la entrada $\\langle M\', w \\rangle$. 3. Si $R$ acepta, aceptar; si $R$ rechaza, rechazar.»', porque: 'El esquema de la Figura 4.' },
      { texto: '$S$ siempre se detiene (los pasos 1 a 3 siempre terminan) y acepta exactamente cuando $M$ se detiene con $w$: $S$ decidiría PARADA. Contradicción; luego $A_{MT}$ es indecidible.', porque: 'La máquina universal U reconoce $A_{MT}$, pero ninguna máquina lo decide: esa era la respuesta que quedó pendiente en la sección 2.' },
    ] },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Ejemplo 7: HOLA es indecidible', pasos: [
      { texto: 'Sea HOLA el problema: dados un programa $P$ y una entrada $x$, ¿imprime $P$ el texto «hola mundo» al ejecutarse con $x$? Supongamos que existe una función imprime_hola(P, x) que lo decide.', porque: 'La hipótesis.' },
      { texto: 'termina(P, x) construye el texto de un programa $Q$ que: 1) ejecuta $P$ con entrada $x$, descartando todo lo que $P$ imprima; 2) después imprime «hola mundo». Y devuelve imprime_hola(Q, "").', porque: '$Q$ no se ejecuta: solo se escribe su texto.' },
      { texto: 'El programa $Q$ imprime «hola mundo» si y solo si llega a su segunda instrucción, es decir, si y solo si $P$ termina con $x$.', porque: 'Lo que $P$ imprima se descarta, así que no puede saludar por su cuenta.' },
      { texto: 'Luego termina decidiría PARADA. Contradicción: HOLA es indecidible.', porque: 'Ni siquiera podemos decidir algo tan inocente como si un programa saluda.' },
    ] },
    { tipo: 'nota', titulo: 'También al revés', texto: 'Si tuviéramos un decididor $H$ para PARADA, para decidir si $M$ acepta $w$ preguntaríamos primero a $H$ si $M$ se detiene con $w$; si no, rechazamos, y si sí, simulamos $M$ con $w$ sin miedo (ya sabemos que termina) y respondemos lo mismo que $M$. PARADA y $A_{MT}$ son, pues, «igual de difíciles».' },
  ],
  tecnicas: [
    { titulo: 'La dirección importa', texto: 'Para probar que $B$ es indecidible, reduce PARADA a $B$ (de lo conocido a lo nuevo). Mostrar que un decididor de PARADA resolvería $B$ no dice nada malo de $B$.' },
    { titulo: 'Transformar sin ejecutar', texto: 'La transformación debe terminar siempre: solo puede escribir código. Si para construir la instancia necesitas ejecutar $M$, la construcción no vale.' },
  ],
  retos: [
    { id: 'direccion', tipo: 'elegir', enunciado: 'Quieres probar que el problema $B$ es indecidible. ¿Qué tienes que mostrar?', opciones: ['Que un decididor de $B$ permitiría decidir PARADA', 'Que un decididor de PARADA permitiría decidir $B$', 'Que $B$ es reconocible', 'Que $B$ y PARADA son iguales'], correcta: 0, explicacion: 'Se reduce PARADA a $B$: si $B$ fuera fácil, PARADA también lo sería.' },
    { id: 'finales', tipo: 'elegir', enunciado: 'En el Ejemplo 6, ¿por qué $M\'$ acepta $w$ exactamente cuando $M$ se detiene con $w$?', opciones: ['Porque todos sus estados son finales y tiene las mismas reglas que $M$', 'Porque $M\'$ simula a $M$ dos veces', 'Porque $M\'$ nunca se detiene', 'Porque $M\'$ ignora $w$'], correcta: 0, explicacion: 'Se traba donde $M$, y cualquier estado donde se trabe es final.' },
    { id: 'hola-orden', tipo: 'elegir', enunciado: 'En el Ejemplo 7, ¿por qué $Q$ descarta lo que imprime $P$?', opciones: ['Para que $Q$ no pueda saludar antes de que $P$ termine', 'Para ir más rápido', 'Porque $P$ no imprime nada', 'Por estética'], correcta: 0, explicacion: 'Si $P$ imprimiera «hola mundo» y no terminara, $Q$ saludaría sin que $P$ termine, y la equivalencia fallaría.' },
    { id: 'imprime-algo', tipo: 'demostrar', enunciado: 'Demuestra que es indecidible saber si un programa $P$, con entrada $x$, llega a ejecutar una línea concreta, por ejemplo la última.', pistas: ['Construye un programa que solo llegue a su última línea si $P$ termina.'], solucion: [
      { texto: 'Supón que existe llega_al_final(P, x). Para decidir si $P$ termina con $x$, escribe $Q$ = «ejecutar $P$ con $x$; luego, una última línea vacía».', porque: 'Solo se escribe el texto de $Q$.' },
      { texto: '$Q$ llega a su última línea $\\iff$ $P$ termina con $x$.', porque: 'La última línea va después de ejecutar $P$.' },
      { texto: 'llega_al_final(Q, x) decidiría PARADA. Contradicción.', porque: 'Reducción de PARADA al problema nuevo.' },
    ] },
  ],
};
