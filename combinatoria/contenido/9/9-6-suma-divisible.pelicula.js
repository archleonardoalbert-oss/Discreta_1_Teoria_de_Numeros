// Película 9-6 · Una suma divisible por n: un caminante en un reloj de n horas. Avanza a₁ horas, luego a₂… y deja una huella
// en cada parada. Cuando para en una hora que ya tenía huella, el tramo entre las dos da vueltas completas.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo, mod } from '../../motor/pinceles.js';

const AS = [12, 7, 3, 18, 9];
/** Las sumas parciales, con la salida en 0, y la primera pareja de paradas en la misma hora. */
export const recorrido = (A, n) => { const S = [0]; A.forEach((a) => S.push(S[S.length - 1] + a)); let par = null; for (let j = 1; j < S.length && !par; j++) for (let i = 0; i < j; i++) if (mod(S[i], n) === mod(S[j], n)) { par = [i, j]; break; } return { S, par }; };

/** El reloj como espiral: el paso s cae en el ángulo de su hora, cada vez un poco más lejos del centro. */
function reloj(cx, cy, r0, r1, n, total) { const ang = (s) => -Math.PI / 2 + (s / n) * TAU, rad = (s) => r0 + ((r1 - r0) * s) / Math.max(1, total); return { ang, rad, en: (s) => [cx + Math.cos(ang(s)) * rad(s), cy + Math.sin(ang(s)) * rad(s)], cx, cy, r1, n }; }
function esfera(ctx, R, a, luces = {}) { const { cx, cy, n, r1 } = R; for (let h = 0; h < n; h++) { const b = R.ang(h), l = luces[h] ?? 0, c = mezcla(COL.cian, COL.oro, l); ctx.strokeStyle = rgba(c, (0.28 + 0.5 * l) * a); ctx.lineWidth = 1.3 + 2 * l; ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * 26, cy + Math.sin(b) * 26); ctx.lineTo(cx + Math.cos(b) * (r1 + 14), cy + Math.sin(b) * (r1 + 14)); ctx.stroke(); rotulo(ctx, h, cx + Math.cos(b) * (r1 + 36), cy + Math.sin(b) * (r1 + 36) + 9, c, 25, 'center', 700, a); } ctx.fillStyle = rgba(COL.cian, 0.5 * a); ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill(); }
function tramo(ctx, R, s0, s1, c, a, w = 4.5) { if (s1 <= s0 || a <= 0) return; ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); const N = Math.max(8, Math.ceil(((s1 - s0) / R.n) * 60)); for (let i = 0; i <= N; i++) { const p = R.en(lerp(s0, s1, i / N)); if (i) ctx.lineTo(...p); else ctx.moveTo(...p); } ctx.stroke(); ctx.lineJoin = 'miter'; }
function huella(ctx, x, y, i, c, a, luz = 0) { if (a <= 0) return; if (luz > 0) brillo(ctx, x, y, 46, COL.oro, 0.6 * luz * a); ctx.fillStyle = rgba(COL.tinta, a); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.6; ctx.stroke(); rotulo(ctx, i, x, y + 6, c, 17, 'center', 700, a); }
function carta(ctx, x, y, v, c, a, luz = 0, w = 84, h = 62) { if (a <= 0) return; ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.12 + 0.16 * luz), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.2 + luz; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 12); ctx.fill(); ctx.stroke(); rotulo(ctx, v, x, y + 11, c, 32, 'center', 700, a); }
// Intentos a ciegas del gancho: ninguno acierta.
const PRUEBAS = [[0, 1], [2, 3], [0, 1, 4]];
const TONO = [COL.violeta, mezcla(COL.violeta, COL.cian, 0.45), COL.violeta, mezcla(COL.violeta, COL.cian, 0.45), COL.violeta];

export default {
  W: 1000, H: 620,
  descripcion: 'Un caminante avanza 12, 7 y 3 horas en un reloj de 5; la tercera parada cae en la hora 2, donde ya había huella, y el tramo entre las dos, 7 más 3, es un múltiplo de 5.',
  estado: () => ({ n: 5, A: [...AS], va: 0, entra: 0, tienta: 0, reloj: 0, s: 0, cierra: 0, suma: 0, poster: 0, toma: -1 }),
  leyendas: {
    'Gancho': 'Cinco números cualesquiera: 12, 7, 3, 18 y 9. ¿Seguro que algunos de ellos suman un múltiplo de <span class="c">5</span>?',
    'Caminar': 'Un caminante en un reloj de 5 horas. Avanza 12, deja una huella; avanza 7, otra huella. Cada huella marca el <b>resto</b> de lo que lleva andado.',
    'El giro': 'Avanza 3 y para en la hora 2… donde <b>ya había</b> una huella. Tenía que pasar: con la salida son 6 huellas y solo hay 5 horas.',
    'La suma': 'Entre dos huellas de la misma hora solo puede haber <span class="o">vueltas completas</span>: $7 + 3 = 10$ son dos vueltas de 5.',
    'Póster': 'Con $n$ números hay $n + 1$ huellas y $n$ horas: dos coinciden, y los números de en medio suman un múltiplo de $n$.',
  },
  leyendaTocar: 'Arrastra una carta hacia arriba o hacia abajo para cambiar su número: el caminante rehace el camino al instante.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'none' }).to(st, { tienta: 3, duration: 4.8, ease: 'none' }).to({}, { duration: 0.8 })
      .addLabel('Caminar').to(st, { reloj: 1, duration: 1.6 }).to(st, { s: 12, duration: 4.4, ease: 'power1.inOut' }).to({}, { duration: 0.8 }).to(st, { s: 19, duration: 3, ease: 'power1.inOut' }).to({}, { duration: 1 })
      .addLabel('El giro').to(st, { s: 22, duration: 2, ease: 'power1.inOut' }).to(st, { cierra: 1, duration: 1.4 }).to({}, { duration: 2.4 })
      .addLabel('La suma').to(st, { suma: 1, duration: 4.6, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const g = cubica(st.reloj), [re, po] = relevo(st.poster), P = [0, 12, 19, 22, 40, 49], R = reloj(295, 330, 58, 218, 5, 22), hechas = [0, 1, 2, 3].filter((i) => i === 0 || st.s >= P[i] - 1e-6), cur = [0, 1, 2].find((i) => st.s > P[i] && st.s < P[i + 1]);
    // --- las cartas: del centro a una columna
    AS.forEach((v, i) => { const e = clamp(st.entra * 2.4 - i * 0.28), x = lerp(180 + i * 160, 660, g), y = lerp(300, 122 + i * 80, g) - (1 - suave(e)) * 40, uso = i < 3 && st.s > P[i], oro = i === 1 || i === 2 ? st.cierra : 0, c = mezcla(uso ? COL.violeta : COL.texto, COL.oro, oro), ap = st.reloj > 0 && !uso ? lerp(1, 0.45, g) : 1; const q = Math.floor(st.tienta), pr = st.tienta > 0 && st.tienta < 3 && PRUEBAS[q].includes(i) ? Math.min(clamp((st.tienta - q) * 6), clamp((1 - st.tienta + q) * 8)) : 0; carta(ctx, x, y - 16 * pr, v, mezcla(c, COL.cian, pr), e * ap, Math.max(pr, i === cur ? 1 : oro)); });
    if (st.tienta > 0 && st.tienta < 3) { const q = Math.floor(st.tienta), f = st.tienta - q, L = PRUEBAS[q].map((i) => AS[i]), s = L.reduce((a, b) => a + b, 0), al = Math.min(clamp(f * 6), clamp((1 - f) * 8)); rotuloColores(ctx, [[`${L.join(' + ')} = `, COL.cian], [s, COL.texto]], 500, 190, 32, 700, al, 'center'); rotulo(ctx, 'no es múltiplo de 5', 500, 226, COL.rosa, 20, 'center', 600, al * clamp(f * 5 - 1.5)); }
    if (st.reloj < 1) rotulo(ctx, '¿algunos suman múltiplo de 5?', 500, 420, COL.oro, 30, 'center', 600, clamp(st.entra * 3 - 2) * (1 - clamp(st.reloj * 3)));
    // --- el reloj y el caminante
    if (g > 0) {
      esfera(ctx, R, g, { 2: st.cierra }); [0, 1, 2].forEach((i) => { const b = Math.min(st.s, P[i + 1]), oro = i > 0 ? st.cierra : 0; tramo(ctx, R, P[i], b, mezcla(TONO[i], COL.oro, oro), g * (i === 0 ? lerp(1, 0.35, st.cierra) : 1), 4.5 + 2.5 * oro); });
      hechas.forEach((i) => { const oro = (i === 1 || i === 3) && st.cierra > 0 ? st.cierra : 0; huella(ctx, ...R.en(P[i]), i, mezcla(COL.texto, COL.oro, oro), g, oro); }); if (cur !== undefined || st.s === 0) { const [x, y] = R.en(st.s); if (st.s > 0) { brillo(ctx, x, y, 34, COL.texto, 0.75 * g); ctx.fillStyle = rgba(COL.texto, g); ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); } }
    }
    // --- lo andado y su resto, a la derecha de cada carta
    if (g > 0 && re > 0 && st.suma < 1) { const a = g * re * (1 - clamp(st.suma * 5)); rotulo(ctx, 'andado', 795, 72, COL.gris, 17, 'center', 600, a); rotulo(ctx, 'hora', 915, 72, COL.cian, 17, 'center', 600, a); [1, 2, 3].forEach((i) => { if (!hechas.includes(i)) return; const y = 122 + (i - 1) * 80 + 10, oro = i !== 2 ? st.cierra : 0; rotulo(ctx, P[i], 795, y, COL.texto, 28, 'center', 700, a); rotulo(ctx, mod(P[i], 5), 915, y, mezcla(COL.cian, COL.oro, oro), 30, 'center', 700, a); }); rotulo(ctx, 'la misma hora', 855, 336, COL.oro, 20, 'center', 600, a * st.cierra); }
    // --- el lazo desenrollado: dos vueltas justas
    if (st.suma > 0) { const u = clamp(st.suma * 5 - 1) * re, x0 = 755, w = 21, v = clamp((st.suma - 0.3) * 1.9) * 10; rotuloColores(ctx, [['7 + 3 = ', COL.texto], ['10', COL.oro]], 860, 190, 34, 700, u, 'center'); for (let i = 0; i < 10; i++) { const a = clamp(v - i) * u, x = x0 + i * w + (i >= 5 ? 14 : 0); ctx.fillStyle = rgba(COL.oro, 0.75 * a); ctx.fillRect(x, 232, w - 4, 34); } [0, 1].forEach((i) => { const a = clamp(v - 5 * i - 4) * u; rotulo(ctx, '1 vuelta', x0 + 50 + i * (5 * w + 14), 296, COL.gris, 17, 'center', 600, a); }); rotulo(ctx, '2 vueltas de 5', 860, 360, COL.oro, 25, 'center', 700, clamp(v - 9) * u); }
    if (po > 0) { rotulo(ctx, 'n + 1 huellas', 855, 190, COL.texto, 26, 'center', 700, po); rotulo(ctx, 'n horas', 855, 232, COL.cian, 26, 'center', 700, po); rotulo(ctx, 'dos coinciden', 855, 300, COL.oro, 26, 'center', 700, po); rotuloColores(ctx, [['7 + 3 = ', COL.texto], ['2 · 5', COL.oro]], 855, 360, 26, 700, po, 'center'); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { n: 5, A: [...AS], toma: -1, va: 0 }); st.anima({ va: 1, duration: 2.2, ease: 'none' }); P.decir('<b>Reto:</b> quita una carta, para que sean 4 números en el reloj de 5, y consigue que el caminante <b>no repita</b> ninguna hora.'); },
    salir(st) { Object.assign(st, { n: 5, A: [...AS], toma: -1 }); },
    abajo(x, y, st) { const i = Math.round((y - 90) / alto(st)); if (Math.abs(x - 660) < 60 && i >= 0 && i < st.A.length) { st.toma = i; st.y0 = y; st.v0 = st.A[i]; st.parar('va'); st.va = 1; } },
    mover(x, y, st, P, agarrando) { if (agarrando && st.toma >= 0) st.A[st.toma] = clamp(st.v0 + Math.round((st.y0 - y) / 9), 1, 30); },
    arriba(st, P) { if (st.toma >= 0) { st.toma = -1; dice(st, P); } },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">horas del reloj</span><button type="button" data-k="n" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-k="n" data-v="1">+</button></div><div class="fila"><span class="etq">cartas</span><button type="button" data-k="A" data-v="-1">−</button><span class="valor va"></span><button type="button" data-k="A" data-v="1">+</button></div><div class="fila"><button type="button" class="z">al azar</button><button type="button" class="r">caminar</button></div>';
      const pinta = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.va').textContent = st.A.length; }, anda = () => { st.va = 0; st.anima({ va: 1, duration: 2.2, ease: 'none' }); }, az = () => 1 + Math.floor(Math.random() * 20); pinta();
      div.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { const v = +b.dataset.v; if (b.dataset.k === 'n') st.n = clamp(st.n + v, 2, 8); else if (v > 0 && st.A.length < 8) st.A = [...st.A, az()]; else if (v < 0 && st.A.length > 1) st.A = st.A.slice(0, -1); pinta(); dice(st, P); }));
      div.querySelector('.z').addEventListener('click', () => { st.A = st.A.map(az); anda(); dice(st, P); }); div.querySelector('.r').addEventListener('click', anda);
    },
  },
};
const alto = (st) => Math.min(80, 470 / st.A.length);
function dice(st, P) {
  const { S, par } = recorrido(st.A, st.n), k = st.A.length; if (par) { const B = st.A.slice(par[0], par[1]), s = B.reduce((a, b) => a + b, 0); P.decir(`Las huellas ${par[0]} y ${par[1]} caen en la hora ${mod(S[par[0]], st.n)}. Entre ellas: $${B.join(' + ')}${B.length > 1 ? ` = ${s}` : ''} = ${s / st.n} \\cdot ${st.n}$.${k >= st.n ? ` Con ${k + 1} huellas y ${st.n} horas, siempre pasa.` : ' Aquí se podía evitar: hay sitio para todas las huellas.'}`); return; }
  P.decir(`<b class="o">¡Sin repetir!</b> ${k + 1} huellas en ${k + 1} horas distintas, y ningún bloque seguido suma un múltiplo de ${st.n}. ${k === st.n - 1 ? 'Añade una carta más, la que quieras: ya no quedará ninguna hora libre.' : ''}`);
}
function pintarTocar(ctx, st, t) {
  const { S, par } = recorrido(st.A, st.n), tot = S[S.length - 1], R = reloj(295, 320, 52, 218, st.n, tot), s = st.va * tot, dado = par && s >= S[par[1]] - 1e-6, h = alto(st); esfera(ctx, R, 1, dado ? { [mod(S[par[0]], st.n)]: 1 } : {}); st.A.forEach((_, i) => { const oro = dado && i >= par[0] && i < par[1]; tramo(ctx, R, S[i], Math.min(s, S[i + 1]), oro ? COL.oro : TONO[i % 2], oro || !dado ? 1 : 0.35, oro ? 6.5 : 4); });
  S.forEach((v, i) => { if (s < v - 1e-6) return; const oro = dado && par.includes(i); huella(ctx, ...R.en(v), i, oro ? COL.oro : COL.texto, 1, oro ? 1 : 0); }); if (st.va < 1) { const [x, y] = R.en(s); brillo(ctx, x, y, 34, COL.texto, 0.75); ctx.fillStyle = rgba(COL.texto); ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); }
  rotulo(ctx, 'andado', 795, 40, COL.gris, 17, 'center', 600, 1); rotulo(ctx, 'hora', 915, 40, COL.cian, 17, 'center', 600, 1); st.A.forEach((v, i) => { const y = 90 + i * h, oro = dado && i >= par[0] && i < par[1], on = s >= S[i + 1] - 1e-6; carta(ctx, 660, y, v, i === st.toma ? COL.cian : oro ? COL.oro : COL.violeta, 1, oro ? 1 : 0, 84, h - 14); if (on) { rotulo(ctx, S[i + 1], 795, y + 9, COL.texto, 25, 'center', 700, 1); rotulo(ctx, mod(S[i + 1], st.n), 915, y + 9, dado && par.includes(i + 1) ? COL.oro : COL.cian, 27, 'center', 700, 1); } }); void t;
  rotuloColores(ctx, [[`${st.A.length + 1} huellas`, COL.texto], [' en ', COL.gris], [`${st.n} horas`, COL.cian]], 775, 592, 22, 600, 1, 'center');
}
