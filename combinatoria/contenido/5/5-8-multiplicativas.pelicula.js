// Película 5-8 · φ es multiplicativa: las horas de 4 y las de 9 se vuelven los bordes de una rejilla en la que cada x
// de 0 a 35 ocupa la casilla de sus dos restos. Las filas buenas y las columnas buenas se cruzan en los buenos de 36.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
export const phi = (n) => { let k = 0; for (let h = 0; h < n; h++) if (mcd(h, n) === 1) k++; return n === 1 ? 1 : k; };

/** Medidas de una rejilla de m filas × n columnas centrada en la zona útil. */
function medidas(m, n) { const c = Math.min(80, 840 / n, 400 / m), x0 = 540 - (n * c) / 2, y0 = 345 - (m * c) / 2; return { c, x0, y0, X: (j) => x0 + (j + 0.5) * c, Y: (i) => y0 + (i + 0.5) * c }; }

/**
 * La rejilla. `caen` (0…m·n) coloca los números en orden; `filas` y `cols` encienden las líneas buenas; `cruces`, los
 * cruces. Las casillas con dos números (m y n no coprimos) salen en rojo y las vacías, rayadas.
 */
function rejilla(ctx, m, n, { caen, filas, cols, cruces, alfa, bordes = 1 }) {
  const { c, x0, y0, X, Y } = medidas(m, n), coprimos = mcd(m, n) === 1, num = c >= 27, dentro = Array.from({ length: m * n }, () => []);
  for (let x = 0; x < Math.min(m * n, Math.floor(caen + 1e-6)); x++) dentro[(x % m) * n + (x % n)].push(x);
  const hechos = caen >= m * n;
  // las bandas de las filas y las columnas buenas
  for (let i = 0; i < m; i++) if (mcd(i, m) === 1 && filas > 0) { const u = cubica(clamp(filas * 2 - (i / m))); ctx.fillStyle = rgba(COL.violeta, 0.16 * u * alfa); ctx.fillRect(x0, y0 + i * c, n * c * u, c); }
  for (let j = 0; j < n; j++) if (mcd(j, n) === 1 && cols > 0) { const u = cubica(clamp(cols * 2 - (j / n))); ctx.fillStyle = rgba(COL.cian, 0.14 * u * alfa); ctx.fillRect(x0 + j * c, y0, c, m * c * u); }
  ctx.strokeStyle = rgba(COL.gris, (c > 20 ? 0.35 : 0.15) * alfa * bordes); ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 0; i <= m; i++) { ctx.moveTo(x0, y0 + i * c); ctx.lineTo(x0 + n * c, y0 + i * c); } for (let j = 0; j <= n; j++) { ctx.moveTo(x0 + j * c, y0); ctx.lineTo(x0 + j * c, y0 + m * c); } ctx.stroke();
  let orden = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const d = dentro[i * n + j], x = X(j), y = Y(i), buena = mcd(i, m) === 1 && mcd(j, n) === 1, u = buena && coprimos ? clamp(cruces * 6 - (orden++ / Math.max(1, phi(m) * phi(n))) * 5) : 0;
    if (!d.length) { if (hechos) { ctx.strokeStyle = rgba(COL.rosa, 0.35 * alfa); ctx.beginPath(); ctx.moveTo(x - c * 0.25, y + c * 0.25); ctx.lineTo(x + c * 0.25, y - c * 0.25); ctx.stroke(); } continue; }
    const doble = d.length > 1, col = doble ? COL.rojo : mezcla(COL.texto, COL.oro, u);
    if (u > 0) brillo(ctx, x, y, c * 0.6, COL.oro, 0.5 * u * alfa);
    if (num) {
      if (u > 0) { ctx.strokeStyle = rgba(COL.oro, 0.9 * u * alfa); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, c * 0.36, 0, Math.PI * 2); ctx.stroke(); }
      const tam = Math.min(20, c * (doble ? 0.27 : 0.34)), ver = d.slice(0, 3);
      ver.forEach((v, q) => rotulo(ctx, v, x, y + tam * 0.36 + (q - (ver.length - 1) / 2) * tam * 1.15, col, tam, 'center', 600, alfa * (u > 0 || doble ? 1 : cruces > 0 ? 0.4 : 0.8)));
    } else { ctx.fillStyle = rgba(col, alfa * (u > 0 || doble ? 1 : 0.35)); ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, c * (u > 0 ? 0.26 : 0.16)), 0, Math.PI * 2); ctx.fill(); }
  }
  return { c, x0, y0, X, Y, coprimos };
}

/** Las horas de un reloj puestas en fila: las que no son buenas, tachadas. `u` las lleva a su borde de la rejilla. */
function tira(ctx, n, u, desde, hasta, r, col, tacha, alfa) {
  for (let h = 0; h < n; h++) {
    const f = cubica(clamp(u * 1.5 - (h / n) * 0.5)), [xa, ya] = desde(h), [xb, yb] = hasta(h), x = lerp(xa, xb, f), y = lerp(ya, yb, f), b = mcd(h, n) === 1, t = b ? 0 : clamp(tacha * 3 - (h / n) * 2), R = lerp(24, r, f);
    cuenta(ctx, x, y, R, mezcla(col, COL.rosa, t), alfa * (1 - 0.5 * t), h, 0);
    if (t > 0) { ctx.strokeStyle = rgba(COL.rosa, 0.8 * alfa); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - R * 0.8, y + R * 0.8); ctx.lineTo(x - R * 0.8 + 1.6 * R * t, y + R * 0.8 - 1.6 * R * t); ctx.stroke(); }
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Los números de 0 a 35 en una rejilla de 4 filas y 9 columnas según sus restos; las 2 filas y las 6 columnas buenas se cruzan en 12 casillas doradas: φ(36) = φ(4) · φ(9).',
  estado: () => ({ m: 4, n: 9, tiras: 0, tacha: 0, vuela: 0, caen: 0, filas: 0, cols: 0, cruces: 0, formula: 0, poster: 0, caenT: 0 }),
  leyendas: {
    'Gancho': 'En el reloj de 4 hay $\\varphi(4) = 2$ horas buenas; en el de 9, $\\varphi(9) = 6$. ¿Y en el de 36, sin contarlas una a una?',
    'La rejilla': 'Las horas de 4 y las de 9 se vuelven los bordes de una rejilla. Cada $x$ de 0 a 35 va a la casilla de sus dos restos: por el Teorema Chino, hay <b>uno y solo uno</b> en cada casilla.',
    'El giro': 'Un número no comparte factores con 36 si no los comparte ni con 4 ni con 9. Se encienden las 2 <span class="v">filas buenas</span> y las 6 <span class="c">columnas buenas</span>… y los buenos de 36 son <span class="o">los cruces</span>: $2 \\cdot 6 = 12$.',
    'Fórmula': 'Partiendo $n$ en potencias de primos distintos, basta saber $\\varphi(p^k) = p^k\\left(1 - \\frac{1}{p}\\right)$ y multiplicar: $\\varphi(36) = 36 \\cdot \\frac{1}{2} \\cdot \\frac{2}{3} = 12$.',
    'Póster': 'Si $(m, n) = 1$, entonces $\\varphi(mn) = \\varphi(m)\\,\\varphi(n)$. Por eso $\\varphi(n) = n \\prod_{p \\mid n}\\left(1 - \\frac{1}{p}\\right)$.',
  },
  leyendaTocar: 'Elige $m$ y $n$. Si comparten un factor, la rejilla falla: hay casillas con varios números, en rojo, y otras vacías.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { tiras: 1, duration: 1.2, ease: 'power2.out' }).to(st, { tacha: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('La rejilla').to(st, { vuela: 1, duration: 2, ease: 'none' }).to(st, { caen: 36, duration: 6.5, ease: 'power1.in' }).to({}, { duration: 1.2 })
      .addLabel('El giro').to(st, { filas: 1, duration: 1.6, ease: 'none' }).to({}, { duration: 0.5 }).to(st, { cols: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { cruces: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Fórmula').to(st, { formula: 1, duration: 3, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    const M = medidas(4, 9), v = st.vuela;
    if (v > 0) rejilla(ctx, 4, 9, { caen: st.caen, filas: st.filas, cols: st.cols, cruces: st.cruces, alfa: clamp(v * 2 - 1) });
    // el número que está cayendo ahora
    const k = Math.floor(st.caen);
    if (st.caen > 0 && st.caen < 36) { const f = st.caen - k, x = M.X(k % 9), y = M.Y(k % 4); brillo(ctx, x, y, 34, COL.oro, 0.5 * (1 - f)); rotulo(ctx, k, x, lerp(y - 26, y + 7, clamp(f * 2)), COL.oro, 20, 'center', 700, 1); }
    tira(ctx, 4, v, (h) => [500 + (h - 1.5) * 64, 210], (h) => [M.x0 - 38, M.Y(h)], 18, COL.violeta, st.tacha, st.tiras);
    tira(ctx, 9, v, (h) => [500 + (h - 4) * 64, 400], (h) => [M.X(h), M.y0 - 32], 18, COL.cian, st.tacha, st.tiras);
    const q = 1 - clamp(v * 3);
    if (q > 0) {
      rotulo(ctx, 'reloj de 4', 500, 162, COL.violeta, 16, 'center', 600, st.tiras * q); rotulo(ctx, 'reloj de 9', 500, 352, COL.cian, 16, 'center', 600, st.tiras * q);
      if (st.tacha >= 1) { rotuloColores(ctx, [['φ(4) = ', COL.gris], ['2', COL.violeta]], 500, 272, 22, 600, q, 'center'); rotuloColores(ctx, [['φ(9) = ', COL.gris], ['6', COL.cian]], 500, 462, 22, 600, q, 'center'); }
    }
    // la cuenta
    const sal = 1 - clamp(st.poster * 2);
    if (st.caen > 0 && st.filas === 0) rotuloColores(ctx, [['x = ', COL.gris], [`${Math.min(35, k)}`, COL.oro], [`  →  resto ${Math.min(35, k) % 4} entre 4, resto ${Math.min(35, k) % 9} entre 9`, COL.texto]], 500, 52, 19, 600, 1, 'center');
    if (st.filas > 0) rotuloColores(ctx, [['2 filas', COL.violeta], [st.cols > 0 ? '  ×  ' : '', COL.gris], [st.cols > 0 ? '6 columnas' : '', COL.cian], [st.cruces >= 1 ? '  =  ' : '', COL.gris], [st.cruces >= 1 ? '12 cruces' : '', COL.oro]], 500, 52, 22, 600, 1, 'center');
    const f = st.formula;
    if (f > 0) rotuloColores(ctx, [['φ(36) = φ(4) · φ(9)', COL.texto], [f > 0.35 ? '  =  4 · ½  ·  9 · ⅔' : '', COL.gris], [f > 0.7 ? '  =  ' : '', COL.gris], [f > 0.7 ? '12' : '', COL.oro]], 540, 588, 21, 600, clamp(f * 6) * sal, 'center');
    if (st.poster > 0) rotuloColores(ctx, [['(m, n) = 1  ⇒  ', COL.texto], ['φ(m · n) = φ(m) · φ(n)', COL.oro]], 540, 588, 22, 600, clamp(st.poster * 2 - 1), 'center');
  },
  tocar: {
    entrar(st, P) { st.caenT = st.m * st.n; P.decir('<b>Reto:</b> calcula $\\varphi(360)$ eligiendo tú la rejilla: busca $m$ y $n$ sin factores comunes con $m \\cdot n = 360$.'); },
    salir(st) { Object.assign(st, { m: 4, n: 9 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">filas m</span><button type="button" data-v="m-1">−</button><span class="valor vm"></span><button type="button" data-v="m+1">+</button></div><div class="fila"><span class="etq">columnas n</span><button type="button" data-v="n-10">−10</button><button type="button" data-v="n-1">−</button><span class="valor vn"></span><button type="button" data-v="n+1">+</button><button type="button" data-v="n+10">+10</button></div><div class="fila"><button type="button" class="echa">volver a echar los números</button></div>';
      const pintar = () => { div.querySelector('.vm').textContent = st.m; div.querySelector('.vn').textContent = st.n; };
      const echar = () => { st.parar('caenT'); st.caenT = 0; st.anima({ caenT: st.m * st.n, duration: 2.4, ease: 'power1.in' }); };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + +bt.dataset.v.slice(1), 2, k === 'm' ? 12 : 72); pintar(); echar();
        const { m, n } = st, g = mcd(m, n);
        if (g > 1) P.decir(`$(${m}, ${n}) = ${g}$: el hilo se cierra en $[${m}, ${n}] = ${(m * n) / g}$ y las casillas se repiten. Aquí $\\varphi(${m * n}) = ${phi(m * n)}$, pero $\\varphi(${m})\\,\\varphi(${n}) = ${phi(m) * phi(n)}$.`);
        else if (m * n === 360) P.decir(`<b class="o">¡Eso es!</b> $360 = ${m} \\cdot ${n}$ sin factores comunes: $\\varphi(360) = \\varphi(${m})\\,\\varphi(${n}) = ${phi(m)} \\cdot ${phi(n)} = 96$. También sirven $5 \\cdot 72$, $8 \\cdot 45$ y $9 \\cdot 40$: sale siempre 96.`);
        else P.decir(`$\\varphi(${m * n}) = \\varphi(${m})\\,\\varphi(${n}) = ${phi(m)} \\cdot ${phi(n)} = ${phi(m * n)}$.`);
      }));
      div.querySelector('.echa').addEventListener('click', echar);
      pintar();
    },
  },
};

function pintarTocar(ctx, st) {
  const { m, n } = st, listo = st.caenT >= m * n, g = mcd(m, n), a = listo ? 1 : 0;
  const { c, x0, y0, X, Y } = rejilla(ctx, m, n, { caen: st.caenT, filas: a, cols: a, cruces: a, alfa: 1 });
  if (c >= 27) {
    for (let i = 0; i < m; i++) rotulo(ctx, i, x0 - 16, Y(i) + 5, mcd(i, m) === 1 ? COL.violeta : COL.gris, 14, 'right', 600, 1);
    for (let j = 0; j < n; j++) rotulo(ctx, j, X(j), y0 - 12, mcd(j, n) === 1 ? COL.cian : COL.gris, 14, 'center', 600, 1);
  }
  rotuloColores(ctx, g > 1
    ? [[`(${m}, ${n}) = ${g}`, COL.rojo], [': casillas repetidas y casillas vacías', COL.texto]]
    : [[`φ(${m * n}) = `, COL.texto], [`${phi(m)} fila${phi(m) === 1 ? '' : 's'}`, COL.violeta], [' × ', COL.gris], [`${phi(n)} columna${phi(n) === 1 ? '' : 's'}`, COL.cian], [' = ', COL.gris], [listo ? `${phi(m * n)}` : '…', COL.oro]], 500, 52, 21, 600, 1, 'center');
}
