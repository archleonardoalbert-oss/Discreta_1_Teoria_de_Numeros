// Discreta II · Examen Final 2023-2024, modelo A (foto «PF MD (3).jpg»): preguntas 1 y 2.
import { enlace, taller, NOTA_MD2 } from './md2-comun.js';

export default {
  id: 'md2-final-2023-24-a', titulo: 'Examen Final 2023-24 · modelo A', cabecera: 'Matemática discreta · Examen Final · Curso 2023‑2024',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sea $D$ el conjunto de las MT que dada una entrada en unario computan una salida en unario o no paran, vistas como función de $\\mathbb{N} \\to \\mathbb{N}$ cuando la máquina no para para alguna entrada se considera que la función no es total. Definamos $D_P$ como las máquinas de $D$ tales que cumplen una propiedad $P$, no trivial (existe al menos una función que la cumple y al menos una que no). Demuestre que $D_P$ no es decidible.',
      conceptos: ['11-10-rice', '11-8-reducir', '11-6-parada'],
      pistas: [
        `Es el ${enlace('11-10-rice', 'Teorema de Rice')} contado para funciones: se prueba ${enlace('11-8-reducir', 'reduciendo')} el ${enlace('11-6-parada', 'problema de la parada')} (Libro XI).`,
        'Mira la función que no está definida en ningún punto (la de una máquina que nunca para). O la cumple $P$ o no: elige el caso cómodo.',
        'Si la vacía no cumple $P$, toma una $g$ que sí. Dada $\\langle M, w \\rangle$, fabrica $M\'$ que calcule $g$ solo si $M$ para sobre $w$.',
      ],
      solucion: [
        { texto: 'Sea $\\varnothing$ la función que no está definida en ningún punto. Basta el caso en que $\\varnothing$ no cumple $P$: si la cumple, se trabaja con «no $P$», que tampoco es trivial, y un decisor de $D_P$ daría uno de $D_{\\text{no }P}$ cambiando la respuesta.', porque: 'Los lenguajes decidibles son cerrados por complemento (en $D$).' },
        { texto: 'Como $P$ no es trivial, alguna función $g$ calculada por una máquina $M_g \\in D$ cumple $P$ (y $g \\ne \\varnothing$). Dada $\\langle M, w \\rangle$, construye $M\'$: ante $x$, simula $M$ sobre $w$; si para, ejecuta $M_g$ sobre $x$ y devuelve su salida.', porque: 'Se supone, como en el enunciado, que las funciones de las que habla $P$ son las calculadas por máquinas de $D$.' },
        { texto: 'Si $M$ para sobre $w$, $M\'$ calcula $g$, que cumple $P$. Si no para, $M\'$ no para nunca y calcula $\\varnothing$, que no la cumple. Así $M$ para sobre $w$ si y solo si $M\' \\in D_P$.', porque: 'La simulación de $M$ sobre $w$ no depende de $x$.' },
        { texto: 'Un decisor de $D_P$ decidiría la parada: construir $M\'$ (que es mecánico) y preguntarle. Como la parada no es decidible, $D_P$ tampoco.', porque: 'Reducción desde el problema de la parada.' },
      ],
      respuesta: '$D_P$ no es decidible',
      tecnica: 'El molde de Rice: «simula $M$ sobre $w$ y, si para, compórtate como una máquina que cumple la propiedad». Si la máquina que no para nunca no la cumple, la propiedad delata si $M$ para.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Diseñe una MT que recibe una cadena de $\\{a, b, c\\}^*$ y devuelva una cadena con los caracteres modales (aquellos que aparecen el mayor número de veces).',
      conceptos: ['10-2-anatomia', '10-5-ceros-unos', '10-1-calcular'],
      pistas: [
        `Usa la técnica de ${enlace('10-5-ceros-unos', 'tachar parejas')} (Libro X), con tres letras a la vez.`,
        'Cuenta en paralelo: en cada vuelta tacha una a, una b y una c (las que queden). ¿Qué letras llegan a la última vuelta?',
        'La máquina puede recordar con su estado qué letras ha tachado en la vuelta actual: son 8 posibilidades.',
        '¿Dónde guardar la respuesta? Detrás de la entrada, tras una barra: cada vuelta que tache algo reescribe ahí qué tachó.',
      ],
      solucion: [
        { texto: '<b>La idea.</b> En cada vuelta se tacha una a, una b y una c (las que queden). Una letra con $k$ apariciones se puede tachar en las vueltas $1, \\ldots, k$, así que las modales son las que se tachan en la última vuelta en la que se tacha algo.', porque: 'El máximo de apariciones es el número de vueltas útiles.' },
        { texto: '<b>Una vuelta.</b> El estado $s_S$ recuerda el conjunto $S$ de letras ya tachadas en esta vuelta (8 estados). Al leer una letra que no está en $S$, la cambia por $X$ y pasa a $s_{S \\cup \\{\\ell\\}}$; las demás letras y las $X$ las salta.', porque: 'El estado es la memoria finita de la máquina.' },
        { texto: '<b>Apuntar.</b> Al llegar a la barra (o al blanco, la primera vez, donde la escribe) con $S \\ne \\varnothing$, escribe detrás las letras de $S$ en orden alfabético, borra lo que quede del apunte anterior y vuelve al principio.', porque: 'El apunte siempre es el $S$ de la última vuelta útil.' },
        { texto: '<b>Terminar.</b> Si una vuelta llega a la barra con $S = \\varnothing$, ya no quedan letras: borra la barra y todas las $X$ y para. En la cinta queda solo el apunte: los caracteres modales. La máquina tiene 20 estados.', porque: 'Una vuelta sin tachar nada indica que la anterior era la última útil.' },
      ],
      respuesta: `Una máquina de 20 estados, comprobada con las 1093 cadenas de largo ≤ 6. ${taller('ex-modales', 'Ábrela en el taller ▸')}`,
      tecnica: 'Para comparar cuántas veces aparece cada símbolo, táchalos en paralelo, uno de cada por vuelta: el que dura más vueltas es el que más aparece.',
    },
  ],
};
