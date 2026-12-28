// Película 4-4 · Pequeño Teorema de Fermat: las horas 1…6 del reloj de 7 y las mismas multiplicadas por 3 son el
// mismo montón barajado. En una balanza pesan lo mismo; el 6! se disuelve en los dos platos y queda 3⁶ ≡ 1.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const FILA1 = 130, FILA2 = 250, BRAZO = 220;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const potMod = (a, e, n) => { let r = 1 % n, b = a % n; while (e > 0) { if (e & 1) r = (r * b) % n; b = (b * b) % n; e >>= 1; } return r; };
const SUP = (k) => [...String(k)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');

/** 1 · 2 ⋯ m, sin puntos suspensivos cuando los factores caben. */
const producto = (m, f, junta) => (m <= 3 ? Array.from({ length: m }, (_, i) => f(i + 1)).join(junta) : `${f(1)}${junta}${f(2)}⋯${f(m)}`);

function balanza(ctx, inclin, alfa, EJE) {
  const dx = Math.cos(inclin) * BRAZO, dy = Math.sin(inclin) * BRAZO;
  ctx.strokeStyle = rgba(COL.gris, 0.8 * alfa); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(500 - dx, EJE - dy); ctx.lineTo(500 + dx, EJE + dy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(500, EJE); ctx.lineTo(482, EJE + 150); ctx.lineTo(518, EJE + 150); ctx.closePath(); ctx.stroke();
  const platos = [[500 - dx, EJE - dy], [500 + dx, EJE + dy]];
  platos.forEach(([x, y]) => {
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 80, y + 104); ctx.moveTo(x, y); ctx.lineTo(x + 80, y + 104); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 92, y + 104); ctx.quadraticCurveTo(x, y + 128, x + 92, y + 104); ctx.stroke();
  });
  return platos.map(([x, y]) => [x, y + 104]);
}
const enPlato = (i, n, [x, y]) => { const porFila = Math.min(4, n); return [x + ((i % porFila) - (porFila - 1) / 2) * 38, y - 18 - Math.floor(i / porFila) * 36]; };

export default {
  W: 1000, H: 620,
  descripcion: 'Las horas 1 a 6 y sus triples módulo 7 son el mismo montón barajado: en la balanza pesan lo mismo, el 6! se cancela y queda 3⁶ ≡ 1 (mod 7).',
  estado: () => ({ a: 3, n: 7, gancho: 0, filas: 0, baraja: 0, cae: 0, cancela: 0, poster: 0 }),
  leyendas: {
    'Gancho': '$3^6 = 729$ deja resto 1 al dividir entre 7. $5^6 = 15625$, también. ¿Siempre?',
    'La baraja': 'Las horas $1, \\ldots, 6$ del reloj de 7 saltan a $3 \\cdot k$: aterrizan en las mismas seis casillas, barajadas. (Es una baraja perfecta porque $(3, 7) = 1$.)',
    'El giro': 'Las dos filas caen en una balanza: arriba las horas, abajo sus triples. Es el mismo montón, así que pesan lo mismo: $1 \\cdot 2 \\cdots 6 \\equiv (3 \\cdot 1)(3 \\cdot 2) \\cdots (3 \\cdot 6)$.',
    'Cancelar': 'Un plato vale $6!$ y el otro $3^6 \\cdot 6!$. Como $(6!, 7) = 1$, el $6!$ se cancela en los dos platos a la vez: queda $3^6 \\equiv 1 \\pmod 7$.',
    'Póster': 'Pequeño Teorema de Fermat: si $p$ es primo y $p \\nmid a$, entonces $a^{p-1} \\equiv 1 \\pmod p$.',
  },
  leyendaTocar: 'Elige $a$ y $n$. Con $n$ compuesto, la baraja tiene choques o el factorial no se puede cancelar.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('La baraja').to(st, { gancho: 0, duration: 0.6 }).to(st, { filas: 1, duration: 0.9 }).to(st, { baraja: 1, duration: 2.8, ease: 'power1.inOut' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { cae: 1, duration: 2.6, ease: 'power2.in' }).to({}, { duration: 2.4 })
      .addLabel('Cancelar').to(st, { cancela: 1, duration: 3.6, ease: 'power1.inOut' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar', a = st.a, n = st.n;
    if (!tocar && st.gancho > 0) {
      rotuloColores(ctx, [['3⁶ = 729 = 7 · 104 + ', COL.texto], ['1', COL.oro]], 500, 250, 28, 600, st.gancho, 'center');
      rotuloColores(ctx, [['5⁶ = 15625 = 7 · 2232 + ', COL.texto], ['1', COL.oro]], 500, 310, 28, 600, st.gancho, 'center');
    }
    const aF = tocar ? 1 : st.filas; if (aF <= 0.01) return;
    if (tocar && n > 25) {
      const r = potMod(a, n - 1, n);
      rotuloColores(ctx, [[`${a}${SUP(n - 1)} ≡ `, COL.texto], [`${r}`, r === 1 ? COL.oro : COL.rosa], [`  (mod ${n})`, COL.gris]], 500, 290, 30, 600, 1, 'center');
      rotulo(ctx, '(demasiadas cuentas para dibujarlas: aquí solo la cuenta)', 500, 340, COL.gris, 14, 'center', 600, 1);
      return;
    }
    const m = n - 1, paso = Math.min(92, 820 / m), X = (k) => 500 + (k - (m + 1) / 2) * paso, r = Math.min(20, paso * 0.36);
    const destino = (k) => (a * k) % n, cuantos = Array(n).fill(0); for (let k = 1; k < n; k++) cuantos[destino(k)]++;
    const choques = cuantos.some((c, v) => c > 1 || (v > 0 && c === 0)), cancelable = mcd(a, n) === 1 && (() => { let f = 1; for (let k = 2; k < n; k++) f = (f * k) % n; return mcd(f, n) === 1; })();
    const cae = tocar ? 1 : suave(st.cae), bar = tocar ? 1 : cubica(st.baraja), cancel = tocar ? 0 : suave(st.cancela);
    const inclin = choques ? -0.13 * cae : 0;
    const platos = cae > 0 ? balanza(ctx, inclin, cae, lerp(400, 250, cae)) : null;
    rotulo(ctx, 'k', X(0) - 6, FILA1 + 5, COL.gris, 14, 'right', 600, aF * (1 - cae));
    rotulo(ctx, `${a}·k`, X(0) - 6, FILA2 + 5, COL.gris, 14, 'right', 600, aF * (1 - cae));
    const visto = Array(n).fill(0);
    for (let k = 1; k < n; k++) {
      // fila de arriba: la hora k, que cae al plato izquierdo
      const [px, py] = platos ? enPlato(k - 1, m, platos[0]) : [0, 0];
      const x1 = lerp(X(k), px, cae), y1 = lerp(FILA1, py, cae) - Math.sin(Math.PI * cae) * 30;
      cuenta(ctx, x1, y1, r, COL.violeta, aF * (1 - cancel), k, 0);
      // la copia que salta a 3k y cae al plato derecho
      if (bar > 0) {
        const d = destino(k), o = visto[d]++, choca = cuantos[d] > 1;
        const bx = lerp(X(k), X(d === 0 ? 0 : d) + o * r * 0.9, bar), by = lerp(FILA1, FILA2, bar) - Math.sin(Math.PI * bar) * 40;
        const [qx, qy] = platos ? enPlato(k - 1, m, platos[1]) : [0, 0];
        const x2 = lerp(bx, qx, cae), y2 = lerp(by, qy, cae) - Math.sin(Math.PI * cae) * 30;
        cuenta(ctx, x2, y2, r, choca || d === 0 ? COL.rojo : COL.cian, aF * (1 - cancel) * clamp(bar * 5), bar < 0.4 ? k : d, choca ? 0.5 : 0);
        if (cae < 0.5 && bar > 0.95 && paso > 50) rotulo(ctx, `${a}·${k}`, x2, y2 + r + 15, COL.gris, 11, 'center', 600, aF * (1 - cae * 2));
      }
    }
    // la cancelación: el factorial se disuelve en los dos platos
    if (platos) {
      const [[lx, ly], [rx, ry]] = platos, f = `${m}!`;
      const izq = cancel > 0.5 ? '1' : `${producto(m, (i) => `${i}`, ' · ')} = ${f}`, der = cancel > 0.5 ? `${a}${SUP(m)}` : `${producto(m, (i) => `(${a}·${i})`, '')} = ${a}${SUP(m)} · ${f}`;
      rotulo(ctx, izq, lx, ly + 52, COL.violeta, 14, 'center', 600, cae * clamp(1 - cancel * 2.2));
      rotulo(ctx, der, rx, ry + 52, COL.cian, 14, 'center', 600, cae * clamp(1 - cancel * 2.2));
      if (cancel > 0 && cancel < 1) { brillo(ctx, lx, ly - 30, 80, COL.oro, 0.4 * Math.sin(Math.PI * cancel)); brillo(ctx, rx, ry - 30, 80, COL.oro, 0.4 * Math.sin(Math.PI * cancel)); }
      if (cancel > 0.5) {
        cuenta(ctx, lx, ly - 24, 22, COL.violeta, cancel, 1, 0.3);
        rotulo(ctx, `${a}${SUP(m)}`, rx, ry - 18, COL.oro, 26, 'center', 700, cancel);
        rotuloColores(ctx, [[`${a}${SUP(m)} · ${f} ≡ ${f}  ⇒  `, COL.texto], [`${a}${SUP(m)} ≡ 1 (mod ${n})`, COL.oro]], 500, 70, 22, 600, clamp(cancel * 2 - 1), 'center');
      }
      if (tocar) {
        const res = potMod(a, m, n);
        rotuloColores(ctx, [[`${a}${SUP(m)} ≡ `, COL.texto], [`${res}`, res === 1 ? COL.oro : COL.rosa], [`  (mod ${n})`, COL.gris], [choques ? '   la baraja tiene choques' : cancelable ? '' : `   (${f}, ${n}) ≠ 1: no se puede cancelar`, COL.rosa]], 500, 60, 20, 600, 1, 'center');
      }
    }
    if (!tocar && st.poster > 0) rotuloColores(ctx, [['p primo, p ∤ a  ⇒  ', COL.texto], ['aᵖ⁻¹ ≡ 1 (mod p)', COL.oro]], 500, 600, 20, 600, st.poster, 'center');
    void t;
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra el compuesto $n < 400$ con $2^{n-1} \\equiv 1 \\pmod n$. Es un <b>pseudoprimo</b>: Fermat no basta como test de primalidad.'); },
    salir(st) { Object.assign(st, { a: 3, n: 7 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">a</span><button type="button" data-v="a-1">−</button><span class="valor va"></span><button type="button" data-v="a+1">+</button></div><div class="fila"><span class="etq">n</span><button type="button" data-v="n-10">−10</button><button type="button" data-v="n-1">−</button><span class="valor vn"></span><button type="button" data-v="n+1">+</button><button type="button" data-v="n+10">+10</button></div>';
      const pintar = () => { div.querySelector('.va').textContent = st.a; div.querySelector('.vn').textContent = st.n; };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0], d = +bt.dataset.v.slice(1); st[k] = clamp(st[k] + d, 2, k === 'a' ? 12 : 400); pintar();
        const n = st.n; let primo = n > 1; for (let q = 2; q * q <= n; q++) if (n % q === 0) primo = false;
        if (!primo && st.a === 2 && potMod(2, n - 1, n) === 1) P.decir(`<b class="o">¡Eso es!</b> $${n} = ${(() => { for (let q = 2; ; q++) if (n % q === 0) return `${q} \\cdot ${n / q}`; })()}$ es compuesto y aun así $2^{${n - 1}} \\equiv 1 \\pmod{${n}}$: es un <b>pseudoprimo</b> en base 2.`);
      }));
      pintar();
    },
  },
};
