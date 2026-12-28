// Película 8-1 · Palabras y repartos: un cuentakilómetros con ruedas de letras recorre las 27 palabras de aaa a ccc,
// con arrastres en cascada. Leída de otro modo, cada palabra es un reparto: el objeto i va a la caja de su letra.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, cuenta, rotulo, rotuloColores, relevo, aPasos } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, LETRAS = 'abcde', TONOS = [COL.violeta, COL.cian, COL.texto, COL.rosa, COL.oro];
export const palabra = (v, n, k) => { let s = ''; for (let i = 0; i < k; i++) { s = LETRAS[v % n] + s; v = Math.floor(v / n); } return s; };
export const repite = (w) => [...w].some((c, i) => i && w[i - 1] === c);
/** Vueltas de cada rueda en el valor continuo v: la rueda i arrastra a la de su izquierda mientras pasa de la última letra a la primera. */
export const ruedas = (v, n, k) => Array.from({ length: k }, (_, i) => { const p = n ** (k - 1 - i), q = Math.floor(v / p + 1e-9), r = v / p - q; return q + clamp((r - 1) * p + 1); });

/** Una rueda vista de frente: un cilindro con n letras. `giro` en letras; crece hacia arriba. */
function rueda(ctx, cx, cy, giro, n, w, h, alfa, { oro = 0, rojo = false } = {}) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 12); ctx.fillStyle = rgba(COL.tinta, alfa); ctx.fill(); ctx.clip();
  for (let d = -2; d <= 2; d++) {
    const b = Math.floor(giro), f = giro - b, a = (d - f) * 0.78; if (Math.abs(a) > 1.5) continue; const l = (((b + d) % n) + n) % n, y = cy + Math.sin(a) * h * 0.56, e = Math.cos(a);
    ctx.globalAlpha = 1; ctx.save(); ctx.translate(cx, y); ctx.scale(1, Math.max(0.1, e)); rotulo(ctx, LETRAS[l], 0, h * 0.14, mezcla(rojo ? COL.rojo : TONOS[l], COL.oro, oro), Math.round(h * 0.4), 'center', 700, alfa * (0.2 + 0.8 * e * e * e)); ctx.restore();
    ctx.strokeStyle = rgba(COL.gris, 0.35 * alfa * e); ctx.lineWidth = 1; const yl = cy + Math.sin(a + 0.39) * h * 0.56; ctx.beginPath(); ctx.moveTo(cx - w / 2, yl); ctx.lineTo(cx + w / 2, yl); ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, rgba(COL.tinta, 0.95 * alfa)); g.addColorStop(0.3, rgba(COL.tinta, 0)); g.addColorStop(0.7, rgba(COL.tinta, 0)); g.addColorStop(1, rgba(COL.tinta, 0.95 * alfa)); ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.restore();
  ctx.strokeStyle = rgba(rojo ? COL.rojo : mezcla(COL.gris, COL.oro, oro), 0.9 * alfa); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 12); ctx.stroke();
}
/** Las palabras ya vistas, en una rejilla: una columna por cada comienzo. */
function vistas(ctx, hasta, n, k, { x0, y0, dx, dy, filas, tam }, alfa, { prohibidas = false } = {}) {
  for (let v = 0; v <= hasta; v++) { const w = palabra(v, n, k), mal = prohibidas && repite(w); rotulo(ctx, w, x0 + Math.floor(v / filas) * dx, y0 + (v % filas) * dy, mal ? COL.rojo : v === hasta ? COL.oro : COL.texto, tam, 'center', 600, alfa * (mal ? 0.45 : v === hasta ? 1 : 0.75)); }
}

/** El reparto: k objetos y n cajas. `f` lleva cada objeto (desde su sitio de arriba) a su caja. */
function reparto(ctx, w, n, { cx, y0, y1, an }, f, alfa) {
  const k = w.length, XO = (i) => cx + (i - (k - 1) / 2) * Math.min(120, an / k), XC = (j) => cx + (j - (n - 1) / 2) * (an / n), hw = Math.min(70, an / n / 2 - 8), dentro = Array(n).fill(0);
  for (let j = 0; j < n; j++) { ctx.strokeStyle = rgba(TONOS[j], 0.85 * alfa); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(XC(j) - hw, y1 - 44); ctx.lineTo(XC(j) - hw, y1 + 34); ctx.lineTo(XC(j) + hw, y1 + 34); ctx.lineTo(XC(j) + hw, y1 - 44); ctx.stroke(); rotulo(ctx, `caja ${LETRAS[j]}`, XC(j), y1 + 60, TONOS[j], 17, 'center', 600, alfa); }
  [...w].forEach((c, i) => { const j = LETRAS.indexOf(c), q = dentro[j]++, u = cubica(clamp(f * 1.6 - i * 0.2)), por = hw > 50 ? 3 : 2, x1 = XC(j) + ((q % por) - (por - 1) / 2) * Math.min(40, (hw * 2 - 4) / por), yf = y1 + 14 - Math.floor(q / por) * 34; cuenta(ctx, lerp(XO(i), x1, u), lerp(y0, yf, u) - Math.sin(Math.PI * u) * 40, 18, mezcla(COL.gris, TONOS[j], u), alfa, i + 1, 0); });
  return { XO, XC };
}
const MUESTRA = ['ccc', 'abc', 'bab', 'aac', 'cba'];

export default {
  W: 1000, H: 620,
  descripcion: 'Un cuentakilómetros de tres ruedas con las letras a, b y c pasa por las 27 palabras, de aaa a ccc; cada palabra es también un reparto de tres objetos en tres cajas.',
  estado: () => ({ n: 3, k: 3, v: 0, sin: false, entra: 0, val: 0, lee: 0, cual: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Cuántas «palabras» de 3 letras se pueden escribir con $a$, $b$ y $c$, aunque no signifiquen nada? Las escribirá una <b>máquina</b>.',
    'El cuentakilómetros': 'Tres ruedas con $a, b, c$. La de la derecha gira de letra en letra y, cuando completa la vuelta, <b>arrastra</b> a la de al lado, como en el cuentakilómetros de un coche.',
    'El giro': 'Así pasan todas, sin repetir ni saltarse ninguna: de $aaa$ a $ccc$. Cada rueda tiene 3 posiciones, así que son $3 \\cdot 3 \\cdot 3 = 3^3 = 27$.',
    'Otra lectura': 'La misma palabra cuenta otra cosa: las posiciones son <b>objetos</b> y las letras, <b>cajas</b>. En $bab$, el objeto 1 va a la caja $b$, el 2 a la $a$ y el 3 a la $b$.',
    'Póster': 'Hay $n^k$ palabras de $k$ letras con un alfabeto de $n$, y son $n^k$ repartos de $k$ objetos distintos en $n$ cajas.',
  },
  leyendaTocar: 'Arrastra una rueda arriba o abajo para girarla, y mira a la derecha el reparto que está escribiendo.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.6, ease: 'power2.out' }).to({}, { duration: 2 })
      .addLabel('El cuentakilómetros').to(st, { val: 9, duration: 11, ease: 'none' }).to({}, { duration: 0.6 })
      .addLabel('El giro').to(st, { val: 26, duration: 9, ease: 'power1.in' }).to({}, { duration: 2 })
      .addLabel('Otra lectura').to(st, { lee: 1, duration: 1.4, ease: 'none' }).to(st, { cual: 5, duration: 11, ease: 'none' }).to({}, { duration: 0.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    const [maq, rep] = relevo(st.lee), v = aPasos(st.val), g = cubica(clamp(st.val * 2)), al = st.entra;
    const cxR = lerp(500, 270, g), sale = st.lee > 0;
    if (!sale || maq > 0) {
      const R = ruedas(v, 3, 3), a = al * maq; ctx.fillStyle = rgba(COL.violeta, 0.05 * a); ctx.strokeStyle = rgba(COL.gris, 0.7 * a); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cxR - 212, 190, 424, 220, 22); ctx.fill(); ctx.stroke();
      R.forEach((r, i) => { const m = Math.abs(r - Math.round(r)) > 0.02; rueda(ctx, cxR + (i - 1) * 132, 300, r, 3, 112, 170, a); if (m && i < 2) { brillo(ctx, cxR + (i - 1) * 132 + 66, 300, 40, COL.oro, 0.7 * a); rotulo(ctx, '↶', cxR + (i - 1) * 132 + 66, 178, COL.oro, 30, 'center', 700, a); } });
      if (g > 0) { vistas(ctx, Math.round(v), 3, 3, { x0: 660, y0: 100, dx: 125, dy: 50, filas: 9, tam: 25 }, a * clamp(g * 2 - 1)); rotuloColores(ctx, [['palabras: ', COL.gris], [`${Math.round(v) + 1}`, st.val >= 26 ? COL.oro : COL.texto]], cxR, 470, 25, 600, a * g, 'center'); }
      else rotulo(ctx, '¿cuántas palabras?', 500, 480, COL.oro, 25, 'center', 600, a);
      if (st.val >= 26) rotuloColores(ctx, [['3 · 3 · 3 = ', COL.texto], ['27', COL.oro]], cxR, 516, 25, 600, a, 'center');
    }
    if (rep > 0) {
      const c = Math.min(4, Math.floor(st.cual)), f = st.cual >= 5 ? 1 : st.cual - c, w = MUESTRA[c], pos = st.poster, wP = pos > 0 ? 'cba' : w, u = pos > 0 ? 1 : clamp(f * 2.2 - 0.35), al2 = rep * (pos > 0 ? 1 : clamp(f * 8) * clamp((1 - f) * 12 + (c === 4 ? 1 : 0)));
      [...wP].forEach((l, i) => { const x = 500 + (i - 1) * 120; rueda(ctx, x, 110, LETRAS.indexOf(l), 3, 84, 100, al2); ctx.strokeStyle = rgba(COL.gris, 0.5 * al2); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, 164); ctx.lineTo(x, 206); ctx.stroke(); });
      reparto(ctx, wP, 3, { cx: 500, y0: 232, y1: 420, an: 660 }, u, al2);
      const j = [...wP].map((l, i) => `${i + 1} → ${l}`).join('     '); rotulo(ctx, j, 500, 540, COL.texto, 21, 'center', 600, al2 * clamp(u * 3 - 2) * clamp(1 - pos * 2.4));
      if (pos > 0) rotuloColores(ctx, [['n', COL.oro], ['k', COL.oro, 1], [' palabras  =  ', COL.gris], ['n', COL.oro], ['k', COL.oro, 1], [' repartos', COL.gris]], 500, 560, 27, 600, clamp(pos * 2.4 - 1.4), 'center');
    }
  },
  tocar: {
    entrar(st, P) { st.v = 0; P.decir('<b>Reto:</b> ¿cuántas palabras hay <b>sin dos letras iguales seguidas</b>? Actívalo, y el cuentakilómetros pintará de rojo las prohibidas. Cuéntalas antes de mirar la regla.'); },
    salir(st) { Object.assign(st, { n: 3, k: 3, v: 0, sin: false }); },
    abajo(x, y, st) { const i = cualRueda(x, y, st.k); if (i >= 0) { st.parar('v'); st.agarra = { i, y, v: Math.round(st.v) }; } },
    mover(x, y, st, P, agarrando) { const a = st.agarra; if (!agarrando || !a) return; const p = st.n ** (st.k - 1 - a.i), t = st.n ** st.k, d = Math.round((a.y - y) / 46); st.v = clamp(a.v + d * p, 0, t - 1); st.fino = ((a.y - y) / 46 - d) * 0.35; },
    arriba(st, P) { const a = st.agarra; st.agarra = null; st.fino = 0; if (a) decir(st, P); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">letras n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><span class="etq">ruedas k</span><button type="button" data-v="k-">−</button><span class="valor vk"></span><button type="button" data-v="k+">+</button></div><div class="fila"><button type="button" class="gira">girar solo</button><button type="button" class="sin"></button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.k; div.querySelector('.sin').textContent = `sin repetir vecinas: ${st.sin ? 'sí' : 'no'}`; }; pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const c = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1; st.parar('v'); st[c] = clamp(st[c] + s, c === 'n' ? 2 : 1, c === 'n' ? 5 : 4); st.v = 0; pintar(); decir(st, P); }));
      div.querySelector('.gira').addEventListener('click', () => { const t = st.n ** st.k; st.parar('v'); st.v = 0; st.anima({ v: t - 1, duration: Math.min(14, 1 + t * 0.12), ease: 'none', onComplete: () => decir(st, P) }); });
      div.querySelector('.sin').addEventListener('click', () => { st.sin = !st.sin; pintar(); decir(st, P); });
    },
  },
};

const sitioRueda = (i, k) => { const w = Math.min(92, 380 / k); return [250 + (i - (k - 1) / 2) * w, 220, w - 12]; };
const cualRueda = (x, y, k) => (Math.abs(y - 220) > 90 ? -1 : Array.from({ length: k }, (_, i) => sitioRueda(i, k)).findIndex(([cx, , w]) => Math.abs(x - cx) < w / 2 + 5));
function decir(st, P) {
  const { n, k } = st, t = n ** k;
  if (st.sin) { const s = n * (n - 1) ** (k - 1); P.decir(`Quedan <b>${s}</b> de ${t}: la primera letra es libre (${n}) y cada una de las demás solo tiene que esquivar a la anterior (${n - 1}): $${n} \\cdot ${n - 1}^{${k - 1}} = ${s}$.`); } else P.decir(`$${n}^{${k}} = ${t}$ palabras, que son también los repartos de ${k} objeto${k === 1 ? '' : 's'} en ${n} cajas.`);
}

function pintarTocar(ctx, st) {
  const { n, k } = st, t = n ** k, v = st.agarra ? st.v : aPasos(st.v), w = palabra(Math.round(v), n, k), mal = st.sin && repite(w), R = ruedas(v, n, k);
  R.forEach((r, i) => { const [cx, cy, an] = sitioRueda(i, k); rueda(ctx, cx, cy, r + (st.agarra?.i === i ? st.fino ?? 0 : 0), n, an, 160, 1, { rojo: mal, oro: st.agarra?.i === i ? 0.7 : 0 }); });
  rotuloColores(ctx, [['palabra ', COL.gris], [`${Math.round(v) + 1}`, COL.texto], [` de ${t}`, COL.gris]], 250, 350, 21, 600, 1, 'center');
  if (mal) rotulo(ctx, 'prohibida: repite vecina', 250, 92, COL.rojo, 18, 'center', 600, 1);
  reparto(ctx, w, n, { cx: 740, y0: 92, y1: 230, an: 460 }, 1, 1);
  // todas las palabras, como luces: las que ya han pasado se encienden
  const cols = Math.min(50, t <= 27 ? 9 : t <= 81 ? 27 : t <= 256 ? 32 : 50), filas = Math.ceil(t / cols), p = Math.min(34, 900 / cols, 190 / filas);
  for (let q = 0; q < t; q++) { const u = palabra(q, n, k), x = 500 + ((q % cols) - (cols - 1) / 2) * p, y = 490 + (Math.floor(q / cols) - (filas - 1) / 2) * p, ya = q <= Math.round(v), no = st.sin && repite(u), aqui = q === Math.round(v); if (aqui) brillo(ctx, x, y, 22, COL.oro, 0.8); ctx.fillStyle = rgba(no ? COL.rojo : aqui ? COL.oro : ya ? COL.texto : COL.gris, no ? 0.5 : ya ? 0.95 : 0.35); ctx.beginPath(); ctx.arc(x, y, Math.min(9, p * 0.33), 0, TAU); ctx.fill(); }
}
