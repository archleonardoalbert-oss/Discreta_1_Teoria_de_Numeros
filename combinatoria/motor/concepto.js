// Una parada de la constelación: se recorre por etapas, una cada vez, con un solo botón que dice qué viene ahora.
import { LIBROS, buscarParada, tema } from '../contenido/catalogo.js';
import { crearProgreso, notaReto } from './progreso.js';
import { crearUltimo } from './ultimo.js';
import { montarEscena } from './escena.js';
import { OPCIONES_KATEX } from './macros.js';

export const h = (tag, props = {}, ...hijos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k in el) el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...hijos.flat().filter((x) => x != null && x !== false));
  return el;
};
const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });
const OPCIONES_TEX = { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } };
export const pintarTex = (el) => window.renderMathInElement?.(el, OPCIONES_TEX);
const katex = (t, display = false) => (window.katex ? window.katex.renderToString(t, { displayMode: display, ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } }) : t);
const coma = (v) => v.toFixed(2).replace('.', ',');

/** Título que se enciende letra a letra, como estrellas que aparecen. */
export function tituloEstelar(t, tag = 'h1') {
  const el = h(tag, { className: 'estelar', ariaLabel: t });
  [...t].forEach((c, i) => { const s = h('span', { textContent: c === ' ' ? '\u00a0' : c, ariaHidden: 'true' }); s.style.setProperty('--i', String(i)); el.append(s); });
  return el;
}

// ---------------------------------------------------------------- entenderlo, un latido cada vez
const pasoDemo = (p) => h('li', {}, html('div', p.texto, 'texto'), p.porque ? html('div', p.porque, 'porque') : null);
const ETIQUETA = { idea: 'La idea', ejemplo: 'Con números', simbolos: 'Pieza a pieza', formal: 'Con rigor', nota: 'Fíjate', demo: 'Demostración' };

/** Grupos de latidos: dentro de un grupo, cada latido añade; al cambiar de grupo, la pantalla se limpia. */
export function secuencia(c) {
  const latidos = [], grupos = [];
  const grupo = (etiqueta) => { grupos.push({ etiqueta, primero: latidos.length, ultimo: latidos.length }); return grupos.length - 1; };
  const nuevo = (g, pintar) => { latidos.push({ grupo: g, pintar }); grupos[g].ultimo = latidos.length - 1; };
  for (const b of c.entender) {
    const g = grupo(b.etiqueta ?? (b.tipo === 'formal' && b.titulo ? b.titulo : ETIQUETA[b.tipo]));
    if (b.tipo === 'idea') nuevo(g, (k) => k.append(html('p', b.texto, 'idea')));
    else if (b.tipo === 'ejemplo') {
      nuevo(g, (k) => k.append(h('p', { className: 'rotulo-etapa', textContent: 'Con números' }), html('p', b.texto),
        b.tabla ? h('table', { className: 'tabla-ejemplo' }, h('tbody', {}, b.tabla.map((fila) => h('tr', {}, fila.map((v, i) => h(i ? 'td' : 'th', { innerHTML: v })))))) : ''));
      if (b.cierre) nuevo(g, (k) => k.append(html('p', b.cierre, 'cierre')));
    } else if (b.tipo === 'simbolos') {
      const lista = (k) => { let l = k.querySelector('.lectura'); if (!l) { k.append(h('p', { className: 'rotulo-etapa', textContent: 'Pieza a pieza' })); if (b.intro) k.append(html('p', b.intro)); l = h('dl', { className: 'lectura' }); k.append(l); } return l; };
      b.piezas.forEach((p) => nuevo(g, (k) => lista(k).append(h('div', { className: 'pieza' }, h('dt', { innerHTML: katex(p.tex) }), h('dd', { innerHTML: p.dice })))));
      if (b.todo) {
        const gt = grupo('Todo junto');
        nuevo(gt, (k) => k.append(h('p', { className: 'rotulo-etapa', textContent: 'Todo junto' }), h('div', { className: 'formula-grande', innerHTML: katex(b.todo, true) }), b.lee ? html('p', b.lee) : ''));
      }
    } else if (b.tipo === 'formal') {
      nuevo(g, (k) => k.append(h('div', { className: 'formal' },
        h('p', { className: 'rotulo-etapa', textContent: b.fuente ? `Tal como lo dice la ${b.fuente}` : 'Con todo el rigor' }),
        b.titulo ? h('b', { className: 'formal-titulo', textContent: b.titulo }) : '',
        html('div', b.tex, 'formal-tex'))));
      if (b.lee) nuevo(g, (k) => k.append(html('p', b.lee, 'cierre')));
    } else if (b.tipo === 'nota') {
      nuevo(g, (k) => k.append(b.titulo ? h('b', { className: 'nota-titulo', textContent: b.titulo }) : '', html('p', b.texto, 'idea')));
    } else if (b.tipo === 'demo') {
      nuevo(g, (k) => k.append(h('p', { className: 'rotulo-etapa', textContent: b.fuente ? `Demostración de la ${b.fuente}` : 'Vamos a demostrarlo' }), h('b', { className: 'formal-titulo', textContent: b.titulo ?? '' }), b.plan ? html('p', b.plan, 'plan') : '', b.tex ? html('p', b.tex) : ''));
      const gd = grupo('Paso a paso');
      b.pasos.forEach((p) => nuevo(gd, (k) => {
        let ol = k.querySelector('.razonamiento');
        if (!ol) { if (b.tex) k.append(html('p', b.tex, 'cierre')); ol = h('ol', { className: 'razonamiento' }); k.append(ol); }
        ol.append(pasoDemo(p));
      }));
    }
  }
  if (c.tecnicas?.length) {
    const g = grupo('Lo que te llevas');
    nuevo(g, (k) => k.append(h('p', { className: 'rotulo-etapa', textContent: 'Lo que te llevas' }),
      h('ul', { className: 'tecnicas' }, c.tecnicas.map((x) => h('li', {}, h('b', { innerHTML: x.titulo }), html('span', x.texto))))));
  }
  return { grupos, latidos };
}

// ---------------------------------------------------------------- retos
export function zonaPistas(pistas) {
  let usadas = 0;
  const lista = h('ol', { className: 'pistas' }), boton = h('button', { type: 'button', className: 'boton-pista' });
  const pintar = () => { boton.hidden = usadas >= pistas.length; boton.textContent = `Pedir una pista (${usadas + 1} de ${pistas.length})`; };
  boton.addEventListener('click', () => { const li = html('li', pistas[usadas]); lista.append(li); pintarTex(li); usadas++; pintar(); });
  pintar();
  return { el: h('div', { className: 'zona-pistas' }, lista, pistas.length ? boton : null), usadas: () => usadas };
}

/** Lee un número escrito con puntos o espacios de millar: «80 730», «80.730» o «80730». */
export const leerEntero = (s) => { const t = String(s).trim().replace(/[\s.]/g, '').replace(',', '.'); return t === '' || Number.isNaN(+t) ? null : +t; };

export function tarjetaReto(reto, { registrar, notaInicial, escena }) {
  const marca = h('span', { className: 'reto-nota' });
  let mejor = notaInicial, fallos = 0;
  const fijar = () => { marca.textContent = mejor > 0 ? `mejor nota ${coma(mejor)}` : ''; };
  fijar();
  const salida = h('p', { className: 'reto-salida', ariaLive: 'polite' });
  const responder = (nota, t) => { registrar(reto.id, nota); salida.innerHTML = t; pintarTex(salida); salida.dataset.nota = String(nota); mejor = Math.max(mejor, nota); fijar(); };
  const pistas = zonaPistas(reto.pistas ?? []);
  const caja = h('section', { className: `reto reto-${reto.tipo}`, id: `reto-${reto.id}` },
    h('header', {}, h('span', { className: 'reto-tipo', textContent: { calcular: 'Calcula', manipular: 'Manipula', elegir: 'Elige', demostrar: 'Demuestra' }[reto.tipo] }), marca),
    html('div', reto.enunciado, 'reto-enunciado'));
  const acciones = h('div', { className: 'reto-acciones' });
  caja.append(acciones, pistas.el, salida);

  if (reto.tipo === 'calcular') {
    const entrada = h('input', { type: 'text', inputMode: 'numeric', placeholder: 'tu respuesta', autocomplete: 'off' });
    const b = h('button', { type: 'button', textContent: 'Comprobar' });
    const hacer = () => {
      const v = leerEntero(entrada.value);
      if (v == null) { salida.textContent = 'Escribe un número.'; return; }
      if (v === reto.respuesta) responder(notaReto(true, pistas.usadas(), fallos), `Correcto. ${reto.explicacion ?? ''}`);
      else { fallos++; salida.innerHTML = reto.siFalla?.(v) ?? 'Aún no. Revísalo o pide una pista.'; pintarTex(salida); }
    };
    b.addEventListener('click', hacer);
    entrada.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') hacer(); });
    acciones.append(entrada, b);
  } else if (reto.tipo === 'elegir') {
    let hecho = false;
    reto.opciones.forEach((op, i) => {
      const b = html('button', op);
      b.type = 'button'; b.className = 'opcion';
      b.addEventListener('click', () => {
        if (hecho) return;
        if (i === reto.correcta) { hecho = true; b.classList.add('bien'); responder(notaReto(true, pistas.usadas(), fallos), `Correcto. ${reto.explicacion ?? ''}`); }
        else { fallos++; b.classList.add('mal'); b.disabled = true; salida.innerHTML = reto.porQueNo?.[i] ?? 'Esa no. Piénsalo otra vez.'; pintarTex(salida); }
      });
      acciones.append(b);
    });
  } else if (reto.tipo === 'manipular') {
    const b = h('button', { type: 'button', textContent: 'Comprobar en la escena' });
    b.addEventListener('click', () => {
      const e = escena.estado().e, ok = reto.cumple(e);
      if (ok) responder(notaReto(true, pistas.usadas(), fallos), `Conseguido. ${reto.explicacion ?? ''}`);
      else { fallos++; salida.innerHTML = reto.pendiente?.(e) ?? 'Todavía no. Sigue moviendo.'; pintarTex(salida); }
    });
    acciones.append(b);
  } else if (reto.tipo === 'demostrar') {
    const sol = h('ol', { className: 'razonamiento solucion', hidden: true }, reto.solucion.map(pasoDemo));
    const ver = h('button', { type: 'button', textContent: 'Ver la solución modelo' });
    const auto = h('div', { className: 'autoevaluacion', hidden: true }, h('span', { textContent: 'Con la mano en el corazón, tu demostración…' }));
    for (const [n, t] of [[1, 'era completa y correcta'], [0.5, 'tenía la idea, con huecos'], [0, 'no llegó']]) {
      const b = h('button', { type: 'button', textContent: t });
      b.addEventListener('click', () => responder(n === 0 ? 0 : Math.max(0.3, n - 0.1 * pistas.usadas()), 'Anotado. Lo que cuenta es lo que te llevas de ella.'));
      auto.append(b);
    }
    ver.addEventListener('click', () => { sol.hidden = false; auto.hidden = false; ver.hidden = true; pintarTex(sol); });
    acciones.append(ver);
    caja.append(sol, auto);
  }
  return caja;
}

// ---------------------------------------------------------------- la constelación del libro, arriba
function rutaLibro(libro, actualId, progreso, cargados) {
  const ol = h('ol', { className: 'ruta' });
  libro.paradas.forEach((x) => {
    const actual = x.id === actualId, g = progreso.grado(x.id, cargados[x.id]?.retos);
    const punto = h(actual ? 'span' : 'a', { className: `estacion${actual ? ' actual' : ''}${g > 0 ? ' encendida' : ''}`, href: actual ? null : `concepto.html?c=${x.id}`, title: x.titulo, ariaLabel: x.titulo });
    punto.style.setProperty('--g', String(g));
    ol.append(h('li', {}, punto));
  });
  return h('nav', { className: 'ruta-libro', ariaLabel: `Paradas del Libro ${libro.romano}` },
    h('a', { href: `libro.html?l=${libro.numero}`, className: 'volver', textContent: `☆ Libro ${libro.romano}` }), ol);
}

const ETAPAS = [
  { id: 'pregunta', nombre: 'La pregunta', seguir: 'Vamos a verlo' },
  { id: 'mira', nombre: 'Míralo', seguir: 'Ahora tócalo tú' },
  { id: 'toca', nombre: 'Tócalo', seguir: 'Entendamos lo que ha pasado' },
  { id: 'entiende', nombre: 'Entiéndelo', seguir: 'Demuestra que lo tienes' },
  { id: 'demuestra', nombre: 'Demuéstralo', seguir: 'Terminar esta parada' },
  { id: 'llegada', nombre: 'Lo siguiente' },
];

function transicion(cambio, dir) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { cambio(); return; }
  document.documentElement.dataset.dir = dir;
  document.startViewTransition(cambio);
}

function mensaje(raiz, titulo, t) {
  raiz.replaceChildren(h('main', { className: 'mensaje' }, tituloEstelar(titulo), html('p', t), h('a', { href: '../index.html', className: 'boton-seguir', textContent: 'Volver a la biblioteca' })));
}

export async function montarConcepto(raiz, id, { progreso = crearProgreso(), ultimo = crearUltimo() } = {}) {
  const hallado = id ? buscarParada(id) : null;
  if (!hallado) return mensaje(raiz, 'Aquí no hay nada', 'No encuentro esa parada. En la biblioteca están todas.');
  const { libro, parada, siguiente } = hallado;
  const c = (await parada.carga()).default;
  document.title = `${c.titulo} · ${tema(libro)}`;
  const cargados = { [c.id]: c };

  const titulo = tituloEstelar(c.titulo);
  titulo.classList.add('titulo-parada');
  const textos = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' }), zona = h('div', { className: 'escena-lienzo' });
  const encaje = h('div', { className: 'encaje' }, zona);
  encaje.style.setProperty('--ratio', String(c.escena.W / c.escena.H));

  const raiel = h('ol', { className: 'etapas' }), secciones = {};
  const huecoMira = h('div', { className: 'hueco-mira' }), huecoToca = h('div', { className: 'hueco-escena' }), huecoRetos = h('div', { className: 'hueco-escena' });
  secciones.pregunta = h('section', { id: 'pregunta', className: 'seccion-pregunta' }, html('p', c.pregunta, 'pregunta'), c.origen ? html('p', c.origen, 'origen') : '');
  secciones.mira = h('section', { id: 'animacion' }, huecoMira);
  const panelToca = h('div', { className: 'toca-panel' }, h('h2', { textContent: 'Ahora, tú' }), html('div', c.manipulacion, 'manipulacion'));
  secciones.toca = h('section', { id: 'manipulacion', className: 'toca' }, huecoToca, panelToca);
  const hilo = h('ol', { className: 'hilo' }), latido = h('div', { className: 'latido' }), marco = h('div', { className: 'latido-marco' }, latido);
  secciones.entiende = h('section', { id: 'rigor', className: 'lectura-guiada' }, hilo, marco);
  const pestanas = h('div', { className: 'pestanas-reto' }), listaRetos = h('div', { id: 'lista-retos', className: 'columna-reto' }, pestanas);
  secciones.demuestra = h('section', { id: 'retos', className: 'zona-retos' }, listaRetos);
  const nota = h('p', { className: 'tenue' });
  const destino = siguiente ? `concepto.html?c=${siguiente.id}` : libro.practica ? `practica.html?l=${libro.numero}` : `libro.html?l=${libro.numero}`;
  const textoDestino = siguiente ? `Siguiente parada: ${siguiente.titulo}` : libro.practica ? `A la Clase práctica ${libro.numero}` : `Volver al Libro ${libro.romano}`;
  secciones.llegada = h('section', { id: 'llegada', className: 'llegada' }, h('p', { className: 'rotulo-etapa', textContent: 'Parada terminada' }), html('p', c.puente, 'puente'), nota, h('a', { className: 'boton-seguir', href: destino, textContent: textoDestino }));

  const seguir = h('button', { type: 'button', className: 'boton-seguir' }), atras = h('button', { type: 'button', className: 'boton-atras', textContent: '← Volver' }), centro = h('div', { className: 'pie-centro' });
  const app = h('div', { className: 'app' },
    h('header', { className: 'barra-alta' }, rutaLibro(libro, c.id, progreso, cargados), titulo, raiel),
    h('main', { className: 'escenario' }, ...Object.values(secciones)),
    h('footer', { className: 'pie-etapa' }, atras, centro, seguir));
  raiz.replaceChildren(app);

  const escena = montarEscena(zona, c.escena, { textos, controles, teclado: false, alCambiar: () => refrescarPie() });

  // --- retos, uno cada vez
  const tarjetas = c.retos.map((r) => tarjetaReto(r, { registrar: (rid, n) => { progreso.registrar(c.id, rid, n); pintarPestanas(); }, notaInicial: progreso.nota(c.id, r.id), escena }));
  let iReto = 0;
  function pintarPestanas() {
    pestanas.replaceChildren(...c.retos.map((r, i) => {
      const b = h('button', { type: 'button', textContent: `Reto ${i + 1}`, className: `${i === iReto ? 'actual' : ''} ${progreso.nota(c.id, r.id) > 0 ? 'hecho' : ''}` });
      b.addEventListener('click', () => mostrarReto(i));
      return b;
    }));
  }
  function mostrarReto(i) {
    iReto = i;
    tarjetas.forEach((t, k) => { if (k === i) { if (!t.isConnected) listaRetos.append(t); } else t.remove(); });
    const conEscena = c.retos[i].tipo === 'manipular';
    secciones.demuestra.classList.toggle('con-escena', conEscena);
    if (conEscena && ETAPAS[etapa].id === 'demuestra') { huecoRetos.replaceChildren(encaje, controles); escena.reposo(); if (!huecoRetos.isConnected) secciones.demuestra.prepend(huecoRetos); } else huecoRetos.remove();
    pintarPestanas(); pintarTex(listaRetos); refrescarPie();
  }

  // --- lectura por latidos
  const { grupos, latidos } = secuencia(c);
  let iLatido = -1, tope = 0;
  const itemsHilo = grupos.map((g) => {
    const b = h('button', { type: 'button' }, h('i'), h('span', { textContent: g.etiqueta }));
    b.addEventListener('click', () => mostrarLatido(g.ultimo));
    const li = h('li', {}, b);
    hilo.append(li);
    return { li, b };
  });
  function mostrarLatido(i) {
    const anterior = iLatido;
    iLatido = i;
    const g = latidos[i].grupo;
    if (anterior >= 0 && latidos[anterior].grupo === g && i === anterior + 1) {
      const antes = new Set(latido.querySelectorAll('*'));
      latidos[i].pintar(latido);
      latido.querySelectorAll('*').forEach((el) => { if (!antes.has(el) && !antes.has(el.parentElement)) el.classList.add('entra'); });
    } else {
      latido.replaceChildren();
      for (let k = grupos[g].primero; k <= i; k++) latidos[k].pintar(latido);
      latido.classList.remove('entra'); void latido.offsetWidth; latido.classList.add('entra');
    }
    pintarTex(latido);
    marco.scrollTop = marco.scrollHeight;
    tope = Math.max(tope, i);
    itemsHilo.forEach(({ li, b }, k) => { li.className = k < g ? 'hecho' : k === g ? 'actual' : ''; b.disabled = grupos[k].primero > tope; });
    itemsHilo[g].li.scrollIntoView?.({ block: 'nearest' });
    refrescarPie();
  }

  // --- etapas
  let etapa = 0;
  ETAPAS.forEach((e, i) => { const b = h('button', { type: 'button', textContent: e.nombre }); b.addEventListener('click', () => irA(i)); raiel.append(h('li', {}, b)); });
  function refrescarPie() {
    const e = ETAPAS[etapa], ultimo = escena.estado().paso >= c.escena.pasos.length - 1;
    let t = e.seguir;
    if (e.id === 'mira' && !ultimo) t = 'Siguiente paso';
    if (e.id === 'entiende' && iLatido < latidos.length - 1) t = 'Seguir';
    if (e.id === 'demuestra' && iReto < c.retos.length - 1) t = 'Siguiente reto';
    seguir.textContent = `${t} →`;
    seguir.hidden = !e.seguir;
    atras.hidden = etapa === 0;
    if (e.id === 'entiende') centro.textContent = `${iLatido + 1} / ${latidos.length}`;
  }
  function aplicarEtapa() {
    const e = ETAPAS[etapa];
    for (const [k, s] of Object.entries(secciones)) s.hidden = k !== e.id;
    [...raiel.children].forEach((li, k) => { li.className = k < etapa ? 'pasada' : k === etapa ? 'actual' : 'futura'; });
    app.dataset.etapa = e.id;
    centro.replaceChildren();
    if (e.id === 'mira') { huecoMira.replaceChildren(encaje, textos); centro.append(escena.barra); }
    if (e.id === 'toca') { huecoToca.replaceChildren(encaje); panelToca.append(controles); controles.append(escena.barra, escena.mandos); escena.reposo(); }
    if (e.id === 'demuestra') mostrarReto(iReto);
    if (e.id === 'entiende' && iLatido < 0) mostrarLatido(0);
    if (e.id === 'llegada') { const g = progreso.grado(c.id, c.retos); nota.textContent = `Tu nota aquí: ${coma(g)}. ${g < 0.7 ? 'Puedes seguir y volver a los retos cuando quieras: nada se bloquea.' : 'Lo tienes.'}`; }
    history.replaceState(null, '', `${location.pathname}?c=${c.id}#${e.id}`);
    // para que la portada te devuelva aquí, a esta misma etapa
    ultimo.registrar({ url: `concepto.html?c=${c.id}#${e.id}`, titulo: c.titulo, detalle: `Libro ${libro.romano} · ${e.nombre}` });
    if (e.id === 'llegada') ultimo.terminar(c.id);
    pintarTex(secciones[e.id]);
    refrescarPie();
  }
  function irA(i) { const j = Math.max(0, Math.min(ETAPAS.length - 1, i)); if (j === etapa && app.dataset.etapa) return; const dir = j < etapa ? 'atras' : 'adelante'; etapa = j; transicion(aplicarEtapa, dir); }
  const adelante = () => {
    const e = ETAPAS[etapa];
    if (e.id === 'mira' && escena.estado().paso < c.escena.pasos.length - 1) { escena.avanzar(); return; }
    if (e.id === 'entiende' && iLatido < latidos.length - 1) { mostrarLatido(iLatido + 1); return; }
    if (e.id === 'demuestra' && iReto < c.retos.length - 1) { mostrarReto(iReto + 1); return; }
    if (e.seguir) irA(etapa + 1); else location.href = destino;
  };
  const retroceder = () => {
    const e = ETAPAS[etapa];
    if (e.id === 'mira' && escena.estado().paso > 0) { escena.retroceder(); return; }
    if (e.id === 'entiende' && iLatido > 0) { mostrarLatido(iLatido - 1); return; }
    if (e.id === 'demuestra' && iReto > 0) { mostrarReto(iReto - 1); return; }
    irA(etapa - 1);
  };
  seguir.addEventListener('click', adelante);
  atras.addEventListener('click', retroceder);
  document.addEventListener('keydown', (ev) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); adelante(); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); retroceder(); }
  });

  const pedido = ETAPAS.findIndex((e) => e.id === location.hash.slice(1));
  etapa = pedido >= 0 ? pedido : new URLSearchParams(location.search).has('paso') ? 1 : 0;
  aplicarEtapa();
  pintarTex(app);
  // las demás paradas se cargan después, para encender la constelación según sus notas
  Promise.all(libro.paradas.map(async (x) => { if (!cargados[x.id]) cargados[x.id] = (await x.carga()).default; })).then(() => {
    const vieja = app.querySelector('.ruta-libro');
    vieja.replaceWith(rutaLibro(libro, c.id, progreso, cargados));
  }).catch(() => {});
  return { escena, irA, leerTodo: () => mostrarLatido(latidos.length - 1), LIBROS };
}
