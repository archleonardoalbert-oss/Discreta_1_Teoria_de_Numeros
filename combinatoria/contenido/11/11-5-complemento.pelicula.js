// Película 11-5 · El complemento: cruzar los cables del sí y el no funciona con un decididor y no arregla un silencio. Con
// dos reconocedores, uno por cada lado, la salida es darles un paso a cada uno, por turnos.
import { COL, TAU, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';
import { teclado } from '../../motor/maquina.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { COMPLEMENTO } from './11-5-complemento.js';
import { cable, correr, panel, reloj, tarjeta, tramo, veredicto, vis } from './piezas.js';

const corrida = (M, w) => { const r = ejecutar(M, w, { max: 60 }); return { N: r.fin === 'sigue' ? Infinity : r.reglas.length, acepta: r.fin === 'acepta' }; };
/** T con la entrada w, tras s pasos en total: cuántos ha dado cada máquina, a quién le toca y qué responde. */
export function T(w, s, turnos) {
  const A = corrida(TRES, w), B = corrida(COMPLEMENTO, w); let a = 0, b = 0, resp = null, q = s, toca = 0;
  if (turnos) { for (let guarda = 0; guarda < 400; guarda++) { if (A.acepta && a >= A.N) { resp = 'si'; break; } if (B.acepta && b >= B.N) { resp = 'no'; break; } const parada = toca ? b >= B.N : a >= A.N; if (parada) { toca = 1 - toca; continue; } if (q <= 1e-9) break; const d = Math.min(1, q); if (toca) b += d; else a += d; q -= d; if (d < 1) break; toca = 1 - toca; } } else { a = Math.min(A.N, s); if (a >= A.N) { if (A.acepta) resp = 'si'; else { toca = 1; b = Math.min(B.N, s - a); if (b >= B.N && B.acepta) resp = 'no'; } } }
  return { a, b, resp, toca, total: a + b, A, B };
}
/** Las dos cintas de correr, la bola del turno y el total de pasos. */
function pista(ctx, w, s, turnos, t, a) {
  const r = T(w, s, turnos), Y = [168, 440], hay = r.resp !== null; [[TRES, r.a, 'M₁ reconoce L', COL.violeta, r.A], [COMPLEMENTO, r.b, 'M₂ reconoce lo que no está en L', COL.cian, r.B]].forEach(([M, v, n, c, D], i) => { const vivo = !hay && r.toca === i, espera = !turnos && i === 1 && r.toca === 0; panel(ctx, 440, Y[i], 620, 240, { c: espera ? COL.gris : c, a, luz: vivo ? 1 : 0 }); rotulo(ctx, n, 146, Y[i] - 90, espera ? COL.gris : c, 20, 'left', 700, a); correr(ctx, M, w, v, 440, Y[i] + 34, { a: a * (espera ? 0.45 : 1), celda: 56, n: 3, c, activo: !espera }); const x = 860; if (v >= D.N) veredicto(ctx, D.acepta ? 0 : 1, x, Y[i] - 8, 46, t, a); else rotulo(ctx, Math.floor(v + 1e-6), x, Y[i] + 12, espera ? COL.gris : COL.texto, 58, 'center', 700, a); rotulo(ctx, espera ? 'esperando' : v >= D.N ? (D.acepta ? `acepta en ${D.N}` : `rechaza en ${D.N}`) : Math.floor(v + 1e-6) === 1 ? 'paso' : 'pasos', x, Y[i] + 66, COL.gris, 19, 'center', 600, a); });
  if (!hay) { const f = s % 1, yb = turnos ? lerp(Y[1 - r.toca], Y[r.toca], s < 1 && !r.toca ? 1 : cubica(clamp(f * 3))) : Y[r.toca]; brillo(ctx, 70, yb, 46, COL.oro, 0.8 * a); ctx.fillStyle = rgba(COL.oro, a); ctx.beginPath(); ctx.arc(70, yb, 15, 0, TAU); ctx.fill(); }
  return r;
}
/** La caja con sus dos salidas y las lámparas: `z` ∈ [0, 1] cruza los cables. */
function cruce(ctx, z, sale, u, t, a, { calla = false, w, titulo }) {
  panel(ctx, 270, 330, 330, 300, { c: calla ? COL.violeta : COL.cian, a }); rotulo(ctx, titulo, 270, 222, calla ? COL.violeta : COL.cian, 21, 'center', 700, a); tarjeta(ctx, w, 270, 300, { a, tam: 34 }); if (calla) reloj(ctx, 270, 404, 52, t * 0.42, a); const ys = [250, 410], xl = 850, fin = [lerp(ys[0], ys[1], z), lerp(ys[1], ys[0], z)]; ['sí', 'no'].forEach((s, i) => { rotulo(ctx, s, 412, ys[i] + 8, i ? COL.rosa : COL.oro, 24, 'right', 700, a); }); [1, 0].forEach((i) => cable(ctx, [[436, ys[i]], [530, ys[i]], [700, fin[i]], [xl - 62, fin[i]]], { c: i ? COL.rosa : mezcla(COL.oro, COL.gris, 0.3), a, ancho: 5, u: !calla && sale === i ? u : 0, luz: COL.texto, flecha: z === 0 || z === 1 }));
  [0, 1].forEach((k) => { const llega = !calla && u >= 1 && (z >= 0.99 ? 1 - sale : sale) === k; veredicto(ctx, k, xl, ys[k], 40, t, a, !llega); });
}
const PUNTOS = Array.from({ length: 64 }, (_, i) => { const b = i * 2.39996, r = Math.sqrt((i + 0.5) / 64) * 0.93; return [Math.cos(b) * r, Math.sin(b) * r, ((i * 29) % 64) / 64]; });

export default {
  W: 1000, H: 620,
  descripcion: 'Cruzar las salidas de una máquina que siempre responde da el complemento; con dos reconocedores, avanzar por turnos garantiza una respuesta.',
  estado: () => ({ w: 'ab', turnos: false, s: 0, corre: false, uno: false, dos: false, esc: 0, z: 0, u: 0, z2: 0, s1: 0, s2: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Una máquina decide $L$ = «termina en a». ¿Quieres una para lo contrario? <b>Cruza los cables</b>: donde decía sí, que diga no. Con «ba» decía que sí; ahora dice que no.',
    'El silencio': 'Prueba lo mismo con un reconocedor que con «ab» <b>se queda corriendo</b>. Da igual cómo cruces los cables: por ellos no sale nada.',
    'En fila': 'Pero suponte que tienes dos: $M_1$ sabe decir sí a <span class="v">$L$</span> y $M_2$ sabe decir sí a <span class="c">lo que no está en $L$</span>. ¿Una y luego la otra? $M_1$ no acaba nunca y $M_2$, que sabía la respuesta, <b>no llega a empezar</b>.',
    'El giro': '<b>Por turnos</b>: un paso tú, un paso yo. A los 8 pasos, $M_2$ acepta. La palabra no está en $L$: <span class="r">respondemos que no</span>, aunque $M_1$ siga corriendo.',
    'Póster': 'Cada palabra está en <span class="v">un lado</span> o en <span class="c">el otro</span>, así que una de las dos la encontrará. $L$ es <b>decidible</b> justo cuando $L$ y su complemento son <b>reconocibles</b>.',
  },
  leyendaTocar: 'Escribe una palabra y elige cómo se reparten los pasos las dos máquinas: una detrás de otra o por turnos.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { u: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 1 }).set(st, { u: 0 }).to(st, { z: 1, duration: 1.8, ease: 'power2.inOut' }).to(st, { u: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('El silencio').to(st, { esc: 1, duration: 0.8, ease: 'none' }).to({}, { duration: 1.6 }).to(st, { z2: 1, duration: 1.4, ease: 'power2.inOut' }).to({}, { duration: 0.7 }).to(st, { z2: 0, duration: 1, ease: 'power2.inOut' }).to({}, { duration: 1.2 })
      .addLabel('En fila').to(st, { esc: 2, duration: 0.8, ease: 'none' }).to({}, { duration: 0.8 }).to(st, { s1: 14, duration: 9, ease: 'none' })
      .addLabel('El giro').to(st, { esc: 3, duration: 0.8, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { s2: 8, duration: 9, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('Póster').to(st, { esc: 4, duration: 0.8, ease: 'none' }).to(st, { poster: 1, duration: 3, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t, dt, P) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t, dt, P);
    const [e0, e1, e2, e3, e4] = [0, 1, 2, 3, 4].map((i) => vis(st.esc, i));
    if (e0 > 0) { cruce(ctx, st.z, 0, st.u, t, e0, { w: 'ba', titulo: 'decide «termina en a»' }); rotulo(ctx, st.z < 0.5 ? '¿termina en a?' : '¿no termina en a?', 500, 96, COL.texto, 34, 'center', 700, e0 * clamp(Math.abs(st.z - 0.5) * 4 - 0.6)); }
    if (e1 > 0) { cruce(ctx, st.z2, 1, 0, t, e1, { w: 'ab', calla: true, titulo: 'reconoce «termina en a»' }); rotulo(ctx, 'el silencio cruzado sigue siendo silencio', 500, 96, COL.texto, 30, 'center', 700, e1); }
    if (e2 > 0) pista(ctx, 'ab', st.s1, false, t, e2);
    if (e3 > 0) { const r = pista(ctx, 'ab', st.s2, true, t, e3); if (r.resp) rotuloColores(ctx, [['«ab» no está en L', COL.rosa]], 500, 602, 28, 700, e3, 'center'); }
    if (e4 > 0) { const p = st.poster, cx = 500, cy = 262, R = 208; ctx.save(); for (const [s, c] of [[-1, COL.violeta], [1, COL.cian]]) { ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.12), e4); ctx.strokeStyle = rgba(c, e4); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + s * 7, cy, R, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); PUNTOS.forEach(([x, y, o]) => { const s = x < 0 ? -1 : 1, X = cx + s * 14 + x * (R - 16), Y = cy + y * (R - 16), on = clamp(p * 4 - o * 3), c = s < 0 ? COL.violeta : COL.cian; if (on > 0) brillo(ctx, X, Y, 22, c, 0.8 * on * e4); ctx.fillStyle = rgba(mezcla(COL.gris, mezcla(c, COL.texto, 0.5), on), e4 * (0.35 + 0.65 * on)); ctx.beginPath(); ctx.arc(X, Y, 5.5, 0, TAU); ctx.fill(); }); rotulo(ctx, 'M₁ dice sí', 270, 180, COL.violeta, 26, 'right', 700, e4); rotulo(ctx, 'a estas', 270, 214, COL.gris, 21, 'right', 600, e4); rotulo(ctx, 'M₂ dice sí', 730, 180, COL.cian, 26, 'left', 700, e4); rotulo(ctx, 'a estas', 730, 214, COL.gris, 21, 'left', 600, e4); rotulo(ctx, 'entre las dos, siempre hay respuesta', 500, 550, COL.oro, 32, 'center', 700, e4 * clamp(p * 4 - 3)); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { w: 'abab', turnos: false, s: 0, corre: true, uno: false, dos: false, avisa: false }); P.decir('<b>Reto:</b> con las máquinas <b>en fila</b>, «abab» no tiene respuesta nunca. Pero hay una palabra que no está en $L$ y a la que en fila <b>sí</b> se responde. ¿Cuál?'); },
    salir(st) { Object.assign(st, { w: 'ab', turnos: false, s: 0, corre: false }); },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><button type="button" data-t="0">en fila</button><button type="button" data-t="1">por turnos</button></div><div class="fila tec"></div><div class="fila"><button type="button" class="pl">▶ / ⏸</button><button type="button" class="pa">+1 paso</button><button type="button" class="ce">⏮</button></div>'; const luz = () => div.querySelectorAll('[data-t]').forEach((b) => { b.style.opacity = (b.dataset.t === '1') === st.turnos ? '1' : '.5'; }); luz();
      div.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { st.turnos = b.dataset.t === '1'; st.s = 0; st.corre = true; st.avisa = false; luz(); })); teclado(div.querySelector('.tec'), 'ab', () => st.w, (w) => { st.w = w; st.s = 0; st.corre = true; st.avisa = false; }, 6); div.querySelector('.pl').addEventListener('click', () => { if (T(st.w, st.s, st.turnos).resp) { st.s = 0; st.corre = true; } else st.corre = !st.corre; }); div.querySelector('.pa').addEventListener('click', () => { st.corre = false; st.s = Math.floor(st.s + 1e-6) + 1; }); div.querySelector('.ce').addEventListener('click', () => { st.s = 0; });
    },
  },
};
function pintarTocar(ctx, st, t, dt, P) {
  if (st.corre && st.s < 50) { const antes = T(st.w, st.s, st.turnos); if (!antes.resp) st.s += Math.min(dt, 0.05) * 1.7; } const r = pista(ctx, st.w, st.s, st.turnos, t, 1), w = st.w === '' ? 'la vacía' : `«${st.w}»`; if (r.resp) rotulo(ctx, r.resp === 'si' ? `${w} está en L` : `${w} no está en L`, 500, 602, r.resp === 'si' ? COL.oro : COL.rosa, 27, 'center', 700, 1); else rotulo(ctx, `${Math.floor(st.s + 1e-6)} ${Math.floor(st.s + 1e-6) === 1 ? 'paso' : 'pasos'} en total, sin respuesta`, 500, 602, COL.gris, 22, 'center', 600, 1);
  if (st.avisa || !P) return; if (!st.turnos && r.A.N === Infinity && st.s > st.w.length + 6) { st.avisa = true; P.decir(`$M_1$ ya ha pasado toda la palabra y camina por casillas vacías, siempre en $q_3$ y siempre a la derecha: no va a parar <b>nunca</b>. Prueba «por turnos», o busca otra palabra.`); } else if (!st.turnos && r.resp === 'no') { st.avisa = true; P.decir('<b class="o">¡Esa es!</b> La palabra vacía. $M_1$ la rechaza en un paso, así que $M_2$ llega a empezar. Las demás palabras que no están en $L$ terminan en b, y con ellas $M_1$ no para.'); } else if (st.turnos && r.resp) { st.avisa = true; P.decir(`Por turnos siempre hay respuesta: aquí, a los ${Math.round(r.total)} pasos. Vuelve a «en fila» y busca la palabra del reto.`); }
}
