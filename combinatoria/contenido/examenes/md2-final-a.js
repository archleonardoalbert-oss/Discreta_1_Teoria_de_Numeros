// Discreta II · Prueba Final, sin fecha, modelo A («PF MD (1).pdf»): preguntas 4 y 5.
import { enlace, taller, NOTA_MD2 } from './md2-comun.js';

export default {
  id: 'md2-final-a', titulo: 'Prueba Final · modelo A', cabecera: 'Prueba Final · Matemática Discreta',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    {
      id: 'p1', numero: 4,
      enunciado: 'Diseñar una máquina de Turing que al serle introducida una sucesión finita de «1», escritos en casillas contiguas, y con el cabezal sobre el primero de ellos, devuelva la sucesión de «1» y otra sucesión a su derecha con el doble de «1» que la de partida, estando ambas sucesiones separadas por el símbolo <code>$</code>.',
      conceptos: ['10-1-calcular', '10-8-sumar', '10-2-anatomia'],
      pistas: [
        `Repasa ${enlace('10-8-sumar', 'sumar en unario')} (Libro X): se trata de copiar, dos veces cada 1.`,
        'Escribe primero el <code>$</code> al final de la sucesión.',
        'Por cada 1 de la izquierda, tachado para no contarlo dos veces, añade dos unos al final. Al terminar, destacha.',
      ],
      solucion: [
        { texto: '<b>El separador.</b> El cabezal avanza por los unos y escribe <code>$</code> en el primer blanco.', porque: 'La sucesión original queda a la izquierda del <code>$</code>.' },
        { texto: '<b>Copiar doble.</b> Vuelve al principio y busca el primer 1 sin tachar; lo cambia por $X$, corre hasta el final de la cinta y escribe dos unos. Repite.', porque: 'Cada 1 de la izquierda aporta dos a la derecha: $2n$ en total.' },
        { texto: '<b>Terminar.</b> Si al buscar llega al <code>$</code> sin encontrar un 1, vuelve hacia la izquierda cambiando cada $X$ por 1 y para. La máquina tiene 7 estados.', porque: 'La sucesión original queda como estaba.' },
      ],
      respuesta: `Una máquina de 7 estados, comprobada para $n = 0, \\ldots, 40$. ${taller('ex-doble-dolar', 'Ábrela en el taller ▸')}`,
      tecnica: 'Para copiar en unario con un factor $k$: tacha un símbolo del original, escribe $k$ al final y repite; al acabar, destacha.',
    },
    {
      id: 'p2', numero: 5,
      enunciado: 'Durante la exposición de cierta tesis, una de las preguntas iba enfocada a cómo crear problemas. Luego de enunciada la respuesta del estudiante el profesor A pregunta: existe alguna forma de identificar si dos problemas generados son iguales, a lo que automáticamente el profesor B responde esto es indecidible. Ayude al estudiante a comprender la respuesta del profesor B. Demuestre que el lenguaje $EQ_{TM}$ es indecidible. $$EQ_{TM} = \\{\\langle M_1, M_2 \\rangle : L(M_1) = L(M_2)\\}$$',
      conceptos: ['11-9-mapeo', '11-8-reducir', '11-10-rice'],
      pistas: [
        `En ${enlace('11-9-mapeo', 'Vacío y mapeo')} (Libro XI) se ve que no se puede decidir si una máquina acepta el lenguaje vacío.`,
        'Saber si $L(M) = \\varnothing$ es un caso particular de comparar dos lenguajes. ¿Con qué máquina comparas $M$?',
        'Usa una máquina $M_\\varnothing$ que rechaza todo.',
      ],
      solucion: [
        { texto: 'Para el estudiante: un «problema» es un lenguaje y una máquina lo describe. Preguntar si dos problemas son iguales es preguntar si $L(M_1) = L(M_2)$, y eso es $EQ_{TM}$.', porque: 'Es la traducción de la pregunta del profesor A.' },
        { texto: 'Sea $M_\\varnothing$ una máquina que rechaza todas las entradas: $L(M_\\varnothing) = \\varnothing$. Entonces $L(M) = \\varnothing$ si y solo si $\\langle M, M_\\varnothing \\rangle \\in EQ_{TM}$.', porque: 'Dos lenguajes son iguales a $\\varnothing$ a la vez.' },
        { texto: 'Si $EQ_{TM}$ fuera decidible, decidiría si $L(M) = \\varnothing$: basta preguntarle por $\\langle M, M_\\varnothing \\rangle$. Pero el problema del vacío no es decidible, así que $EQ_{TM}$ tampoco.', porque: 'Reducción desde el problema del vacío ($E_{TM}$).' },
      ],
      respuesta: '$EQ_{TM}$ no es decidible',
      tecnica: 'Para probar que un problema «general» es indecidible, busca uno indecidible que sea un caso particular suyo: aquí, comparar con la máquina que lo rechaza todo.',
    },
  ],
};
