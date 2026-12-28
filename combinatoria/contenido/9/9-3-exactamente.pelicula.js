// Película 9-3 · Exactamente R: S₁ crea una copia de cada número por cada propiedad que cumple; −2S₂ manda anticopias que
// chocan con ellas y se aniquilan, y +3S₃ limpia lo que sobra. Solo quedan los que cumplen exactamente una.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';
import { C } from '../../motor/pascal.js';

const PROP = [2, 3, 5], TONO = [COL.violeta, COL.cian, mezcla(COL.violeta, COL.cian, 0.5)], NUM = Array.from({ length: 30 }, (_, i) => i + 1);
const cumple = (n, D) => D.map((d, i) => (n % d === 0 ? i : -1)).filter((i) => i >= 0);
const lugar = (n) => [80 + ((n - 1) % 6) * 108, 85 + Math.floor((n - 1) / 6) * 112];
const T = Object.fromEntries(NUM.map((n) => [n, cumple(n, PROP)])), azar = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
const orbita = (n, i, de, r = 37) => { const [x, y] = lugar(n), a = -Math.PI / 2 + (i / de) * TAU + (de === 2 ? Math.PI / 2 : 0); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
const bola = (ctx, x, y, c, a, r = 8) => { if (a <= 0) return; ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const anti = (ctx, x, y, a, r = 8) => { if (a <= 0) return; ctx.fillStyle = rgba(COL.tinta, a); ctx.strokeStyle = rgba(COL.rosa, a); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r * 0.5, y); ctx.lineTo(x + r * 0.5, y); ctx.stroke(); };
const chispa = (ctx, x, y, d, a = 1) => { if (d <= 0 || d >= 1) return; brillo(ctx, x, y, 34 * (1 - d) + 8, COL.texto, 0.8 * (1 - d) * a); ctx.strokeStyle = rgba(COL.texto, (1 - d) * a); ctx.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const b = (i / 6) * TAU + 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * (8 + 14 * d), y + Math.sin(b) * (8 + 14 * d)); ctx.lineTo(x + Math.cos(b) * (12 + 24 * d), y + Math.sin(b) * (12 + 24 * d)); ctx.stroke(); } };
// Las anticopias de −2S₂: dos por cada pareja de propiedades. Las que tienen una copia delante chocan con ella.
const ANTIS = NUM.flatMap((n) => { const t = T[n].length, k = 2 * C(t, 2); return Array.from({ length: k }, (_, i) => ({ n, i, de: t, choca: i < t, s: azar(n * 7 + i) })); });
const SON2 = NUM.filter((n) => T[n].length === 2).length; void SON2;

function numero(ctx, n, c, a, luz = 0, r = 21) { const [x, y] = lugar(n); if (luz > 0) brillo(ctx, x, y, 52, COL.oro, 0.5 * luz * a); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.1 + 0.15 * luz), a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, 0.8 * a); ctx.lineWidth = 1.6 + luz; ctx.stroke(); rotulo(ctx, n, x, y + 7, c, 20, 'center', 700, a); }

export default {
  W: 1000, H: 620,
  descripcion: 'Los números del 1 al 30 reciben una copia por cada divisor 2, 3 o 5; las anticopias de menos dos S2 las aniquilan y quedan los 14 que cumplen exactamente una propiedad.',
  estado: () => ({ c: [1, 0, 0], d: [2, 3, 5], meta: 'e2', mira: 0, entra: 0, prop: 0, suma: 0, anti: 0, tres: 0, vive: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Del 1 al 30: algunos son múltiplos de <span class="v">2</span>, otros de <span class="c">3</span>, otros de 5. ¿Cuántos cumplen <b>exactamente una</b> de las tres propiedades?',
    'Copias': 'Cada propiedad que se cumple crea una <b>copia</b>. Son $S_1 = 15 + 10 + 6 = 31$. Pero el 12 sale dos veces, y el 30, tres.',
    'El giro': '$S_2$ cuenta parejas de propiedades. Con $-2S_2$ entran dos <span class="r">anticopias</span> por pareja: chocan con las copias del 12 y se aniquilan. Al 30 le llegan <span class="r">seis</span>, y le sobran tres.',
    'Supervivientes': 'Con $+3S_3$ el 30 recupera tres copias y queda en cero. Solo sobreviven <span class="o">14</span> copias: una por cada número con exactamente una propiedad.',
    'Póster': '$N(1) = S_1 - 2S_2 + 3S_3 = 31 - 20 + 3 = 14$. En general, $N(R) = S_R - \\binom{R+1}{1}S_{R+1} + \\binom{R+2}{2}S_{R+2} - \\cdots$',
  },
  leyendaTocar: 'Tú eliges los coeficientes. Cada número muestra las copias (llenas) o anticopias (huecas) que le quedan. Haz clic en uno para ver su cuenta.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Copias').to(st, { prop: 3, duration: 5.4, ease: 'none' }).to(st, { suma: 1, duration: 0.8 }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { anti: 1, duration: 7, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Supervivientes').to(st, { tres: 1, duration: 3, ease: 'none' }).to(st, { vive: 1, duration: 1.2 }).to({}, { duration: 2.2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster);
    // --- los números, con sus copias girando despacio
    NUM.forEach((n, k) => { const a = clamp(st.entra * 2 - k / 30), una = T[n].length === 1, v = st.vive; numero(ctx, n, mezcla(COL.texto, una ? COL.oro : COL.gris, v), a * (una ? 1 : lerp(1, 0.4, v)), una ? v : 0); });
    const cae = (n, i) => clamp((st.prop - i) * 1.5 - (n / 30) * 0.45), golpe = (q) => clamp(st.anti * 3.4 - q.s * 1.7 - (q.n === 30 ? 0.7 : 0));
    NUM.forEach((n) => T[n].forEach((p, i) => { const u = cae(n, p); if (u <= 0) return; const v = clamp(u * 2.2), [ox, oy] = orbita(n, i, T[n].length), cho = ANTIS.find((q) => q.n === n && q.i === i), g = cho ? golpe(cho) : 0, a = g >= 1 ? 0 : 1; bola(ctx, lerp(lugar(n)[0], ox, cubica(v)), lerp(lugar(n)[1], oy, cubica(v)), mezcla(TONO[p], COL.oro, st.vive), v * a); }));
    ANTIS.forEach((q) => { const g = golpe(q), [ox, oy] = q.choca ? orbita(q.n, q.i, q.de) : orbita(q.n, q.i - 3 + 0.5, 3), sx = 700, sy = 290; if (g <= 0) return; const w = suave(clamp(g)), x = lerp(sx, ox, w), y = lerp(sy, oy, w) - Math.sin(w * Math.PI) * 70; if (g < 1) anti(ctx, x, y, clamp(g * 6)); else if (!q.choca) { const z = clamp(st.tres * 2.6 - (q.i - 3) * 0.35 - 0.1); if (z < 1) anti(ctx, ox, oy, 1); if (z > 0 && z < 1) { const ww = suave(z); bola(ctx, lerp(760, ox, ww), lerp(400, oy, ww) - Math.sin(ww * Math.PI) * 50, COL.texto, 1); } chispa(ctx, ox, oy, clamp((st.tres * 2.6 - (q.i - 3) * 0.35 - 1.1) * 1.5)); } if (q.choca) chispa(ctx, ox, oy, clamp((st.anti * 3.4 - q.s * 1.7 - (q.n === 30 ? 0.7 : 0) - 1) * 2.2)); });
    // --- la cuenta
    if (re > 0) {
      const nc = NUM.reduce((s, n) => s + T[n].filter((p) => cae(n, p) > 0.2).length, 0), fin2 = clamp(st.anti * 12 - 11), fin3 = clamp(st.tres * 10 - 9); if (st.prop <= 0) { rotulo(ctx, 'múltiplos de', 830, 200, COL.gris, 23, 'center', 600, st.entra * re); rotuloColores(ctx, [['2', TONO[0]], ['  3  ', TONO[1]], ['5', TONO[2]]], 830, 262, 46, 700, st.entra * re, 'center'); rotulo(ctx, '¿cuántos cumplen', 830, 350, COL.oro, 23, 'center', 600, st.entra * re); rotulo(ctx, 'exactamente una?', 830, 384, COL.oro, 23, 'center', 600, st.entra * re); }
      const s = clamp(st.prop * 4) * re; rotuloColores(ctx, [['S', COL.texto], ['1', COL.texto, -1], [` = ${nc}`, COL.texto]], 725, 170, 34, 700, s); const i = Math.min(2, Math.floor(st.prop)); if (st.prop > 0 && st.prop < 3) rotuloColores(ctx, [['múltiplos de ', COL.gris], [PROP[i], TONO[i]]], 730, 118, 22, 600, re);
      const q = clamp(st.anti * 10) * re; rotuloColores(ctx, [['− 2 · S', COL.rosa], ['2', COL.rosa, -1]], 725, 300, 30, 700, q); rotulo(ctx, '= −20', 884, 300, COL.rosa, 28, 'left', 700, fin2 * re); rotulo(ctx, '2 por cada pareja', 732, 332, COL.gris, 17, 'left', 600, q);
      const z = clamp(st.tres * 10) * re; rotuloColores(ctx, [['+ 3 · S', COL.texto], ['3', COL.texto, -1]], 725, 410, 30, 700, z); rotulo(ctx, '= +3', 884, 410, COL.texto, 28, 'left', 700, fin3 * re); if (st.vive > 0) { rotuloColores(ctx, [['31 − 20 + 3 = ', COL.gris], ['14', COL.oro]], 846, 520, 26, 700, st.vive * re, 'center'); }
    }
    if (po > 0) {
      rotuloColores(ctx, [['N(1) = S', COL.oro], ['1', COL.oro, -1], [' − 2S', COL.oro], ['2', COL.oro, -1], [' + 3S', COL.oro], ['3', COL.oro, -1]], 840, 110, 21, 700, po, 'center'); rotulo(ctx, 'lo que queda de cada uno:', 840, 190, COL.gris, 18, 'center', 600, po);
      [['cumple 1', '1', '1'], ['cumple 2', '2 − 2', '0'], ['cumple 3', '3 − 6 + 3', '0']].forEach(([a, b, c], k) => { const y = 250 + k * 62; rotulo(ctx, a, 710, y, COL.texto, 17, 'left', 600, po); if (b !== c) rotulo(ctx, `${b} =`, 932, y, COL.gris, 17, 'right', 600, po); rotulo(ctx, c, 950, y, c === '1' ? COL.oro : COL.gris, 25, 'center', 700, po); }); rotulo(ctx, '14', 840, 500, COL.oro, 66, 'center', 700, po); rotulo(ctx, 'exactamente una', 840, 540, COL.oro, 20, 'center', 600, po);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { c: [1, 0, 0], d: [2, 3, 5], meta: 'e2', mira: 0 }); P.decir('<b>Reto:</b> encuentra los tres coeficientes que dejan <b>una</b> copia a los que cumplen <b>exactamente 2</b> y <b>cero</b> a todos los demás. Luego prueba «al menos 2».'); },
    salir(st) { Object.assign(st, { c: [1, 0, 0], d: [2, 3, 5], meta: 'e2', mira: 0 }); },
    abajo(x, y, st, P) { const n = NUM.find((q) => Math.hypot(lugar(q)[0] - x, lugar(q)[1] - y) < 46); if (!n) return; st.mira = n; const D = cumple(n, st.d), k = D.length; P.decir(k ? `El ${n} cumple ${k}: sale ${C(k, 1)} ${C(k, 1) === 1 ? 'vez' : 'veces'} en $S_1$, ${C(k, 2)} en $S_2$ y ${C(k, 3)} en $S_3$. Le quedan $${suma(st.c.map((c, j) => c * C(k, j + 1)))} = ${neto(st, k)}$.` : `El ${n} no cumple ninguna: no aparece en ningún $S_j$ y siempre se queda en 0.`); },
    panel(div, st, P) {
      div.innerHTML = [1, 2, 3].map((j) => `<div class="fila"><span class="etq">coeficiente de S${'₁₂₃'[j - 1]}</span><button type="button" data-c="${j - 1}" data-v="-1">−</button><span class="valor c${j - 1}"></span><button type="button" data-c="${j - 1}" data-v="1">+</button></div>`).join('') + '<div class="fila"><span class="etq">quiero</span>' + Object.entries(METAS).map(([k, m]) => `<button type="button" data-m="${k}">${m.t}</button>`).join('') + '</div><div class="fila"><span class="etq">múltiplos de</span>' + [0, 1, 2].map((i) => `<button type="button" class="valor" data-d="${i}"></button>`).join('') + '</div>';
      const pinta = () => { st.c.forEach((c, j) => { div.querySelector(`.c${j}`).textContent = firma(c); }); div.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === st.meta)); div.querySelectorAll('[data-m]').forEach((b) => { b.style.opacity = b.dataset.m === st.meta ? '1' : '.5'; }); div.querySelectorAll('[data-d]').forEach((b) => { b.textContent = st.d[+b.dataset.d]; }); }; pinta();
      const di = () => { const m = METAS[st.meta], ok = [1, 2, 3].every((k) => neto(st, k) === m.f(k)), N = NUM.reduce((s, n) => s + neto(st, cumple(n, st.d).length), 0); if (ok) P.decir(`<b class="o">¡Exacto!</b> Los que cumplen ${m.t} son $${suma(st.c.map((c, j) => c * sj(st, j + 1)))} = ${N}$. No hay otros coeficientes que sirvan.`); else { const k = [1, 2, 3].find((q) => neto(st, q) !== m.f(q)); P.decir(`Los que cumplen ${k} se quedan con ${firma(neto(st, k))} y deberían tener ${m.f(k)}. ¿Qué coeficiente lo arregla sin tocar a los que cumplen menos?`); } };
      div.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { const j = +b.dataset.c; st.c[j] = clamp(st.c[j] + +b.dataset.v, -6, 6); pinta(); di(); })); div.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.meta = b.dataset.m; pinta(); di(); }));
      div.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.d; do st.d[i] = st.d[i] >= 9 ? 2 : st.d[i] + 1; while (st.d.filter((q) => q === st.d[i]).length > 1); pinta(); di(); }));
    },
  },
};
const METAS = { e1: { t: 'exactamente 1', f: (k) => (k === 1 ? 1 : 0) }, e2: { t: 'exactamente 2', f: (k) => (k === 2 ? 1 : 0) }, m2: { t: 'al menos 2', f: (k) => (k >= 2 ? 1 : 0) } };
const firma = (v) => (v < 0 ? `−${-v}` : `${v}`), suma = (L) => L.map((v, i) => (i ? (v < 0 ? ` - ${-v}` : ` + ${v}`) : `${v}`)).join('');
const neto = (st, k) => st.c.reduce((s, c, j) => s + c * C(k, j + 1), 0), sj = (st, j) => NUM.reduce((s, n) => s + C(cumple(n, st.d).length, j), 0);
function pintarTocar(ctx, st, t) {
  const m = METAS[st.meta]; NUM.forEach((n) => { const k = cumple(n, st.d).length, v = neto(st, k), bien = v === m.f(k), c = bien ? (v === 1 ? COL.oro : COL.gris) : COL.texto; numero(ctx, n, c, bien && v === 0 ? 0.55 : 1, bien && v === 1 ? 1 : 0); if (n === st.mira) { ctx.strokeStyle = rgba(COL.cian, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(...lugar(n), 26, 0, TAU); ctx.stroke(); } const q = Math.min(8, Math.abs(v)); for (let i = 0; i < q; i++) { const [x, y] = orbita(n, i + t * 0.06 * q, q); if (v > 0) bola(ctx, x, y, bien ? COL.oro : COL.cian, 1, 7); else anti(ctx, x, y, 1, 7); } if (Math.abs(v) > 8) rotulo(ctx, firma(v), lugar(n)[0] + 34, lugar(n)[1] - 34, COL.rosa, 15, 'center', 700, 1); });
  rotulo(ctx, `quiero: ${m.t}`, 840, 70, COL.oro, 21, 'center', 700, 1); rotulo(ctx, 'cumple', 735, 118, COL.gris, 16, 'center', 600, 1); rotulo(ctx, 'le quedan', 850, 118, COL.gris, 16, 'center', 600, 1); rotulo(ctx, 'meta', 948, 118, COL.gris, 16, 'center', 600, 1);
  for (let k = 0; k <= 3; k++) { const v = neto(st, k), ok = v === m.f(k), y = 158 + k * 44; rotulo(ctx, k, 735, y, COL.texto, 23, 'center', 700, 1); rotulo(ctx, firma(v), 850, y, ok ? COL.oro : COL.rosa, 23, 'center', 700, 1); rotulo(ctx, m.f(k), 948, y, COL.gris, 23, 'center', 700, 1); }
  st.c.forEach((c, j) => { const y = 372 + j * 44, s = sj(st, j + 1); rotuloColores(ctx, [[`${firma(c)} · S`, c ? COL.texto : COL.gris], [j + 1, c ? COL.texto : COL.gris, -1], [` = ${firma(c)} · ${s}`, COL.gris]], 725, y, 21, 600, 1); }); ctx.strokeStyle = rgba(COL.gris, 0.5); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(720, 482); ctx.lineTo(965, 482); ctx.stroke(); const N = st.c.reduce((s, c, j) => s + c * sj(st, j + 1), 0), ok = [1, 2, 3].every((k) => neto(st, k) === m.f(k)); rotulo(ctx, firma(N), 840, 545, ok ? COL.oro : COL.texto, 54, 'center', 700, 1);
}
