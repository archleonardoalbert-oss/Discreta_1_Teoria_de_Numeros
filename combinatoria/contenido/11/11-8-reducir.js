import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { grafo } from '../../motor/cinta.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { cable, codigo, lamparas, maquina } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-8-reducir.pelicula.js';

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
  pelicula,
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
  retos: RETOS['11-8-reducir'],
};
