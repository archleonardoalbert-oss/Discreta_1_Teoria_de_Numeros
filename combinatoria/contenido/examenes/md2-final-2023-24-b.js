// Discreta II · Examen Final 2023-2024, modelo B (foto «PF MD (5).jpg»): preguntas 1 y 3.
import { enlace, taller, NOTA_MD2 } from './md2-comun.js';

export default {
  id: 'md2-final-2023-24-b', titulo: 'Examen Final 2023-24 · modelo B', cabecera: 'Matemática discreta · Examen Final · Curso 2023‑2024',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Construya una MT que reciba un número $n$ en unario y devuelva $2^n$ en unario.',
      conceptos: ['10-1-calcular', '10-8-sumar', '10-5-ceros-unos'],
      pistas: [
        `Repasa ${enlace('10-8-sumar', 'sumar en unario')} y ${enlace('10-5-ceros-unos', 'tachar parejas')} (Libro X).`,
        '$2^n$ es duplicar $n$ veces partiendo de 1. Separa la entrada del resultado con una barra.',
        'Duplicar un bloque en unario: por cada 1 del bloque, márcalo y añade una marca al final. Al acabar, todo vuelve a ser 1.',
      ],
      solucion: [
        { texto: '<b>Preparar.</b> Al final de la entrada escribe una barra y un 1: el bloque de la derecha vale $2^0 = 1$.', porque: 'Se empieza en $2^0$.' },
        { texto: '<b>Duplicar.</b> Mientras quede un 1 sin tachar a la izquierda de la barra, lo tacha con $X$ y duplica el bloque: marca cada 1 del bloque con $Y$ y por cada uno escribe una $Z$ al final; luego cambia las $Y$ y las $Z$ por 1.', porque: 'Cada $Y$ deja una $Z$: el bloque pasa de $m$ a $2m$ unos.' },
        { texto: '<b>Terminar.</b> Cuando no quedan unos sin tachar, borra la barra y las $X$: queda el bloque, con $2^n$ unos. La máquina tiene 12 estados.', porque: 'Se ha duplicado exactamente $n$ veces.' },
      ],
      respuesta: `Una máquina de 12 estados, comprobada para $n = 0, \\ldots, 8$. ${taller('ex-potencia-2', 'Ábrela en el taller ▸')}`,
      tecnica: 'Una potencia se construye repitiendo una operación más simple: aquí, duplicar un bloque tantas veces como unos tenga la entrada.',
    },
    {
      id: 'p2', numero: 3,
      enunciado: 'Se dice que una MT ($A$) es <i>pedantic</i> sobre una entrada ($x$) si para todo par de índices $(i, j)$ de la cinta modificados durante la ejecución de $A$ con $x$ como entrada son también modificados todos los índices entre $i$ y $j$. Pruebe que <i>pedantic</i> es no decidible.',
      conceptos: ['11-8-reducir', '11-6-parada', '11-3-universal'],
      pistas: [
        `Se ${enlace('11-8-reducir', 'reduce')} el ${enlace('11-6-parada', 'problema de la parada')} (Libro XI): dada $\\langle M, w \\rangle$, fabrica $M\'$ que sea <i>pedantic</i> justo cuando $M$ para sobre $w$.`,
        'Cuando una máquina reescribe cada casilla que visita, las casillas modificadas forman un intervalo: el cabezal no salta.',
        'Deja una casilla sin tocar (un «hueco») y rellénala solo si la simulación de $M$ sobre $w$ termina.',
      ],
      solucion: [
        { texto: '«Modificar» una casilla es escribir en ella un símbolo distinto. Dada $\\langle M, w \\rangle$, construye $M\'$: ignora su entrada, modifica la casilla 0, se mueve a la casilla 2 sin tocar la 1, y desde la 2 escribe $w$ y simula $M$ sobre $w$, cambiando cada casilla que visita por una versión marcada de su símbolo y sin pasar nunca a la izquierda de la 2.', porque: 'Con símbolos marcados, toda casilla visitada queda modificada.' },
        { texto: 'Las casillas modificadas por la simulación forman un intervalo que empieza en la 2: el cabezal se mueve de una en una. Si $M$ para sobre $w$, $M\'$ va a la casilla 1, la modifica y para. Las modificadas son la 0, la 1 y un intervalo desde la 2: <i>pedantic</i>.', porque: 'Un camino de un paso cada vez no deja huecos.' },
        { texto: 'Si $M$ no para sobre $w$, la casilla 1 nunca se modifica, pero la 0 y la 2 sí: no es <i>pedantic</i>. Así, $M$ para sobre $w$ si y solo si $M\'$ es <i>pedantic</i> sobre cualquier entrada.', porque: 'El par $(0, 2)$ tiene en medio la 1, sin modificar.' },
        { texto: 'Un decisor de <i>pedantic</i> decidiría la parada: construir $M\'$ y preguntarle. Imposible, así que <i>pedantic</i> no es decidible.', porque: 'El problema de la parada no es decidible.' },
      ],
      respuesta: '<i>pedantic</i> no es decidible',
      tecnica: 'Para una propiedad de «cómo se ejecuta» la máquina, deja un testigo pendiente (aquí, la casilla 1) que solo se cumple si una simulación de $M$ sobre $w$ termina.',
    },
  ],
};
