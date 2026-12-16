// Las reglas que cumple toda pregunta de examen. Devuelve la lista de problemas (vacía si todo está bien).
// Puro: lo usan la página (para avisar en desarrollo) y los tests.
const CONTROL = /[\x00-\x08\x0b\x0c\x0e-\x1f]/;

export function validarExamen(ex) {
  const fallos = [];
  if (!ex?.preguntas?.length) return ['el examen no tiene preguntas'];
  const ids = new Set();
  ex.preguntas.forEach((p, i) => {
    const id = p.id ?? `#${i + 1}`;
    if (ids.has(id)) fallos.push(`${id}: id repetido`);
    ids.add(id);
    if (ex.numeracionOriginal ? !(p.numero > (ex.preguntas[i - 1]?.numero ?? 0)) : p.numero !== i + 1) fallos.push(`${id}: la numeración salta (${p.numero} en la posición ${i + 1})`);
    if (!p.enunciado) fallos.push(`${id}: sin enunciado`);
    if (!p.conceptos?.length) fallos.push(`${id}: sin conceptos del curso`);
    if ((p.pistas?.length ?? 0) < 2) fallos.push(`${id}: hacen falta al menos 2 pistas`);
    if (!p.solucion?.length) fallos.push(`${id}: sin solución`);
    if (p.animacion && p.solucion && p.animacion.pasos.length !== p.solucion.length) fallos.push(`${id}: la animación tiene ${p.animacion.pasos.length} pasos y la solución ${p.solucion.length}`);
    for (const esc of [p.visualizar, p.animacion]) if (esc && !esc.pasos.every((x) => x.texto)) fallos.push(`${id}: hay un paso de escena sin texto`);
    const textos = [p.enunciado, ...(p.pistas ?? []), p.respuesta, p.tecnica, ...(p.solucion ?? []).flatMap((s) => [s.texto, s.porque]),
      ...[p.visualizar, p.animacion].flatMap((e) => (e ? e.pasos.map((x) => x.texto) : []))].filter(Boolean);
    if (textos.some((t) => CONTROL.test(t))) fallos.push(`${id}: carácter de control`);
  });
  return fallos;
}
