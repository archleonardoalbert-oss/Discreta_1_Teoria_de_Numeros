// Películas: cada una se recorre entera sin navegador. La línea de tiempo de GSAP corre en Node, y el dibujo se hace
// sobre un contexto falso que vigila que no haya números rotos (NaN, infinito) ni textos fuera del lienzo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { LIBROS } from '../combinatoria/contenido/catalogo.js';

const require = createRequire(import.meta.url);
const { gsap } = require('../vendor/gsap/gsap.min.js');
globalThis.window = { gsap, matchMedia: () => ({ matches: false }) };
globalThis.Path2D ??= class { rect() {} moveTo() {} lineTo() {} arc() {} closePath() {} };

/** Un contexto 2D falso: aplica traslaciones y escalas, y comprueba cada texto y cada número que recibe. */
export function contextoFalso(W, H, quejas) {
  let m = [1, 0, 0, 1, 0, 0]; const pila = [];
  const aplicar = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const ctx = {
    font: '10px x', textAlign: 'left', textBaseline: 'alphabetic', globalAlpha: 1,
    save() { pila.push([...m, this.globalAlpha]); }, restore() { const p = pila.pop(); if (p) { m = p.slice(0, 6); this.globalAlpha = p[6]; } },
    setTransform(a, b, c, d, e, f) { m = [a, b, c, d, e, f]; },
    translate(x, y) { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; },
    scale(x, y) { m = [m[0] * x, m[1] * x, m[2] * y, m[3] * y, m[4], m[5]]; },
    rotate(t) { const c = Math.cos(t), s = Math.sin(t); m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, -m[0] * s + m[2] * c, -m[1] * s + m[3] * c, m[4], m[5]]; },
    measureText(t) { const tam = parseFloat(/(\d+(\.\d+)?)px/.exec(this.font)?.[1] ?? 10); return { width: String(t).length * tam * 0.6 }; },
    fillText(t, x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) { quejas.push(`texto «${t}» en (${x}, ${y})`); return; }
      if (this.globalAlpha < 0.05 || String(t).trim() === '') return;
      const tam = parseFloat(/(\d+(\.\d+)?)px/.exec(this.font)?.[1] ?? 10), w = this.measureText(t).width;
      const [sx, sy] = aplicar(x, y), esc = Math.hypot(m[0], m[1]);
      const x0 = this.textAlign === 'center' ? sx - w * esc / 2 : this.textAlign === 'right' ? sx - w * esc : sx;
      if (x0 < -4 || x0 + w * esc > W + 4 || sy - tam * esc < -4 || sy > H + 4) quejas.push(`«${t}» se sale del lienzo (${Math.round(x0)}, ${Math.round(sy)})`);
    },
    createRadialGradient(...a) { comprobar('gradiente', a); return { addColorStop() {} }; },
    createLinearGradient(...a) { comprobar('gradiente', a); return { addColorStop() {} }; },
  };
  const comprobar = (q, args) => { for (const v of args) if (typeof v === 'number' && !Number.isFinite(v)) { quejas.push(`${q}(${args.map((x) => (typeof x === 'number' ? x.toFixed?.(1) : x)).join(', ')})`); return; } };
  for (const f of ['beginPath', 'moveTo', 'lineTo', 'arc', 'rect', 'roundRect', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'closePath', 'clip', 'quadraticCurveTo', 'bezierCurveTo', 'setLineDash', 'ellipse', 'arcTo'])
    ctx[f] = (...a) => comprobar(f, a);
  return ctx;
}

const paradas = [];
for (const l of LIBROS) for (const p of l.paradas ?? []) paradas.push(p);

for (const p of paradas) {
  test(`película ${p.id}`, async () => {
    const c = (await p.carga()).default;
    assert.ok(c.pelicula, 'la parada tiene película');
    const def = c.pelicula, quejas = [];
    const st = { modo: 'mirar', ...def.estado() }, tl = gsap.timeline({ paused: true });
    const P = { W: def.W, H: def.H, k: 1, tl, decir() {}, raton: null };
    def.linea(tl, st, P);
    const caps = Object.entries(tl.labels).sort((a, b) => a[1] - b[1]);
    assert.ok(caps.length >= 3 && caps.length <= 7, `${caps.length} capítulos (entre 3 y 7)`);
    assert.ok(tl.duration() >= 12 && tl.duration() <= 60, `dura ${tl.duration().toFixed(1)} s (entre 12 y 60)`);
    for (const [nombre] of caps) assert.ok(def.leyendas[nombre], `el capítulo «${nombre}» tiene leyenda`);
    assert.ok(def.descripcion, 'tiene descripción para lectores de pantalla');
    const ctx = contextoFalso(def.W, def.H, quejas);
    const pasos = [...Array(121).keys()];
    for (const i of [...pasos, ...[...pasos].reverse()]) {
      tl.progress(i / 120);
      def.pintar(ctx, st, i / 10, 1 / 60, P);
      if (quejas.length) break;
    }
    assert.deepEqual(quejas.slice(0, 5), [], `progreso ${tl.progress().toFixed(2)}`);
    // la barra se arrastra: en cada punto, el estado es el mismo llegando desde delante que desde atrás
    const s2 = { modo: 'mirar', ...def.estado() }, t2 = gsap.timeline({ paused: true });
    def.linea(t2, s2, { ...P, tl: t2 });
    const numeros = () => Object.fromEntries(Object.entries(s2).filter(([, v]) => typeof v === 'number').map(([k, v]) => [k, Math.round(v * 1000) / 1000 + 0]));
    const ida = pasos.map((i) => { t2.progress(i / 120); return numeros(); });
    for (const i of [...pasos].reverse()) { t2.progress(i / 120); assert.deepEqual(numeros(), ida[i], `al volver al ${Math.round(i / 1.2)} %`); }
  });
}

test('motor: el tiempo entre cuadros nunca es negativo ni da saltos', async () => {
  const { intervalo } = await import('../combinatoria/motor/pelicula.js');
  assert.equal(intervalo(90, 100), 0);
  assert.equal(intervalo(100, 100), 0);
  assert.ok(Math.abs(intervalo(116, 100) - 0.016) < 1e-12);
  assert.equal(intervalo(5000, 100), 0.05);
});
