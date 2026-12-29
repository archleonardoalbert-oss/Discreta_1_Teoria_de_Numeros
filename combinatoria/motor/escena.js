// Una escena es una función pura ({ paso, p, q, e }) → primitivas. El reloj solo decide p; todo lo que se ve se
// deriva de ese estado, así que ◀ restaura exactamente y pulsar rápido no deja nada a medias.
import { dibujarFormulas } from './formulas.js';
import { clamp } from './tiempo.js';
import { crearLienzo } from './lienzo.js';
import { OPCIONES_KATEX } from './macros.js';
import { crecerLetra, sinLasQueVuelan } from './letra-escena.js';

export function primitivasDe(def, { paso, p, e }) {
  const q = (i) => (paso > i ? 1 : paso === i ? clamp(p, 0, 1) : 0);
  return def.primitivas({ paso, p, e, q }).filter(Boolean);
}

/** Valores iniciales de las entradas, más el ratón y el estado que cambian los clics. */
export function crearEntradas(def) {
  const e = { raton: null, estado: def.estadoInicial ? def.estadoInicial() : {} };
  for (const d of def.entradas ?? []) e[d.id] = d.valor;
  return e;
}

export function* recorrerEstados(def, e = crearEntradas(def)) {
  for (let paso = 0; paso < def.pasos.length; paso++) {
    for (const p of [0, 0.2, 0.4, 0.6, 0.8, 1]) yield { paso, p, prims: primitivasDe(def, { paso, p, e }) };
  }
}

const OPCIONES_TEX = { delimiters: [{ left: '$', right: '$', display: false }], ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } };

export function montarEscena(contenedor, def, { textos = null, controles = null, alCambiar = null, teclado: usaTeclado = true } = {}) {
  const lienzo = crearLienzo(contenedor, { W: def.W, H: def.H });
  const e = crearEntradas(def), n = def.pasos.length;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fijado = (() => { const s = new URLSearchParams(location.search); return s.has('paso') ? { paso: +s.get('paso'), p: s.has('p') ? +s.get('p') : 1 } : null; })();
  let paso = fijado ? clamp(fijado.paso, 0, n - 1) : 0, p = fijado ? fijado.p : reducido ? 1 : 0, sucio = true;
  // en el teléfono las etiquetas crecen hasta leerse; se recalcula al cambiar de tamaño o de entradas
  const movil = matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)');
  let crece = null, sinMedir = true;
  document.fonts?.ready.then(() => { sinMedir = sucio = true; });
  function medirLetra() {
    sinMedir = false; crece = null;
    if (!movil.matches || !lienzo.escala()) return;
    const cuadros = []; for (let i = 0; i < n; i++) for (const f of [0, 0.25, 0.5, 0.75, 1]) cuadros.push(primitivasDe(def, { paso: i, p: f, e }));
    crece = crecerLetra(sinLasQueVuelan(cuadros), { W: def.W, H: def.H, escala: lienzo.escala(), medir: lienzo.medir });
  }
  const pintar = () => {
    if (sinMedir) medirLetra();
    const prims = primitivasDe(def, { paso, p, e });
    lienzo.dibujar(crece ? prims.map((q) => { if (q.tipo !== 'texto' && q.tipo !== 'tex') return q; const f = crece(q); return f > 1 ? { ...q, tam: (q.tam ?? (q.tipo === 'tex' ? 20 : 16)) * f } : q; }) : prims);
  };
  // la duración de un paso puede depender de las entradas: una máquina larga tarda más en ejecutarse
  const duracion = (i) => { const d = def.pasos[i].dur; return Math.max(200, (typeof d === 'function' ? d(e) : d) ?? 1500); };

  // --- texto de cada paso: siempre visible el actual, los demás atenuados
  const lineas = [];
  if (textos) {
    def.pasos.forEach((d, i) => {
      const el = document.createElement('p');
      el.className = 'paso-texto';
      el.innerHTML = d.texto ?? '';
      el.addEventListener('click', () => irA(i));
      textos.append(el);
      lineas.push(el);
    });
    dibujarFormulas(textos, OPCIONES_TEX);
  }

  const destino = controles ?? contenedor;
  const barra = document.createElement('div');
  barra.className = 'escena-botones';
  const contador = document.createElement('span');
  contador.className = 'escena-contador';
  for (const [a, t, tit] of [['atras', '◀', 'Paso anterior (←)'], ['adelante', '▶', 'Paso siguiente (→)'], ['repetir', '↻', 'Repetir el movimiento']]) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.a = a; b.textContent = t; b.title = tit;
    b.addEventListener('click', () => ({ atras: retroceder, adelante: avanzar, repetir })[a]());
    barra.append(b);
  }
  barra.append(contador);
  destino.append(barra);

  const notificar = () => alCambiar?.(api);
  const mandos = document.createElement('div');
  mandos.className = 'mandos';
  for (const d of def.entradas ?? []) {
    const fila = document.createElement('label');
    fila.className = 'entrada';
    const nombre = document.createElement('span');
    nombre.innerHTML = d.etiqueta ?? d.id;
    const inp = document.createElement('input');
    inp.type = 'range'; inp.min = d.min; inp.max = d.max; inp.step = d.paso ?? 1; inp.value = d.valor; inp.dataset.entrada = d.id;
    const lectura = document.createElement('output');
    const leer = () => { lectura.textContent = d.formato ? d.formato(e[d.id]) : String(e[d.id]); };
    leer();
    inp.addEventListener('input', () => {
      e[d.id] = clamp(+inp.value, d.min, d.max);
      if (def.alCambiarEntrada) def.alCambiarEntrada(e, d.id);
      topes();
      leer(); sinMedir = sucio = true; notificar();
    });
    fila.append(nombre, inp, lectura);
    mandos.append(fila);
  }
  if (def.entradas?.length) destino.append(mandos);
  // una entrada puede acotar a otra (k nunca pasa de n), y un clic en la escena también puede cambiar el tope
  function topes() {
    for (const o of def.entradas ?? []) if (o.maxDe && typeof o.maxDe === 'function') {
      const tope = o.maxDe(e), el = mandos.querySelector(`[data-entrada=${o.id}]`);
      el.max = tope; if (e[o.id] > tope) { e[o.id] = tope; el.value = tope; }
      el.nextElementSibling.textContent = o.formato ? o.formato(e[o.id]) : String(e[o.id]);
    }
  }
  topes();
  dibujarFormulas(mandos, OPCIONES_TEX);

  function refrescarUI() {
    contador.textContent = `${paso + 1} / ${n}`;
    lineas.forEach((el, i) => { el.classList.toggle('actual', i === paso); el.classList.toggle('pasado', i < paso); el.classList.toggle('futuro', i > paso); });
    barra.querySelector('[data-a=atras]').disabled = paso === 0;
    barra.querySelector('[data-a=adelante]').disabled = paso === n - 1;
  }
  const inicial = () => (reducido ? 1 : 0);
  function avanzar() { if (paso < n - 1) { paso++; p = inicial(); sucio = true; refrescarUI(); notificar(); } }
  function retroceder() { if (paso > 0) { paso--; p = 1; sucio = true; refrescarUI(); notificar(); } }
  function repetir() { p = inicial(); sucio = true; }
  function irA(i) { const j = clamp(i, 0, n - 1); if (j === paso) { repetir(); return; } p = j > paso ? inicial() : 1; paso = j; sucio = true; refrescarUI(); notificar(); }

  // --- ratón: pasar por encima y hacer clic son parte del estado de la escena
  const raiz = lienzo.raiz;
  raiz.addEventListener('pointermove', (ev) => { e.raton = lienzo.pos(ev); sucio = true; });
  raiz.addEventListener('pointerleave', () => { e.raton = null; sucio = true; });
  if (def.alClic) {
    raiz.style.cursor = 'pointer';
    // alClic devuelve true para redibujar, o 'repetir' para además volver a animar el paso (p. ej. al editar la cinta)
    raiz.addEventListener('click', (ev) => { const r = def.alClic(e, lienzo.pos(ev), { paso, p }); if (r) { if (r === 'repetir') p = inicial(); topes(); sinMedir = sucio = true; notificar(); } });
  }

  const teclado = (ev) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (ev.key === 'ArrowRight') avanzar();
    if (ev.key === 'ArrowLeft') retroceder();
  };
  if (usaTeclado) document.addEventListener('keydown', teclado);

  lienzo.alTamano(() => { sinMedir = sucio = true; });
  const parar = lienzo.animar((dt) => {
    if (!fijado && p < 1) { p = Math.min(1, p + (dt * 1000) / duracion(paso)); sucio = true; }
    if (sucio) { sucio = false; pintar(); }
  });
  refrescarUI();

  const api = {
    avanzar, retroceder, repetir, irA, lienzo, e,
    reposo() { if (paso !== n - 1 || p !== 1) { paso = n - 1; p = 1; sucio = true; refrescarUI(); } },
    estado: () => ({ paso, p, e }),
    barra, mandos,
    fijar(id, v) { e[id] = v; const el = mandos.querySelector(`[data-entrada=${id}]`); if (el) { el.value = v; el.nextElementSibling.textContent = String(v); } sucio = true; notificar(); },
    redibujar() { sucio = true; },
    destruir() { parar(); document.removeEventListener('keydown', teclado); },
  };
  return api;
}
