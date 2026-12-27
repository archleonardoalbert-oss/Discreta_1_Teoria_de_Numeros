// Película 5-1 · Sistemas residuales completos: sillas musicales en el reloj de 5. Cinco números se sientan en sus
// horas; es un sistema completo si no queda ninguna silla vacía. Al multiplicar por k con (k, 5) = 1, se vuelven a
// sentar todos sin pelearse; con k = 10, todos van a la misma silla.
import { COL, rgba, clamp, lerp, cubica, cuenta, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const num = (k) => String(k).replace('-', '−');
const FASES = [[10, -4, 7, 23, 1], [10, -4, 7, 23, 9], [30, -12, 21, 69, 27], [100, -40, 70, 230, 90]];

/** Dónde se sienta cada número: su hora y, si comparte silla, su puesto en la pila. */
function asientos(lista, n) {
  const pila = Array(n).fill(0), puesto = lista.map((v) => pila[mod(v, n)]++);
  return { horas: lista.map((v) => mod(v, n)), puesto, pila };
}
const silla = (h, n, cx, cy, R) => [cx + Math.cos(-Math.PI / 2 + (h / n) * TAU) * R, cy + Math.sin(-Math.PI / 2 + (h / n) * TAU) * R];
const sentado = (h, k, n, cx, cy, R) => silla(h, n, cx, cy, R - 46 - k * 34);

function reloj(ctx, n, pila, cx, cy, R, alfa, esc = 1) {
  ctx.strokeStyle = rgba(COL.gris, 0.25 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  for (let h = 0; h < n; h++) {
    const [x, y] = silla(h, n, cx, cy, R), vacia = pila && pila[h] === 0, pelea = pila && pila[h] > 1;
    const c = vacia ? COL.rosa : pelea ? COL.rojo : COL.gris;
    ctx.strokeStyle = rgba(c, 0.8 * alfa); ctx.lineWidth = 1.5; ctx.setLineDash(vacia ? [4, 4] : []);
    ctx.beginPath(); ctx.arc(x, y, 18 * esc, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    // el respaldo de la silla, hacia fuera
    const fuera = Math.atan2(y - cy, x - cx); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 25 * esc, fuera - 0.95, fuera + 0.95); ctx.stroke();
    rotulo(ctx, h, x, y + 5 * esc, c, Math.round(14 * esc), 'center', 600, alfa);
    if (vacia) rotulo(ctx, 'vacía', x + Math.cos(fuera) * 56 * esc, y + Math.sin(fuera) * 40 * esc + 4, COL.rosa, Math.round(12 * esc), 'center', 600, alfa);
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Sillas musicales en el reloj de 5: {10, −4, 7, 23, 1} deja una silla vacía; {10, −4, 7, 23, 9} las llena todas, y multiplicado por 3 las vuelve a llenar; multiplicado por 10, todos van a la silla 0.',
  estado: () => ({ n: 5, k: 1, lista: '10, -4, 7, 23, 9', gancho: 0, sienta: 0, f: 0, musica: 0, porque: 0, poster: 0, tk: 1 }),
  leyendas: {
    'Gancho': '$\\{0, 1, 2, 3, 4\\}$ y $\\{10, -4, 7, 23, 1\\}$ no se parecen nada. ¿Son iguales módulo 5?',
    'Sentarse': 'Cada número se sienta en su hora. El $-4$ y el $1$ se <span class="r">pelean</span> por la silla 1 y la 4 queda vacía: no es un sistema completo. Cambiando el 1 por un 9, sí: <span class="o">ninguna silla vacía</span>.',
    'El giro': 'Suena la música y todos se multiplican por 3: al parar, vuelven a ocupar las cinco sillas, barajados. Con 10 en lugar de 3, $(10, 5) = 5$: todos corren a la misma silla.',
    'Por qué': 'Si $3a \\equiv 3b \\pmod 5$, se puede cancelar el 3 porque $(3, 5) = 1$, y $a \\equiv b$. Así que dos números distintos nunca acaban en la misma silla.',
    'Póster': 'Si $(k, n) = 1$ y $\\{a_1, \\ldots, a_n\\}$ es un sistema completo, $\\{ka_1, \\ldots, ka_n\\}$ también lo es.',
  },
  leyendaTocar: 'Escribe tus números, separados por comas, y elige $k$ y $n$.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Sentarse').to(st, { gancho: 0, duration: 0.6 }).to(st, { sienta: 1, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1.8 }).to(st, { f: 1, duration: 1.4, ease: 'power2.inOut' }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { musica: 1, duration: 0.8 }).to(st, { f: 2, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1.8 }).to(st, { f: 3, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1.8 })
      .addLabel('Por qué').to(st, { musica: 0, f: 2, porque: 1, duration: 1.6, ease: 'power2.inOut' }).to({}, { duration: 3 })
      .addLabel('Póster').to(st, { porque: 0, poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.gancho > 0) {
      rotuloColores(ctx, [['{0, 1, 2, 3, 4}', COL.texto], ['    ¿=?    ', COL.gris], ['{10, −4, 7, 23, 1}', COL.violeta]], 500, 300, 26, 600, st.gancho, 'center');
      rotulo(ctx, 'módulo 5', 500, 340, COL.gris, 16, 'center', 600, st.gancho);
    }
    const [sale, p] = relevo(st.poster), a = clamp(st.sienta * 4) * sale; const n = 5, cx = 500, cy = 330, R = 200;
    if (a > 0.01) {
      const k0 = Math.floor(st.f + 1e-6), fr = cubica(clamp(st.f - k0)), A = asientos(FASES[Math.min(k0, 3)], n), B = asientos(FASES[Math.min(k0 + 1, 3)], n);
      const pilaVis = fr > 0.5 ? B.pila : A.pila;
      reloj(ctx, n, st.sienta > 0.98 ? pilaVis : null, cx, cy, R, a);
      FASES[0].forEach((_, i) => {
        const [xa, ya] = sentado(A.horas[i], A.puesto[i], n, cx, cy, R), [xb, yb] = sentado(B.horas[i], B.puesto[i], n, cx, cy, R);
        let x = lerp(xa, xb, fr), y = lerp(ya, yb, fr) - Math.sin(Math.PI * fr) * 60;
        const s = cubica(clamp(st.sienta * 1.5 - i * 0.12)), x0 = 220 + i * 140, y0 = 90;
        x = lerp(x0, x, s); y = lerp(y0, y, s) - Math.sin(Math.PI * s) * 40;
        const v = (fr > 0.5 ? FASES[Math.min(k0 + 1, 3)] : FASES[Math.min(k0, 3)])[i], h = mod(v, n), pila = pilaVis[h] > 1 && s > 0.98;
        const baila = st.musica * Math.sin(t * 6 + i) * 4 * (fr > 0 && fr < 1 ? 1 : 0.3);
        cuenta(ctx, x + baila, y, 22, pila ? COL.rojo : COL.violeta, a, num(v), 0);
      });
      // notas de la música
      if (st.musica > 0) for (let j = 0; j < 6; j++) { const u = (t * 0.35 + j / 6) % 1; rotulo(ctx, j % 2 ? '♪' : '♫', 140 + j * 150, 560 - u * 60, COL.gris, 22, 'center', 400, st.musica * Math.sin(Math.PI * u) * 0.7); }
      const titulo = st.f >= 2.5 ? ['× 10:  (10, 5) = 5', COL.rojo] : st.f >= 1.5 ? ['× 3:  (3, 5) = 1', COL.oro] : st.f >= 0.5 ? ['{10, −4, 7, 23, 9}: sistema completo', COL.oro] : ['{10, −4, 7, 23, 1}: no', COL.rosa];
      if (st.sienta > 0.98) rotulo(ctx, titulo[0], 500, 46, titulo[1], 20, 'center', 600, a);
      if (st.porque > 0) rotuloColores(ctx, [['3a ≡ 3b  ⇒  a ≡ b', COL.texto], ['   (se cancela el 3)', COL.oro]], 500, 600, 18, 600, st.porque, 'center');
    }
    if (p > 0) {
      const lado = (cx2, lista, txt, c) => {
        const A = asientos(lista, 5); reloj(ctx, 5, A.pila, cx2, 320, 150, p, 0.85);
        lista.forEach((v, i) => { const [x, y] = sentado(A.horas[i], A.puesto[i], 5, cx2, 320, 150); cuenta(ctx, x, y + 8, 17, A.pila[A.horas[i]] > 1 ? COL.rojo : COL.violeta, p, num(v), 0); });
        rotulo(ctx, txt, cx2, 520, c, 16, 'center', 600, p);
      };
      lado(260, FASES[2], '× 3: todas las sillas llenas', COL.oro);
      lado(740, FASES[3], '× 10: todos en la silla 0', COL.rojo);
      rotuloColores(ctx, [['(k, n) = 1  ⇒  ', COL.texto], ['{k·aᵢ} es un sistema completo', COL.oro]], 500, 586, 19, 600, p, 'center');
    }
  },
  tocar: {
    entrar(st, P) { st.tk = 1; P.decir('<b>Reto:</b> forma un sistema completo módulo 5 usando <b>solo primos mayores que 100</b>.'); },
    salir(st) { Object.assign(st, { n: 5, k: 1, lista: '10, -4, 7, 23, 9' }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">números</span><input type="text" class="lis" style="width:12em"></div><div class="fila"><span class="etq">n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button><span class="etq">k</span><button type="button" data-v="k-">−</button><span class="valor vk"></span><button type="button" data-v="k+">+</button></div>';
      const lis = div.querySelector('.lis'); lis.value = st.lista.replace(/-/g, '−');
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.k; };
      const comprobar = () => {
        const v = leer(st.lista), A = asientos(v.map((x) => x * st.k), st.n), completo = v.length === st.n && A.pila.every((c) => c === 1);
        const primos = v.length > 0 && v.every((x) => x > 100 && esPrimo(x));
        if (primos && st.n === 5) P.decir(completo ? '¿Seguro? Revisa las sillas.' : 'Imposible: un primo mayor que 5 nunca es múltiplo de 5, así que nadie se sienta en la silla 0. Un sistema completo módulo 5 necesita un múltiplo de 5.');
        else P.decir(completo ? `<b class="o">Sistema completo</b> módulo ${st.n}${st.k !== 1 ? ` (multiplicado por ${st.k})` : ''}.` : `No es completo: ${estado(A.pila, v.length, st.n)}.`);
      };
      lis.addEventListener('input', () => { st.lista = lis.value.replace(/−/g, '-'); st.tk = 0; window.gsap.to(st, { tk: 1, duration: 1.2 }); comprobar(); });
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), k === 'n' ? 2 : 1, k === 'n' ? 9 : 12); pintar();
        st.tk = 0; window.gsap.to(st, { tk: 1, duration: 1.2 }); comprobar();
      }));
      pintar();
    },
  },
};

const estado = (pila, cuantos, n) => { const v = pila.filter((c) => c === 0).length; return v ? (v === 1 ? 'queda una silla vacía' : `quedan ${v} sillas vacías`) : `ninguna silla vacía, pero sobran números: hay ${cuantos} y hacen falta exactamente ${n}`; };
const leer = (txt) => txt.split(/[,;\s]+/).map((s) => Number.parseInt(s, 10)).filter(Number.isSafeInteger).slice(0, 12);
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

function pintarTocar(ctx, st, t) {
  const v = leer(st.lista).map((x) => x * st.k), n = st.n, A = asientos(v, n), cx = 500, cy = 330, R = 200;
  reloj(ctx, n, A.pila, cx, cy, R, 1);
  v.forEach((x, i) => {
    const [xs, ys] = sentado(A.horas[i], Math.min(A.puesto[i], 3), n, cx, cy, R), s = cubica(clamp(st.tk * 1.4 - i * 0.05));
    const x0 = 120 + (i % 8) * 110, y0 = 60;
    cuenta(ctx, lerp(x0, xs, s), lerp(y0, ys, s) - Math.sin(Math.PI * s) * 30, 20, A.pila[A.horas[i]] > 1 ? COL.rojo : COL.violeta, 1, num(x).length > 5 ? '' : num(x), 0);
  });
  const completo = v.length === n && A.pila.every((c) => c === 1);
  rotulo(ctx, completo ? 'sistema completo' : estado(A.pila, v.length, n), 500, 600, completo ? COL.oro : COL.rosa, 18, 'center', 600, 1);
  void t;
}
