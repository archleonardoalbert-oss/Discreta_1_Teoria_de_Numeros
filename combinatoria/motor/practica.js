// La clase práctica: un ejercicio cada vez. Primero lo intentas; las pistas van de menos a más (la primera recuerda
// qué parada de la conferencia se usa), puedes comprobar un caso concreto y al final ves la solución paso a paso.
import { campoNumero } from './campo-numero.js';
import { crearUltimo } from './ultimo.js';
import { LIBROS, buscarParada, tema } from '../contenido/catalogo.js';
import { crearProgreso, notaReto } from './progreso.js';
import { montarEscena } from './escena.js';
import { escenaEnGrande } from './grande.js';
import { montarSolucion } from './solucion.js';
import { h, leerEntero, pintarTex, tituloEstelar, zonaPistas } from './concepto.js';

const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });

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
    const { entrada, el: campo } = campoNumero({ negativos: ej.comprobar.respuesta < 0, placeholder: 'tu número', enterKeyHint: 'done' });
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
    caja.append(h('div', { className: 'comprobar' }, html('p', ej.comprobar.pregunta, 'comprobar-pregunta'), h('div', { className: 'reto-acciones' }, campo, b), salida));
  }
  if (ej.escena) {
    const zona = h('div', { className: 'escena-lienzo' }), textos = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' });
    const encaje = h('div', { className: 'encaje encaje-practica' }, zona);
    encaje.style.setProperty('--ratio', String(ej.escena.W / ej.escena.H));
    const agrandable = h('div', { className: 'escena-suelta' }, encaje, controles, textos);
    escenaEnGrande(agrandable);
    const det = h('details', { className: 'ver-escena' }, h('summary', { textContent: 'Verlo animado' }), agrandable);
    let montada = null;
    det.addEventListener('toggle', () => { if (det.open && !montada) montada = montarEscena(zona, ej.escena, { textos, controles, teclado: false }); });
    caja.append(det);
  }
  const sol = montarSolucion({ solucion: ej.solucion, animacion: ej.animacion, respuesta: ej.respuesta, tecnica: ej.tecnica, id: ej.id });
  const ver = h('button', { type: 'button', className: 'boton-secundario', textContent: ej.animacion ? 'Ver la solución animada, paso a paso' : 'Ver la solución paso a paso' });
  ver.addEventListener('click', () => { ver.hidden = true; sol.mostrar(); if (innerWidth <= 700) sol.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (!ej.comprobar) { progreso.registrar(clave, ej.id, 0.5); fijar(); } });
  caja.append(ver, sol.el);
  return caja;
}

export async function montarPractica(raiz, numero, { progreso = crearProgreso(), ultimo = crearUltimo() } = {}) {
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
  const mostrar = (i) => { actual = Math.max(0, Math.min(tarjetas.length - 1, i)); hueco.replaceChildren(tarjetas[actual]); pintar(); pintarTex(hueco); history.replaceState(null, '', `${location.pathname}?l=${numero}#${cp.ejercicios[actual].id}`);  ultimo.registrar({ url: `practica.html?l=${numero}#${cp.ejercicios[actual].id}`, titulo: `Clase práctica ${numero}`, detalle: `Libro ${libro.romano} · ejercicio ${cp.ejercicios[actual].corto ?? actual + 1}` }); };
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
