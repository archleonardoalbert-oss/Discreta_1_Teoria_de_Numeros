import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { EJERCICIO_LITERAL as F, EJERCICIO_CORREGIDO as C, CEROS_UNOS_TABLA as T } from './maquinas.js';

const DUR = 560;
const dur = (M, w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const en0n1n = (w) => /^0*1*$/.test(w) && w.split('0').length === w.split('1').length;
/** Las reglas que cambian de la figura a la corrección (claves de la tabla). */
const CAMBIOS_F = ['q0|1', 'q1|$', 'q3|X'];
const CAMBIOS_C = ['q0|1', 'q1|$', 'q3|X', 'q0|$'];
const TAB = { x: 770, y: 240, ancho: 300, alto: 260 };

export default {
  id: '10-6-otra-maquina',
  titulo: 'Otra máquina, el mismo lenguaje',
  origen: 'El ejercicio de la Conferencia 9 (versión 2): «identifica el lenguaje que acepta esta máquina», una segunda máquina para 0ⁿ1ⁿ que tacha desde el centro.',
  pregunta: 'La conferencia propone otra máquina y dice que también acepta $0^n1^n$: «busca el 1 más a la izquierda y el 0 más a la derecha y los va tachando». ¿Funciona tal como está dibujada?',
  puente: 'Hasta ahora la máquina acepta cuando se traba en un estado final. ¿Es la única forma de definir «aceptar»? La próxima parada compara dos criterios.',
  escena: {
    id: 'otra-maquina', W: 1100, H: 620,
    estadoInicial: () => ({ entrada: '0011' }),
    alClic(e, pos, { paso }) { return paso === 5 ? (editarEntrada(e, pos, { alfabeto: '01' }) ? true : false) : false; },
    pasos: [
      { dur: () => dur(F, '0011'), texto: 'La figura, <em>tal como está dibujada</em>, con <span class="v">0011</span>. $q_0$ salta los 0 y tacha el primer 1… y pasa a $q_1$ moviéndose a la izquierda, sobre un 0. Pero $q_1$ no tiene regla para 0: <span class="rj">se traba y rechaza</span> una cadena que debería aceptar.' },
      { dur: 4200, texto: 'Las flechas que fallan, en <span class="r">rosa</span>. Tras tachar el 1 hay que ir a buscar el 0 <em>a la izquierda</em>, y eso lo hace $q_2$, no $q_1$. Y la comprobación final ($q_3$) tiene que mirar <em>hacia la izquierda</em>, donde quedarían los 0 sin pareja.' },
      { dur: 3400, texto: 'La máquina corregida: cambian tres flechas y se añade una, para la cadena vacía. Ahora sí hace lo que dice el texto: tacha el primer 1 y el último 0, alternando, hacia afuera desde el centro.' },
      { dur: () => dur(C, '000111'), texto: 'En marcha con <span class="v">000111</span>. Mira cómo crece el bloque de X desde el medio: $q_2$ va a la izquierda a por un 0, $q_1$ a la derecha a por un 1. Cuando no quedan 1, $q_3$ comprueba que a la izquierda solo haya X.' },
      { dur: () => dur(C, '0101'), texto: 'Y con <span class="v">0101</span>: tacha el primer 1 y el 0 de su izquierda, y después $q_1$ se encuentra un 0 donde esperaba un 1. Se traba: <span class="rj">rechaza</span>. Esta máquina sí comprueba el orden, a diferencia de la tabla de la parada anterior.' },
      { dur: 1800, texto: 'Escribe tu cadena con clics. Debajo, la respuesta de la figura literal, de la corregida y de la tabla de la parada anterior.' },
      { dur: (e) => dur(C, e.estado.entrada), texto: 'Tu cadena, en la máquina corregida.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) { maquinaEnMarcha(P, F, '0011', q(0) * ejecutar(F, '0011').reglas.length, { tablaOp: TAB }); return P; }
      if (paso === 1) {
        const b = 0.5 + 0.5 * Math.sin(q(1) * Math.PI * 6);
        grafo(P, F, { marcadas: CAMBIOS_F, colorMarca: ROSA, brilloMarca: 0.6 + 0.4 * b, apagar: ev(q(1), 0, 0.3) });
        tabla(P, F, { activa: null, alfa: 0.8, ...TAB });
        P.push(texto(550, 110, 'LA FIGURA DE LA CONFERENCIA', { tam: 13, color: ROSA, espaciado: 1.5 }));
        P.push(texto(550, 150, 'q0 —1:X:−1→ q1 cae sobre un 0, y q1 no sabe qué hacer con un 0', { tam: 15, color: TEXTO, alfa: ev(q(1), 0.2, 0.5) }));
        P.push(texto(550, 600, 'q1 y q3 comprueban hacia la derecha, pero los 0 que sobran estarían a la izquierda', { tam: 15, color: TEXTO, alfa: ev(q(1), 0.5, 0.8) }));
        return P;
      }
      if (paso === 2) {
        grafo(P, C, { marcadas: CAMBIOS_C, colorMarca: ORO, brilloMarca: ev(q(2), 0.2, 0.7), apagar: 0.3 });
        tabla(P, C, { activa: null, ...TAB });
        P.push(texto(550, 110, 'LA MÁQUINA CORREGIDA', { tam: 13, color: ORO, espaciado: 1.5 }));
        P.push(texto(550, 150, 'q0 —1:X:−1→ q2   ·   q1 —$:$:−1→ q3   ·   q3 —X:X:−1→ q3   ·   nueva: q0 —$:$:−1→ q3', { tam: 15, color: ORO, alfa: ev(q(2), 0.4, 0.8) }));
        return P;
      }
      if (paso === 3 || paso === 4) { const w = paso === 3 ? '000111' : '0101'; maquinaEnMarcha(P, C, w, q(paso) * ejecutar(C, w).reglas.length, { tablaOp: TAB }); return P; }
      if (paso === 5) {
        const w = e.estado.entrada;
        cintaEditable(P, C, w); grafo(P, C, { alfa: 0.45 }); tabla(P, C, { alfa: 0.45, ...TAB });
        const res = (M) => (ejecutar(M, w).fin === 'acepta' ? 'acepta' : 'rechaza');
        P.push(texto(550, 572, `figura literal: ${res(F)}   ·   corregida: ${res(C)}   ·   tabla anterior: ${res(T)}`, { tam: 15, color: GRIS }));
        P.push(texto(550, 600, en0n1n(w) ? `«${w || 'ε'}» es de la forma 0ⁿ1ⁿ` : `«${w}» no es de la forma 0ⁿ1ⁿ`, { tam: 15, color: en0n1n(w) ? ORO : TEXTO }));
        return P;
      }
      maquinaEnMarcha(P, C, e.estado.entrada, q(6) * ejecutar(C, e.estado.entrada).reglas.length, { tablaOp: TAB });
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 6, prueba 0011 y 1: la figura literal rechaza la primera (que está en el lenguaje) y acepta la segunda (que no).</li><li>Prueba 0101 y 001011: la tabla de la parada anterior las acepta; esta máquina corregida, no.</li><li>Mientras corre, observa que las X crecen desde el centro hacia los lados.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un mismo lenguaje admite muchas máquinas, igual que un problema admite muchos algoritmos. Esta tacha de otra forma: el primer 1 y el 0 que tiene justo a su izquierda, y así hacia afuera. El bloque de X crece desde el centro, y una cadena como 0101 lo rompe enseguida.' },
    { tipo: 'ejemplo', texto: 'La máquina corregida con 0011:', tabla: [['q0 salta los 0, tacha el primer 1', '0 0 X 1'], ['q2 va a la izquierda, tacha el 0', '0 X X 1'], ['q1 va a la derecha, tacha el 1', '0 X X X'], ['q2 va a la izquierda, tacha el 0', 'X X X X'], ['q1 llega al blanco; q3 comprueba a la izquierda', 'acepta']], cierre: 'Con 001, q1 llega al blanco y q3, hacia la izquierda, encuentra un 0: se traba, rechaza.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejercicio', tex: 'Identifica el lenguaje que acepta la siguiente máquina de Turing. Luego de analizarlo un rato, te darás cuenta de que la respuesta es también el lenguaje $L = \\{0^n1^n \\mid n \\ge 0\\}$. Esta vez, en lugar de leer el primer 0 y el primer 1, la máquina busca el 1 más a la izquierda y el 0 más a la derecha y los va tachando, dejando sólo X entre ellos. Finalmente, cuando se encuentra un blank hacia la izquierda, se comprueba que no quede más que X hasta encontrar un blank a la derecha.' },
    { tipo: 'demo', titulo: 'La figura no reconoce 0ⁿ1ⁿ', plan: 'Basta un contraejemplo de cada tipo, y una corrección comprobada.<span class="anadido">Esta revisión no está en la conferencia. Las dos máquinas, la literal y la corregida, se comprobaron con todas las cadenas de hasta 8 símbolos.</span>', pasos: [
      { texto: 'Con 0011, la figura hace $q_0$ —1:X:−1→ $q_1$ y queda sobre el 0 de la posición 2. $q_1$ no tiene regla para 0: rechaza una cadena de $L$.', porque: 'En la figura, $q_1$ solo tiene reglas para X, 1 y \\$.' },
      { texto: 'Con 1, $q_0$ tacha el 1 y cae en el blanco de la izquierda; $q_1$ con \\$ va a $q_3$, que salta X hacia la derecha y acepta. Acepta una cadena que no está en $L$.', porque: 'La comprobación de $q_3$ mira hacia la derecha, donde no puede haber 0 sueltos.' },
      { texto: 'Corrección: $q_0$ —1:X:−1→ $q_2$ (es $q_2$ quien busca un 0 a la izquierda), $q_1$ —\\$:\\$:−1→ $q_3$ y $q_3$ —X:X:−1→ $q_3$ (comprobar hacia la izquierda), y una regla nueva $q_0$ —\\$:\\$:−1→ $q_3$ para cuando no hay ningún 1.', porque: 'Es lo que describe el texto de la conferencia, con las direcciones que hacen falta.' },
      { texto: 'La máquina corregida acepta exactamente $\\{0^n1^n \\mid n \\ge 0\\}$.', porque: 'Comprobado con todas las cadenas de hasta 8 símbolos.' },
    ] },
    { tipo: 'nota', titulo: '¿Cuál es mejor?', texto: 'La conferencia señala que la primera máquina tiene un estado menos. Pero la primera (la tabla) acepta también las cadenas de paréntesis balanceados, como 0101; esta segunda, corregida, no. Tener menos estados no sirve de nada si la máquina reconoce otro lenguaje.' },
  ],
  tecnicas: [
    { titulo: 'Tracea el caso más pequeño que importa', texto: 'Para revisar una máquina, prueba primero la cadena más corta del lenguaje que no sea trivial (aquí, 01 o 0011) y la más corta que no esté (aquí, 1 o 10). Casi todos los errores salen ahí.' },
    { titulo: '¿Quién va a buscar qué?', texto: 'En las máquinas de ida y vuelta, cada estado tiene una misión: «voy a la izquierda a por un 0», «voy a la derecha a por un 1». Escríbelo junto a cada estado y revisa que cada flecha lleve al estado con la misión correcta.' },
  ],
  retos: [
    { id: 'x-final', tipo: 'calcular', enunciado: 'Con la máquina corregida y la entrada 000111, ¿cuántas X hay en la cinta cuando acepta?', respuesta: 6, pistas: ['Todo queda tachado.'], explicacion: 'Las 6 casillas.' },
    { id: 'estados', tipo: 'calcular', enunciado: '¿Cuántos estados tiene la máquina corregida de esta parada?', respuesta: 5, pistas: ['Cuéntalos en el grafo.'], explicacion: '$q_0, \\ldots, q_4$: 5, uno más que la tabla de la parada anterior.' },
    { id: 'diferencia', tipo: 'manipular', enunciado: 'En el paso 6, escribe una cadena que la figura literal acepte y que no sea de la forma $0^n1^n$.', cumple: (e) => ejecutar(F, e.estado.entrada).fin === 'acepta' && !en0n1n(e.estado.entrada), pendiente: (e) => `Con «${e.estado.entrada || 'ε'}» la figura ${ejecutar(F, e.estado.entrada).fin === 'acepta' ? 'acepta, pero está en el lenguaje' : 'rechaza'}.`, pistas: ['Prueba con un solo 1.'], explicacion: 'La cadena 1: $q_0$ la tacha, $q_1$ va a $q_3$ y acepta.' },
    { id: 'quien', tipo: 'elegir', enunciado: 'En la máquina corregida, ¿qué estado va a la izquierda en busca de un 0?', opciones: ['$q_2$', '$q_1$', '$q_3$', '$q_0$'], correcta: 0, explicacion: '$q_2$ salta X hacia la izquierda y, al encontrar un 0, lo tacha y pasa a $q_1$.' },
    { id: 'orden', tipo: 'demostrar', enunciado: 'Explica por qué la máquina corregida rechaza 0101.', pistas: ['Sigue la cinta tras la primera pareja.'], solucion: [
      { texto: '$q_0$ salta el 0 y tacha el primer 1: 0 X 0 1. $q_2$ va a la izquierda y tacha el 0 de la posición 1: X X 0 1.', porque: 'Primera pareja.' },
      { texto: '$q_1$ va a la derecha saltando X y encuentra el 0 de la posición 3.', porque: '$q_1$ solo salta X.' },
      { texto: '$q_1$ no tiene regla para 0: se traba en un estado no final y rechaza.', porque: 'Un 0 a la derecha de un 1 ya tachado rompe el bloque de X.' },
    ] },
  ],
};
