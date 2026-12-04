// Las máquinas de Turing de las conferencias, transcritas tal cual de sus figuras y tablas, y sus correcciones
// cuando la figura no hace lo que dice el texto. Cada una lleva la posición de sus estados para dibujar el grafo
// (en el lienzo de 1100 × 620) y el estilo de sus etiquetas: 'ID' es «lee:escribe,D» (Conferencia 9, versión 1)
// y 'num' es «lee:escribe:+1» (versión 2).

/** Conferencia 9 (v1), máquina 1: reconoce las cadenas sobre {a, b} que terminan en a. */
export const TERMINA_A = {
  id: 'termina-a', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q2'], estilo: 'ID', alfabeto: 'ab',
  delta: { 'q0|b': ['q0', 'b', 1], 'q0|a': ['q0', 'a', 1], 'q0|*': ['q1', '*', -1], 'q1|a': ['q2', 'a', 1] },
  pos: { q0: [150, 400], q1: [370, 400], q2: [590, 400] },
};

/** Conferencia 9 (v1), máquina 2, tal como está dibujada: lee «a» y «x» donde escribe «0» y «X». */
export const CEROS_UNOS_LITERAL = {
  id: 'cu-literal', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q5'], estilo: 'ID', alfabeto: '01',
  delta: {
    'q0|0': ['q1', 'X', 1], 'q1|a': ['q1', 'a', 1], 'q1|y': ['q1', 'y', 1], 'q1|1': ['q2', 'y', -1],
    'q2|y': ['q2', 'y', -1], 'q2|0': ['q3', '0', -1], 'q3|0': ['q3', '0', -1], 'q3|x': ['q0', 'x', 1],
    'q2|x': ['q4', 'x', 1], 'q4|y': ['q4', 'y', 1], 'q4|*': ['q5', '*', 1], 'q0|*': ['q5', '*', 0],
  },
  pos: { q0: [100, 470], q1: [260, 360], q2: [440, 360], q3: [600, 470], q4: [600, 290], q5: [710, 520] },
};
/** La misma máquina con las dos erratas corregidas: q1 salta los 0, y la marca es siempre X. */
export const CEROS_UNOS_V1 = {
  ...CEROS_UNOS_LITERAL, id: 'cu-v1',
  delta: {
    'q0|0': ['q1', 'X', 1], 'q1|0': ['q1', '0', 1], 'q1|y': ['q1', 'y', 1], 'q1|1': ['q2', 'y', -1],
    'q2|y': ['q2', 'y', -1], 'q2|0': ['q3', '0', -1], 'q3|0': ['q3', '0', -1], 'q3|X': ['q0', 'X', 1],
    'q2|X': ['q4', 'X', 1], 'q4|y': ['q4', 'y', 1], 'q4|*': ['q5', '*', 1], 'q0|*': ['q5', '*', 0],
  },
};

/** Conferencia 9 (v2), la tabla de 0ⁿ1ⁿ: tacha un 0, busca un 1 a la derecha, lo tacha y vuelve. */
export const CEROS_UNOS_TABLA = {
  id: 'cu-tabla', cintas: 1, blanco: '$', inicial: 'q0', finales: ['q3'], estilo: 'num', alfabeto: '01',
  delta: {
    'q0|0': ['q1', 'X', 1], 'q0|X': ['q0', 'X', 1], 'q0|$': ['q3', '$', 0],
    'q1|0': ['q1', '0', 1], 'q1|X': ['q1', 'X', 1], 'q1|1': ['q2', 'X', -1],
    'q2|X': ['q2', 'X', -1], 'q2|0': ['q2', '0', -1], 'q2|$': ['q0', '$', 1],
  },
  pos: { q0: [150, 440], q1: [400, 310], q2: [650, 440], q3: [400, 545] },
};
/**
 * La corrección que sugiere la descripción de alto nivel de la Conferencia 10 («si aparece un 0 a la derecha de un
 * 1, rechazar»): antes de tachar nada, un estado q4 recorre la entrada y se traba si ve un 0 después de un 1.
 */
export const CEROS_UNOS_REVISA = {
  id: 'cu-revisa', cintas: 1, blanco: '$', inicial: 'q4', finales: ['q3'], estilo: 'num', alfabeto: '01',
  delta: {
    'q4|0': ['q4', '0', 1], 'q4|1': ['q6', '1', 1], 'q4|$': ['q5', '$', -1],
    'q6|1': ['q6', '1', 1], 'q6|$': ['q5', '$', -1],
    'q5|0': ['q5', '0', -1], 'q5|1': ['q5', '1', -1], 'q5|$': ['q0', '$', 1],
    ...CEROS_UNOS_TABLA.delta,
  },
  pos: { q4: [90, 320], q6: [250, 320], q5: [90, 480], q0: [260, 480], q1: [450, 330], q2: [650, 480], q3: [450, 555] }, lazosAbajo: ['q5'],
};

/** Conferencia 9 (v2), el ejercicio «¿qué lenguaje acepta?», tal como está dibujado. */
export const EJERCICIO_LITERAL = {
  id: 'ej-literal', cintas: 1, blanco: '$', inicial: 'q0', finales: ['q4'], estilo: 'num', alfabeto: '01',
  delta: {
    'q0|0': ['q0', '0', 1], 'q0|1': ['q1', 'X', -1],
    'q1|X': ['q1', 'X', 1], 'q1|1': ['q2', 'X', -1], 'q1|$': ['q3', '$', 1],
    'q2|X': ['q2', 'X', -1], 'q2|0': ['q1', 'X', 1],
    'q3|X': ['q3', 'X', 1], 'q3|$': ['q4', '$', 0],
  },
  pos: { q0: [100, 400], q1: [330, 285], q2: [330, 525], q3: [580, 400], q4: [740, 400] }, lazosAbajo: ['q2'],
  etiquetas: { 'q0>q3': [480, 386], 'q1>q2': [290, 350], 'q2>q1': [372, 462] },
};
/**
 * Lo que describe el texto: tachar el primer 1 y el último 0 alternando, y al final comprobar que solo quedan X.
 * Cambian tres flechas: q0 entra en q2 (no en q1), q1 con $ va a la izquierda, y q3 comprueba hacia la izquierda.
 * Se añade además q0 con $ → q3: si llega al final sin ver un 1, q3 comprueba hacia la izquierda que no queden 0
 * (así se acepta la cadena vacía y se rechaza 000).
 */
export const EJERCICIO_CORREGIDO = {
  ...EJERCICIO_LITERAL, id: 'ej-corregido',
  delta: {
    'q0|0': ['q0', '0', 1], 'q0|1': ['q2', 'X', -1], 'q0|$': ['q3', '$', -1],
    'q1|X': ['q1', 'X', 1], 'q1|1': ['q2', 'X', -1], 'q1|$': ['q3', '$', -1],
    'q2|X': ['q2', 'X', -1], 'q2|0': ['q1', 'X', 1],
    'q3|X': ['q3', 'X', -1], 'q3|$': ['q4', '$', 0],
  },
};

/** Conferencia 9 (v1), máquina 3: f(x) = x + 1 en unario. */
export const SUMA_UNO = {
  id: 'suma-uno', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q1'], estilo: 'ID', alfabeto: '1',
  delta: { 'q0|1': ['q0', '1', 1], 'q0|*': ['q1', '1', 0] },
  pos: { q0: [200, 420], q1: [480, 420] },
};
/** Conferencia 9 (v1), máquina 4: f(x, y) = x + y en unario, con 0 como separador. */
export const SUMA_XY = {
  id: 'suma-xy', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q3'], estilo: 'ID', alfabeto: '01',
  delta: { 'q0|1': ['q0', '1', 1], 'q0|0': ['q1', '1', 1], 'q1|1': ['q1', '1', 1], 'q1|*': ['q2', '*', -1], 'q2|1': ['q3', '*', 0] },
  pos: { q0: [110, 420], q1: [300, 420], q2: [490, 420], q3: [680, 420] },
};

/**
 * El ejercicio que la Conferencia 9 (v2) deja a los estudiantes: rotar a la derecha una cadena sobre {a, b, c}.
 * Va al final, recuerda el último símbolo en el estado, lo borra, vuelve al principio y lo escribe delante.
 */
export const ROTAR = {
  id: 'rotar', cintas: 1, blanco: '$', inicial: 'q0', finales: ['qf'], estilo: 'num', alfabeto: 'abc',
  delta: {
    'q0|a': ['q0', 'a', 1], 'q0|b': ['q0', 'b', 1], 'q0|c': ['q0', 'c', 1], 'q0|$': ['q1', '$', -1],
    'q1|a': ['ra', '$', -1], 'q1|b': ['rb', '$', -1], 'q1|c': ['rc', '$', -1], 'q1|$': ['qf', '$', 0],
    ...Object.fromEntries(['a', 'b', 'c'].flatMap((x) => [...['a', 'b', 'c'].map((s) => [`r${x}|${s}`, [`r${x}`, s, -1]]), [`r${x}|$`, ['qf', x, 0]]])),
  },
  pos: { q0: [100, 420], q1: [270, 420], ra: [480, 300], rb: [480, 430], rc: [480, 555], qf: [690, 430] }, lazosEnLinea: ['ra', 'rb', 'rc'],
};

/** Conferencia 9 (v2): palíndromos con dos cintas, tal como está la tabla. */
export const PALINDROMO_LITERAL = {
  id: 'pal-literal', cintas: 2, blanco: '$', inicial: 'q0', finales: ['q3'], estilo: 'num', alfabeto: 'ab',
  delta: {
    'q0|a|$': ['q0', ['a', '$'], [1, 0]], 'q0|b|$': ['q0', ['b', '$'], [1, 0]], 'q0|$|$': ['q1', ['$', '$'], [-1, -1]],
    'q1|a|$': ['q1', ['a', 'a'], [-1, 1]], 'q1|b|$': ['q1', ['b', 'b'], [-1, 1]], 'q1|$|$': ['q2', ['$', '$'], [1, -1]],
    'q2|a|a': ['q2', ['a', 'a'], [1, -1]], 'q2|b|b': ['q2', ['b', 'b'], [1, -1]], 'q2|$|$': ['q3', ['$', '$'], [0, 0]],
  },
  pos: { q0: [150, 470], q1: [390, 470], q2: [630, 470], q3: [850, 470] },
};
/**
 * La corrección: la cinta 2 guarda la entrada al revés; para comparar con la cinta 1 de izquierda a derecha hay que
 * leer también la cinta 2 desde su principio. Un estado nuevo, q1', rebobina la cinta 2 y la comparación avanza
 * las dos cintas (+1, +1).
 */
export const PALINDROMO = {
  ...PALINDROMO_LITERAL, id: 'pal',
  delta: {
    ...PALINDROMO_LITERAL.delta,
    "q1|$|$": ["q1'", ['$', '$'], [1, -1]],
    "q1'|a|a": ["q1'", ['a', 'a'], [0, -1]], "q1'|b|a": ["q1'", ['b', 'a'], [0, -1]], "q1'|a|b": ["q1'", ['a', 'b'], [0, -1]], "q1'|b|b": ["q1'", ['b', 'b'], [0, -1]],
    "q1'|a|$": ['q2', ['a', '$'], [0, 1]], "q1'|b|$": ['q2', ['b', '$'], [0, 1]], "q1'|$|$": ['q3', ['$', '$'], [0, 0]],
    'q2|a|a': ['q2', ['a', 'a'], [1, 1]], 'q2|b|b': ['q2', ['b', 'b'], [1, 1]], 'q2|$|$': ['q3', ['$', '$'], [0, 0]],
  },
  pos: { q0: [90, 470], q1: [290, 470], "q1'": [500, 470], q2: [770, 470], q3: [980, 470] },
};

/** Conferencia 10, Ejemplo 1: acepta las cadenas binarias con algún 1. Numeración para la codificación. */
export const ALGUN_UNO = {
  id: 'algun-uno', cintas: 1, blanco: '$', inicial: 'q1', finales: ['q2'], estilo: 'num', alfabeto: '01',
  delta: { 'q1|0': ['q1', '0', 1], 'q1|1': ['q2', '1', 0] },
  estados: ['q1', 'q2'], simbolos: ['0', '1', '$'],
  pos: { q1: [250, 420], q2: [520, 420] },
};
