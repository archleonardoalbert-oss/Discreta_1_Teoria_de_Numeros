// Extraordinario 2025: las visualizaciones (para entender qué se pide) y las animaciones de las soluciones.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula, rotulo } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. Fermat por inducción
/** Un reloj de p horas con una manecilla en la hora h. */
const reloj = (P, cx, cy, r, p, h, a, color = ORO, etiqueta = '') => {
  P.push(circulo(cx, cy, r, { color: GRIS, ancho: 1.5, alfa: a }));
  for (let i = 0; i < p; i++) { const t = (2 * Math.PI * i) / p; P.push(texto(cx + Math.sin(t) * (r + 16), cy - Math.cos(t) * (r + 16), String(i), { tam: 13, color: i === h ? color : GRIS, alfa: a })); }
  const t = (2 * Math.PI * h) / p;
  P.push(linea([cx, cy], [cx + Math.sin(t) * r * 0.85, cy - Math.cos(t) * r * 0.85], { color, ancho: 3, alfa: a, brillo: 10 }));
  if (etiqueta) P.push(texto(cx, cy + r + 40, etiqueta, { tam: 15, color, alfa: a }));
};
export const vis1 = {
  id: 'e25-vis1', W: 1100, H: 420,
  pasos: [
    { dur: 3200, texto: 'El teorema dice: si $p$ es primo, $a^p$ y $a$ dejan el mismo resto al dividir entre $p$. Con $p = 5$: $2^5 = 32$, y 32 y 2 caen en la misma hora del reloj de 5.' },
    { dur: 3200, texto: 'Lo mismo con $a = 0, 1, 2, 3, 4$: la manecilla de $a^5$ siempre coincide con la de $a$.' },
    { dur: 2600, texto: 'Hay que demostrarlo para todo $a$ y todo primo $p$, y el examen exige hacerlo <b>por inducción</b>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      reloj(P, 380, 200, 100, 5, 2, ev(q(0), 0, 0.4), CIAN, 'a = 2');
      reloj(P, 720, 200, 100, 5, 32 % 5, ev(q(0), 0.4, 0.8), ORO, 'a⁵ = 32');
      return P;
    }
    [0, 1, 2, 3, 4].forEach((a, i) => {
      const x = filaX(5, 550, 200)[i], al = paso === 1 ? cascada(q(1), i, 5, 0, 0.9) : 1;
      reloj(P, x, 170, 60, 5, a, al, CIAN);
      reloj(P, x, 170, 42, 5, a ** 5 % 5, al * 0.9, ORO);
      P.push(texto(x, 275, `${a}⁵ = ${a ** 5}`, { tam: 15, color: BLANCO, alfa: al }));
    });
    if (paso === 2) P.push(texto(550, 360, '¿por qué pasa siempre? demuéstralo por inducción en a', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

export const anim1 = {
  id: 'e25-anim1', W: 1100, H: 500,
  pasos: [
    { dur: 3000, texto: 'Inducción en $a \\ge 0$. Base: $0^p = 0 \\equiv 0$.' },
    { dur: 3600, texto: 'Paso: se supone $a^p \\equiv a$ y se desarrolla $(a + 1)^p$ con el binomio de Newton.' },
    { dur: 4000, texto: 'Fila $p = 5$ del triángulo: <span class="o">1</span>, 5, 10, 10, 5, <span class="o">1</span>. Todos los del medio son múltiplos de 5: $\\binom{p}{k} = \\frac{p!}{k!(p-k)!}$ y el primo $p$ del numerador no se cancela, porque $k, p - k < p$.' },
    { dur: 3400, texto: 'Así que en el reloj de $p$ solo sobreviven los extremos: $(a + 1)^p \\equiv a^p + 1$.' },
    { dur: 3200, texto: 'Por la hipótesis, $a^p + 1 \\equiv a + 1$. Queda probado para todo $a \\ge 0$; los negativos son congruentes con algún $a \\ge 0$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 200, R`a = 0:\quad 0^p = 0 \equiv 0 \pmod p`, 'base', ev(q(0), 0, 0.5), { tam: 30 })); return P; }
    P.push(formula(550, 60, R`\text{hipótesis: } a^p \equiv a \pmod p`, 'hip', 1, { tam: 22, color: CIAN }));
    if (paso === 1) { P.push(formula(550, 220, R`(a+1)^p = \sum_{k=0}^{p} \binom{p}{k} a^k`, 'bin', ev(q(1), 0.2, 0.7), { tam: 30 })); return P; }
    const fila = [1, 5, 10, 10, 5, 1], xs = filaX(6, 550, 130);
    fila.forEach((v, k) => {
      const medio = k > 0 && k < 5, a = paso === 2 ? cascada(q(2), k, 6, 0, 0.6) : 1;
      const apaga = paso >= 3 && medio ? 0.2 : 1;
      P.push(orbe(xs[k], 170, String(v), { r: 30, color: medio ? ROSA : ORO, alfa: a * apaga, brillo: medio ? 6 : 14, tamLetra: 20 }));
      P.push(formula(xs[k], 235, R`a^{${k}}`, `ak${k}`, a * apaga, { tam: 18, color: GRIS }));
      if (medio && paso === 2) P.push(texto(xs[k], 120, `= 5 · ${v / 5}`, { tam: 14, color: ROSA, alfa: ev(q(2), 0.6, 0.9) }));
    });
    if (paso === 2) P.push(formula(550, 350, R`\binom{p}{k} = \frac{p \cdot (p-1)!}{k!\,(p-k)!},\quad p \nmid k!\,(p-k)!`, 'mult', ev(q(2), 0.5, 0.9), { tam: 24 }));
    if (paso >= 3) P.push(formula(550, 330, R`(a+1)^p \equiv a^p + 1 \pmod p`, 'sob', paso === 3 ? ev(q(3), 0.3, 0.7) : 1, { tam: 28 }));
    if (paso === 4) P.push(formula(550, 420, R`\equiv a + 1 \pmod p`, 'fin', ev(q(4), 0.2, 0.6), { tam: 28, color: CIAN }));
    return P;
  },
};

// ---------------------------------------------------------------- 2. múltiplos de d entre productos de n consecutivos
// Ejemplo: n = 3, d = 35 = 5 · 7 (sin cuadrados, sin primos menores que 3), x = 2.
const N2 = 3, PR = [5, 7], CPR = [ORO, CIAN];
/** Para cada primo de d, la posición (0…n−1) del término de m(m+1)…(m+n−1) que divide; −1 si ninguno. */
const posiciones = (m) => PR.map((p) => { for (let j = 0; j < N2; j++) if ((m + j) % p === 0) return j; return -1; });
const celdaM = (P, m, x, y, a, { marca = true, w = 112 } = {}) => {
  const pos = posiciones(m), ok = pos.every((j) => j >= 0);
  P.push(caja(x, y, w, 34, { color: ok && marca ? ORO : GRIS, radio: 6, alfa: a * (ok && marca ? 0.9 : 0.35), alfaRelleno: ok && marca ? 0.1 : 0.02 }));
  for (let j = 0; j < N2; j++) {
    const tx = x + 20 + j * 36;
    P.push(texto(tx, y + 17, String(m + j), { tam: 13, color: BLANCO, alfa: a * (ok || !marca ? 1 : 0.5) }));
    pos.forEach((pj, k) => { if (pj === j && marca) P.push(circulo(tx, y + 17, 13 + k * 3, { color: CPR[k], ancho: 1.6, alfa: a * 0.9 })); });
  }
};
export const vis2 = {
  id: 'e25-vis2', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Un caso pequeño: $n = 3$ y $d = 35 = 5 \\cdot 7$. No tiene cuadrados ni primos menores que 3, y tiene $x = 2$ primos. Los términos de la sucesión son productos de 3 consecutivos: $1 \\cdot 2 \\cdot 3$, $2 \\cdot 3 \\cdot 4$, …' },
    { dur: 3800, texto: 'Se marcan el factor múltiplo de <span class="o">5</span> y el de <span class="c">7</span>. El producto es múltiplo de 35 cuando aparecen los dos: los productos <span class="o">en oro</span>.' },
    { dur: 3000, texto: 'Con $a = 35$ hay 9 de ellos, y $n^x \\cdot \\frac{a}{d} = 3^2 \\cdot 1 = 9$. Los apartados a) y b) preparan el camino para contarlos en general.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    for (let m = 1; m <= 35; m++) {
      const i = m - 1, x = 60 + (i % 7) * 140, y = 40 + Math.floor(i / 7) * 52;
      celdaM(P, m, x, y, cascada(q(0), i, 35, 0, 0.8), { marca: paso >= 1 });
    }
    if (paso >= 1) { P.push(texto(300, 330, '○ múltiplo de 5', { tam: 15, color: ORO, alfa: paso === 1 ? ev(q(1), 0.2, 0.5) : 1 })); P.push(texto(560, 330, '○ múltiplo de 7', { tam: 15, color: CIAN, alfa: paso === 1 ? ev(q(1), 0.2, 0.5) : 1 })); }
    if (paso === 2) P.push(formula(550, 420, R`9 \text{ múltiplos de } 35 = 3^2 \cdot \tfrac{35}{35}`, 'nueve', ev(q(2), 0.2, 0.6), { tam: 26 }));
    return P;
  },
};

export const anim2 = {
  id: 'e25-anim2', W: 1100, H: 540,
  pasos: [
    { dur: 3800, texto: 'a) Cada primo $p \\mid d$ cumple $p \\ge n$, así que entre $n$ consecutivos hay <b>como mucho uno</b> múltiplo de $p$; si el producto es múltiplo de $p$, hay <b>exactamente uno</b>.' },
    { dur: 4000, texto: 'La clase de un múltiplo es «qué posición ocupa el múltiplo de cada primo». Son funciones de los $x$ primos en las $n$ posiciones: $n^x$ clases. Aquí, $3^2 = 9$.' },
    { dur: 3800, texto: 'b) Una descomposición $d = d_1 \\cdots d_n$ reparte los primos entre las posiciones: el primo va a la posición del factor que lo contiene. Es justo una clase, y solo una.' },
    { dur: 4200, texto: 'c) Fijada la clase, cada primo pide $m + j \\equiv 0 \\pmod p$ en su posición $j$. Por el Teorema Chino, eso fija $m$ módulo $d$: una solución en cada bloque de $d$ valores de $m$.' },
    { dur: 3600, texto: 'Como $d \\mid a$, los valores $m = 1, \\ldots, a$ forman $\\frac{a}{d}$ bloques. Las clases no se solapan, así que hay $n^x \\cdot \\frac{a}{d}$ múltiplos de $d$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      [4, 13, 20].forEach((m, r) => celdaM(P, m, 340, 90 + r * 70, cascada(q(0), r, 3, 0, 0.6), { w: 120 }));
      P.push(texto(550, 340, 'distancia entre dos términos < n ≤ p: no caben dos múltiplos de p', { tam: 17, color: CIAN, alfa: ev(q(0), 0.6, 1) }));
      return P;
    }
    if (paso === 1 || paso === 2) {
      // la rejilla 3 × 3 de clases: posición del 5 (columnas) × posición del 7 (filas)
      const X = (j) => 380 + j * 130, Y = (j) => 90 + j * 110;
      for (let j = 0; j < 3; j++) { P.push(texto(X(j) + 55, 60, `5 en la ${j + 1}.ª`, { tam: 14, color: ORO })); P.push(texto(X(0) - 30, Y(j) + 40, `7 en la ${j + 1}.ª`, { tam: 14, color: CIAN, ancla: 'r' })); }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const al = paso === 1 ? cascada(q(1), a * 3 + b, 9, 0, 0.8) : 1;
        P.push(caja(X(a), Y(b), 110, 80, { color: VIOLETA, radio: 8, alfa: al * 0.8, alfaRelleno: 0.05 }));
        if (paso === 2) {
          const f = [1, 1, 1]; f[a] *= 5; f[b] *= 7;
          P.push(texto(X(a) + 55, Y(b) + 40, f.join(' · '), { tam: 16, color: BLANCO, alfa: ev(q(2), 0.2 + 0.05 * (a * 3 + b), 0.5 + 0.05 * (a * 3 + b)), mono: true }));
        }
      }
      P.push(texto(550, 470, paso === 1 ? '3² = 9 clases' : 'cada casilla es una descomposición 35 = d₁ · d₂ · d₃', { tam: 18, color: ORO, alfa: ev(q(paso), 0.6, 1) }));
      return P;
    }
    if (paso === 3) {
      P.push(formula(550, 70, R`\text{clase: 5 en la 2.ª, 7 en la 3.ª}`, 'clase', 1, { tam: 22, color: VIOLETA }));
      P.push(formula(550, 150, R`m + 1 \equiv 0 \pmod 5,\qquad m + 2 \equiv 0 \pmod 7`, 'sist', ev(q(3), 0, 0.4), { tam: 26 }));
      P.push(formula(550, 230, R`\Longrightarrow\ m \equiv 19 \pmod{35}`, 'tcr', ev(q(3), 0.4, 0.7), { tam: 28, color: ORO }));
      celdaM(P, 19, 490, 300, ev(q(3), 0.7, 1), { w: 120 });
      celdaM(P, 54, 490, 350, ev(q(3), 0.8, 1), { w: 120 });
      return P;
    }
    // c) dos bloques de 35 (a = 70): 9 en cada uno
    for (let m = 1; m <= 70; m++) {
      const i = m - 1, x = 50 + (i % 14) * 72, y = 50 + Math.floor(i / 14) * 60 + (m > 35 ? 30 : 0);
      const ok = posiciones(m).every((j) => j >= 0), al = cascada(q(4), i, 70, 0, 0.7);
      P.push(caja(x, y, 64, 40, { color: ok ? ORO : GRIS, radio: 6, alfa: al * (ok ? 0.9 : 0.3), alfaRelleno: ok ? 0.12 : 0.02 }));
      P.push(texto(x + 32, y + 20, String(m), { tam: 14, color: ok ? ORO : GRIS, alfa: al }));
    }
    P.push(formula(550, 470, R`a = 70:\quad 3^2 \cdot \tfrac{70}{35} = 18`, 'total', ev(q(4), 0.6, 1), { tam: 26 }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. Σ C(n,k)² k² = C(2n−2, n−1) n²
const persona = (P, x, y, color, a, { lider = false, dentro = true, letra = '' } = {}) => {
  P.push(orbe(x, y, letra, { r: 17, color, alfa: a * (dentro ? 1 : 0.3), brillo: dentro ? 8 : 0, tamLetra: 13 }));
  if (lider) P.push(texto(x, y - 30, '★', { tam: 18, color: ORO, alfa: a, brillo: 10 }));
};
export const vis3 = {
  id: 'e25-vis3', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'Con $n = 3$: el término de $k$ es $\\binom{3}{k}^2 k^2$. A la izquierda queda $9 + 36 + 9 = 54$.' },
    { dur: 3000, texto: 'A la derecha, $\\binom{4}{2} \\cdot 3^2 = 6 \\cdot 9 = 54$. Coinciden.' },
    { dur: 3200, texto: 'Hay que inventar un problema de contar cuya respuesta sean <em>los dos</em> lados. Una pista: $k \\binom{n}{k}$ ya cuenta algo que has visto en clase.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    [[1, 9], [2, 36], [3, 9]].forEach(([k, v], i) => P.push(formula(250 + i * 300, 100, R`\binom{3}{${k}}^2 \cdot ${k}^2 = ${v}`, `t${k}`, cascada(q(0), i, 3, 0, 0.8), { tam: 24 })));
    P.push(texto(550, 180, '9 + 36 + 9 = 54', { tam: 22, color: ORO, alfa: ev(q(0), 0.7, 1) }));
    if (paso >= 1) P.push(formula(550, 270, R`\binom{4}{2} \cdot 3^2 = 54`, 'der', paso === 1 ? ev(q(1), 0, 0.5) : 1, { tam: 28, color: CIAN }));
    if (paso === 2) P.push(texto(550, 370, '¿qué cuentan los dos lados a la vez?', { tam: 20, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

export const anim3 = {
  id: 'e25-anim3', W: 1100, H: 540,
  pasos: [
    { dur: 4000, texto: 'El problema: hay $n$ hombres y $n$ mujeres. Se forma un comité de $n$ personas con un <span class="o">capitán</span>, que es hombre, y se nombra una <span class="c">suplente</span>, que es una mujer de fuera del comité.' },
    { dur: 4400, texto: 'Contando por el número $k$ de hombres del comité: $\\binom{n}{k}$ hombres, el capitán entre ellos ($k$), $n - k$ mujeres ($\\binom{n}{n-k} = \\binom{n}{k}$) y la suplente entre las $k$ que quedan fuera ($k$). Sumando: el lado izquierdo.' },
    { dur: 4000, texto: 'Contando de otra forma: primero el capitán ($n$) y la suplente ($n$). Faltan $n - 1$ miembros, elegidos entre los $2n - 2$ que quedan: $\\binom{2n-2}{n-1}$.' },
    { dur: 3000, texto: 'Las dos cuentas cuentan lo mismo, así que $\\sum_{k} \\binom{n}{k}^2 k^2 = \\binom{2n-2}{n-1}\\, n^2$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const xs = filaX(4, 300, 70), xm = filaX(4, 800, 70);
    P.push(rotulo(300, 40, 'hombres', VIOLETA)); P.push(rotulo(800, 40, 'mujeres', ROSA));
    // ejemplo con n = 4: comité = hombres 0, 1, 2 (capitán 1) + mujer 3; suplente = mujer 0
    const dentroH = [true, true, true, false], dentroM = [false, false, false, true];
    xs.forEach((x, i) => persona(P, x, 110, VIOLETA, 1, { dentro: paso === 0 ? true : dentroH[i], lider: paso !== 0 && i === 1, letra: `H${i + 1}` }));
    xm.forEach((x, i) => persona(P, x, 110, ROSA, 1, { dentro: paso === 0 ? true : dentroM[i], letra: `M${i + 1}` }));
    if (paso >= 1) P.push(circulo(xm[0], 110, 24, { color: CIAN, ancho: 2.5, alfa: 0.9, brillo: 12 }));
    if (paso === 0) {
      P.push(texto(550, 220, 'comité de n con un capitán hombre · suplente: una mujer de fuera', { tam: 18, color: ORO, alfa: ev(q(0), 0.3, 0.8) }));
      return P;
    }
    if (paso === 1) {
      P.push(formula(550, 230, R`\underbrace{\binom{n}{k}}_{\text{hombres}}\cdot\underbrace{k}_{\text{capitán}}\cdot\underbrace{\binom{n}{n-k}}_{\text{mujeres}}\cdot\underbrace{k}_{\text{suplente}}`, 'izq', ev(q(1), 0.1, 0.5), { tam: 26 }));
      P.push(formula(550, 360, R`\sum_{k=1}^{n} \binom{n}{k}^2 k^2`, 'izq2', ev(q(1), 0.6, 1), { tam: 28 }));
      return P;
    }
    if (paso === 2) {
      P.push(formula(550, 230, R`\underbrace{n}_{\text{capitán}}\cdot\underbrace{n}_{\text{suplente}}\cdot\underbrace{\binom{2n-2}{n-1}}_{\text{el resto del comité}}`, 'der', ev(q(2), 0.1, 0.5), { tam: 26 }));
      P.push(texto(550, 360, 'con n = 4: H1 H3 M4 salen de los 6 restantes (H1 H3 H4 M2 M3 M4)', { tam: 16, color: GRIS, alfa: ev(q(2), 0.6, 1) }));
      return P;
    }
    P.push(formula(550, 280, R`\sum_{k=1}^{n} \binom{n}{k}^2 k^2 = \binom{2n-2}{n-1}\, n^2`, 'iden', ev(q(3), 0.1, 0.6), { tam: 32 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. listas ternarias sin 012
const lista = (P, s, x, y, a, { marca = true, tam = 34 } = {}) => {
  const i = marca ? s.indexOf('012') : -1;
  [...s].forEach((c, j) => {
    const en = i >= 0 && j >= i && j < i + 3;
    P.push(caja(x + j * (tam + 6), y, tam, tam, { color: en ? ROJO : [VIOLETA, CIAN, ORO][+c], radio: 5, alfa: a, alfaRelleno: en ? 0.3 : 0.12 }));
    P.push(texto(x + j * (tam + 6) + tam / 2, y + tam / 2, c, { tam: tam * 0.5, color: BLANCO, alfa: a, mono: true }));
  });
};
export const vis4 = {
  id: 'e25-vis4', W: 1100, H: 440,
  pasos: [
    { dur: 3000, texto: 'Listas de largo $n$ con los símbolos 0, 1 y 2. Con $n = 5$, unas cuantas.' },
    { dur: 3000, texto: 'Las que tienen los tres símbolos <span class="rj">0 1 2 seguidos y en ese orden</span> no valen. 0 2 1 o 0 1 1 2 sí valen: no son la sublista consecutiva 012.' },
    { dur: 2600, texto: 'Se pide una recurrencia: cómo sale el número de listas buenas de largo $n$ a partir de las de largos menores.' },
  ],
  primitivas({ q, paso }) {
    const P = [], L = ['20112', '01200', '10210', '22012', '00110', '01201'];
    L.forEach((s, r) => {
      const malo = s.includes('012'), a = cascada(q(0), r, 6, 0, 0.8) * (paso >= 1 && malo ? 1 : 1);
      lista(P, s, 180 + (r % 2) * 440, 60 + Math.floor(r / 2) * 90, a, { marca: paso >= 1 });
      if (paso >= 1) P.push(texto(180 + (r % 2) * 440 + 230, 77 + Math.floor(r / 2) * 90, malo ? '✗' : '✓', { tam: 24, color: malo ? ROJO : CIAN, alfa: ev(q(1), 0.3, 0.7) }));
    });
    if (paso === 2) P.push(formula(550, 370, R`a_n = \;?\quad(a_{n-1},\ a_{n-2},\ \ldots)`, 'pide', ev(q(2), 0.2, 0.6), { tam: 26 }));
    return P;
  },
};

export const anim4 = {
  id: 'e25-anim4', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Sea $a_n$ el número de listas buenas de largo $n$. Al quitar el último símbolo de una buena queda una buena de largo $n - 1$.' },
    { dur: 3600, texto: 'Al revés, a una buena de largo $n - 1$ se le puede añadir cualquiera de 3 símbolos: $3a_{n-1}$ listas. Pero algunas se estropean.' },
    { dur: 4200, texto: 'Se estropea solo si el 012 aparece <b>al final</b>. Las estropeadas son «una buena de largo $n - 3$» seguida de 012: hay $a_{n-3}$.' },
    { dur: 4000, texto: '¿Seguro que la parte de delante es buena? Un 012 no puede montarse sobre el 012 final (ningún final de 012 es un principio de 012), así que estaría entero dentro de la parte de delante.' },
    { dur: 3600, texto: '$a_n = 3a_{n-1} - a_{n-3}$, con $a_0 = 1$, $a_1 = 3$, $a_2 = 9$: 26, 75, 216, 622, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { lista(P, '21001', 360, 150, ev(q(0), 0, 0.4)); P.push(caja(555, 140, 54, 54, { color: GRIS, radio: 6, alfa: ev(q(0), 0.4, 0.8) })); P.push(texto(550, 260, 'buena de largo n − 1 + un símbolo', { tam: 18, color: CIAN, alfa: ev(q(0), 0.5, 0.9) })); return P; }
    if (paso === 1) {
      ['0', '1', '2'].forEach((c, r) => lista(P, '2101' + c, 380, 80 + r * 80, cascada(q(1), r, 3, 0, 0.7), { marca: false }));
      P.push(texto(550, 360, '3 · a₍ₙ₋₁₎', { tam: 22, color: ORO, alfa: ev(q(1), 0.6, 1) }));
      return P;
    }
    if (paso === 2) {
      lista(P, '21012', 360, 110, ev(q(2), 0, 0.4));
      P.push(caja(352, 100, 120 + 6, 56, { color: CIAN, radio: 8, alfa: ev(q(2), 0.4, 0.7), alfaRelleno: 0.04 }));
      P.push(texto(415, 190, 'buena de largo n − 3', { tam: 15, color: CIAN, alfa: ev(q(2), 0.4, 0.7) }));
      P.push(texto(560, 190, '012', { tam: 15, color: ROJO, alfa: ev(q(2), 0.4, 0.7) }));
      P.push(formula(550, 300, R`\#\{\text{estropeadas}\} = a_{n-3}`, 'est', ev(q(2), 0.6, 1), { tam: 26 }));
      return P;
    }
    if (paso === 3) {
      P.push(texto(550, 60, '¿podría un 012 solaparse con el 012 final?', { tam: 18, color: BLANCO }));
      lista(P, '012', 400, 120, ev(q(3), 0, 0.3), { marca: false });
      lista(P, '012', 440, 170, ev(q(3), 0.2, 0.5), { marca: false });
      P.push(texto(700, 155, 'desplazado 1: el 1 tendría que ser 0', { tam: 15, color: ROJO, ancla: 'l', alfa: ev(q(3), 0.3, 0.6) }));
      lista(P, '012', 400, 250, ev(q(3), 0.4, 0.7), { marca: false });
      lista(P, '012', 480, 300, ev(q(3), 0.5, 0.8), { marca: false });
      P.push(texto(700, 285, 'desplazado 2: el 2 tendría que ser 0', { tam: 15, color: ROJO, ancla: 'l', alfa: ev(q(3), 0.6, 0.9) }));
      P.push(texto(550, 420, 'ningún final de 012 es un principio de 012', { tam: 18, color: CIAN, alfa: ev(q(3), 0.8, 1) }));
      return P;
    }
    P.push(formula(550, 150, R`a_n = 3a_{n-1} - a_{n-3}`, 'rec', ev(q(4), 0, 0.4), { tam: 34 }));
    [1, 3, 9, 26, 75, 216, 622].forEach((v, i) => P.push(orbe(filaX(7, 550, 120)[i], 300, String(v), { r: 30, color: i < 3 ? CIAN : ORO, alfa: cascada(q(4), i, 7, 0.3, 1), tamLetra: 16 })));
    filaX(7, 550, 120).forEach((x, i) => P.push(formula(x, 360, R`a_{${i}}`, `ai${i}`, cascada(q(4), i, 7, 0.3, 1), { tam: 18, color: GRIS })));
    return P;
  },
};

// ---------------------------------------------------------------- 5. los parques
const serie = (i, dias) => { const v = [i, i + 1]; while (v.length < dias) v.push(2 * v[v.length - 2] - v[v.length - 1]); return v; };
export const vis5 = {
  id: 'e25-vis5', W: 1100, H: 440,
  pasos: [
    { dur: 3400, texto: 'El parque número $i$ tiene $i$ visitantes el 1 de enero y $i + 1$ el 2. Desde el 3: el doble de antes de ayer menos el de ayer. El parque 7: 7, 8, $2 \\cdot 7 - 8 = 6$, …' },
    { dur: 3800, texto: 'Las cifras van y vuelven cada vez más lejos. Así siguen tres parques durante los primeros días. (La regla da cifras <span class="rj">negativas</span> algunos días; el examen no lo tiene en cuenta, y el día que se pregunta sale positivo.)' },
    { dur: 2800, texto: 'Se pide el total de los 500 parques el 31 de diciembre de 2024. 2024 es bisiesto: es el día 366.' },
  ],
  primitivas({ q, paso }) {
    const P = [], dias = 8;
    P.push(rotulo(150, 40, 'día', GRIS));
    for (let d = 0; d < dias; d++) P.push(texto(260 + d * 100, 40, String(d + 1), { tam: 15, color: GRIS }));
    const parques = paso === 0 ? [7] : [1, 7, 20];
    parques.forEach((i, r) => {
      const v = serie(i, dias), y = 100 + r * 70;
      P.push(texto(150, y, `parque ${i}`, { tam: 16, color: [CIAN, ORO, VIOLETA][r], alfa: paso === 0 || i === 7 ? 1 : ev(q(1), 0, 0.4) }));
      v.forEach((x, d) => { if (paso === 0 && d > 2) return; P.push(texto(260 + d * 100, y, String(x), { tam: 18, color: x < 0 ? ROJO : BLANCO, alfa: paso === 0 ? cascada(q(0), d, 3, 0.1, 0.9) : paso === 1 && i !== 7 ? cascada(q(1), d, dias, 0, 0.9) : 1, mono: true })); });
    });
    if (paso === 2) P.push(formula(550, 360, R`\text{total del día 366} = x_{366}(1) + x_{366}(2) + \cdots + x_{366}(500)`, 'tot', ev(q(2), 0.2, 0.6), { tam: 22 }));
    return P;
  },
};

export const anim5 = {
  id: 'e25-anim5', W: 1100, H: 520,
  pasos: [
    { dur: 3800, texto: 'En vez de las cifras, mira <b>cuánto cambian</b> de un día al siguiente. Parque 7: de 7 a 8 sube 1; de 8 a 6 baja 2; de 6 a 10 sube 4…' },
    { dur: 3800, texto: 'Siempre el cambio de hoy es $-2$ veces el de ayer: $x_n - x_{n-1} = 2x_{n-2} - 2x_{n-1} = -2\\,(x_{n-1} - x_{n-2})$. Y el primer cambio es 1, en todos los parques.' },
    { dur: 3800, texto: 'Las cifras del día $n$ son la del día 1 más todos los cambios: $x_n = i + 1 - 2 + 4 - \\cdots + (-2)^{n-2} = i + \\frac{1 - (-2)^{n-1}}{3}$, suma geométrica.' },
    { dur: 3600, texto: 'Día 366: $(-2)^{365} = -2^{365}$, así que el parque $i$ recibe $i + \\frac{2^{365} + 1}{3}$ visitantes (entero: $2 \\equiv -1 \\pmod 3$).' },
    { dur: 3600, texto: 'Sumando $i = 1, \\ldots, 500$: $\\frac{500 \\cdot 501}{2} + 500 \\cdot \\frac{2^{365} + 1}{3}$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], v = serie(7, 7), X = (d) => 180 + d * 125;
    if (paso <= 1) {
      v.forEach((x, d) => P.push(orbe(X(d), 110, String(x), { r: 26, color: ORO, alfa: 1, tamLetra: 15 })));
      for (let d = 1; d < v.length; d++) {
        const c = v[d] - v[d - 1], a = paso === 0 ? cascada(q(0), d, 7, 0, 0.9) : 1;
        P.push(texto((X(d) + X(d - 1)) / 2, 175, c > 0 ? `+${c}` : String(c), { tam: 18, color: c > 0 ? CIAN : ROSA, alfa: a }));
        if (paso === 1 && d > 1) P.push(texto((X(d) + X(d - 2)) / 2 + 62, 215, '× (−2)', { tam: 13, color: VIOLETA, alfa: ev(q(1), 0.2 + d * 0.08, 0.5 + d * 0.08) }));
      }
      if (paso === 1) P.push(formula(550, 330, R`x_n - x_{n-1} = -2\,(x_{n-1} - x_{n-2})`, 'dif', ev(q(1), 0.5, 0.9), { tam: 26 }));
      return P;
    }
    if (paso === 2) {
      P.push(formula(550, 120, R`x_n = i + \underbrace{1 - 2 + 4 - \cdots + (-2)^{n-2}}_{\text{cambios}}`, 'tel', ev(q(2), 0, 0.4), { tam: 26 }));
      P.push(formula(550, 260, R`x_n = i + \frac{1 - (-2)^{n-1}}{3}`, 'geo', ev(q(2), 0.4, 0.8), { tam: 30, color: CIAN }));
      P.push(texto(550, 360, 'comprobación, parque 7, día 5:  7 + (1 − 16) ⁄ 3 = 2  ✓', { tam: 17, color: GRIS, alfa: ev(q(2), 0.7, 1) }));
      return P;
    }
    if (paso === 3) {
      P.push(formula(550, 160, R`x_{366} = i + \frac{1 - (-2)^{365}}{3} = i + \frac{2^{365} + 1}{3}`, 'd366', ev(q(3), 0, 0.5), { tam: 28 }));
      P.push(formula(550, 290, R`2^{365} + 1 \equiv (-1)^{365} + 1 = 0 \pmod 3`, 'ent', ev(q(3), 0.5, 0.9), { tam: 22, color: CIAN }));
      return P;
    }
    P.push(formula(550, 170, R`\sum_{i=1}^{500} \left(i + \frac{2^{365} + 1}{3}\right) = 125\,250 + 500 \cdot \frac{2^{365} + 1}{3}`, 'sum', ev(q(4), 0, 0.5), { tam: 26 }));
    P.push(texto(550, 300, 'un número de 113 cifras', { tam: 18, color: GRIS, alfa: ev(q(4), 0.6, 1) }));
    return P;
  },
};
