// La clase práctica: un ejercicio cada vez. Primero lo intentas; las pistas van de menos a más (la primera recuerda
// qué parada de la conferencia se usa), puedes comprobar un caso concreto y al final ves la solución paso a paso.
import { LIBROS, buscarParada, tema } from '../contenido/catalogo.js';
import { crearProgreso, notaReto } from './progreso.js';
import { montarEscena } from './escena.js';
import { h, leerEntero, pintarTex, tituloEstelar, zonaPistas } from './concepto.js';

const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });
const pasoSol = (p) => h('li', {}, html('div', p.texto, 'texto'), p.porque ? html('div', p.porque, 'porque') : null);

function tarjeta(ej, i, { progreso, clave }) {
  const caja = h('article', { className: 'ejercicio', id: `ej-${ej.id}` });
  const marca = h('span', { className: 'reto-nota' });
  const fijar = () => { const n = progreso.nota(clave, ej.id); marca.textContent = n > 0 ? 'resuelto' : ''; };
  fijar();
  caja.append(h('header', {}, h('span', { className: 'reto-tipo', textContent: `${ej.grupo ?? 'Ejercicio'} ${ej.numero ?? i + 1}` }), marca), html('div', ej.enunciado, 'reto-enunciado'));
  const parada = ej.concepto ? buscarParada(ej.concepto)?.parada : null;
  const pistas = zonaPistas([...(parada ? [`Repasa la parada <a href="concepto.html?c=${parada.id}">${parada.titulo}</a>. ${ej.pistaConcepto ?? ''}`] : []), ...(ej.pistas ?? [])]);
  caja.append(pistas.el);
  let fallos = 0;
  if (ej.comprobar) {
    const salida = h('p', { className: 'reto-salida', ariaLive: 'polite' });
    const entrada = h('input', { type: 'text', inputMode: 'numeric', placeholder: 'tu número', autocomplete: 'off' });
    const b = h('button', { type: 'button', textContent: 'Comprobar' });
    const hacer = () => {
      const v = leerEntero(entrada.value);
      if (v == null) { salida.textContent = 'Escribe un número.'; return; }
      if (v === ej.comprobar.respuesta) { progreso.registrar(clave, ej.id, notaReto(true, pistas.usadas(), fallos)); fijar(); salida.innerHTML = `Correcto. ${ej.comprobar.explicacion ?? ''}`; }
      else { fallos++; salida.innerHTML = 'Aún no. Si tienes una fórmula, sustitúyela con cuidado; si no, cuenta el caso a mano.'; }
      pintarTex(salida);
    };
    b.addEventListener('click', hacer);
    entrada.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') hacer(); });
    caja.append(h('div', { className: 'comprobar' }, html('p', ej.comprobar.pregunta, 'comprobar-pregunta'), h('div', { className: 'reto-acciones' }, entrada, b), salida));
  }
  if (ej.escena) {
    const zona = h('div', { className: 'escena-lienzo' }), textos = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' });
    const encaje = h('div', { className: 'encaje encaje-practica' }, zona);
    encaje.style.setProperty('--ratio', String(ej.escena.W / ej.escena.H));
    const det = h('details', { className: 'ver-escena' }, h('summary', { textContent: 'Verlo animado' }), encaje, controles, textos);
    let montada = null;
    det.addEventListener('toggle', () => { if (det.open && !montada) montada = montarEscena(zona, ej.escena, { textos, controles, teclado: false }); });
    caja.append(det);
  }
  // La solución animada: cada paso del razonamiento tiene su paso en la escena (ej.animacion.pasos[i] ↔ ej.solucion[i]).
  // Tocar un paso lleva la animación a él; avanzar la animación resalta el paso que se está viendo.
  const anim = ej.animacion;
  if (anim && anim.pasos.length !== ej.solucion.length) throw new Error(`${ej.id}: la animación tiene ${anim.pasos.length} pasos y la solución ${ej.solucion.length}`);
  const lista = h('ol', { className: 'razonamiento' }, ej.solucion.map(pasoSol));
  const cola = [ej.respuesta ? h('p', { className: 'respuesta-final', innerHTML: `Respuesta: ${ej.respuesta}` }) : '', ej.tecnica ? html('p', `<b>Lo que te llevas:</b> ${ej.tecnica}`, 'tecnica-ej') : ''];
  let montarAnimacion = null;
  let sol;
  if (anim) {
    const zona = h('div', { className: 'escena-lienzo' }), leyenda = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' });
    const encaje = h('div', { className: 'encaje encaje-practica' }, zona);
    encaje.style.setProperty('--ratio', String(anim.W / anim.H));
    const pista = h('p', { className: 'pista-sincronia', textContent: 'Toca un paso de la solución para verlo; ◀ ▶ recorren la animación.' });
    sol = h('div', { className: 'solucion-ej solucion-sincronizada', hidden: true },
      h('div', { className: 'sol-texto' }, lista, ...cola),
      h('div', { className: 'sol-animacion' }, encaje, leyenda, controles, pista));
    const items = [...lista.children];
    montarAnimacion = () => {
      const marcar = (api) => {
        const i = api.estado().paso;
        items.forEach((li, j) => { li.classList.toggle('actual', j === i); li.classList.toggle('visto', j < i); });
      };
      const api = montarEscena(zona, anim, { textos: leyenda, controles, teclado: false, alCambiar: marcar });
      items.forEach((li, j) => { li.tabIndex = 0; li.addEventListener('click', () => api.irA(j)); li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); api.irA(j); } }); });
      marcar(api);
      return api;
    };
  } else {
    sol = h('div', { className: 'solucion-ej', hidden: true }, lista, ...cola);
  }
  const ver = h('button', { type: 'button', className: 'boton-secundario', textContent: anim ? 'Ver la solución animada, paso a paso' : 'Ver la solución paso a paso' });
  ver.addEventListener('click', () => { sol.hidden = false; ver.hidden = true; pintarTex(sol); if (montarAnimacion) { montarAnimacion(); montarAnimacion = null; } if (!ej.comprobar) { progreso.registrar(clave, ej.id, 0.5); fijar(); } });
  caja.append(ver, sol);
  return caja;
}

export async function montarPractica(raiz, numero, { progreso = crearProgreso() } = {}) {
  const libro = LIBROS.find((l) => l.numero === numero && l.practica);
  if (!libro) { raiz.replaceChildren(h('main', { className: 'mensaje' }, tituloEstelar('Aún no está escrita'), h('a', { className: 'boton-seguir', href: '../index.html', textContent: 'Volver a la biblioteca' }))); return; }
  const cp = (await import(`../contenido/${numero}/practica.js`)).default;
  document.title = `Clase práctica ${numero} · ${tema(libro)}`;
  const clave = `cp${numero}`;
  const tarjetas = cp.ejercicios.map((ej, i) => tarjeta(ej, i, { progreso, clave }));
  const pestanas = h('div', { className: 'pestanas-reto pestanas-practica' }), hueco = h('div', { className: 'hueco-ejercicio' });
  let actual = 0;
  const pintar = () => {
    pestanas.replaceChildren(...cp.ejercicios.map((ej, i) => {
      const b = h('button', { type: 'button', textContent: ej.corto ?? String(i + 1), className: `${i === actual ? 'actual' : ''} ${progreso.nota(clave, ej.id) > 0 ? 'hecho' : ''} ${ej.grupo ? 'grupo-otro' : ''}`, title: ej.titulo ?? '' });
      b.addEventListener('click', () => mostrar(i));
      return b;
    }));
  };
  const mostrar = (i) => { actual = Math.max(0, Math.min(tarjetas.length - 1, i)); hueco.replaceChildren(tarjetas[actual]); pintar(); pintarTex(hueco); history.replaceState(null, '', `${location.pathname}?l=${numero}#${cp.ejercicios[actual].id}`); };
  const ant = h('button', { type: 'button', className: 'boton-atras', textContent: '← Anterior' }), sig = h('button', { type: 'button', className: 'boton-seguir', textContent: 'Siguiente →' });
  ant.addEventListener('click', () => mostrar(actual - 1)); sig.addEventListener('click', () => mostrar(actual + 1));
  raiz.replaceChildren(h('main', { className: 'pagina-practica' },
    h('a', { className: 'volver', href: `libro.html?l=${numero}`, textContent: `← Libro ${libro.romano}` }),
    h('p', { className: 'antetitulo', textContent: cp.fecha }),
    tituloEstelar(`Clase práctica ${numero}`),
    html('p', cp.intro, 'subtitulo'),
    pestanas, hueco, h('footer', { className: 'pie-practica' }, ant, sig)));
  const pedido = cp.ejercicios.findIndex((e) => e.id === location.hash.slice(1));
  mostrar(pedido >= 0 ? pedido : 0);
  return { mostrar };
}
