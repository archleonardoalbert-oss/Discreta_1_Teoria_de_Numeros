// Clase práctica 9: una animación por ejercicio, con un paso de animación por cada paso de la solución.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../motor/colores.js';
import { arco, caja, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cascada, casilla, filaX, formula, nf, rotulo } from '../../motor/kit.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcdefgh';
const impar = (x) => { while (x % 2 === 0) x /= 2; return x; };

// ---------------------------------------------------------------- 1. Stirling con inclusión-exclusión
const CAJ = [ORO, CIAN, VIOLETA];
const stirling = {
  id: 'stirling', W: 1100, H: 520,
  pasos: [
    { dur: 5000, texto: 'Cinco objetos y tres cajas <em>con nombre</em>: cada objeto elige caja, $3^5 = 243$ repartos. Propiedad $P_i$: «la caja $i$ queda <span class="r">vacía</span>». Si se vacían $k$ cajas concretas, los objetos eligen entre las otras: $(3 - k)^5$.' },
    { dur: 4200, texto: 'Sin ninguna caja vacía: inclusión-exclusión, $S_0 - S_1 + S_2 - S_3 = 243 - 96 + 3 - 0 = 150$.' },
    { dur: 4600, texto: 'Con cajas <em>idénticas</em>, cada partición salía una vez por cada forma de ponerles nombre a sus 3 cajas (todas distintas, porque ninguna está vacía): $3! = 6$. <span class="o">$S(5, 3) = \\frac{150}{6} = 25$</span>.' },
    { dur: 4200, texto: '(b) Con menos objetos que cajas, por ejemplo 2 objetos y 3 cajas, <span class="r">siempre queda una vacía</span>: no hay ningún reparto sin vacías, y la suma vale $9 - 12 + 3 - 0 = 0$.' },
    { dur: 4200, texto: '(c) Con tantos objetos como cajas, sin vacías significa <span class="o">uno en cada caja</span>: una biyección. Con 3: $27 - 24 + 3 - 0 = 6 = 3!$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const cajas = (m, y, a, vacias = []) => filaX(m, 300, 150).map((x, i) => {
      const v = vacias.includes(i);
      P.push(caja(x - 60, y - 50, 120, 100, { color: v ? ROSA : CAJ[i], radio: 14, alfa: a, alfaRelleno: v ? 0.08 : 0.04 }));
      P.push(texto(x, y + 68, `caja ${i + 1}`, { tam: 13, color: v ? ROSA : CAJ[i], alfa: a }));
      if (v) P.push(linea([x - 40, y - 30], [x + 40, y + 30], { color: ROSA, ancho: 2.5, alfa: a * 0.8 }));
      return x;
    });
    const poner = (asig, xs, y, a) => {
      const cuenta = xs.map(() => 0);
      asig.forEach((c, o) => { const j = cuenta[c]++; P.push(orbe(xs[c] - 36 + (j % 3) * 36, y - 18 + Math.floor(j / 3) * 34, L[o], { r: 14, color: CAJ[c], alfa: a, brillo: 10, tamLetra: 13 })); });
    };
    if (paso === 0) {
      const ejemplos = [[0, 1, 2, 0, 1], [0, 0, 2, 2, 1], [1, 1, 1, 0, 0], [2, 0, 2, 0, 2]];
      const i = Math.min(3, Math.floor(ev(q(0), 0, 0.6) * 4));
      const vac = i === 2 ? [2] : i === 3 ? [1] : [];
      const xs = cajas(3, 180, 1, q(0) > 0.6 ? vac : []);
      poner(ejemplos[i], xs, 180, 1);
      const filas = [[0, 243], [1, 96], [2, 3], [3, 0]];
      filas.forEach(([k, v], r) => P.push(formula(840, 110 + r * 60, R`S_${k} = \binom{3}{${k}}(3-${k})^5 = ${v}`, `s${k}`, ev(q(0), 0.55 + r * 0.1, 0.7 + r * 0.1), { tam: 21, color: k % 2 ? ROSA : ORO })));
      return P;
    }
    if (paso === 1) {
      // barras: 243, −96, +3, −0
      const esc = 2.4, x0 = 160, vals = [[243, ORO, '+243'], [-96, ROSA, '−96'], [3, ORO, '+3'], [0, ROSA, '−0']];
      let acc = 0;
      vals.forEach(([v, col, t], i) => {
        const a = cascada(q(1), i, 4, 0, 0.7), y = 120 + i * 56, desde = acc, hasta = acc + v;
        P.push(caja(x0 + Math.min(desde, hasta) * esc, y - 18, Math.max(2, Math.abs(v) * esc * a), 36, { color: col, radio: 6, alfa: 0.9, alfaRelleno: 0.35, brillo: 6 }));
        P.push(texto(x0 + Math.max(desde, hasta) * esc + 14, y, t, { tam: 17, color: col, ancla: 'l', alfa: a }));
        acc = hasta;
      });
      P.push(linea([x0 + 150 * esc, 90], [x0 + 150 * esc, 360], { color: ORO, ancho: 2, discontinua: [6, 5], alfa: ev(q(1), 0.7, 1) }));
      P.push(formula(550, 430, R`\sum_{k=0}^{3}(-1)^k\binom{3}{k}(3-k)^5 = 150`, 'sum', ev(q(1), 0.7, 1), { tam: 26 }));
      return P;
    }
    if (paso === 2) {
      // una partición {a, d} {b, e} {c} con sus 6 formas de nombrar las cajas
      const grupos = [[0, 3], [1, 4], [2]], perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      perms.forEach((pm, i) => {
        const x = 200 + (i % 3) * 330, y = 110 + Math.floor(i / 3) * 150, a = cascada(q(2), i, 6, 0, 0.7);
        pm.forEach((c, g) => {
          const bx = x - 120 + c * 80;
          P.push(caja(bx - 34, y - 34, 68, 68, { color: CAJ[c], radio: 10, alfa: a, alfaRelleno: 0.05 }));
          grupos[g].forEach((o, j) => P.push(orbe(bx - (grupos[g].length - 1) * 12 + j * 24, y, L[o], { r: 11, color: CAJ[c], alfa: a, tamLetra: 11 })));
        });
      });
      P.push(texto(550, 400, 'seis repartos con nombre, una sola partición: {a, d} {b, e} {c}', { tam: 17, color: GRIS, alfa: ev(q(2), 0.5, 0.8) }));
      P.push(formula(550, 460, R`S(5, 3) = \frac{150}{3!} = 25`, 'res', ev(q(2), 0.7, 1), { tam: 28 }));
      return P;
    }
    if (paso === 3) {
      const xs = cajas(3, 200, 1);
      const asig = [[0, 1], [2, 2], [1, 0], [0, 0]][Math.min(3, Math.floor(ev(q(3), 0, 0.99) * 4))];
      asig.forEach((c, o) => P.push(orbe(xs[c] - 18 + o * 36, 200, L[o], { r: 15, color: CAJ[c], brillo: 12 })));
      xs.forEach((x, i) => { if (!asig.includes(i)) P.push(texto(x, 120, 'vacía', { tam: 15, color: ROSA })); });
      P.push(formula(840, 200, R`9 - 12 + 3 - 0 = 0`, 'b', ev(q(3), 0.5, 0.9), { tam: 26 }));
      return P;
    }
    const xs = cajas(3, 200, 1);
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], i = Math.min(5, Math.floor(ev(q(4), 0, 0.99) * 6));
    perms[i].forEach((c, o) => P.push(orbe(xs[c], 200, L[o], { r: 17, color: CAJ[c], brillo: 14 })));
    P.push(texto(300, 330, `biyección ${i + 1} de 6`, { tam: 16, color: ORO }));
    P.push(formula(840, 200, R`27 - 24 + 3 - 0 = 6 = 3!`, 'c', ev(q(4), 0.5, 0.9), { tam: 26 }));
    return P;
  },
};

// ---------------------------------------------------------------- 2. uno divide a otro
export function eleccion(n, s) {
  const todos = Array.from({ length: 2 * n }, (_, i) => i + 1);
  let x = 3 + s * 17 + n;
  const orden = todos.map((v) => { x = (x * 1103515245 + 12345) % 2147483648; return [x, v]; }).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  return (s === 0 ? todos.slice(n - 1) : orden.slice(0, n + 1)).sort((a, b) => a - b);
}
const divide = {
  id: 'divide', W: 1100, H: 500,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 3, max: 6, valor: 5 }, { id: 's', etiqueta: 'otra elección', min: 0, max: 4, valor: 0 }],
  pasos: [
    { dur: 3400, texto: 'Cada número se escribe como $2^e \\cdot m$ con $m$ impar: se divide entre 2 mientras se pueda. Por ejemplo $6 = 2 \\cdot 3$ y $12 = 2^2 \\cdot 3$ van a la <span class="c">columna del 3</span>.' },
    { dur: 3000, texto: 'Las partes impares posibles entre 1 y $2n$ son $1, 3, \\ldots, 2n - 1$: hay <span class="c">$n$ columnas</span>, cada una una cadena $m, 2m, 4m, \\ldots$' },
    { dur: 3400, texto: 'Se eligen $n + 1$ números (las <span class="v">palomas</span>) y caen en sus columnas. Hay $n$ columnas: dos caen en la misma.' },
    { dur: 3000, texto: 'Dos números de la misma columna son $2^e m$ y $2^f m$ con $e < f$: el menor <span class="o">divide</span> al mayor.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, P = [], S = eleccion(n, e.s), cols = Array.from({ length: n }, (_, i) => 2 * i + 1), w = Math.min(130, 960 / n);
    const xc = (m) => 550 + ((m - 1) / 2 - (n - 1) / 2) * w;
    const porCol = {}; S.forEach((v) => (porCol[impar(v)] ??= []).push(v));
    const choque = Object.values(porCol).find((l) => l.length >= 2);
    const colA = paso === 0 ? 0.35 : paso === 1 ? ev(q(1), 0, 0.5) : 1;
    cols.forEach((m) => {
      P.push(caja(xc(m) - w / 2 + 6, 70, w - 12, 300, { color: CIAN, radio: 12, alfa: colA * 0.8, alfaRelleno: 0.03 }));
      P.push(texto(xc(m), 52, `impar ${m}`, { tam: 13, color: CIAN, alfa: colA }));
      let v = m, k = 0;
      while (v <= 2 * n) {
        const elegido = S.includes(v) && paso >= 2, dorado = paso === 3 && choque && choque.includes(v), ej = paso === 0 && impar(v) === 3 && v > 3;
        const a = paso === 0 ? (ej ? 1 : 0.5) : paso === 2 && elegido ? ev(q(2), 0.1, 0.6) : 1;
        P.push(orbe(xc(m), 340 - k * 56, String(v), { r: 19, color: dorado || ej ? ORO : elegido ? VIOLETA : [70, 76, 104], alfa: a, brillo: dorado || ej ? 24 : elegido ? 14 : 0, colorLetra: elegido || dorado || ej ? undefined : [150, 155, 180] }));
        v *= 2; k++;
      }
    });
    if (paso === 0) P.push(texto(550, 420, n >= 6 ? '6 = 2 · 3   y   12 = 2² · 3: los dos en la columna del 3' : '6 = 2 · 3: en la columna del 3', { tam: 17, color: ORO }));
    if (paso >= 2) P.push(texto(550, 410, `elegidos (${S.length}): ${S.join(', ')}`, { tam: 16, color: VIOLETA, alfa: paso === 2 ? ev(q(2), 0.3, 0.8) : 1 }));
    if (paso === 3 && choque) P.push(formula(550, 460, R`${choque[0]} \mid ${choque[1]}:\quad ${choque[1]} = ${choque[1] / choque[0]} \cdot ${choque[0]}`, `div${n}${e.s}`, ev(q(3), 0.3, 0.7), { tam: 22 }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. puntos fijos y desarreglos
const flechas = (P, perm, yA, yB, x0, d, a, resaltar = new Set(), color = VIOLETA) => {
  perm.forEach((v, i) => {
    if (v == null) return;
    const fijo = v === i + 1, col = fijo ? ORO : resaltar.has(i + 1) ? ROSA : color;
    P.push(linea([x0 + i * d, yA + 20], [x0 + (v - 1) * d, yB - 20], { color: col, ancho: 2, alfa: a, brillo: 6, hasta: a }));
  });
};
const fila = (P, n, y, x0, d, etiqueta, color, a) => {
  P.push(texto(x0 - 40, y, etiqueta, { tam: 13, color, ancla: 'r', alfa: a }));
  for (let i = 1; i <= n; i++) P.push(orbe(x0 + (i - 1) * d, y, String(i), { r: 16, color, alfa: a, tamLetra: 14 }));
};
const fijos = {
  id: 'fijos', W: 1100, H: 520,
  pasos: [
    { dur: 4200, texto: 'Una $r$-permutación de $\\mathbb{N}_n$: arriba las $r$ posiciones, abajo los $n$ valores, y una flecha de cada posición a su valor. Si se fijan $j$ posiciones como <span class="o">puntos fijos</span>, las otras $r - j$ se llenan con los $n - j$ valores que quedan: $V^{n-j}_{r-j}$.' },
    { dur: 4400, texto: 'Para «exactamente $k$» se aplica el teorema de la Conferencia 9. El factor $\\binom{k+j}{j}\\binom{r}{k+j}$ se simplifica contando: elegir un grupo de $k + j$ posiciones y marcar $k$ dentro es lo mismo que <span class="o">marcar $k$ primero</span> y completar con $j$ de las $r - k$ restantes.' },
    { dur: 4600, texto: '(b) Se eligen las $k$ posiciones fijas, $\\binom{r}{k}$, y se quitan con sus valores. Quedan $r - k$ posiciones y $n - k$ valores, y cada posición libre tiene prohibido justo su propio número. <span class="c">Renombrando</span> en orden, es una $(r-k)$-permutación de $\\mathbb{N}_{n-k}$ sin puntos fijos.' },
    { dur: 4200, texto: '(c) Un desarreglo de $n$: el $n$ va a algún $i \\ne n$ ($n - 1$ opciones). Si además $i$ va a $n$, <span class="r">se intercambian</span>, y los otros $n - 2$ forman un desarreglo cualquiera: $D_{n-2}$.' },
    { dur: 4800, texto: 'Si $i$ no va a $n$: se quita la posición $n$ y el valor $n$ pasa a hacer de «$i$», que es lo único que $i$ no puede recibir. Queda un desarreglo de $n - 1$: $D_{n-1}$. <span class="o">$D_n = (n-1)(D_{n-1} + D_{n-2})$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], d = 90;
    if (paso === 0) {
      const x0 = 200, perm = [1, 5, 3, 2], a = ev(q(0), 0, 0.4); // r = 4, n = 5: fijas 1 y 3
      fila(P, 4, 120, x0, d, 'posiciones', CIAN, a);
      fila(P, 5, 330, x0, d, 'valores', VIOLETA, a);
      flechas(P, perm, 120, 330, x0, d, ev(q(0), 0.3, 0.8));
      P.push(formula(840, 200, R`j = 2 \text{ fijas: } V^{5-2}_{4-2} = 3 \cdot 2 = 6`, 'v', ev(q(0), 0.7, 1), { tam: 22 }));
      return P;
    }
    if (paso === 1) {
      // r = 5 posiciones; grupo de k + j = 3 con k = 1 marcada: dos órdenes de elegir
      const xs = filaX(5, 300, 70), xs2 = filaX(5, 800, 70), grupo = [0, 2, 3], marca = 2, t = q(1);
      [xs, xs2].forEach((X, lado) => X.forEach((x, i) => {
        const enGrupo = grupo.includes(i), marcada = i === marca;
        const aG = lado === 0 ? ev(t, 0.1, 0.4) : ev(t, 0.55, 0.85), aM = lado === 0 ? ev(t, 0.4, 0.6) : ev(t, 0.35, 0.55);
        P.push(orbe(x, 200, String(i + 1), { r: 20, color: marcada && aM > 0.5 ? ORO : enGrupo && aG > 0.5 ? CIAN : GRIS, alfa: 1, brillo: marcada ? aM * 20 : enGrupo ? aG * 10 : 0 }));
      }));
      P.push(texto(300, 120, 'grupo de k + j, y luego k marcadas dentro', { tam: 15, color: CIAN }));
      P.push(texto(800, 120, 'k marcadas, y luego j más entre las r − k', { tam: 15, color: ORO }));
      P.push(formula(550, 330, R`\binom{k+j}{j}\binom{r}{k+j} = \binom{r}{k}\binom{r-k}{j}`, 'id', ev(t, 0.75, 1), { tam: 26 }));
      P.push(formula(550, 420, R`D(n, r, k) = \binom{r}{k}\sum_{j=0}^{r-k}(-1)^j\binom{r-k}{j}\frac{(n-k-j)!}{(n-r)!}`, 'Dfor', ev(t, 0.85, 1), { tam: 22 }));
      return P;
    }
    if (paso === 2) {
      // r = n = 5, fijas 2 y 4; las demás se renombran a 1, 2, 3
      const x0 = 200, perm = [3, 2, 5, 4, 1], a = 1, t = ev(q(2), 0.35, 0.8);
      fila(P, 5, 110, x0, d, 'posiciones', CIAN, 1 - t * 0.6);
      fila(P, 5, 300, x0, d, 'valores', VIOLETA, 1 - t * 0.6);
      flechas(P, perm, 110, 300, x0, d, 1 - t * 0.6);
      [2, 4].forEach((v) => P.push(circulo(x0 + (v - 1) * d, 205, 60, { color: ORO, ancho: 2, alfa: ev(q(2), 0, 0.3) * (1 - t), brillo: 12 })));
      // versión renombrada: posiciones 1, 3, 5 → 1, 2, 3
      const nuevo = { 1: 1, 3: 2, 5: 3 }, x1 = 700;
      [1, 3, 5].forEach((p, i) => {
        P.push(orbe(x1 + i * d, 110, String(i + 1), { r: 16, color: CIAN, alfa: t, tamLetra: 14 }));
        P.push(orbe(x1 + i * d, 300, String(i + 1), { r: 16, color: VIOLETA, alfa: t, tamLetra: 14 }));
        P.push(texto(x1 + i * d, 82, `(${p})`, { tam: 12, color: GRIS, alfa: t }));
        P.push(linea([x1 + i * d, 130], [x1 + (nuevo[perm[p - 1]] - 1) * d, 280], { color: VIOLETA, ancho: 2, alfa: t, hasta: t }));
      });
      P.push(texto(x1 + d, 370, 'sin puntos fijos', { tam: 15, color: ORO, alfa: t }));
      P.push(formula(550, 450, R`D(n, r, k) = \binom{r}{k} D(n-k, r-k, 0)`, 'b', ev(q(2), 0.8, 1), { tam: 24 }));
      return P;
    }
    // (c) n = 5: el 5 va al 2
    const x0 = 230, n = 5;
    const swap = paso === 3;
    // con intercambio: 5 → 2 y 2 → 5, y 1, 3, 4 forman un desarreglo (1 → 4, 3 → 1, 4 → 3). Sin él: 5 → 2 y 2 → 4.
    const mapa = swap ? { 1: 4, 2: 5, 3: 1, 4: 3, 5: 2 } : { 1: 3, 2: 4, 3: 5, 4: 1, 5: 2 };
    const a = ev(q(paso), 0, 0.3);
    fila(P, n, 110, x0, d, 'posiciones', CIAN, a);
    fila(P, n, 320, x0, d, 'valores', VIOLETA, a);
    for (let i = 1; i <= n; i++) {
      const v = mapa[i], clave = i === 5 || (swap && i === 2) || (!swap && i === 2);
      const t = ev(q(paso), 0.2 + i * 0.05, 0.5 + i * 0.05);
      P.push(linea([x0 + (i - 1) * d, 130], [x0 + (v - 1) * d, 300], { color: i === 5 ? ORO : swap && i === 2 ? ROSA : !swap && i === 2 ? ROSA : VIOLETA, ancho: clave ? 3 : 1.8, alfa: t, hasta: t, brillo: clave ? 12 : 4 }));
    }
    if (swap) {
      P.push(texto(840, 420, 'el 5 va al 2 y el 2 va al 5: intercambio', { tam: 16, color: ROSA, alfa: ev(q(3), 0.6, 0.9) }));
      P.push(texto(560, 450, 'los demás, 1, 3, 4: un desarreglo de 3 = D₃ opciones', { tam: 16, color: VIOLETA, alfa: ev(q(3), 0.75, 1) }));
    } else {
      const t = ev(q(4), 0.5, 0.9);
      P.push(texto(x0 + 4 * d, 66, 'se quita', { tam: 13, color: ROSA, alfa: t }));
      P.push(linea([x0 + 4 * d - 22, 88], [x0 + 4 * d + 22, 132], { color: ROSA, ancho: 3, alfa: t }));
      P.push(texto(x0 + 4 * d, 362, 'hace de «2»', { tam: 13, color: ORO, alfa: t }));
      P.push(texto(560, 420, 'el 2 no puede ir al 5 (porque no hay intercambio): el 5 hace de su número prohibido', { tam: 15, color: ROSA, alfa: ev(q(4), 0.3, 0.6) }));
      P.push(formula(560, 470, R`D_n = (n-1)(D_{n-1} + D_{n-2})`, 'rec', ev(q(4), 0.8, 1), { tam: 24 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 4. soluciones acotadas
const MIN = [2, 3, 0, 2], MAX = [5, 7, 6, 10], CAP = [3, 4, 6, 8];
const acotadas = {
  id: 'acotadas', W: 1100, H: 520,
  pasos: [
    { dur: 4200, texto: 'Cada variable es una columna. Los <span class="v">mínimos</span> se dan por adelantado ($2 + 3 + 0 + 2 = 7$) y desaparecen: quedan $y_1 + y_2 + y_3 + y_4 = 14$, cada una con su <span class="c">techo</span> ($3, 4, 6, 8$).' },
    { dur: 3400, texto: 'Sin techos, 14 estrellas y 3 barras: <span class="o">$S_0 = \\binom{17}{3} = 680$</span>.' },
    { dur: 4600, texto: '$P_i$: «la columna $i$ <span class="r">rompe su techo</span>». Para contarlas, se le dan ya $\\text{techo} + 1$ y se reparte el resto: $\\binom{13}{3} + \\binom{12}{3} + \\binom{10}{3} + \\binom{8}{3} = 682$.' },
    { dur: 4400, texto: 'Dos columnas rompiendo a la vez: se les dan los dos excesos. $S_2 = 56 + 20 + 4 + 10 + 1 + 0 = 91$. Con tres, haría falta $4 + 5 + 7 = 16 > 14$: $S_3 = 0$.' },
    { dur: 2800, texto: 'Las que no rompen ningún techo: <span class="o">$680 - 682 + 91 = 89$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], u = 22, base = 440, xs = filaX(4, 380, 150);
    const ejemplo = paso === 2 ? [5, 3, 4, 2] : paso === 3 ? [5, 6, 2, 1] : [2, 4, 3, 5]; // y_i de un reparto (paso 2 rompe la 1; paso 3 rompe 1 y 2)
    xs.forEach((x, i) => {
      // mínimos (paso 0 los quita)
      const quita = paso === 0 ? ev(q(0), 0.3, 0.7) : 1;
      for (let s = 0; s < MIN[i]; s++) P.push(caja(x - 30, base - (s + 1) * u - (quita * 200), 60, u - 3, { color: VIOLETA, radio: 4, alfa: 1 - quita, alfaRelleno: 0.4 }));
      // techo
      const yT = base - CAP[i] * u - 2;
      P.push(linea([x - 44, yT], [x + 44, yT], { color: CIAN, ancho: 2.5, alfa: ev(q(0), 0.5, 0.9), brillo: 8 }));
      P.push(texto(x + 50, yT, `≤ ${CAP[i]}`, { tam: 14, color: CIAN, ancla: 'l', alfa: ev(q(0), 0.6, 1) }));
      // fichas del reparto de ejemplo
      for (let s = 0; s < ejemplo[i]; s++) {
        const rompe = s >= CAP[i];
        P.push(caja(x - 30, base - (s + 1) * u, 60, u - 3, { color: rompe ? ROSA : ORO, radio: 4, alfa: ev(q(paso), 0.3, 0.7) * 0.9, alfaRelleno: rompe ? 0.5 : 0.3, brillo: rompe ? 10 : 4 }));
      }
      P.push(texto(x, base + 24, `y${'₁₂₃₄'[i]} = ${ejemplo[i]}`, { tam: 15, color: BLANCO, alfa: ev(q(paso), 0.3, 0.7) }));
      P.push(texto(x, base + 48, `${MIN[i]} ≤ x${'₁₂₃₄'[i]} ≤ ${MAX[i]}`, { tam: 13, color: GRIS }));
    });
    const lado = 900;
    const tabla = [
      [R`y_1 + y_2 + y_3 + y_4 = 14`, BLANCO],
      [R`S_0 = \binom{17}{3} = 680`, ORO],
      [R`S_1 = 286 + 220 + 120 + 56 = 682`, ROSA],
      [R`S_2 = 91,\quad S_3 = S_4 = 0`, ORO],
      [R`680 - 682 + 91 = 89`, ORO],
    ];
    tabla.forEach(([f, col], i) => { if (i <= paso) P.push(formula(lado, 100 + i * 70, f, `t${i}`, i === paso ? ev(q(paso), 0.4, 0.8) : 0.55, { tam: i === 4 ? 26 : 21, color: i === paso ? col : GRIS, brillo: i === paso ? 8 : 0 })); });
    return P;
  },
};

// ---------------------------------------------------------------- 5. dos sumas iguales
const X = [7, 15, 23, 31, 42, 50, 58, 66, 81, 94];
const sumas = {
  id: 'sumas', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Un $X$ de ejemplo con 10 números. Tiene $2^{10} - 1 = 1023$ subconjuntos no vacíos: cada punto es uno. Son las <span class="v">palomas</span>.' },
    { dur: 3400, texto: 'Cualquier suma está entre 1 y $90 + 91 + \\cdots + 99 = 945$: como mucho <span class="c">945 casillas</span>.' },
    { dur: 4000, texto: 'Más palomas que casillas: dos subconjuntos distintos caen en la misma suma. Aquí, <span class="o">{7, 81}</span> y <span class="o">{7, 15, 66}</span>, los dos suman 88.' },
    { dur: 3800, texto: 'Se quita lo que tienen en común, el 7, de los dos lados: <span class="o">{81}</span> y <span class="o">{15, 66}</span> siguen sumando lo mismo (81) y ya son disjuntos.' },
    { dur: 4200, texto: '¿Podría quedar uno vacío? Solo si un subconjunto estuviera dentro del otro, y entonces el grande sumaría <span class="r">más</span> (los números son positivos). Imposible: los dos son no vacíos, y por tanto propios.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      X.forEach((v, i) => P.push(orbe(150 + i * 88, 70, String(v), { r: 22, color: VIOLETA, tamLetra: 15 })));
      for (let m = 0; m < 1023; m++) { const x = 150 + (m % 33) * 24, y = 130 + Math.floor(m / 33) * 11; P.push(luz(x, y, { r: 2.6, color: VIOLETA, alfa: cascada(q(0), m, 1023, 0, 0.9), brillo: 4 })); }
      P.push(formula(550, 490, R`2^{10} - 1 = 1023`, 'p', ev(q(0), 0.7, 1), { tam: 24 }));
      return P;
    }
    if (paso === 1) {
      for (let b = 0; b < 945; b += 5) P.push(caja(110 + (b / 945) * 880, 220, 3.6, 60, { color: CIAN, radio: 1, alfa: cascada(q(1), b, 945, 0, 0.8), alfaRelleno: 0.5, brillo: 0 }));
      P.push(texto(110, 300, '1', { tam: 14, color: CIAN }));
      P.push(texto(990, 300, '945', { tam: 14, color: CIAN }));
      P.push(formula(550, 380, R`1023 > 945`, 'pal', ev(q(1), 0.6, 1), { tam: 30 }));
      return P;
    }
    const dibujaConj = (s, x, y, col, a, quitados = []) => {
      s.forEach((v, i) => {
        const fuera = quitados.includes(v);
        P.push(orbe(x + (i - (s.length - 1) / 2) * 60, y, String(v), { r: 22, color: fuera ? ROSA : col, alfa: a * (fuera ? 0.4 : 1), brillo: fuera ? 0 : 14, tamLetra: 15 }));
        if (fuera) P.push(linea([x + (i - (s.length - 1) / 2) * 60 - 18, y - 18], [x + (i - (s.length - 1) / 2) * 60 + 18, y + 18], { color: ROSA, ancho: 3, alfa: a }));
      });
    };
    if (paso === 2) {
      // dos palomas vuelan a la casilla 88
      const t = ev(q(2), 0.1, 0.7), xb = 110 + (88 / 945) * 880;
      for (let b = 0; b < 945; b += 5) P.push(caja(110 + (b / 945) * 880, 330, 3.6, 40, { color: CIAN, radio: 1, alfa: 0.4, alfaRelleno: 0.5 }));
      P.push(caja(xb - 5, 320, 10, 60, { color: ORO, radio: 2, alfa: t, alfaRelleno: 0.8, brillo: 20 }));
      P.push(texto(xb, 400, '88', { tam: 16, color: ORO, alfa: t }));
      dibujaConj([7, 81], 330, 140, ORO, 1);
      dibujaConj([7, 15, 66], 770, 140, ORO, 1);
      P.push(trazo([[330, 170], [mix(330, xb, 0.5), 260], [xb, 320]], { color: ORO, ancho: 2, alfa: 0.8, hasta: t }));
      P.push(trazo([[770, 170], [mix(770, xb, 0.5), 260], [xb, 320]], { color: ORO, ancho: 2, alfa: 0.8, hasta: t }));
      P.push(texto(330, 200, 'suma 88', { tam: 15, color: ORO }));
      P.push(texto(770, 200, 'suma 88', { tam: 15, color: ORO }));
      return P;
    }
    if (paso === 3) {
      const t = ev(q(3), 0.2, 0.6);
      dibujaConj([7, 81], 330, 170, ORO, 1, t > 0.5 ? [7] : []);
      dibujaConj([7, 15, 66], 770, 170, ORO, 1, t > 0.5 ? [7] : []);
      P.push(formula(330, 290, R`Y = \{81\}`, 'Y', ev(q(3), 0.6, 0.9), { tam: 26 }));
      P.push(formula(770, 290, R`Z = \{15, 66\}`, 'Z', ev(q(3), 0.6, 0.9), { tam: 26 }));
      P.push(formula(550, 400, R`81 = 15 + 66`, 'eq', ev(q(3), 0.75, 1), { tam: 30 }));
      return P;
    }
    // paso 4: el caso imposible
    const t = ev(q(4), 0.1, 0.5);
    P.push(circulo(550, 220, 150, { color: CIAN, ancho: 2, alfa: t }));
    P.push(circulo(500, 220, 70, { color: ORO, ancho: 2, alfa: t }));
    P.push(texto(500, 220, "Y′", { tam: 22, color: ORO, alfa: t }));
    P.push(texto(640, 140, "Z′", { tam: 22, color: CIAN, alfa: t }));
    P.push(texto(640, 260, '+ números positivos', { tam: 16, color: ROSA, alfa: ev(q(4), 0.3, 0.6) }));
    P.push(formula(550, 430, R`Y' \subsetneq Z' \ \Rightarrow\ \textstyle\sum Z' > \sum Y'`, 'imp', ev(q(4), 0.5, 0.9), { tam: 26, color: ROSA }));
    return P;
  },
};

// ---------------------------------------------------------------- 6. Erdős–Szekeres
const LISTA = [8, 9, 10, 5, 6, 7, 2, 3, 4, 1];
const etiqueta = (A) => A.map((_, i) => { const c = Array(A.length).fill(1); for (let j = A.length - 1; j >= 0; j--) for (let k = j + 1; k < A.length; k++) if (A[k] > A[j]) c[j] = Math.max(c[j], 1 + c[k]); return c[i]; });
const ET = etiqueta(LISTA), ECOL = [null, ROSA, CIAN, VIOLETA];
const erdos = {
  id: 'erdos', W: 1100, H: 520,
  pasos: [
    { dur: 4400, texto: 'Una lista de $n^2 + 1 = 10$ números distintos ($n = 3$). A cada uno se le pone una etiqueta $c_i$: la longitud de la <span class="o">creciente más larga que empieza en él</span>. Para el 8: 8, 9, 10, así que $c = 3$.' },
    { dur: 3200, texto: 'Si alguna etiqueta llegara a $n + 1 = 4$, ya habría una creciente de 4. Aquí no pasa: todas las etiquetas están entre 1 y 3.' },
    { dur: 3600, texto: '10 números y 3 etiquetas: alguna etiqueta la tienen al menos $\\lceil \\frac{10}{3} \\rceil = 4$. Aquí, la <span class="r">1</span>: 10, 7, 4 y 1.' },
    { dur: 4600, texto: 'Dos con la misma etiqueta, $i < j$: si fuera $a_i < a_j$, poniendo $a_i$ delante de la mejor creciente de $a_j$ saldría $c_i \\ge c_j + 1$. Así que <span class="o">$a_i > a_j$</span>.' },
    { dur: 3000, texto: 'Los cuatro de la misma etiqueta, en su orden, bajan siempre: una <span class="o">decreciente de tamaño $n + 1$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], x = (i) => 140 + i * 90, base = 380, h = 26;
    LISTA.forEach((v, i) => {
      const col = paso >= 2 ? ECOL[ET[i]] : VIOLETA, dest = paso >= 2 && ET[i] === 1;
      const a = paso === 4 ? (dest ? 1 : 0.25) : 1;
      P.push(caja(x(i) - 26, base - v * h, 52, v * h, { color: col, radio: 6, alfa: a, alfaRelleno: dest && paso >= 2 ? 0.4 : 0.15, brillo: dest ? 10 : 2 }));
      P.push(texto(x(i), base - v * h - 16, String(v), { tam: 16, color: BLANCO, alfa: a }));
      if (paso >= 0) P.push(orbe(x(i), base + 34, String(ET[i]), { r: 15, color: paso >= 2 ? col : ORO, alfa: paso === 0 ? cascada(q(0), i, 10, 0.4, 1) : a, tamLetra: 14 }));
    });
    P.push(texto(60, base + 34, 'c =', { tam: 15, color: ORO, ancla: 'l' }));
    if (paso === 0) {
      const t = ev(q(0), 0.05, 0.4);
      P.push(trazo([[x(0), base - 8 * h - 34], [x(1), base - 9 * h - 34], [x(2), base - 10 * h - 34]], { color: ORO, ancho: 3, alfa: t, hasta: t, brillo: 12 }));
    }
    if (paso === 1) P.push(texto(550, 470, 'todas las etiquetas ≤ 3 = n: no hay creciente de 4', { tam: 17, color: GRIS, alfa: ev(q(1), 0.2, 0.6) }));
    if (paso === 2) [1, 2, 3].forEach((c, k) => P.push(texto(300 + k * 250, 470, `etiqueta ${c}: ${ET.filter((e) => e === c).length}`, { tam: 17, color: ECOL[c], alfa: ev(q(2), 0.2 + k * 0.15, 0.5 + k * 0.15) })));
    if (paso === 3) {
      // 7 (posición 5) y 4 (posición 8): misma etiqueta
      const t = ev(q(3), 0.1, 0.6);
      P.push(trazo(arco([x(5), base - 7 * h - 30], [x(8), base - 4 * h - 30], -0.25), { color: ORO, ancho: 2.5, alfa: t, hasta: t, brillo: 10 }));
      P.push(texto(550, 470, '7 antes que 4 con la misma etiqueta: 7 > 4. Si fuera menor, la etiqueta de 7 sería mayor.', { tam: 15, color: ORO, alfa: ev(q(3), 0.5, 0.9) }));
    }
    if (paso === 4) {
      const idx = LISTA.map((_, i) => i).filter((i) => ET[i] === 1);
      P.push(trazo(idx.map((i) => [x(i), base - LISTA[i] * h - 34]), { color: ORO, ancho: 3.5, brillo: 16, hasta: ev(q(4), 0.1, 0.7) }));
      P.push(formula(550, 475, R`10 > 7 > 4 > 1`, 'dec', ev(q(4), 0.6, 1), { tam: 28 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 7. la fiesta de los Smith
const smith = {
  id: 'smith', W: 1100, H: 480,
  pasos: [
    { dur: 3400, texto: 'Las 9 personas que no son el señor Smith dieron números distintos de besos. Nadie besa a su pareja ni a sí mismo, así que cada uno besó como mucho a 8: los números son <span class="o">0, 1, …, 8</span>.' },
    { dur: 3800, texto: 'El que dio <b>8</b> besó a todos menos a su pareja. Entonces todos los demás recibieron un beso suyo, y el único que puede tener <b>0</b> es su pareja. Son pareja: se retiran.' },
    { dur: 4400, texto: 'Sin ellos, los demás tienen un beso menos (el del 8). El que tenía 7 hace de 8 y su pareja es el 1; luego 6 con 2, y 5 con 3.' },
    { dur: 2800, texto: 'Queda el 4, que no tiene pareja entre los nueve: su pareja es el señor Smith. <span class="o">La señora Smith dio 4 besos.</span>' },
  ],
  primitivas({ q, paso }) {
    const P = [], pos = (k) => [550 + 300 * Math.sin((2 * Math.PI * k) / 9), 230 - 165 * Math.cos((2 * Math.PI * k) / 9)];
    const ronda = (k) => (k === 4 ? 9 : Math.min(k, 8 - k));
    const hecho = paso === 0 ? -1 : paso === 1 ? (q(1) > 0.6 ? 0 : -1) : paso === 2 ? Math.floor(ev(q(2), 0, 1) * 3.999) : 3;
    if (paso === 1) { const [x8, y8] = pos(8); for (let k = 1; k < 8; k++) { const [x, y] = pos(k); P.push(linea([x8, y8], [x, y], { color: ORO, ancho: 1.2, alfa: ev(q(1), 0.05, 0.4) * 0.6, hasta: ev(q(1), 0.05, 0.4) })); } }
    for (let k = 0; k <= 8; k++) {
      const r = ronda(k), fuera = r <= hecho, esSra = k === 4, [x, y] = pos(k);
      P.push(orbe(x, y, String(k), { r: 24, color: esSra && paso === 3 ? ORO : fuera ? GRIS : VIOLETA, alfa: (fuera ? 0.35 : 1) * ev(q(0), k * 0.05, k * 0.05 + 0.4), brillo: esSra && paso === 3 ? 30 : 14 }));
      if (k < 4) {
        const [x2, y2] = pos(8 - k), a = r <= hecho ? 1 : r === hecho + 1 && paso >= 1 ? 0.25 : 0;
        if (a) P.push(linea([x, y], [x2, y2], { color: ROSA, ancho: 2, alfa: a * 0.8, discontinua: [6, 5] }));
      }
    }
    if (paso === 3) P.push(texto(550, 440, 'la pareja que falta: el 4 y el señor Smith', { tam: 18, color: ORO, brillo: 6, alfa: ev(q(3), 0.3, 0.8) }));
    return P;
  },
};

export default { 'cp9-1': stirling, 'cp9-2': divide, 'cp9-3': fijos, 'cp9-4': acotadas, 'cp9-5': sumas, 'cp9-6': erdos, 'cp9-7': smith };
