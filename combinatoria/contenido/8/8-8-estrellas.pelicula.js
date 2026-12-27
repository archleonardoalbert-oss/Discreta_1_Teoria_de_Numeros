// Película 8-8 · Estrellas y barras: los caramelos en fila y dos barras que los reparten entre tres niños. Las barras
// recorren los 36 repartos como un libro animado; con «al menos uno» se vuelven imanes que se repelen, y quedan 15.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores, binomio, relevo } from '../../motor/pinceles.js';
import { C } from '../../motor/pascal.js';

const TAU = Math.PI * 2, TONO = [COL.violeta, COL.cian, COL.texto, COL.rosa, COL.oro];
/** Todos los repartos de n caramelos con k − 1 barras: cada barra, cuántos caramelos deja a su izquierda. */
export const repartos = (n, k, min = 0) => { const r = [], va = (b, desde) => { if (b.length === k - 1) { if (n - (b[b.length - 1] ?? 0) >= min) r.push(b); return; } for (let x = desde + min; x <= n; x++) va([...b, x], x); }; va([], 0); return r; };
const TODOS = repartos(7, 3);

/**
 * La cinta: n caramelos y las barras en `B` (con decimales). Los caramelos hacen sitio a las barras. Devuelve la x de
 * cada barra y la medida de una casilla.
 */
function cinta(ctx, n, B, { cx = 500, y = 300, an = 840, alfa = 1, t = 0, iman = 0, agarrada = -1, mal = [], abre = 1 }) {
  const m = B.length, p = Math.min(92, an / (n + m)), W = (n + m * abre) * p, x0 = cx - W / 2, orden = [...B].map((b, i) => [b, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), XB = []; orden.forEach(([b, i], q) => { XB[i] = x0 + (b + (q + 0.5) * abre) * p; });
  ctx.fillStyle = rgba(COL.gris, 0.09 * alfa); ctx.beginPath(); ctx.roundRect(x0 - 14, y - p * 0.62, W + 28, p * 1.24, 16); ctx.fill();
  for (let i = 0; i < n; i++) { const antes = B.reduce((s, b) => s + clamp(i + 0.5 - b + 0.5), 0), x = x0 + (i + antes * abre + 0.5) * p, de = Math.round(antes), c = mezcla(COL.violeta, TONO[de % 5], abre), r = p * 0.27; ctx.fillStyle = rgba(c, 0.95 * alfa); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.85, y); ctx.lineTo(x + s * r * 1.75, y - r * 0.62); ctx.lineTo(x + s * r * 1.75, y + r * 0.62); ctx.closePath(); ctx.fill(); } ctx.fillStyle = rgba(COL.tinta, 0.35 * alfa); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.6, 2.6); ctx.lineWidth = r * 0.22; ctx.strokeStyle = rgba(COL.tinta, 0.4 * alfa); ctx.stroke(); }
  XB.forEach((x, i) => { const roja = mal.includes(i), c = roja ? COL.rojo : COL.oro, h = p * 0.78 * clamp(abre * 2); if (iman > 0) for (let k = 1; k <= 3; k++) for (const s of [-1, 1]) { const q = (t * 0.8 + k / 3) % 1; ctx.strokeStyle = rgba(c, 0.5 * (1 - q) * iman * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, p * (0.2 + q * 0.55), (s > 0 ? 0 : Math.PI) - 0.7, (s > 0 ? 0 : Math.PI) + 0.7); ctx.stroke(); } if (agarrada === i || roja) brillo(ctx, x, y, p * 0.9, c, 0.6 * alfa); ctx.fillStyle = rgba(c, alfa); ctx.beginPath(); ctx.roundRect(x - 5, y - h, 10, h * 2, 5); ctx.fill(); });
  return { XB, p, x0 };
}
/** Las bandejas de los niños, con cuántos caramelos le tocan a cada uno. */
function ninos(ctx, partes, y, alfa, min = 0) { const k = partes.length, an = Math.min(190, 820 / k); partes.forEach((v, i) => { const x = 500 + (i - (k - 1) / 2) * an, mal = v < min, c = mal ? COL.rojo : TONO[i]; ctx.strokeStyle = rgba(c, 0.9 * alfa); ctx.fillStyle = rgba(c, 0.08 * alfa); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y - 30, 17, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 32, y + 24); ctx.quadraticCurveTo(x - 30, y - 8, x, y - 8); ctx.quadraticCurveTo(x + 30, y - 8, x + 32, y + 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = rgba(c, alfa); ctx.beginPath(); ctx.arc(x - 6, y - 32, 2.2, 0, TAU); ctx.arc(x + 6, y - 32, 2.2, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = 1.8; ctx.beginPath(); if (v > 0) ctx.arc(x, y - 28, 7, 0.4, Math.PI - 0.4); else ctx.arc(x, y - 17, 7, Math.PI + 0.5, TAU - 0.5); ctx.stroke(); rotulo(ctx, v, x, y + 64, c, 34, 'center', 700, alfa); }); }
const partesDe = (B, n) => { const s = [...B].sort((a, b) => a - b); return [...s, n].map((b, i) => b - (i ? s[i - 1] : 0)); };

// El mapa de los 36 repartos: una casilla por pareja de barras.
function mapa(ctx, hasta, solo, x0, y0, d, alfa) { TODOS.forEach(([a, b], i) => { const x = x0 + b * d, y = y0 + a * d, ya = i <= hasta, vale = a > 0 && b > a && b < 7, c = solo > 0 ? (vale ? COL.oro : COL.rojo) : COL.oro; ctx.fillStyle = rgba(ya ? mezcla(COL.oro, c, solo) : COL.gris, (ya ? (solo > 0 && !vale ? lerp(0.85, 0.25, solo) : 0.85) : 0.18) * alfa); ctx.beginPath(); ctx.roundRect(x - d * 0.42, y - d * 0.42, d * 0.84, d * 0.84, 4); ctx.fill(); if (i === hasta && solo === 0) brillo(ctx, x, y, d * 1.4, COL.oro, 0.7 * alfa); }); }

export default {
  W: 1000, H: 620,
  descripcion: 'Dos barras recorren los 36 repartos de 7 caramelos entre 3 niños; cuando las barras se repelen, para que cada niño reciba al menos uno, quedan 15.',
  estado: () => ({ n: 7, k: 3, min: 0, B: [2, 5], entra: 0, barras: 0, paso: 0, iman: 0, solo: 0, paso2: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Siete caramelos <b>iguales</b> y tres niños. ¿De cuántas formas se pueden repartir, si alguno puede quedarse sin nada? Como son iguales, solo importa <b>cuántos</b> recibe cada uno.',
    'Barras': 'Los caramelos en fila. Dos <span class="o">barras</span> los separan: lo de antes de la primera es del <span class="v">primer niño</span>; lo del medio, del <span class="c">segundo</span>; el resto, del tercero.',
    'El giro': 'Cada reparto es una colocación de las barras, y al revés. Entre caramelos y barras hay 9 sitios, y se elige cuáles 2 son barras: $\\binom{9}{2} = 36$.',
    'Al menos uno': 'Ahora nadie puede quedarse sin caramelo. Las barras se vuelven <b>imanes</b> que se repelen: ni juntas ni en los extremos. Solo caben en los 6 huecos <b>entre</b> caramelos, una por hueco: $\\binom{6}{2} = 15$.',
    'Póster': 'Repartir $n$ objetos iguales entre $k$: $\\binom{n+k-1}{k-1}$ maneras. Si todos reciben al menos uno: $\\binom{n-1}{k-1}$.',
  },
  leyendaTocar: 'Arrastra las barras. Con un mínimo por niño se vuelven imanes y no se dejan juntar.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Barras').to(st, { barras: 1, duration: 2.4, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('El giro').to(st, { paso: 0.001, duration: 0.8 }).to(st, { paso: 35, duration: 13, ease: 'power1.in' }).to({}, { duration: 2 })
      .addLabel('Al menos uno').to(st, { iman: 1, duration: 1.4 }).to(st, { solo: 1, duration: 2 }).to(st, { paso2: 14, duration: 7, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [sale, pos] = relevo(st.poster), BUENOS = TODOS.filter(([a, b]) => a > 0 && b > a && b < 7), corre = (L, v) => { const i = Math.min(L.length - 1, Math.floor(v)), f = cubica(clamp((v - i) * 1.5 - 0.25)), a = L[i], b = L[Math.min(L.length - 1, i + 1)]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
    if (sale > 0) {
      const al = st.entra * sale, abajo = st.paso > 0 ? 1 : 0; let B = st.barras <= 0 ? [] : [2, 5]; if (st.paso > 0) B = corre(TODOS, st.paso); if (st.solo >= 1) B = corre(BUENOS, st.paso2); else if (st.solo > 0) B = [lerp(7, 1, cubica(st.solo)), lerp(7, 2, cubica(st.solo))]; else if (st.paso === 0 && st.barras > 0) B = [2, 5]; else if (st.paso > 0 && st.paso <= 0.001) B = [lerp(2, 0, st.paso * 1000), lerp(5, 0, st.paso * 1000)];
      cinta(ctx, 7, B, { y: 150, alfa: al, t, iman: st.iman, abre: st.barras < 1 ? cubica(st.barras) : 1 });
      const R = B.map(Math.round), P = B.length ? partesDe(R, 7) : null, dx = abajo ? 1 : 0; ctx.save(); ctx.translate(-190 * dx, 0); if (P) ninos(ctx, P, 370, al * (B.length ? clamp(st.barras * 3 - 2) : 0) * (st.solo > 0 && st.solo < 1 ? 0 : 1)); else ninos(ctx, [0, 0, 0], 370, 0); ctx.restore();
      if (!B.length) { rotuloColores(ctx, [['7', COL.oro], [' caramelos iguales para ', COL.gris], ['3', COL.oro], [' niños', COL.gris]], 500, 330, 28, 600, al, 'center'); rotulo(ctx, '¿cuántos repartos?', 500, 380, COL.texto, 24, 'center', 600, al); }
      if (st.paso > 0) { const i = Math.min(35, Math.floor(st.paso + 0.4)), en2 = st.solo >= 1, v = en2 ? Math.min(14, Math.floor(st.paso2 + 0.4)) + 1 : i + 1, fin = en2 ? st.paso2 >= 14 : st.paso >= 35; mapa(ctx, i, st.solo, 640, 300, 33, al * clamp(st.paso * 1000)); if (en2) { const [a, b] = BUENOS[v - 1]; brillo(ctx, 640 + b * 33, 300 + a * 33, 44, COL.oro, 0.8 * al); } rotuloColores(ctx, [['repartos: ', COL.gris], [`${v}`, fin ? COL.oro : COL.texto]], 310, 530, 28, 600, al * (st.solo > 0 && st.solo < 1 ? 0 : 1), 'center'); if (fin) { binomio(ctx, en2 ? 6 : 9, 2, 250, 578, 22, COL.oro, al); rotulo(ctx, en2 ? '= 15' : '= 36', 330, 588, COL.oro, 28, 'center', 700, al); } }
    }
    if (pos > 0) { cinta(ctx, 7, [2, 5], { y: 110, alfa: pos, t }); cinta(ctx, 7, [2, 5], { y: 370, alfa: pos, t, iman: 1 }); rotulo(ctx, 'alguno puede quedarse sin nada', 330, 236, COL.gris, 21, 'center', 600, pos); binomio(ctx, 'n+k−1', 'k−1', 680, 226, 26, COL.oro, pos); rotulo(ctx, '= 36', 790, 238, COL.oro, 27, 'left', 700, pos); rotulo(ctx, 'todos reciben al menos uno', 330, 496, COL.gris, 21, 'center', 600, pos); binomio(ctx, 'n−1', 'k−1', 680, 486, 26, COL.oro, pos); rotulo(ctx, '= 15', 790, 498, COL.oro, 27, 'left', 700, pos); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { B: [2, 5], vistos: [] }); P.decir('<b>Reto:</b> reparte <b>10</b> caramelos entre <b>3</b> niños de modo que cada uno reciba <b>al menos 2</b>. ¿Cuántas maneras hay? Pista: dales primero lo obligatorio.'); },
    salir(st) { Object.assign(st, { n: 7, k: 3, min: 0, B: [2, 5] }); },
    abajo(x, y, st) { if (!st._geo || Math.abs(y - 170) > 90) return; let b = -1, d = 40; st._geo.XB.forEach((q, i) => { const h = Math.abs(q - x); if (h < d) { d = h; b = i; } }); if (b >= 0) st.agarra = b; },
    mover(x, y, st, P, agarrando) { if (!agarrando || !(st.agarra >= 0)) return; const { x0, p } = st._geo, i = st.agarra, q = Math.round((x - x0) / p - i - 0.5); st.B = empuja(st, i, q); },
    arriba(st, P) { if (!(st.agarra >= 0)) return; st.agarra = -1; const cl = st.B.join(); st.vistos = [...new Set([...st.vistos, cl])]; const T = repartos(st.n, st.k, st.min).length; P.decir(`Reparto $${partesDe(st.B, st.n).join(' + ')} = ${st.n}$. Llevas ${st.vistos.length} de ${T}.`); },
    panel(div, st, P) {
      div.innerHTML = [['n', 'caramelos'], ['k', 'niños'], ['min', 'mínimo por niño']].map(([v, e]) => `<div class="fila"><span class="etq">${e}</span><button type="button" data-v="${v}-1">−</button><span class="valor v${v}"></span><button type="button" data-v="${v}+1">+</button></div>`).join('') + '<div class="fila"><button type="button" class="todos">recorrerlos todos</button></div>';
      const pintar = () => ['n', 'k', 'min'].forEach((v) => { div.querySelector(`.v${v}`).textContent = st[v]; }); pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const [, v, d] = /^([a-z]+)([+-]1)$/.exec(bt.dataset.v), q = { n: st.n, k: st.k, min: st.min, [v]: st[v] + +d }; if (q.n < 1 || q.n > 12 || q.k < 2 || q.k > 5 || q.min < 0 || q.min > 3) return; if (q.k * q.min > q.n) { P.decir(`No alcanza: ${q.k} niños con ${q.min} cada uno piden ${q.k * q.min} caramelos.`); return; }
        clearInterval(st._reloj); Object.assign(st, q); const { n, k, min } = st, libres = n - k * min, T = C(libres + k - 1, k - 1); st.B = Array.from({ length: k - 1 }, (_, i) => Math.round((i + 1) * min + (libres * (i + 1)) / k)); st.vistos = []; pintar();
        if (n === 10 && k === 3 && min === 2) P.decir('<b class="o">¡Eso es!</b> Se dan primero 2 a cada uno, 6 caramelos, y los 4 que quedan se reparten sin condiciones: $\\binom{4 + 2}{2} = 15$.'); else P.decir(min ? `Se dan ${min} a cada uno y quedan ${libres} libres: $\\binom{${libres + k - 1}}{${k - 1}} = ${T}$ repartos.` : `$\\binom{${n + k - 1}}{${k - 1}} = ${T}$ repartos.`);
      }));
      div.querySelector('.todos').addEventListener('click', () => { clearInterval(st._reloj); const L = repartos(st.n, st.k, st.min); let i = 0; st.vistos = []; st._reloj = setInterval(() => { if (st.modo !== 'tocar' || i >= L.length) { clearInterval(st._reloj); if (st.modo === 'tocar') P.decir(`Los ${L.length}, sin repetir ninguno.`); return; } st.B = L[i++]; st.vistos.push(st.B.join()); }, Math.max(30, Math.min(220, 9000 / L.length))); });
    },
  },
};
/** Lleva la barra i al sitio q respetando el mínimo: empuja a las demás como si se repelieran. */
function empuja(st, i, q) { const { n, k, min } = st, B = [...st.B]; B[i] = clamp(q, (i + 1) * min, n - (k - 1 - i) * min); for (let j = i + 1; j < k - 1; j++) B[j] = Math.max(B[j], B[j - 1] + min); for (let j = i - 1; j >= 0; j--) B[j] = Math.min(B[j], B[j + 1] - min); return B; }
function pintarTocar(ctx, st, t) {
  const { n, k, min } = st; if (!st._v || st._v.length !== k - 1) st._v = [...st.B]; st._v = st._v.map((v, i) => lerp(v, st.B[i], 0.25)); st._geo = cinta(ctx, n, st._v, { y: 170, an: 900, t, iman: min ? 1 : 0, agarrada: st.agarra ?? -1 });
  ninos(ctx, partesDe(st.B, n), 380, 1, min); const T = C(n - k * min + k - 1, k - 1); rotuloColores(ctx, [['repartos vistos: ', COL.gris], [`${(st.vistos ?? []).length}`, COL.texto], [' de ', COL.gris], [`${T}`, COL.oro]], 500, 545, 25, 600, 1, 'center');
  const an = Math.min(12, 860 / T); for (let i = 0; i < T; i++) { ctx.fillStyle = rgba(i < (st.vistos ?? []).length ? COL.oro : COL.gris, i < (st.vistos ?? []).length ? 0.9 : 0.25); ctx.fillRect(500 + (i - T / 2) * an, 572, Math.max(0.8, an - 1.5), 16); }
}
