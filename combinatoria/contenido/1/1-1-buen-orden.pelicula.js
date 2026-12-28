// Película 1-1 · Buen orden: en los positivos hay una pared en el 1. Un barrido que sale de ella choca con el primer
// elemento de cualquier conjunto, aunque sea infinito. En los enteros la pared no existe y el barrido no acaba nunca.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, cuenta, rotulo } from '../../motor/pinceles.js';

const S = 40, Y = 350, X1 = 110;
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export const CONJUNTOS = [
  { nombre: 'primos mayores que 12', esta: (k) => k > 12 && esPrimo(k) },
  { nombre: 'cuadrados', esta: (k) => k > 0 && Number.isInteger(Math.sqrt(k)) },
  { nombre: 'múltiplos de 7', esta: (k) => k > 0 && k % 7 === 0 },
  { nombre: 'mayores que 40', esta: (k) => k > 40 },
];
const FONDO = [6, 8, 18];
const num = (k) => String(k).replace('-', '−');

/** Niebla en un borde: el rastro se pierde, no termina. */
function niebla(ctx, x0, x1, a = 1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, rgba(FONDO, 0)); g.addColorStop(1, rgba(FONDO, 0.97 * a));
  ctx.fillStyle = g; ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), 620);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Un barrido de luz sale de la pared del 1 y choca con el primer elemento de un conjunto infinito de positivos; en los enteros no hay pared.',
  estado: () => ({ conj: 0, quitados: [], extra: [], recta: 0, elems: 0, pared: 0, barrido: 0.4, choque: 0, cam: 0, neg: 0, cand: -1, poster: 0, buscando: false }),
  leyendas: {
    'Un montón infinito': '$A$ = los <span class="v">primos mayores que 12</span>. Son infinitos y siguen más allá de lo que se ve. ¿Tiene $A$ un elemento más pequeño que todos?',
    'La pared': 'En los enteros positivos hay una <span class="c">pared</span>: nada queda a la izquierda del 1. Es el sitio desde donde salir.',
    'El barrido': 'Un barrido sale de la pared: 1, 2, 3… Como $A$ no está vacío, choca con un elemento tras un número finito de pasos. El primero que toca es el <span class="o">mínimo</span>.',
    'Sin pared': 'En los enteros $\\mathbb{Z}$ no hay pared. El conjunto $\\{\\ldots, -3, -2, -1\\}$ no tiene mínimo: cada candidato tiene otro más pequeño a su izquierda.',
    'Póster': 'Todo conjunto no vacío de enteros positivos tiene un mínimo: $m \\le x$ para todo $x \\in A$. Sin la pared, el principio falla.',
  },
  leyendaTocar: 'Haz clic en los números para meterlos o sacarlos del conjunto, o elige uno ya hecho. «Barrer» busca el mínimo desde la pared.',
  linea(tl, st) {
    tl.addLabel('Un montón infinito')
      .to(st, { recta: 1, duration: 1.2, ease: 'power2.out' })
      .to(st, { elems: 1, duration: 1.8, ease: 'power1.out' }, '-=0.4')
      .to(st, { cam: 320, duration: 2.2, ease: 'power2.inOut' })
      .to(st, { cam: 0, duration: 1.6, ease: 'power2.inOut' })
      .addLabel('La pared')
      .to(st, { pared: 1, duration: 1.2, ease: 'back.out(1.6)' })
      .to({}, { duration: 1.6 })
      .addLabel('El barrido')
      .to(st, { barrido: 13, duration: 4.2, ease: 'power1.inOut' })
      .to(st, { choque: 1, duration: 0.6, ease: 'back.out(2.5)' })
      .to({}, { duration: 1.8 })
      .addLabel('Sin pared')
      .to(st, { pared: 0, duration: 0.8 })
      .to(st, { neg: 1, duration: 1.2, ease: 'power2.inOut' }, '<')
      .to(st, { cand: -34, duration: 5.4, ease: 'power3.in' })
      .to({}, { duration: 0.8 })
      .addLabel('Póster')
      .to(st, { poster: 1, duration: 1.6, ease: 'power3.inOut' })
      .to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t, dt, P) {
    const conj = CONJUNTOS[st.conj], esta = (k) => (conj.esta(k) && !st.quitados.includes(k)) || st.extra.includes(k);
    // la cámara: en «Sin pared» sigue al candidato hacia la izquierda
    const camNeg = st.neg > 0 ? Math.min(0, (st.cand + 6) * S) * clamp(st.neg * 2) : 0;
    const cam = lerp(st.cam + camNeg, 0, st.poster), yA = lerp(Y, 240, st.poster);
    const X = (k) => X1 + (k - 1) * S - cam;
    const kMin = Math.floor((cam - X1) / S) - 1, kMax = Math.ceil((1000 + cam - X1) / S) + 1;
    // la recta
    ctx.strokeStyle = rgba(COL.gris, 0.45 * st.recta); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(st.neg > 0.01 ? 0 : X(1) - 20, yA); ctx.lineTo(1000, yA); ctx.stroke();
    // elementos y marcas
    let minimo = null;
    for (let k = Math.max(kMin, st.neg > 0.01 ? -60 : 1); k <= kMax; k++) {
      const x = X(k); if (x < 14 || x > 986) continue;
      const enNeg = k <= 0, aNeg = enNeg ? st.neg * (1 - st.poster) : 1;
      if (aNeg <= 0.01) continue;
      const aRecta = st.recta * clamp(1 - (x - 640) / 360) * aNeg;
      ctx.strokeStyle = rgba(COL.gris, 0.5 * aRecta); ctx.beginPath(); ctx.moveTo(x, yA - 5); ctx.lineTo(x, yA + 5); ctx.stroke();
      rotulo(ctx, num(k), x, yA + 24, COL.gris, 11, 'center', 400, aRecta * 0.9);
      const enA = enNeg ? true : esta(k);
      if (enA && !enNeg && minimo === null) minimo = k;
      if (!enA) continue;
      const orden = enNeg ? 0 : (k - 1) / 120, aE = enNeg ? st.neg * (1 - st.poster) : clamp((st.elems * 1.4 - orden) * 4);
      const esMin = !enNeg && k === minimo, luz = esMin ? st.choque : 0;
      const golpe = esMin && st.choque > 0 && st.choque < 1 ? 1 + 0.25 * Math.sin(st.choque * Math.PI) : 1;
      const aPos = enNeg ? 1 : 1 - st.neg * (1 - st.poster);
      cuenta(ctx, x, yA - 38, 15 * golpe, esMin ? mezcla(COL.violeta, COL.oro, st.choque) : COL.violeta, aE * aPos * clamp(1 - (x - 700) / 290), num(k), luz);
    }
    // la pared
    const pared = Math.max(st.pared, st.poster);
    if (pared > 0.01) {
      const x = X(1) - 18, h = 120 * suave(pared);
      const g = ctx.createLinearGradient(x - 14, 0, x + 2, 0); g.addColorStop(0, rgba(COL.cian, 0)); g.addColorStop(1, rgba(COL.cian, 0.35 * pared));
      ctx.fillStyle = g; ctx.fillRect(x - 14, yA - h / 2 - 20, 16, h);
      ctx.strokeStyle = rgba(COL.cian, 0.9 * pared); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, yA - h / 2 - 20); ctx.lineTo(x, yA + h / 2 - 20); ctx.stroke();
      rotulo(ctx, 'pared', x, yA + h / 2 + 4, COL.cian, 12, 'center', 600, pared);
    }
    // el barrido
    if (st.barrido > 0.5 && st.neg < 0.5) {
      const b = Math.min(st.barrido, minimo ?? st.barrido), x = X(b);
      for (let k = 1; k < Math.floor(b + 1e-6) && k < (minimo ?? Infinity); k++) rotulo(ctx, '·', X(k), yA - 34, COL.gris, 18, 'center', 600, 0.6 * (1 - st.neg * 2));
      const g = ctx.createLinearGradient(x - 70, 0, x, 0); g.addColorStop(0, rgba(COL.cian, 0)); g.addColorStop(1, rgba(COL.cian, 0.25));
      ctx.fillStyle = g; ctx.fillRect(x - 70, yA - 70, 70, 76);
      ctx.strokeStyle = rgba(COL.cian, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, yA - 70); ctx.lineTo(x, yA + 6); ctx.stroke();
      rotulo(ctx, `pasos: ${Math.max(1, Math.floor(b + 1e-6))}`, x, yA + 48, COL.cian, 12, 'center', 600, 1 - st.poster);
    }
    if (minimo !== null && st.choque > 0) rotulo(ctx, `mínimo: ${minimo}`, X(minimo), yA - 72, COL.oro, 15, 'center', 600, st.choque * (st.barrido >= minimo - 0.01 ? 1 : 0) * clamp(1 - st.neg * 3 + st.poster));
    // el candidato que nunca termina
    if (st.neg > 0 && st.poster < 0.99 && st.cand < -1.01) {
      const x = X(st.cand); brillo(ctx, x, yA - 38, 36, COL.cian, 0.3); ctx.strokeStyle = rgba(COL.cian, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, yA - 38, 20, 0, Math.PI * 2); ctx.stroke();
      rotulo(ctx, `¿${num(Math.round(st.cand))}?  hay uno menor: ${num(Math.round(st.cand) - 1)}`, clamp(x, 170, 830), yA - 72, COL.cian, 13, 'center', 600, 1 - st.poster);
    }
    // nieblas: la derecha siempre; la izquierda solo sin pared
    niebla(ctx, 820, 1000, st.recta);
    if (st.neg > 0 && st.poster < 1) niebla(ctx, 180, 0, st.neg * (1 - st.poster));
    // póster: la segunda recta, la de los enteros, sin pared
    if (st.poster > 0) {
      const y2 = 470, a = st.poster;
      ctx.strokeStyle = rgba(COL.gris, 0.45 * a); ctx.beginPath(); ctx.moveTo(0, y2); ctx.lineTo(1000, y2); ctx.stroke();
      for (let k = -11; k <= 11; k++) { const x = 500 + k * S; ctx.strokeStyle = rgba(COL.gris, 0.5 * a); ctx.beginPath(); ctx.moveTo(x, y2 - 5); ctx.lineTo(x, y2 + 5); ctx.stroke(); rotulo(ctx, num(k), x, y2 + 24, COL.gris, 11, 'center', 400, a * 0.9); if (k < 0) cuenta(ctx, x, y2 - 38, 15, COL.violeta, a * clamp((k + 11) / 6), num(k)); }
      niebla(ctx, 220, 0, a);
      rotulo(ctx, 'ℤ⁺: hay pared → siempre hay mínimo', 976, 150, COL.oro, 15, 'right', 600, a);
      rotulo(ctx, 'ℤ: sin pared → {…, −3, −2, −1} no tiene mínimo', 976, 390, COL.cian, 15, 'right', 600, a);
    }
    if (st.modo === 'tocar') rotulo(ctx, `A = ${conj.nombre}${st.extra.length ? ` y ${st.extra.slice(-6).join(', ')}` : ''}${st.quitados.length ? `, sin ${st.quitados.length > 6 ? '…, ' : ''}${st.quitados.slice(-6).join(', ')}` : ''}`, 24, 40, COL.violeta, 14, 'left', 600);
  },
  tocar: {
    entrar(st, P) {
      Object.assign(st, { poster: 0, neg: 0, cam: 0, pared: 1, barrido: 0.4, choque: 0 });
      P.decir('<b>Reto:</b> construye un conjunto de positivos <b>sin mínimo</b>. Usa «Tachar el mínimo» las veces que quieras y mira si la pared se mueve.');
    },
    salir(st) { st.quitados = []; st.extra = []; st.conj = 0; },
    abajo(x, y, st, P) {
      const k = Math.round((x + st.cam - X1) / S) + 1;
      if (k < 1 || Math.abs(y - (Y - 38)) > 40) return;
      const c = CONJUNTOS[st.conj], dentro = (c.esta(k) && !st.quitados.includes(k)) || st.extra.includes(k);
      if (dentro) { if (st.extra.includes(k)) st.extra = st.extra.filter((v) => v !== k); else st.quitados = [...st.quitados, k]; }
      else if (c.esta(k)) st.quitados = st.quitados.filter((v) => v !== k); else st.extra = [...st.extra, k];
      Object.assign(st, { barrido: 0.4, choque: 0 });
    },
    panel(div, st, P) {
      div.innerHTML = `<div class="fila"><span class="etq">A =</span>${CONJUNTOS.map((c, i) => `<button type="button" data-c="${i}">${c.nombre}</button>`).join('')}</div>
        <div class="fila"><button type="button" class="barrer">Barrer desde la pared</button><button type="button" class="tachar">Tachar el mínimo</button></div>`;
      const gsap = window.gsap, minimo = () => { for (let k = 1; k < 5000; k++) if ((CONJUNTOS[st.conj].esta(k) && !st.quitados.includes(k)) || st.extra.includes(k)) return k; return null; };
      const barrer = () => {
        const m = minimo(); if (m === null) return;
        Object.assign(st, { barrido: 0.4, choque: 0 });
        const seguir = Math.max(0, (m - 18) * S);
        gsap.to(st, { barrido: m, cam: seguir, duration: Math.min(4, 0.8 + m * 0.06), ease: 'power1.inOut', onComplete: () => gsap.to(st, { choque: 1, duration: 0.5, ease: 'back.out(2.5)' }) });
      };
      div.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { st.conj = +b.dataset.c; st.quitados = []; st.extra = []; Object.assign(st, { barrido: 0.4, choque: 0, cam: 0 }); barrer(); }));
      div.querySelector('.barrer').addEventListener('click', barrer);
      div.querySelector('.tachar').addEventListener('click', () => {
        const m = minimo(); if (m === null) return;
        st.quitados = [...st.quitados, m];
        P.decir(`Tachados: ${st.quitados.join(', ')}. El nuevo mínimo es <b>${minimo()}</b>. Tachar un mínimo solo deja otro: mientras quede algún elemento, el barrido desde la pared choca con uno.`);
        barrer();
      });
    },
  },
};
