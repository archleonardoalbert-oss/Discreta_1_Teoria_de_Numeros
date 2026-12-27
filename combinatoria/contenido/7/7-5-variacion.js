import { CIAN, GRIS, ORO, VIOLETA, BLANCO } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { variaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './7-5-variacion.pelicula.js';

const R = String.raw;
const L = 'abcdefghij';
const CARGOS = ['Presidente', 'Tesorero', 'Secretario'];
const ORDEN = [3, 0, 7, 5, 1, 8, 2, 4, 6, 9];

export const elegidos = (n, k) => ORDEN.filter((x) => x < n).slice(0, k);
export const candidato = (n, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [250 + 150 * Math.cos(a), 340 + 150 * Math.sin(a)]; };
export const silla = (k, i) => ({ x: 520 + ((i + 0.5) * 480) / k, y: 120, w: Math.min(116, 480 / k - 14) });
const nombre = (k, i) => (k === 3 ? CARGOS[i] : `Puesto ${i + 1}`);

/** Ventana de tiempo de la silla i: las dos primeras tienen su paso; las demás se reparten el paso 3. */
function ventana(k, i) {
  if (i < 2) return { paso: i + 1, a: 0, b: 1 };
  const m = Math.max(1, k - 2), j = i - 2;
  return { paso: 3, a: j / m, b: (j + 1) / m };
}
const local = (paso, p, v) => (paso > v.paso ? 1 : paso < v.paso ? 0 : Math.min(1, Math.max(0, (p - v.a) / (v.b - v.a))));

export default {
  id: '7-5-variacion',
  titulo: 'Variación',
  origen: 'Ejemplo de la Conferencia 7: el mismo comité, ahora con 10 candidatos.',
  pregunta: 'Siguen siendo tres cargos, pero ahora hay <span class="v">10 candidatos</span>. ¿De cuántas formas puede quedar el comité?',
  puente: 'Ya sabes contar cuando los puestos son distintos. ¿Y si los puestos se borran y solo importa <em>quién</em> entra?',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una variación es <b>elegir k de n y darles un puesto a cada uno</b>. Es como la permutación, pero te paras cuando se acaban los puestos: no se sienta todo el mundo.' },
    { tipo: 'ejemplo', texto: 'El comité de la conferencia con 10 candidatos y 3 cargos:', tabla: [['Cargo', 'Presidente', 'Tesorero', 'Secretario'], ['Opciones', '10', '9', '8']], cierre: '$10 \\cdot 9 \\cdot 8 = 720$. Fíjate: tres puestos, tres factores, y se para en $8 = 10 - 3 + 1$.' },
    { tipo: 'simbolos', intro: 'La conferencia usa dos nombres para lo mismo.', piezas: [
      { tex: R`V^n_k`, dice: '«Variaciones de $n$ en $k$»: $n$ objetos, $k$ puestos.' },
      { tex: R`P(n, k)`, dice: 'Otro nombre: «$k$-permutación». Es una permutación que se para a los $k$ puestos.' },
      { tex: R`n - (k - 1)`, dice: 'Las opciones del último puesto: ya se han sentado $k - 1$ personas.' },
    ], todo: R`V^n_k = n \cdot (n-1) \cdots (n-k+1) = \frac{n!}{(n-k)!}`, lee: '«$k$ factores bajando desde $n$». La fracción dice lo mismo: el factorial completo, quitando la cola que no se usa.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Una $k$-permutación (conocido como variaciones) de un conjunto $S$ es una secuencia de $k$ elementos distintos de $S$. Se denota $P(n, k)$, o por $V^n_k$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: '$V^n_k = \\dfrac{n!}{(n-k)!}$', lee: 'Aquí $n = |S|$ y $k \\le n$.' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$V^n_k = \\frac{n!}{(n-k)!}$', plan: 'Igual que la permutación, pero con $k$ puestos. Al final, un truco: multiplicar y dividir por lo mismo.', pasos: [
      { texto: 'Hay que poner en fila $k$ objetos de $n$ posibles ($k \\le n$). El primer objeto se puede escoger de $n$ posibles objetos, el segundo de $n - 1$, el tercero de $n - 2$…', porque: 'Los objetos ya colocados no se repiten: es una secuencia de elementos <em>distintos</em>.' },
      { texto: '…y así sucesivamente hasta que el $k$-ésimo se puede escoger de entre $n - (k - 1)$ posibles objetos.', porque: 'Antes del $k$-ésimo ya se colocaron $k - 1$.' },
      { texto: 'Por el Principio del Producto, $V^n_k = n \\cdot (n-1) \\cdot (n-2) \\cdots (n-(k-1))$.', porque: 'En cada paso el número de opciones no depende de quién se eligió antes.' },
      { texto: 'Si se multiplica y se divide por $(n-k)!$: $V^n_k = \\dfrac{n \\cdot (n-1) \\cdots (n-(k-1)) \\cdot (n-k)!}{(n-k)!} = \\dfrac{n!}{(n-k)!}$.', porque: 'El numerador es $n \\cdot (n-1) \\cdots (n-k+1) \\cdot (n-k) \\cdots 1$: todos los números de $n$ a 1, es decir, $n!$. Es lo que mostraba el último paso de la escena: la fila completa, dividida entre los órdenes de los de fuera.' },
    ] },
    { tipo: 'ejemplo', etiqueta: 'El ejemplo de la conferencia', texto: 'Presidente, tesorero y secretario con 10 candidatos, por sorteo sucesivo:', tabla: [['', '$\\frac{10!}{(10-3)!}$', '$\\frac{10!}{7!}$', '$10 \\cdot 9 \\cdot 8$'], ['Valor', '720', '720', '720']], cierre: 'Hay 720 posibilidades u ordenaciones.' },
  ],
  tecnicas: [
    { titulo: 'Multiplica y divide por lo mismo', texto: 'Un producto que «se corta» antes de llegar a 1 se convierte en un cociente de factoriales: completas hasta 1 y divides entre lo que añadiste.' },
    { titulo: 'Lo que sobra, cuéntalo y divide', texto: 'Si un conteo cuenta de más, por ejemplo ordenando a gente que no importa, divide entre las veces que se repite cada caso. Es la idea que usarás en la combinación.' },
  ],
  retos: RETOS['7-5-variacion'],
};
