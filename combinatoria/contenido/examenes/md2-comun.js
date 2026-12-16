// Piezas comunes de las preguntas de computabilidad de Discreta II.
export const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
export const taller = (id, t) => `<a class="enlace-taller" href="maquina.html?r=${id}&ref=1">${t}</a>`;
export const corregido = (t, original) => `<span class="corregido" title="En el original: ${original}">${t}</span>`;
export const NOTA_MD2 = 'Examen de Discreta II: aquí están solo sus preguntas de máquinas de Turing y computabilidad, con su número original. Las demás (grafos, lenguajes regulares, funciones recursivas primitivas) son temas que esta biblioteca no trata.';

/** Pregunta: x² no es decidible (sale en el 2.º Intrasemestral y en el Extraordinario de 2023-24). */
export const preguntaCuadrado = (numero, enunciado) => ({
  id: `p${numero}`, numero, enunciado,
  conceptos: ['11-10-rice', '11-8-reducir', '11-6-parada'],
  pistas: [
    `Es un caso del ${enlace('11-10-rice', 'Teorema de Rice')}; también se puede ${enlace('11-8-reducir', 'reducir')} directamente desde el ${enlace('11-6-parada', 'problema de la parada')} (Libro XI).`,
    'Pertenecer a $L$ depende solo de qué función calcula la máquina, no de cómo. ¿Hay máquinas dentro y fuera de $L$?',
    'Para la reducción: dada $\\langle M, w \\rangle$, fabrica $M\'$ que primero simule $M$ sobre $w$ y, si para, calcule $x^2$.',
  ],
  solucion: [
    { texto: 'Supón que $L$ es decidible con un decisor $D$. Dada $\\langle M, w \\rangle$, construye $M\'$: ante una entrada $x$, simula $M$ sobre $w$; si esa simulación para, calcula $x^2$ y lo deja en la cinta.', porque: 'La máquina universal permite simular $M$ sobre $w$ dentro de $M\'$.' },
    { texto: 'Si $M$ para sobre $w$, $M\'$ calcula $x^2$ para todo $x$: $\\langle M\' \\rangle \\in L$. Si no para, $M\'$ no para con ninguna entrada: $\\langle M\' \\rangle \\notin L$.', porque: 'La simulación de $M$ sobre $w$ no depende de $x$.' },
    { texto: 'Entonces «construir $M\'$ y preguntar a $D$» decidiría si $M$ para sobre $w$, lo que es imposible. Por tanto $L$ no es decidible.', porque: 'El problema de la parada no es decidible.' },
  ],
  respuesta: '$L$ no es decidible',
  tecnica: 'Si una propiedad depende solo de lo que calcula la máquina y no es trivial, es indecidible: fabrica una máquina que primero simule $M$ sobre $w$ y después se comporte como una que cumple la propiedad.',
});

/** Pregunta: de una f total computable, un decisor de su gráfica (2.º Intrasemestral y Extraordinario de 2023-24). */
export const preguntaGrafica = (numero, enunciado) => ({
  id: `p${numero}`, numero, enunciado,
  conceptos: ['11-4-decidir', '10-6-otra-maquina', '11-1-church-turing'],
  pistas: [
    `Repasa qué significa ${enlace('11-4-decidir', 'decidir')} y cómo una máquina puede ${enlace('10-6-otra-maquina', 'usar otra máquina')} (Libros X y XI).`,
    '¿Qué ventaja da que $f$ sea total? Ejecutar la máquina de $f$ sobre $x$, ¿termina siempre?',
    'Con $f(x)$ ya en la cinta, solo queda compararlo con $y$.',
  ],
  solucion: [
    { texto: 'Sea $M_f$ la máquina que calcula $f$. Construye $N$: ante $(x, y)$, ejecuta $M_f$ sobre $x$ en otra zona de la cinta (o en una segunda cinta, que se simula con una).', porque: 'Una máquina puede llevar dentro a otra, y varias cintas equivalen a una.' },
    { texto: 'Como $f$ es total, $M_f$ para con toda entrada: $N$ siempre obtiene $f(x)$.', porque: 'Total: definida en todo $\\mathbb{N}$, es decir, $M_f$ para siempre.' },
    { texto: '$N$ compara $f(x)$ con $y$ símbolo a símbolo: si coinciden, pasa a un estado final; si no, para en uno que no lo es. $N$ siempre para y acaba en un estado final si y solo si $y = f(x)$.', porque: 'Comparar dos cadenas finitas termina.' },
  ],
  tecnica: 'Calcular una función total da gratis un decisor de su gráfica: calcula $f(x)$ y compara. (Al revés también funciona, buscando $y = 0, 1, 2, \\ldots$ hasta que el decisor acepte.)',
});
