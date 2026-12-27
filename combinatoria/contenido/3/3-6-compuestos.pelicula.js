// Película 3-6 · Desiertos sin primos: una carretera de noche con una farola en cada primo. Se conduce a toda
// velocidad hasta 7! = 5040 y allí la carretera se apaga: 5042, …, 5047 tienen cada uno su culpable, 2, 3, …, 7.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const ROAD = 392, POSTE = 128;
const menorFactor = (n) => { if (n % 2 === 0) return 2; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return d; return n; };
const esPrimo = (n) => n >= 2 && menorFactor(n) === n;
const fact = (n) => { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; };
const num = (v) => String(v);

function farola(ctx, x, alfa) {
  const yb = ROAD - POSTE;
  const g = ctx.createLinearGradient(0, yb, 0, ROAD);
  g.addColorStop(0, rgba(COL.oro, 0.18 * alfa)); g.addColorStop(1, rgba(COL.oro, 0.02 * alfa));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 4, yb); ctx.lineTo(x - 52, ROAD); ctx.lineTo(x + 52, ROAD); ctx.lineTo(x + 4, yb); ctx.closePath(); ctx.fill();
  const r = ctx.createRadialGradient(x, ROAD + 10, 2, x, ROAD + 10, 64); r.addColorStop(0, rgba(COL.oro, 0.3 * alfa)); r.addColorStop(1, rgba(COL.oro, 0));
  ctx.fillStyle = r; ctx.fillRect(x - 64, ROAD - 10, 128, 44);
  ctx.strokeStyle = rgba(COL.gris, 0.8 * alfa); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, ROAD); ctx.lineTo(x, yb); ctx.stroke();
  brillo(ctx, x, yb, 26, COL.oro, 0.7 * alfa);
  ctx.fillStyle = rgba(COL.oro, alfa); ctx.beginPath(); ctx.arc(x, yb, 5, 0, Math.PI * 2); ctx.fill();
}

/** Dibuja el tramo de carretera centrado en C con S píxeles por número. */
function carretera(ctx, C, S, alfa, culpables, t) {
  const vmin = Math.max(1, Math.floor(C - 520 / S)), vmax = Math.ceil(C + 520 / S), X = (v) => 500 + (v - C) * S;
  ctx.fillStyle = rgba(COL.tinta, 0.6 * alfa); ctx.fillRect(0, ROAD, 1000, 36);
  ctx.strokeStyle = rgba(COL.gris, 0.35 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ROAD); ctx.lineTo(1000, ROAD); ctx.moveTo(0, ROAD + 36); ctx.lineTo(1000, ROAD + 36); ctx.stroke();
  // línea discontinua central, que corre con la cámara
  ctx.strokeStyle = rgba(COL.gris, 0.3 * alfa); ctx.setLineDash([14, 16]); ctx.lineDashOffset = (C * S) % 30; ctx.beginPath(); ctx.moveTo(0, ROAD + 18); ctx.lineTo(1000, ROAD + 18); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
  const digitos = String(vmax).length, cada = S >= digitos * 8 ? 1 : S * 2 >= digitos * 8 ? 2 : S * 5 >= digitos * 8 ? 5 : 10;
  for (let v = vmin; v <= vmax; v++) {
    const x = X(v); if (x < -60 || x > 1060) continue;
    if (esPrimo(v)) farola(ctx, x, alfa);
    ctx.fillStyle = rgba(esPrimo(v) ? COL.oro : COL.gris, (esPrimo(v) ? 0.9 : 0.4) * alfa); ctx.fillRect(x - 0.5, ROAD + 36, 1, 6);
    if (v % cada === 0 && x > 20 && x < 980) rotulo(ctx, num(v), x, ROAD + 58, esPrimo(v) ? COL.oro : COL.gris, 11, 'center', 600, alfa);
    const c = culpables(v);
    if (c && x > 20 && x < 980) rotulo(ctx, c.txt, x, ROAD + 84, c.col, c.tam ?? 13, 'center', 600, alfa * c.a);
  }
  void t;
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una carretera de noche con farolas en los primos: a 7! = 5040 se apaga y 5042, …, 5047 son divisibles por 2, …, 7; el primer desierto de 7 ya estaba entre 89 y 97.',
  estado: () => ({ n: 6, C: 18, S: 30, aparece: 0, viaje: 0, culpa: 0, atras: 0, desierto90: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'La carretera de los enteros, de noche. Hay una farola en cada primo, y cada vez están más espaciadas.',
    'El viaje': 'Pisamos el acelerador hasta $7! = 5040$.',
    'El giro': 'Después de 5040 la carretera se apaga: $7! + 2$ es divisible por 2, $7! + 3$ por 3, …, $7! + 7$ por 7. Seis compuestos seguidos, garantizados. (De hecho, la oscuridad dura de 5040 a 5050.)',
    'El truco llega tarde': 'Volvemos atrás: un desierto de 7 ya estaba en 90–96, entre los primos 89 y 97. El truco del factorial garantiza desiertos tan largos como se quiera, pero no encuentra el primero.',
    'Póster': '$(n + 1)! + k$ es divisible por $k$ para $2 \\le k \\le n + 1$: hay $n$ compuestos seguidos, para cualquier $n$.',
  },
  leyendaTocar: 'Arrastra la carretera para conducir. Elige la longitud del desierto y salta a $(n + 1)!$.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { aparece: 1, duration: 1.6, ease: 'power2.out' }).to(st, { C: 34, duration: 3.4, ease: 'power1.inOut' })
      .addLabel('El viaje').to(st, { viaje: 1, duration: 7, ease: 'power3.inOut' }).to({}, { duration: 0.6 })
      .addLabel('El giro').to(st, { culpa: 1, duration: 4, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('El truco llega tarde').to(st, { atras: 1, duration: 3.2, ease: 'power3.inOut' }).to(st, { desierto90: 1, duration: 2, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar';
    let C = st.C, S = st.S;
    if (!tocar) {
      // el viaje: exponencial de 34 a 5044.5; la vuelta, de 5044.5 a 93
      const v = suave(st.viaje), a = suave(st.atras);
      if (st.viaje > 0) C = Math.exp(lerp(Math.log(34), Math.log(5044.5), v));
      if (st.atras > 0) C = Math.exp(lerp(Math.log(5044.5), Math.log(93), a));
      S = 30 + (st.viaje > 0 && st.viaje < 1 ? -14 * Math.sin(Math.PI * st.viaje) : 0) + (st.atras > 0 && st.atras < 1 ? -14 * Math.sin(Math.PI * st.atras) : 0);
    }
    const alfa = tocar ? 1 : st.aparece, F = tocar ? fact(st.n + 1) : 5040, n = tocar ? st.n : 6;
    const culpables = (v) => {
      if (esPrimo(v)) return null;
      const k = v - F;
      if (k >= 2 && k <= n + 1) { const a = tocar ? 1 : clamp(st.culpa * (n + 1) - (k - 2)); return { txt: `÷${k}`, col: COL.rosa, a, tam: 14 }; }
      if (!tocar && v >= 90 && v <= 96) return { txt: `÷${menorFactor(v)}`, col: COL.rosa, a: clamp(st.desierto90 * 8 - (v - 90)), tam: 14 };
      return null;
    };
    carretera(ctx, C, S, alfa, culpables, t);
    const X = (v) => 500 + (v - C) * S;
    // el velocímetro
    rotulo(ctx, !tocar && st.viaje >= 1 && st.atras === 0 ? '7! = 5040' : Math.round(C).toLocaleString('es-ES'), 500, 70, COL.texto, 34, 'center', 600, alfa * (tocar ? 0.6 : 1));
    if (!tocar && st.viaje > 0 && st.viaje < 1) rotulo(ctx, 'rumbo a 7! = 5040', 500, 100, COL.gris, 14, 'center', 600, 1);
    // los desiertos marcados
    const llave = (a, b, txt, c, aa) => {
      if (aa <= 0.01) return; const x1 = X(a) - S / 2, x2 = X(b) + S / 2, y = ROAD - POSTE - 40;
      if (x2 < 0 || x1 > 1000) return;
      ctx.strokeStyle = rgba(c, 0.8 * aa); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x1, y + 10); ctx.lineTo(x1, y); ctx.lineTo(x2, y); ctx.lineTo(x2, y + 10); ctx.stroke();
      rotulo(ctx, txt, clamp((x1 + x2) / 2, 180, 820), y - 12, c, 15, 'center', 600, aa);
    };
    if (tocar) llave(F + 2, F + n + 1, `${n} seguidos: ${n + 1}! + 2, …, ${n + 1}! + ${n + 1}`, COL.rosa, 1);
    else {
      llave(5042, 5047, '6 seguidos: 7! + 2, …, 7! + 7', COL.rosa, clamp(st.culpa * 1.5 - 0.5) * (1 - clamp(st.atras * 4)));
      llave(90, 96, '7 seguidos, entre 89 y 97', COL.rosa, st.desierto90);
      if (st.poster > 0) rotuloColores(ctx, [['(n + 1)! + k', COL.texto], [' es divisible por ', COL.gris], ['k', COL.oro], ['   (2 ≤ k ≤ n + 1)', COL.gris]], 500, 560, 19, 600, st.poster, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { C: 34, S: 30 }); P.decir('<b>Reto:</b> conduce y encuentra el <b>primer</b> desierto de al menos 10 compuestos seguidos.'); },
    salir(st) { Object.assign(st, { n: 6, C: 18, S: 30 }); },
    abajo(x, y, st) { st.x0 = x; st.C0 = st.C; },
    mover(x, y, st, P, agarrando) { if (agarrando && st.x0 !== undefined) st.C = Math.max(10, st.C0 - (x - st.x0) / st.S); },
    arriba(st, P) {
      st.x0 = undefined;
      if (st.C > 108 && st.C < 132) P.decir('<b class="o">¡Eso es!</b> De 114 a 126 hay 13 compuestos seguidos, entre los primos 113 y 127: es el primer desierto de al menos 10. El factorial habría mandado hasta $11! + 2 = 39\\,916\\,802$.');
    },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><span class="etq">desierto n</span><button type="button" data-v="-1">−</button><span class="valor vn">6</span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="ir">ir a (n + 1)!</button><button type="button" class="ini">volver al 0</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 2, 10); div.querySelector('.vn').textContent = st.n; }));
      div.querySelector('.ir').addEventListener('click', () => window.gsap.to(st, { C: fact(st.n + 1) + (st.n + 3) / 2, duration: 1.6, ease: 'power3.inOut' }));
      div.querySelector('.ini').addEventListener('click', () => window.gsap.to(st, { C: 18, duration: 1.2, ease: 'power3.inOut' }));
    },
  },
};
