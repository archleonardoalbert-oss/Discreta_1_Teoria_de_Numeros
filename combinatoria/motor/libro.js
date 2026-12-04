// Un libro es una constelación: cada estrella es una parada, y brilla más cuanto mejor te salen sus retos.
import { LIBROS } from '../contenido/catalogo.js';
import { crearProgreso } from './progreso.js';
import { h, tituloEstelar } from './concepto.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, ...hijos) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); el.append(...hijos); return el; };

/** Parte un texto en líneas de como mucho `max` caracteres, por palabras. */
function partir(t, max) {
  const out = [];
  for (const w of t.split(' ')) { if (out.length && (out[out.length - 1] + ' ' + w).length <= max) out[out.length - 1] += ' ' + w; else out.push(w); }
  return out;
}

export async function montarLibro(raiz, numero, { progreso = crearProgreso() } = {}) {
  const libro = LIBROS.find((l) => l.numero === numero && l.disponible);
  if (!libro) { raiz.replaceChildren(h('main', { className: 'mensaje' }, tituloEstelar('Aún no está escrito'), h('p', { textContent: 'Este libro llegará en la próxima fase.' }), h('a', { className: 'boton-seguir', href: '../index.html', textContent: 'Volver a la biblioteca' }))); return; }
  document.title = `Libro ${libro.romano} · ${libro.titulo}`;
  const fichas = await Promise.all(libro.paradas.map(async (x) => (await x.carga()).default));
  const W = 1000, H = 440, n = libro.paradas.length;
  const pos = libro.paradas.map((_, i) => [60 + (i * 800) / (n - 1), i % 2 ? 300 : 170]);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'constelacion', role: 'img', 'aria-label': `Las ${n} paradas del libro` });
  // el camino: líneas finas de estrella a estrella, que se trazan al entrar
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [pos[i], pos[i + 1]];
    const l = s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'tramo' });
    l.style.setProperty('--i', String(i));
    svg.append(l);
  }
  // la estrella de la práctica va en la fila contraria a la última parada, para que sus rótulos no choquen
  const cp = n % 2 === 0 ? [950, 120] : [950, 400];
  if (libro.practica) svg.append(s('line', { x1: pos[n - 1][0], y1: pos[n - 1][1], x2: cp[0], y2: cp[1], class: 'tramo practica' }));
  libro.paradas.forEach((x, i) => {
    const g = progreso.grado(x.id, fichas[i].retos), [cx, cy] = pos[i];
    const a = s('a', { href: `concepto.html?c=${x.id}`, class: `estrella${g > 0 ? ' encendida' : ''}` });
    a.style.setProperty('--g', String(g)); a.style.setProperty('--i', String(i));
    const abajo = i % 2 === 1, lineas = partir(x.resumen, 27);
    const yN = abajo ? cy + 52 : cy - 44 - 16 * lineas.length;
    const res = s('text', { x: cx, y: yN + 20, class: 'resumen' });
    lineas.forEach((t, k) => res.append(s('tspan', { x: cx, dy: k ? 16 : 0 }, t)));
    a.append(s('circle', { cx, cy, r: 26, class: 'halo' }), s('circle', { cx, cy, r: 9 + 5 * g, class: 'nucleo' }),
      s('text', { x: cx, y: cy - 4, class: 'num' }, String(i + 1)),
      s('text', { x: cx, y: yN, class: 'nombre' }, x.titulo), res);
    svg.append(a);
  });
  if (libro.practica) {
    const a = s('a', { href: `practica.html?l=${libro.numero}`, class: 'estrella practica' });
    a.append(s('circle', { cx: cp[0], cy: cp[1], r: 30, class: 'halo' }), s('circle', { cx: cp[0], cy: cp[1], r: 15, class: 'nucleo' }),
      s('text', { x: cp[0], y: cp[1] - 44, class: 'nombre' }, `Clase práctica ${libro.numero}`));
    svg.append(a);
  }
  const primera = libro.paradas[0];
  raiz.replaceChildren(h('main', { className: 'pagina-libro' },
    h('a', { className: 'volver', href: '../index.html', textContent: '← Biblioteca' }),
    h('p', { className: 'antetitulo', textContent: `Libro ${libro.romano} · ${libro.conferencia}` }),
    tituloEstelar(libro.titulo),
    h('p', { className: 'subtitulo', textContent: 'Cada estrella es una parada. Se enciende cuando superas sus retos; no se bloquea nada.' }),
    svg,
    h('div', { className: 'acciones-libro' }, h('a', { className: 'boton-seguir', href: `concepto.html?c=${primera.id}`, textContent: `Empezar: ${primera.titulo} →` }),
      libro.practica ? h('a', { className: 'boton-secundario', href: `practica.html?l=${libro.numero}`, textContent: `Clase práctica ${libro.numero}` }) : '')));
}
