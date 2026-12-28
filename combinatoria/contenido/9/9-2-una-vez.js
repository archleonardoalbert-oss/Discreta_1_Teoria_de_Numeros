import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './9-2-una-vez.pelicula.js';

const R = String.raw;
const SUB = '₀₁₂₃₄₅₆';
const C3 = [{ x: 300, y: 240 }, { x: 420, y: 240 }, { x: 360, y: 345 }], RAD = 120, X = { x: 360, y: 276 };

/** Posición de la ficha del subconjunto s (de los k conjuntos) en la columna de su tamaño. */
function sitio(k, s, todos) {
  const j = s.length, fila = todos.filter((t) => t.length === j).findIndex((t) => t.join() === s.join()), alto = combinaciones(k, j);
  const colW = Math.min(190, 960 / k), dy = Math.min(40, 330 / Math.max(...Array.from({ length: k }, (_, i) => combinaciones(k, i + 1))));
  return [550 + (j - 1 - (k - 1) / 2) * colW, 150 + (fila - (alto - 1) / 2) * dy + 160];
}
function ficha(P, x, y, k, s, { alfa = 1, signo = 1, brillo = 0 } = {}) {
  const d = 13, x0 = x - ((k - 1) * d) / 2, col = signo > 0 ? ORO : ROSA;
  P.push(caja(x0 - 22, y - 11, (k - 1) * d + 30, 22, { color: col, radio: 8, alfa: alfa * 0.7, brillo, alfaRelleno: 0.04, ancho: 1.1 }));
  P.push(texto(x0 - 14, y, signo > 0 ? '+' : '−', { tam: 14, color: col, alfa }));
  for (let i = 0; i < k; i++) P.push(luz(x0 + 4 + i * d, y, { r: s.includes(i) ? 3.8 : 1.8, color: s.includes(i) ? col : GRIS, alfa: alfa * (s.includes(i) ? 1 : 0.5) }));
}

export default {
  id: '9-2-una-vez',
  titulo: 'Cada uno cuenta una vez',
  origen: 'La demostración de la Conferencia 9 del principio de inclusión-exclusión: seguir a un elemento y contar cuántas veces aparece en la fórmula.',
  pregunta: 'Si un estudiante toma 3 asignaturas, en la fórmula aparece sumado 3 veces, restado 3 veces y sumado 1 vez. ¿Por qué el resultado es exactamente 1, y no 0 ni 2? ¿Y si toma 5?',
  puente: 'La fórmula cuenta la unión: los que cumplen <em>al menos una</em> propiedad. La próxima parada cuenta los que cumplen <em>exactamente</em> $R$.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Para probar que la fórmula cuenta bien, no hace falta mirar los conjuntos enteros: basta seguir a un elemento cualquiera y ver cuántas veces lo suma y cuántas lo resta. Si da 1 para los de la unión y 0 para los de fuera, la fórmula es correcta.' },
    { tipo: 'ejemplo', texto: 'Un elemento que está en 4 de los conjuntos:', tabla: [['En los $|A_i|$', '+4'], ['En las parejas', '−6'], ['En los tríos', '+4'], ['En el cuarteto', '−1'], ['Total', '4 − 6 + 4 − 1 = 1']], cierre: 'Las intersecciones de 5 o más conjuntos no lo contienen: solo está en 4.' },
    { tipo: 'simbolos', intro: 'La cuenta de la demostración.', piezas: [
      { tex: R`\binom{k}{j}`, dice: 'En cuántas intersecciones de $j$ conjuntos está $x$: hay que elegir $j$ de sus $k$ conjuntos.' },
      { tex: R`(-1)^{j+1}`, dice: 'El signo de esas intersecciones en la fórmula.' },
      { tex: R`\binom{k}{0} = 1`, dice: 'El truco: se suma y se resta este 1 para completar la suma alternada.' },
    ], todo: R`\sum_{j=1}^{k} (-1)^{j+1}\binom{k}{j} = \binom{k}{0} - \sum_{j=0}^{k} (-1)^{j}\binom{k}{j} = 1 - 0 = 1`, lee: '«La suma alternada completa vale 0, así que la de la fórmula vale 1».' },
    { tipo: 'demo', fuente: 'Conferencia 9', titulo: 'Inclusión-exclusión', plan: 'Sea un elemento $x$ del universo. Se comprueba que la fórmula lo cuenta 0 veces si no está en ningún conjunto y 1 vez si está en alguno.', pasos: [
      { texto: 'Si $x$ no cumple ninguna propiedad entre $A_1, A_2, \\ldots, A_n$ entonces no se cuenta nunca en la suma.', porque: 'No está en ningún $A_i$, así que tampoco en ninguna intersección.' },
      { texto: 'Ahora, verifiquemos que si aparece entonces solamente se cuenta una vez. Si $x$ cumple exactamente una propiedad, o sea, $\\exists\\, i$ tal que $x \\in A_i$ pero $\\forall j \\ne i$, $x \\notin A_j$, $x$ se cuenta solo una vez.', porque: 'Solo aparece en el término $|A_i|$; las intersecciones de dos o más conjuntos ya no lo contienen.' },
      { texto: 'Si $x$ cumple $k$ propiedades al mismo tiempo entonces: se cuenta $k$ veces en $\\sum_{1 \\le i \\le n} |A_i|$; se cuenta $\\binom{k}{2}$ veces en $\\sum_{1 \\le i < j \\le n} |A_i \\cap A_j|$; …; se cuenta $\\binom{k}{k}$ veces en la intersección de $k$ propiedades.', porque: 'Está en una intersección de $j$ conjuntos exactamente cuando los $j$ son de los suyos: $\\binom{k}{j}$ formas de elegirlos.' },
      { texto: 'No tiene sentido verificar cuántas veces se cuenta $x$ en la intersección de más de $k$ propiedades porque solo aparece en $k$ conjuntos.', porque: 'Esas intersecciones incluyen algún conjunto que no lo contiene.' },
      { texto: 'Entonces $x$ se cuenta $k - \\binom{k}{2} + \\binom{k}{3} - \\cdots + (-1)^{k+1}\\binom{k}{k}$ $= \\binom{k}{0} + \\bigl[-\\binom{k}{0} + \\binom{k}{1} - \\binom{k}{2} + \\binom{k}{3} - \\cdots + (-1)^{k+1}\\binom{k}{k}\\bigr]$ $= \\binom{k}{0} = 1$.', porque: 'Se suma y se resta $\\binom{k}{0}$. Lo de dentro del corchete es $-\\sum_{j}(-1)^j\\binom{k}{j}$, que vale 0 para $k \\ge 1$: binomio de Newton con $a = 1$, $b = -1$, o el emparejamiento de la escena.' },
    ] },
    { tipo: 'nota', titulo: 'El emparejamiento, con palabras', texto: 'Las intersecciones que contienen a $x$ son los subconjuntos no vacíos de sus $k$ conjuntos. Poner o quitar $A_1$ cambia el tamaño en 1, y por tanto el signo. Así los subconjuntos se emparejan con signos opuestos y se anulan, salvo $\\{A_1\\}$, cuya pareja sería el vacío, que no está en la fórmula. Resultado: $+1$.<span class="anadido">La conferencia usa la identidad $\\sum_j (-1)^j \\binom{k}{j} = 0$ sin demostrarla; este emparejamiento es su prueba combinatoria (Clase práctica 8, ejercicio 4a).</span>' },
  ],
  tecnicas: [
    { titulo: 'Sigue a un elemento', texto: 'Para comprobar una fórmula que suma y resta conjuntos, mira cuántas veces cuenta a un elemento cualquiera según en cuántos conjuntos está. Si siempre da lo que debe, la fórmula es correcta.' },
    { titulo: 'Signos alternados = emparejar', texto: 'Una suma alternada de coeficientes binomiales casi siempre se anula por un emparejamiento que cambia el tamaño en 1. Lo que queda sin pareja es el resultado.' },
  ],
  retos: RETOS['9-2-una-vez'],
};
