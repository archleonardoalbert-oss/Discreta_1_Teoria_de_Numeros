// Película 7-4 · Permutación: las 24 maneras de ordenar a, b, c, d son los vértices de un sólido, el permutoedro. Dos
// vértices se tocan cuando un orden pasa al otro intercambiando dos vecinos; abcd y dcba quedan en polos opuestos.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
export const permutaciones = (s) => (s.length <= 1 ? [s] : [...s].flatMap((c, i) => permutaciones(s.slice(0, i) + s.slice(i + 1)).map((r) => c + r)));
const P4 = permutaciones('abcd');
/** ¿Se pasa de u a w intercambiando dos letras vecinas? Devuelve la posición del intercambio, o −1. */
export const intercambio = (u, w) => { for (let i = 0; i + 1 < u.length; i++) if (u.slice(0, i) + u[i + 1] + u[i] + u.slice(i + 2) === w) return i; return -1; };
export const inversiones = (w) => { let k = 0; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) if (w[i] > w[j]) k++; return k; };

// Coordenadas: a cada letra, su posición en la palabra. Las cuatro suman siempre 10, así que viven en un espacio de 3 dimensiones.
const punto3 = (w) => { const x = [...'abcd'].map((c) => w.indexOf(c) - 1.5); return [(x[0] - x[1]) / Math.SQRT2, (x[0] + x[1] - 2 * x[2]) / Math.sqrt(6), (x[0] + x[1] + x[2] - 3 * x[3]) / Math.sqrt(12)]; };
const ARISTAS = P4.flatMap((u, i) => P4.map((w, j) => [i, j, intercambio(u, w)]).filter(([a, b, k]) => a < b && k >= 0));
// Una cara por cada grupo de letras que ocupa los primeros puestos: 8 hexágonos y 6 cuadrados.
const CARAS = Array.from({ length: 14 }, (_, m) => m + 1).map((m) => { const S = [...'abcd'].filter((_, i) => m & (1 << i)); return P4.map((w, i) => [w, i]).filter(([w]) => S.every((c) => w.indexOf(c) < S.length)).map(([, i]) => i); });

/** El poliedro proyectado: [{ w, x, y, z }] en el orden de P4. */
function solido(cx, cy, r, g0, g1) {
  const c0 = Math.cos(g0), s0 = Math.sin(g0), c1 = Math.cos(g1), s1 = Math.sin(g1);
  return P4.map((w) => { const [x, y, z] = punto3(w), X = c0 * x + s0 * z, Z = -s0 * x + c0 * z, Y = c1 * y - s1 * Z, W = s1 * y + c1 * Z, k = 9 / (9 - W); return { w, x: cx + X * r * k, y: cy - Y * r * k, z: W }; });
}

function dibujarSolido(ctx, Q, { alfa = 1, caras = 1, actual = null, camino = [], polos = 0, letras = 1 } = {}) {
  const hondo = (z) => clamp((z + 2.3) / 4.6);
  if (caras > 0) CARAS.map((c) => { const mx = c.reduce((s, i) => s + Q[i].x, 0) / c.length, my = c.reduce((s, i) => s + Q[i].y, 0) / c.length, mz = c.reduce((s, i) => s + Q[i].z, 0) / c.length; return { c: [...c].sort((i, j) => Math.atan2(Q[i].y - my, Q[i].x - mx) - Math.atan2(Q[j].y - my, Q[j].x - mx)), mz }; }).sort((a, b) => a.mz - b.mz).forEach(({ c, mz }) => {
    ctx.fillStyle = rgba(c.length === 4 ? COL.cian : COL.violeta, (0.03 + 0.09 * hondo(mz)) * caras * alfa); ctx.beginPath(); c.forEach((i, k) => (k ? ctx.lineTo(Q[i].x, Q[i].y) : ctx.moveTo(Q[i].x, Q[i].y))); ctx.closePath(); ctx.fill();
  });
  const pisada = new Set(camino.slice(1).map((w, i) => [w, camino[i]].sort().join()));
  for (const [i, j] of ARISTAS) {
    const p = Q[i], q = Q[j], h = hondo((p.z + q.z) / 2), oro = pisada.has([p.w, q.w].sort().join());
    ctx.strokeStyle = rgba(oro ? COL.oro : COL.violeta, (oro ? 0.95 : 0.15 + 0.6 * h) * alfa * caras); ctx.lineWidth = oro ? 3.6 : 0.8 + 1.4 * h; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  // el rótulo de un vértice de atrás se apaga mientras lo tapa el de uno de delante (o el del vértice donde estás)
  const RX = (p) => p.x + (p.x > 500 ? 28 : -28), cerca = (p) => p.z + (p.w === actual || (polos > 0 && (p.w === 'abcd' || p.w === 'dcba')) ? 10 : 0);
  const libre = (p) => Q.reduce((m, q) => (cerca(q) > cerca(p) ? Math.min(m, clamp((Math.max(Math.abs(RX(p) - RX(q)) / 37, Math.abs(p.y - q.y) / 15) - 1) * 4)) : m), 1);
  [...Q].sort((a, b) => a.z - b.z).forEach((p) => {
    const h = hondo(p.z), es = p.w === actual, polo = polos > 0 && (p.w === 'abcd' || p.w === 'dcba'), vecino = actual && intercambio(actual, p.w) >= 0, c = es || polo || camino.includes(p.w) ? COL.oro : vecino ? COL.cian : COL.texto;
    if (es || polo) brillo(ctx, p.x, p.y, 30, COL.oro, 0.75 * alfa * (es ? 1 : polos));
    ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.35 + 0.65 * h), alfa); ctx.beginPath(); ctx.arc(p.x, p.y, 3.5 + 3.5 * h + (es || polo ? 2.5 : 0), 0, TAU); ctx.fill();
    if (letras > 0) rotulo(ctx, p.w, p.x + (p.x > 500 ? 11 : -11), p.y - 8, c, 14, p.x > 500 ? 'left' : 'right', 600, alfa * letras * libre(p) * (es || polo ? 1 : 0.2 + 0.8 * h * h));
  });
}

/** Un árbol de «quién sale ahora» para las letras dadas, de arriba abajo. `nivel` lo hace crecer. Devuelve dónde cae cada hoja. */
function arbol(ctx, letras, nivel, { x0, x1, y0, dy }, alfa) {
  const hojas = permutaciones(letras), n = letras.length, X = (i) => x0 + ((i + 0.5) * (x1 - x0)) / hojas.length, sitio = {};
  const centro = (pre) => { const I = hojas.map((h, i) => (h.startsWith(pre) ? i : -1)).filter((i) => i >= 0); return X((I[0] + I[I.length - 1]) / 2); };
  // primero todas las ramas y después las letras, para que ninguna línea tache a nadie
  for (const pasada of [0, 1]) for (let k = 0; k < n; k++) {
    const u = clamp(nivel - k); if (u <= 0) break;
    [...new Set(hojas.map((h) => h.slice(0, k + 1)))].forEach((p) => {
      const xa = centro(p.slice(0, k)), xb = centro(p), ya = y0 + k * dy, yb = ya + dy, f = cubica(u), r = n === 3 ? 19 : k < 2 ? 15 : 9;
      if (!pasada) { ctx.strokeStyle = rgba(COL.violeta, 0.55 * alfa); ctx.lineWidth = 2 - k * 0.3; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(lerp(xa, xb, f), lerp(ya, yb, f)); ctx.stroke(); } else cuenta(ctx, lerp(xa, xb, f), lerp(ya, yb, f), r, COL.violeta, alfa * f, p[k], 0);
    });
  }
  ctx.fillStyle = rgba(COL.texto, alfa * clamp(nivel * 4 + 0.4)); ctx.beginPath(); ctx.arc((x0 + x1) / 2, y0, 6, 0, TAU); ctx.fill();
  hojas.forEach((h, i) => { sitio[h] = [X(i), y0 + n * dy]; }); return sitio;
}

const CARGOS = ['presidente', 'tesorero', 'secretario'], ORDENES = ['abc', 'bca', 'cab', 'acb', 'bac', 'cba'], CAMINO = ['abcd', 'bacd', 'bcad', 'bcda', 'cbda', 'cdba', 'dcba'];

export default {
  W: 1000, H: 620,
  descripcion: 'Las 6 maneras de ordenar tres letras salen de un árbol 3 · 2 · 1; las 24 de cuatro letras se ensamblan en un poliedro que gira, con abcd y dcba en polos opuestos.',
  estado: () => ({ camino: ['abcd'], g0: 0.5, g1: 0.35, sillas: 0, vuelta: 0, tres: 0, nivel3: 0, cuatro: 0, nivel4: 0, vuela: 0, cascada: 0, fila: 0, poster: 0, ruta: 0 }),
  leyendas: {
    'Gancho': 'Tres candidatos, $a$, $b$ y $c$, y tres cargos distintos. ¿De cuántas maneras se pueden repartir?',
    'Árbol': 'Para presidente hay 3 opciones. Sea quien sea, para tesorero quedan 2, y para secretario, 1. El árbol tiene $3 \\cdot 2 \\cdot 1 = 6$ hojas: las 6 <b>permutaciones</b>.',
    'El giro': 'Con cuatro candidatos hay $4 \\cdot 3 \\cdot 2 \\cdot 1 = 24$ hojas. Vuelan y encajan en un <span class="o">sólido</span>: dos órdenes se tocan si uno pasa al otro intercambiando dos vecinos. Cada vértice tiene 3 vecinos, uno por intercambio.',
    'n!': 'Con un elemento más, cada orden se convierte en $n$ órdenes nuevos: 1, 2, 6, 24, 120… Los factoriales crecen a saltos cada vez mayores.',
    'Póster': 'Hay $P_n = n!$ maneras de ordenar $n$ objetos. En el sólido, $abcd$ y su inverso, $dcba$, están en polos opuestos: a 6 intercambios.',
  },
  leyendaTocar: 'Arrastra una letra sobre su vecina para intercambiarlas, o haz clic en un vértice <span class="c">cian</span>. Arrastra el sólido para girarlo.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { sillas: 1, duration: 1.2, ease: 'power2.out' }).to(st, { vuelta: 5, duration: 5, ease: 'none' }).to({}, { duration: 0.5 })
      .addLabel('Árbol').to(st, { sillas: 0, duration: 0.6 }).to(st, { tres: 1, duration: 0.6 }).to(st, { nivel3: 3, duration: 5, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { tres: 0, duration: 0.6 }).to(st, { cuatro: 1, duration: 0.6 }).to(st, { nivel4: 4, duration: 3.4, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { vuela: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 3.4 })
      .addLabel('n!').to(st, { cascada: 1, duration: 1.2, ease: 'none' }).to(st, { fila: 5, duration: 6, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4, ease: 'none' }).to(st, { ruta: 6, duration: 3, ease: 'none' }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    // --- tres sillas y tres personas que se turnan
    if (st.sillas > 0) {
      const al = st.sillas, k = Math.floor(st.vuelta), f = cubica(clamp((st.vuelta % 1) * 2)), de = ORDENES[k % 6], a = ORDENES[(k + 1) % 6], X = (i) => 260 + i * 240;
      CARGOS.forEach((c, i) => { ctx.strokeStyle = rgba(COL.cian, 0.7 * al); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(i) - 46, 250); ctx.lineTo(X(i) - 46, 400); ctx.lineTo(X(i) + 46, 400); ctx.lineTo(X(i) + 46, 440); ctx.moveTo(X(i) - 46, 400); ctx.lineTo(X(i) - 46, 440); ctx.stroke(); rotulo(ctx, c, X(i), 480, COL.cian, 19, 'center', 600, al); });
      [...'abc'].forEach((c) => { const i = de.indexOf(c), j = a.indexOf(c), x = lerp(X(i), X(j), st.vuelta >= 5 ? 0 : f); cuenta(ctx, x + 4, 352 - Math.sin(Math.PI * (st.vuelta >= 5 ? 0 : f)) * (i === j ? 0 : i < j ? 90 : 160), 36, COL.violeta, al, c, 0); });
      rotulo(ctx, '¿cuántas maneras?', 500, 130, COL.oro, 26, 'center', 600, al);
    }
    // --- el árbol de tres
    if (st.tres > 0) {
      const caja = { x0: 230, x1: 930, y0: 90, dy: 130 }, al = st.tres, S = arbol(ctx, 'abc', st.nivel3, caja, al);
      CARGOS.forEach((c, i) => { const u = clamp(st.nivel3 - i) * al; rotulo(ctx, c, 40, 226 + i * 130, COL.cian, 17, 'left', 600, u); rotuloColores(ctx, [[`× ${3 - i}`, COL.texto]], 160, 226 + i * 130, 19, 600, u); });
      if (st.nivel3 >= 3) { Object.entries(S).forEach(([h, [x, y]]) => rotulo(ctx, h, x, y + 48, COL.oro, 19, 'center', 600, al)); }
      rotuloColores(ctx, [['3 · 2 · 1 = ', COL.texto], [st.nivel3 >= 3 ? '6' : '…', COL.oro]], 580, 596, 26, 600, al * clamp(st.nivel3 - 1), 'center');
    }
    // --- el árbol de cuatro, que se ensambla en el sólido
    const [casc, vuelve] = [relevo(st.cascada), relevo(st.poster)];
    if (st.cuatro > 0 && casc[0] > 0) {
      const v = st.vuela, al = st.cuatro * casc[0], S = arbol(ctx, 'abcd', st.nivel4, { x0: 40, x1: 960, y0: 70, dy: 118 }, al * clamp(1 - v * 3)), Q = solido(500, 330, 106, 0.5 + t * 0.28, 0.35);
      if (v > 0) { const R = Q.map((p, i) => { const f = cubica(clamp(v * 1.6 - (i / 24) * 0.6)), [x, y] = S[p.w]; return { ...p, x: lerp(x, p.x, f), y: lerp(y, p.y, f), z: p.z * f }; }); dibujarSolido(ctx, R, { alfa: al, caras: clamp(v * 4 - 3) }); }
      else if (st.nivel4 >= 4) Object.entries(S).forEach(([h, [x, y]], i) => rotulo(ctx, h, x, y + 28 + (i % 2) * 18, COL.oro, 13, 'center', 600, al));
      if (st.nivel4 >= 4) rotuloColores(ctx, [['4 · 3 · 2 · 1 = ', COL.texto], ['24', COL.oro], [v >= 1 ? '   cada arista, un intercambio de vecinos' : '', COL.gris]], 500, 40, 20, 600, al, 'center');
    }
    // --- la cascada de factoriales: n! puntos por fila
    if (casc[1] > 0 && vuelve[0] > 0) {
      const al = casc[1] * vuelve[0], F = [1, 2, 6, 24, 120], Y = [70, 134, 204, 292, 440];
      F.forEach((n, i) => {
        const u = clamp(st.fila - i); if (u <= 0) return; const cols = [1, 2, 6, 24, 40][i], paso = i < 3 ? 26 : 17.5, filas = Math.ceil(n / cols), ant = i ? F[i - 1] : 1;
        rotuloColores(ctx, [[`${i + 1}! = `, COL.gris], [`${n}`, COL.oro]], 170, Y[i] + 8, 24, 600, al * clamp(u * 3), 'right');
        if (i) rotulo(ctx, `× ${i + 1}`, 192, Y[i] - 26, COL.cian, 15, 'left', 600, al * clamp(u * 3));
        for (let k = 0; k < n; k++) {
          const f = cubica(clamp(u * 1.6 - (k / n) * 0.5)), x1 = 590 + ((k % cols) - (cols - 1) / 2) * paso, y1 = Y[i] + (Math.floor(k / cols) - (filas - 1) / 2) * 24, pc = i ? [1, 2, 6, 24, 40][i - 1] : 1, pp = i ? (i < 4 ? 26 : 17.5) : 0, m = Math.floor(k / (i + 1)), x0 = i ? 590 + ((m % pc) - (pc - 1) / 2) * (i - 1 < 3 ? 26 : pp) : x1, y0 = i ? Y[i - 1] : y1;
          if (f <= 0) continue; ctx.fillStyle = rgba(Math.floor(k / (i + 1)) % 2 ? COL.violeta : COL.cian, al * (0.4 + 0.6 * f)); ctx.beginPath(); ctx.arc(lerp(x0, x1, f), lerp(y0, y1, f), i < 3 ? 7 : 5.5, 0, TAU); ctx.fill();
        }
        void ant;
      });
    }
    // --- póster: de un polo al otro, seis intercambios
    if (vuelve[1] > 0) {
      const k = Math.floor(st.ruta + 1e-6), Q = solido(500, 305, 106, 0.5 + t * 0.2, 0.35);
      dibujarSolido(ctx, Q, { alfa: vuelve[1], camino: CAMINO.slice(0, k + 1), polos: 1 });
      if (k < 6 && st.ruta > 0) { const p = Q.find((q) => q.w === CAMINO[k]), q = Q.find((r) => r.w === CAMINO[k + 1]), f = suave(st.ruta - k); brillo(ctx, lerp(p.x, q.x, f), lerp(p.y, q.y, f), 26, COL.oro, 0.9); }
      rotuloColores(ctx, [['P', COL.oro], ['n', COL.oro, -1], [' = n!', COL.oro], ['      de abcd a dcba: ', COL.gris], [`${k}`, COL.texto], [k === 1 ? ' intercambio' : ' intercambios', COL.gris]], 500, 600, 22, 600, vuelve[1], 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { camino: ['abcd'], mueve: 0 }); P.decir('<b>Reto:</b> ve de $abcd$ a $dcba$ con los <b>menos</b> intercambios de vecinos que puedas.'); },
    salir(st) { st.camino = ['abcd']; },
    abajo(x, y, st) { const i = ficha(x, y); st.agarra = i >= 0 ? { i, x, dx: 0 } : { x, y, g0: st.g0, g1: st.g1, lejos: false }; },
    mover(x, y, st, P, agarrando) {
      const a = st.agarra; if (!agarrando || !a) return;
      if (a.i !== undefined) { a.dx = clamp(x - a.x, a.i > 0 ? -PASO : 0, a.i < 3 ? PASO : 0); return; }
      if (Math.hypot(x - a.x, y - a.y) > 5) a.lejos = true; if (a.lejos) { st.g0 = a.g0 + (x - a.x) * 0.008; st.g1 = clamp(a.g1 + (y - a.y) * 0.008, -1.4, 1.4); }
    },
    arriba(st, P) {
      const a = st.agarra, w = st.camino[st.camino.length - 1]; st.agarra = null; if (!a) return;
      if (a.i !== undefined) { if (Math.abs(a.dx) > PASO * 0.45) ir(st, P, a.dx > 0 ? a.i : a.i - 1); return; }
      if (a.lejos || !st._Q) return;
      const p = [...st._Q].sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y))[0]; if (Math.hypot(p.x - a.x, p.y - a.y) > 24) return;
      const i = intercambio(w, p.w); if (i >= 0) ir(st, P, i); else if (p.w !== w) P.decir(`De ${w} a ${p.w} hace falta más de un intercambio de vecinos: no se tocan.`);
    },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><button type="button" class="atras">deshacer</button><button type="button" class="cero">volver a abcd</button></div>';
      div.querySelector('.atras').addEventListener('click', () => { if (st.camino.length > 1) st.camino = st.camino.slice(0, -1); });
      div.querySelector('.cero').addEventListener('click', () => { st.camino = ['abcd']; });
    },
  },
};

const PASO = 82, FX = (i) => 500 + (i - 1.5) * PASO, FY = 566;
const ficha = (x, y) => (Math.abs(y - FY) < 36 ? [0, 1, 2, 3].findIndex((i) => Math.abs(x - FX(i)) < 34) : -1);
function ir(st, P, i) {
  const w = st.camino[st.camino.length - 1], v = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), k = st.camino.length; st.camino = [...st.camino, v];
  if (v === 'dcba') P.decir(k === 6 ? '<b class="o">¡Eso es!</b> Con 6, y no se puede con menos: $dcba$ tiene 6 pares descolocados (inversiones) y cada intercambio de vecinos arregla o estropea <b>uno</b>.' : `Has llegado en ${k} intercambios. Se puede en menos: cada intercambio debería descolocar un par nuevo, y nunca deshacer lo hecho.`);
  else P.decir(`${v}: ${k} intercambio${k === 1 ? '' : 's'}, y ${inversiones(v)} par${inversiones(v) === 1 ? '' : 'es'} descolocado${inversiones(v) === 1 ? '' : 's'}.`);
}

function pintarTocar(ctx, st) {
  const w = st.camino[st.camino.length - 1], a = st.agarra; if (!a) st.g0 += 0.002;
  const Q = solido(500, 292, 98, st.g0, st.g1); st._Q = Q; dibujarSolido(ctx, Q, { actual: w, camino: st.camino });
  rotuloColores(ctx, [['intercambios: ', COL.gris], [`${st.camino.length - 1}`, COL.texto], ['      pares descolocados: ', COL.gris], [`${inversiones(w)}`, COL.rosa]], 500, 36, 18, 600, 1, 'center');
  const dx = a?.i !== undefined ? a.dx : 0, j = dx ? a.i + Math.sign(dx) : -1;
  [...w].forEach((c, i) => { const x = FX(i) + (a?.i === i ? dx : i === j ? -dx : 0), tiene = a?.i === i; ctx.fillStyle = rgba(COL.tinta, 0.95); ctx.strokeStyle = rgba(tiene ? COL.oro : COL.violeta, 0.95); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 31, FY - 31 - (tiene ? 6 : 0), 62, 62, 10); ctx.fill(); ctx.stroke(); rotulo(ctx, c, x, FY + 10 - (tiene ? 6 : 0), tiene ? COL.oro : COL.texto, 28, 'center', 700, 1); });
}
