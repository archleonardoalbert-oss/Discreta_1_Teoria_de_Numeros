// Película 4-5 · Cancelar: baraja o choque. Multiplicar por c manda la carta x a la casilla c·x del reloj de n.
// Si (c, n) = 1 es una baraja perfecta que se puede rebobinar; si no, dos cartas chocan en la misma casilla.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const ARRIBA = 190, ABAJO = 430;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

function carta(ctx, x, y, w, h, txt, c, alfa, luz = 0) {
  if (alfa <= 0.01) return;
  if (luz > 0) brillo(ctx, x, y, w, c, 0.35 * luz * alfa);
  ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(c, 0.9 * alfa); ctx.lineWidth = 1.6;
  const r = 7; ctx.beginPath(); ctx.moveTo(x - w / 2 + r, y - h / 2); ctx.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r); ctx.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r); ctx.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r); ctx.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r); ctx.closePath(); ctx.fill(); ctx.stroke();
  rotulo(ctx, txt, x, y + h * 0.12, c, Math.round(h * 0.34), 'center', 700, alfa);
}

/**
 * Una baraja del reloj de n multiplicada por c. `u` = 0 en casa, 1 en su casilla; `tira` es el intento de rebobinar
 * con choques (las cartas tiran hacia atrás y no pueden). `clases` colorea por clase módulo n/(c, n).
 */
function baraja(ctx, n, c, { u, tira = 0, clases = 0, cx = 500, esc = 1, alfa = 1, t = 0 }) {
  const paso = Math.min(110, 860 / n) * esc, w = paso * 0.62, h = w * 1.32, X = (k) => cx + (k - (n - 1) / 2) * paso;
  const yA = lerp(310, ARRIBA, esc), yB = lerp(310, ABAJO, esc);
  const g = mcd(c, n), m = n / g, cuenta = Array(n).fill(0), orden = [];
  for (let x = 0; x < n; x++) { const d = (c * x) % n; orden.push(cuenta[d]++); }
  // las casillas de abajo y las de arriba
  for (let k = 0; k < n; k++) {
    for (const [y, nota] of [[yA, ''], [yB, '']]) { ctx.strokeStyle = rgba(COL.gris, 0.3 * alfa); ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.strokeRect(X(k) - w / 2, y - h / 2, w, h); ctx.setLineDash([]); void nota; }
    rotulo(ctx, k, X(k), yB + h / 2 + 18 * esc, COL.gris, Math.round(12 * esc), 'center', 600, alfa);
    if (u > 0.95 && cuenta[k] === 0) rotulo(ctx, 'vacía', X(k), yB + 4, COL.rosa, Math.round(11 * esc), 'center', 600, alfa * clamp((u - 0.95) * 20));
  }
  rotulo(ctx, `× ${c}`, cx, (yA + yB) / 2 + 6, COL.gris, Math.round(18 * esc), 'center', 600, alfa);
  // las cartas
  for (let x = 0; x < n; x++) {
    const d = (c * x) % n, choca = cuenta[d] > 1, o = orden[x] - (cuenta[d] - 1) / 2;
    const tir = choca ? Math.sin(Math.PI * clamp(tira)) * 0.28 : 0, temblor = choca && tira > 0 && tira < 1 ? Math.sin(t * 40 + x) * 3 : 0;
    const f = cubica(clamp(u - tir));
    const x0 = X(x), x1 = X(d) + o * w * 0.72, y0 = yA, y1 = yB + o * 8 * esc;
    const px = lerp(x0, x1, f) + temblor, py = lerp(y0, y1, f) - Math.sin(Math.PI * f) * 50 * esc;
    const col = clases > 0 ? mezcla(choca && f > 0.9 ? COL.rojo : COL.violeta, [COL.violeta, COL.cian, COL.texto, COL.rosa, COL.oro, COL.gris][x % m], clases) : choca && f > 0.9 ? COL.rojo : COL.violeta;
    carta(ctx, px, py, w, h, x, col, alfa, choca && f > 0.9 && clases === 0 ? 0.6 : 0);
  }
  return { g, m };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Multiplicar por 5 en el reloj de 6 baraja las cartas y se puede rebobinar; multiplicar por 2 hace chocar las cartas de dos en dos, y las que chocan son congruentes módulo 3.',
  estado: () => ({ c: 2, n: 12, gancho: 0, mazo: 0, cual: 0, vuela: 0, tira: 0, clases: 0, poster: 0 }),
  leyendas: {
    'Gancho': '$2 \\cdot 1 \\equiv 2 \\cdot 4 \\pmod 6$, porque $2 \\equiv 8$. ¿Se puede tachar el 2 y decir que $1 \\equiv 4$? No: $1 \\not\\equiv 4 \\pmod 6$.',
    'Baraja': 'Las horas del reloj de 6 son cartas. Multiplicar por 5 lanza cada carta $x$ a la casilla $5x$: quedan <b>barajadas</b>, una en cada sitio.',
    'El giro': 'Esa baraja se rebobina y cada carta vuelve a su sitio: eso es poder <span class="o">cancelar</span> el 5. Con $c = 2$ las cartas <span class="r">chocan</span> de dos en dos, quedan casillas vacías, y al rebobinar ninguna sabe volver.',
    'Lo que sí se puede': 'Las cartas que chocan son congruentes módulo $6 / (2, 6) = 3$: el 1 con el 4, el 0 con el 3, el 2 con el 5. Se puede cancelar el 2 si se divide también el módulo.',
    'Póster': 'Si $ca \\equiv cb \\pmod n$, entonces $a \\equiv b \\pmod{n / (c, n)}$. Si $(c, n) = 1$, se cancela sin más.',
  },
  leyendaTocar: 'Elige $c$ y $n$, baraja y prueba a rebobinar.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('Baraja').to(st, { gancho: 0, duration: 0.6 }).to(st, { mazo: 1, duration: 0.9 }).to(st, { vuela: 1, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { vuela: 0, duration: 2.2, ease: 'power1.inOut' }).to({}, { duration: 1 })
      .to(st, { cual: 1, duration: 0.01 }).to(st, { vuela: 1, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1 })
      .to(st, { tira: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Lo que sí se puede').to(st, { clases: 1, duration: 1.6, ease: 'power2.out' }).to({}, { duration: 3 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') {
      const { g, m } = baraja(ctx, st.n, st.c, { u: st.vuela, tira: st.tira, t });
      rotuloColores(ctx, [[`(${st.c}, ${st.n}) = ${g}`, g === 1 ? COL.oro : COL.rosa], [g === 1 ? ': baraja perfecta, se puede cancelar' : `: chocan; se cancela solo módulo ${m}`, COL.gris]], 500, 60, 18, 600, 1, 'center');
      return;
    }
    if (st.gancho > 0) {
      rotuloColores(ctx, [['2 · 1 ≡ 2 · 4', COL.texto], ['  (mod 6)', COL.gris]], 500, 260, 32, 600, st.gancho, 'center');
      rotuloColores(ctx, [['1 ≢ 4', COL.rosa], ['  (mod 6)', COL.gris], ['   ¿se puede tachar el 2?', COL.texto]], 500, 320, 20, 600, st.gancho, 'center');
    }
    const [sale, p] = relevo(st.poster), aM = st.mazo;
    if (aM > 0.01 && sale > 0) {
      const c = st.cual >= 0.5 ? 2 : 5;
      baraja(ctx, 6, c, { u: st.vuela, tira: st.tira * (c === 2 ? 1 : 0), clases: c === 2 ? st.clases : 0, alfa: aM * sale, t });
      if (c === 2 && st.tira > 0.3) rotulo(ctx, 'dos cartas tiran de la misma casilla: ninguna sabe volver', 500, 70, COL.rojo, 16, 'center', 600, clamp(st.tira * 2 - 0.6) * clamp(1 - st.clases * 2.5) * sale);
      if (c === 2 && st.clases > 0) rotuloColores(ctx, [['chocan las congruentes módulo ', COL.texto], ['6 / (2, 6) = 3', COL.oro], [':  0 ≡ 3,  1 ≡ 4,  2 ≡ 5', COL.texto]], 500, 70, 17, 600, clamp(st.clases * 2 - 1) * sale, 'center');
    }
    if (p > 0) {
      baraja(ctx, 6, 5, { u: 1, cx: 260, esc: 0.62, alfa: p, t });
      baraja(ctx, 6, 2, { u: 1, cx: 740, esc: 0.62, alfa: p, t });
      rotulo(ctx, '(5, 6) = 1: se cancela', 260, 150, COL.oro, 15, 'center', 600, p);
      rotulo(ctx, '(2, 6) = 2: chocan', 740, 150, COL.rosa, 15, 'center', 600, p);
      rotuloColores(ctx, [['ca ≡ cb (mod n)  ⇒  ', COL.texto], ['a ≡ b (mod n/(c, n))', COL.oro]], 500, 560, 20, 600, p, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { vuela: 0, tira: 0 }); window.gsap.to(st, { vuela: 1, duration: 1.8 }); st.halladas = new Set(); P.decir('<b>Reto:</b> para $n = 12$, encuentra <b>todos</b> los $c$ que dan una baraja perfecta.'); },
    salir(st) { Object.assign(st, { c: 2, n: 12 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">c</span><button type="button" data-v="c-">−</button><span class="valor vc"></span><button type="button" data-v="c+">+</button></div><div class="fila"><span class="etq">n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><button type="button" class="reb">rebobinar</button><button type="button" class="bar">barajar</button></div>';
      const pintar = () => { div.querySelector('.vc').textContent = st.c; div.querySelector('.vn').textContent = st.n; };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), k === 'c' ? 1 : 2, k === 'c' ? 24 : 12); pintar();
        st.vuela = 0; st.tira = 0; window.gsap.to(st, { vuela: 1, duration: 1.6 });
        if (st.n === 12 && mcd(st.c, 12) === 1) {
          st.halladas = st.halladas ?? new Set(); st.halladas.add(st.c % 12);
          P.decir(st.halladas.size >= 4 ? '<b class="o">¡Eso es!</b> Con $n = 12$ las barajas perfectas son $c = 1, 5, 7, 11$: justo los $c$ con $(c, 12) = 1$. Hay $\\varphi(12) = 4$.' : `$c = ${st.c}$ da una baraja perfecta. Llevas ${st.halladas.size} de las que hay.`);
        }
      }));
      div.querySelector('.reb').addEventListener('click', () => {
        if (mcd(st.c, st.n) === 1) window.gsap.to(st, { vuela: 0, duration: 1.6 });
        else { st.tira = 0; window.gsap.to(st, { tira: 1, duration: 1.8, ease: 'none' }); }
      });
      div.querySelector('.bar').addEventListener('click', () => { st.tira = 0; window.gsap.to(st, { vuela: 1, duration: 1.6 }); });
      pintar();
    },
  },
};
