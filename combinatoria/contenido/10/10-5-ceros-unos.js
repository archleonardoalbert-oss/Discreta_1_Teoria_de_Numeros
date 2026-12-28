import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO } from '../../motor/colores.js';
import { linea, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { cadenas, ejecutar } from '../../nucleo/turing.js';
import { CEROS_UNOS_TABLA as T, CEROS_UNOS_REVISA as V } from './maquinas.js';
import RETOS from './retos.js';
import pelicula from './10-5-ceros-unos.pelicula.js';

const R = String.raw;
const DUR = 520;
const dur = (M, w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const en0n1n = (w) => /^0*1*$/.test(w) && w.split('0').length === w.split('1').length;
const TABLA_T = { x: 760, y: 230, ancho: 310, alto: 280 };
const TABLA_V = { x: 760, y: 200, ancho: 310, alto: 360, tam: 13 };

export default {
  id: '10-5-ceros-unos',
  titulo: '0ⁿ1ⁿ: tachar parejas',
  origen: 'La máquina de la Conferencia 9 (versión 2) para L = {0ⁿ1ⁿ | n ≥ 0}, con su tabla y su grafo, y la comprobación de que esa tabla acepta más cadenas de las que debe.',
  pregunta: '¿Cómo comprueba una máquina que hay tantos 0 como 1 si no puede contar más allá de sus estados? La conferencia responde: tachando, como harías tú con un lápiz.',
  puente: 'La conferencia propone otra máquina para el mismo lenguaje, que tacha de otra forma. La próxima parada la pone en marcha.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una máquina no puede contar hasta un número arbitrario con sus estados, que son finitos. Pero puede usar la cinta como memoria: tachar un 0 y un 1 cada vez es emparejarlos, y si no sobra ninguno, había los mismos.' },
    { tipo: 'ejemplo', texto: 'Con 0011, la cinta después de cada vuelta:', tabla: [['Inicio', '0 0 1 1'], ['Tras la 1.ª pareja', 'X 0 X 1'], ['Tras la 2.ª pareja', 'X X X X'], ['q0 llega al blanco', 'acepta']], cierre: 'Con 0101: X 1 0 1 → X X 0 1 → X X X X. También todo tachado: la tabla acepta.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejemplo: 0ⁿ1ⁿ', tex: 'Diseñemos una MT que decida el lenguaje $L = \\{0^n1^n \\mid n \\ge 0\\}$. La idea es la siguiente: usemos el símbolo X para consumir o tachar caracteres. Buscamos el primer 0 (ignorando todos los X), lo tachamos y nos desplazamos hacia la derecha (ignorando los X) hasta encontrar el primer 1, lo tachamos y nos desplazamos hacia la izquierda hasta encontrar un blank; entonces nos movemos a la derecha para reiniciar el proceso y contar la siguiente pareja.', lee: 'La tabla: $q_0$: 0 → X, R, $q_1$; X → X, R, $q_0$; <code>$</code> → <code>$</code>, −, $q_3$. $q_1$: 0 → 0, R; X → X, R; 1 → X, L, $q_2$. $q_2$: X → X, L; 0 → 0, L; <code>$</code> → <code>$</code>, R, $q_0$. Final: $q_3$.' },
    { tipo: 'demo', titulo: 'La tabla acepta 0101', plan: 'Se comprueba siguiendo la ejecución, y después se identifica todo lo que acepta.<span class="anadido">Esta observación no está en la Conferencia 9. La Conferencia 10, al resumir la máquina, añade justo el paso que falta: «si aparece un 0 a la derecha de un 1, rechazar».</span>', pasos: [
      { texto: 'Con 0101: $q_0$ tacha el primer 0 y $q_1$ encuentra el 1 de la posición 2: X X 0 1. $q_2$ vuelve al blanco.', porque: 'Es exactamente lo que dice la tabla.' },
      { texto: '$q_0$ salta las X, tacha el 0 de la posición 3, y $q_1$ tacha el 1 de la posición 4: X X X X.', porque: '$q_1$ salta las X sin quejarse.' },
      { texto: '$q_2$ vuelve, $q_0$ salta las cuatro X y lee el blanco: pasa a $q_3$, que es final. Acepta 0101, que no está en $L$.', porque: 'Ninguna regla mira si queda un 0 a la derecha de un 1 ya tachado.' },
      { texto: 'En general, cada vuelta tacha el primer 0 que queda y el primer 1 que hay a su derecha. Eso es emparejar paréntesis: 0 = «(» y 1 = «)». La tabla acepta exactamente las cadenas balanceadas.', porque: 'Comprobado con todas las cadenas de hasta 10 símbolos: acepta las balanceadas y solo esas.' },
    ] },
    { tipo: 'nota', titulo: 'La versión 1 de la conferencia', texto: 'La primera versión de la Conferencia 9 trae otra máquina para $\\{0^n1^n \\mid n \\ge 1\\}$, con seis estados y dos marcas, X y y. Esa sí comprueba al final que solo queden y, así que rechaza 0101. Su figura tiene dos erratas: un lazo de $q_1$ dice «a:a,D» en lugar de «0:0,D», y escribe «X» pero luego lee «x». Además acepta la cadena vacía, que con $n \\ge 1$ no debería.<span class="anadido">Las erratas están comprobadas ejecutando la figura literal y la corregida.</span>' },
  ],
  tecnicas: [
    { titulo: 'Tachar para contar', texto: 'Para comparar cantidades, tacha un símbolo de cada lado por vuelta. La cinta hace de contador.' },
    { titulo: 'Prueba la máquina con cadenas que no deberían pasar', texto: 'Comprobar que acepta las buenas no basta: hay que buscar cadenas malas que la engañen. Las cadenas «casi buenas», como 0101, son las mejores.' },
  ],
  retos: RETOS['10-5-ceros-unos'],
};
