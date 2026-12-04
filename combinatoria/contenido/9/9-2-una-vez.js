import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';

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
  escena: {
    id: 'una-vez', W: 1100, H: 620,
    entradas: [{ id: 'k', etiqueta: 'conjuntos que contienen a $x$: $k$', min: 1, max: 5, valor: 4 }],
    pasos: [
      { dur: 2800, texto: 'Se sigue a <em>un solo</em> elemento $x$. Aquí está en los tres conjuntos. ¿Cuántas veces lo cuenta la fórmula $|A_1| + |A_2| + |A_3| - |A_1 \\cap A_2| - \\ldots + |A_1 \\cap A_2 \\cap A_3|$?' },
      { dur: 3000, texto: 'En $|A_1| + |A_2| + |A_3|$ aparece en los tres: <span class="o">$+3$</span>, es decir, $+\\binom{3}{1}$.' },
      { dur: 3000, texto: 'En las intersecciones de dos, está en las tres parejas: <span class="r">$-3$</span>, es decir, $-\\binom{3}{2}$.' },
      { dur: 3000, texto: 'En la intersección de los tres: <span class="o">$+1$</span>, es decir, $+\\binom{3}{3}$. En total, $3 - 3 + 1 = 1$. Cuenta <b>una vez</b>.' },
      { dur: 3800, texto: 'Si $x$ está en $k$ conjuntos, cada intersección de $j$ de ellos lo cuenta, con signo $+$ si $j$ es impar y $-$ si es par. Cada ficha es una de esas intersecciones.' },
      { dur: 4600, texto: 'Empareja cada ficha con la que sale de <em>poner o quitar $A_1$</em>: cambia el tamaño en 1 y el signo. Las parejas se anulan. Solo queda $\\{A_1\\}$, sin pareja (la suya sería el vacío): <span class="o">total 1</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const k = e.k, P = [];
      if (paso <= 3) {
        const ap = ev(q(0), 0, 0.5);
        C3.forEach((c, i) => {
          const marca = (paso === 1 ? ev(q(1), i * 0.2, i * 0.2 + 0.3) : 0);
          P.push(circulo(c.x, c.y, RAD, { color: [VIOLETA, CIAN, mezcla(VIOLETA, ROSA, 0.5)][i], ancho: 1.8 + 2 * marca, alfa: ap, brillo: 8 + 10 * marca }));
          P.push(texto(c.x + [-70, 70, 0][i], c.y + [-92, -92, 100][i], `A${SUB[i + 1]}`, { tam: 18, color: [VIOLETA, CIAN, mezcla(VIOLETA, ROSA, 0.5)][i], alfa: ap }));
        });
        P.push(orbe(X.x, X.y, 'x', { color: ORO, alfa: ap, brillo: 22 }));
        // el contador de la derecha
        const filas = [
          { t: R`|A_1|,\ |A_2|,\ |A_3|`, v: '+3', col: ORO, desde: 1 },
          { t: R`|A_1 \cap A_2|,\ |A_1 \cap A_3|,\ |A_2 \cap A_3|`, v: '−3', col: ROSA, desde: 2 },
          { t: R`|A_1 \cap A_2 \cap A_3|`, v: '+1', col: ORO, desde: 3 },
        ];
        filas.forEach((f, i) => {
          if (paso < f.desde) return;
          const a = paso === f.desde ? ev(q(paso), 0.2, 0.7) : 1;
          P.push(tex(640, 160 + i * 80, f.t, { clave: `f${i}`, tam: 20, color: f.col, alfa: Math.max(0.001, a), ancla: 'l' }));
          P.push(texto(1010, 160 + i * 80, f.v, { tam: 28, color: f.col, alfa: a, brillo: 10 }));
          // fichas que vuelan desde x
          if (paso === f.desde) for (let t = 0; t < Math.abs(+f.v.replace('−', '-')); t++) {
            const u = ev(q(paso), 0.1 + t * 0.12, 0.45 + t * 0.12);
            if (u > 0 && u < 1) P.push(luz(mix(X.x, 1010, u), mix(X.y, 160 + i * 80, u) - Math.sin(u * Math.PI) * 60, { r: 6, color: f.col, brillo: 14 }));
          }
        });
        if (paso === 3) P.push(tex(820, 430, R`\binom{3}{1} - \binom{3}{2} + \binom{3}{3} = 3 - 3 + 1 = 1`, { clave: 'tot3', tam: 26, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(3), 0.6, 1)) }));
      } else {
        const todos = []; for (let j = 1; j <= k; j++) todos.push(...subconjuntos(k, j));
        const empareja = paso === 5 ? ev(q(5), 0, 0.45) : 0, anula = paso === 5 ? ev(q(5), 0.5, 0.9) : 0;
        for (let j = 1; j <= k; j++) {
          const [x] = sitio(k, Array.from({ length: j }, (_, i) => i), todos), signo = j % 2 ? 1 : -1, a = ev(q(4), 0, 0.4);
          P.push(texto(x, 120, `${j} conjunto${j > 1 ? 's' : ''}`, { tam: 13, color: CIAN, alfa: a }));
          P.push(tex(x, 520, R`${signo > 0 ? '+' : '-'}\binom{${k}}{${j}} = ${signo > 0 ? '+' : '-'}${combinaciones(k, j)}`, { clave: `c${j}`, tam: 19, color: signo > 0 ? ORO : ROSA, alfa: Math.max(0.001, a) }));
        }
        todos.forEach((s, i) => {
          const [x, y] = sitio(k, s, todos), signo = s.length % 2 ? 1 : -1, solo = s.length === 1 && s[0] === 0;
          const ap = ev(q(4), 0.1 + (i / todos.length) * 0.5, 0.3 + (i / todos.length) * 0.5);
          ficha(P, x, y, k, s, { alfa: ap * (solo ? 1 : 1 - anula * 0.85), signo, brillo: solo && anula > 0.5 ? 14 : 0 });
          // la pareja: poner o quitar el conjunto 0, solo se dibuja desde el que lo tiene
          if (s.includes(0) && s.length > 1) {
            const [x2, y2] = sitio(k, s.filter((t) => t !== 0), todos);
            P.push(linea([x - 30, y], [x2 + 30, y2], { color: GRIS, ancho: 1.2, alfa: empareja * (1 - anula) * 0.9, hasta: empareja }));
          }
        });
        if (paso === 5) P.push(texto(sitio(k, [0], todos)[0], sitio(k, [0], todos)[1] - 30, 'sin pareja', { tam: 13, color: ORO, alfa: anula }));
        const suma = Array.from({ length: k }, (_, j) => `${j % 2 ? '-' : j ? '+' : ''}\\binom{${k}}{${j + 1}}`).join(' ');
        P.push(tex(550, 580, R`${suma} = 1`, { clave: 'tot', tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, paso === 4 ? ev(q(4), 0.7, 1) : 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $k$ en los pasos 5 y 6: siempre sobra exactamente una ficha, la de $\\{A_1\\}$.</li><li>Las líneas del paso 6 unen fichas de columnas vecinas: una con $A_1$ y la misma sin $A_1$. Tienen signos opuestos.</li><li>Con $k = 1$ no hay nada que emparejar: $x$ está en un solo conjunto y se cuenta una vez.</li></ul>',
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
  retos: [
    { id: 'cinco', tipo: 'calcular', enunciado: 'Un elemento está en 5 de los conjuntos. ¿Cuántas veces aparece restado en total en la fórmula (sumando todos los términos con signo menos)?', respuesta: 15, pistas: ['Se resta en las intersecciones de 2 y de 4 conjuntos.'], explicacion: '$\\binom{5}{2} + \\binom{5}{4} = 10 + 5 = 15$. Y sumado: $5 + 10 + 1 = 16$. $16 - 15 = 1$.' },
    { id: 'fuera', tipo: 'calcular', enunciado: '¿Cuántas veces cuenta la fórmula a un elemento que no está en ningún conjunto?', respuesta: 0, pistas: ['¿En qué término aparece?'], explicacion: 'En ninguno: 0 veces.' },
    { id: 'cinco-esc', tipo: 'manipular', enunciado: 'En la escena, pon $k = 5$ y llega al último paso: comprueba que sobra una sola ficha.', cumple: (e) => e.k === 5, pendiente: () => 'Mueve el deslizador hasta $k = 5$.', pistas: ['El deslizador está debajo de la escena.'], explicacion: '$5 - 10 + 10 - 5 + 1 = 1$.' },
    { id: 'por-que-k0', tipo: 'elegir', enunciado: 'En la demostración, ¿por qué se suma y se resta $\\binom{k}{0}$?', opciones: ['Para completar la suma alternada de toda la fila, que vale 0', 'Porque $x$ está en el universo', 'Para que la suma empiece en 1', 'Porque $\\binom{k}{0} = 0$'], correcta: 0, explicacion: 'Con $\\binom{k}{0}$ dentro del corchete, el corchete es $-\\sum_{j=0}^{k}(-1)^j\\binom{k}{j} = 0$.' },
    { id: 'complemento', tipo: 'demostrar', enunciado: 'Demuestra, siguiendo a un elemento, que $|A_1^c \\cap A_2^c| = |U| - |A_1| - |A_2| + |A_1 \\cap A_2|$.', pistas: ['Separa los elementos según estén en 0, 1 o 2 de los conjuntos.'], solucion: [
      { texto: 'Si $x$ no está en ninguno: el lado derecho lo cuenta $1 - 0 - 0 + 0 = 1$, y está en el izquierdo.', porque: 'Solo aparece en $|U|$.' },
      { texto: 'Si está en uno solo: $1 - 1 + 0 = 0$, y no está en el izquierdo.', porque: 'Aparece en $|U|$ y en un $|A_i|$.' },
      { texto: 'Si está en los dos: $1 - 1 - 1 + 1 = 0$.', porque: 'Aparece en todos los términos.' },
      { texto: 'Cada elemento se cuenta igual en los dos lados: son iguales.', porque: 'Sumar sobre todos los elementos del universo.' },
    ] },
  ],
};
