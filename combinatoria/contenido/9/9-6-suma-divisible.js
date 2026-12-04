import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;

/** Listas de ejemplo: la conferencia no da números, así que se generan de forma fija a partir de una semilla. */
export function lista(n, semilla) {
  let x = 7 + semilla * 31 + n * 13;
  const out = [];
  while (out.length < n) { x = (x * 1103515245 + 12345) % 2147483648; const v = 1 + (x % 19); if (!out.includes(v)) out.push(v); }
  return out;
}
/** Busca el bloque: un prefijo con resto 0, o dos prefijos con el mismo resto. */
export function bloque(a) {
  const n = a.length, visto = new Map([[0, 0]]); let s = 0;
  for (let i = 1; i <= n; i++) {
    s += a[i - 1];
    const r = s % n;
    if (visto.has(r)) return { j: visto.get(r), i, resto: r };
    visto.set(r, i);
  }
  return null;
}
const sumas = (a) => { const out = []; let s = 0; for (const v of a) out.push((s += v)); return out; };

export default {
  id: '9-6-suma-divisible',
  titulo: 'Una suma divisible por n',
  origen: 'Ejemplo 1 del principio del palomar en la Conferencia 9: en todo conjunto de n enteros hay un subconjunto cuya suma es divisible por n.',
  pregunta: 'Elige 5 enteros cualesquiera, por ejemplo 12, 7, 3, 18, 9. ¿Seguro que algunos de ellos suman un múltiplo de 5? ¿Por qué siempre pasa, elijas los que elijas?',
  puente: 'Aquí las palomas eran sumas y las casillas restos. En el próximo ejemplo las palomas son personas y las casillas, números de conocidos.',
  escena: {
    id: 'suma-divisible', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: '$n$', min: 3, max: 7, valor: 5 },
      { id: 's', etiqueta: 'otra lista', min: 0, max: 5, valor: 0 },
    ],
    pasos: [
      { dur: 2400, texto: 'Hay $n$ enteros $a_1, a_2, \\ldots, a_n$. Hay que encontrar algunos cuya suma sea múltiplo de $n$.' },
      { dur: 4200, texto: 'En vez de probar todos los subconjuntos, se miran solo los $n$ que crecen de uno en uno: $A_1 = \\{a_1\\}$, $A_2 = \\{a_1, a_2\\}$, …, $A_n$. Sus sumas son las <span class="v">palomas</span>.' },
      { dur: 4400, texto: 'Cada suma va a la casilla de su <span class="c">resto al dividir entre $n$</span>. Si alguna cae en el 0, ya está. Si no, hay $n$ sumas para $n - 1$ casillas: dos caen juntas.' },
      { dur: 4200, texto: 'Si $S(A_i)$ y $S(A_j)$ dejan el mismo resto, su diferencia es múltiplo de $n$. Y esa diferencia es la suma del <span class="o">bloque</span> $a_{j+1} + \\cdots + a_i$.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, a = lista(n, e.s), S = sumas(a), b = bloque(a), P = [], d = Math.min(120, 900 / n);
      const xN = (i) => 550 + (i - (n - 1) / 2) * d;
      a.forEach((v, i) => P.push(orbe(xN(i), 90, String(v), { r: 22, color: b && paso === 3 && i >= b.j && i < b.i ? ORO : VIOLETA, alfa: ev(q(0), i / n * 0.5, i / n * 0.5 + 0.4), brillo: b && paso === 3 && i >= b.j && i < b.i ? 26 : 14 })));
      a.forEach((_, i) => P.push(texto(xN(i), 128, `a${'₁₂₃₄₅₆₇'[i]}`, { tam: 13, color: GRIS, alfa: ev(q(0), 0.3, 0.7) })));
      // los prefijos: corchetes anidados
      if (paso >= 1) S.forEach((s, i) => {
        const y = 160 + i * 26, a1 = ev(q(1), (i / n) * 0.7, (i / n) * 0.7 + 0.3);
        P.push(linea([xN(0) - 24, y], [xN(i) + 24, y], { color: VIOLETA, ancho: 2, alfa: a1 * 0.7, hasta: a1 }));
        P.push(texto(xN(i) + 34, y, `S(A${'₁₂₃₄₅₆₇'[i]}) = ${s}`, { tam: 14, color: VIOLETA, alfa: a1, ancla: 'l' }));
      });
      // las casillas de los restos
      if (paso >= 2) {
        const yC = 470, w = Math.min(120, 900 / n), xC = (r) => 550 + (r - (n - 1) / 2) * (w + 10), a2 = ev(q(2), 0, 0.3);
        for (let r = 0; r < n; r++) {
          P.push(caja(xC(r) - w / 2, yC - 50, w, 100, { color: r === 0 ? ORO : CIAN, radio: 12, alfa: a2 * (r === 0 ? 0.8 : 1), alfaRelleno: 0.04 }));
          P.push(texto(xC(r), yC + 66, `resto ${r}`, { tam: 13, color: r === 0 ? ORO : CIAN, alfa: a2 }));
        }
        const cuenta = Array(n).fill(0);
        S.forEach((s, i) => {
          const r = s % n, k = cuenta[r]++, u = ev(q(2), 0.25 + (i / n) * 0.6, 0.4 + (i / n) * 0.6);
          const [x0, y0] = [xN(i) + 60, 160 + i * 26], [x1, y1] = [xC(r) - 22 + (k % 2) * 44, yC - 22 + Math.floor(k / 2) * 40];
          const choca = b && (i + 1 === b.i || (i + 1 === b.j && b.j > 0)) && paso >= 2 && q(2) > 0.85;
          P.push(orbe(mix(x0, x1, u), mix(y0, y1, u), String(s), { r: 17, tamLetra: s > 99 ? 12 : 14, color: choca || (b && paso === 3 && (i + 1 === b.i || i + 1 === b.j)) ? ORO : VIOLETA, alfa: u > 0 ? 1 : 0, brillo: 12 }));
        });
      }
      if (paso === 3 && b) {
        const a3 = Math.max(0.001, ev(q(3), 0.2, 0.7)), suma = S[b.i - 1] - (b.j ? S[b.j - 1] : 0);
        const terminos = a.slice(b.j, b.i).join(' + ');
        P.push(tex(550, 595, b.j === 0 ? R`S(A_{${b.i}}) = ${S[b.i - 1]} \equiv 0 \pmod{${n}}` : R`S(A_{${b.i}}) - S(A_{${b.j}}) = ${S[b.i - 1]} - ${S[b.j - 1]} = ${terminos} = ${suma} = ${n} \cdot ${suma / n}`, { clave: `res${b.j === 0}`, tam: 22, color: ORO, brillo: 8, alfa: a3 }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia de lista con «otra lista»: a veces un prefijo ya cae en el resto 0, y a veces dos prefijos chocan.</li><li>Cambia $n$: siempre hay $n$ sumas y $n$ restos posibles. Si el 0 está vacío, quedan $n - 1$ casillas para $n$ palomas.</li><li>El bloque de oro del paso 4 son números consecutivos de la lista.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Hay demasiados subconjuntos para probarlos todos, así que se eligen solo $n$ de ellos, los «prefijos». Si ninguno suma un múltiplo de $n$, sus $n$ sumas solo pueden dejar $n - 1$ restos distintos, y dos coinciden. Restando, sale un bloque cuya suma es múltiplo de $n$.' },
    { tipo: 'ejemplo', texto: 'Con $n = 5$ y la lista 12, 7, 3, 18, 9:', tabla: [['Sumas de los prefijos', '12, 19, 22, 40, 49'], ['Restos al dividir entre 5', '2, 4, 2, 0, 4'], ['El prefijo $A_4$ deja resto 0', '12 + 7 + 3 + 18 = 40']], cierre: 'Aquí ya hay un prefijo divisible. Y además 12 y 22 dejan el mismo resto: $22 - 12 = 7 + 3 = 10$, también múltiplo de 5.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 1', tex: 'En todo conjunto de $n$ números enteros es posible encontrar un subconjunto tal que la suma de los elementos del subconjunto es divisible por $n$.' },
    { tipo: 'demo', fuente: 'Conferencia 9', titulo: 'Una suma divisible por $n$', plan: 'Palomas: las sumas de los $n$ prefijos. Casillas: los restos módulo $n$.', pasos: [
      { texto: 'Tomando los subconjuntos $A_1, A_2, \\ldots, A_n$ tal que $A_1 \\subset A_2 \\subset \\cdots \\subset A_n$: $A_1 = \\{a_1\\}$, $A_2 = \\{a_1, a_2\\}$, $A_3 = \\{a_1, a_2, a_3\\}$, …, $A_n = \\{a_1, a_2, \\ldots, a_n\\}$.', porque: 'Son solo $n$ subconjuntos, pero bastan.' },
      { texto: 'Si hay algún $A_i$ tal que la suma de sus elementos $S(A_i)$ cumple que $S(A_i) \\equiv 0 \\pmod{n}$, entonces ya queda demostrado.', porque: 'Ese $A_i$ es el subconjunto buscado.' },
      { texto: 'Si esto no ocurre, entonces para estos conjuntos en sus sumas hay $n - 1$ posibles restos; entonces, por el principio del palomar, hay dos que dejan el mismo resto, o sea, existen $i, j$, $i \\ne j$, tal que $S(A_i) \\equiv S(A_j) \\pmod{n}$.', porque: 'Los restos posibles son $1, \\ldots, n - 1$ (el 0 está descartado): $n$ palomas en $n - 1$ casillas.' },
      { texto: 'Luego $S(A_i) - S(A_j) \\equiv 0 \\pmod{n}$.', porque: 'Mismo resto ⟺ la diferencia es múltiplo de $n$.' },
      { texto: 'Entonces se toma el conjunto <span class="corregido" title="En el PDF: «A_i − A_j = A_{i−j}». La diferencia de conjuntos es {a_{j+1}, …, a_i}, que no es A_{i−j} (ese empieza en a_1).">$A_i \\setminus A_j = \\{a_{j+1}, \\ldots, a_i\\}$</span>, asumiendo, sin pérdida de generalidad, que $|A_i| > |A_j|$; luego $S(A_i \\setminus A_j) \\equiv 0 \\pmod{n}$.', porque: 'Como $A_j \\subset A_i$, la suma de la diferencia es la diferencia de las sumas. Y no es vacío porque $i > j$.' },
    ] },
    { tipo: 'nota', titulo: 'Más fuerte de lo que pide', texto: 'La demostración da algo mejor: el subconjunto puede elegirse formado por elementos <em>consecutivos</em> de la lista, $a_{j+1}, \\ldots, a_i$. Y el resultado no se puede mejorar: con $n - 1$ números iguales a 1 no hay ninguna suma divisible por $n$.' },
  ],
  tecnicas: [
    { titulo: 'Prefijos', texto: 'Cuando se buscan bloques consecutivos con una propiedad aditiva, mira las sumas de los prefijos: un bloque es la diferencia de dos prefijos.' },
    { titulo: 'Restos como casillas', texto: 'Para probar que una diferencia es múltiplo de $n$, busca dos números con el mismo resto: hay solo $n$ restos posibles.' },
  ],
  retos: [
    { id: 'prefijos', tipo: 'calcular', enunciado: 'Con la lista 3, 5, 4, 6, 1 y $n = 5$, calcula las sumas de los prefijos y sus restos. Los dos primeros prefijos con el mismo resto dan un bloque: ¿cuánto suma ese bloque?', respuesta: 5, pistas: ['Prefijos: 3, 8, 12, 18, 19. Restos: 3, 3, 2, 3, 4.'], explicacion: '$S(A_1) = 3$ y $S(A_2) = 8$ dejan resto 3. El bloque es $\\{a_2\\} = \\{5\\}$, que suma 5.' },
    { id: 'restos', tipo: 'calcular', enunciado: 'Si ningún prefijo de una lista de 7 números es múltiplo de 7, ¿cuántos restos distintos pueden tener como mucho los 7 prefijos?', respuesta: 6, pistas: ['El resto 0 está descartado.'], explicacion: 'Solo $1, \\ldots, 6$: 6 casillas para 7 palomas.' },
    { id: 'choque', tipo: 'manipular', enunciado: 'En la escena, busca una lista en la que <em>ningún</em> prefijo sea múltiplo de $n$ (el bloque tiene que salir de restar dos prefijos).', cumple: (e) => { const b = bloque(lista(e.n, e.s)); return b && b.j > 0; }, pendiente: () => 'En esta lista un prefijo ya es múltiplo de $n$. Prueba otra.', pistas: ['Mueve «otra lista» y $n$.'], explicacion: 'Ahí el palomar actúa de verdad: dos prefijos chocan.' },
    { id: 'por-que-n-1', tipo: 'elegir', enunciado: '¿Por qué se usan $n - 1$ casillas y no $n$?', opciones: ['Porque si algún prefijo cayera en el resto 0 ya habríamos terminado', 'Porque hay $n - 1$ números', 'Porque el último prefijo no cuenta', 'Por la simetría'], correcta: 0, explicacion: 'El caso «resto 0» se resuelve aparte; en el otro caso solo quedan los restos $1, \\ldots, n - 1$.' },
    { id: 'mejor', tipo: 'demostrar', enunciado: 'Demuestra que con $n - 1$ números no siempre se puede: da un ejemplo.', pistas: ['Prueba con todos iguales.'], solucion: [
      { texto: 'Toma $n - 1$ números iguales a 1.', porque: 'Un contraejemplo concreto.' },
      { texto: 'Cualquier subconjunto no vacío suma entre 1 y $n - 1$.', porque: 'Hay como mucho $n - 1$ unos.' },
      { texto: 'Ninguno de esos números es múltiplo de $n$.', porque: 'Están entre 1 y $n - 1$.' },
    ] },
  ],
};
