// El catálogo de retos del taller, ordenado por nivel.
import nivel1 from './nivel1.js';
import nivel2 from './nivel2.js';
import nivel3 from './nivel3.js';
import nivel4 from './nivel4.js';
import nivel5 from './nivel5.js';
import { RETOS_EXAMEN } from './examen.js';

export { RETOS_EXAMEN };

export const RETOS = [...nivel1, ...nivel2, ...nivel3, ...nivel4, ...nivel5];
export const buscarReto = (id) => RETOS.find((r) => r.id === id) ?? RETOS_EXAMEN.find((r) => r.id === id) ?? null;
