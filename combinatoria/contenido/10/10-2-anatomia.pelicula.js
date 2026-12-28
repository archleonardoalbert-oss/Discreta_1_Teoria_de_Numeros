// Película 10-2 · Anatomía de la máquina: de una persona con lápiz a un plano de ingeniería. El ojo se vuelve cabezal, la
// hoja cinta y el estado de ánimo una lámpara; las piezas encajan y la máquina arranca.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';
import { cabezal, cinta, momento, nombre } from '../../motor/maquina.js';

// La máquina de la demostración: aplica δ(q₃, a) = (q₇, b, D) y otra regla que la devuelve a q₃, hasta acabar la entrada.
const M = { id: 'tictac', cintas: 1, blanco: '∗', inicial: 'q3', finales: ['q7'], estilo: 'ID', alfabeto: 'ab', delta: { 'q3|a': ['q7', 'b', 1], 'q7|a': ['q3', 'a', 1], 'q3|b': ['q3', 'b', 1], 'q7|b': ['q7', 'b', 1] } }, W0 = 'aaaaa';
const ANIMO = { q3: COL.violeta, q7: COL.cian }, animo = (q) => ANIMO[q] ?? mezcla(COL.violeta, COL.cian, 0.5);
const PIEZAS = [['cinta', 'la hoja', 'Γ, con el blanco B'], ['cabezal', 'el ojo y el lápiz', 'lee, escribe y se mueve'], ['control', 'el estado de ánimo', 'Q, empieza en q₀'], ['reglas', 'lo que sabe hacer', 'δ']];

function plano(ctx, a) { if (a <= 0) return; ctx.strokeStyle = rgba(COL.cian, 0.055 * a); ctx.lineWidth = 1; for (let x = 20; x < 1000; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 620); ctx.stroke(); } for (let y = 20; y < 620; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke(); } ctx.strokeStyle = rgba(COL.cian, 0.4 * a); ctx.lineWidth = 1.6; for (const [x, y, sx, sy] of [[22, 22, 1, 1], [978, 22, -1, 1], [22, 598, 1, -1], [978, 598, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + sx * 26, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * 26); ctx.stroke(); } }
/** La lámpara del control: una bombilla con el color del estado. */
function lampara(ctx, x, y, q, c, a, e = 1) { if (a <= 0) return; brillo(ctx, x, y, 110 * e, c, 0.45 * a); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.4), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 38 * e, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x - 16 * e, y + 38 * e, 32 * e, 15 * e, 4); ctx.fill(); ctx.stroke(); rotulo(ctx, nombre(q), x, y + 11 * e, COL.texto, Math.round(32 * e), 'center', 700, a); }
function libro(ctx, x, y, a, luz = -1, e = 1) { if (a <= 0) return; const L = [['q₃', 'a', 'q₇', 'b', 'D'], ['q₇', 'a', 'q₃', 'a', 'D']], w = 252 * e, h = 112 * e; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.violeta, 0.13), a); ctx.strokeStyle = rgba(COL.violeta, a); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 10); ctx.fill(); ctx.stroke(); L.forEach(([q, s, p, r, m], i) => { const yy = y + (i ? 34 : -12) * e, on = i === luz; if (on) { ctx.fillStyle = rgba(COL.texto, 0.14 * a); ctx.fillRect(x - w / 2 + 6, yy - 24 * e, w - 12, 35 * e); } rotuloColores(ctx, [['δ(', COL.gris], [q, COL.violeta], [', ', COL.gris], [s, COL.texto], [') = (', COL.gris], [p, COL.cian], [`, ${r}, ${m})`, COL.texto]], x, yy, Math.round(19 * e), 600, a * (luz >= 0 && !on ? 0.4 : 1), 'center'); }); }
/** La persona que calcula: cabeza, hombros, brazo con lápiz y un globo con su estado de ánimo. */
function persona(ctx, x, y, mx, my, a, c, t, q) {
  if (a <= 0) return; ctx.strokeStyle = rgba(COL.texto, a); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.violeta, 0.22), a); ctx.beginPath(); ctx.moveTo(x - 92, y + 190); ctx.quadraticCurveTo(x - 90, y + 76, x, y + 72); ctx.quadraticCurveTo(x + 90, y + 76, x + 92, y + 190); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 58, 0, TAU); ctx.fill(); ctx.stroke();
  const d = Math.atan2(my - y, mx - x), px = Math.cos(d) * 6, py = Math.sin(d) * 6, par = Math.sin(t * 0.9) > 0.985 ? 0.15 : 1; for (const s of [-1, 1]) { ctx.fillStyle = rgba(COL.texto, a); ctx.beginPath(); ctx.ellipse(x + s * 21, y - 4, 12, 12 * par, 0, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(COL.tinta, a); ctx.beginPath(); ctx.arc(x + s * 21 + px, y - 4 + py * par, 5.5 * par, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = rgba(COL.texto, 0.12 * a); ctx.lineWidth = 3; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.moveTo(x + px * 3, y + 14); ctx.lineTo(mx, my - 40); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = rgba(COL.texto, a); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x + 66, y + 118); ctx.quadraticCurveTo(x + 150, y + 150, mx + 40, my - 58); ctx.stroke(); ctx.strokeStyle = rgba(COL.oro, a); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(mx + 46, my - 66); ctx.lineTo(mx + 14, my - 16); ctx.stroke(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  for (const [i, r] of [[0, 6], [1, 10]]) { ctx.fillStyle = rgba(c, 0.8 * a); ctx.beginPath(); ctx.arc(x - 58 - i * 20, y - 58 - i * 18, r, 0, TAU); ctx.fill(); } lampara(ctx, x - 132, y - 128, q, c, a, 1.05);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una persona que calcula a lápiz se convierte en una máquina: la hoja pasa a ser cinta, el ojo cabezal y el estado de ánimo una lámpara, y las piezas encajan y arrancan.',
  estado: () => ({ q: 'q7', s: 'b', m: 1, cinta: null, est: 'q3', cab: 0, parada: false, mira: -1, entra: 0, piensa: 0, des: 0, junta: 0, marcha: 0, regla: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Alguien calcula a lápiz. Mira <b>un</b> símbolo, piensa, escribe, y mira el de al lado. Una y otra vez. ¿Qué es lo mínimo que hace falta para imitar eso?',
    'Despiece': 'Cuatro piezas. La hoja es una <span class="c">cinta</span> sin fin. El ojo y el lápiz, un <b>cabezal</b>. El estado de ánimo, un <span class="v">control</span> con unos pocos estados. Y lo que sabe hacer, unas <b>reglas</b>.',
    'El giro': 'Se juntan, y la máquina <b>arranca</b>: lee, escribe, cambia la lámpara, se mueve. Lee, escribe, cambia, se mueve. Nada más.',
    'Una regla': '$\\delta(q_3, a) = (q_7, b, D)$: «si estás en $q_3$ y ves una $a$, escribe una $b$, pasa a $q_7$ y muévete a la <b>derecha</b>».',
    'Póster': 'Todo cabe en una séptupla: $M = (Q, \\Sigma, \\Gamma, \\delta, q_0, F, B)$. Cada letra es una pieza del plano.',
  },
  leyendaTocar: 'La máquina está en q₃ delante de una a. Completa tú la regla y aplícala. Pasa el ratón por las piezas para ver cómo se llaman.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4 }).to(st, { piensa: 3, duration: 7.2, ease: 'none' })
      .addLabel('Despiece').to(st, { des: 1, duration: 2.4, ease: 'none' }).to(st, { des: 2, duration: 5.2, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('El giro').to(st, { junta: 1, duration: 2, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { marcha: 5, duration: 6.5, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Una regla').to(st, { regla: 1, duration: 8, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [sale, entra] = relevo(clamp(st.des)), des = st.des >= 1 ? 1 - cubica(st.junta) : 1, [re, po] = relevo(st.poster), exp = po > 0 ? 1 : des;
    // --- la persona
    if (sale > 0) { const v = st.piensa, m = momento(M, W0, Math.min(3, v)), X = cinta(ctx, m.cintas[0], { x: 420, y: 500, celda: 78, desde: 0, hasta: 5, blanco: '∗', a: st.entra * sale, m, verBlanco: false, borde: false }), cx = X(m.cab[0]); persona(ctx, 260, 250, cx, 500, st.entra * sale, animo(m.q), t, m.q); const f = v % 1, txt = v >= 3 || v <= 0 ? '' : f < 0.25 ? 'mira' : f < 0.4 ? 'piensa' : f < 0.55 ? 'escribe' : 'mira el de al lado'; rotulo(ctx, txt, 720, 230, COL.texto, 34, 'center', 700, st.entra * sale); }
    // --- el plano con las piezas
    if (entra > 0) {
      const a = entra, rg = st.regla, m = rg > 0 ? momento(M, W0, 0) : momento(M, W0, st.marcha), en = rg > 0 && po <= 0 ? clamp(rg * 8) : 0; plano(ctx, a); const f4 = [0, 1, 2, 3].map((i) => clamp(rg * 5.2 - 0.8 - i)), Yc = lerp(395, 505, exp), Ycab = lerp(395, 372, exp), xl = lerp(500, 235, exp), yl = lerp(268, 170, exp), xr = lerp(500, 745, exp), yr = lerp(120, 170, exp), cab = rg > 0 ? lerp(0, 1, cubica(f4[3])) : m.cab[0], x0 = lerp(500 - 2 * 74, 500 - 2.5 * 74, exp), ap = (i) => (po > 0 ? 1 : clamp(st.des >= 1 ? 1 : st.des * 6 - 2 - i * 0.7)) * a, cel = rg > 0 ? { ...m.cintas[0], ...(f4[1] >= 0.5 ? { 0: 'b' } : {}) } : m.cintas[0];
      const tiene = rg > 0 ? null : m, X = cinta(ctx, cel, { x: x0, y: Yc, celda: 74, desde: -3, hasta: 8, blanco: '∗', a: ap(0), m: tiene, luz: (i) => (i === 0 ? clamp(f4[0] * 2) * (1 - f4[3]) * (rg > 0 && po <= 0 ? 0.8 : 0) : 0) }), xc = lerp(X(cab), 500, exp), q = rg > 0 ? (f4[2] >= 0.5 ? 'q7' : 'q3') : m.q; if (st.junta > 0 && st.junta < 1 && po <= 0) for (const [x, y] of [[500, 340], [500, 226]]) { const d = clamp((st.junta - 0.82) / 0.18); if (d > 0) { ctx.strokeStyle = rgba(COL.texto, 1 - d); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + d * 60, 0, TAU); ctx.stroke(); } }
      // los ejes que unen las piezas montadas
      const ej = 1 - exp; if (ej > 0) { ctx.strokeStyle = rgba(COL.gris, 0.9 * ej * a); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(500, 176); ctx.lineTo(500, 230); ctx.moveTo(500, 322); ctx.lineTo(500, 334); ctx.lineTo(xc, 334); ctx.lineTo(xc, 346); ctx.stroke(); } cabezal(ctx, xc, Ycab, '', { celda: 74, a: ap(1), lampara: false }); if (exp > 0.02) { ctx.setLineDash([5, 7]); ctx.strokeStyle = rgba(COL.gris, 0.7 * exp * ap(1)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(500, 415); ctx.lineTo(500, 462); ctx.stroke(); ctx.setLineDash([]); }
      lampara(ctx, xl, yl, q, animo(q), ap(2)); libro(ctx, xr, yr, ap(3), rg > 0 && po <= 0 ? 0 : m.regla && exp < 0.02 ? (m.regla.de === 'q3' ? 0 : 1) : -1, lerp(1, 1.12, exp));
      // los nombres
      const nom = po > 0 ? po : clamp(st.des - 1) > 0 || st.des >= 1 ? des : 0; const N = [[500, 582, 0], [500, 312, 1], [235, 268, 2], [745, 268, 3]]; N.forEach(([x, y, i]) => { const u = po > 0 ? po : clamp((st.des - 1) * 5 - i * 1.05) * des; void nom; const px = i === 1 ? 640 : x, al = i === 1 ? 'left' : 'center', yy = i === 1 ? 366 : i === 0 ? 574 : y; rotuloColores(ctx, i === 0 ? [[PIEZAS[0][0], COL.cian], [po > 0 ? '' : ` · ${PIEZAS[0][1]}`, COL.gris]] : [[PIEZAS[i][0], [COL.cian, COL.texto, COL.violeta, COL.violeta][i]]], px, yy, 27, 700, u * a, al); if (i && po <= 0) rotulo(ctx, PIEZAS[i][1], px, yy + 30, COL.gris, 19, al, 600, u * a); if (po > 0) rotulo(ctx, ['', 'lee, escribe, se mueve', 'Q, q₀ y F', 'δ'][i], px, yy + 30, COL.oro, i === 1 ? 19 : 22, al, 600, po); });
      if (po > 0) { rotuloColores(ctx, [['M = (', COL.gris], ['Q, Σ, Γ, δ, q₀, F, B', COL.oro], [')', COL.gris]], 500, 72, 32, 700, po, 'center'); rotulo(ctx, 'Σ, Γ y el blanco B', 660, 574, COL.oro, 21, 'left', 600, po); }
      // la regla, a cámara lenta
      if (en > 0) { const G = [['lee a', 0], ['escribe b', 1], ['pasa a q₇', 2], ['se mueve', 3]]; G.forEach(([s, i]) => { const u = f4[i], x = 140 + i * 240; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.texto, 0.08 + 0.14 * (u > 0 && u < 1 ? 1 : 0)), en * clamp(u * 5) * re); ctx.strokeStyle = rgba(u > 0 && u < 1 ? COL.texto : COL.gris, en * clamp(u * 5) * re); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 102, 512, 204, 54, 12); ctx.fill(); ctx.stroke(); rotulo(ctx, s, x, 547, COL.texto, 23, 'center', 700, en * clamp(u * 5) * re); }); }
      if (st.junta >= 1 && st.regla <= 0 && st.marcha > 0) { const f = m.f, txt = st.marcha >= 5 ? '' : f < 0.25 ? 'lee' : f < 0.55 ? 'escribe y cambia' : 'se mueve'; rotulo(ctx, txt, 500, 530, COL.texto, 30, 'center', 700, a); }
    }
  },
  tocar: {
    entrar(st, P) { reinicia(st); Object.assign(st, { q: 'q7', s: 'b', m: 1, mira: -1 }); P.decir('<b>Reto:</b> escribe una regla que deje <b>la inicial de tu nombre</b> en la cinta. ¿Y una que la deje en <b>todas</b> las casillas?'); },
    salir(st) { reinicia(st); st.mira = -1; },
    mover(x, y, st) { st.mira = y > 330 && y < 470 ? (Math.abs(x - (260 + st.cab * 74)) < 44 ? 1 : 0) : Math.hypot(x - 235, y - 170) < 70 ? 2 : x > 480 && y < 250 ? 3 : -1; },
    panel(div, st, P) {
      const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; div.innerHTML = `<div class="fila"><span class="etq">si está en q₃ y lee a…</span></div><div class="fila"><span class="etq">escribe</span><select class="s" aria-label="símbolo que escribe"><option value="b">b</option><option value="a">a</option>${[...AB].map((l) => `<option value="${l}">${l}</option>`).join('')}</select></div><div class="fila"><span class="etq">pasa a</span><button type="button" data-q="q3">q₃</button><button type="button" data-q="q7">q₇</button></div><div class="fila"><span class="etq">se mueve</span><button type="button" data-m="-1">izquierda</button><button type="button" data-m="0">quieta</button><button type="button" data-m="1">derecha</button></div><div class="fila"><button type="button" class="ap">un paso</button><button type="button" class="re">empezar de nuevo</button></div>`;
      const sel = div.querySelector('.s'); sel.value = st.s; const pinta = () => { div.querySelectorAll('[data-q]').forEach((b) => { b.style.opacity = b.dataset.q === st.q ? '1' : '.5'; }); div.querySelectorAll('[data-m]').forEach((b) => { b.style.opacity = +b.dataset.m === st.m ? '1' : '.5'; }); }; pinta();
      sel.addEventListener('change', () => { st.s = sel.value; reinicia(st); }); div.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { st.q = b.dataset.q; reinicia(st); pinta(); })); div.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.m = +b.dataset.m; reinicia(st); pinta(); })); div.querySelector('.re').addEventListener('click', () => reinicia(st));
      div.querySelector('.ap').addEventListener('click', () => {
        if (st.est !== 'q3' || (st.cinta[st.cab] ?? '∗') !== 'a') { st.parada = true; const L = Object.values(st.cinta), ini = L.filter((s) => /[A-Z]/.test(s)).length; P.decir(ini === 5 ? '<b class="o">¡En todas!</b> Al quedarse en $q_3$ y avanzar, la regla se aplica otra vez, y otra, hasta que se acaban las $a$.' : `Se para: está en $${tex(st.est)}$ y lee «${st.cinta[st.cab] ?? '∗'}», y la única regla es para $q_3$ con $a$. ${ini ? `<b class="o">Tu inicial está en la cinta.</b> ¿Y en todas?` : ''}`); return; }
        st.cinta = { ...st.cinta, [st.cab]: st.s }; st.est = st.q; st.cab = clamp(st.cab + st.m, -2, 8); st.pasos += 1; if (st.pasos > 40) { P.decir('No se va a parar nunca: escribe una $a$, se queda en $q_3$ y sigue viendo una $a$.'); return; } P.decir(`Leyó una $a$ en $q_3$: escribe ${st.s}, pasa a $${tex(st.q)}$ y ${{ [-1]: 'va a la izquierda', 0: 'se queda quieta', 1: 'va a la derecha' }[st.m]}.`);
      });
    },
  },
};
const tex = (q) => q.replace(/(\d)/, '_$1');
const reinicia = (st) => Object.assign(st, { cinta: Object.fromEntries([...'aaaaa'].map((s, i) => [i, s])), est: 'q3', cab: 0, parada: false, pasos: 0, vx: 0 });
function pintarTocar(ctx, st, t) {
  if (!st.cinta) reinicia(st); st.vx = lerp(st.vx ?? 0, st.cab, 0.2); plano(ctx, 1); const X = cinta(ctx, st.cinta, { x: 260, y: 400, celda: 74, desde: -3, hasta: 9, blanco: '∗', luz: (i) => (/[A-Z]/.test(st.cinta[i] ?? '') ? 1 : 0) }), xc = X(st.vx); ctx.strokeStyle = rgba(COL.gris, 0.9); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(235, 224); ctx.lineTo(235, 300); ctx.lineTo(xc, 300); ctx.lineTo(xc, 350); ctx.stroke(); cabezal(ctx, xc, 400, '', { celda: 74, lampara: false, c: st.parada ? COL.rojo : COL.texto }); lampara(ctx, 235, 170, st.est, animo(st.est), 1);
  ctx.fillStyle = rgba(mezcla(COL.tinta, COL.violeta, 0.13)); ctx.strokeStyle = rgba(COL.violeta); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(440, 124, 480, 92, 12); ctx.fill(); ctx.stroke(); rotuloColores(ctx, [['δ(', COL.gris], ['q₃', COL.violeta], [', ', COL.gris], ['a', COL.texto], [') = (', COL.gris], [nombre(st.q), COL.cian], [', ', COL.gris], [st.s, COL.oro], [', ', COL.gris], [{ [-1]: 'I', 0: 'P', 1: 'D' }[st.m], COL.texto], [')', COL.gris]], 680, 182, 33, 700, 1, 'center');
  if (st.parada) rotulo(ctx, 'no hay regla: se para', 500, 500, COL.rojo, 26, 'center', 700, 1); if (st.mira >= 0) { const [n, que, sim] = PIEZAS[st.mira]; rotuloColores(ctx, [[n, COL.cian], [` · ${que} · ${sim}`, COL.gris]], 500, 560, 23, 600, 1, 'center'); } void t;
}
