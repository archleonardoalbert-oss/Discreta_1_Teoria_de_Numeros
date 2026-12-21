// Película 4-3 · Operar en el reloj: las potencias de a saltan por el reloj de n y dejan una estela que acaba en un
// bucle con forma de ρ. El exponente gigante se reduce a la longitud del bucle.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
const hx = (h, n, cx, R) => cx + Math.cos(-Math.PI / 2 + (h / n) * TAU) * R;
const hy = (h, n, cy, R) => cy + Math.sin(-Math.PI / 2 + (h / n) * TAU) * R;

/** Potencias a⁰, a¹, … módulo n hasta que se repiten: cola de longitud mu y bucle de longitud lambda. */
export function rho(a, n) {
  const s = [1 % n], visto = new Map([[1 % n, 0]]);
  for (let k = 1; k <= n + 1; k++) { const v = (s[k - 1] * a) % n; if (visto.has(v)) return { s, mu: visto.get(v), lambda: k - visto.get(v) }; visto.set(v, k); s.push(v); }
  return { s, mu: 0, lambda: s.length };
}
/** Hora de a^e módulo n usando la ρ. */
export const potencia = (a, n, e) => { const { s, mu, lambda } = rho(a, n); return e < s.length ? s[e] : s[mu + ((e - mu) % lambda)]; };

function esfera(ctx, n, cx, cy, R, alfa, marcadas = new Set(), oro = new Set()) {
  ctx.strokeStyle = rgba(COL.gris, 0.3 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  const rr = n > 14 ? 12 : 15;
  for (let h = 0; h < n; h++) {
    const x = hx(h, n, cx, R), y = hy(h, n, cy, R), c = oro.has(h) ? COL.oro : marcadas.has(h) ? COL.texto : COL.gris;
    ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(c, (marcadas.has(h) || oro.has(h) ? 0.9 : 0.4) * alfa); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke();
    rotulo(ctx, h, x, y + 4, c, n > 14 ? 11 : 13, 'center', 600, alfa);
  }
}

/** La luz que salta por a⁰, a¹, a², …: `pasos` saltos hechos (con decimales, a mitad de salto). */
function estela(ctx, a, n, cx, cy, R, pasos, alfa, t) {
  const { s, mu, lambda } = rho(a, n), cerrado = pasos >= mu + lambda - 1e-6;
  const marcadas = new Set(), oro = new Set();
  const salto = (k, f) => {
    const h1 = s[k], h2 = k + 1 < s.length ? s[k + 1] : s[mu];
    const x1 = hx(h1, n, cx, R * 0.86), y1 = hy(h1, n, cy, R * 0.86), x2 = hx(h2, n, cx, R * 0.86), y2 = hy(h2, n, cy, R * 0.86);
    const mx = lerp((x1 + x2) / 2, cx, 0.35), my = lerp((y1 + y2) / 2, cy, 0.35);
    const enBucle = k >= mu, c = enBucle && cerrado ? COL.oro : enBucle ? COL.cian : COL.violeta;
    ctx.strokeStyle = rgba(c, (enBucle && cerrado ? 0.9 : 0.7) * alfa); ctx.lineWidth = enBucle && cerrado ? 2.4 : 1.8;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    // curva cuadrática recortada en f
    const N = 24; for (let i = 1; i <= Math.ceil(N * f); i++) { const u = Math.min(f, i / N); ctx.lineTo((1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2); }
    ctx.stroke();
    const u = f; return [(1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2];
  };
  const P = Math.min(pasos, mu + lambda), k0 = Math.floor(P + 1e-9);
  let luz = [hx(s[0], n, cx, R * 0.86), hy(s[0], n, cy, R * 0.86)];
  for (let k = 0; k < k0; k++) { luz = salto(k, 1); }
  if (P - k0 > 1e-6) luz = salto(k0, cubica(P - k0));
  for (let k = 0; k <= Math.min(k0, s.length - 1); k++) marcadas.add(s[k]);
  if (cerrado) for (let k = mu; k < mu + lambda; k++) oro.add(s[k]);
  esfera(ctx, n, cx, cy, R, alfa, marcadas, oro);
  brillo(ctx, luz[0], luz[1], 26, COL.oro, 0.7 * alfa); ctx.fillStyle = rgba(COL.oro, alfa); ctx.beginPath(); ctx.arc(luz[0], luz[1], 6, 0, TAU); ctx.fill();
  void t; return { s, mu, lambda, cerrado };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Las potencias de 2 en el reloj de 20 dejan una estela con forma de ρ: una cola 1, 2 y un bucle 4, 8, 16, 12. Con 7 en el reloj de 6 la luz no se mueve del 1.',
  estado: () => ({ a: 2, n: 13, e: 100, gancho: 0, op: 0, suma: 0, mult: 0, rho: 0, pasos: 0, imposible: 0, p6: 0, p7: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Qué resto deja $7^{100}$ al dividir entre 6? Calcular $7^{100}$ (85 cifras) no hace falta.',
    'Sumar y multiplicar': '8 y 2 están en la misma hora del reloj de 6. Si los dos avanzan 5, siguen juntos: $13 \\equiv 7$. Si se multiplican por 4, también: $52 \\equiv 28$. Solo importa la hora.',
    'El giro': 'Una luz salta por $2^0, 2^1, 2^2, \\ldots$ en el reloj de 20 y deja una estela: $1, 2, 4, 8, 16, 12$… y vuelve al 4. Entra en un bucle y ya no sale: dibuja una <span class="o">ρ</span>.',
    'Lo imposible': 'Con 7 en el reloj de 6 la luz se queda quieta en el 1: $7 \\equiv 1$, así que $7^{100} \\equiv 1$. Con 2 en el reloj de 7, el bucle $2, 4, 1$ mide 3, y $100 = 3 \\cdot 33 + 1$: $2^{100} \\equiv 2$.',
    'Póster': 'Si $a \\equiv a\'$, entonces $a + c \\equiv a\' + c$, $ac \\equiv a\'c$ y $a^k \\equiv a\'^k$. Las potencias acaban en un bucle: el exponente se reduce a su longitud.',
  },
  leyendaTocar: 'Elige $a$, $n$ y el exponente. La luz recorre la ρ y el contador reduce el exponente al bucle.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Sumar y multiplicar').to(st, { gancho: 0, op: 1, duration: 1.2 }).to(st, { suma: 1, duration: 2.2, ease: 'power2.inOut' }).to({}, { duration: 1 }).to(st, { mult: 1, duration: 1.8, ease: 'power2.inOut' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { op: 0, rho: 1, duration: 1.2 }).to(st, { pasos: 6, duration: 7, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Lo imposible').to(st, { rho: 0, imposible: 1, duration: 1.2 }).to(st, { p6: 1, duration: 1.6 }).to({}, { duration: 1.4 }).to(st, { p7: 3, duration: 3.6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { imposible: 0, rho: 1, poster: 1, duration: 1.6, ease: 'power2.inOut' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.gancho > 0) {
      rotuloColores(ctx, [['7', COL.texto], ['¹⁰⁰', COL.oro], [' mod 6 = ?', COL.texto]], 500, 290, 40, 600, st.gancho, 'center');
      rotulo(ctx, '7¹⁰⁰ tiene 85 cifras', 500, 340, COL.gris, 16, 'center', 600, st.gancho);
    }
    // sumar y multiplicar en el reloj de 6
    if (st.op > 0) {
      const n = 6, cx = 500, cy = 330, R = 180, a = st.op;
      esfera(ctx, n, cx, cy, R, a);
      const s = suave(st.suma), m = cubica(st.mult);
      const hora = lerp(2, 7, s), h2 = 4;
      const fichas = [[COL.violeta, 1.22, [8, 13, 52]], [COL.cian, 0.68, [2, 7, 28]]];
      fichas.forEach(([c, k, vals]) => {
        const x0 = hx(hora, n, cx, R * k), y0 = hy(hora, n, cy, R * k), x1 = hx(h2, n, cx, R * k), y1 = hy(h2, n, cy, R * k);
        const x = lerp(x0, x1, m), y = lerp(y0, y1, m) - Math.sin(Math.PI * m) * 40;
        const v = st.mult > 0.5 ? vals[2] : st.suma > 0.5 ? vals[1] : vals[0];
        cuenta(ctx, x, y, 20, c, a, v, 0.3);
      });
      rotuloColores(ctx, [['8 ≡ 2', COL.texto]], 500, 70, 20, 600, a, 'center');
      rotuloColores(ctx, [['+5:  ', COL.gris], ['13 ≡ 7 ≡ 1', COL.texto]], 500, 100, 18, 600, a * clamp(st.suma * 2 - 1), 'center');
      rotuloColores(ctx, [['×4:  ', COL.gris], ['52 ≡ 28 ≡ 4', COL.texto]], 500, 128, 18, 600, a * clamp(st.mult * 2 - 1), 'center');
    }
    // la ρ de 2 en el reloj de 20
    if (st.rho > 0) {
      const { s, mu, lambda, cerrado } = estela(ctx, 2, 20, 500, 330, 210, st.poster > 0 ? 6 : st.pasos, st.rho, t);
      const k = Math.min(Math.floor(st.pasos + 1e-6), s.length);
      const lista = s.slice(0, Math.min(k + 1, s.length)).join(', ') + (cerrado ? ', 4, …' : '');
      rotuloColores(ctx, [['potencias de 2 mod 20:  ', COL.gris], [lista, COL.texto]], 500, 54, 17, 600, st.rho * (1 - st.poster), 'center');
      if (cerrado) rotuloColores(ctx, [['cola: ', COL.gris], [s.slice(0, mu).join(', '), COL.violeta], ['    bucle: ', COL.gris], [s.slice(mu, mu + lambda).join(', '), COL.oro], [`  (longitud ${lambda})`, COL.gris]], 500, 84, 16, 600, st.rho, 'center');
      if (st.poster > 0) rotuloColores(ctx, [['a ≡ a′  ⇒  ', COL.texto], ['a + c ≡ a′ + c,  ac ≡ a′c,  aᵏ ≡ a′ᵏ', COL.oro]], 500, 600, 18, 600, st.poster, 'center');
    }
    // lo imposible: 7 en el reloj de 6 y 2 en el reloj de 7
    if (st.imposible > 0) {
      const a = st.imposible;
      estela(ctx, 7, 6, 270, 340, 150, 0, a, t);
      if (st.p6 > 0) {
        const x = hx(1, 6, 270, 150 * 0.86), y = hy(1, 6, 340, 150 * 0.86);
        ctx.strokeStyle = rgba(COL.oro, 0.8 * st.p6 * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 18, y + 14, 16, 0, TAU * st.p6); ctx.stroke();
        rotuloColores(ctx, [['7 ≡ 1  ⇒  7¹⁰⁰ ≡ 1¹⁰⁰ = ', COL.texto], ['1', COL.oro]], 270, 560, 17, 600, st.p6 * a, 'center');
      }
      rotulo(ctx, 'reloj de 6, a = 7', 270, 150, COL.gris, 14, 'center', 600, a);
      const r7 = estela(ctx, 2, 7, 730, 340, 150, st.p7, a, t);
      rotulo(ctx, 'reloj de 7, a = 2', 730, 150, COL.gris, 14, 'center', 600, a);
      if (r7.cerrado) rotuloColores(ctx, [['100 = 3 · 33 + 1  ⇒  2¹⁰⁰ ≡ 2¹ = ', COL.texto], ['2', COL.oro]], 730, 560, 17, 600, a, 'center');
    }
  },
  tocar: {
    entrar(st, P) { st.pasos = 0; window.gsap.to(st, { pasos: st.n + 2, duration: 4, ease: 'none' }); P.decir('<b>Reto:</b> encuentra un $a$ para el que, módulo 13, el bucle pasa por <b>todas</b> las horas del 1 al 12.'); },
    salir(st) { Object.assign(st, { a: 2, n: 13, e: 100, pasos: 0 }); },
    panel(div, st, P) {
      const fila = (k, nom) => `<div class="fila"><span class="etq">${nom}</span><button type="button" data-v="${k}-">−</button><span class="valor v${k}"></span><button type="button" data-v="${k}+">+</button></div>`;
      div.innerHTML = fila('a', 'a') + fila('n', 'reloj n') + fila('e', 'exponente');
      const pintar = () => ['a', 'n', 'e'].forEach((k) => { div.querySelector(`.v${k}`).textContent = st[k]; });
      const LIM = { a: [2, 30], n: [2, 24], e: [0, 999] };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1; st[k] = clamp(st[k] + s * (k === 'e' ? 10 : 1), ...LIM[k]); pintar();
        if (k !== 'e') { st.pasos = 0; window.gsap.to(st, { pasos: st.n + 2, duration: 3, ease: 'none' }); }
        const { lambda, s: sec, mu } = rho(st.a, st.n);
        if (st.n === 13 && lambda === 12 && mu === 0) P.decir(`<b class="o">¡Eso es!</b> Las potencias de ${st.a} recorren las 12 horas del reloj de 13: ${st.a} es una <b>raíz primitiva</b> módulo 13.`);
        else P.decir(`Potencias de ${st.a} mod ${st.n}: cola de ${mu}, bucle de ${lambda} (${sec.slice(mu, mu + lambda).join(', ')}).`);
      }));
      pintar();
    },
  },
};

function pintarTocar(ctx, st, t) {
  const { s, mu, lambda } = estela(ctx, st.a, st.n, 500, 335, 205, st.pasos, 1, t);
  const e = st.e, h = potencia(st.a, st.n, e);
  rotuloColores(ctx, [[`${st.a}`, COL.texto], [[...String(e)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join(''), COL.oro], [` ≡ ${h} (mod ${st.n})`, COL.texto]], 500, 50, 22, 600, 1, 'center');
  if (e >= mu) rotulo(ctx, `${e} = ${mu} + ${lambda} · ${Math.floor((e - mu) / lambda)} + ${(e - mu) % lambda}:  cola de ${mu}, vueltas al bucle de ${lambda}, y ${(e - mu) % lambda} pasos más`, 500, 80, COL.gris, 13, 'center', 600, 1);
  void s;
}
