// Puente con el contenido ya transcrito de las Conferencias 1 a 6 (copiado de los libros viejos en tn/N/): el texto
// literal, las demostraciones con sus marcas de corregido y añadido, las técnicas y las clases prácticas, convertidos
// al formato de las paradas nuevas. Las escenas, la idea, el ejemplo y los retos se escriben en cada parada.
import L1 from './1/contenido.js';
import L2 from './2/contenido.js';
import L3 from './3/contenido.js';
import L4 from './4/contenido.js';
import L5 from './5/contenido.js';
import P1 from './1/practica.js';
import P2 from './2/practica.js';
import P3 from './3/practica.js';
import P4 from './4/practica.js';
import P5 from './5/practica.js';

const LIBROS = { 1: L1, 2: L2, 3: L3, 4: L4, 5: L5 };
const PRACTICAS = { 1: P1, 2: P2, 3: P3, 4: P4, 5: P5 };
const TIPO = { DEF: 'Definición', TEO: 'Teorema', LEMA: 'Lema', COR: 'Corolario', PROP: 'Proposición', PRIN: 'Principio', EJ: 'Ejemplo', MET: 'Método' };
/** En el Libro V, desde el inverso todo viene de la Conferencia 6. */
const DESDE_CONF6 = 'def-inverso';

export function elemento(n, id) {
  const e = LIBROS[n].elementos.find((x) => x.id === id);
  if (!e) throw new Error(`No existe el elemento ${n}/${id}`);
  return e;
}
export const idsDe = (n) => LIBROS[n].elementos.map((e) => e.id);
function fuente(n, id) {
  if (n !== 5) return `Conferencia ${n}`;
  const ids = idsDe(5);
  return ids.indexOf(id) >= ids.indexOf(DESDE_CONF6) ? 'Conferencia 6' : 'Conferencia 5';
}
const marcar = (p) => (p.marca === 'añadido' ? `<span class="anadido">${p.texto}</span>` : p.marca === 'corregido' ? `<span class="corregido" title="Corregido respecto al PDF de la conferencia">${p.texto}</span>` : p.texto);

/** Los bloques formales de unos elementos: su enunciado literal y, si la tiene, su demostración paso a paso. */
export function formales(n, ids) {
  return ids.flatMap((id) => {
    const e = elemento(n, id), f = fuente(n, id), out = [{ tipo: 'formal', fuente: f, titulo: `${TIPO[e.tipo] ?? e.tipo}: ${e.nombre}`, tex: e.enunciado }];
    if (e.pasos?.length) {
      out.push({
        tipo: 'demo', fuente: e.pasosAñadidos ? null : f, titulo: e.nombre,
        plan: e.pasosAñadidos ? '<span class="anadido">Estos pasos no están en la conferencia: cuentan la idea del enunciado.</span>' : e.explicacion ?? null,
        pasos: e.pasos.map((p) => ({ texto: marcar(p) })),
      });
    }
    return out;
  });
}

/** Las técnicas («lo que te llevas») de unos elementos, sin repetir títulos, como mucho `max`. */
export function tecnicas(n, ids, max = 6) {
  const vistas = new Set(), out = [];
  for (const id of ids) for (const c of elemento(n, id).claves ?? []) {
    if (vistas.has(c.idea) || out.length >= max) continue;
    vistas.add(c.idea); out.push({ titulo: c.idea, texto: c.texto });
  }
  return out;
}

/**
 * La clase práctica vieja en el formato nuevo: cada parte de un ejercicio es un ejercicio. `mapa` traduce cada
 * elemento viejo ('l:e', p. ej. '1:teo-division') a la parada nueva que lo contiene.
 */
export function practica(n, mapa) {
  const P = PRACTICAS[n], ejercicios = [];
  for (const ej of P.ejercicios) {
    const varias = ej.partes.length > 1;
    ej.partes.forEach((parte, i) => {
      const concepto = parte.pistas?.find((p) => p.tipo === 'concepto'), enlace = concepto?.enlaces?.[0];
      const parada = enlace ? mapa[`${enlace.l}:${enlace.e}`] : null;
      // El «planteamiento» viejo eran leyendas de una escena del motor retirado: no son pasos del razonamiento.
      const enunciado = (varias ? `${ej.enunciado}<p class="parte-ej"><b>Ahora, ${parte.etiqueta ?? ''}</b> ${parte.enunciado}</p>` : ej.enunciado) + (ej.nota ? `<p class="nota-ej">${ej.nota}</p>` : '');
      const ap = parte.aprendes;
      ejercicios.push({
        id: varias ? `${ej.id}-${parte.id}` : ej.id, numero: ej.numero, corto: varias ? `${ej.numero}${(parte.etiqueta ?? parte.id).replace(/[()]/g, '')}` : String(ej.numero),
        titulo: ej.nombre, concepto: ej.sinConcepto ? null : parada, pistaConcepto: concepto?.texto ?? null,
        enunciado: ej.marcaEnunciado ? `<span class="corregido" title="Corregido respecto al PDF de la clase práctica">${enunciado}</span>` : enunciado,
        pistas: (parte.pistas ?? []).filter((p) => p !== concepto).map((p) => p.texto),
        solucion: (parte.solucion?.pasos ?? []).map((p) => ({ texto: marcar(p) })),
        tecnica: ap ? `${ap.resultado}${(ap.ideas ?? []).map((x) => `<br><b>${x.idea}.</b> ${x.texto}`).join('')}` : null,
      });
    });
  }
  return { fecha: `Clase práctica ${n} · ${P.fecha}`, intro: 'Los ejercicios de la clase práctica, uno cada vez. La primera pista te lleva a la parada de la conferencia que hace falta; luego vienen la estrategia y los desbloqueos.', ejercicios };
}
