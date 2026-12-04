// Color con significado fijo en toda la combinatoria. Las fórmulas KaTeX usan los mismos.
export const VIOLETA = [180, 140, 255]; // los objetos: personas, elementos
export const CIAN = [95, 212, 232];     // las posiciones o cargos: el orden
export const ORO = [244, 211, 69];      // lo que se cuenta, el resultado
export const ROSA = [255, 126, 182];    // lo que se tacha o se resta
export const ROJO = [255, 93, 93];      // lo prohibido, el contraejemplo
export const GRIS = [122, 130, 160];    // la estructura
export const BLANCO = [238, 242, 255];
export const TEXTO = [223, 228, 245];
export const TENUE = [42, 49, 80];

export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Para el texto: los mismos colores en CSS. */
export const css = (c) => `rgb(${c.map((v) => v | 0).join(',')})`;
