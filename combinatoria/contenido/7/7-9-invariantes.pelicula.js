// Película 7-9 · Invariantes, el 8-puzzle: el tablero se lee como una lista y se cuentan sus inversiones. Jugada tras
// jugada el número cambia, pero siempre de dos en dos: la lámpara de la paridad no cambia de color nunca.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

export const INICIAL = [1, 2, 3, 4, 6, 5, 7, 8, 0], META = [1, 2, 3, 4, 5, 6, 7, 8, 0];
export const vecinas = (h) => [h % 3 > 0 && h - 1, h % 3 < 2 && h + 1, h > 2 && h - 3, h < 6 && h + 3].filter((x) => x !== false);
export const mueve = (t, i) => { const h = t.indexOf(0); if (!vecinas(h).includes(i)) return t; const r = [...t]; [r[h], r[i]] = [r[i], r[h]]; return r; };
export const lista = (t) => t.filter((x) => x);
export const inversiones = (t) => { const l = lista(t), r = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i] > l[j]) r.push([i, j]); return r; };

// Una partida de 44 jugadas, siempre la misma, que nunca deshace la anterior.
const PARTIDA = (() => { const T = [INICIAL]; let s = 20, ant = -1; for (let k = 0; k < 44; k++) { const t = T[k], h = t.indexOf(0), op = vecinas(h).filter((i) => i !== ant); s = (s * 1103515245 + 12345) % 2147483648; const i = op[Math.floor(s / 65536) % op.length]; ant = h; T.push(mueve(t, i)); } return T; })();
const tonoPar = (n) => (n % 2 ? COL.rosa : COL.cian);

/** El tablero de lado 3·p con esquina en (x0, y0). `T` da la posición (columna, fila) de cada ficha. */
function tablero(ctx, x0, y0, p, T, alfa, { marcadas = [], mano = null } = {}) {
  ctx.fillStyle = rgba(COL.violeta, 0.05 * alfa); ctx.strokeStyle = rgba(COL.gris, 0.7 * alfa); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, 3 * p + 16, 3 * p + 16, 12); ctx.fill(); ctx.stroke();
  for (let v = 1; v <= 8; v++) { const [c, f] = T[v], x = x0 + c * p, y = y0 + f * p, m = marcadas.includes(v), col = m ? COL.rosa : mano === v ? COL.oro : COL.violeta; ctx.fillStyle = rgba(mezcla(COL.tinta, col, 0.16), alfa); ctx.strokeStyle = rgba(col, 0.95 * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x + 4, y + 4, p - 8, p - 8, 9); ctx.fill(); ctx.stroke(); rotulo(ctx, v, x + p / 2, y + p / 2 + p * 0.15, m ? COL.rosa : COL.texto, Math.round(p * 0.42), 'center', 700, alfa); }
}
const quieto = (t) => { const T = {}; t.forEach((v, i) => { T[v] = [i % 3, Math.floor(i / 3)]; }); return T; };
const entre = (a, b, f) => { const A = quieto(a), B = quieto(b), T = {}; for (let v = 0; v <= 8; v++) T[v] = [lerp(A[v][0], B[v][0], f), lerp(A[v][1], B[v][1], f)]; return T; };

function lampara(ctx, x, y, n, alfa, r = 30) {
  const c = tonoPar(n); brillo(ctx, x, y, r * 3, c, 0.6 * alfa); ctx.fillStyle = rgba(c, 0.95 * alfa); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgba(COL.texto, 0.55 * alfa); ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgba(COL.gris, alfa); ctx.lineWidth = 3; for (const d of [0, 7, 14]) { ctx.beginPath(); ctx.moveTo(x - r * 0.42 + d * 0.3, y + r + 6 + d); ctx.lineTo(x + r * 0.42 - d * 0.3, y + r + 6 + d); ctx.stroke(); }
  rotulo(ctx, n % 2 ? 'impar' : 'par', x, y + r + 44, c, 19, 'center', 700, alfa);
}
/** La lista leída del tablero, con un arco por inversión. `X` = posición (con decimales) de cada valor. */
function fila(ctx, X, inv, L, { x0, paso, y }, alfa, arcos = 1) {
  inv.forEach(([i, j], k) => { const u = clamp(arcos * inv.length - k); if (u <= 0) return; const a = x0 + X[L[i]] * paso, b = x0 + X[L[j]] * paso, h = Math.min(120, 26 + (b - a) * 0.5); ctx.strokeStyle = rgba(COL.rosa, 0.8 * u * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a, y - 26); ctx.bezierCurveTo(a, y - 26 - h, b, y - 26 - h, b, y - 26); ctx.stroke(); });
  for (const v of L) { const x = x0 + X[v] * paso, mal = arcos > 0 && inv.some(([i, j]) => L[i] === v || L[j] === v); ctx.fillStyle = rgba(COL.tinta, alfa); ctx.strokeStyle = rgba(mal ? COL.rosa : COL.violeta, 0.9 * alfa); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(x - 21, y - 21, 42, 42, 8); ctx.fill(); ctx.stroke(); rotulo(ctx, v, x, y + 8, COL.texto, 22, 'center', 700, alfa); }
}
const puestos = (t) => { const X = {}; lista(t).forEach((v, i) => { X[v] = i; }); return X; };
const FILA = { x0: 512, paso: 58, y: 400 };

export default {
  W: 1000, H: 620,
  descripcion: 'El 8-puzzle con el 5 y el 6 cambiados: tras 44 jugadas las inversiones van subiendo y bajando de dos en dos, siempre en número impar; el objetivo tiene cero, que es par.',
  estado: () => ({ t: INICIAL, jugadas: 0, entra: 0, meta: 0, lee: 0, arcos: 0, jug: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'El 8-puzzle: una jugada desliza una ficha al hueco. ¿Se puede pasar de este tablero al de la derecha? Solo se diferencian en el <span class="r">5</span> y el <span class="r">6</span>.',
    'La lista': 'Una serpiente lee el tablero fila a fila, saltándose el hueco: 1, 2, 3, 4, 6, 5, 7, 8. Un tablero es una <b>permutación</b> de los números del 1 al 8.',
    'Inversiones': 'Una <span class="r">inversión</span> es una pareja descolocada: el mayor va antes que el menor. Aquí hay una, la del 6 y el 5. Una lámpara dice si su número es par o impar.',
    'El giro': 'De lado, la lista no cambia. Hacia arriba o abajo, la ficha salta por encima de <b>dos</b>: cada una de esas dos parejas se arregla o se estropea, y el total cambia en $-2$, $0$ o $2$. La lámpara <span class="o">nunca</span> cambia de color.',
    'Póster': 'El objetivo tiene 0 inversiones, par, y nosotros un número impar: es <b>imposible</b>. La paridad es un <span class="o">invariante</span>: lo que no cambia, hagas lo que hagas.',
  },
  leyendaTocar: 'Haz clic en una ficha junto al hueco para deslizarla. Mira la lámpara mientras juegas.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4, ease: 'power2.out' }).to(st, { meta: 1, duration: 1.2 }).to({}, { duration: 2.4 })
      .addLabel('La lista').to(st, { meta: 0, duration: 0.7 }).to(st, { lee: 1, duration: 6, ease: 'none' }).to({}, { duration: 1.2 })
      .addLabel('Inversiones').to(st, { arcos: 1, duration: 2 }).to({}, { duration: 2.4 })
      .addLabel('El giro').to(st, { jug: 6, duration: 7, ease: 'none' }).to(st, { jug: 44, duration: 13, ease: 'power1.in' }).to({}, { duration: 1.2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2.8 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    const sale = clamp(1 - st.poster * 2), pos = clamp(st.poster * 2 - 1);
    if (sale > 0) {
      const k = Math.min(43, Math.floor(st.jug)), f = st.jug >= 44 ? 1 : cubica(clamp((st.jug - k) * 1.6)), a = PARTIDA[k], b = PARTIDA[k + 1], al = st.entra * sale, p = 118, x0 = lerp(120, 70, clamp(st.lee * 6)), y0 = 130, t = f > 0.5 ? b : a;
      const T = st.jug > 0 ? entre(a, b, f) : quieto(INICIAL), quien = st.jug > 0 && f < 1 ? a[b.indexOf(0)] : null;
      tablero(ctx, x0, y0, p, T, al, { marcadas: st.jug === 0 && st.lee === 0 && st.entra >= 1 ? [5, 6] : [], mano: quien });
      if (st.meta > 0) { tablero(ctx, 530, y0, p, quieto(META), st.meta, { marcadas: [5, 6] }); rotulo(ctx, 'objetivo', 707, 96, COL.gris, 20, 'center', 600, st.meta); rotulo(ctx, '?', 503, 284, COL.oro, 30, 'center', 700, st.meta); rotulo(ctx, '→', 503, 320, COL.oro, 30, 'center', 700, st.meta); }
      // la serpiente que lee
      if (st.lee > 0 && st.lee < 1) {
        const q = st.lee * 8.4, C = INICIAL.map((_, i) => [x0 + (i % 3 + 0.5) * p, y0 + (Math.floor(i / 3) + 0.5) * p]), n = Math.min(7, Math.floor(q)), g = suave(q - n);
        ctx.strokeStyle = rgba(COL.cian, 0.8); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(C[0][0], C[0][1] + 44); for (let i = 0; i < n; i++) ctx.lineTo(C[i + 1][0], C[i + 1][1] + 44); const c0 = C[n], c1 = C[Math.min(8, n + 1)], sx = lerp(c0[0], c1[0], n < 7 ? g : 0), sy = lerp(c0[1], c1[1], n < 7 ? g : 0) + 44; ctx.lineTo(sx, sy); ctx.stroke(); ctx.lineCap = 'butt'; brillo(ctx, sx, sy, 22, COL.cian, 0.9);
        for (let i = 0; i < 8; i++) { const u = cubica(clamp((q - i) * 1.3)); if (u <= 0) continue; const x = lerp(C[i][0], FILA.x0 + i * FILA.paso, u), y = lerp(C[i][1], FILA.y, u) - Math.sin(Math.PI * u) * 60; ctx.fillStyle = rgba(COL.tinta, 0.95); ctx.strokeStyle = rgba(COL.violeta, 0.9); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(x - 21, y - 21, 42, 42, 8); ctx.fill(); ctx.stroke(); rotulo(ctx, INICIAL[i], x, y + 8, COL.texto, 22, 'center', 700, 1); }
      }
      if (st.lee >= 1) {
        const XA = puestos(a), XB = puestos(b), X = {}; for (let v = 1; v <= 8; v++) X[v] = st.jug > 0 ? lerp(XA[v], XB[v], f) : puestos(INICIAL)[v];
        const u = st.jug > 0 ? t : INICIAL, inv = inversiones(u), n = inv.length; fila(ctx, X, inv, lista(u), FILA, sale, st.arcos);
        if (st.arcos > 0) { rotuloColores(ctx, [['inversiones: ', COL.gris], [`${n}`, COL.rosa]], 560, 500, 24, 600, st.arcos * sale); lampara(ctx, 880, 130, n, st.arcos * sale); }
        if (st.jug > 0) {
          rotuloColores(ctx, [['jugada ', COL.gris], [`${st.jug >= 44 ? 44 : k + (f > 0.5 ? 1 : 0)}`, COL.texto]], 560, 540, 20, 600, sale);
          const d = inversiones(b).length - inversiones(a).length, lado = Math.abs(a.indexOf(0) - b.indexOf(0)) === 1; if (st.jug < 6) rotulo(ctx, lado ? 'de lado: la lista no cambia' : `salta por encima de dos: ${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}`, 512, 246, lado ? COL.gris : COL.oro, 18, 'left', 600, clamp(f * 3) * clamp((1 - (st.jug - k)) * 5));
        }
      }
    }
    if (pos > 0) {
      const p = 82; tablero(ctx, 90, 210, p, quieto(PARTIDA[44]), pos); tablero(ctx, 664, 210, p, quieto(META), pos); lampara(ctx, 213, 104, inversiones(PARTIDA[44]).length, pos, 26); lampara(ctx, 787, 104, 0, pos, 26);
      rotuloColores(ctx, [[`${inversiones(PARTIDA[44]).length}`, COL.rosa], [' inversiones', COL.gris]], 213, 510, 20, 600, pos, 'center'); rotuloColores(ctx, [['0', COL.cian], [' inversiones', COL.gris]], 787, 510, 20, 600, pos, 'center');
      ctx.strokeStyle = rgba(COL.rojo, 0.9 * pos); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(478, 306); ctx.lineTo(522, 350); ctx.moveTo(522, 306); ctx.lineTo(478, 350); ctx.stroke(); ctx.strokeStyle = rgba(COL.gris, 0.5 * pos); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(364, 328); ctx.lineTo(462, 328); ctx.moveTo(538, 328); ctx.lineTo(636, 328); ctx.stroke(); ctx.setLineDash([]);
      rotulo(ctx, 'inalcanzable', 500, 392, COL.rojo, 20, 'center', 600, pos); rotulo(ctx, 'la paridad es un invariante', 500, 580, COL.oro, 24, 'center', 600, pos);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { t: INICIAL, jugadas: 0, vis: null }); P.decir('<b>Reto:</b> llega al tablero ordenado, 1 2 3 / 4 5 6 / 7 8. Solo tienes que intercambiar el 5 y el 6…'); },
    salir(st) { Object.assign(st, { t: INICIAL, jugadas: 0 }); },
    abajo(x, y, st, P) {
      const c = Math.floor((x - TX) / TP), f = Math.floor((y - TY) / TP); if (c < 0 || c > 2 || f < 0 || f > 2) return; const r = mueve(st.t, f * 3 + c); if (r === st.t) { if (st.t[f * 3 + c]) P.decir('Esa ficha no está junto al hueco.'); return; }
      const antes = inversiones(st.t).length, n = inversiones(r).length, lado = Math.floor(st.t.indexOf(0) / 3) === f; st.t = r; st.jugadas++;
      if (r.join() === META.join()) P.decir(`<b class="o">¡Resuelto!</b> En ${st.jugadas} jugadas. Este tablero salía de uno con paridad <b>par</b>, como el objetivo.`);
      else if (n === 1 && st.jugadas > 1) P.decir('Una sola inversión: a un paso… que no existe. La lámpara lo dice: para llegar a 0 habría que cambiar en 1, y las jugadas cambian en 0 o en 2.');
      else P.decir(lado ? `De lado: la lista no cambia. ${n === 1 ? 'Sigue habiendo una inversión' : `Siguen ${n} inversiones`}.` : `Ha saltado por encima de dos: de ${antes} a ${n} (${n > antes ? '+2' : n < antes ? '−2' : 'sin cambio: una pareja se arregla y otra se estropea'}).`);
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><button type="button" class="mez">mezclar</button><button type="button" class="ini">el del 5 y el 6</button></div><div class="fila"><button type="button" class="par">uno que sí se puede</button></div>';
      const baraja = (t, k) => { let ant = -1; for (let i = 0; i < k; i++) { const h = t.indexOf(0), op = vecinas(h).filter((q) => q !== ant), q = op[Math.floor(Math.random() * op.length)]; ant = h; t = mueve(t, q); } return t; };
      div.querySelector('.mez').addEventListener('click', () => { st.t = baraja(st.t, 30); st.jugadas = 0; P.decir('Treinta jugadas al azar de golpe, y la lámpara sigue <b>igual</b>.'); });
      div.querySelector('.ini').addEventListener('click', () => { st.t = INICIAL; st.jugadas = 0; P.decir('El tablero del 5 y el 6: una inversión, impar.'); });
      div.querySelector('.par').addEventListener('click', () => { st.t = baraja(META, 14); st.jugadas = 0; P.decir('Este sale del objetivo con 14 jugadas: tiene paridad par y <b>sí</b> se puede resolver.'); });
    },
  },
};

const TX = 70, TY = 130, TP = 118;
function pintarTocar(ctx, st) {
  const Q = quieto(st.t), X = puestos(st.t); st.vis ??= { T: Q, X: { ...X } };
  for (let v = 1; v <= 8; v++) { st.vis.T[v] = [lerp(st.vis.T[v][0], Q[v][0], 0.28), lerp(st.vis.T[v][1], Q[v][1], 0.28)]; st.vis.X[v] = lerp(st.vis.X[v], X[v], 0.2); }
  tablero(ctx, TX, TY, TP, st.vis.T, 1); const inv = inversiones(st.t); fila(ctx, st.vis.X, inv, lista(st.t), FILA, 1);
  lampara(ctx, 880, 130, inv.length, 1); rotuloColores(ctx, [['inversiones: ', COL.gris], [`${inv.length}`, inv.length ? COL.rosa : COL.oro]], 560, 500, 24, 600, 1); rotuloColores(ctx, [['jugadas: ', COL.gris], [`${st.jugadas}`, COL.texto]], 560, 540, 20, 600, 1);
}
