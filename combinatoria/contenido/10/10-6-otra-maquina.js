import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { EJERCICIO_LITERAL as F, EJERCICIO_CORREGIDO as C, CEROS_UNOS_TABLA as T } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-6-otra-maquina.pelicula.js';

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
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un mismo lenguaje admite muchas máquinas, igual que un problema admite muchos algoritmos. Esta tacha de otra forma: el primer 1 y el 0 que tiene justo a su izquierda, y así hacia afuera. El bloque de X crece desde el centro, y una cadena como 0101 lo rompe enseguida.' },
    { tipo: 'ejemplo', texto: 'La máquina corregida con 0011:', tabla: [['q0 salta los 0, tacha el primer 1', '0 0 X 1'], ['q2 va a la izquierda, tacha el 0', '0 X X 1'], ['q1 va a la derecha, tacha el 1', '0 X X X'], ['q2 va a la izquierda, tacha el 0', 'X X X X'], ['q1 llega al blanco; q3 comprueba a la izquierda', 'acepta']], cierre: 'Con 001, q1 llega al blanco y q3, hacia la izquierda, encuentra un 0: se traba, rechaza.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejercicio', tex: 'Identifica el lenguaje que acepta la siguiente máquina de Turing. Luego de analizarlo un rato, te darás cuenta de que la respuesta es también el lenguaje $L = \\{0^n1^n \\mid n \\ge 0\\}$. Esta vez, en lugar de leer el primer 0 y el primer 1, la máquina busca el 1 más a la izquierda y el 0 más a la derecha y los va tachando, dejando sólo X entre ellos. Finalmente, cuando se encuentra un blank hacia la izquierda, se comprueba que no quede más que X hasta encontrar un blank a la derecha.' },
    { tipo: 'demo', titulo: 'La figura no reconoce 0ⁿ1ⁿ', plan: 'Basta un contraejemplo de cada tipo, y una corrección comprobada.<span class="anadido">Esta revisión no está en la conferencia. Las dos máquinas, la literal y la corregida, se comprobaron con todas las cadenas de hasta 8 símbolos.</span>', pasos: [
      { texto: 'Con 0011, la figura hace $q_0$ —1:X:−1→ $q_1$ y queda sobre el 0 de la posición 2. $q_1$ no tiene regla para 0: rechaza una cadena de $L$.', porque: 'En la figura, $q_1$ solo tiene reglas para X, 1 y <code>$</code>.' },
      { texto: 'Con 1, $q_0$ tacha el 1 y cae en el blanco de la izquierda; $q_1$ con <code>$</code> va a $q_3$, que salta X hacia la derecha y acepta. Acepta una cadena que no está en $L$.', porque: 'La comprobación de $q_3$ mira hacia la derecha, donde no puede haber 0 sueltos.' },
      { texto: 'Corrección: $q_0$ —1:X:−1→ $q_2$ (es $q_2$ quien busca un 0 a la izquierda), $q_1$ —<code>$</code>:<code>$</code>:−1→ $q_3$ y $q_3$ —X:X:−1→ $q_3$ (comprobar hacia la izquierda), y una regla nueva $q_0$ —<code>$</code>:<code>$</code>:−1→ $q_3$ para cuando no hay ningún 1.', porque: 'Es lo que describe el texto de la conferencia, con las direcciones que hacen falta.' },
      { texto: 'La máquina corregida acepta exactamente $\\{0^n1^n \\mid n \\ge 0\\}$.', porque: 'Comprobado con todas las cadenas de hasta 8 símbolos.' },
    ] },
    { tipo: 'nota', titulo: '¿Cuál es mejor?', texto: 'La conferencia señala que la primera máquina tiene un estado menos. Pero la primera (la tabla) acepta también las cadenas de paréntesis balanceados, como 0101; esta segunda, corregida, no. Tener menos estados no sirve de nada si la máquina reconoce otro lenguaje.' },
  ],
  tecnicas: [
    { titulo: 'Tracea el caso más pequeño que importa', texto: 'Para revisar una máquina, prueba primero la cadena más corta del lenguaje que no sea trivial (aquí, 01 o 0011) y la más corta que no esté (aquí, 1 o 10). Casi todos los errores salen ahí.' },
    { titulo: '¿Quién va a buscar qué?', texto: 'En las máquinas de ida y vuelta, cada estado tiene una misión: «voy a la izquierda a por un 0», «voy a la derecha a por un 1». Escríbelo junto a cada estado y revisa que cada flecha lleve al estado con la misión correcta.' },
  ],
  retos: RETOS['10-6-otra-maquina'],
};
