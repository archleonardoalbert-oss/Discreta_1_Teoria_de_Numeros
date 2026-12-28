// Película 7-5 · Variación: cada cargo saca a una persona de la piscina, que encoge: 10, 9, 8. Los 720 caminos son los
// radios de un sol. Y si se pone en fila también al resto, las 7! colas que solo cambian por detrás se funden en una.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, LETRAS = 'abcdefghijkl', CARGOS = ['presidente', 'tesorero', 'secretario'];
export const variaciones = (n, k) => Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1);
const miles = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');

/** Sitio del nadador i-ésimo de los m que quedan, en una piscina que encoge con ellos. */
const nado = (i, m, n, t, cx, cy) => { const R = 60 + 118 * Math.sqrt(m / n), a = i * 2.39996 + 0.4, r = m <= 1 ? 0 : R * Math.sqrt((i + 0.5) / m) * 0.8; return [cx + Math.cos(a) * r * 1.12 + Math.sin(t * 0.9 + i * 2) * 4, cy + Math.sin(a) * r * 0.86 + Math.cos(t * 1.1 + i) * 4]; };
function piscina(ctx, m, n, cx, cy, t, alfa) {
  const R = 60 + 118 * Math.sqrt(m / n) + 22; ctx.fillStyle = rgba(COL.cian, 0.06 * alfa); ctx.strokeStyle = rgba(COL.cian, 0.65 * alfa); ctx.lineWidth = 2;
  ctx.beginPath(); for (let k = 0; k <= 72; k++) { const a = (k / 72) * TAU, r = R + Math.sin(a * 5 + t * 1.6) * 3.5; const x = cx + Math.cos(a) * r * 1.1, y = cy + Math.sin(a) * r * 0.9; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let k = 1; k < 3; k++) { ctx.strokeStyle = rgba(COL.cian, 0.12 * alfa); ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.1 * (0.35 * k + 0.08 * Math.sin(t + k)), R * 0.9 * (0.35 * k + 0.08 * Math.sin(t + k)), 0, 0, TAU); ctx.stroke(); }
}
function silla(ctx, x, y, nombre, alfa, w = 38) { ctx.strokeStyle = rgba(COL.cian, 0.75 * alfa); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - w, y - 62); ctx.lineTo(x - w, y + 34); ctx.lineTo(x + w, y + 34); ctx.moveTo(x - w, y + 34); ctx.lineTo(x - w, y + 58); ctx.moveTo(x + w, y + 34); ctx.lineTo(x + w, y + 58); ctx.stroke(); if (nombre) rotulo(ctx, nombre, x, y + 84, COL.cian, 15, 'center', 600, alfa); }

/** El sol de los 720 comités: 10 ramas, 9 en cada una, 8 en cada una. */
function sol(ctx, u, cx, cy, alfa, elegido) {
  const R = [70, 150, 245], ang = (v) => -Math.PI / 2 + v * TAU;
  for (let i = 0; i < 10; i++) for (let j = -1; j < 9; j++) {
    const a = ang((i + 0.5) / 10), b = ang((i + (j + 0.5) / 9) / 10), rama = elegido && i === 3;
    if (j < 0) { const f = cubica(clamp(u * 3 - i * 0.05)); ctx.strokeStyle = rgba(rama ? COL.oro : COL.violeta, (rama ? 0.95 : 0.7) * alfa); ctx.lineWidth = rama ? 3 : 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R[0] * f, cy + Math.sin(a) * R[0] * f); ctx.stroke(); continue; }
    const f = cubica(clamp(u * 3 - 1 - ((i * 9 + j) / 90) * 0.4)); if (f <= 0) continue; const r2 = rama && j === 0;
    ctx.strokeStyle = rgba(r2 ? COL.oro : COL.cian, (r2 ? 0.95 : 0.45) * alfa); ctx.lineWidth = r2 ? 2.4 : 1; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R[0], cy + Math.sin(a) * R[0]); ctx.lineTo(cx + lerp(Math.cos(a) * R[0], Math.cos(b) * R[1], f), cy + lerp(Math.sin(a) * R[0], Math.sin(b) * R[1], f)); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const c = ang((i + (j + (k + 0.5) / 8) / 9) / 10), g = cubica(clamp(u * 3 - 2 - ((i * 72 + j * 8 + k) / 720) * 0.5)); if (g <= 0) continue; const r3 = r2 && k === 5;
      ctx.strokeStyle = rgba(COL.oro, (r3 ? 1 : 0.3) * alfa); ctx.lineWidth = r3 ? 2.4 : 0.7; ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * R[1], cy + Math.sin(b) * R[1]); ctx.lineTo(cx + lerp(Math.cos(b) * R[1], Math.cos(c) * R[2], g), cy + lerp(Math.sin(b) * R[1], Math.sin(c) * R[2], g)); ctx.stroke();
      if (r3 && g >= 1) brillo(ctx, cx + Math.cos(c) * R[2], cy + Math.sin(c) * R[2], 18, COL.oro, alfa);
    }
  }
}

// Las colas del giro: los tres primeros fijos (d, a, h) y los otros siete en órdenes distintos.
const RESTO = [...'bcefgij'], COLAS = Array.from({ length: 11 }, (_, q) => { const a = [...RESTO]; let s = q * 7919 + 13; for (let i = 6; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return q ? a : [...RESTO]; });

export default {
  W: 1000, H: 620,
  descripcion: 'Tres cargos sacan personas de una piscina de 10: hay 10 · 9 · 8 = 720 comités. Las 7! colas que solo se distinguen por los siete de atrás se funden en una: 10!/7! = 720.',
  estado: () => ({ n: 10, k: 3, dentro: [], halladas: [], entra: 0, saca: 0, sol: 0, solU: 0, colas: 0, abre: 0, funde: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Ahora son 10 candidatos para 3 cargos. No se sienta todo el mundo: 7 se quedan en la <span class="c">piscina</span>.',
    'La piscina': 'Para presidente hay 10 opciones. Quien sale ya no puede repetir: para tesorero la piscina tiene 9, y para secretario, 8.',
    'Producto': 'Son 10 ramas, con 9 en cada una y 8 en cada una de esas: $10 \\cdot 9 \\cdot 8 = 720$ comités con cargos. Uno de ellos, en <span class="o">oro</span>, es el nuestro: $d$, $a$, $h$.',
    'El giro': 'Otra forma de contarlos: poner a los 10 en fila, $10!$ maneras. Pero estas colas llevan el mismo comité delante y solo cambian los 7 de atrás: hay $7!$ así, y se funden en <span class="o">una</span>. Quedan $\\frac{10!}{7!} = 720$.',
    'Póster': 'Una <b>variación</b> elige $k$ de $n$, en orden: $V^n_k = n(n-1)\\cdots(n-k+1) = \\frac{n!}{(n-k)!}$.',
  },
  leyendaTocar: 'Haz clic en alguien de la piscina para sentarlo en la silla siguiente. Cambia $n$ y $k$ y mira cuántas opciones quedan en cada cargo.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'power2.out' }).to({}, { duration: 2 })
      .addLabel('La piscina').to(st, { saca: 3, duration: 7.5, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('Producto').to(st, { sol: 1, duration: 1.2, ease: 'none' }).to(st, { solU: 1, duration: 5.5, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { colas: 1, duration: 1.2, ease: 'none' }).to(st, { abre: 1, duration: 3, ease: 'none' }).to({}, { duration: 1.6 }).to(st, { funde: 1, duration: 3, ease: 'power2.inOut' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [aP, aS] = relevo(st.sol), [aS2, aC] = relevo(st.colas), elegidos = [3, 0, 7];
    // --- la piscina
    if (aP > 0) {
      const al = st.entra * aP, s = st.saca, fuera = Math.min(3, Math.floor(s + 0.35)), m = 10 - [0, 1, 2].reduce((q, i) => q + cubica(clamp((s - i - 0.35) * 2.2)), 0), cx = 270, cy = 330;
      piscina(ctx, m, 10, cx, cy, t, al);
      for (let i = 0; i < 3; i++) { silla(ctx, 600 + i * 145, 330, CARGOS[i], al); const u = clamp((s - i) * 3); if (u > 0) { rotulo(ctx, 10 - i, 600 + i * 145, 190, COL.oro, 34, 'center', 700, u * al); rotulo(ctx, 'opciones', 600 + i * 145, 216, COL.gris, 14, 'center', 600, u * al); } if (i < 2 && s > i + 1) rotulo(ctx, '·', 672 + i * 145, 188, COL.gris, 34, 'center', 700, clamp((s - i - 1) * 3) * al); }
      const quedan = Array.from({ length: 10 }, (_, i) => i).filter((i) => !elegidos.slice(0, fuera).includes(i));
      for (let i = 0; i < 10; i++) {
        const q = elegidos.indexOf(i), f = q >= 0 ? cubica(clamp((s - q - 0.35) * 2.2)) : 0, puesto = quedan.indexOf(i) >= 0 ? quedan.indexOf(i) : q, [x0, y0] = nado(i, 10, 10, t, cx, cy), k = Math.sqrt(m / 10), x = cx + (x0 - cx) * lerp(0.75, 1, k), y = cy + (y0 - cy) * lerp(0.75, 1, k), tx = 600 + Math.max(0, q) * 145, ty = 330; void puesto;
        cuenta(ctx, lerp(x, tx, f), lerp(y, ty, f) - Math.sin(Math.PI * f) * 110, 23, mezcla(COL.violeta, COL.oro, f), al, LETRAS[i], 0);
      }
      rotuloColores(ctx, [['en la piscina: ', COL.gris], [`${10 - fuera}`, COL.cian]], 270, 588, 20, 600, al, 'center');
    }
    // --- el sol de 720 rayos
    if (aS > 0 && aS2 > 0) {
      const al = aS * aS2; sol(ctx, st.solU, 300, 320, al, true);
      [['10', COL.violeta, 'presidentes'], ['· 9', COL.cian, 'tesoreros para cada uno'], ['· 8', COL.oro, 'secretarios para cada pareja']].forEach(([v, c, s], i) => { const u = clamp(st.solU * 3 - i) * al; rotulo(ctx, v, 662, 220 + i * 62, c, 34, 'right', 700, u); rotulo(ctx, s, 684, 216 + i * 62, COL.gris, 16, 'left', 600, u); });
      if (st.solU >= 1) rotuloColores(ctx, [['= ', COL.gris], ['720', COL.oro]], 662, 430, 40, 700, al, 'center');
    }
    // --- las colas que se funden
    if (aC > 0) {
      const g = st.funde, X = (i) => 110 + i * 62 + (i >= 3 ? 40 : 0);
      COLAS.forEach((c, q) => {
        const u = cubica(clamp(st.abre * 2.2 - q * 0.11)); if (q && u <= 0) return; const y = lerp(300, lerp(320, 92 + q * 43, u), 1 - g), al = aC * (q ? u * clamp(1 - g * 1.1) : 1); if (al < 0.02) return;
        ['d', 'a', 'h', ...c].forEach((l, i) => { const comite = i < 3; cuenta(ctx, X(i), y, 17, comite ? COL.oro : mezcla(COL.violeta, COL.gris, g), al * (comite ? 1 : lerp(0.85, q ? 0 : 0.35, g)), comite || g < 0.6 ? l : '', 0); });
      });
      if (st.abre >= 1) rotulo(ctx, '⋮', 420, 582, COL.gris, 26, 'center', 600, aC * (1 - g * 2));
      rotuloColores(ctx, [['el mismo comité', COL.oro]], 172, 50, 17, 600, aC, 'center'); rotulo(ctx, 'los 7 de atrás, en cualquier orden', 524, 50, COL.violeta, 17, 'center', 600, aC);
      const v = clamp(st.abre * 3 - 2) * aC * (1 - st.poster);
      rotulo(ctx, '7! = 5 040 colas', 880, 270, COL.violeta, 18, 'center', 600, v); rotulo(ctx, g > 0.9 ? '→ un solo comité' : 'por cada comité', 880, 298, g > 0.9 ? COL.oro : COL.gris, 18, 'center', 600, v);
      if (g > 0.9) { const w = clamp(g * 10 - 9) * aC; rotuloColores(ctx, [['10!', COL.violeta], [' colas  ÷  ', COL.gris], ['7!', COL.violeta], ['  =  ', COL.gris], ['720', COL.oro], [' comités', COL.gris]], 430, 420, 27, 600, w, 'center'); }
      if (st.poster > 0) rotuloColores(ctx, [['V', COL.oro], ['n', COL.oro, 1], ['k', COL.oro, -1], ['  =  n · (n − 1) ⋯ (n − k + 1)  =  n! / (n − k)!', COL.oro]], 500, 540, 25, 600, st.poster, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { dentro: [], halladas: [] }); P.decir('<b>Reto:</b> encuentra <b>dos</b> parejas $(n, k)$ distintas con $V^n_k = 120$.'); },
    salir(st) { Object.assign(st, { n: 10, k: 3, dentro: [], halladas: [] }); },
    abajo(x, y, st, P) {
      const i = (st._sitios ?? []).findIndex((s) => s && Math.hypot(s[0] - x, s[1] - y) < 26); if (i < 0) return;
      if (st.dentro.includes(i)) { st.dentro = st.dentro.filter((q) => q !== i); return; }
      if (st.dentro.length >= st.k) { P.decir('Ya no quedan sillas. Haz clic en alguien sentado para devolverlo a la piscina.'); return; }
      const op = st.n - st.dentro.length; st.dentro = [...st.dentro, i];
      P.decir(st.dentro.length === st.k ? `Este es uno de los ${miles(variaciones(st.n, st.k))} repartos posibles.` : `Había ${op} opciones; para la silla siguiente quedan ${op - 1}.`);
    },
    panel(div, st, P) {
      div.innerHTML = ['n', 'k'].map((v) => `<div class="fila"><span class="etq">${v === 'n' ? 'candidatos n' : 'cargos k'}</span><button type="button" data-v="${v}-">−</button><span class="valor v${v}"></span><button type="button" data-v="${v}+">+</button></div>`).join('');
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.k; }; pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const v = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1; if (v === 'n') { st.n = clamp(st.n + s, 1, 12); st.k = Math.min(st.k, st.n); } else st.k = clamp(st.k + s, 1, Math.min(6, st.n)); st.dentro = []; pintar();
        const V = variaciones(st.n, st.k);
        if (V === 120) { st.halladas = [...new Set([...st.halladas, `(${st.n}, ${st.k})`])]; P.decir(st.halladas.length >= 2 ? `<b class="o">¡Eso es!</b> $V^6_3 = 6 \\cdot 5 \\cdot 4 = 120$ y $V^5_4 = 5 \\cdot 4 \\cdot 3 \\cdot 2 = 120$. También $V^5_5 = 5! = 120$: al sentar al penúltimo, el último ya no elige.` : `$V^{${st.n}}_{${st.k}} = 120$. Ya tienes una: ${st.halladas[0]}. Falta otra.`); } else P.decir(`$V^{${st.n}}_{${st.k}} = ${Array.from({ length: st.k }, (_, i) => st.n - i).join(' \\cdot ')} = ${miles(V).replace(/ /g, '\\,')}$.`);
      }));
    },
  },
};

function pintarTocar(ctx, st, t) {
  const { n, k, dentro } = st, m = n - dentro.length, cx = 250, cy = 335, libres = Array.from({ length: n }, (_, i) => i).filter((i) => !dentro.includes(i)), paso = Math.min(145, 480 / k), X = (i) => 735 + (i - (k - 1) / 2) * paso;
  st._vis ??= {}; st._m = lerp(st._m ?? m, m, 0.12); piscina(ctx, st._m, Math.max(n, 6), cx, cy, t, 1); st._sitios = [];
  for (let i = 0; i < k; i++) { silla(ctx, X(i), 330, i < 3 ? (paso > 110 ? CARGOS[i] : i + 1) : i + 1, 1, Math.min(38, paso * 0.36)); rotulo(ctx, n - i, X(i), 210, i < dentro.length ? COL.oro : i === dentro.length ? COL.texto : COL.gris, 32, 'center', 700, 1); if (i < k - 1) rotulo(ctx, '·', X(i) + paso / 2, 206, COL.gris, 28, 'center', 700, 1); }
  for (let i = 0; i < n; i++) {
    const s = dentro.indexOf(i), [tx, ty] = s >= 0 ? [X(s), 330] : nado(libres.indexOf(i), m, Math.max(n, 6), t, cx, cy), v = (st._vis[i] ??= [tx, ty]); v[0] = lerp(v[0], tx, 0.14); v[1] = lerp(v[1], ty, 0.14); st._sitios[i] = [...v];
    cuenta(ctx, v[0], v[1], 22, s >= 0 ? COL.oro : COL.violeta, 1, LETRAS[i], 0);
  }
  rotuloColores(ctx, [['V', COL.texto], [n, COL.texto, 1], [k, COL.texto, -1], [' = ', COL.gris], [miles(variaciones(n, k)), COL.oro]], 500, 60, 30, 600, 1, 'center');
  rotuloColores(ctx, [['en la piscina: ', COL.gris], [`${m}`, COL.cian]], cx, 590, 19, 600, 1, 'center');
}
