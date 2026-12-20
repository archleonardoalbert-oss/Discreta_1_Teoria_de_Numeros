// Película 1-2 · Inducción: una fila de fichas de dominó. La base tumba la primera; el paso garantiza que cada una
// alcanza a la siguiente. Cada ficha que cae encaja una escuadra impar en un cuadrado: 1 + 3 + … + (2n − 1) = n².
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const N = 17, X0 = 80, PASO = 52, YB = 470, ALTO = 82, ANCHO = 13;
const HUECO = 46; // lo que se separa una ficha al abrir un hueco: ya no la alcanza la anterior
const FONDO = [6, 8, 18];
const CELDA = 19, CX = 724, CY = 52; // el cuadrado de escuadras, arriba a la derecha (10 × 10 caben)

/** Ángulo con el que una ficha caída queda apoyada en la siguiente. */
const apoyo = (sep) => Math.asin(clamp((sep - ANCHO) / ALTO, 0, 1));

/** Las fichas que caen: todas hasta el primer hueco, si hay base. */
function cuantasCaen(st) { if (!st.base) return 0; const h = st.huecos.filter((k) => k >= 1).sort((a, b) => a - b)[0]; return h ? h : Infinity; }

function xFicha(st, k) { return X0 + (k - 1) * PASO + st.huecos.filter((h) => h < k).length * HUECO; }

/** Una ficha: rectángulo que gira sobre su esquina inferior derecha. */
function ficha(ctx, x, ang, c, a, texto, luz) {
  if (a <= 0.01 || x > 1010) return;
  ctx.save(); ctx.translate(x + ANCHO, YB); ctx.rotate(ang);
  if (luz > 0) { ctx.shadowColor = rgba(COL.oro, 0.8 * luz); ctx.shadowBlur = 18 * luz; }
  ctx.fillStyle = rgba([14, 14, 30], a); ctx.fillRect(-ANCHO, -ALTO, ANCHO, ALTO);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 1.6; ctx.strokeRect(-ANCHO, -ALTO, ANCHO, ALTO);
  ctx.fillStyle = rgba(c, a * 0.9); ctx.beginPath(); ctx.arc(-ANCHO / 2, -ALTO + 14, 2.4, 0, Math.PI * 2); ctx.arc(-ANCHO / 2, -ALTO + 26, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  rotulo(ctx, texto, x + ANCHO / 2, YB + 24, c, 12, 'center', 600, a);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una fila de fichas de dominó que caen una tras otra mientras se construye un cuadrado con escuadras impares.',
  estado: () => ({ aparecer: 0, caida: 0, zoom: 0, arco: 0, cuadro: 0, poster: 0, base: true, huecos: [], empuje: 0 }),
  leyendas: {
    'La fila': 'Una fila infinita de fichas. La ficha $n$ es la afirmación $P(n)$; que caiga significa que $P(n)$ es <span class="o">cierta</span>.',
    'La base': '<b>Base:</b> la primera ficha cae. $P(1)$ es cierta.',
    'El paso': '<b>Paso:</b> si una ficha cualquiera $n$ cae, alcanza a la $n + 1$. Es una plantilla, $P(n) \\Rightarrow P(n + 1)$, que vale para cada pareja.',
    'Todas caen': 'Base y paso juntos: la primera tumba a la segunda, la segunda a la tercera… Y cada caída encaja una <span class="o">escuadra impar</span>: $1 + 3 + \\cdots + (2n - 1) = n^2$.',
    'Póster': 'Si $P(1)$ es cierta y $P(n) \\Rightarrow P(n + 1)$ para todo $n$, entonces $P(n)$ es cierta para todo $n \\ge 1$.',
  },
  leyendaTocar: 'Quita la base o abre huecos entre fichas haciendo clic entre ellas, y empuja. Mira dónde se detiene la caída.',
  linea(tl, st) {
    tl.addLabel('La fila')
      .to(st, { aparecer: 1, duration: 2.4, ease: 'power2.out' })
      .to({}, { duration: 1.2 })
      .addLabel('La base')
      .to(st, { empuje: 1, duration: 0.5, ease: 'power2.out' })
      .to(st, { caida: 1, duration: 0.9, ease: 'power2.in' })
      .to(st, { empuje: 0, duration: 0.4 }, '<')
      .to({}, { duration: 1.4 })
      .addLabel('El paso')
      .to(st, { zoom: 1, duration: 1.4, ease: 'power3.inOut' })
      .to(st, { arco: 1, duration: 1.8, ease: 'power2.inOut' })
      .to({}, { duration: 1.4 })
      .to(st, { zoom: 0, arco: 0, duration: 1.2, ease: 'power3.inOut' })
      .addLabel('Todas caen')
      .to(st, { caida: N + 1, duration: 7, ease: 'power1.in' })
      .to(st, { cuadro: 1, duration: 0.01 }, '<')
      .to({}, { duration: 1.2 })
      .addLabel('Póster')
      .to(st, { poster: 1, duration: 1.4, ease: 'power2.out' })
      .to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t, dt, P) {
    const caen = cuantasCaen(st);
    // zoom al par n, n + 1 durante «El paso»
    const z = cubica(st.zoom), kz = 6, fx = xFicha(st, kz) + PASO / 2, fy = YB - 40, sz = lerp(1, 2.6, z);
    const enPantalla = (x) => (x - lerp(500, fx, z)) * sz + 500;
    ctx.save();
    if (z > 0) { ctx.translate(500, 330); ctx.scale(sz, sz); ctx.translate(-lerp(500, fx, z), -lerp(330, fy, z)); }
    // el suelo
    ctx.strokeStyle = rgba(COL.gris, 0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, YB); ctx.lineTo(1000, YB); ctx.stroke();
    for (let k = 1; k <= N + 3; k++) {
      const x = xFicha(st, k); if (x > 1000) break;
      const sx = enPantalla(x + ANCHO / 2); if (sx < 20 || sx > 960) continue; // fuera de cuadro (o tras la niebla)
      const a = clamp((st.aparecer * 1.4 - (k - 1) / (N + 3)) * 4) * (1 - z * (Math.abs(k - kz - 0.5) > 1 ? 0.75 : 0));
      const sep = xFicha(st, k + 1) - x, maxAng = apoyo(sep) || Math.PI / 2;
      let u = k <= caen ? cubica(clamp(st.caida - (k - 1))) : 0;
      if (k === kz && st.arco > 0) u = Math.max(u, cubica(st.arco)); // en «El paso», la ficha n cae sobre la n + 1
      const cae = u > 0, c = cae ? mezcla(COL.violeta, COL.oro, u) : COL.violeta;
      const texto = z > 0.5 && (k === kz || k === kz + 1) ? (k === kz ? 'n' : 'n + 1') : `P(${k})`;
      ficha(ctx, x, u * (sep > ALTO + ANCHO ? 1.38 : maxAng), c, a, texto, cae ? u * (k <= 1 ? 1 : 0.5) : 0);
    }
    // la mano que empuja la primera
    if (st.empuje > 0) { const x = X0 - 34 + 18 * st.empuje; ctx.strokeStyle = rgba(COL.cian, st.empuje); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 30, YB - 60); ctx.lineTo(x, YB - 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 8, YB - 67); ctx.lineTo(x, YB - 60); ctx.lineTo(x - 8, YB - 53); ctx.stroke(); }
    // el arco: hasta dónde llega la ficha n al caer
    if (st.arco > 0) {
      const x = xFicha(st, kz) + ANCHO, r = ALTO, a0 = -Math.PI / 2, a1 = a0 + Math.PI / 2 * st.arco;
      ctx.strokeStyle = rgba(COL.oro, 0.9 * st.arco); ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(x, YB, r, a0, a1); ctx.stroke(); ctx.setLineDash([]);
      const xs = xFicha(st, kz + 1);
      ctx.strokeStyle = rgba(COL.cian, st.arco); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, YB + 34); ctx.lineTo(xs, YB + 34); ctx.stroke();
      rotulo(ctx, 'distancia < altura', (x + xs) / 2, YB + 50, COL.cian, 10, 'center', 600, st.arco);
      rotulo(ctx, 'la alcanza', x + r * 0.2, YB - r - 12, COL.oro, 10, 'center', 600, st.arco);
    }
    ctx.restore();
    // niebla a la derecha: la fila sigue
    const g = ctx.createLinearGradient(830, 0, 1000, 0); g.addColorStop(0, rgba(FONDO, 0)); g.addColorStop(1, rgba(FONDO, 0.95));
    ctx.fillStyle = g; ctx.fillRect(830, YB - 140, 170, 200);
    // el cuadrado de escuadras
    if (st.cuadro > 0) {
      const n = Math.max(0, Math.min(10, Math.floor(Math.min(st.caida, caen) + 1e-6)));
      for (let k = 1; k <= Math.min(10, Math.ceil(Math.min(st.caida, caen))); k++) {
        const u = suave(clamp(Math.min(st.caida, caen) - (k - 1)) * 1.4), c = COL.oro, relleno = k % 2 ? 0.5 : 0.12;
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
          if (i < k - 1 && j < k - 1) continue; // solo la escuadra
          const x = CX + i * CELDA, y = CY + (9 - j) * CELDA + (1 - u) * -40;
          ctx.fillStyle = rgba(c, relleno * u); ctx.fillRect(x + 1, y + 1, CELDA - 2, CELDA - 2);
          ctx.strokeStyle = rgba(c, 0.8 * u); ctx.lineWidth = 1; ctx.strokeRect(x + 1, y + 1, CELDA - 2, CELDA - 2);
        }
      }
      if (n > 0) {
        const suma = Array.from({ length: n }, (_, i) => 2 * i + 1);
        const txt = n <= 4 ? suma.join(' + ') : `1 + 3 + … + ${2 * n - 1}`;
        rotuloColores(ctx, [[txt, COL.texto], [` = ${n * n} = ${n}²`, COL.oro]], CX + 5 * CELDA, CY + 10 * CELDA + 30, 15, 600, 1, 'center');
      }
    }
    if (st.poster > 0) {
      rotulo(ctx, 'base: P(1)', 60, 120, COL.cian, 16, 'left', 600, st.poster);
      rotulo(ctx, 'paso: P(n) ⇒ P(n + 1)', 60, 150, COL.cian, 16, 'left', 600, st.poster);
      rotulo(ctx, '⟹ P(n) para todo n ≥ 1', 60, 190, COL.oro, 19, 'left', 600, st.poster);
    }
    if (st.modo === 'tocar') rotulo(ctx, st.base ? (st.huecos.length ? `huecos tras: ${st.huecos.join(', ')}` : 'sin huecos') : 'sin base', 60, 120, COL.cian, 15, 'left', 600);
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { poster: 0, cuadro: 1 }); P.decir('<b>Reto:</b> consigue que <b>no</b> caigan todas, y di qué hipótesis has roto: ¿la base o el paso?'); },
    salir(st) { st.base = true; st.huecos = []; },
    abajo(x, y, st, P) {
      if (y < YB - 120 || y > YB + 40) return;
      for (let k = 1; k <= N; k++) {
        const x1 = xFicha(st, k) + ANCHO, x2 = xFicha(st, k + 1);
        if (x > x1 && x < x2) { st.huecos = st.huecos.includes(k) ? st.huecos.filter((h) => h !== k) : [...st.huecos, k]; st.caida = 0; return; }
      }
    },
    panel(div, st, P) {
      div.innerHTML = '<button type="button" class="base">Quitar la base</button><button type="button" class="empujar">Empujar</button><button type="button" class="limpiar">Sin huecos</button>';
      const gsap = window.gsap, bBase = div.querySelector('.base');
      bBase.addEventListener('click', () => { st.base = !st.base; bBase.textContent = st.base ? 'Quitar la base' : 'Poner la base'; st.caida = 0; });
      div.querySelector('.limpiar').addEventListener('click', () => { st.huecos = []; st.caida = 0; });
      div.querySelector('.empujar').addEventListener('click', () => {
        st.caida = 0; const caen = cuantasCaen(st);
        gsap.to(st, { caida: Math.min(N + 1, caen), duration: Math.min(5, 0.6 + 0.35 * Math.min(N, caen)), ease: 'power1.in', onComplete: () => {
          if (!st.base) P.decir('Sin base <b>no cae ninguna</b>: el paso solo sirve si alguna ficha empieza a caer. Has roto la <b>base</b>.');
          else if (caen < Infinity) P.decir(`La caída se detiene en <b>P(${caen})</b>: entre ${caen} y ${caen + 1} la distancia es mayor que la altura, así que $P(${caen}) \\Rightarrow P(${caen + 1})$ falla. Has roto el <b>paso</b>.`);
          else P.decir('Caen todas: con base y paso, no hay forma de que una se quede en pie.');
        } });
      });
    },
  },
};
