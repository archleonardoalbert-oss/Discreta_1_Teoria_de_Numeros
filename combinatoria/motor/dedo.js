// Lo que cambia cuando se usa el curso con el dedo en vez de con el ratón: las palabras y la puntería.

export const conDedo = () => matchMedia('(pointer: coarse)').matches;

/** «Haz clic en el 7» → «Toca el 7». */
export const palabrasDeDedo = (html) => html
  .replace(/([Hh])az clic en alguien/g, (_, h) => (h === 'H' ? 'Toca a alguien' : 'toca a alguien'))
  .replace(/([Hh])az clic en /g, (_, h) => (h === 'H' ? 'Toca ' : 'toca '))
  .replace(/([Hh])az clic/g, (_, h) => (h === 'H' ? 'Toca' : 'toca'))
  .replace(/\bhacer clic/g, 'tocar').replace(/\bhaciendo clic/g, 'tocando')
  .replace(/\bcada clic\b/g, 'cada toque').replace(/\bdoble clic\b/g, 'doble toque').replace(/\bDoble clic\b/g, 'Doble toque')
  .replace(/\bclic\b/g, 'toque').replace(/\bel ratón\b/g, 'el dedo');

/** El texto tal cual con ratón, o con las palabras del dedo en una pantalla táctil. */
export const texto = (html) => (html && conDedo() ? palabrasDeDedo(html) : html);

/** Un cuarto de vuelta a la derecha: pasa de la fracción de la caja en pantalla a la fracción dentro del lienzo. */
export const fraccion = (u, v, girada) => (girada ? [v, 1 - u] : [u, v]);

/** Puntos donde probar cuando el dedo no acierta de lleno: el propio, y luego anillos cada vez más lejos hasta `r`. */
export function alrededor(x, y, r, W, H) {
  const P = [[x, y]];
  for (const f of [0.35, 0.65, 1]) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, q = [x + r * f * Math.cos(a), y + r * f * Math.sin(a)];
    if (q[0] >= 0 && q[0] <= W && q[1] >= 0 && q[1] <= H) P.push(q);
  }
  return P;
}

/** Deja en `--teclado` lo que tapa el teclado del teléfono, para que lo pegado abajo suba con él. */
export function vigilarTeclado() {
  const v = globalThis.visualViewport; if (!v || !conDedo()) return;
  const medir = () => { const tapa = v.scale > 1.01 ? 0 : Math.max(0, innerHeight - v.height - v.offsetTop); document.documentElement.style.setProperty('--teclado', `${Math.round(tapa)}px`); };
  v.addEventListener('resize', medir); v.addEventListener('scroll', medir);
}
