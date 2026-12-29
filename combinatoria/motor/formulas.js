// Dibuja con KaTeX las fórmulas de un trozo de página y pega a cada una los signos que la tocan: sin esto, en una línea
// estrecha «…te lleva a su x.» deja el punto solo al empezar la línea siguiente.
import { OPCIONES_KATEX } from './macros.js';

const CIERRA = /^[.,;:!?)\]»”…%-]+/, ABRE = /[(\[«“¿¡]+$/;
const signo = (t) => { const s = document.createElement('span'); s.className = 'signo-pegado'; s.textContent = t; return s; };

const EN_LINEA = /^(SPAN|B|I|EM|STRONG|A|SMALL)$/;
/** El texto pegado a la fórmula por un lado, saliendo de los <span> o <b> que la envuelven a ella sola. */
function vecino(f, el, lado) {
  let n = f;
  while (!n[lado] && n.parentElement !== el && EN_LINEA.test(n.parentElement?.tagName)) n = n.parentElement;
  return n[lado]?.nodeType === 3 ? n[lado] : null;
}

export function pegarSignos(el) {
  for (const f of el.querySelectorAll('.katex')) {
    const bases = f.closest('.katex-display') ? [] : f.querySelectorAll('.katex-html > .katex-base');
    if (!bases.length) continue;
    const sig = vecino(f, el, 'nextSibling'), ant = vecino(f, el, 'previousSibling'), c = sig?.data.match(CIERRA), a = ant?.data.match(ABRE);
    if (c) { bases[bases.length - 1].append(signo(c[0])); sig.data = sig.data.slice(c[0].length); }
    if (a) { bases[0].prepend(signo(a[0])); ant.data = ant.data.slice(0, -a[0].length); }
  }
}

/** KaTeX no parte una lista tras sus comas y en un teléfono «2, 3, 5, 7…» se sale de la pantalla: aquí se le da permiso,
 *  pero nunca dentro de unos paréntesis, para que una pareja o una terna no quede a medias. */
export function cortesDeLista(tex) {
  if (/\\begin|\\left/.test(tex)) return tex;
  const comas = []; let llaves = 0, parentesis = 0, todas = 0;
  for (let i = 0; i < tex.length; i++) { const c = tex[i];
    if (c === '\\') i++; // «\{», «\,»… no abren ni separan nada
    else if (c === '{') llaves++; else if (c === '}') llaves--;
    else if (llaves) continue;
    else if (c === '(' || c === '[') parentesis++; else if (c === ')' || c === ']') parentesis--;
    else if (c === ',') { todas++; if (!parentesis) comas.push(i); } }
  if (todas < 4) return tex;
  return comas.reduceRight((t, i) => `${t.slice(0, i + 1)}\\allowbreak ${t.slice(i + 1)}`, tex);
}

export function dibujarFormulas(el, opciones) {
  window.renderMathInElement?.(el, { ...(opciones ?? { ...OPCIONES_KATEX, macros: { ...OPCIONES_KATEX.macros } }), preProcess: cortesDeLista });
  pegarSignos(el);
}
