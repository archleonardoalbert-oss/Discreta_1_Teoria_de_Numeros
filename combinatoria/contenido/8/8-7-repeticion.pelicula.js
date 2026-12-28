// Película 8-7 · Letras repetidas: a₁a₂a₃b₁b₂b₃ se ordenan de 720 maneras. Cae agua, los subíndices se disuelven y las
// filas que ahora son iguales se atraen y se funden, de 36 en 36: 720 → 20.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, SUB = '₀₁₂₃₄₅₆₇₈₉', fact = (n) => (n <= 1 ? 1 : n * fact(n - 1)), miles = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
const TONO = { a: COL.violeta, b: COL.cian, c: COL.texto, d: COL.rosa, e: COL.oro };
const perms = (L) => (L.length <= 1 ? [L] : L.flatMap((x, i) => perms([...L.slice(0, i), ...L.slice(i + 1)]).map((r) => [x, ...r])));
/** Las reordenaciones distintas de una palabra. */
export function reordena(s) { const r = new Set(); const va = (pre, resto) => { if (!resto) { r.add(pre); return; } for (const c of new Set(resto)) va(pre + c, resto.replace(c, '')); }; va('', [...s].sort().join('')); return [...r]; }

// Las 720 filas: letras 0-2 son las tres a; 3-5, las tres b.
const FILAS = perms([0, 1, 2, 3, 4, 5]), PALS = reordena('aaabbb'), letra = (x) => (x < 3 ? 'a' : 'b');
const CUAL = FILAS.map((f) => PALS.indexOf(f.map(letra).join(''))), azar = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
const SITIO = (() => { const o = FILAS.map((_, i) => i).sort((a, b) => azar(a) - azar(b)), s = []; o.forEach((f, i) => { s[f] = i; }); return s; })();

/** Una ficha con su letra y, si lo lleva, el subíndice tatuado. */
function ficha(ctx, x, y, l, sub, tatuaje, e, alfa, caida = 0) {
  const w = 58 * e, c = TONO[l]; ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.16), alfa); ctx.strokeStyle = rgba(c, 0.95 * alfa); ctx.lineWidth = Math.max(1, 2 * e); ctx.beginPath(); ctx.roundRect(x - w / 2, y - w / 2, w, w, 9 * e); ctx.fill(); ctx.stroke(); rotulo(ctx, l, x - (tatuaje > 0 ? 7 * e : 0) * clamp(tatuaje), y + 12 * e, c, Math.round(36 * e), 'center', 700, alfa);
  if (tatuaje > 0) rotulo(ctx, SUB[sub], x + 14 * e, y + 17 * e + caida * 46 * e, mezcla(COL.texto, COL.cian, caida), Math.round(26 * e), 'center', 700, alfa * tatuaje * (1 - caida * 0.85));
}
function lluvia(ctx, t, u, alfa) { for (let i = 0; i < 170; i++) { const x = azar(i) * 1000, v = 0.7 + azar(i + 200) * 0.6, y = ((t * v * 620 + azar(i + 400) * 900) % 760) - 60; ctx.strokeStyle = rgba(COL.cian, 0.5 * u * alfa); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 20); ctx.stroke(); } }

export default {
  W: 1000, H: 620,
  descripcion: 'Con subíndices, seis letras se ordenan de 720 maneras; al lavarlos, las filas iguales se funden de 36 en 36 y quedan las 20 palabras de aaabbb.',
  estado: () => ({ cu: { a: 2, b: 1, c: 1, d: 1 }, lavadas: [], entra: 0, cambia: 0, tinta: 0, campo: 0, agua: 0, lava: 0, funde: 0, porque: 0, abre: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Cuántas palabras se forman reordenando $a\\,a\\,a\\,b\\,b\\,b$? Cuidado: si se intercambian dos $a$, <b>no cambia nada</b>. No son $6! = 720$.',
    'Tatuar': 'Un truco: tatuar un subíndice en cada letra. Ahora $a_1, a_2, a_3, b_1, b_2, b_3$ son <b>distintas</b>, y se ordenan de $6! = 720$ maneras. Cada rayita es una de ellas.',
    'El giro': 'Cae agua y los subíndices se <span class="c">borran</span>. Muchas filas que eran distintas ahora son iguales: se atraen y se funden. De 720 quedan <span class="o">20</span>.',
    'Por qué': '¿De cuántas filas venía cada palabra? De todas las maneras de tatuarla: $3!$ para las $a$ y $3!$ para las $b$, $6 \\cdot 6 = 36$. Y $720 \\div 36 = 20$.',
    'Póster': 'Con $n$ letras de las que se repiten $n_1, n_2, \\ldots$ hay $\\frac{n!}{n_1!\\,n_2!\\cdots}$ palabras distintas.',
  },
  leyendaTocar: 'Elige cuántas letras hay de cada tipo y haz clic en un grupo para lavarle los subíndices: el número se divide.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4, ease: 'power2.out' }).to(st, { cambia: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Tatuar').to(st, { tinta: 1, duration: 2.2, ease: 'none' }).to({}, { duration: 1 }).to(st, { campo: 1, duration: 4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { agua: 1, duration: 0.8 }).to(st, { lava: 1, duration: 3.4, ease: 'none' }).to(st, { agua: 0, duration: 0.8 }).to(st, { funde: 1, duration: 4.4, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Por qué').to(st, { porque: 1, duration: 1.6, ease: 'none' }).to(st, { abre: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 2.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [campo, porque] = relevo(st.porque), arriba = cubica(clamp(st.campo * 4)), f = cubica(clamp((st.cambia * 2) % 1 * 1.3)), vuelta = st.cambia >= 0.5;
    // --- las seis fichas de arriba
    if (st.entra > 0 && campo > 0) {
      const al = st.entra * campo * clamp(1 - st.funde * 5), e = lerp(1.7, 0.78, arriba), Y = lerp(290, 46, arriba), dx = lerp(118, 54, arriba);
      [0, 1, 2, 3, 4, 5].forEach((x, i) => { const mueve = st.cambia > 0 && st.cambia < 1 && (x === 0 || x === 2), d = mueve ? (x === 0 ? 2 : -2) * (vuelta ? 1 - f : f) : 0; ficha(ctx, 500 + (i + d - 2.5) * dx, Y - (mueve ? Math.sin(Math.PI * f) * (x ? 80 : -80) : 0), letra(x), (x % 3) + 1, clamp(st.tinta * 7 - i), e, al, clamp(st.lava * 2 - i * 0.12)); });
      if (st.tinta === 0) rotulo(ctx, st.cambia > 0.4 ? 'intercambiadas… y es la misma palabra' : '¿cuántas palabras?', 500, 470, st.cambia > 0.4 ? COL.rosa : COL.oro, 25, 'center', 600, st.entra);
    }
    // --- las 720 filas
    if (st.campo > 0 && campo > 0) {
      const w = 5, g = st.funde; FILAS.forEach((fila, i) => {
        const s = SITIO[i], u = clamp(st.campo * 1.7 - 0.3 - (s / 720) * 0.7); if (u <= 0) return; const q = CUAL[i], x0 = 62 + (s % 24) * 38, y0 = 112 + Math.floor(s / 24) * 15.4, x1 = 500 + ((q % 5) - 2) * 178, y1 = 160 + Math.floor(q / 5) * 108, v = cubica(clamp(g * 1.9 - azar(i) * 0.6)), primera = i === FILAS.findIndex((_, j) => CUAL[j] === q); if (v >= 1 && !primera) return;
        const x = lerp(x0, x1, v), y = lerp(y0, y1, v), e = primera ? lerp(1, 4.6, cubica(clamp(g * 3 - 2))) : 1; fila.forEach((z, k) => { const c = TONO[letra(z)], tono = mezcla(c, COL.texto, [0, 0.42, 0.8][z % 3] * (1 - st.lava)); ctx.fillStyle = rgba(e > 1.5 ? mezcla(COL.tinta, c, 0.2) : tono, u * campo * 0.95); ctx.fillRect(x + (k - 2.5) * w * e - (w * e) / 2, y - 4 * e, w * e - 0.8, 8 * e * (e > 1.5 ? 0.78 : 1)); if (e > 2.5) rotulo(ctx, letra(z), x + (k - 2.5) * w * e, y + 4, c, 21, 'center', 700, clamp((e - 2.5) / 2) * campo); });
        if (v > 0.9 && v < 1) brillo(ctx, x1, y1, 24, COL.oro, 0.05);
      });
      if (g === 0) rotuloColores(ctx, [['6! = ', COL.gris], ['720', COL.texto], [st.lava > 0 ? '  filas… pero muchas ya son iguales' : ' filas distintas', COL.gris]], 500, 604, 22, 600, clamp(st.campo * 3 - 2) * campo, 'center'); else if (g > 0.85) rotuloColores(ctx, [['720  →  ', COL.gris], ['20', COL.oro], [' palabras', COL.gris]], 500, 80, 28, 600, clamp(g * 7 - 6) * campo, 'center');
    }
    if (st.agua > 0) lluvia(ctx, t, st.agua, 1);
    // --- por qué 36: las tatuaciones de una misma palabra
    if (porque > 0) {
      const W = 'abbaba', A = perms([1, 2, 3]), al = porque; [...W].forEach((l, i) => ficha(ctx, 500 + (i - 2.5) * 66, 62, l, 1, 0, 0.95, al));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const u = cubica(clamp(st.abre * 2.4 - (i * 6 + j) * 0.036)); if (u <= 0) continue; let na = 0, nb = 0; const x = lerp(500, 210 + j * 140, u), y = lerp(62, 176 + i * 64, u); ctx.strokeStyle = rgba(COL.gris, 0.4 * u * al); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - 62, y - 21, 124, 42, 8); ctx.stroke(); [...W].forEach((l, k) => { const s = l === 'a' ? A[i][na++] : A[j][nb++]; rotulo(ctx, l, x + (k - 2.5) * 19.5 - 3, y + 6, TONO[l], 19, 'center', 700, u * al); rotulo(ctx, SUB[s], x + (k - 2.5) * 19.5 + 6, y + 10, COL.texto, 15, 'center', 700, u * al); }); }
      const v = clamp(st.abre * 4 - 3) * al * (1 - st.poster); rotulo(ctx, '3! maneras para las b  →', 560, 132, COL.cian, 18, 'center', 600, v); ['3! maneras', 'para las a', '↓'].forEach((q, i) => rotulo(ctx, q, 74, 312 + i * 26, COL.violeta, 18, 'center', 600, v));
      rotuloColores(ctx, [['720 ÷ (6 · 6) = 720 ÷ 36 = ', COL.texto], ['20', COL.oro]], 500, 588, 25, 600, v, 'center');
      if (st.poster > 0) rotuloColores(ctx, [['n! / (n', COL.oro], ['1', COL.oro, -1], ['! · n', COL.oro], ['2', COL.oro, -1], ['! ⋯)', COL.oro], ['     6! / (3! · 3!) = 20', COL.texto]], 500, 588, 27, 600, clamp(st.poster * 2 - 1), 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { lavadas: [], cu: { a: 2, b: 1, c: 1, d: 0 } }); P.decir('<b>Reto:</b> encuentra una palabra de <b>5 letras</b> con exactamente <b>30</b> reordenaciones distintas.'); },
    salir(st) { Object.assign(st, { lavadas: [] }); },
    abajo(x, y, st, P) { const g = (st._grupos ?? []).find((q) => x > q.x0 && x < q.x1 && y > 60 && y < 210); if (g) lavar(st, P, g.l); },
    panel(div, st, P) {
      div.innerHTML = ['a', 'b', 'c', 'd'].map((l) => `<div class="fila"><span class="etq">letras ${l}</span><button type="button" data-v="${l}-">−</button><span class="valor v${l}"></span><button type="button" data-v="${l}+">+</button></div>`).join('') + '<div class="fila"><button type="button" class="todo">lavar todo</button><button type="button" class="tat">volver a tatuar</button></div>';
      const pintar = () => ['a', 'b', 'c', 'd'].forEach((l) => { div.querySelector(`.v${l}`).textContent = st.cu[l]; }); pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const l = bt.dataset.v[0], v = clamp(st.cu[l] + (bt.dataset.v[1] === '+' ? 1 : -1), 0, 4), otra = { ...st.cu, [l]: v }, n = Object.values(otra).reduce((a, b) => a + b, 0); if (n < 1 || n > 8) return; st.cu = otra; st.lavadas = []; pintar(); }));
      div.querySelector('.todo').addEventListener('click', () => { for (const l of 'abcd') if (st.cu[l] > 1 && !st.lavadas.includes(l)) st.lavadas = [...st.lavadas, l]; cuentaDe(st, P); });
      div.querySelector('.tat').addEventListener('click', () => { st.lavadas = []; });
    },
  },
};
function lavar(st, P, l) { if (st.lavadas.includes(l)) return; if (st.cu[l] < 2) { P.decir(`Solo hay una $${l}$: lavarla no iguala ninguna fila, porque $1! = 1$.`); return; } st.lavadas = [...st.lavadas, l]; st.gotas = performance.now(); cuentaDe(st, P, l); }
function cuentaDe(st, P, l) {
  const n = Object.values(st.cu).reduce((a, b) => a + b, 0), lim = Object.keys(st.cu).filter((q) => st.cu[q] > 1).every((q) => st.lavadas.includes(q)), v = st.lavadas.reduce((a, q) => a / fact(st.cu[q]), fact(n)), den = st.lavadas.map((q) => `${st.cu[q]}!`).join(' \\cdot ') || '1';
  if (lim && n === 5 && v === 30) P.decir('<b class="o">¡Eso es!</b> $\\frac{5!}{2! \\cdot 2!} = \\frac{120}{4} = 30$: dos letras repetidas dos veces y una suelta, como en KAYAK.');
  else P.decir(`${l ? `Las $${l}$ ya son iguales: cada fila valía por ${fact(st.cu[l])}. ` : ''}$\\frac{${n}!}{${den}} = ${miles(v).replace(/ /g, '\\,')}$${lim ? ' palabras distintas.' : ', y aún quedan subíndices.'}`);
}
function pintarTocar(ctx, st, t) {
  const L = Object.entries(st.cu).flatMap(([l, k]) => Array.from({ length: k }, (_, i) => [l, i + 1])), n = L.length, dx = Math.min(98, 860 / n), e = Math.min(1.35, dx / 70), g = {}; st._baja ??= {};
  L.forEach(([l, s], i) => { const x = 500 + (i - (n - 1) / 2) * dx, id = l + s, v = (st._baja[id] = lerp(st._baja[id] ?? 0, st.lavadas.includes(l) ? 1 : 0, 0.07)); (g[l] ??= { l, x0: x - dx / 2, x1: x }).x1 = x + dx / 2; ficha(ctx, x, 135, l, s, 1 - clamp(v * 1.05 - 0.05), e, 1, v); }); st._grupos = Object.values(g);
  if (st.gotas && performance.now() - st.gotas < 1300) lluvia(ctx, t, Math.sin((Math.PI * (performance.now() - st.gotas)) / 1300), 1);
  for (const q of st._grupos) if (st.cu[q.l] > 1 && !st.lavadas.includes(q.l)) rotulo(ctx, 'lavar', (q.x0 + q.x1) / 2, 214, TONO[q.l], 17, 'center', 600, 0.65 + 0.35 * Math.sin(t * 3));
  const v = st.lavadas.reduce((a, q) => a / fact(st.cu[q]), fact(n)); rotuloColores(ctx, [[`${n}!`, COL.texto], ...st.lavadas.flatMap((q) => [[' ÷ ', COL.gris], [`${st.cu[q]}!`, TONO[q]]]), [' = ', COL.gris], [miles(v), COL.oro]], 500, 280, 34, 700, 1, 'center');
  const R = reordena(L.map(([l]) => l).join('')), lim = v === R.length; if (lim && R.length <= 60) { const cols = Math.min(10, Math.ceil(Math.sqrt(R.length * 1.9))), an = 900 / cols, tam = Math.min(26, (an / n) * 1.2); R.forEach((w, i) => { const x = 500 + ((i % cols) - (cols - 1) / 2) * an, y = 350 + Math.floor(i / cols) * Math.min(48, 240 / Math.ceil(R.length / cols)); [...w].forEach((c, k) => rotulo(ctx, c, x + (k - (n - 1) / 2) * tam * 0.68, y, TONO[c], tam, 'center', 700, 1)); }); } else rotulo(ctx, lim ? `${miles(v)} palabras: demasiadas para escribirlas` : `${miles(v)} filas, muchas repetidas en cuanto se laven`, 500, 420, COL.gris, 20, 'center', 600, 1);
}
