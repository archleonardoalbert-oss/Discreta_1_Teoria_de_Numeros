// Macros de KaTeX comunes a todos los libros. Las de color pintan un símbolo con el color de su pieza en el dibujo.
export const MACROS = {
  '\\mcd': '\\operatorname{mcd}',
  '\\mcm': '\\operatorname{mcm}',
  '\\Z': '\\mathbb{Z}',
  '\\N': '\\mathbb{N}',
  '\\cResto': '\\htmlClass{k-rosa}{#1}',
  '\\cSalto': '\\htmlClass{k-cian}{#1}',
  '\\cDado': '\\htmlClass{k-violeta}{#1}',
  '\\cAux': '\\htmlClass{k-violeta}{#1}',
  '\\cRes': '\\htmlClass{k-oro}{#1}',
};
/** Solo se confía en \htmlClass (para los colores). */
export const TRUST = (ctx) => ctx.command === '\\htmlClass';
export const OPCIONES_KATEX = { throwOnError: false, strict: false, macros: MACROS, trust: TRUST };
