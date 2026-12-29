import { fraccion } from './dedo.js';
import { OPCIONES_KATEX } from './macros.js';
// El lienzo de una escena: el cielo y las luces en Canvas 2D, y encima una capa de fórmulas KaTeX. Las dos usan las
// mismas coordenadas lógicas W × H y se dibujan a la resolución real del dispositivo: nada se reescala.
import { rgb } from './colores.js';
import { recortar } from './primitivas.js';

const CUBRIR = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;';
const FUENTE = '"Lectura", "Noto Serif", Georgia, serif';

/** Estrellas fijas: la misma noche en cada cuadro y en cada escena. */
function estrellas(W, H, n = 150) {
  const az = (i, k) => { const s = Math.sin(i * k) * 43758.5453; return s - Math.floor(s); };
  return Array.from({ length: n }, (_, i) => [az(i, 12.9898) * W, az(i, 78.233) * H, 0.35 + az(i, 3.71) * 0.85, 0.08 + az(i, 9.13) * 0.22]);
}

export function crearLienzo(contenedor, { W, H }) {
  const raiz = document.createElement('div');
  raiz.className = 'lienzo';
  raiz.style.cssText = `position:relative;width:100%;aspect-ratio:${W}/${H};overflow:hidden;touch-action:pan-y;`;
  const cv = document.createElement('canvas');
  cv.style.cssText = CUBRIR;
  const g = cv.getContext('2d');
  const capaTex = document.createElement('div');
  capaTex.style.cssText = CUBRIR + 'pointer-events:none;';
  raiz.append(cv, capaTex);
  contenedor.append(raiz);
  const cielo = estrellas(W, H);
  let k = 1, generacion = 0, fnTamano = null;
  const formulas = new Map();

  function preparar() {
    const dpr = devicePixelRatio || 1;
    const pw = Math.max(1, Math.round(raiz.clientWidth * dpr)), ph = Math.max(1, Math.round(raiz.clientHeight * dpr));
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    k = pw / W;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, pw, ph);
    g.setTransform(k, 0, 0, k, 0, 0);
    for (const [x, y, rad, a] of cielo) { g.fillStyle = `rgba(150,165,220,${a})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  }

  const conBrillo = (color, brillo) => { if (brillo) { g.shadowColor = rgb(color); g.shadowBlur = brillo; } };

  function polilinea(pts, q) {
    if (pts.length < 2) return;
    g.save();
    g.globalAlpha = q.alfa ?? 1; g.strokeStyle = rgb(q.color ?? [122, 130, 160]); g.lineWidth = q.ancho ?? 1.5;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (q.discontinua) g.setLineDash(q.discontinua === true ? [4, 6] : q.discontinua);
    conBrillo(q.color ?? [122, 130, 160], q.brillo ?? 0);
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.restore();
  }

  function dibujar(prims) {
    preparar();
    const rotulos = [];
    for (const q of prims) {
      if (!q || (q.alfa ?? 1) <= 0.004) continue;
      const a = q.alfa ?? 1;
      if (q.tipo === 'linea') polilinea(recortar([q.de, q.a], q.hasta ?? 1), q);
      else if (q.tipo === 'trazo') polilinea(recortar(q.puntos, q.hasta ?? 1), q);
      else if (q.tipo === 'luz') {
        g.save(); g.globalAlpha = a; g.fillStyle = rgb(q.color ?? [244, 211, 69]); conBrillo(q.color ?? [244, 211, 69], q.brillo ?? 8);
        g.beginPath(); g.arc(q.x, q.y, q.r ?? 3, 0, 7); g.fill(); g.restore();
      } else if (q.tipo === 'circulo') {
        g.save(); g.globalAlpha = a;
        if (q.relleno) { g.fillStyle = rgb(q.relleno, q.alfaRelleno ?? 0.12); g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
        g.strokeStyle = rgb(q.color ?? [122, 130, 160]); g.lineWidth = q.ancho ?? 1.4; conBrillo(q.color ?? [122, 130, 160], q.brillo ?? 0);
        if (q.discontinua) g.setLineDash(q.discontinua === true ? [4, 6] : q.discontinua);
        g.beginPath(); g.arc(q.x, q.y, q.r, q.desde ?? 0, q.desde !== undefined ? q.desde + (q.barrido ?? 6.2832) : 6.2832); g.stroke(); g.restore();
      } else if (q.tipo === 'caja') {
        g.save(); g.globalAlpha = a;
        const c = q.color ?? [95, 212, 232];
        g.fillStyle = rgb(q.relleno ?? c, q.alfaRelleno ?? 0.06); g.strokeStyle = rgb(c); g.lineWidth = q.ancho ?? 1.6;
        conBrillo(c, q.brillo ?? 12);
        g.beginPath(); g.roundRect(q.x, q.y, q.w, q.h, q.radio ?? 12); g.fill(); if (!q.sinBorde) g.stroke(); g.restore();
      } else if (q.tipo === 'poligono') {
        g.save(); g.globalAlpha = a; g.fillStyle = rgb(q.color ?? [122, 130, 160], q.alfaRelleno ?? 1);
        g.beginPath(); q.puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore();
      } else if (q.tipo === 'orbe') {
        const r = q.r ?? 17, c = q.color ?? [180, 140, 255];
        g.save(); g.globalAlpha = a;
        const gr = g.createRadialGradient(q.x - r * 0.3, q.y - r * 0.35, 1, q.x, q.y, r);
        gr.addColorStop(0, rgb([c[0] * 0.25, c[1] * 0.2, c[2] * 0.3])); gr.addColorStop(1, '#0b0a18');
        g.fillStyle = gr; g.shadowColor = rgb(c); g.shadowBlur = q.brillo ?? 16;
        g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill();
        g.shadowBlur = 8; g.strokeStyle = rgb(c); g.lineWidth = q.ancho ?? 1.8; g.stroke();
        if (q.letra != null && q.letra !== '') {
          g.shadowBlur = 0; g.fillStyle = rgb(q.colorLetra ?? [238, 242, 255]); g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = `400 ${Math.round(q.tamLetra ?? r * 1.05)}px ${FUENTE}`; g.fillText(String(q.letra), q.x, q.y + 1);
        }
        g.restore();
      } else if (q.tipo === 'texto') {
        g.save(); g.globalAlpha = a; g.fillStyle = rgb(q.color ?? [223, 228, 245]);
        g.textAlign = { l: 'left', r: 'right', c: 'center' }[q.ancla ?? 'c']; g.textBaseline = 'middle';
        g.font = `${q.cursiva ? 'italic ' : ''}${q.peso ?? 400} ${q.tam ?? 16}px ${q.mono ? '"JetBrains Mono", monospace' : FUENTE}`;
        if (q.espaciado) g.letterSpacing = `${q.espaciado}px`;
        conBrillo(q.color ?? [223, 228, 245], q.brillo ?? 0);
        g.fillText(q.t, q.x, q.y); g.restore();
      } else if (q.tipo === 'tex') rotulos.push(q);
    }
    rotular(rotulos);
  }

  function rotular(lista) {
    const escalaCss = raiz.clientWidth / W; // sin contar giros: la vista en grande del teléfono gira la escena
    for (const r of lista) {
      const clave = r.clave ?? r.t;
      let e = formulas.get(clave);
      if (!e) {
        const el = document.createElement('div');
        el.dataset.clave = clave;
        el.style.cssText = 'position:absolute;white-space:nowrap;line-height:1;';
        capaTex.append(el);
        e = { el, t: null };
        formulas.set(clave, e);
      }
      if (e.t !== r.t) {
        if (window.katex) window.katex.render(r.t, e.el, { ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } });
        else e.el.textContent = r.t;
        e.t = r.t;
      }
      e.gen = generacion;
      const s = e.el.style, an = r.ancla ?? 'c', c = r.color ?? [223, 228, 245];
      s.left = `${(r.x / W) * 100}%`; s.top = `${(r.y / H) * 100}%`;
      s.fontSize = `${(r.tam ?? 20) * escalaCss}px`;
      s.color = rgb(c); s.opacity = String(r.alfa ?? 1);
      s.textShadow = r.brillo ? `0 0 ${r.brillo * escalaCss}px ${rgb(c, 0.8)}` : '0 0 4px #000';
      s.transform = `translate(${an === 'l' ? '0' : an === 'r' ? '-100%' : '-50%'},-50%)`;
    }
    for (const [clave, e] of formulas) if (e.gen !== generacion) { e.el.remove(); formulas.delete(clave); }
    generacion++;
  }

  /** Tamaño de una etiqueta («texto» o «tex») en unidades del lienzo, sin dibujarla. */
  const medidas = new Map(), regla = document.createElement('div');
  regla.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;line-height:1;font-size:40px;pointer-events:none;';
  function medir(q) {
    const tam = q.tam ?? (q.tipo === 'tex' ? 20 : 16), k = q.tipo === 'tex' ? `$${q.t}` : `${q.peso ?? 400}${q.mono ? 'm' : ''}${q.cursiva ? 'i' : ''}${q.espaciado ?? 0}|${q.t}`;
    let m = medidas.get(k);
    if (!m && q.tipo === 'tex') {
      raiz.append(regla); if (window.katex) window.katex.render(q.t, regla, { ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } }); else regla.textContent = q.t;
      m = [regla.offsetWidth / 40, Math.max(1, regla.offsetHeight / 40)]; regla.remove();
    } else if (!m) {
      g.save(); g.font = `${q.cursiva ? 'italic ' : ''}${q.peso ?? 400} 40px ${q.mono ? '"JetBrains Mono", monospace' : FUENTE}`; if (q.espaciado) g.letterSpacing = `${(q.espaciado * 40) / tam}px`;
      m = [g.measureText(q.t).width / 40, 1]; g.restore();
    }
    medidas.set(k, m);
    return [m[0] * tam, m[1] * tam];
  }

  new ResizeObserver(() => fnTamano?.()).observe(raiz);

  /** Bucle que solo corre con la escena a la vista. */
  function animar(fn) {
    let visible = true, activo = true, ult = performance.now();
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.02 });
    io.observe(raiz);
    const cuadro = (ms) => {
      if (!activo) return;
      const dt = Math.max(0, Math.min(0.05, (ms - ult) / 1000)); // el primer cuadro puede traer una marca anterior
      ult = ms;
      if (visible) fn(dt);
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    return () => { activo = false; io.disconnect(); };
  }

  return {
    W, H, raiz, dibujar, animar, medir,
    escala: () => raiz.clientWidth / W,
    alTamano: (fn) => { fnTamano = fn; },
    pos(ev) { const r = raiz.getBoundingClientRect(), [u, v] = fraccion((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, !!raiz.closest('.girada')); return [u * W, v * H]; },
  };
}
