// Película 7-3 · Principio del producto: un pasillo con una puerta por elemento, «¿entra o no?», que se bifurca en cada
// una. Las 16 hojas se pliegan en un cubo de tres dimensiones y, al separarse por la cuarta, en un teseracto que gira.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, cuenta, rotulo, rotuloColores, relevo, aPasos } from '../../motor/pinceles.js';
import { proyectar, aristas, bits, vecinos } from '../../motor/hipercubo.js';

const TAU = Math.PI * 2, LETRAS = 'abcdef';
export const nombre = (v, n) => { const b = bits(v, n), s = b.map((x, i) => (x ? LETRAS[i] : '')).join(''); return s ? `{${[...s].join(',')}}` : '∅'; };

// --- el pasillo: el nivel i se bifurca en 2^(i+1); la hoja v sale de leer sus bits de arriba abajo
const XP = (i) => 150 + i * 152, YP = (v, i) => { const n = 2 ** i; return 338 + (v - (n - 1) / 2) * (440 / n); };

function cubo(ctx, n, P, { alfa = 1, etiqueta = 'bits', actual = null, camino = [], unida = 1, radio = 1 } = {}) {
  const zs = P.map((p) => p.z), z0 = Math.min(...zs), z1 = Math.max(...zs), hondo = (z) => (z1 > z0 ? (z - z0) / (z1 - z0) : 1);
  const pisada = new Set(camino.slice(1).map((v, i) => `${Math.min(v, camino[i])}-${Math.max(v, camino[i])}`));
  for (const [u, v, i] of aristas(n)) {
    const p = P[u], q = P[v], h = (hondo(p.z) + hondo(q.z)) / 2, oro = pisada.has(`${u}-${v}`);
    ctx.strokeStyle = rgba(oro ? COL.oro : i === 3 ? COL.cian : i > 3 ? COL.gris : COL.violeta, (oro ? 0.95 : (i > 3 ? 0.18 : 0.28) + 0.45 * h * (i > 3 ? 0.4 : 1)) * alfa * unida); ctx.lineWidth = oro ? 3.4 : 1 + 1.3 * h; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  const visto = new Set(camino);
  [...P].sort((a, b) => a.z - b.z).forEach((p) => {
    const h = hondo(p.z), es = p.v === actual, ya = visto.has(p.v), r = (n > 4 ? 5 : 8) * radio * (0.7 + 0.5 * h) + (es ? 4 : 0), c = es || ya ? COL.oro : actual !== null && vecinos(actual, p.v) ? COL.cian : COL.texto;
    if (es) brillo(ctx, p.x, p.y, 34, COL.oro, 0.8 * alfa);
    ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.35 + 0.65 * h), alfa); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    if (etiqueta && n <= 4) rotulo(ctx, etiqueta === 'bits' ? p.b.join('') : nombre(p.v, n), p.x + (p.x >= 500 ? 1 : -1) * (r + 7), p.y - r - 2, c, 14, p.x >= 500 ? 'left' : 'right', 600, alfa * (0.35 + 0.65 * h));
  });
}

export default {
  W: 1000, H: 620,
  descripcion: 'Cuatro puertas, una por elemento, bifurcan un pasillo en 16 caminos; esos 16 subconjuntos se pliegan en un cubo y después en un teseracto que gira.',
  estado: () => ({ n: 3, camino: [0], g0: 0.6, g1: 0.35, elige: 0, rect: 0, pares: 0, puertas: 0, nivel: 0, pliega: 0, dim: 3, poster: 0, vuelta: 0 }),
  leyendas: {
    'Gancho': 'Un conjunto de 4 elementos, $A = \\{a, b, c, d\\}$. Un subconjunto es decidir quién entra. ¿Cuántas maneras hay, contando el vacío y el propio $A$?',
    'Rectángulo': 'La idea: para formar un par se elige primero uno de <span class="v">3</span> y después uno de <span class="c">4</span>. Los pares llenan un rectángulo, $3 \\cdot 4 = 12$. Dos decisiones independientes se <b>multiplican</b>.',
    'Pasillo': 'Un pasillo con una puerta por elemento: ¿entra $a$?, ¿entra $b$?… En cada puerta el camino se parte en dos: 2, 4, 8, 16. Cada salida es un subconjunto.',
    'El giro': 'Las 16 salidas se pliegan. Juntando las que solo se diferencian en la $d$ forman un <b>cubo</b>: cada arista mete o saca un elemento. Al separarlas por una cuarta dirección, en <span class="c">cian</span>, el cubo se vuelve un <span class="o">teseracto</span>.',
    'Póster': 'Principio del producto: $|A \\times B| = |A| \\cdot |B|$. Con dos opciones por elemento, un conjunto de $n$ elementos tiene $2^n$ subconjuntos.',
  },
  leyendaTocar: 'Arrastra para girar el cubo. Haz clic en un vértice vecino, en <span class="c">cian</span>, para meter o sacar un elemento.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { elige: 1, duration: 1, ease: 'power2.out' }).to(st, { vuelta: 7, duration: 5, ease: 'none' })
      .addLabel('Rectángulo').to(st, { elige: 0, duration: 0.6 }).to(st, { rect: 1, duration: 1 }).to(st, { pares: 12, duration: 3.2, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Pasillo').to(st, { rect: 0, duration: 0.6 }).to(st, { puertas: 1, duration: 1 }).to(st, { nivel: 4, duration: 6.5, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { pliega: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 2 }).to(st, { dim: 4, duration: 3, ease: 'power2.inOut' }).to({}, { duration: 3 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    // --- cuatro elementos que entran y salen
    if (st.elige > 0) {
      const v = [0b1010, 0b0111, 0b0000, 0b1100, 0b1111, 0b0001, 0b1011, 0b0110][Math.floor(st.vuelta) % 8], b = bits(v, 4), al = st.elige;
      ctx.strokeStyle = rgba(COL.gris, 0.5 * al); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(230, 330, 540, 120, 18); ctx.stroke(); rotulo(ctx, 'dentro', 236, 320, COL.gris, 14, 'left', 600, al);
      b.forEach((x, i) => { const f = cubica(clamp((st.vuelta % 1) * 3)), ant = bits([0, 0b1010, 0b0111, 0b0000, 0b1100, 0b1111, 0b0001, 0b1011][Math.floor(st.vuelta) % 8], 4)[i], y = lerp(ant ? 392 : 210, x ? 392 : 210, st.vuelta === 0 ? 1 : f); cuenta(ctx, 320 + i * 120, y, 34, mezcla(COL.violeta, COL.oro, clamp((y - 210) / 182)), al, LETRAS[i], 0); });
      rotulo(ctx, nombre(v, 4), 500, 520, COL.oro, 28, 'center', 600, al * (st.vuelta === 0 ? 1 : clamp((st.vuelta % 1) * 4 - 1)));
    }
    // --- el rectángulo de pares
    if (st.rect > 0) {
      const al = st.rect, X = (j) => 350 + j * 120, Y = (i) => 210 + i * 110;
      for (let i = 0; i < 3; i++) cuenta(ctx, 230, Y(i), 26, COL.violeta, al, 'abc'[i], 0);
      for (let j = 0; j < 4; j++) cuenta(ctx, X(j), 100, 26, COL.cian, al, j + 1, 0);
      for (let k = 0; k < 12; k++) {
        const u = clamp(st.pares - k); if (u <= 0) continue; const i = Math.floor(k / 4), j = k % 4;
        if (u < 1) { ctx.strokeStyle = rgba(COL.violeta, 0.6 * (1 - u)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(258, Y(i)); ctx.lineTo(X(j), Y(i)); ctx.stroke(); ctx.strokeStyle = rgba(COL.cian, 0.6 * (1 - u)); ctx.beginPath(); ctx.moveTo(X(j), 128); ctx.lineTo(X(j), Y(i)); ctx.stroke(); }
        brillo(ctx, X(j), Y(i), 40, COL.oro, 0.4 * (1 - u) * al); rotuloColores(ctx, [['(', COL.gris], ['abc'[i], COL.violeta], [', ', COL.gris], [`${j + 1}`, COL.cian], [')', COL.gris]], X(j), Y(i) + 7, 21, 600, u * al, 'center');
      }
      rotuloColores(ctx, [['3', COL.violeta], [' · ', COL.gris], ['4', COL.cian], [' = ', COL.gris], [st.pares >= 12 ? '12' : '…', COL.oro]], 500, 560, 30, 600, al, 'center');
    }
    // --- el pasillo que se bifurca, y su plegado
    if (st.puertas > 0 && st.poster < 1) {
      const pl = st.pliega, al = st.puertas * clamp(1 - pl * 2.5), k = st.nivel;
      for (let i = 0; i < 4; i++) {
        const u = clamp(k - i), abre = cubica(clamp(u * 2)), x = XP(i) + 76;
        ctx.strokeStyle = rgba(u > 0 ? COL.cian : COL.gris, (u > 0 ? 0.8 : 0.4) * al); ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, 338 + s * (14 + 226 * abre)); ctx.lineTo(x, 338 + s * 246); ctx.stroke(); }
        rotulo(ctx, `¿${LETRAS[i]}?`, x, 74, u > 0 ? COL.cian : COL.gris, 20, 'center', 600, al);
        if (u > 0) for (let v = 0; v < 2 ** i; v++) for (const s of [0, 1]) {
          const x1 = XP(i), y1 = YP(v, i), x2 = XP(i + 1), y2 = YP(v * 2 + (1 - s), i + 1), f = cubica(clamp(u * 1.4 - 0.3)); if (f <= 0) continue;
          ctx.strokeStyle = rgba(s ? COL.oro : COL.violeta, (s ? 0.75 : 0.5) * al); ctx.lineWidth = 2.4 - i * 0.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); ctx.stroke();
          ctx.fillStyle = rgba(s ? COL.oro : COL.violeta, al * f); ctx.beginPath(); ctx.arc(lerp(x1, x2, f), lerp(y1, y2, f), Math.max(2.5, 6 - i), 0, TAU); ctx.fill();
          if (i === 0 && f >= 1) rotulo(ctx, s ? 'sí' : 'no', (x1 + x2) / 2 - 28, (y1 + y2) / 2 + (s ? -10 : 20), s ? COL.oro : COL.violeta, 14, 'center', 600, al);
        }
        if (u >= 0.9) rotulo(ctx, 2 ** (i + 1), XP(i + 1), 74, COL.texto, 20, 'center', 700, al * clamp(u * 10 - 9));
      }
      cuenta(ctx, XP(0), YP(0, 0), 9, COL.texto, al, '', 0);
      // las hojas vuelan a los vértices: la hoja de más arriba dice «sí» a todo
      if (k >= 3.9) {
        const giro = [0.6 + t * 0.22, 0.38, Math.max(0, st.dim - 3) * (0.5 + t * 0.3)], P = proyectar(4, { cx: 500, cy: 335, r: lerp(150, 135, clamp(st.dim - 3)), giro, dim: st.dim }), f = (v) => cubica(clamp(pl * 1.5 - (v / 16) * 0.5));
        const Q = P.map((p) => { const pos = 15 - p.v, x0 = XP(4), y0 = YP(pos, 4), u = f(pos); return { ...p, x: lerp(x0, p.x, u), y: lerp(y0, p.y, u) - Math.sin(Math.PI * u) * 40, z: p.z * u }; });
        if (pl > 0) cubo(ctx, 4, Q, { etiqueta: null, unida: clamp(pl * 4 - 3) });
        Q.forEach((p) => rotulo(ctx, nombre(p.v, 4), p.x + 16, p.y + 5, COL.texto, 13, 'left', 600, clamp((k - 3.9) * 10) * clamp(1 - pl * 4)));
        if (pl >= 1 && st.dim < 3.05) P.filter((p) => p.v % 2 === 0).forEach((p) => { const v = p.v >> 1; rotulo(ctx, nombre(v, 3), p.x + (p.x >= 500 ? 14 : -14), p.y - 12, COL.texto, 15, p.x >= 500 ? 'left' : 'right', 600, 1); });
        if (st.dim >= 3.6) P.forEach((p) => rotulo(ctx, p.b.join(''), p.x + (p.x >= 500 ? 13 : -13), p.y - 9, COL.texto, 13, p.x >= 500 ? 'left' : 'right', 600, clamp((st.dim - 3.6) * 3) * (0.5 + 0.25 * (1 + p.z))));
        const [a3, a4] = relevo(clamp(st.dim - 3)); if (pl >= 1) { rotuloColores(ctx, [['cubo:  ', COL.gris], ['8 vértices', COL.texto], [', cada uno con dos hojas (sin d y con d)', COL.gris]], 500, 50, 18, 600, a3, 'center'); rotuloColores(ctx, [['teseracto:  ', COL.gris], ['16 vértices', COL.oro], ['  =  16 subconjuntos', COL.texto]], 500, 50, 18, 600, a4 * clamp(1 - st.poster * 3), 'center'); }
      }
    }
    if (st.poster >= 1) { const P = proyectar(4, { cx: 500, cy: 335, r: 135, giro: [0.6 + t * 0.22, 0.38, 0.5 + t * 0.3] }); cubo(ctx, 4, P); }
    if (st.poster > 0) rotuloColores(ctx, [['2 · 2 · 2 · 2 = ', COL.texto], ['2', COL.oro], ['4', COL.oro, 1], [' = 16 subconjuntos', COL.oro]], 500, 52, 24, 600, clamp(st.poster * 2 - 1), 'center');
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { camino: [0] }); P.decir('<b>Reto:</b> sal del vacío y recorre los <b>8</b> subconjuntos de $\\{a, b, c\\}$ sin repetir ninguno, metiendo o sacando un solo elemento cada vez.'); },
    salir(st) { Object.assign(st, { n: 3, camino: [0] }); },
    abajo(x, y, st) { st.agarra = { x, y, g0: st.g0, g1: st.g1, lejos: false }; },
    mover(x, y, st, P, agarrando) { const a = st.agarra; if (!agarrando || !a) return; if (Math.hypot(x - a.x, y - a.y) > 5) a.lejos = true; if (a.lejos) { st.g0 = a.g0 + (x - a.x) * 0.008; st.g1 = clamp(a.g1 + (y - a.y) * 0.008, -1.4, 1.4); } },
    arriba(st, P) {
      const a = st.agarra; st.agarra = null; if (!a || a.lejos || !st._P) return;
      const n = st.n, hit = [...st._P].sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (Math.hypot(hit.x - a.x, hit.y - a.y) > 26) return;
      const v = st.camino[st.camino.length - 1]; if (hit.v === v) return;
      if (!vecinos(v, hit.v)) { P.decir(`De ${nombre(v, n)} a ${nombre(hit.v, n)} cambian varios elementos a la vez: no hay arista.`); return; }
      st.camino = [...st.camino, hit.v];
      const d = v ^ hit.v, i = n - 1 - Math.log2(d), distintos = new Set(st.camino).size;
      if (distintos === 2 ** n && st.camino.length === 2 ** n) P.decir(`<b class="o">¡Eso es!</b> Los ${2 ** n} subconjuntos, cada uno una vez y cambiando un solo elemento. Es un <b>código Gray</b>, el que usan los sensores de giro: en cada paso solo cambia una cifra.`);
      else if (distintos < st.camino.length) P.decir(`Has vuelto a pasar por ${nombre(hit.v, n)}. Llevas ${distintos} subconjuntos distintos de ${2 ** n}; pulsa «volver al vacío» para intentarlo otra vez.`);
      else P.decir(`${hit.v & d ? 'Entra' : 'Sale'} <b>${LETRAS[i]}</b>: ${nombre(hit.v, n)}. Llevas ${distintos} de ${2 ** n}.`);
    },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><span class="etq">elementos</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="cero">volver al vacío</button></div>';
      const vn = div.querySelector('.vn'); vn.textContent = st.n;
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 1, 6); st.camino = [0]; vn.textContent = st.n; }));
      div.querySelector('.cero').addEventListener('click', () => { st.camino = [0]; });
    },
  },
};

function pintarTocar(ctx, st, t) {
  const n = st.n, r = [0, 190, 170, 160, 130, 108, 92][n]; if (!st.agarra) st.g0 += 0.0022;
  const P = proyectar(n, { cx: 500, cy: 335, r, giro: [n < 3 ? 0 : st.g0, n < 3 ? 0 : st.g1, n > 3 ? t * 0.12 : 0] }); st._P = P;
  const v = st.camino[st.camino.length - 1]; cubo(ctx, n, P, { etiqueta: 'conjunto', actual: v, camino: st.camino });
  rotuloColores(ctx, [['2', COL.oro], [`${n}`, COL.oro, 1], [` = ${2 ** n} subconjuntos`, COL.texto], ['      estás en ', COL.gris], [nombre(v, n), COL.oro]], 500, 48, 21, 600, 1, 'center');
}
