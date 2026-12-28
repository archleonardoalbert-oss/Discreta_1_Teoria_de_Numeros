// Película 11-7 · Diagonalización: la fila de D intenta encajar junto a cada fila de una tabla infinita de luces, y siempre
// choca en la casilla de la diagonal. En «Tócalo», editas la tabla y arrastras tú la fila de D.
import { COL, TAU, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';
import { chispas } from '../../motor/maquina.js';
import { TABLA0, filaD } from './11-7-diagonal.js';
import { tramo, vis } from './piezas.js';

const N = 6, SUB = '₁₂₃₄₅₆₇₈', X = (j) => 250 + j * 104, Y = (i) => 96 + i * 62, YD = 556, BAJO = 54, mas = (i, j) => (i * 7 + j * 11 + i * j * 3) % 5 < 2;
function luz(ctx, para, x, y, a, foco = 0) { if (a <= 0) return; if (para) { brillo(ctx, x, y, 40, COL.oro, 0.55 * a); ctx.fillStyle = rgba(mezcla(COL.oro, COL.texto, 0.25), a); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill(); } else { ctx.strokeStyle = rgba(COL.rosa, 0.75 * a); ctx.lineWidth = 2.6; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.rosa, 0.12), a); ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill(); ctx.stroke(); } if (foco > 0) { ctx.strokeStyle = rgba(COL.texto, foco * a); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.roundRect(x - 30, y - 26, 60, 52, 10); ctx.stroke(); } }
/** La tabla: `sale` ∈ [0, 1] la enciende en diagonal; `inf` dibuja también lo que sigue, desvaneciéndose. */
function tabla(ctx, T, a, { sale = 1, inf = 1, foco = () => 0, fila = -1 } = {}) {
  const C = N + (inf > 0 ? 2 : 0), F = N + (inf > 0 ? 1 : 0); if (fila >= 0) { ctx.fillStyle = rgba(COL.texto, 0.09 * a); ctx.beginPath(); ctx.roundRect(140, Y(fila) - 28, 690, 56, 10); ctx.fill(); }
  for (let j = 0; j < C; j++) rotulo(ctx, `⟨M${SUB[j]}⟩`, X(j), 46, COL.gris, 21, 'center', 600, a * (j < N ? 1 : j > N ? 0 : 0.55 * inf) * clamp(sale * 12 - j)); for (let i = 0; i < F; i++) { const al = a * (i < N ? 1 : 0.4 * inf); rotulo(ctx, `M${SUB[i]}`, 172, Y(i) + 8, i === fila ? COL.texto : COL.gris, 24, 'center', 700, al * clamp(sale * 12 - i)); for (let j = 0; j < C; j++) luz(ctx, i < N && j < N ? T[i][j] : mas(i, j), X(j), Y(i), al * (j < N ? 1 : (0.55 - (j - N) * 0.3) * inf) * clamp(sale * 15 - i - j), foco(i, j)); }
}
/** La fila de D, en su bandeja. `n` es cuántas casillas tiene ya. */
function bandeja(ctx, D, y, a, { n = N, choque = -1, dx = 0, c = COL.violeta } = {}) { ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.22), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.8; ctx.beginPath(); ctx.roundRect(140 + dx, y - 27, 690, 54, 12); ctx.fill(); ctx.stroke(); rotulo(ctx, 'D', 172 + dx, y + 9, COL.texto, 27, 'center', 700, a); D.forEach((v, j) => { if (j < n) luz(ctx, v, X(j) + dx, y, a * clamp(n - j), j === choque ? 1 : 0); }); }
/** Un intento de encajar bajo la fila i, con f ∈ [0, 1]: sube, compara, choca y sale despedida. */
function intento(ctx, T, i, f, a) {
  const D = filaD(T), y1 = Y(i) + BAJO, sube = cubica(tramo(f, 0, 0.42)), cae = tramo(f, 0.66, 1), y = f < 0.66 ? lerp(YD, y1, sube) : lerp(y1, YD, cae * cae), tiem = f > 0.56 && f < 0.72 ? Math.sin(f * 160) * 5 : 0; bandeja(ctx, D, y, a, { choque: f > 0.5 && f < 0.85 ? i : -1, dx: tiem, c: f > 0.54 && f < 0.85 ? COL.rojo : COL.violeta });
  const v = tramo(f, 0.42, 0.54) * (1 - tramo(f, 0.64, 0.7)); if (v > 0) for (let j = 0; j < N; j++) { const ig = D[j] === T[i][j], c = ig ? COL.gris : COL.rojo; ctx.strokeStyle = rgba(c, a * v * (ig ? 0.8 : j === i ? 1 : 0.6)); ctx.lineWidth = j === i ? 5 : 2.6; ctx.beginPath(); ctx.moveTo(X(j), Y(i) + 17); ctx.lineTo(X(j), y1 - 17); ctx.stroke(); } chispas(ctx, X(i), (Y(i) + y1) / 2, tramo(f, 0.54, 0.9), COL.rojo, a);
}

export default {
  W: 1000, H: 620,
  descripcion: 'En una tabla infinita de luces, una fila construida al revés que la diagonal choca con todas las demás, siempre en la casilla diagonal.',
  estado: () => ({ T: TABLA0.map((f) => [...f]), y: YD, coge: false, choca: -1, ch: 0, toques: 0, casi: false, esc: 0, g: 0, sale: 0, dia: 0, at: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Cada máquina es una cadena, y las cadenas se pueden poner en fila. Así que <b>todas las máquinas</b> están en una lista: la primera, la segunda, la tercera… ¿Puede faltar alguna?',
    'La tabla': 'Fila $i$, columna $j$: ¿se para $M_i$ cuando le das el código de $M_j$? Si se para, <span class="o">luz</span>. Si no, <span class="r">apagada</span>. La tabla no tiene fin; aquí ves una esquina.',
    'La diagonal': 'Bajamos por la <b>diagonal</b>, donde cada máquina recibe su propio código, y apuntamos <b>lo contrario</b>. Eso es exactamente lo que hace $D$.',
    'El giro': '¿Dónde está $D$ en la lista? Probemos. ¿Es la primera? Choca en la columna 1. ¿La segunda? Choca en la 2. <span class="r">Con la fila $i$ choca siempre en la columna $i$</span>.',
    'Póster': '$D$ no está en la lista de todas las máquinas, así que no es una máquina. Pero con H sería fácil construirla: por eso <b>H no existe</b>. Con esta misma diagonal probó Cantor que los reales no caben en una lista.',
  },
  leyendaTocar: 'Haz clic en las luces para cambiar la tabla. Arrastra la fila de $D$ e intenta encajarla debajo de alguna.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { g: 1, duration: 6.4, ease: 'power1.inOut' })
      .addLabel('La tabla').to(st, { esc: 1, duration: 0.8, ease: 'none' }).to(st, { sale: 1, duration: 4, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('La diagonal').to(st, { dia: 6, duration: 7.4, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('El giro').to(st, { at: 1, duration: 3.4, ease: 'none' }).to(st, { at: 2, duration: 2.8, ease: 'none' }).to(st, { at: 3, duration: 2.1, ease: 'none' }).to(st, { at: 6, duration: 4.6, ease: 'none' }).to({}, { duration: 0.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.6, ease: 'none' }).to({}, { duration: 4 });
  },
  pintar(ctx, st, t, dt) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, dt);
    const e0 = vis(st.esc, 0), e1 = vis(st.esc, 1), T = TABLA0;
    if (e0 > 0) { const g = st.g * 5, sitio = (i) => { const s = 1 / (1 + Math.max(i - g, -0.6) * 0.34); return [890 - 700 * s, 210 * s]; }; for (let i = 46; i >= 0; i--) { const d = i - g; if (d < -0.9) continue; const s = 1 / (1 + Math.max(d, -0.6) * 0.34), al = e0 * clamp(d + 0.9) * clamp(s * 9 - 0.2), x = 890 - 700 * s, y = 330 + 40 * (1 - s), w = 210 * s, h = 250 * s; if (al <= 0.01) continue; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.cian, 0.1), al); ctx.strokeStyle = rgba(COL.cian, al * 0.9); ctx.lineWidth = Math.max(0.8, 3 * s); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 16 * s); ctx.fill(); ctx.stroke(); const tam = Math.round(62 * s), nom = String(i + 1), [xa, wa] = i > 0 && i - 1 - g > -0.9 ? sitio(i - 1) : [-99, 0], izq = Math.max(x - w / 2, xa + wa / 2), libre = x + w / 2 - izq, texto = tam * (0.7 + nom.length * 0.45); if (tam > 13 && libre > texto && x - w / 2 > 6 && y - h / 2 > 6) rotuloColores(ctx, [['M', COL.texto], [nom, COL.texto, -1]], izq + libre / 2, y + tam * 0.3, tam, 700, al * clamp((libre - texto) / 8), 'center'); } rotulo(ctx, '¿están todas?', 660, 120, COL.oro, 36, 'center', 700, e0 * tramo(st.g, 0.6, 0.8)); }
    if (e1 > 0) { const k = Math.floor(st.dia), f = st.dia - k, i = Math.min(5, Math.floor(st.at)), fa = st.at - i, prob = st.at > 0 && st.at < 6, D = filaD(T), p = st.poster; tabla(ctx, T, e1, { sale: st.sale, inf: 1, fila: prob ? i : -1, foco: (a, b) => (a !== b || a > 5 ? 0 : a < k || (a === k && f > 0) ? (a === k ? 1 : prob ? 0.25 : 0.7) : 0) }); rotulo(ctx, '…', X(3) + 52, 516, COL.gris, 34, 'center', 700, e1 * clamp(st.sale * 3 - 2) * (1 - tramo(st.dia, 0, 0.3))); if (st.dia > 0) { if (prob) intento(ctx, T, i, fa, e1); else bandeja(ctx, D, YD, e1 * tramo(st.dia, 0, 0.3), { n: Math.min(6, k + (f > 0.62 ? (f - 0.62) / 0.38 : 0)) }); if (k < 6 && f > 0.3) { const u = cubica(tramo(f, 0.3, 0.8)), al = e1 * (1 - tramo(f, 0.8, 0.95)), xx = X(k), yy = lerp(Y(k), YD, u), giro = tramo(u, 0.2, 0.6); luz(ctx, giro > 0.5 ? D[k] : T[k][k], xx, yy, al * Math.abs(1 - 2 * giro) * (u > 0 ? 1 : 0)); } }
      if (p > 0) { luz(ctx, Math.sin(t * 4) > 0, 890, YD, e1 * p); ctx.strokeStyle = rgba(COL.rojo, e1 * p); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(854, YD - 27, 72, 54, 12); ctx.stroke(); rotulo(ctx, '⟨D⟩', 890, YD - 42, COL.rojo, 23, 'center', 700, e1 * p); rotulo(ctx, '¿?', 956, YD + 10, COL.rojo, 28, 'center', 700, e1 * p); } }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { T: TABLA0.map((f) => [...f]), y: YD, coge: false, choca: -1, ch: 0, toques: 0, casi: false }); P.decir('<b>Reto:</b> cambia la tabla hasta que la fila de $D$ sea igual que alguna fila $M_i$.'); },
    salir(st) { Object.assign(st, { T: TABLA0.map((f) => [...f]), y: YD, coge: false, choca: -1, ch: 0 }); },
    abajo(x, y, st, P) { if (Math.abs(y - st.y) < 30 && x > 130 && x < 840) { st.coge = true; st.choca = -1; return; } const j = Math.round((x - 250) / 104), i = Math.round((y - 96) / 62); if (i < 0 || i >= N || j < 0 || j >= N || Math.abs(x - X(j)) > 34 || Math.abs(y - Y(i)) > 29) return; st.T[i][j] = !st.T[i][j]; st.toques++; const D = filaD(st.T), dif = st.T.map((f) => f.filter((v, c) => v !== D[c]).length), k = dif.indexOf(1); if (i === j && st.casi) P.decir('Has cambiado una casilla de la diagonal… y $D$ ha cambiado con ella. $D$ se construye <b>mirando la diagonal</b>: hagas lo que hagas, ahí será distinta. El reto es imposible, y eso es la demostración.'); else if (k >= 0) { st.casi = true; P.decir(`¡Casi! $M_${k + 1}$ y $D$ ya solo se distinguen en la columna ${k + 1}. Haz clic en esa casilla.`); } },
    mover(x, y, st) { if (st.coge) st.y = clamp(y, 100, YD); },
    arriba(st, P) { if (!st.coge) return; st.coge = false; const i = Math.round((st.y - BAJO - 96) / 62); if (i < 0 || i >= N || st.y > Y(N - 1) + BAJO + 30) return; st.choca = i; st.ch = 0; st.y = Y(i) + BAJO; const D = filaD(st.T), L = D.map((v, j) => (v !== st.T[i][j] ? j + 1 : 0)).filter(Boolean); P.decir(L.length === 1 ? `No es $M_${i + 1}$: chocan en la columna ${L[0]}, la de la diagonal.` : `No es $M_${i + 1}$: chocan en las columnas ${L.slice(0, -1).join(', ')} y ${L.at(-1)}. La ${i + 1} es la de la diagonal.`); },
    panel(div, st) { div.innerHTML = '<div class="fila"><button type="button" data-t="0">la de antes</button><button type="button" data-t="1">al azar</button></div><div class="fila"><button type="button" data-t="2">todas paran</button><button type="button" data-t="3">ninguna para</button></div>'; div.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { const k = +b.dataset.t; st.T = TABLA0.map((f) => f.map((v) => (k === 0 ? v : k === 1 ? Math.random() < 0.5 : k === 2))); st.casi = false; })); },
  },
};
function pintarTocar(ctx, st, dt) {
  const D = filaD(st.T), i = st.choca; tabla(ctx, st.T, 1, { inf: 0, fila: i, foco: (a, b) => (a === b ? 0.45 : 0) }); st.T.forEach((f, k) => { const n = f.filter((v, j) => v !== D[j]).length; rotuloColores(ctx, [['≠ en ', COL.gris], [n, n === 1 ? COL.oro : COL.texto]], 852, Y(k) + 8, 22, 700, 1, 'left'); }); if (i >= 0) { st.ch = Math.min(1, st.ch + Math.min(dt, 0.05) * 0.55); const v = 1 - tramo(st.ch, 0.6, 0.75); bandeja(ctx, D, st.y, 1, { choque: v > 0 ? i : -1, dx: st.ch < 0.25 ? Math.sin(st.ch * 200) * 4 : 0, c: v > 0 ? COL.rojo : COL.violeta }); if (v > 0) D.forEach((d, j) => { const ig = d === st.T[i][j]; ctx.strokeStyle = rgba(ig ? COL.gris : COL.rojo, v); ctx.lineWidth = ig ? 2.4 : 4.5; ctx.beginPath(); ctx.moveTo(X(j), Y(i) + 17); ctx.lineTo(X(j), Y(i) + BAJO - 17); ctx.stroke(); if (!ig) chispas(ctx, X(j), Y(i) + 27, tramo(st.ch, 0, 0.6), COL.rojo, 1); }); if (st.ch >= 1) { st.choca = -1; } } else { if (!st.coge) st.y += (YD - st.y) * Math.min(1, dt * 7); bandeja(ctx, D, st.y, 1); }
}
