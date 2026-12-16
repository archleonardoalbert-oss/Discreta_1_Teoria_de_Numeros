// Discreta II · Prueba Final, sin fecha, modelo B («PF MD (2).pdf»): preguntas 3 y 5.
import { enlace, taller, NOTA_MD2 } from './md2-comun.js';

/** La construcción de la pregunta 5: M' hace lo mismo que M, lleva la paridad de los pasos en el estado y, si M
 * se detiene tras un número par de transiciones, da una más. Así M' para ⇔ M para, y siempre en número impar. */
export function conParidadImpar(M) {
  const simbolos = new Set(['0', '1', '□']);
  for (const r of M.reglas) { simbolos.add(r.lee); simbolos.add(r.escribe); }
  const estados = new Set([M.inicial, ...M.reglas.flatMap((r) => [r.q, r.a])]);
  const hay = new Set(M.reglas.map((r) => `${r.q}\u0000${r.lee}`));
  const reglas = [];
  for (const r of M.reglas) for (const p of [0, 1]) reglas.push({ q: `${r.q}·${p}`, lee: r.lee, a: `${r.a}·${1 - p}`, escribe: r.escribe, mueve: r.mueve });
  for (const q of estados) for (const s of simbolos) if (!hay.has(`${q}\u0000${s}`)) reglas.push({ q: `${q}·0`, lee: s, a: 'fin', escribe: s, mueve: 0 });
  return { inicial: `${M.inicial}·0`, finales: ['fin'], reglas };
}

export default {
  id: 'md2-final-b', titulo: 'Prueba Final · modelo B', cabecera: 'Prueba Final · Matemática Discreta',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    {
      id: 'p1', numero: 3,
      enunciado: 'Desarrolle una Máquina de Turing que reconozca el lenguaje formado por cadenas de 0s cuya longitud sea una potencia de dos: $L = \\{0^{2^n};\\ n \\ge 1\\}$.',
      conceptos: ['10-5-ceros-unos', '10-7-aceptar', '10-2-anatomia'],
      pistas: [
        `Usa ${enlace('10-5-ceros-unos', 'tachar')} (Libro X): en cada pasada, tacha uno de cada dos ceros.`,
        'Cada pasada divide entre 2 los ceros que quedan. ¿Qué pasa si en alguna pasada quedan un número impar mayor que 1?',
        'Ojo: $n \\ge 1$, así que la cadena <code>0</code> no está en $L$.',
      ],
      solucion: [
        { texto: '<b>Excluir $n = 0$.</b> Primero comprueba que hay al menos dos ceros ($p_0$, $p_1$); si no, rechaza.', porque: '$L$ empieza en $0^2$.' },
        { texto: '<b>Pasadas.</b> En cada pasada recorre la cinta tachando uno de cada dos ceros ($q_2$, $q_3$, $q_4$). El primer cero de todos se cambia por un blanco que marca el borde izquierdo.', porque: 'Tachar alternos divide la cantidad entre 2.' },
        { texto: 'Si al acabar una pasada queda un número impar de ceros mayor que 1, rechaza ($q_4$ llega al blanco); si queda uno solo, acepta ($q_2$ llega al blanco). Si no, vuelve al principio ($q_5$) y repite. La máquina tiene 8 estados.', porque: 'Una potencia de dos se divide entre 2 hasta llegar a 1 sin pasar por impares.' },
      ],
      respuesta: `Una máquina de 8 estados, comprobada con todos los largos de 0 a 130. ${taller('ex-potencias-0', 'Ábrela en el taller ▸')}`,
      tecnica: 'Para reconocer potencias de dos, divide entre 2 en cada pasada tachando alternos y vigila la paridad.',
    },
    {
      id: 'p2', numero: 5,
      enunciado: 'Demuestre que el lenguaje de las tuplas $\\langle M, w \\rangle$ tales que $M$ para con $w$ en una cantidad impar de transiciones es no decidible, siendo $M$ una máquina de Turing y $w$ una cadena.',
      conceptos: ['11-8-reducir', '11-6-parada', '10-2-anatomia'],
      pistas: [
        `Se ${enlace('11-8-reducir', 'reduce')} el ${enlace('11-6-parada', 'problema de la parada')} (Libro XI).`,
        'Dada $M$, fabrica $M\'$ que pare exactamente cuando $M$ para, pero siempre tras un número impar de transiciones.',
        'Duplica los estados para llevar la cuenta de la paridad: $(q, \\text{par})$ y $(q, \\text{impar})$. Si $M$ se detendría con la cuenta par, da una transición más.',
      ],
      solucion: [
        { texto: 'Dada $M$, construye $M\'$ con estados $(q, 0)$ y $(q, 1)$: cada regla $q, s \\to q\', s\', m$ de $M$ da $(q, p), s \\to (q\', 1 - p), s\', m$. Así $M\'$ hace lo mismo que $M$ y su estado dice si lleva un número par o impar de transiciones.', porque: 'Cada transición cambia la paridad.' },
        { texto: 'Donde $M$ no tiene regla (se detiene), $M\'$ en $(q, 1)$ tampoco tiene: para tras un número impar. En $(q, 0)$ añade una regla que no cambia nada y va a un estado de parada: para tras un número impar.', porque: 'Par + 1 = impar.' },
        { texto: 'Así $M$ para sobre $w$ si y solo si $M\'$ para sobre $w$ en una cantidad impar de transiciones. Un decisor de ese lenguaje decidiría la parada, que no es decidible: el lenguaje no lo es.', porque: 'Reducción desde el problema de la parada (comprobada con 400 máquinas al azar).' },
      ],
      respuesta: 'No es decidible',
      tecnica: 'Para una propiedad del número de pasos, guarda en el estado lo que haga falta contar (aquí, la paridad) y corrige al final: la máquina transformada para exactamente cuando la original.',
    },
  ],
};
