import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, instante, maquinaEnMarcha } from '../../motor/cinta.js';
import { contenido, ejecutar } from '../../nucleo/turing.js';
import { ROTAR as M } from './maquinas.js';

const DUR = 480;
const dur = (w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const rotada = (w) => (w ? w.at(-1) + w.slice(0, -1) : '');
const TAB = { x: 790, y: 160, ancho: 280, alto: 400, tam: 12 };

export default {
  id: '10-9-rotar',
  titulo: 'Rotar: memoria en el estado',
  origen: 'El ejercicio que la Conferencia 9 (versión 2) deja a los estudiantes: rotar a la derecha una cadena sobre {a, b, c}. La máquina es una solución nuestra.',
  pregunta: 'Hay que pasar la última letra al principio: <span class="v">abc</span> → <span class="o">cab</span>. La máquina tiene que llevar esa letra de un extremo al otro de la cinta. ¿Dónde la guarda mientras viaja, si solo puede leer una casilla?',
  puente: 'Una cinta obliga a ir y venir. Con dos cintas, muchas cosas se simplifican; la última parada lo prueba con los palíndromos.',
  escena: {
    id: 'rotar', W: 1100, H: 620,
    estadoInicial: () => ({ entrada: 'abc' }),
    alClic(e, pos, { paso }) { return paso === 3 ? (editarEntrada(e, pos, { alfabeto: 'abc', maxLargo: 8 }) ? true : false) : false; },
    pasos: [
      { dur: 4200, texto: 'La idea: la cinta es infinita también hacia la izquierda, así que no hace falta desplazar nada. Basta <span class="r">borrar la última letra</span> y <span class="o">escribirla delante</span> de la primera.' },
      { dur: 4600, texto: '¿Y cómo la recuerda mientras viaja? <b>En el estado.</b> Hay un estado distinto para cada letra que se puede llevar: $r_a$, $r_b$ y $r_c$. Estar en $r_c$ <em>significa</em> «llevo una c».' },
      { dur: () => dur('abc'), texto: 'En marcha. $q_0$ va al final; $q_1$ lee la última letra, la borra y pasa a $r_c$; $r_c$ vuelve a la izquierda sin tocar nada y, en el primer blanco, escribe la c. Queda <span class="o">cab</span>.' },
      { dur: 1800, texto: 'Escribe tu cadena con letras a, b, c (clic para cambiar, + para añadir, ⌫ para borrar).' },
      { dur: (e) => dur(e.estado.entrada), texto: 'Tu cadena, rotada. Fíjate en qué estado $r$ usa: depende de la última letra.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        const t = ev(q(0), 0.2, 0.8), celdas = { 0: 'a', 1: 'b', 2: 'c' };
        if (t > 0.35) delete celdas[2];
        if (t > 0.7) celdas[-1] = 'c';
        cinta(P, celdas, { y: 230, celda: 70, centro: 1, blanco: '$', alfa: ev(q(0), 0, 0.2), resaltar: t > 0.7 ? { [-1]: ORO } : t > 0.35 ? { 2: ROSA } : {} });
        P.push(texto(550, 340, 'a b c   →   c a b', { tam: 26, mono: true, color: ORO, alfa: ev(q(0), 0.8, 1), brillo: 8 }));
        return P;
      }
      if (paso === 1) {
        grafo(P, M, { marcadas: ['ra|$', 'rb|$', 'rc|$', 'ra|a', 'rb|b', 'rc|c'], colorMarca: ORO, brilloMarca: ev(q(1), 0.2, 0.6), apagar: 0.4, tam: 12 });
        ['a', 'b', 'c'].forEach((x, i) => P.push(texto(620, [300, 430, 555][i] - 0, `«llevo una ${x}»`, { tam: 15, color: ORO, alfa: ev(q(1), 0.3 + i * 0.15, 0.5 + i * 0.15), ancla: 'l' })));
        P.push(texto(550, 130, 'Los estados son la única memoria interna: finita, pero suficiente para una letra.', { tam: 16, color: TEXTO, alfa: ev(q(1), 0.6, 0.9) }));
        return P;
      }
      if (paso === 3) {
        cintaEditable(P, M, e.estado.entrada);
        grafo(P, M, { alfa: 0.45, tam: 12 });
        P.push(texto(550, 590, `«${e.estado.entrada || 'ε'}» rotada es «${rotada(e.estado.entrada) || 'ε'}»`, { tam: 17, color: ORO }));
        return P;
      }
      const w = paso === 2 ? 'abc' : e.estado.entrada;
      const ins = maquinaEnMarcha(P, M, w, q(paso) * ejecutar(M, w).reglas.length, { tablaOp: TAB, grafoOp: { tam: 12 } });
      if (ins.terminado) P.push(texto(160, 200, `en la cinta: «${contenido(ins.conf.cintas[0]) || 'ε'}»`, { tam: 18, color: ORO, brillo: 8 }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 4 escribe cadenas que terminen en a, en b y en c, y mira en el paso 5 qué estado $r$ se enciende.</li><li>Con una sola letra, la rotación no cambia nada: la máquina la borra y la vuelve a escribir en la casilla de la izquierda.</li><li>Fíjate en que la cadena acaba una casilla más a la izquierda que donde empezó. Como la cinta es infinita, no importa.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Los estados de una máquina son su memoria interna: finita, pero suficiente para recordar una cantidad acotada de información, como «qué letra estoy llevando». Para una letra de un alfabeto de 3 símbolos bastan 3 estados de transporte.' },
    { tipo: 'ejemplo', texto: 'Con abc:', tabla: [['q0 va al final', 'a b c $'], ['q1 lee c, la borra, pasa a rc', 'a b $ $'], ['rc vuelve a la izquierda', '$ a b'], ['rc escribe c en el blanco', 'c a b']], cierre: 'La cadena ha quedado una casilla más a la izquierda, pero dice cab.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejercicio', tex: 'Construya una MT cuya función sea: dado el lenguaje $L$ sobre las cadenas del alfabeto $a, b, c$, rote todos los caracteres a la derecha. Es decir, todos los caracteres se mueven una posición a la derecha excepto el último, que caería en la primera posición. La idea es trabajar sobre la cinta. Recibiremos una cadena de caracteres y, al trabarnos en un estado final, la cadena resultante en la cinta será la rotación de la cadena original. Se deja la tarea a los estudiantes.' },
    { tipo: 'demo', titulo: 'Una solución', plan: 'Ir al final, recordar el último símbolo en el estado, borrarlo y escribirlo delante.<span class="anadido">La conferencia deja el ejercicio abierto. Esta máquina es nuestra y está comprobada con todas las cadenas de hasta 5 letras.</span>', pasos: [
      { texto: '$q_0$: con a, b o c, avanzar a la derecha; con \\$, retroceder y pasar a $q_1$.', porque: 'Buscar el final.' },
      { texto: '$q_1$: con una letra $x$, escribir \\$, retroceder y pasar a $r_x$. Con \\$ (cadena vacía), pasar a $q_f$.', porque: 'El estado recuerda qué letra se borró.' },
      { texto: '$r_x$: con a, b o c, retroceder sin cambiar nada. Con \\$, escribir $x$ y pasar a $q_f$, que es final.', porque: 'El primer blanco a la izquierda está justo antes de la primera letra.' },
      { texto: 'Al terminar, la cinta contiene $x$ seguido de la cadena sin su última letra: la rotación.', porque: 'Son 6 estados y 20 reglas.' },
    ] },
    { tipo: 'nota', titulo: 'Rotar en el sitio', texto: 'Si se pidiera que la cadena rotada empezara exactamente en la misma casilla, habría que desplazar todas las letras una posición a la derecha, llevando cada una en el estado a la siguiente casilla. Es la misma técnica, repetida para cada letra.' },
  ],
  tecnicas: [
    { titulo: 'Recordar en el estado', texto: 'Si hay que llevar un dato de un sitio a otro y el dato es de un conjunto finito y pequeño, crea un estado por cada valor posible. El estado actual «es» el dato.' },
    { titulo: 'Usar el espacio de la izquierda', texto: 'La cinta es infinita en las dos direcciones. Escribir delante del principio evita desplazar la cadena entera.' },
  ],
  retos: [
    { id: 'estados-k', tipo: 'calcular', enunciado: 'Si el alfabeto tuviera 5 letras, ¿cuántos estados de transporte ($r_x$) harían falta?', respuesta: 5, pistas: ['Uno por letra.'], explicacion: 'Uno por cada letra que se puede llevar: 5.' },
    { id: 'pasos-abc', tipo: 'calcular', enunciado: '¿Cuántos pasos da la máquina con abc?', respuesta: 8, pistas: ['3 hasta el blanco, 1 para volver, 1 para borrar, 2 para cruzar a y b, 1 para escribir.'], explicacion: '3 + 1 + 1 + 2 + 1 = 8.' },
    { id: 'termina-b', tipo: 'manipular', enunciado: 'En el paso 4, escribe una cadena de 4 letras que, rotada, empiece por b y termine por c.', cumple: (e) => { const w = e.estado.entrada; return w.length === 4 && rotada(w)[0] === 'b' && rotada(w).at(-1) === 'c'; }, pendiente: (e) => `«${e.estado.entrada || 'ε'}» rotada es «${rotada(e.estado.entrada) || 'ε'}».`, pistas: ['La última letra pasa a ser la primera; la penúltima, la última.'], explicacion: 'Por ejemplo aacb → baac.' },
    { id: 'memoria', tipo: 'elegir', enunciado: '¿Por qué no se puede usar un solo estado de transporte para las tres letras?', opciones: ['Porque al llegar al blanco no sabría qué letra escribir', 'Porque sería más lento', 'Porque la cinta se acabaría', 'Sí se podría'], correcta: 0, explicacion: 'La letra no está en la cinta (se borró): solo el estado puede recordarla.' },
    { id: 'izquierda', tipo: 'demostrar', enunciado: 'Describe una máquina que rote a la <em>izquierda</em>: abc → bca.', pistas: ['Ahora la primera letra va al final.'], solucion: [
      { texto: '$q_0$: lee la primera letra $x$, escribe \\$, se mueve a la derecha y pasa a $r_x$. (Con \\$, la cadena es vacía: final.)', porque: 'Recordar la primera letra.' },
      { texto: '$r_x$: avanza a la derecha sobre a, b, c; con \\$, escribe $x$ y pasa a un estado final.', porque: 'El primer blanco a la derecha está justo después de la última letra.' },
      { texto: 'La cinta queda con la cadena sin su primera letra, seguida de esa letra: la rotación a la izquierda.', porque: 'Mismo truco, en espejo.' },
    ] },
  ],
};
