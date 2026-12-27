// Película 7-6 · Combinación: una galaxia de 720 estrellas, cada una un comité con cargos. Al borrar los cargos, las seis
// estrellas de las mismas tres personas se atraen y se funden en una: 720 ÷ 6 = 120.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, binomio, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, LETRAS = 'abcdefghij';
/** Los subconjuntos de k letras de las n primeras, en orden alfabético. */
export const comites = (n, k, desde = 0) => (k === 0 ? [''] : Array.from({ length: Math.max(0, n - desde) }, (_, i) => desde + i).flatMap((i) => comites(n, k - 1, i + 1).map((r) => LETRAS[i] + r)));
export const ordenes = (s) => (s.length <= 1 ? [s] : [...s].flatMap((c, i) => ordenes(s.slice(0, i) + s.slice(i + 1)).map((r) => c + r)));
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const azar = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const C = comites(10, 3), NUESTRO = C.indexOf('adh');
/** Centro de la estrella i de m en la galaxia: una espiral de Fibonacci con dos brazos, algo de grosor y giro. */
function estrella(i, m, giro, { cx, cy, r }) {
  const f = Math.sqrt((i + 0.5) / m), a = i * 2.39996 + f * 1.6 + giro, z = (azar(i) - 0.5) * 0.22 * (1.2 - f), x = Math.cos(a) * f, y = Math.sin(a) * f;
  return { x: cx + x * r, y: cy + (y * 0.62 + z) * r, z: y, a };
}
// Dónde nace cada una de las seis: lejos de su centro, mezclada con las demás.
const lejos = (i, j) => { const a = azar(i * 6 + j) * TAU, d = Math.sqrt(azar(i * 6 + j + 999)); return [Math.cos(a) * d, Math.sin(a) * d]; };

const G = { cx: 500, cy: 330, r: 330 };
/** Posición de la estrella (comité i, orden j): suelta en la nube (0) → en el hexágono de su comité (1) → en el centro (2). */
function sitio(i, j, fase, giro, nube = 1) {
  const c = estrella(i, C.length, giro, G), [lx, ly] = lejos(i, j), h = -Math.PI / 2 + (j / 6) * TAU, u = clamp(fase), v = clamp(fase - 1);
  const x0 = G.cx + lx * 440 * nube, y0 = G.cy + ly * 260 * nube, x1 = c.x + Math.cos(h) * 13, y1 = c.y + Math.sin(h) * 11;
  return [lerp(lerp(x0, x1, u), c.x, v), lerp(lerp(y0, y1, u), c.y, v), c.z];
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una nube de 720 estrellas, los comités con cargos; las seis que tienen las mismas personas se atraen y colapsan en una, y queda una galaxia de 120.',
  estado: () => ({ n: 10, k: 3, foco: -1, entra: 0, nube: 0, uno: 0, letras: 0, fase: 0, luz: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'De 10 personas se elige un comité de 3, <b>sin cargos</b>: solo importa quién entra. ¿Cuántos comités hay? Menos que antes, porque $d, a, h$ y $h, d, a$ ahora son el mismo.',
    'La nube': 'Estos son los $10 \\cdot 9 \\cdot 8 = 720$ comités <b>con</b> cargos: cada estrella es (presidente, tesorero, secretario).',
    'Los grupitos': 'Buscamos las estrellas de $a$, $d$ y $h$. Son <span class="o">6</span>: las $3! = 6$ maneras de repartirles los tres cargos.',
    'El giro': 'Se borran los cargos. Las seis estrellas de cada comité ya son <b>iguales</b>: se atraen y se funden en una, todas a la vez. $720 \\div 6 = 120$.',
    'Póster': 'Una <b>combinación</b> es una variación en la que se olvida el orden: $\\binom{n}{k} = \\frac{V^n_k}{k!} = \\frac{n!}{k!\\,(n-k)!}$.',
  },
  leyendaTocar: 'Pasa por encima de una estrella: es un comité, y a su alrededor se despliegan los órdenes que se fundieron en él.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('La nube').to(st, { entra: 0, duration: 0.6 }).to(st, { nube: 1, duration: 4, ease: 'power1.in' }).to({}, { duration: 1.6 })
      .addLabel('Los grupitos').to(st, { uno: 1, duration: 3, ease: 'none' }).to({}, { duration: 2.6 })
      .addLabel('El giro').to(st, { fase: 1, duration: 3, ease: 'power2.inOut' }).to({}, { duration: 1.2 }).to(st, { fase: 2, duration: 1.5, ease: 'power3.in' }).fromTo(st, { luz: 1 }, { luz: 0, duration: 1.6, ease: 'power2.out', immediateRender: false }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.8 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    // --- dos comités que ahora son el mismo
    if (st.entra > 0 && st.nube === 0) {
      const u = st.entra, al = clamp(u * 4), sale = st.entra < 1 ? 1 : 1;
      [['dah', 230], ['hda', 770]].forEach(([w, cx], q) => { const f = cubica(clamp(u * 2.2 - 1.2)); [...w].forEach((c, i) => { const X = cx + (i - 1) * 96, k = 'adh'.indexOf(c), xf = 500 + (k - 1) * 100; cuenta(ctx, lerp(X, xf, f), lerp(250, 390, f), 32, mezcla(COL.violeta, COL.oro, f), al * (q && f >= 1 ? 0 : 1) * sale, c, 0); rotulo(ctx, ['pres.', 'tes.', 'sec.'][i], X, 312, COL.cian, 15, 'center', 600, al * clamp(1 - f * 4)); }); });
      const f = clamp(u * 2.2 - 1.2); rotulo(ctx, '≠', 500, 262, COL.rosa, 36, 'center', 700, al * clamp(1 - f * 4)); rotulo(ctx, 'con cargos, son dos comités', 500, 150, COL.gris, 19, 'center', 600, al * clamp(1 - f * 4)); rotulo(ctx, 'sin cargos, es el mismo', 500, 500, COL.oro, 21, 'center', 600, clamp(f * 4 - 3));
    }
    if (st.nube <= 0) return;
    // --- las 720 estrellas
    const giro = t * 0.05 * clamp(st.fase - 0.2) + t * 0.03, atenua = clamp(st.uno * 3) * clamp(1 - st.fase * 2), P = [];
    for (let i = 0; i < 120; i++) for (let j = 0; j < 6; j++) {
      const u = clamp(st.nube * 1.5 - azar(i * 6 + j + 50) * 0.5); if (u <= 0) continue; const [x, y, z] = sitio(i, j, st.fase, giro, lerp(1.5, 1, u)), mio = i === NUESTRO; P.push([x, y, z, i, j, u, mio]);
    }
    if (st.fase > 0.6 && st.fase < 1.95) for (let i = 0; i < 120; i++) { const a = clamp((st.fase - 0.6) * 3) * clamp((1.95 - st.fase) * 6); ctx.strokeStyle = rgba(i === NUESTRO ? COL.oro : COL.violeta, 0.35 * a); ctx.lineWidth = 0.8; ctx.beginPath(); for (let j = 0; j <= 6; j++) { const [x, y] = sitio(i, j % 6, st.fase, giro); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
    for (const [x, y, z, , j, u, mio] of P) {
      if (mio && st.uno > 0) continue; const hecha = clamp(st.fase - 1), r = lerp(2 + 0.6 * z, 3.6 + 1.1 * z, hecha) * (0.8 + 0.2 * Math.sin(t * 2 + x));
      if (hecha >= 1 && j) continue;
      ctx.fillStyle = rgba(mezcla([COL.violeta, COL.cian, COL.texto][j % 3], COL.texto, hecha), u * (0.75 + 0.2 * z) * (1 - 0.75 * atenua)); ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.fill();
      if (st.luz > 0) brillo(ctx, x, y, 22 * st.luz, COL.oro, 0.7 * st.luz);
    }
    // --- las seis de a, d, h
    if (st.uno > 0) {
      const S = Array.from({ length: 6 }, (_, j) => sitio(NUESTRO, j, st.fase, giro)), W = ordenes('adh'), u = st.uno, junta = clamp(st.fase - 1);
      if (st.fase < 0.6) for (let j = 0; j < 6; j++) { const f = clamp(u * 9 - 3 - j), [x1, y1] = S[j], [x2, y2] = S[(j + 1) % 6]; if (f <= 0) continue; ctx.strokeStyle = rgba(COL.oro, 0.6 * clamp(1 - st.fase * 2)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); ctx.stroke(); }
      S.forEach(([x, y], j) => { const f = clamp(u * 9 - j * 0.6); if (f <= 0) return; brillo(ctx, x, y, 20, COL.oro, 0.7 * f * (junta >= 1 && j ? 0 : 1)); ctx.fillStyle = rgba(COL.oro, f); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); rotulo(ctx, W[j], x, y - 13, COL.oro, 17, 'center', 700, f * clamp(1 - st.fase * 3)); });
      if (junta > 0.9) rotulo(ctx, 'a d h', S[0][0], S[0][1] - 14, COL.oro, 17, 'center', 700, junta * 10 - 9);
    }
    // --- el contador
    const f2 = clamp((st.fase - 1.6) * 2.5), cuantas = st.fase >= 2 ? 120 : 720;
    if (st.fase < 1.6) rotuloColores(ctx, [[`${st.nube < 1 ? P.length : cuantas}`, COL.texto], [' comités con cargos', COL.gris]], 500, 46, 23, 600, clamp(1 - st.uno * 6) || (st.fase > 0 ? clamp(st.fase * 3) : 0), 'center');
    if (st.uno > 0 && st.fase < 0.3) rotuloColores(ctx, [['3! = ', COL.gris], ['6', COL.oro], [' estrellas con las mismas personas', COL.gris]], 500, 46, 23, 600, clamp(st.uno * 3 - 1) * clamp(1 - st.fase * 4), 'center');
    if (st.fase >= 1.9) rotuloColores(ctx, [['720 ÷ 6 = ', COL.texto], ['120', COL.oro], [' comités', COL.gris]], 500, 46, 25, 600, clamp(st.fase * 10 - 19) * clamp(1 - st.poster * 2), 'center');
    void f2;
    if (st.poster > 0) { const a = clamp(st.poster * 2 - 1); binomio(ctx, 10, 3, 330, 46, 22, COL.oro, a); rotuloColores(ctx, [['=  720 / 3!  =  ', COL.texto], ['120', COL.oro]], 375, 54, 25, 600, a); }
  },
  tocar: {
    entrar(st, P) { st.foco = -1; P.decir('<b>Reto:</b> ¿para qué valores de $k$ da lo mismo elegir con orden que sin orden, es decir, $\\binom{n}{k} = V^n_k$?'); },
    salir(st) { Object.assign(st, { n: 10, k: 3, foco: -1 }); },
    mover(x, y, st) { const S = st._S ?? []; let b = -1, d = 22; S.forEach((s, i) => { const h = Math.hypot(s.x - x, s.y - y); if (h < d) { d = h; b = i; } }); if (b >= 0) st.foco = b; },
    panel(div, st, P) {
      div.innerHTML = ['n', 'k'].map((v) => `<div class="fila"><span class="etq">${v === 'n' ? 'personas n' : 'se eligen k'}</span><button type="button" data-v="${v}-">−</button><span class="valor v${v}"></span><button type="button" data-v="${v}+">+</button></div>`).join('');
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.k; }; pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const v = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1; if (v === 'n') { st.n = clamp(st.n + s, 1, 10); st.k = Math.min(st.k, st.n); } else st.k = clamp(st.k + s, 0, st.n); st.foco = -1; pintar();
        const c = comites(st.n, st.k).length, V = c * fact(st.k);
        if (st.k <= 1) P.decir(`<b class="o">¡Eso es!</b> Con $k = ${st.k}$, $\\binom{${st.n}}{${st.k}} = V^{${st.n}}_{${st.k}} = ${c}$. Solo pasa con $k = 0$ y $k = 1$: ahí $k! = 1$, porque con cero o un elemento no hay nada que ordenar.`);
        else P.decir(`$\\binom{${st.n}}{${st.k}} = \\frac{${V}}{${st.k}!} = \\frac{${V}}{${fact(st.k)}} = ${c}$: cada comité vale por ${fact(st.k)} órdenes.`);
      }));
    },
  },
};

function pintarTocar(ctx, st, t) {
  const L = comites(st.n, st.k), m = L.length, giro = t * 0.02, S = L.map((w, i) => ({ w, ...estrella(i, m, st.foco >= 0 ? (st._giro ?? giro) : (st._giro = (st._giro ?? 0) + 0.0008), { cx: 500, cy: 335, r: Math.min(330, 90 + 24 * Math.sqrt(m) * 1.6) }) })); st._S = S;
  S.forEach((s, i) => { const es = i === st.foco; ctx.fillStyle = rgba(es ? COL.oro : COL.texto, es ? 1 : (st.foco >= 0 ? 0.35 : 0.8) + 0.15 * s.z); ctx.beginPath(); ctx.arc(s.x, s.y, es ? 6 : m > 150 ? 3.4 : 4.5, 0, TAU); ctx.fill(); if (m <= 20 && !es && st.foco < 0) rotulo(ctx, s.w || '∅', s.x, s.y - 12, COL.gris, 15, 'center', 600, 1); });
  if (st.foco >= 0 && S[st.foco]) {
    const s = S[st.foco], W = ordenes(s.w).slice(0, 24), R = W.length > 6 ? 150 : W.length > 1 ? 66 : 0, cx = clamp(s.x, R * 1.3 + 40, 960 - R * 1.3), cy = clamp(s.y, 100 + R * 1.05, 555 - R * 1.05);
    brillo(ctx, s.x, s.y, 34, COL.oro, 0.8);
    if (W.length > 1) W.forEach((w, j) => { const a = -Math.PI / 2 + (j / W.length) * TAU, rj = R * (W.length > 6 && j % 2 ? 0.76 : 1), x = cx + Math.cos(a) * rj * 1.25, y = cy + Math.sin(a) * rj; ctx.strokeStyle = rgba(COL.oro, 0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(x, y); ctx.stroke(); const an = w.length * 10 + 12; ctx.fillStyle = rgba(COL.tinta, 0.92); ctx.beginPath(); ctx.roundRect(x - an / 2, y - 13, an, 24, 7); ctx.fill(); rotulo(ctx, w, x, y + 5, COL.oro, 15, 'center', 600, 1); });
    const tot = fact(st.k); rotuloColores(ctx, [['comité ', COL.gris], [`{${[...s.w].join(', ')}}`, COL.oro], [`:  ${st.k}! = ${tot} orden${tot === 1 ? '' : 'es'}${tot > 24 ? ' (se ven 24)' : ''}`, COL.gris]], 500, 600, 19, 600, 1, 'center');
  }
  const an = binomio(ctx, st.n, st.k, 420, 42, 21, COL.texto, 1); rotuloColores(ctx, [[`= ${m * fact(st.k)} / ${st.k}! = `, COL.gris], [`${m}`, COL.oro]], 420 + an / 2 + 10, 50, 24, 600, 1);
}
