import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { reloj } from '../../motor/reloj.js';
import { llavesChinas, mcd, mod, restoChino } from '../../nucleo/aritmetica.js';
import RETOS from './retos.js';
import pelicula from './5-4-chino.pelicula.js';

const R = String.raw;
const EJ = { restos: [2, 3, 2], modulos: [3, 5, 7] };

/** Geometría de la rejilla m × n: filas = resto módulo m, columnas = resto módulo n. */
function rejilla(m, n) {
  const s = Math.min(64, 520 / n, 430 / m), x0 = 760 - (n * s) / 2, y0 = 330 - (m * s) / 2;
  return { s, x0, y0, centro: (i, j) => [x0 + (j + 0.5) * s, y0 + (i + 0.5) * s] };
}
function dibujarRejilla(P, m, n, T, { alfa = 1, elegida = null, mostrarVacias = false } = {}) {
  const G = rejilla(m, n), hasta = Math.floor(T), cuenta = {}, numero = {};
  for (let t = 0; t <= Math.min(hasta, m * n - 1); t++) { const k = `${t % m},${t % n}`; cuenta[k] = (cuenta[k] ?? 0) + 1; if (numero[k] == null) numero[k] = t; }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const k = `${i},${j}`, [x, y] = G.centro(i, j), c = cuenta[k] ?? 0, es = elegida && elegida[0] === i && elegida[1] === j;
    const col = es ? ORO : c > 1 ? ROJO : c === 1 ? mezcla(VIOLETA, ORO, 0.35) : mostrarVacias ? ROJO : GRIS;
    P.push(caja(x - G.s / 2 + 3, y - G.s / 2 + 3, G.s - 6, G.s - 6, { color: col, radio: 8, alfa: alfa * (c || es ? 1 : mostrarVacias ? 0.8 : 0.35), alfaRelleno: es ? 0.25 : c ? 0.1 : 0.02, brillo: es ? 18 : c ? 6 : 0 }));
    if (c) P.push(texto(x, y, String(numero[k]), { tam: Math.min(20, G.s * 0.36), color: es ? BLANCO : c > 1 ? ROJO : BLANCO, alfa, brillo: es ? 8 : 0 }));
  }
  for (let i = 0; i < m; i++) P.push(texto(G.x0 - 18, G.centro(i, 0)[1], String(i), { tam: 14, color: CIAN, alfa }));
  for (let j = 0; j < n; j++) P.push(texto(G.centro(0, j)[0], G.y0 - 16, String(j), { tam: 14, color: CIAN, alfa }));
  P.push(texto(G.x0 - 44, G.y0 + (m * G.s) / 2, `mod ${m}`, { tam: 13, color: CIAN, alfa, ancla: 'r' }));
  P.push(texto(G.x0 + (n * G.s) / 2, G.y0 - 40, `mod ${n}`, { tam: 13, color: CIAN, alfa }));
  // el recorrido: un trazo de cada número al siguiente, cuando son vecinos en diagonal
  for (let t = 1; t <= Math.min(hasta, m * n - 1); t++) {
    const a = G.centro((t - 1) % m, (t - 1) % n), b = G.centro(t % m, t % n);
    if (Math.abs(a[0] - b[0]) < G.s * 1.5 && Math.abs(a[1] - b[1]) < G.s * 1.5) P.push(linea(a, b, { color: ORO, ancho: 1.4, alfa: alfa * 0.45 }));
  }
  if (hasta >= 0 && T < m * n / mcd(m, n) - 1) { const [x, y] = G.centro(hasta % m, hasta % n); P.push(luz(x, y, { r: 7, color: ORO, alfa, brillo: 20 })); }
  return G;
}
/** Los dos relojes que giran a la vez, con el contador. */
function relojes(P, m, n, T, alfa = 1) {
  reloj(P, 150, 190, 92, m, { aguja: T % m, nombre: `reloj de ${m}`, alfa, marcar: { [Math.floor(T) % m]: ORO } });
  reloj(P, 150, 440, 92, n, { aguja: T % n, nombre: `reloj de ${n}`, alfa, marcar: { [Math.floor(T) % n]: ORO } });
  P.push(texto(330, 315, 'x =', { tam: 18, color: GRIS, alfa, ancla: 'r' }));
  P.push(texto(340, 315, String(Math.floor(T)), { tam: 34, color: ORO, alfa, brillo: 10, ancla: 'l' }));
}

export default {
  id: '5-4-chino',
  titulo: 'Teorema Chino del Resto',
  origen: 'El Teorema Chino del Resto de la Conferencia 5, con su demostración por construcción y su ejemplo: un número que deja restos 2, 3 y 2 al dividir entre 3, 5 y 7.',
  pregunta: '¿Qué número deja resto 2 al dividir entre 3, resto 3 al dividir entre 5 y resto 2 al dividir entre 7? ¿Hay alguno? ¿Hay solo uno?',
  puente: 'El teorema chino junta varios relojes en uno grande. Con él, la función φ de Euler resulta multiplicativa: la próxima parada lo aprovecha.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un número da a la vez una hora en el reloj de $m$ y otra en el de $n$. Si $m$ y $n$ son primos entre sí, los $mn$ números de $0$ a $mn - 1$ dan las $mn$ parejas de horas posibles, cada una una vez. Así que cualquier pareja de restos tiene exactamente un número que la produce (salvo múltiplos de $mn$).' },
    { tipo: 'ejemplo', texto: 'El ejemplo de la conferencia: restos 2, 3, 2 al dividir entre 3, 5, 7.', tabla: [['Llave del 3', '35 · 2 = 70 (≡ 1 mod 3, ≡ 0 mod 5 y 7)'], ['Llave del 5', '21 · 1 = 21'], ['Llave del 7', '15 · 1 = 15'], ['Combinación', '2·70 + 3·21 + 2·15 = 233'], ['Reducido', '233 ≡ 23 (mod 105)']], cierre: 'Y efectivamente 23 = 7·3 + 2 = 5·4 + 3 = 3·7 + 2.' },
    { tipo: 'simbolos', intro: 'La construcción, pieza a pieza.', piezas: [
      { tex: R`p = n_1 n_2 \cdots n_k`, dice: 'El tamaño del reloj grande.' },
      { tex: R`p_j = p / n_j`, dice: 'El producto de todos los módulos menos $n_j$: es múltiplo de todos los demás.' },
      { tex: R`p_j s_j \equiv 1 \pmod{n_j}`, dice: 'La llave $j$: con $s_j$ se ajusta para que valga 1 en su reloj; en los demás vale 0, porque $p_j$ es múltiplo de ellos.' },
    ], todo: R`A = \sum_{i=1}^{k} a_i\, p_i s_i`, lee: '«Cada llave, tantas veces como el resto que queremos en su reloj».' },
    { tipo: 'formal', fuente: 'Conferencia 5', titulo: 'Teorema (Teorema Chino del Resto)', tex: 'Sean $n_1, n_2, \\ldots, n_k$ enteros positivos primos relativos 2 a 2; entonces el sistema de ecuaciones de congruencia lineal $x \\equiv a_1 \\pmod{n_1}$, $x \\equiv a_2 \\pmod{n_2}$, …, $x \\equiv a_k \\pmod{n_k}$ tiene una única solución módulo $(n_1 \\cdot n_2 \\cdots n_k)$.' },
    { tipo: 'demo', fuente: 'Conferencia 5', titulo: 'Existencia: las llaves', pasos: [
      { texto: 'Se tiene $p = n_1 \\cdot n_2 \\cdots n_k$ y $p_j = \\frac{p}{n_j}$ con $1 \\le j \\le k$. Como los $n_j$ son primos relativos 2 a 2, entonces $(n_j, p_j) = 1$.', porque: '$p_j$ es el producto de los otros módulos, y ninguno comparte factores con $n_j$.' },
      { texto: 'Por tanto existen $r_j$ y $s_j$ tales que $r_j n_j + s_j p_j = 1$, luego $s_j p_j = -r_j n_j + 1$, y con ello $p_j x \\equiv 1 \\pmod{n_j}$ tiene solución única; si llamamos $s_j$ a esa solución se tiene que $p_j s_j \\equiv 1 \\pmod{n_j}$.', porque: 'Bézout (Libro II): el inverso de $p_j$ módulo $n_j$.' },
      { texto: 'Pero también se sabe que para $i \\ne j$ se tiene que $p_j s_j \\equiv 0 \\pmod{n_i}$.', porque: '$n_i$ es uno de los factores de $p_j$. Es el paso 5 de la escena: cada llave solo mueve su reloj.' },
      { texto: 'Entonces, si se conforma $A = \\sum_{i=1}^{k} a_i p_i s_i$, se tiene que $A \\equiv a_i \\pmod{n_i}$.', porque: 'Módulo $n_i$, todos los sumandos se anulan menos el $i$-ésimo, que vale $a_i \\cdot 1$.' },
    ] },
    { tipo: 'demo', fuente: 'Conferencia 5', titulo: 'Unicidad', pasos: [
      { texto: 'Ahora hay que probar la unicidad de la solución, o sea, que todas las soluciones son congruentes entre ellas. Asumamos que hay dos soluciones $x$ e $y$ diferentes; entonces se debe cumplir que $x \\equiv a_i \\pmod{n_i}$ e $y \\equiv a_i \\pmod{n_i}$.', porque: 'Las dos resuelven el sistema.' },
      { texto: 'Esto implica que $x - y \\equiv 0 \\pmod{n_i}$ para cada $i$.', porque: 'Restando.' },
      { texto: 'Ahora, como todos los $n_i$ son primos relativos, entonces $n_1 n_2 \\cdots n_k \\mid x - y$; luego $x \\equiv y \\pmod{n_1 n_2 \\cdots n_k}$.', porque: 'Si números primos relativos dos a dos dividen a algo, su producto también. Es la rejilla: dos números distintos menores que $mn$ nunca caen en la misma casilla.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 5', titulo: 'Ejemplo', tex: 'Encuentra un número que deja resto 2, 3, 2 cuando se divide por 3, 5 y 7 respectivamente. Se tiene el sistema $x \\equiv 2 \\pmod 3$, $x \\equiv 3 \\pmod 5$, $x \\equiv 2 \\pmod 7$. Entonces se tiene $p = 3 \\cdot 5 \\cdot 7 = 105$. Luego $p_1 = \\frac{105}{3} = 35$, $p_2 = \\frac{105}{5} = 21$ y $p_3 = \\frac{105}{7} = 15$. A partir de esto se tienen las ecuaciones de congruencia lineal $35x_1 \\equiv 1 \\pmod 3$, donde $x_1 = 2$ es solución; $21x_2 \\equiv 1 \\pmod 5$, donde $x_2 = 1$ es solución; $15x_3 \\equiv 1 \\pmod 7$, donde $x_3 = 1$ es solución. Luego $A = a_1p_1x_1 + a_2p_2x_2 + a_3p_3x_3 = 2 \\cdot 35 \\cdot 2 + 3 \\cdot 21 \\cdot 1 + 2 \\cdot 15 \\cdot 1 = 233$. Entonces $A = 233 \\equiv 23 \\pmod{105}$.' },
    { tipo: 'nota', titulo: 'La rejilla es la demostración', texto: 'Contar basta: hay $mn$ números entre 0 y $mn - 1$ y $mn$ casillas. Si dos números cayeran en la misma casilla, su diferencia sería múltiplo de $m$ y de $n$, y por ser coprimos, de $mn$: imposible siendo los dos menores que $mn$. Así que no hay repeticiones, y $mn$ números sin repetir llenan las $mn$ casillas.<span class="anadido">Este argumento de conteo no está en la conferencia; es el de los pasos 2 y 3 de la escena.</span>' },
  ],
  tecnicas: [
    { titulo: 'Llaves (bases que se anulan)', texto: 'Para resolver varias condiciones a la vez, construye una pieza por condición que cumpla la suya y no estorbe a las demás. Luego combínalas. Es la misma idea que la interpolación de Lagrange.' },
    { titulo: 'Contar en vez de construir', texto: 'Si una función entre dos conjuntos del mismo tamaño no repite valores, llega a todos. Para probar que una solución existe, a veces basta ver que no puede haber dos.' },
  ],
  retos: RETOS['5-4-chino'],
};
