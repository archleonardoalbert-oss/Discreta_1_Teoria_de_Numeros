// Película 8-3 · Elegir es dejar fuera: un comité es una foto con los elegidos en oro y el resto en cian. Al revelar su
// negativo, los de fuera pasan a ser los elegidos: cada foto de 3 es la de otro comité, de 7. C(10, 3) = C(10, 7).
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, binomio } from '../../motor/pinceles.js';
import { comites } from '../7/7-6-combinacion.pelicula.js';

const TAU = Math.PI * 2, C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
const LETRAS = 'abcdefghijkl', TODOS = comites(10, 3).map((w) => [...w].map((c) => LETRAS.indexOf(c))), NUESTRO = [0, 3, 7];

/** Una persona: cabeza y hombros. `oro` de 0 a 1. */
function persona(ctx, x, y, r, oro, alfa, nombre = '') {
  const c = mezcla(COL.cian, COL.oro, oro); if (oro > 0.5 && r > 10) brillo(ctx, x, y, r * 2.1, COL.oro, 0.45 * (oro * 2 - 1) * alfa);
  ctx.fillStyle = rgba(mezcla(COL.tinta, c, lerp(0.28, 0.85, oro)), alfa); ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = Math.max(1, r * 0.08);
  ctx.beginPath(); ctx.arc(x, y - r * 0.42, r * 0.44, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r * 0.82, y + r * 0.86); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.12, x, y + r * 0.12); ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.12, x + r * 0.82, y + r * 0.86); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (nombre) rotulo(ctx, nombre, x, y + r * 0.72, oro > 0.5 ? COL.tinta : c, Math.round(r * 0.5), 'center', 700, alfa);
}
/** Una foto con n personas en `cols` columnas. `neg` (0…1) es hasta dónde ha pasado el revelado, de izquierda a derecha. */
function foto(ctx, x, y, an, al, n, cols, elegidos, neg, alfa, { nombres = true, marco = COL.gris } = {}) {
  const filas = Math.ceil(n / cols), dx = an / cols, dy = al / filas, r = Math.min(dx * 0.4, dy * 0.42); ctx.fillStyle = rgba(COL.texto, 0.025 * alfa); ctx.strokeStyle = rgba(marco, 0.8 * alfa); ctx.lineWidth = an > 200 ? 2.5 : 1; ctx.beginPath(); ctx.roundRect(x, y, an, al, an > 200 ? 12 : 3); ctx.fill(); ctx.stroke();
  for (let i = 0; i < n; i++) { const px = x + ((i % cols) + 0.5) * dx, py = y + (Math.floor(i / cols) + 0.5) * dy, pasa = clamp((neg * 1.2 - 0.1 - (px - x) / an) * 9 + 0.5), dentro = elegidos.includes(i), oro = lerp(dentro ? 1 : 0, dentro ? 0 : 1, neg <= 0 ? 0 : neg >= 1 ? 1 : pasa); if (r > 9) persona(ctx, px, py, r, oro, alfa, nombres ? LETRAS[i] : ''); else { ctx.fillStyle = rgba(mezcla(COL.cian, COL.oro, oro), (0.45 + 0.55 * oro) * alfa); ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); } }
  if (neg > 0 && neg < 1) { const X = x + an * clamp(neg * 1.2 - 0.1); ctx.strokeStyle = rgba(COL.texto, 0.9 * alfa); ctx.lineWidth = an > 200 ? 4 : 1.4; ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X, y + al); ctx.stroke(); if (an > 200) brillo(ctx, X, y + al / 2, 70, COL.texto, 0.35 * alfa); }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una foto de diez personas con tres elegidas en oro se invierte y las siete de fuera pasan a ser las elegidas; las 120 fotos se invierten en cascada: C(10, 3) = C(10, 7).',
  estado: () => ({ n: 10, sel: [0, 3, 7], vistos: [], entra: 0, elige: 0, neg: 0, galeria: 0, negG: 0, poster: 0 }),
  leyendas: {
    'Gancho': '$\\binom{10}{3}$ y $\\binom{10}{7}$ valen lo mismo, 120. Se puede ver <b>sin hacer ninguna cuenta</b>: basta una cámara.',
    'Elegir': 'Una foto de 10 personas. Elegimos un comité de 3, en <span class="o">oro</span>. Pero al elegir a 3 también hemos señalado a los 7 que se quedan fuera, en <span class="c">cian</span>.',
    'El giro': 'Revelamos el <b>negativo</b>: el oro pasa a cian y el cian a oro. La misma foto es ahora un comité de <span class="o">7</span>.',
    'La galería': 'Las 120 fotos de los comités de 3, y sus negativos. Cada foto tiene <b>un</b> negativo, y al revelarlo otra vez vuelve la original: es una biyección con los comités de 7.',
    'Póster': 'Elegir $k$ es lo mismo que elegir a los $n - k$ que se quedan fuera: $\\binom{n}{k} = \\binom{n}{n-k}$.',
  },
  leyendaTocar: 'Haz clic en las personas para elegirlas. A la derecha, el negativo responde a la vez.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'power2.out' }).to({}, { duration: 2 })
      .addLabel('Elegir').to(st, { elige: 3, duration: 3.6, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('El giro').to(st, { neg: 1, duration: 2.8, ease: 'power1.inOut' }).to({}, { duration: 2.6 })
      .addLabel('La galería').to(st, { galeria: 1, duration: 3, ease: 'none' }).to({}, { duration: 1.6 }).to(st, { negG: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 2, ease: 'none' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    const g = st.galeria, sale = clamp(1 - g * 3);
    if (sale > 0 && st.poster === 0) {
      const al = st.entra * sale, k = Math.floor(st.elige + 1e-6), sel = NUESTRO.slice(0, k); foto(ctx, 130, 120, 740, 380, 10, 5, sel, st.neg, al);
      const m = st.elige - k; if (m > 0 && k < 3) { const i = NUESTRO[k], x = 130 + ((i % 5) + 0.5) * 148, y = 120 + (Math.floor(i / 5) + 0.5) * 190; ctx.strokeStyle = rgba(COL.oro, m); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, lerp(120, 74, cubica(m)), 0, TAU); ctx.stroke(); }
      const d = st.neg >= 0.5; if (st.elige > 0) rotuloColores(ctx, [['elegidos: ', COL.gris], [`${d ? 7 : k}`, COL.oro], ['        fuera: ', COL.gris], [`${d ? 3 : 10 - k}`, COL.cian]], 500, 560, 26, 600, al * (st.neg > 0 && st.neg < 1 ? Math.abs(st.neg - 0.5) * 2 : 1), 'center');
      else { binomio(ctx, 10, 3, 400, 58, 24, COL.oro, al); rotulo(ctx, '=', 500, 68, COL.gris, 32, 'center', 700, al); binomio(ctx, 10, 7, 600, 58, 24, COL.oro, al); rotulo(ctx, '?', 668, 70, COL.gris, 32, 'center', 700, al); }
    }
    if (g > 0.25 && st.poster < 0.5) {
      const al = clamp(1 - st.poster * 2), an = 56, h = 34; TODOS.forEach((s, i) => { const c = i % 15, f = Math.floor(i / 15), u = cubica(clamp((g - 0.25) * 3 - (c + f) * 0.07)); if (u <= 0) return; const v = clamp(st.negG * 3.4 - (c + f * 1.6) * 0.09); foto(ctx, 500 + (c - 7) * 62 - (an / 2) * u, 318 + (f - 3.5) * 56 - (h / 2) * u, an * u, h * u, 10, 5, s, v, al, { nombres: false }); });
      const d = st.negG >= 1; rotuloColores(ctx, d ? [['120 comités de ', COL.gris], ['7', COL.oro]] : st.negG > 0 ? [['revelando…', COL.gris]] : [['120 comités de ', COL.gris], ['3', COL.oro]], 500, 54, 26, 600, al * clamp(g * 3 - 1.4), 'center');
    }
    if (st.poster > 0.5) {
      const al = clamp(st.poster * 2 - 1); foto(ctx, 60, 190, 400, 230, 10, 5, NUESTRO, 0, al, { nombres: false }); foto(ctx, 540, 190, 400, 230, 10, 5, NUESTRO, 1, al, { nombres: false });
      ctx.strokeStyle = rgba(COL.oro, 0.9 * al); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(472, 305); ctx.lineTo(528, 305); ctx.moveTo(482, 295); ctx.lineTo(472, 305); ctx.lineTo(482, 315); ctx.moveTo(518, 295); ctx.lineTo(528, 305); ctx.lineTo(518, 315); ctx.stroke();
      binomio(ctx, 'n', 'k', 400, 520, 27, COL.oro, al); rotulo(ctx, '=', 500, 532, COL.gris, 36, 'center', 700, al); binomio(ctx, 'n', 'n−k', 610, 520, 27, COL.oro, al); rotulo(ctx, 'positivo', 260, 160, COL.gris, 19, 'center', 600, al); rotulo(ctx, 'negativo', 740, 160, COL.gris, 19, 'center', 600, al);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { vistos: [st.sel.length, st.n - st.sel.length] }); P.decir('<b>Reto:</b> con 10 personas, ¿para qué $k$ hay <b>más</b> fotos distintas? Prueba tamaños: cada uno que visites enciende su barra, y la de su negativo.'); },
    salir(st) { Object.assign(st, { n: 10, sel: [0, 3, 7], vistos: [] }); },
    abajo(x, y, st, P) {
      const [cols, filas] = rejilla(st.n), c = Math.floor((x - 40) / (440 / cols)), f = Math.floor((y - 90) / (270 / filas)), cN = Math.floor((x - 520) / (440 / cols)); if (f < 0 || f >= filas) return;
      const col = c >= 0 && c < cols ? c : cN >= 0 && cN < cols ? cN : -1, i = f * cols + col; if (col < 0 || i >= st.n) return;
      st.sel = st.sel.includes(i) ? st.sel.filter((q) => q !== i) : [...st.sel, i]; const k = st.sel.length, n = st.n; st.vistos = [...new Set([...st.vistos, k, n - k])];
      if (n === 10 && k === 5) P.decir('<b class="o">¡Eso es!</b> $\\binom{10}{5} = 252$, el máximo. El 5 es su propio negativo: elegir a la mitad es dejar fuera a la otra mitad.'); else P.decir(`Foto de ${k} y negativo de ${n - k}: $\\binom{${n}}{${k}} = \\binom{${n}}{${n - k}} = ${C(n, k)}$.`);
    },
    panel(div, st) { div.innerHTML = '<div class="fila"><span class="etq">personas</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div>'; const vn = div.querySelector('.vn'); vn.textContent = st.n; div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 2, 12); st.sel = st.sel.filter((i) => i < st.n); st.vistos = [st.sel.length, st.n - st.sel.length]; vn.textContent = st.n; })); },
  },
};

const rejilla = (n) => { const cols = n <= 4 ? n : Math.ceil(n / 2); return [cols, Math.ceil(n / cols)]; };
function pintarTocar(ctx, st) {
  const { n, sel } = st, [cols] = rejilla(n), k = sel.length; foto(ctx, 40, 90, 440, 270, n, cols, sel, 0, 1); foto(ctx, 520, 90, 440, 270, n, cols, sel, 1, 1);
  rotuloColores(ctx, [['elegidos: ', COL.gris], [`${k}`, COL.oro]], 260, 62, 23, 600, 1, 'center'); rotuloColores(ctx, [['en el negativo: ', COL.gris], [`${n - k}`, COL.oro]], 740, 62, 23, 600, 1, 'center');
  const paso = Math.min(76, 860 / (n + 1)), max = C(n, Math.floor(n / 2)); for (let q = 0; q <= n; q++) { const x = 500 + (q - n / 2) * paso, ya = st.vistos.includes(q), aqui = q === k || q === n - k, h = (C(n, q) / max) * 150; if (ya) { ctx.fillStyle = rgba(aqui ? COL.oro : COL.violeta, aqui ? 0.85 : 0.45); ctx.fillRect(x - paso * 0.34, 574 - h, paso * 0.68, h); rotulo(ctx, C(n, q), x, 566 - h, aqui ? COL.oro : COL.gris, 16, 'center', 600, 1); } else rotulo(ctx, '?', x, 562, COL.gris, 18, 'center', 600, 0.6); rotulo(ctx, q, x, 598, aqui ? COL.oro : COL.gris, 16, 'center', 600, 1); }
  ctx.strokeStyle = rgba(COL.gris, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(500 - ((n + 1) / 2) * paso, 575); ctx.lineTo(500 + ((n + 1) / 2) * paso, 575); ctx.stroke();
}
