// Película 8-4 · Con él o sin él: los subconjuntos se separan en dos ríos, los que no tienen a e y los que sí. Por eso
// en el triángulo de Pascal cada número es la confluencia de los dos de encima. Y al mirar solo los impares, Sierpiński.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, binomio, relevo } from '../../motor/pinceles.js';
import { C, triangulo } from '../../motor/pascal.js';

const TAU = Math.PI * 2, PARES = ['ab', 'ac', 'ad', 'bc', 'bd', 'cd', 'ae', 'be', 'ce', 'de'];

/** Un río de (x1, y1) a (x2, y2): cauce y gotas que bajan. `u` = hasta dónde ha llegado el agua. */
function rio(ctx, x1, y1, x2, y2, u, t, c, w, alfa) {
  if (u <= 0 || alfa <= 0.01) return; const my = (y1 + y2) / 2, P = (s) => [(1 - s) ** 3 * x1 + 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s ** 3 * x2, (1 - s) ** 3 * y1 + 3 * (1 - s) ** 2 * s * my + 3 * (1 - s) * s * s * my + s ** 3 * y2];
  for (const [g, a] of [[w * 2.2, 0.13], [w, 0.5]]) { ctx.strokeStyle = rgba(c, a * alfa); ctx.lineWidth = g; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); for (let k = 1; k <= 14; k++) ctx.lineTo(...P((k / 14) * u)); ctx.stroke(); ctx.lineCap = 'butt'; }
  for (let g = 0; g < 3; g++) { const s = (t * 0.7 + g / 3 + x1 * 0.013) % 1; if (s > u) continue; const [x, y] = P(s); ctx.fillStyle = rgba(COL.texto, 0.75 * alfa * Math.sin(Math.PI * s)); ctx.beginPath(); ctx.arc(x, y, Math.max(1.4, w * 0.32), 0, TAU); ctx.fill(); }
}
/** El triángulo hasta la fila `llega` (con decimales): el agua baja y cada casilla se llena al recibirla. */
function delta(ctx, S, filas, llega, t, alfa, { foco = null, r = 23, tam = 20 } = {}) {
  for (let n = 1; n <= filas; n++) { const u = suave(clamp((llega - n + 1) * 1.5)); if (u <= 0) break; for (let k = 0; k <= n; k++) for (const [j, c] of [[k, COL.violeta], [k - 1, COL.cian]]) { if (j < 0 || j > n - 1) continue; const [x1, y1] = S(n - 1, j), [x2, y2] = S(n, k), es = foco && foco[0] === n && foco[1] === k; rio(ctx, x1, y1 + r * 0.8, x2, y2 - r * 0.8, u, t, es ? COL.oro : c, 2 + Math.min(7, Math.log2(C(n - 1, j) + 1) * 1.5), alfa * (foco && !es ? 0.4 : 1)); } }
  for (let n = 0; n <= filas; n++) for (let k = 0; k <= n; k++) { const v = clamp((llega - n) * 3 + (n ? 0 : 1)); if (v <= 0) continue; const [x, y] = S(n, k), es = foco && foco[0] === n && foco[1] === k, pa = foco && foco[0] - 1 === n && (foco[1] === k || foco[1] - 1 === k), c = es ? COL.oro : pa ? (foco[1] === k ? COL.violeta : COL.cian) : COL.texto; if (es) brillo(ctx, x, y, r * 2.2, COL.oro, 0.7 * alfa); if (v < 1) brillo(ctx, x, y, r * 2, COL.cian, 0.7 * (1 - v) * alfa); ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa * v); ctx.strokeStyle = rgba(c, (es || pa ? 1 : 0.55) * alfa * v); ctx.lineWidth = es || pa ? 2.4 : 1.4; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); rotulo(ctx, C(n, k), x, y + tam * 0.36, c, C(n, k) > 999 ? tam * 0.72 : C(n, k) > 99 ? tam * 0.85 : tam, 'center', 700, alfa * v); }
}
/** El triángulo como mosaico: cada casilla, encendida si su número no es múltiplo de m. */
function mosaico(ctx, S, filas, m, d, alfa, visto = 99) { for (let n = 0; n < filas; n++) for (let k = 0; k <= n; k++) { const u = clamp(visto - n); if (u <= 0) return; const v = C(n, k) % m, [x, y] = S(n, k); ctx.fillStyle = rgba(v ? mezcla(COL.oro, COL.violeta, m > 2 ? (v - 1) / (m - 2) : 0) : COL.gris, (v ? 0.92 : 0.13) * alfa * u); ctx.beginPath(); ctx.arc(x, y, d * (v ? 0.47 : 0.3), 0, TAU); ctx.fill(); } }

export default {
  W: 1000, H: 620,
  descripcion: 'Los 10 subconjuntos de dos letras de cinco se separan en 6 sin e y 4 con e; en el triángulo de Pascal, cada número recibe a los dos de encima, y sus impares dibujan el triángulo de Sierpiński.',
  estado: () => ({ m: 2, filas: 28, foco: null, mos: true, entra: 0, marca: 0, junta: 0, separa: 0, borra: 0, agua: 0, llega: 0, lejos: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'En el triángulo de Pascal cada número es la suma de los dos que tiene encima: $10 = 4 + 6$. ¿Por qué? Esos números cuentan <b>subconjuntos</b>, y la respuesta está en ellos.',
    'Partir': 'Los 10 subconjuntos de 2 letras de $\\{a, b, c, d, e\\}$. Fíjate en la $e$: 6 <span class="v">no la tienen</span> y son parejas de $\\{a, b, c, d\\}$; 4 <span class="c">sí la tienen</span>, y al quitarla queda una sola letra.',
    'El giro': 'Eso pasa en <b>cada</b> casilla. Desde la cima, cada número se envía entero a los dos de debajo, y en cada confluencia se suman: los que vienen sin la letra nueva y los que vienen con ella.',
    'Sorpresa': 'Nos alejamos hasta 32 filas y encendemos solo los números <span class="o">impares</span>. Aparece el triángulo de <b>Sierpiński</b>, un fractal, solo a base de sumar vecinos.',
    'Póster': 'Con él o sin él: $\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k-1}$.',
  },
  leyendaTocar: 'Haz clic en una casilla para ver sus dos ríos. Con «mosaico» se apagan los múltiplos del número que elijas.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.6, ease: 'power2.out' }).to(st, { marca: 1, duration: 1.2 }).to({}, { duration: 2.4 })
      .addLabel('Partir').to(st, { entra: 0, duration: 0.7 }).to(st, { junta: 1, duration: 1.4, ease: 'none' }).to({}, { duration: 1.2 }).to(st, { separa: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 0.8 }).to(st, { borra: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { junta: 0, duration: 0.7 }).to(st, { agua: 1, duration: 0.6 }).to(st, { llega: 7.4, duration: 9, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('Sorpresa').to(st, { lejos: 1, duration: 8, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 2, ease: 'none' }).to({}, { duration: 2.8 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.entra > 0) { delta(ctx, triangulo(500, 70, 92, 88), 5, 9, t, st.entra, { foco: st.marca > 0.5 ? [5, 2] : null, r: 27, tam: 23 }); rotuloColores(ctx, [['10', COL.oro], [' = ', COL.gris], ['4', COL.cian], [' + ', COL.gris], ['6', COL.violeta]], 500, 596, 28, 700, st.entra * clamp(st.marca * 2 - 1), 'center'); }
    // --- las diez parejas y sus dos ríos
    if (st.junta > 0) {
      const al = st.junta, s = st.separa; rotuloColores(ctx, [['parejas de ', COL.gris], ['{a, b, c, d, e}', COL.texto], [':  ', COL.gris], ['10', COL.oro]], 500, 52, 23, 600, al, 'center');
      rio(ctx, 500, 180, 270, 400, clamp(s * 2), t, COL.violeta, 26, al * 0.55); rio(ctx, 500, 180, 740, 400, clamp(s * 2), t, COL.cian, 22, al * 0.55);
      PARES.forEach((p, i) => { const con = p[1] === 'e', q = con ? i - 6 : i, f = cubica(clamp(s * 2.3 - 0.4 - (q / 10) * 0.9)), x0 = 500 + ((i % 5) - 2) * 92, y0 = 112 + Math.floor(i / 5) * 62, x1 = con ? 740 + ((q % 2) - 0.5) * 96 : 270 + ((q % 3) - 1) * 96, y1 = 432 + Math.floor(q / (con ? 2 : 3)) * 66, x = lerp(x0, x1, f), y = lerp(y0, y1, f) - Math.sin(Math.PI * f) * 14, u = clamp(al * 3 - i * 0.15), b = con ? st.borra : 0; ctx.fillStyle = rgba(COL.tinta, 0.95 * u); ctx.strokeStyle = rgba(mezcla(COL.texto, con ? COL.cian : COL.violeta, clamp(f * 2)), 0.95 * u); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 39, y - 25, 78, 50, 12); ctx.fill(); ctx.stroke(); rotulo(ctx, p[0], x - lerp(14, 0, b), y + 9, COL.texto, 27, 'center', 700, u); rotulo(ctx, p[1], x + 14, y + 9 + b * 30, con ? COL.cian : COL.texto, 27, 'center', 700, u * (1 - b)); });
      const v = clamp(s * 4 - 3) * al; rotulo(ctx, 'sin e', 118, 372, COL.violeta, 24, 'center', 600, clamp(s * 3) * al); rotulo(ctx, 'con e', 890, 372, COL.cian, 24, 'center', 600, clamp(s * 3) * al);
      binomio(ctx, 4, 2, 210, 570, 21, COL.violeta, v); rotulo(ctx, '= 6', 270, 580, COL.violeta, 26, 'center', 700, v); binomio(ctx, 4, 1, 680, 570, 21, COL.cian, v); rotulo(ctx, '= 4', 740, 580, COL.cian, 26, 'center', 700, v);
    }
    // --- el agua, y el zoom hasta el fractal
    if (st.agua > 0) {
      const [sale, p] = relevo(st.poster), z = suave(clamp(st.lejos * 2.2)), esc = Math.exp(lerp(0, Math.log(0.215), z)), dx = 100 * esc, dy = 78 * esc, S = triangulo(500, lerp(48, 36, z), dx, dy), al = st.agua * sale;
      if (sale > 0) { if (z < 1) delta(ctx, S, 7, st.llega, t, al * clamp(1 - z * 1.6), { r: 25 * esc, tam: 21 * esc }); if (z > 0.25) mosaico(ctx, S, 32, 2, dx * 0.92, al * clamp((z - 0.25) * 2), st.lejos > 0.3 ? 2 + (st.lejos - 0.3) * 50 : 2); if (st.lejos >= 1) rotulo(ctx, 'los impares del triángulo de Pascal', 500, 610, COL.oro, 20, 'center', 600, al); }
      if (p > 0) { delta(ctx, triangulo(330, 70, 88, 84), 5, 9, t, p, { foco: [5, 2], r: 26, tam: 22 }); const x = 800; binomio(ctx, 'n', 'k', x, 200, 30, COL.oro, p); rotulo(ctx, '=', x, 285, COL.gris, 30, 'center', 700, p); binomio(ctx, 'n−1', 'k', x - 85, 360, 27, COL.violeta, p); rotulo(ctx, '+', x, 372, COL.gris, 30, 'center', 700, p); binomio(ctx, 'n−1', 'k−1', x + 85, 360, 27, COL.cian, p); rotulo(ctx, 'sin él', x - 85, 432, COL.violeta, 19, 'center', 600, p); rotulo(ctx, 'con él', x + 85, 432, COL.cian, 19, 'center', 600, p); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { mos: true, foco: null, m: 3 }); P.decir('<b>Reto:</b> con las filas de la 0 a la 27, ¿qué módulo del 2 al 7 deja <b>más huecos</b>? Los huecos son los múltiplos.'); },
    salir(st) { Object.assign(st, { m: 2, foco: null, mos: true, filas: 28 }); },
    abajo(x, y, st, P) {
      const N = st.mos ? st.filas : 9, S = sitioT(st); let b = null, d = st.mos ? 16 : 34; for (let n = 0; n < N; n++) for (let k = 0; k <= n; k++) { const [a, c] = S(n, k), h = Math.hypot(a - x, c - y); if (h < d) { d = h; b = [n, k]; } } if (!b) return; st.foco = b; const [n, k] = b;
      if (n === 0) P.decir('La cima: $\\binom{0}{0} = 1$, el conjunto vacío.'); else if (k === 0 || k === n) P.decir(`$\\binom{${n}}{${k}} = 1$: en el borde solo llega un río.`); else P.decir(`$\\binom{${n}}{${k}} = \\binom{${n - 1}}{${k}} + \\binom{${n - 1}}{${k - 1}} = ${C(n - 1, k)} + ${C(n - 1, k - 1)} = ${C(n, k)}$${st.mos ? `, que ${C(n, k) % st.m ? `no es múltiplo de ${st.m}` : `es múltiplo de ${st.m}`}` : ''}.`);
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><button type="button" class="ver"></button></div><div class="fila"><span class="etq">apagar múltiplos de</span><button type="button" data-v="-1">−</button><span class="valor vm"></span><button type="button" data-v="1">+</button></div>';
      const pintar = () => { div.querySelector('.ver').textContent = st.mos ? 'ver los números' : 'ver el mosaico'; div.querySelector('.vm').textContent = st.m; }; pintar();
      div.querySelector('.ver').addEventListener('click', () => { st.mos = !st.mos; st.foco = null; pintar(); });
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.m = clamp(st.m + +bt.dataset.v, 2, 7); st.mos = true; pintar(); const h = huecos(st.m, 28); st.probados = [...new Set([...(st.probados ?? []), st.m])]; P.decir(st.probados.length >= 6 ? '<b class="o">Ya los has visto todos.</b> Gana el <b>2</b>, con 235 huecos de 406; después el 3, con 188. Con primos salen fractales limpios; con el 4 y el 6, mezclas.' : `Múltiplos de ${st.m}: ${h} huecos de 406.`); }));
    },
  },
};
const huecos = (m, filas) => { let h = 0; for (let n = 0; n < filas; n++) for (let k = 0; k <= n; k++) if (C(n, k) % m === 0) h++; return h; };
const sitioT = (st) => (st.mos ? triangulo(500, 44, 24, 20.2) : triangulo(500, 44, 92, 64));
function pintarTocar(ctx, st, t) {
  const S = sitioT(st); if (!st.mos) { delta(ctx, S, 8, 12, t, 1, { foco: st.foco, r: 24, tam: 19 }); return; }
  mosaico(ctx, S, st.filas, st.m, 21, 1); rotuloColores(ctx, [['huecos: ', COL.gris], [`${huecos(st.m, st.filas)}`, COL.oro]], 60, 60, 22, 600, 1); rotulo(ctx, 'de 406 casillas', 60, 86, COL.gris, 16, 'left', 600, 1);
  if (st.foco) { const [n, k] = st.foco, [x, y] = S(n, k); if (n) for (const j of [k, k - 1]) if (j >= 0 && j < n) { const [a, b] = S(n - 1, j); ctx.strokeStyle = rgba(j === k ? COL.violeta : COL.cian, 1); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(x, y); ctx.stroke(); } ctx.strokeStyle = rgba(COL.texto, 1); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.stroke(); const v = String(C(n, k)), an = v.length * 12 + 20, tx = x > 800 ? x - an / 2 - 24 : x + an / 2 + 24; ctx.fillStyle = rgba(COL.tinta, 0.94); ctx.beginPath(); ctx.roundRect(tx - an / 2, y - 17, an, 32, 8); ctx.fill(); ctx.strokeStyle = rgba(COL.gris, 0.7); ctx.lineWidth = 1; ctx.stroke(); rotulo(ctx, v, tx, y + 6, COL.oro, 19, 'center', 700, 1); }
}
