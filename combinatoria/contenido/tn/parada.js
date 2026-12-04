// Lo que una parada de Teoría de Números toma del contenido transcrito: sus bloques formales y sus técnicas.
import { formales, tecnicas } from './adaptar.js';
import { GRUPOS } from './grupos.js';

export function deParada(id) {
  const [n, ids] = GRUPOS[id];
  return { formales: formales(n, ids), tecnicas: tecnicas(n, ids) };
}
