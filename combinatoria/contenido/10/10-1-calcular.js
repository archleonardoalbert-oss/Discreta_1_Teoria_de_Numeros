import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cadenas } from '../../nucleo/turing.js';
import RETOS from './retos.js';
import pelicula from './10-1-calcular.pelicula.js';

const R = String.raw;
const esCuadrado = (x) => Number.isInteger(Math.sqrt(x));
/** El procedimiento de la raíz: probar y = 0, 1, 2… hasta que y · y = x. Si x no es un cuadrado, no para nunca. */
const intentos = (x) => (esCuadrado(x) ? Math.sqrt(x) + 1 : Infinity);

/** La caja del procedimiento: entra X, gira un contador de pasos y sale la respuesta (o no sale). */
function procedimiento(P, x, y, { entrada, salida, pasos, t, alfa = 1, nunca = false, etiqueta = 'P' }) {
  const w = 200, h = 120, gira = nunca ? t * 14 : Math.min(t, 0.75) / 0.75;
  P.push(caja(x - w / 2, y - h / 2, w, h, { color: nunca && t > 0.5 ? ROSA : CIAN, radio: 18, alfa, alfaRelleno: 0.07, brillo: 14 }));
  P.push(texto(x, y - h / 2 + 18, `procedimiento ${etiqueta}`, { tam: 13, color: CIAN, alfa, espaciado: 1 }));
  // engranaje: un anillo de luces que gira
  for (let i = 0; i < 10; i++) { const ang = (i / 10) * Math.PI * 2 + gira * Math.PI * 2; P.push(luz(x + Math.cos(ang) * 26, y + 8 + Math.sin(ang) * 26, { r: 3, color: i === 0 ? ORO : GRIS, alfa: alfa * (i === 0 ? 1 : 0.5), brillo: i === 0 ? 10 : 0 })); }
  const n = nunca ? Math.floor(t * 40) : Math.round(ev(t, 0, 0.75) * pasos);
  P.push(texto(x, y + 8, nunca ? `${n}…` : String(n), { tam: 16, color: nunca ? ROSA : BLANCO, alfa }));
  P.push(texto(x, y + h / 2 - 14, 'pasos', { tam: 11, color: GRIS, alfa }));
  // entra la entrada
  const ent = ev(t, 0, 0.2);
  P.push(texto(mix(x - 330, x - w / 2 - 70, ent), y, entrada, { tam: 22, color: VIOLETA, alfa: alfa * (1 - ev(t, 0.2, 0.3) * 0.4), brillo: 6 }));
  P.push(linea([x - w / 2 - 30, y], [x - w / 2, y], { color: GRIS, ancho: 1.4, alfa }));
  P.push(linea([x + w / 2, y], [x + w / 2 + 30, y], { color: GRIS, ancho: 1.4, alfa }));
  if (!nunca && t > 0.75) P.push(texto(mix(x + w / 2 + 40, x + w / 2 + 90, ev(t, 0.75, 1)), y, salida, { tam: 24, color: ORO, alfa: alfa * ev(t, 0.75, 0.95), brillo: 12, ancla: 'l' }));
  if (nunca && t > 0.5) P.push(texto(x + w / 2 + 50, y, '∞  no responde', { tam: 18, color: ROSA, alfa: alfa * ev(t, 0.5, 0.7), ancla: 'l' }));
}

export default {
  id: '10-1-calcular',
  titulo: '¿Qué es calcular?',
  origen: 'El arranque de la Conferencia 9: funciones calculables y parcialmente calculables, alfabetos, cadenas, lenguajes, y mecanismos que generan o reconocen.',
  pregunta: '¿Qué problemas se pueden resolver con un algoritmo? Antes de responder hay que decir qué es un «problema» y qué es «resolverlo». La conferencia lo convierte en calcular una función.',
  puente: 'Ya sabemos qué se quiere: un procedimiento mecánico. La próxima parada lo construye pieza a pieza: una cinta, un cabezal y unas reglas.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Para estudiar qué se puede calcular, la conferencia reduce todos los problemas a uno: calcular una función de números naturales. Un procedimiento mecánico la calcula si, con cada entrada, da la respuesta tras un número finito de pasos. Si hay entradas con las que el procedimiento nunca para, la función solo es parcialmente calculable.' },
    { tipo: 'ejemplo', texto: 'Dos procedimientos:', tabla: [['Sumar x + y', 'termina siempre: calculable'], ['Buscar y con y · y = x', 'termina solo si x es un cuadrado: parcialmente calculable'], ['Dominio de la raíz', '{0, 1, 4, 9, 16, …}']], cierre: 'Con $x = 7$ el procedimiento prueba 0, 1, 2, 3, 4… y nunca para: $7$ no está en el dominio.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (función calculable)', tex: 'Una función $f : \\mathbb{N}^n \\to \\mathbb{N}$ es <b>calculable</b> (computable) si: (1) es total, o sea $\\mathrm{Dom}(f) = \\mathbb{N}^n$; (2) existe un procedimiento mecánico $P$ tal que dado $X = (x_1, x_2, \\ldots, x_n)$ se obtiene la respuesta de $f(X)$ en un número finito de pasos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (función parcialmente calculable)', tex: 'Una función $f : \\mathbb{N}^n \\to \\mathbb{N}$ es <b>parcialmente calculable</b> si: (1) si $X \\in \\mathrm{Dom}(f)$ entonces un procedimiento $P$ devuelve la respuesta $f(X)$ en un número finito de pasos; (2) si $X \\notin \\mathrm{Dom}(f)$ entonces el procedimiento $P$ no se detiene.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Alfabeto, cadena, lenguaje', tex: 'Un <b>alfabeto</b> $\\Sigma$ es un conjunto finito de símbolos. Una <b>cadena</b> (palabra) es una secuencia finita de símbolos de un alfabeto. Un <b>lenguaje</b> es un conjunto de cadenas sobre un alfabeto. Sobre un conjunto infinito de cadenas se puede hablar de mecanismos generadores y de mecanismos reconocedores: <em>sí</em>, la cadena que recibe pertenece al lenguaje; <em>no</em>, la cadena que recibe no pertenece al lenguaje. Si $V$ es un lenguaje entonces $V^*$ son todas las cadenas que pueden obtenerse de $V$.', lee: '$V^*$ son las concatenaciones de cero o más cadenas de $V$. Con $V = \\Sigma$ salen todas las cadenas del alfabeto, incluida la vacía $\\varepsilon$: es el árbol del paso 4.' },
    { tipo: 'nota', titulo: 'Por qué importa el «no se detiene»', texto: 'La diferencia entre calculable y parcialmente calculable es toda la diferencia entre un procedimiento que siempre responde y uno que, a veces, te deja esperando para siempre sin avisar. Esa espera es el corazón de la próxima conferencia: el problema de la parada.' },
  ],
  tecnicas: [
    { titulo: 'Problemas como funciones o como lenguajes', texto: 'Una pregunta de sí o no sobre números es una función que vale 1 o 0; sobre cadenas, es un lenguaje (las cadenas cuya respuesta es sí). Las dos formas se usan indistintamente.' },
    { titulo: 'Buscar sin cota', texto: 'Un procedimiento que «prueba 0, 1, 2… hasta encontrar» termina si lo que busca existe y no termina si no existe. Es la forma típica de una función parcialmente calculable.' },
  ],
  retos: RETOS['10-1-calcular'],
};
