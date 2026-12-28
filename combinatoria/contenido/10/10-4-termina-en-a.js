import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO } from '../../motor/colores.js';
import { tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A as M } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-4-termina-en-a.pelicula.js';

const R = String.raw;
const DUR_PASO = 1050;
const durEjec = (w) => (ejecutar(M, w).reglas.length + 1) * DUR_PASO;

export default {
  id: '10-4-termina-en-a',
  titulo: 'Termina en a',
  origen: 'La primera máquina de la Conferencia 9: reconoce las cadenas sobre {a, b} que terminan en a.',
  pregunta: 'Una máquina que solo puede mirar una casilla a la vez, ¿cómo sabe si una cadena termina en <span class="v">a</span>, si no sabe dónde termina?',
  puente: 'Esta máquina solo lee. La siguiente escribe: tacha símbolos para contar, y así reconoce $0^n1^n$, algo que sin escribir no se puede.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'La máquina no sabe dónde termina la cadena, pero puede averiguarlo: avanza hasta que lee un blanco. Entonces sabe que la última letra está justo a su izquierda, retrocede una casilla y la mira.' },
    { tipo: 'ejemplo', texto: 'Con la entrada <b>ab</b>:', tabla: [['(q0, ab, posición 0)', 'lee a: sigue a la derecha'], ['(q0, ab, posición 1)', 'lee b: sigue a la derecha'], ['(q0, ab, posición 2)', 'lee ∗: retrocede y pasa a q1'], ['(q1, ab, posición 1)', 'lee b: no hay regla, se traba en q1 → rechaza']], cierre: 'Con <b>ba</b>, en q1 leería a, pasaría a q2 y se trabaría allí: q2 es final, acepta.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Máquina de Turing 1', tex: 'Una Máquina de Turing que permite reconocer al lenguaje $L = \\{w \\mid w \\in \\{a, b\\}^* \\text{ tal que termina con } a\\}$. Noten cómo aquí se tienen los elementos del séxtuplo: $Q = \\{q_0, q_1, q_2\\}$, $q_0 = q_0$, $F = \\{q_2\\}$, $\\gamma = \\{a, b, *\\}$, $\\Sigma = \\{a, b\\}$, $\\delta(q_0, b) = (b, D, q_0)$, $\\delta(q_0, a) = (a, D, q_0)$, $\\delta(q_0, *) = (*, I, q_1)$, $\\delta(q_1, a) = (a, P, q_2)$.', lee: 'Ojo con el orden: aquí la conferencia escribe $\\delta(q, s) = (\\text{símbolo}, \\text{movimiento}, \\text{estado})$, pero en la definición de $\\delta$ el orden es $(\\text{estado}, \\text{símbolo}, \\text{movimiento})$. Significan lo mismo.<span class="anadido">En la figura, la última flecha dice «a:a,D» (moverse a la derecha) y la lista dice $(a, P, q_2)$ (quedarse). Da igual: en $q_2$ la máquina se traba con cualquier símbolo, se mueva o no.</span>' },
    { tipo: 'nota', titulo: 'Cómo se lee una flecha', texto: 'La etiqueta <b>b:b,D</b> de un lazo en $q_0$ dice: «si estás en $q_0$ y lees b, escribe b, muévete a la derecha (D) y sigue en $q_0$». Escribir lo mismo que se lee es no tocar la cinta. I es izquierda y P es quedarse parado.' },
    { tipo: 'nota', titulo: 'La cadena vacía', texto: 'Con la cadena vacía, $q_0$ lee el blanco enseguida, retrocede y $q_1$ también lee un blanco: no hay regla y $q_1$ no es final. Rechaza, como debe: la cadena vacía no termina en a.' },
  ],
  tecnicas: [
    { titulo: 'Buscar el final', texto: 'Una máquina encuentra el final de la entrada avanzando hasta el primer blanco. Es la primera rutina de casi todas las máquinas.' },
    { titulo: 'Rechazar sin decir nada', texto: 'No hace falta un estado de rechazo: basta con no poner regla. La máquina se traba en un estado no final y eso ya es rechazar.' },
  ],
  retos: RETOS['10-4-termina-en-a'],
};
