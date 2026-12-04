// Los enlaces antiguos de Teoría de Números (libro.html, elemento.html, ejercicio.html) llevan al motor nuevo.
import { MAPA } from '../combinatoria/contenido/tn/grupos.js';

/** URL nueva (relativa a la raíz) para la página antigua `pagina` con sus parámetros. */
export async function destino(pagina, q) {
  const l = q.get('l');
  if (!/^[1-5]$/.test(l ?? '')) return 'index.html';
  if (pagina === 'elemento') { const c = MAPA[`${l}:${q.get('e')}`]; return c ? `combinatoria/concepto.html?c=${c}` : `combinatoria/libro.html?l=${l}`; }
  if (pagina === 'ejercicio') {
    const x = q.get('x'), { default: cp } = await import(`../combinatoria/contenido/${l}/practica.js`);
    const nuevo = cp.ejercicios.find((e) => e.id === x) ?? cp.ejercicios.find((e) => e.id.startsWith(`${x}-`));
    return `combinatoria/practica.html?l=${l}${nuevo ? `#${nuevo.id}` : ''}`;
  }
  return `combinatoria/libro.html?l=${l}`;
}

/** Para las páginas antiguas: reemplaza la entrada del historial por la nueva. */
export async function redirigir(pagina) { location.replace(await destino(pagina, new URLSearchParams(location.search))); }
