// Película 9-1 · Inclusión-exclusión: cada estudiante recibe una chapa por cada vez que se le cuenta. Los de la
// intersección llevan dos; restar es despegar la chapa que sobra. Los que no llevan ninguna se van a la fiesta.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const N = 200, SOLO_A = 26, SOLO_E = 116, DOS = 24, FUERA = 34;
const azar = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// Dos discos con el área proporcional a su tamaño, separados lo justo para que la lente mida lo que miden los 24.
const RA = 132, U = (Math.PI * RA * RA) / 50, RE = Math.sqrt((140 * U) / Math.PI);
const lente = (d) => { const a = Math.acos(clamp((d * d + RA * RA - RE * RE) / (2 * d * RA), -1, 1)), b = Math.acos(clamp((d * d + RE * RE - RA * RA) / (2 * d * RE), -1, 1)); return RA * RA * (a - Math.sin(2 * a) / 2) + RE * RE * (b - Math.sin(2 * b) / 2); };
const D = (() => { let a = RE - RA + 1, b = RE + RA - 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (lente(m) > DOS * U) a = m; else b = m; } return (a + b) / 2; })();
const A = { x: 180, y: 325, r: RA }, E = { x: 180 + D, y: 325, r: RE };
const en = (c, x, y, m = 0) => Math.hypot(x - c.x, y - c.y) < c.r - m, lejos = (c, x, y, m) => Math.hypot(x - c.x, y - c.y) > c.r + m;
/** n puntos repartidos por igual en una región: la red triangular más ancha en la que caben. */
function reparte(n, vale, [x0, y0, x1, y1]) {
  const red = (s) => { const L = []; let f = 0; for (let y = y0; y <= y1; y += s * 0.866, f++) for (let x = x0 + (f % 2 ? s / 2 : 0); x <= x1; x += s) if (vale(x, y)) L.push([x, y]); return L; };
  let s = 140; while (red(s).length < n) s -= 0.5; const L = red(s), cx = L.reduce((a, p) => a + p[0], 0) / L.length, cy = L.reduce((a, p) => a + p[1], 0) / L.length; return L.sort((p, q) => Math.hypot(p[0] - cx, p[1] - cy) - Math.hypot(q[0] - cx, q[1] - cy)).slice(0, n);
}
const caja = [30, 60, 690, 590], M = 12;
const GENTE = (() => {
  const z = [...reparte(SOLO_A, (x, y) => en(A, x, y, M) && lejos(E, x, y, M), caja).map((p) => ({ p, a: 1, e: 0 })), ...reparte(DOS, (x, y) => en(A, x, y, M) && en(E, x, y, M), caja).map((p) => ({ p, a: 1, e: 1 })), ...reparte(SOLO_E, (x, y) => en(E, x, y, M) && lejos(A, x, y, M), caja).map((p) => ({ p, a: 0, e: 1 })), ...reparte(FUERA, (x, y) => lejos(A, x, y, 20) && lejos(E, x, y, 20) && !(y < 190 && x < 250 && y > 130) && !(y < 105 && x > 290 && x < 520) && !(y > 535 && x > 190 && x < 380), caja).map((p) => ({ p, a: 0, e: 0 }))];
  const orden = z.map((_, i) => i).sort((i, j) => azar(i) - azar(j)); orden.forEach((i, k) => { z[i].fila = [70 + (k % 25) * 35.8, 148 + Math.floor(k / 25) * 35]; z[i].s = azar(i, 1); }); return z;
})();
const PUERTA = [845, 455];

function puerta(ctx, x, y, abre, a, t) {
  if (a <= 0) return; const w = 92, h = 168, y0 = y - h / 2; brillo(ctx, x, y, 190, COL.oro, 0.4 * abre * a);
  for (let i = 0; i < 9; i++) { const b = (i / 9) * TAU + t * 0.25; ctx.strokeStyle = rgba(COL.oro, 0.13 * abre * a); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * 60, y + Math.sin(b) * 90); ctx.lineTo(x + Math.cos(b) * 135, y + Math.sin(b) * 135); ctx.stroke(); }
  ctx.fillStyle = rgba(mezcla(COL.tinta, COL.oro, 0.12 + 0.78 * abre), a); ctx.fillRect(x - w / 2, y0, w, h); ctx.strokeStyle = rgba(COL.oro, a); ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, y0, w, h);
  const q = w * (1 - 0.72 * abre), dy = 16 * abre; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.oro, 0.26), a); ctx.beginPath(); ctx.moveTo(x - w / 2, y0); ctx.lineTo(x - w / 2 + q, y0 + dy); ctx.lineTo(x - w / 2 + q, y0 + h - dy * 0.2); ctx.lineTo(x - w / 2, y0 + h); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = rgba(COL.oro, a); ctx.beginPath(); ctx.arc(x - w / 2 + q - 9, y + 6, 4, 0, TAU); ctx.fill();
}
const chapa = (ctx, x, y, c, a, r = 5) => { if (a <= 0) return; ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(COL.tinta, a); ctx.lineWidth = 1.4; ctx.stroke(); };
const cuandoA = (g) => clamp((g.p[0] - (A.x - RA)) / (2 * RA)) * 0.8, cuandoE = (g) => clamp((g.p[0] - (E.x - RE)) / (2 * RE)) * 0.8;

export default {
  W: 1000, H: 620,
  descripcion: '200 estudiantes: cada uno recibe una chapa por cada curso en el que está; a los 24 que están en dos se les despega una, y los 34 sin chapa se van a la fiesta.',
  estado: () => ({ entra: 0, coloca: 0, campos: 0, chA: 0, chE: 0, dobles: 0, cae: 0, sale: 0, poster: 0, C: null, E: null, T: [1, 1, 1, 0, 0, 0, 0], toma: null }),
  leyendas: {
    'Gancho': '200 estudiantes, y una fiesta esta noche. Solo pueden ir los que <b>no</b> tienen examen mañana, ni de Discreta ni de Economía.',
    'Campos': '<span class="v">50</span> toman Discreta y <span class="c">140</span>, Economía. Pero <b>24</b> toman las dos: están dentro de los dos campos a la vez.',
    'El giro': 'Se reparte una chapa por curso: $50 + 140 = 190$ chapas. Los 24 del medio llevan <span class="r">dos</span>: se han contado dos veces. Restar la intersección es <b>despegarles la segunda</b>.',
    'La fiesta': 'Ahora cada chapa es un estudiante: hay 166 con examen. Los $200 - 166 =$ <span class="o">34</span> que no llevan ninguna se van a la fiesta.',
    'Póster': 'Sumar los conjuntos y restar lo que se contó de más: $|A_1 \\cup A_2| = |A_1| + |A_2| - |A_1 \\cap A_2|$.',
  },
  leyendaTocar: 'Tres campos. Arrastra los campos y a los estudiantes; haz clic en un término de abajo para sumarlo o quitarlo. El número de cada estudiante es cuántas veces se le está contando.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 2.2, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Campos').to(st, { coloca: 1, duration: 3.2, ease: 'none' }).to(st, { campos: 1, duration: 1.6 }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { chA: 1, duration: 2.6, ease: 'none' }).to(st, { chE: 1, duration: 3.2, ease: 'none' }).to(st, { dobles: 1, duration: 0.8 }).to({}, { duration: 1.8 }).to(st, { cae: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('La fiesta').to(st, { sale: 1, duration: 6, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster), ca = suave(st.campos);
    for (const [c, col, nom, n, x, y] of [[A, COL.violeta, 'Discreta', 50, 135, 172], [E, COL.cian, 'Economía', 140, E.x, 88]]) { if (ca <= 0) break; ctx.fillStyle = rgba(col, 0.09 * ca); ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(col, 0.9 * ca); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, -Math.PI / 2, -Math.PI / 2 + TAU * ca); ctx.stroke(); rotuloColores(ctx, [[`${nom} `, col], [n, COL.texto]], x, y, 22, 700, ca, 'center'); }
    const medio = (E.x - RE + A.x + RA) / 2; if (ca > 0) { const al = ca * (1 - st.dobles + st.dobles * clamp(st.cae * 3 - 2)); ctx.strokeStyle = rgba(COL.texto, 0.45 * ca); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(medio, 452); ctx.lineTo(medio, 556); ctx.stroke(); rotulo(ctx, '24 en los dos', medio, 578, COL.texto, 18, 'center', 600, al); rotulo(ctx, '24 llevan dos', medio, 578, COL.rosa, 18, 'center', 700, ca * clamp(st.dobles * 2 - 1) * clamp(1 - st.cae * 3)); }
    // --- la puerta
    const abre = lerp(0.16 + 0.05 * Math.sin(t * 2), 1, suave(clamp(st.sale * 5))) * lerp(1, 0.55, po); puerta(ctx, lerp(500, PUERTA[0], cubica(st.coloca)), lerp(515, PUERTA[1], cubica(st.coloca)), abre, st.entra, t);
    if (st.entra > 0 && st.coloca < 0.15) rotulo(ctx, '200 estudiantes: ¿cuántos van a la fiesta?', 500, 92, COL.oro, 27, 'center', 600, clamp(st.entra * 3 - 2) * (1 - st.coloca / 0.15));
    // --- los estudiantes
    let kf = 0;
    GENTE.forEach((g, i) => {
      const e = clamp(st.entra * 2 - g.s), m = cubica(clamp(st.coloca * 1.7 - g.s * 0.7)); if (e <= 0) return; let x = lerp(g.fila[0], g.p[0], m), y = lerp(g.fila[1], g.p[1], m) + Math.sin(t * 1.6 + i) * 1.2, a = e, r = 7.5; const libre = !g.a && !g.e; let col = COL.gris;
      if (libre) { const k = kf++, v = clamp(st.sale * 2.2 - 0.15 - (k / FUERA) * 1.05), u = suave(clamp(st.sale * 6)); col = mezcla(COL.gris, COL.oro, u); if (u > 0) brillo(ctx, x, y, 22, COL.oro, 0.4 * u * (1 - v)); if (v > 0) { const w = suave(v), salto = Math.abs(Math.sin(v * Math.PI * 7)) * 26 * (1 - v); x = lerp(g.p[0], PUERTA[0] + 16, w); y = lerp(g.p[1], PUERTA[1] + 40, w) - salto; a = 1 - clamp(v * 8 - 7); r = 8.5; } else if (u > 0) y -= Math.abs(Math.sin(t * 5 + i)) * 7 * u; }
      ctx.fillStyle = rgba(mezcla(COL.tinta, col, libre ? 0.9 : 0.55), a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      const cA = g.a ? clamp((st.chA - cuandoA(g)) * 6) : 0, cE = g.e ? clamp((st.chE - cuandoE(g)) * 6) : 0, dos = g.a && g.e; if (dos && st.dobles > 0) { const p = st.dobles * (1 - clamp(st.cae * 3)); ctx.strokeStyle = rgba(COL.rosa, p); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 3, 14 + Math.sin(t * 5) * 1.5, 0, TAU); ctx.stroke(); }
      if (cA > 0) chapa(ctx, x + (g.e ? -5 : 0), y - 7 - (1 - cA) * 30, COL.violeta, cA); if (cE > 0) { const v = dos ? clamp(st.cae * 1.8 - g.s * 0.8) : 0, tt = v * 1.15; chapa(ctx, x + (g.a ? 5 : 0) + (g.s - 0.35) * 130 * tt, y - 7 - (1 - cE) * 30 - 150 * tt + 560 * tt * tt, COL.cian, cE * clamp((1 - v) * 4)); }
    });
    // --- la cuenta de chapas
    const nA = GENTE.filter((g) => g.a && st.chA - cuandoA(g) > 1 / 12).length, nE = GENTE.filter((g) => g.e && st.chE - cuandoE(g) > 1 / 12).length, nC = GENTE.filter((g) => g.a && g.e && st.cae * 1.8 - g.s * 0.8 > 0.1).length, al = clamp(st.chA * 5) * re;
    if (al > 0) { rotulo(ctx, 'chapas', 845, 118, COL.gris, 20, 'center', 600, al); rotulo(ctx, nA + nE - nC, 845, 192, COL.texto, 68, 'center', 700, al); rotuloColores(ctx, [[nA, COL.violeta], ...(nE ? [[' + ', COL.gris], [nE, COL.cian]] : []), ...(nC ? [[' − ', COL.gris], [nC, COL.rosa]] : [])], 845, 236, 25, 700, al, 'center'); }
    if (st.sale > 0.2) rotuloColores(ctx, [['200 − 166 = ', COL.texto], ['34', COL.oro]], 845, 318, 27, 700, clamp(st.sale * 5 - 1) * re, 'center');
    if (po > 0) { rotuloColores(ctx, [['|A', COL.oro], ['1', COL.oro, -1], [' ∪ A', COL.oro], ['2', COL.oro, -1], ['| =', COL.oro]], 712, 96, 26, 700, po); rotuloColores(ctx, [['|A', COL.violeta], ['1', COL.violeta, -1], ['|', COL.violeta], [' + ', COL.gris], ['|A', COL.cian], ['2', COL.cian, -1], ['|', COL.cian]], 740, 142, 26, 700, po); rotuloColores(ctx, [['− ', COL.gris], ['|A', COL.rosa], ['1', COL.rosa, -1], [' ∩ A', COL.rosa], ['2', COL.rosa, -1], ['|', COL.rosa]], 740, 188, 26, 700, po); rotulo(ctx, '50 + 140 − 24 = 166', 712, 254, COL.texto, 22, 'left', 600, po); rotuloColores(ctx, [['200 − 166 = ', COL.texto], ['34', COL.oro]], 712, 292, 22, 600, po); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { ...inicio(), T: [1, 1, 1, 0, 0, 0, 0], toma: null }); P.decir('<b>Reto:</b> con estos 10 estudiantes, coloca campos y personas para que la suma ingenua $|A| + |B| + |C|$ se pase <b>lo máximo posible</b>. ¿Cuánto es?'); },
    salir(st) { Object.assign(st, { C: null, E: null, T: [1, 1, 1, 0, 0, 0, 0], toma: null }); },
    abajo(x, y, st, P) {
      if (y > 520) { const i = clamp(Math.floor((x - 22) / 137), 0, 6); st.T[i] = st.T[i] ? 0 : 1; informa(st, P); return; }
      const i = st.E.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 22); if (i >= 0) { st.toma = { e: i }; return; }
      const c = st.C.map((k, q) => [Math.hypot(k.x - x, k.y - y), q]).filter(([d, q]) => d < st.C[q].r).sort((a, b) => a[0] - b[0])[0]; st.toma = c ? { c: c[1], dx: st.C[c[1]].x - x, dy: st.C[c[1]].y - y } : null;
    },
    mover(x, y, st, P, agarrando) { if (!agarrando || !st.toma) return; if (st.toma.e !== undefined) st.E[st.toma.e] = [clamp(x, 24, 660), clamp(y, 24, 490)]; else Object.assign(st.C[st.toma.c], { x: clamp(x + st.toma.dx, 130, 560), y: clamp(y + st.toma.dy, 150, 370) }); },
    arriba(st, P) { if (st.toma) { st.toma = null; informa(st, P); } },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><button type="button" class="sig">siguiente término</button><button type="button" class="tod">los siete</button></div><div class="fila"><button type="button" class="nin">solo la suma</button><button type="button" class="az">repartir al azar</button></div>';
      const p = (T) => { st.T = T; informa(st, P); }; div.querySelector('.sig').addEventListener('click', () => { const i = st.T.indexOf(0); if (i >= 0) st.T[i] = 1; informa(st, P); }); div.querySelector('.tod').addEventListener('click', () => p([1, 1, 1, 1, 1, 1, 1])); div.querySelector('.nin').addEventListener('click', () => p([1, 1, 1, 0, 0, 0, 0]));
      div.querySelector('.az').addEventListener('click', () => { st.E = st.E.map(() => [60 + Math.random() * 560, 50 + Math.random() * 420]); informa(st, P); });
    },
  },
};
const TERM = [[1, 'A'], [2, 'B'], [4, 'C'], [3, 'A∩B'], [5, 'A∩C'], [6, 'B∩C'], [7, 'A∩B∩C']], signo = (i) => (i >= 3 && i < 6 ? -1 : 1), TON = [COL.violeta, COL.cian, mezcla(COL.violeta, COL.texto, 0.75)];
const inicio = () => ({ C: [{ x: 250, y: 200, r: 145 }, { x: 420, y: 200, r: 145 }, { x: 335, y: 335, r: 145 }], E: [[180, 150], [335, 120], [500, 160], [330, 245], [355, 268], [240, 290], [430, 290], [335, 420], [85, 420], [590, 430]] });
const zona = (st, [x, y]) => st.C.reduce((m, c, i) => m | (Math.hypot(c.x - x, c.y - y) < c.r ? 1 << i : 0), 0);
const estudia = (st) => { const Z = st.E.map((e) => zona(st, e)), tam = TERM.map(([m]) => Z.filter((z) => (z & m) === m).length), veces = Z.map((z) => TERM.reduce((s, [m], i) => s + (st.T[i] && (z & m) === m ? signo(i) : 0), 0)); return { Z, tam, veces, union: Z.filter(Boolean).length, suma: tam.reduce((s, v, i) => s + (st.T[i] ? signo(i) * v : 0), 0) }; };
function informa(st, P) {
  const { tam, union, suma } = estudia(st), ing = tam[0] + tam[1] + tam[2], sobra = ing - union, max = 2 * st.E.length;
  if (sobra === max) P.decir(`<b class="o">¡Imposible pasarse más!</b> Los ${st.E.length} están en los tres campos: la suma da ${ing} y solo hay ${union}. A cada uno se le cuenta 3 veces, 2 de más.`);
  else if (st.T.every(Boolean)) P.decir(`Con los siete términos la suma da ${suma}, justo los ${union} que hay en la unión. <b>Todos</b> llevan un 1, estén donde estén.`);
  else if (st.T.join('') === '1110000') P.decir(`La suma ingenua da ${ing} y en la unión hay ${union}: se pasa en <b>${sobra}</b>. El máximo con ${st.E.length} estudiantes aún está más lejos.`);
  else P.decir(`Con esos términos la suma da ${suma}; en la unión hay ${union}. ${suma === union ? 'Coincide el total, pero mira si todos llevan un 1.' : 'Los números en rosa son los que aún se cuentan mal.'}`);
}
function pintarTocar(ctx, st, t) {
  st.C ??= inicio().C; st.E ??= inicio().E; const { Z, tam, veces, union, suma } = estudia(st);
  st.C.forEach((c, i) => { ctx.fillStyle = rgba(TON[i], 0.09); ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(TON[i], st.toma?.c === i ? 1 : 0.75); ctx.lineWidth = st.toma?.c === i ? 4 : 2.2; ctx.stroke(); const [mx, my] = [st.C.reduce((s, k) => s + k.x, 0) / 3, st.C.reduce((s, k) => s + k.y, 0) / 3], d = Math.hypot(c.x - mx, c.y - my) || 1; rotulo(ctx, 'ABC'[i], clamp(c.x + ((c.x - mx) / d) * (c.r + 20), 20, 690), clamp(c.y + ((c.y - my) / d) * (c.r + 20) + 9, 26, 512), TON[i], 27, 'center', 700, 1); });
  st.E.forEach(([x, y], i) => { const v = veces[i], c = !Z[i] ? COL.gris : v === 1 ? COL.oro : COL.rosa; if (Z[i] && v === 1) brillo(ctx, x, y, 34, COL.oro, 0.28 + 0.06 * Math.sin(t * 2 + i)); ctx.fillStyle = rgba(COL.tinta, 1); ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, 1); ctx.lineWidth = 2.6; ctx.stroke(); rotulo(ctx, v < 0 ? `−${-v}` : v, x, y + 6, c, 17, 'center', 700, 1); });
  rotulo(ctx, 'la suma da', 820, 110, COL.gris, 20, 'center', 600, 1); rotulo(ctx, suma < 0 ? `−${-suma}` : suma, 820, 178, suma === union ? COL.oro : COL.rosa, 62, 'center', 700, 1); rotulo(ctx, 'en la unión hay', 820, 240, COL.gris, 20, 'center', 600, 1); rotulo(ctx, union, 820, 308, COL.texto, 62, 'center', 700, 1);
  const ing = tam[0] + tam[1] + tam[2]; rotulo(ctx, 'A + B + C se pasa en', 820, 382, COL.gris, 18, 'center', 600, 1); rotulo(ctx, ing - union, 820, 432, COL.texto, 40, 'center', 700, 1);
  TERM.forEach(([, nom], i) => { const x = 22 + i * 137, on = st.T[i], c = signo(i) > 0 ? COL.cian : COL.rosa; ctx.fillStyle = rgba(c, on ? 0.2 : 0.03); ctx.strokeStyle = rgba(on ? c : COL.gris, on ? 1 : 0.4); ctx.lineWidth = on ? 2.2 : 1.2; ctx.beginPath(); ctx.roundRect(x, 528, 128, 70, 10); ctx.fill(); ctx.stroke(); rotulo(ctx, `${signo(i) > 0 ? '+' : '−'} |${nom}|`, x + 64, 556, on ? COL.texto : COL.gris, 16, 'center', 600, 1); rotulo(ctx, tam[i], x + 64, 586, on ? c : COL.gris, 22, 'center', 700, 1); });
}
