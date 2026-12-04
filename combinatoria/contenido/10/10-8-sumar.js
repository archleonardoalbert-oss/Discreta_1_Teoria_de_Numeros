import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO } from '../../motor/colores.js';
import { luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { maquinaEnMarcha } from '../../motor/cinta.js';
import { contenido, ejecutar } from '../../nucleo/turing.js';
import { SUMA_UNO, SUMA_XY } from './maquinas.js';

const R = String.raw;
const DUR = 620;
const uno = (e) => '1'.repeat(e.x), dos = (e) => '1'.repeat(e.x) + '0' + '1'.repeat(e.y);
const TAB = { x: 780, y: 250, ancho: 290, alto: 170 };

export default {
  id: '10-8-sumar',
  titulo: 'Calcular: sumar en unario',
  origen: 'Las máquinas 3 y 4 de la Conferencia 9 (versión 1): f(x) = x + 1 y f(x, y) = x + y, con los números escritos como palotes.',
  pregunta: 'Una máquina de Turing también puede <em>calcular</em>: lo que deja escrito en la cinta al terminar es la respuesta. ¿Cómo se suma con una máquina que solo cambia un símbolo cada vez?',
  puente: 'Sumar en unario es casi no hacer nada. El ejercicio que la conferencia deja abierto exige mover información de un extremo al otro: rotar una cadena.',
  escena: {
    id: 'sumar', W: 1100, H: 620,
    entradas: [
      { id: 'x', etiqueta: '$x$', min: 0, max: 6, valor: 3 },
      { id: 'y', etiqueta: '$y$ (pasos 4 a 6)', min: 0, max: 4, valor: 2 },
    ],
    pasos: [
      { dur: 3600, texto: 'Para calcular con una máquina hay que escribir los números en la cinta. La conferencia usa <b>unario</b>: el número $x$ son $x$ unos seguidos, como palotes. $3 = 111$.' },
      { dur: (e) => (ejecutar(SUMA_UNO, uno(e)).reglas.length + 2) * DUR, texto: '$f(x) = x + 1$: en $q_0$ avanza sobre los unos sin tocarlos y, en el primer blanco, <span class="o">escribe un 1</span> y se detiene en $q_1$.' },
      { dur: 3000, texto: 'La respuesta es lo que queda en la cinta: cuenta los unos. Había $x$, ahora hay <span class="o">$x + 1$</span>.' },
      { dur: 3600, texto: 'Para $f(x, y) = x + y$ la entrada son dos números: $x$ unos, un <span class="r">0 como separador</span> y $y$ unos. $3 + 2$ se escribe 111 0 11.' },
      { dur: (e) => (ejecutar(SUMA_XY, dos(e)).reglas.length + 2) * DUR, texto: 'El truco: convierte el separador en un 1 (ahora hay $x + y + 1$ unos, todos juntos), va hasta el final y <span class="r">borra el último</span>. Quedan $x + y$.' },
      { dur: 3000, texto: 'Mueve $x$ y $y$ con los deslizadores y repite. ¿Funciona si $y = 0$? ¿Y si los dos son 0?' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        [[3, '111'], [5, '11111'], [0, '(nada)']].forEach(([n, u], i) => {
          const y = 180 + i * 120, a = ev(q(0), i * 0.25, i * 0.25 + 0.35);
          P.push(texto(300, y, String(n), { tam: 40, color: ORO, alfa: a, brillo: 8 }));
          P.push(texto(380, y, '=', { tam: 28, color: GRIS, alfa: a }));
          for (let k = 0; k < n; k++) P.push(luz(450 + k * 48, y, { r: 9, color: VIOLETA, alfa: a, brillo: 12 }));
          P.push(texto(450 + Math.max(n, 1) * 48 + 60, y, u, { tam: 22, mono: true, color: VIOLETA, alfa: a, ancla: 'l' }));
        });
        P.push(texto(550, 560, 'Escribir x ocupa x casillas: es lento, pero muy fácil de manipular.', { tam: 15, color: GRIS, alfa: ev(q(0), 0.8, 1) }));
        return P;
      }
      if (paso === 1 || paso === 2) {
        const w = uno(e), ins = maquinaEnMarcha(P, SUMA_UNO, w, paso === 1 ? q(1) * ejecutar(SUMA_UNO, w).reglas.length : 1e9, { tablaOp: TAB });
        if (paso === 2) {
          const n = contenido(ins.conf.cintas[0], '*').length, a = ev(q(2), 0.2, 0.6);
          P.push(tex(550, 250, R`f(${e.x}) = ${e.x} + 1 = ${n}`, { clave: `r1${e.x}`, tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, a) }));
        }
        return P;
      }
      if (paso === 3) {
        const w = dos({ x: 3, y: 2 });
        maquinaEnMarcha(P, SUMA_XY, w, 0, { alfa: ev(q(3), 0, 0.4), tablaOp: TAB, conGrafo: false, conTabla: false });
        P.push(texto(550 - 1.5 * 54 - 54, 190, 'x = 3', { tam: 18, color: VIOLETA, alfa: ev(q(3), 0.3, 0.6) }));
        P.push(texto(550 + 0 * 54, 190, 'separador', { tam: 16, color: ROSA, alfa: ev(q(3), 0.5, 0.8) }));
        P.push(texto(550 + 1.5 * 54 + 27, 190, 'y = 2', { tam: 18, color: VIOLETA, alfa: ev(q(3), 0.6, 0.9) }));
        return P;
      }
      const w = dos(e), ins = maquinaEnMarcha(P, SUMA_XY, w, paso === 4 ? q(4) * ejecutar(SUMA_XY, w).reglas.length : 1e9, { tablaOp: TAB });
      if (ins.terminado) {
        const n = contenido(ins.conf.cintas[0], '*').length, a = paso === 4 ? ev(q(4), 0.9, 1) : 1;
        P.push(tex(550, 250, R`f(${e.x}, ${e.y}) = ${e.x} + ${e.y} = ${n}`, { clave: `r2${e.x}${e.y}`, tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, a) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $x$ y vuelve a ejecutar: la máquina da siempre $x + 1$ pasos y escribe un 1 al final.</li><li>Con $y = 0$, el separador convertido en 1 es justo el que se borra al final.</li><li>Fíjate en que ninguna de las dos máquinas «sabe» sumar: solo mueven palotes. En unario, sumar es pegar.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una máquina calcula una función cuando, al detenerse, deja la respuesta escrita en la cinta. En unario las cuentas se vuelven manipulaciones de palotes: sumar 1 es añadir un palote al final, y sumar dos números es pegarlos quitando el separador.' },
    { tipo: 'ejemplo', texto: 'La suma 3 + 2:', tabla: [['Entrada', '1 1 1 0 1 1'], ['Tras cambiar el 0 por 1', '1 1 1 1 1 1'], ['Tras borrar el último 1', '1 1 1 1 1'], ['Respuesta', '5 unos: 5']], cierre: 'Con 0 + 0 la entrada es solo «0»: se convierte en 1, se borra, y la cinta queda vacía: 0.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Calcular funciones', tex: 'Las Máquinas de Turing también se utilizan no solo para reconocer lenguajes, sino también para computar funciones. En estos casos la salida es lo que se deja escrito en la cinta. Un ejemplo es computar $f(x) = x + 1$. Una idea aquí es representar la entrada como 1\'s consecutivos. Otro ejemplo es computar $f(x, y) = x + y$. Aquí de nuevo cada número se representa en la entrada como 1\'s consecutivos pero se toma al 0 como separador entre números.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 1)', titulo: 'Las dos máquinas', tex: '$x + 1$: $\\delta(q_0, 1) = (q_0, 1, D)$, $\\delta(q_0, *) = (q_1, 1, P)$, con $q_1$ final.<br>$x + y$: $\\delta(q_0, 1) = (q_0, 1, D)$, $\\delta(q_0, 0) = (q_1, 1, D)$, $\\delta(q_1, 1) = (q_1, 1, D)$, $\\delta(q_1, *) = (q_2, *, I)$, $\\delta(q_2, 1) = (q_3, *, P)$, con $q_3$ final.', lee: 'Leídas de las figuras de la conferencia, con el orden (estado, símbolo, movimiento).' },
    { tipo: 'nota', titulo: 'Con la Conferencia 9 de la otra versión', texto: 'La versión 2 lo dice así: una MT puede validar la entrada (acepta o no) o computar una salida. Depende de cómo la interpretemos nos interesará lo que quede en la cinta o no. Es la misma máquina vista con otros ojos.' },
  ],
  tecnicas: [
    { titulo: 'Elegir la representación', texto: 'Cómo se escriben los datos en la cinta decide lo difícil que es la máquina. En unario, sumar es trivial; en binario la máquina sería más corta en pasos pero más complicada en reglas.' },
    { titulo: 'Arreglar al final', texto: 'A veces es más fácil hacer «un poco de más» y corregirlo después: convertir el separador en 1 sobra un palote, que se borra al final.' },
  ],
  retos: [
    { id: 'pasos-x1', tipo: 'calcular', enunciado: '¿Cuántos pasos da la máquina de $x + 1$ con $x = 5$?', respuesta: 6, pistas: ['Uno por cada 1 y uno para escribir.'], explicacion: '5 pasos sobre los unos y 1 para escribir en el blanco: 6.' },
    { id: 'pasos-xy', tipo: 'calcular', enunciado: '¿Cuántos pasos da la máquina de $x + y$ con $x = 3$ y $y = 2$?', respuesta: 8, pistas: ['Recorre los 6 símbolos, vuelve 1 y borra.'], explicacion: '6 pasos hasta el blanco (cambiando el 0 por 1 por el camino), 1 para volver y 1 para borrar: 8.' },
    { id: 'siete', tipo: 'manipular', enunciado: 'En los deslizadores, elige $x$ y $y$ con $x + y = 7$ e $y \\ge 3$.', cumple: (e) => e.x + e.y === 7 && e.y >= 3, pendiente: (e) => `Ahora x + y = ${e.x + e.y}.`, pistas: ['Por ejemplo, 4 + 3.'], explicacion: 'Con 4 + 3 o 3 + 4, la cinta acaba con 7 unos.' },
    { id: 'cero', tipo: 'elegir', enunciado: 'Con $x = 2$ y $y = 0$, ¿qué 1 borra la máquina al final?', opciones: ['El que antes era el separador', 'El primero', 'Ninguno', 'El segundo'], correcta: 0, explicacion: 'La entrada es 110 → 111; el último 1, que era el 0, se borra: 11.' },
    { id: 'doble', tipo: 'demostrar', enunciado: 'Describe una máquina que calcule $f(x) = 2x$ en unario (no hace falta la tabla completa).', pistas: ['Por cada 1 de la entrada, escribe dos al final.'], solucion: [
      { texto: 'Marca el primer 1 sin marcar (por ejemplo, cambiándolo por X) y ve al final.', porque: 'Igual que tachar en $0^n1^n$.' },
      { texto: 'Escribe dos símbolos nuevos (por ejemplo, Y Y) después del último símbolo, y vuelve al principio.', porque: 'Cada X produce dos Y.' },
      { texto: 'Cuando no quedan 1 sin marcar, borra las X y cambia cada Y por 1. Quedan $2x$ unos.', porque: 'Una pasada final de limpieza.' },
    ] },
  ],
};
