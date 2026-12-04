import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO } from '../../motor/colores.js';
import { tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A as M } from './maquinas.js';

const R = String.raw;
const DUR_PASO = 1050;
const durEjec = (w) => (ejecutar(M, w).reglas.length + 1) * DUR_PASO;

export default {
  id: '10-4-termina-en-a',
  titulo: 'Termina en a',
  origen: 'La primera máquina de la Conferencia 9: reconoce las cadenas sobre {a, b} que terminan en a.',
  pregunta: 'Una máquina que solo puede mirar una casilla a la vez, ¿cómo sabe si una cadena termina en <span class="v">a</span>, si no sabe dónde termina?',
  puente: 'Esta máquina solo lee. La siguiente escribe: tacha símbolos para contar, y así reconoce $0^n1^n$, algo que sin escribir no se puede.',
  escena: {
    id: 'termina-a', W: 1100, H: 620,
    estadoInicial: () => ({ entrada: 'abba' }),
    alClic(e, pos, { paso }) { return paso === 3 ? (editarEntrada(e, pos, { alfabeto: M.alfabeto }) ? true : false) : false; },
    pasos: [
      { dur: 3600, texto: 'Arriba, la <span class="c">cinta</span> con la entrada <span class="v">abba</span> y, bajo ella, el <span class="o">cabezal</span> con su estado. Abajo, la misma máquina dos veces: como grafo (cada flecha es una regla) y como tabla.' },
      { dur: () => durEjec('abba'), texto: 'En marcha. En $q_0$ avanza a la derecha sin tocar nada, lea a o b. Al pisar el blanco <span class="c">∗</span> sabe que se pasó: retrocede una casilla y pasa a $q_1$. En $q_1$, si lee a, entra en $q_2$.' },
      { dur: () => durEjec('abab'), texto: 'Con <span class="v">abab</span>: retrocede hasta la última letra, pero es una b, y $q_1$ no tiene regla para b. La máquina <span class="rj">se traba en un estado que no es final</span>: rechaza.' },
      { dur: 1800, texto: 'Ahora escribe tú la cadena: haz clic en una casilla para cambiar su letra, en <span class="o">+</span> para añadir una y en ⌫ para borrar la última. Luego pulsa ▶.' },
      { dur: (e) => durEjec(e.estado.entrada), texto: 'Tu cadena, en marcha. La máquina acepta exactamente las que terminan en a. ¿Qué pasa con la cadena vacía?' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], tablaOp = { x: 760, y: 250, ancho: 300, alto: 160 };
      if (paso === 0) {
        const a = ev(q(0), 0, 0.5);
        maquinaEnMarcha(P, M, 'abba', 0, { alfa: a, tablaOp });
        P.push(texto(550, 30, 'CINTA', { tam: 12, color: CIAN, espaciado: 2, alfa: ev(q(0), 0.2, 0.5) }));
        P.push(texto(380, 250, 'GRAFO DE ESTADOS', { tam: 12, color: GRIS, espaciado: 2, alfa: ev(q(0), 0.4, 0.7) }));
        P.push(texto(910, 222, 'TABLA DE TRANSICIONES', { tam: 12, color: GRIS, espaciado: 2, alfa: ev(q(0), 0.5, 0.8) }));
        return P;
      }
      if (paso === 3) {
        cintaEditable(P, M, e.estado.entrada);
        grafo(P, M, { alfa: 0.5 }); tabla(P, M, { alfa: 0.5, ...tablaOp });
        const w = e.estado.entrada;
        P.push(texto(550, 596, w.endsWith('a') ? `«${w}» termina en a: debería aceptarla` : `«${w || 'ε'}» no termina en a: debería rechazarla`, { tam: 16, color: w.endsWith('a') ? ORO : ROJO, alfa: 0.9 }));
        return P;
      }
      const w = paso === 1 ? 'abba' : paso === 2 ? 'abab' : e.estado.entrada;
      const ins = maquinaEnMarcha(P, M, w, q(paso) * ejecutar(M, w).reglas.length, { tablaOp });
      P.push(texto(1060, 40, `paso ${ins.k}`, { tam: 14, color: GRIS, ancla: 'r' }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 4 escribe cadenas con clics y ejecútalas en el paso 5. Prueba <span class="v">a</span>, <span class="v">b</span>, <span class="v">bbba</span> y la cadena vacía.</li><li>Mira la tabla mientras corre: cada paso enciende exactamente una fila, la de (estado actual, símbolo leído).</li><li>Fíjate en que la máquina nunca escribe nada distinto de lo que lee.</li></ul>',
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
  retos: [
    { id: 'pasos-abba', tipo: 'calcular', enunciado: '¿Cuántos pasos da la máquina con la entrada <b>abba</b> hasta trabarse?', respuesta: 6, pistas: ['4 pasos para llegar al blanco, 1 para volver, 1 más en q1.'], explicacion: '4 (avanzar) + 1 (retroceder) + 1 (leer la a y pasar a q2) = 6.' },
    { id: 'pasos-n', tipo: 'calcular', enunciado: 'Con una cadena de 10 letras que termina en b, ¿cuántos pasos da antes de trabarse?', respuesta: 11, pistas: ['En q1 ya no hay regla para b.'], explicacion: '10 pasos hasta el blanco y 1 para retroceder: en q1 lee b y se traba.' },
    { id: 'escribe-acepta', tipo: 'manipular', enunciado: 'En el paso 4, escribe una cadena de al menos 5 letras que la máquina acepte y que tenga exactamente una a.', cumple: (e) => { const w = e.estado.entrada; return w.length >= 5 && w.split('a').length === 2 && ejecutar(M, w).fin === 'acepta'; }, pendiente: (e) => `Ahora la cinta tiene «${e.estado.entrada || 'ε'}».`, pistas: ['La única a tiene que ir al final.'], explicacion: 'bbbba: la única a, al final.' },
    { id: 'por-que-traba', tipo: 'elegir', enunciado: '¿Cómo rechaza esta máquina una cadena que termina en b?', opciones: ['Se traba en q1, que no es final', 'Entra en un estado de rechazo', 'Se queda dando vueltas', 'Borra la cinta'], correcta: 0, explicacion: 'No hay regla para (q1, b): se detiene en q1, que no es final.' },
    { id: 'termina-ab', tipo: 'demostrar', enunciado: 'Diseña una máquina que reconozca las cadenas sobre {a, b} que terminan en <b>ab</b>.', pistas: ['Igual que antes, pero al volver hay que mirar dos casillas.'], solucion: [
      { texto: '$q_0$: con a o b, avanzar a la derecha; con ∗, retroceder y pasar a $q_1$.', porque: 'Buscar el final.' },
      { texto: '$q_1$: con b, retroceder y pasar a $q_2$. Sin regla para a.', porque: 'La última letra tiene que ser b.' },
      { texto: '$q_2$: con a, quedarse y pasar a $q_3$, que es final. Sin regla para b ni ∗.', porque: 'La penúltima tiene que ser a; si no hay penúltima, se lee ∗ y se traba.' },
    ] },
  ],
};
