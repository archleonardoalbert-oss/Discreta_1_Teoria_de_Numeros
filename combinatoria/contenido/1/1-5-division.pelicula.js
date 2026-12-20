// Película 1-5 · Algoritmo de la división: medir a con una regla rígida de largo b. Se colocan reglas mientras quepan;
// la siguiente choca y rebota, así que lo que sobra es más corto que una regla: 0 ≤ r < b. Con a negativo también.
import { COL, rgba, mezcla, clamp, lerp, suave, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const SC = 15.5, XC = 500, YR = 250, ALTO = 26, AMIN = -28, AMAX = 28;
const X = (v) => XC + v * SC;
const fdiv = (a, b) => Math.floor(a / b);
const num = (k) => String(k).replace('-', '−');

/** Una regla de largo b entre las posiciones v y v + b. */
function regla(ctx, v, b, alfa, col = COL.cian, dy = 0) {
  if (alfa <= 0.01) return;
  const x = X(v), w = b * SC, y = YR - ALTO + dy;
  ctx.fillStyle = rgba(col, 0.1 * alfa); ctx.fillRect(x + 1, y, w - 2, ALTO);
  ctx.strokeStyle = rgba(col, 0.85 * alfa); ctx.lineWidth = 1.4; ctx.strokeRect(x + 1, y, w - 2, ALTO);
  for (let i = 1; i < b; i++) { ctx.beginPath(); ctx.moveTo(x + i * SC, y); ctx.lineTo(x + i * SC, y + 7); ctx.stroke(); }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Reglas de largo 5 colocadas una tras otra para medir 23: la quinta no cabe y rebota; lo que sobra, el resto, siempre es menor que la regla.',
  estado: () => ({ a: 23, b: 5, aparecer: 0, reglas: 0, intento: 0, choque: 0, resto: 0, sierra: 0, trazo: AMIN, poster: 0 }),
  leyendas: {
    'Medir': 'Medimos $a = 23$ con una regla de largo $b = 5$, desde el 0. Ponemos reglas mientras quepan: una, dos, tres, <span class="c">cuatro</span>.',
    'No cabe': 'La quinta regla no cabe: se pasaría de 23. <span class="rj">Choca y rebota.</span> Lo que sobra es el resto, $r = 3$, y es más corto que una regla: si no, cabría otra.',
    'Negativos': 'Con $a = -23$ las reglas van hacia la izquierda hasta <b>pasarse</b> del $a$. El resto se mide hacia la derecha y vuelve a ser positivo: $-23 = 5 \\cdot (-5) + 2$.',
    'La sierra': 'Recorremos todos los $a$. El resto dibuja una <span class="o">sierra</span>: sube de uno en uno y cae a 0 en cada múltiplo de 5. Nunca llega a 5.',
    'Póster': '$a = b q + r$ con $0 \\le r < b$, y $q$ y $r$ son únicos: el último múltiplo de $b$ que no pasa de $a$ es uno solo.',
  },
  leyendaTocar: 'Arrastra la cuenta $a$ por la recta, también hacia los negativos. Cambia el largo $b$ de la regla.',
  linea(tl, st) {
    tl.addLabel('Medir')
      .to(st, { aparecer: 1, duration: 1.2, ease: 'power2.out' })
      .to(st, { reglas: 4, duration: 3.2, ease: 'power1.inOut' })
      .to({}, { duration: 0.6 })
      .addLabel('No cabe')
      .to(st, { intento: 1, duration: 0.9, ease: 'power2.in' })
      .to(st, { choque: 1, duration: 0.15 })
      .to(st, { intento: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
      .to(st, { choque: 0, duration: 0.6 }, '<0.2')
      .to(st, { resto: 1, duration: 0.8, ease: 'power2.out' })
      .to({}, { duration: 1.6 })
      .addLabel('Negativos')
      .to(st, { resto: 0, reglas: 0, duration: 0.6 })
      .to(st, { a: -23, duration: 1.6, ease: 'power3.inOut' })
      .to(st, { reglas: 5, duration: 3, ease: 'power1.inOut' })
      .to(st, { resto: 1, duration: 0.8, ease: 'power2.out' })
      .to({}, { duration: 1.6 })
      .addLabel('La sierra')
      .to(st, { sierra: 1, duration: 0.8 })
      .to(st, { a: AMIN, duration: 0.8, ease: 'power2.inOut' }, '<')
      .to(st, { a: AMAX, trazo: AMAX, duration: 8, ease: 'none' })
      .to({}, { duration: 0.6 })
      .addLabel('Póster')
      .to(st, { a: 23, poster: 1, duration: 1.6, ease: 'power3.inOut' })
      .to({}, { duration: 2 });
  },
  pintar(ctx, st, t) {
    const b = st.b, aE = Math.round(st.a), q = fdiv(aE, b), r = aE - b * q;
    const dinamico = st.sierra > 0 || st.modo === 'tocar';
    const n = dinamico ? Math.abs(q) : Math.min(Math.abs(q), Math.floor(st.reglas + 1e-6));
    const parcial = dinamico ? 0 : clamp(st.reglas - Math.floor(st.reglas + 1e-6));
    // la recta
    ctx.strokeStyle = rgba(COL.gris, 0.45 * st.aparecer); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(AMIN) - 10, YR); ctx.lineTo(X(AMAX) + 10, YR); ctx.stroke();
    for (let v = AMIN; v <= AMAX; v++) {
      const multiplo = v % b === 0;
      ctx.strokeStyle = rgba(COL.gris, (multiplo ? 0.7 : 0.35) * st.aparecer); ctx.beginPath(); ctx.moveTo(X(v), YR - (multiplo ? 6 : 3)); ctx.lineTo(X(v), YR + (multiplo ? 6 : 3)); ctx.stroke();
      if (multiplo) rotulo(ctx, num(v), X(v), YR + 22, COL.gris, 11, 'center', 400, st.aparecer);
    }
    // las reglas colocadas (hacia la derecha si q ≥ 0; hacia la izquierda si q < 0, hasta pasarse)
    const dir = q < 0 ? -1 : 1;
    for (let k = 0; k < n; k++) regla(ctx, dir > 0 ? k * b : -(k + 1) * b, b, 1);
    if (parcial > 0 && n < Math.abs(q)) regla(ctx, dir > 0 ? n * b : -(n + 1) * b, b, suave(parcial));
    // la regla que no cabe: entra, choca y rebota
    if (st.intento > 0 && q >= 0) {
      // baja desde arriba hacia su hueco, se pasa de a, se pone roja, tiembla y vuelve a subir
      const v = q * b + (st.choque > 0 ? Math.sin(t * 60) * 0.25 * st.choque : 0), dy = -70 * (1 - suave(st.intento));
      regla(ctx, v, b, Math.min(1, st.intento * 2), mezcla(COL.cian, COL.rojo, clamp(st.choque * 2 + (st.intento > 0.95 ? 1 : 0))), dy);
      if (st.intento > 0.9) rotulo(ctx, 'se pasa', X(q * b + b / 2), YR - ALTO - 12, COL.rojo, 13, 'center', 600, clamp((st.intento - 0.9) * 10));
    }
    // a
    cuenta(ctx, X(st.a), YR + 56, 17, COL.violeta, st.aparecer, num(aE));
    rotulo(ctx, 'a', X(st.a), YR + 92, COL.violeta, 13, 'center', 600, st.aparecer);
    ctx.strokeStyle = rgba(COL.violeta, 0.6 * st.aparecer); ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(X(st.a), YR); ctx.lineTo(X(st.a), YR + 38); ctx.stroke(); ctx.setLineDash([]);
    // el resto
    const aR = dinamico ? 1 : st.resto;
    if (aR > 0 && r > 0) {
      const x0 = X(q * b), x1 = X(aE);
      ctx.fillStyle = rgba(COL.oro, 0.25 * aR); ctx.fillRect(x0, YR - ALTO, x1 - x0, ALTO);
      ctx.strokeStyle = rgba(COL.oro, aR); ctx.lineWidth = 2; ctx.strokeRect(x0, YR - ALTO, x1 - x0, ALTO);
      rotulo(ctx, `r = ${r}`, (x0 + x1) / 2, YR - ALTO - 12, COL.oro, 14, 'center', 600, aR);
    }
    // la cuenta escrita
    const aT = dinamico ? 1 : st.resto;
    rotuloColores(ctx, [[num(aE), COL.violeta], [' = ', COL.gris], [`${b}`, COL.cian], [' · ', COL.gris], [q < 0 ? `(${num(q)})` : `${q}`, COL.cian], [' + ', COL.gris], [`${r}`, COL.oro]], 500, 110, 26, 600, aT * st.aparecer, 'center');
    rotulo(ctx, `0 ≤ ${r} < ${b}`, 500, 144, COL.gris, 15, 'center', 600, aT * st.aparecer);
    // la sierra: el resto de cada a, dibujado mientras a avanza
    if (st.sierra > 0) {
      const y0 = 560, h = (v) => y0 - (v / b) * 110;
      ctx.strokeStyle = rgba(COL.gris, 0.35 * st.sierra); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(AMIN), y0); ctx.lineTo(X(AMAX), y0); ctx.stroke();
      ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(X(AMIN), h(b)); ctx.lineTo(X(AMAX), h(b)); ctx.stroke(); ctx.setLineDash([]);
      rotulo(ctx, `b = ${b}`, X(AMIN) - 8, h(b) + 4, COL.cian, 11, 'right', 600, st.sierra);
      rotulo(ctx, 'r', X(AMIN) - 8, y0 + 4, COL.oro, 11, 'right', 600, st.sierra);
      const hasta = st.modo === 'tocar' ? AMAX : Math.min(AMAX, Math.floor(st.trazo + 1e-6));
      ctx.strokeStyle = rgba(COL.oro, 0.8 * st.sierra); ctx.lineWidth = 1.6;
      for (let v = AMIN; v < hasta; v++) { const r1 = ((v % b) + b) % b, r2 = (((v + 1) % b) + b) % b; if (r2 > r1) { ctx.beginPath(); ctx.moveTo(X(v), h(r1)); ctx.lineTo(X(v + 1), h(r2)); ctx.stroke(); } }
      for (let v = AMIN; v <= hasta; v++) { const rv = ((v % b) + b) % b; ctx.fillStyle = rgba(v === aE ? COL.oro : COL.oro, (v === aE ? 1 : 0.55) * st.sierra); ctx.beginPath(); ctx.arc(X(v), h(rv), v === aE ? 5 : 2.6, 0, Math.PI * 2); ctx.fill(); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { sierra: 1, poster: 0 }); P.decir('<b>Reto:</b> con $b = 7$, encuentra un $a$ negativo con $q = -4$ y resto 5.'); },
    salir(st) { st.b = 5; },
    abajo(x, y, st) { st.agarra = Math.abs(x - X(st.a)) < 26 && y > YR + 20 && y < YR + 100; },
    mover(x, y, st, P, agarrando) {
      if (!agarrando || !st.agarra) return;
      const a = clamp(Math.round((x - XC) / SC), AMIN, AMAX); st.a = a;
      const q = fdiv(a, st.b), r = a - st.b * q;
      if (st.b === 7 && q === -4 && r === 5) P.decir(`<b class="o">¡Eso es!</b> $-23 = 7 \\cdot (-4) + 5$. Las cuatro reglas hacia la izquierda se pasan hasta $-28$, y desde ahí faltan 5.`);
    },
    arriba(st) { st.agarra = false; },
    panel(div, st) {
      div.innerHTML = '<span class="etq">largo de la regla b</span><button type="button" class="menos" aria-label="Acortar la regla">−</button><span class="valor">5</span><button type="button" class="mas" aria-label="Alargar la regla">+</button>';
      const v = div.querySelector('.valor'), poner = (b) => { st.b = clamp(b, 2, 9); v.textContent = st.b; };
      div.querySelector('.menos').addEventListener('click', () => poner(st.b - 1));
      div.querySelector('.mas').addEventListener('click', () => poner(st.b + 1));
    },
  },
};
