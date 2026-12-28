import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cadenas } from '../../nucleo/turing.js';
import { cable, lamparas, maquina, ovalo } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-9-mapeo.pelicula.js';

const R = String.raw;
/** Puntos de la figura 5: dentro de A van dentro de B; fuera de A, fuera de B. */
const PUNTOS = [[-0.4, -0.3, true], [0.1, 0.35, true], [0.35, -0.2, true], [-0.15, 0.1, true], [-0.8, 0.6, false], [0.75, 0.55, false], [0.6, -0.75, false], [-0.7, -0.65, false]];

export default {
  id: '11-9-mapeo',
  titulo: 'Vacío y reducción por mapeo',
  origen: 'El Ejemplo 8 (VACÍO_MT) y la sección 4.3 de la Conferencia 10: la máquina M_w, las reducciones por mapeo (Definiciones 5 y 6), el Teorema 7 y el Corolario 8.',
  pregunta: '¿Se puede decidir si una máquina acepta <em>alguna</em> cadena? Parece más fácil que la parada: no hay que saber qué hace con una entrada concreta, solo si acepta algo.',
  puente: 'La receta funciona siempre igual. El teorema de Rice dice hasta dónde llega: ninguna pregunta interesante sobre lo que hace una máquina es decidible.',
  pelicula,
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
  retos: RETOS['11-9-mapeo'],
};
