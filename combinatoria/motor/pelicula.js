// Una película: objetos persistentes coreografiados por una línea de tiempo de GSAP. Las etiquetas de la línea son
// los capítulos; la barra se arrastra; la leyenda cambia con el capítulo; «Tócalo» deja la escena en su fotograma
// final y le pasa el ratón a la parada. El dibujo es un bucle sobre Canvas 2D a la resolución real de la pantalla.
//
// Una película se define así (ver contenido/<n>/*.pelicula.js):
//   { W, H, estado() → objeto nuevo, linea(tl, st, P), leyendas: { capítulo: html }, leyendaTocar: html,
//     pintar(ctx, st, t, dt, P), tocar: { panel(div, st, P), entrar(st, P), salir(st, P), abajo, mover, arriba } }
import { dibujarFormulas } from './formulas.js';
import { OPCIONES_KATEX } from './macros.js';
import { letraMinima } from './pinceles.js';
import { MINIMO, TOPES } from './letra-movil.js';
import { texto, fraccion, alrededor } from './dedo.js';
import { crearGrande } from './grande.js';

const OPCIONES_TEX = { delimiters: [{ left: '$', right: '$', display: false }], ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } };
const tex = (el) => dibujarFormulas(el, OPCIONES_TEX);
const crear = (tag, clase, html) => { const e = document.createElement(tag); if (clase) e.className = clase; if (html !== undefined) e.innerHTML = html; return e; };

/** Segundos entre dos cuadros: nunca negativos (el primer cuadro puede venir fechado antes) ni un salto al volver a la pestaña. */
export const intervalo = (ms, ultimo) => Math.min(0.05, Math.max(0, (ms - ultimo) / 1000));

/** Los capítulos de una línea de tiempo, en orden: [[nombre, segundo], …]. */
export const capitulos = (tl) => Object.entries(tl.labels).sort((a, b) => a[1] - b[1]);

export function montarPelicula(def, { id = '', alCambiar: avisar = null, alSeguir = null, alVolver = null } = {}) {
  const gsap = window.gsap;
  let listo = false;
  const alCambiar = () => { if (listo) avisar?.(); };
  const { W, H } = def, st = { modo: 'mirar', ...def.estado() };
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- el DOM
  const cv = crear('canvas'); cv.width = W; cv.height = H; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', def.descripcion ?? 'Animación');
  const reto = crear('div', 'peli-reto'); reto.hidden = true;
  const lienzo = crear('div', 'escena-lienzo peli-lienzo'); lienzo.append(cv);
  const encaje = crear('div', 'encaje'); encaje.style.setProperty('--ratio', String(W / H)); encaje.append(lienzo);
  const leyenda = crear('p', 'peli-leyenda');
  const play = crear('button', 'peli-play'); play.type = 'button';
  const rango = crear('input', 'peli-tiempo'); rango.type = 'range'; rango.min = 0; rango.max = 1000; rango.value = 0; rango.setAttribute('aria-label', 'Línea de tiempo');
  const marcas = crear('div', 'peli-marcas');
  const carril = crear('div', 'peli-carril'); carril.append(marcas, rango);
  const vel = crear('button', 'peli-vel'); vel.type = 'button'; vel.textContent = '1×'; vel.title = 'Velocidad';
  const barra = crear('div', 'peli-barra'); barra.append(play, carril, vel);
  const panel = crear('div', 'peli-panel');
  // solo en el teléfono: el nombre del capítulo y, en grande, por dónde seguir
  const cap = crear('p', 'peli-cap');
  const vuelve = crear('button', 'peli-vuelve', '←'), sigue = crear('button', 'peli-sigue'); vuelve.type = sigue.type = 'button'; vuelve.setAttribute('aria-label', 'Volver');
  const pasos = crear('div', 'peli-pasos'); pasos.append(vuelve, sigue);
  const cuerpo = crear('div', 'peli-cuerpo'); cuerpo.append(leyenda, reto);
  const lado = crear('div', 'peli-lado'); lado.append(cap, cuerpo, barra, pasos);
  const nodo = crear('div', 'pelicula'); nodo.append(encaje, lado); nodo.dataset.modo = 'mirar';

  let dicho = 0;
  const P = {
    W, H, k: 1, visible: true, cv, raton: null,
    decir: (html) => { dicho++; reto.innerHTML = texto(html ?? ''); reto.hidden = !html; tex(reto); },
  };
  P.punto = (e) => { const r = cv.getBoundingClientRect(); const [u, v] = fraccion((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, nodo.classList.contains('girada')); return [u * W, v * H]; };

  const ajustar = () => { const w = cv.clientWidth || W, d = Math.min(2, window.devicePixelRatio || 1); const nw = Math.round(w * d), nh = Math.round(w * H / W * d); if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; } P.k = cv.width / W; };
  new ResizeObserver(ajustar).observe(cv);
  new IntersectionObserver(([e]) => { P.visible = e.isIntersecting; }).observe(cv);

  // --- la línea de tiempo
  const tl = gsap.timeline({ paused: true });
  def.linea(tl, st, P);
  P.tl = tl;
  const caps = capitulos(tl);
  caps.forEach(([nombre, t], i) => {
    const b = crear('button', 'peli-marca', `<span>${i + 1}</span><em>${nombre}</em>`); b.type = 'button'; b.title = nombre;
    b.style.left = `${(t / tl.duration()) * 100}%`;
    b.addEventListener('click', () => irCapitulo(i));
    marcas.append(b);
  });
  const indiceActual = () => { const t = tl.time(); let k = 0; caps.forEach(([, s], i) => { if (t >= s - 1e-6) k = i; }); return k; };
  let previo = -1;
  const ponerLeyenda = () => {
    if (st.modo !== 'mirar') return;
    const i = indiceActual();
    if (i === previo) return;
    previo = i;
    leyenda.classList.remove('entra'); void leyenda.offsetWidth; leyenda.classList.add('entra');
    leyenda.innerHTML = def.leyendas[caps[i][0]] ?? ''; tex(leyenda); cuerpo.scrollTop = 0;
    cap.innerHTML = `<b>${i + 1}</b> de ${caps.length} · ${caps[i][0]}`;
    marcas.querySelectorAll('.peli-marca').forEach((m, k) => { m.classList.toggle('activa', k === i); m.classList.toggle('vista', k < i); });
    alCambiar();
  };
  // El viaje a un capítulo dura casi un segundo. Se corta en cuanto el lector hace otra cosa: si no, le quitaría la
  // barra de la mano o movería la película por debajo de «Tócalo».
  let viaje = null;
  const cortarViaje = () => { const habia = viaje !== null; viaje?.kill(); viaje = null; return habia; };
  const botonPlay = () => {
    const activo = viaje !== null || tl.isActive(), signo = activo ? '❚❚' : tl.progress() >= 1 ? '↺' : '▶';
    if (play.textContent === signo) return;
    play.textContent = signo;
    play.title = activo ? 'Pausa (espacio)' : 'Reproducir (espacio)';
  };
  tl.eventCallback('onUpdate', () => { rango.value = Math.round(tl.progress() * 1000); rango.style.setProperty('--va', `${tl.progress() * 100}%`); ponerLeyenda(); botonPlay(); });
  tl.eventCallback('onComplete', () => { botonPlay(); alCambiar(); });

  function reproducir() {
    if (st.modo !== 'mirar') ponerModo('mirar');
    if (cortarViaje()) tl.pause(); else if (tl.progress() >= 1) tl.restart(); else if (tl.isActive()) tl.pause(); else tl.play();
    botonPlay();
  }
  function irCapitulo(i) {
    if (st.modo !== 'mirar') ponerModo('mirar');
    const j = Math.max(0, Math.min(caps.length - 1, i));
    cortarViaje();
    viaje = tl.tweenTo(caps[j][1] + 0.001, { duration: reducido ? 0 : 0.9, ease: 'power2.inOut', onComplete: () => { viaje = null; tl.pause(); tl.play(); botonPlay(); } });
    if (viaje.progress() >= 1) viaje = null;
    botonPlay();
  }
  play.addEventListener('click', reproducir);
  rango.addEventListener('input', () => { cortarViaje(); tl.pause(); tl.progress(rango.value / 1000); botonPlay(); });
  const VELS = [1, 0.5, 0.25, 1.5];
  vel.addEventListener('click', () => { const v = VELS[(VELS.indexOf(tl.timeScale()) + 1) % VELS.length]; tl.timeScale(v); vel.textContent = `${String(v).replace('.', ',')}×`; });

  // --- animaciones del lector en «Tócalo». Nunca con gsap.to(st, …) a secas ni con «overwrite»: GSAP también cortaría
  // los tramos de la película que mueven lo mismo, y al volver a «Míralo» estaría rota.
  const soltar = (props) => window.gsap.getTweensOf(st).forEach((a) => { if (a.parent !== tl) { if (props.length) a.kill(st, props.join(',')); else a.kill(); } });
  const DE_GSAP = new Set(['duration', 'ease', 'delay', 'onComplete', 'onUpdate', 'repeat', 'yoyo']);
  Object.defineProperties(st, {
    /** Para las animaciones del lector: todas, o solo las de las propiedades dadas. */
    parar: { value: (...props) => soltar(props) },
    /** Como gsap.to(st, vars), pero releva a la anterior del lector sin tocar la película. */
    anima: { value: (vars) => { soltar(Object.keys(vars).filter((k) => !DE_GSAP.has(k))); return window.gsap.to(st, vars); } },
  });

  // --- modos
  function ponerModo(m) {
    if (st.modo === m) return;
    if (st.modo === 'tocar') {
      // se paran las animaciones que haya lanzado el lector, sin tocar las de la película
      st.parar();
      def.tocar?.salir?.(st, P); P.decir('');
    }
    st.modo = m;
    nodo.dataset.modo = m; cv.classList.toggle('tocable', m === 'tocar');
    if (m === 'tocar') { cortarViaje(); tl.pause(); tl.progress(1); botonPlay(); leyenda.innerHTML = texto(def.leyendaTocar ?? ''); cap.innerHTML = '<b>Ahora, tú</b>'; tex(leyenda); def.tocar?.entrar?.(st, P); hacerPanel(); }
    else { previo = -1; ponerLeyenda(); }
  }
  // El panel se rehace cada vez que se entra: así sus números coinciden siempre con la escena.
  function hacerPanel() { panel.replaceChildren(); def.tocar?.panel?.(panel, st, P); tex(panel); }
  // Normalmente el panel vive donde diga la parada; en grande, junto a la película.
  let casa = null, vista = null;
  const colocarPanel = () => { if (st.modo === 'tocar' && nodo.classList.contains('grande')) cuerpo.after(panel); else if (casa) casa.append(panel); if (vista) (st.modo === 'tocar' && casa ? casa : barra).append(vista.abrirBoton); };

  vista = crearGrande(nodo, { alCambiar: colocarPanel });
  barra.append(vista.abrirBoton); lado.prepend(vista.cerrarBoton);
  sigue.addEventListener('click', () => alSeguir?.()); vuelve.addEventListener('click', () => alVolver?.());
  hacerPanel();

  // --- ratón y dedo
  let agarrando = false, desvio = [0, 0];
  // Lo que ha cambiado en la escena, para saber si un toque ha dado en algo (`hasta` solo sigue al dedo).
  const huella = () => { try { return dicho + JSON.stringify(st, (k, v) => (k[0] === '_' || k === 'hasta' ? undefined : v)); } catch { return null; } };
  /** Un dedo es más gordo que un cursor: si no acierta de lleno, vale lo primero que haya alrededor. Devuelve el desvío. */
  function abajoConDedo(x, y) {
    const { abajo, mover } = def.tocar, r = 22 * W / (nodo.classList.contains('girada') ? cv.getBoundingClientRect().height : cv.getBoundingClientRect().width);
    for (const [px, py] of alrededor(x, y, r, W, H)) {
      P.raton = [px, py]; mover?.(px, py, st, P, false); // con el dedo no hay «pasar por encima» antes de pulsar
      const antes = huella(); abajo(px, py, st, P);
      if (antes === null || huella() !== antes) return [px - x, py - y];
    }
    mover?.(x, y, st, P, false);
    return [0, 0];
  }
  cv.addEventListener('click', () => { if (st.modo !== 'tocar') reproducir(); });
  cv.addEventListener('pointerdown', (e) => {
    if (st.modo !== 'tocar' || !e.isPrimary) return;
    agarrando = true; cv.setPointerCapture(e.pointerId); const [x, y] = P.punto(e); P.raton = [x, y]; desvio = [0, 0];
    if (e.pointerType === 'mouse') def.tocar?.abajo?.(x, y, st, P); else if (def.tocar?.abajo) desvio = abajoConDedo(x, y);
  });
  cv.addEventListener('pointermove', (e) => { if (!e.isPrimary) return; const [x, y] = P.punto(e).map((v, i) => v + desvio[i]); P.raton = [x, y]; if (st.modo === 'tocar') def.tocar?.mover?.(x, y, st, P, agarrando); });
  const soltarPuntero = () => { if (agarrando) { agarrando = false; desvio = [0, 0]; def.tocar?.arriba?.(st, P); } };
  cv.addEventListener('pointerup', soltarPuntero); cv.addEventListener('pointercancel', soltarPuntero);
  cv.addEventListener('pointerleave', () => { P.raton = null; });

  // --- el bucle de dibujo
  const ctx = cv.getContext('2d');
  let ultimo = performance.now(), vivo = true;
  const bucle = (ms) => {
    if (!vivo) return;
    const dt = intervalo(ms, ultimo); ultimo = ms;
    if (P.visible && cv.isConnected) { ajustar(); ctx.setTransform(P.k, 0, 0, P.k, 0, 0); ctx.clearRect(0, 0, W, H); const u = (cv.clientWidth || W) / W; letraMinima(u < 0.8 ? Math.min(MINIMO, 9.6 / u) : 0, TOPES[id]); def.pintar(ctx, st, ms / 1000, dt, P); }
    requestAnimationFrame(bucle);
  };
  requestAnimationFrame(bucle);

  let empezada = false;
  const api = {
    nodo, panel, barra, encaje, leyenda, tl, st, P, capitulos: caps,
    ponerModo, salirDeGrande: () => vista.salir(),
    /** Dónde vive el panel de «Tócalo» cuando la película no está en grande. */
    alojarPanel(el) { casa = el; colocarPanel(); },
    /** El texto del botón de avanzar, para tenerlo también en grande. */
    ponerSeguir(t) { sigue.textContent = t; },
    /** Al enseñarla con el teléfono ya apaisado, entra en grande. */
    ajustarVista: () => vista.ajustar(),
    /** Entra en «Míralo»: la primera vez, la película arranca sola. */
    mirar() {
      ponerModo('mirar');
      if (!empezada) { empezada = true; if (reducido) { tl.progress(1); } else setTimeout(() => { if (st.modo === 'mirar' && !tl.isActive() && tl.progress() === 0) { tl.play(); botonPlay(); } }, 450); }
      botonPlay();
    },
    tocar() { empezada = true; ponerModo('tocar'); },
    /** Avanza al capítulo siguiente; false si ya estamos en el último. */
    siguiente() { const i = indiceActual(); if (i >= caps.length - 1) { if (tl.progress() < 1) { tl.play(); botonPlay(); return true; } return false; } irCapitulo(i + 1); return true; },
    anterior() { const i = indiceActual(); if (i <= 0 && tl.time() < 0.5) return false; irCapitulo(tl.time() - caps[i][1] > 1 ? i : i - 1); return true; },
    enUltimo: () => indiceActual() >= caps.length - 1,
    reproducir,
    destruir() { vivo = false; cortarViaje(); tl.kill(); vista.destruir(); },
  };
  botonPlay(); previo = -1; ponerLeyenda();
  listo = true;
  return api;
}
