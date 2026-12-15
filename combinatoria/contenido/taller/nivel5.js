// Retos de nivel 5: semanas de trabajo a mano. Las máquinas de referencia se fabrican por programa juntando las
// piezas de piezas.js (operandos a unario, operación en unario, contador en la base del resultado, barrido).
import { numeros, parejas } from './casos.js';
import { Constructor, deUnario, barrer, dosOperandos, unOperando, multiplicarUnario, dividirUnario, raizUnario } from './piezas.js';

const DEC = '0123456789'.split('');

function multDecimal() {
  const C = new Constructor([...DEC, '*']);
  dosOperandos(C, 'p', { base: 10, op: '*', salida: 'm0' });
  multiplicarUnario(C, 'm', { salida: 'ci' });
  deUnario(C, 'c', { base: 10, ancla: '=', cuenta: ['u'], salta: ['z'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

function divDecimal() {
  const C = new Constructor([...DEC, '/']);
  dosOperandos(C, 'p', { base: 10, op: '/', salida: 'd0' });
  dividirUnario(C, 'd', { salida: 'ci' });
  deUnario(C, 'c', { base: 10, ancla: '=', cuenta: ['u'], salta: ['z'], fin: ';', sep: ';', salida: 'ei' });
  deUnario(C, 'e', { base: 10, ancla: '&', cuenta: ['v'], salta: ['u', 'z'], fin: '=', sep: 'r', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

function decimalBinario() {
  const C = new Constructor([...DEC]);
  unOperando(C, 'p', { base: 10, salida: 'ci' });
  deUnario(C, 'c', { base: 2, ancla: '|', cuenta: ['u'], salta: ['z'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

function raizBinaria() {
  const C = new Constructor(['0', '1']);
  unOperando(C, 'p', { base: 2, salida: 'k0' });
  raizUnario(C, 'k', { salida: 'ci' });
  deUnario(C, 'c', { base: 2, ancla: '=', cuenta: ['u', 'v'], salta: ['z'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

export default [
  {
    id: 'mult-dec', nivel: 5, tipo: 'calcular', titulo: 'Multiplicar en decimal', alfabeto: '0123456789*', etiquetas: ['aritmetica'], base: 10,
    enunciado: 'La entrada es <code>x*y</code> con x e y en decimal sin ceros a la izquierda. Deja x·y en decimal. <code>12*11 → 132</code>.',
    ejemplos: [['12*11', '132'], ['7*0', '0']],
    casos: () => parejas(12, (x, y) => `${x}*${y}`), esperado: (w) => { const [x, y] = w.split('*'); return String(+x * +y); },
    pistas: ['Diseñarla cifra a cifra (tabla de multiplicar, acarreos, sumas parciales) lleva cientos de estados. Hay un camino más corto pero lento: pasar por unario.', 'Necesitas restar 1 en decimal (para pasar a unario) y sumar 1 en decimal con un contador que pueda crecer (para volver).'],
    idea: 'Pasa x e y a unario restándoles 1 en decimal y añadiendo una u cada vez; multiplica en unario copiando las unidades de y una vez por cada unidad de x; cuenta el producto con un contador decimal al final de la cinta y borra lo demás. Cuando el contador desborda (99 + 1), su primera cifra pasa a 1 y se añade un 0 al final.',
    referencia: multDecimal(),
  },
  {
    id: 'div-dec', nivel: 5, tipo: 'calcular', titulo: 'División con resto en decimal', alfabeto: '0123456789/', etiquetas: ['aritmetica'], base: 10,
    enunciado: 'La entrada es <code>x/y</code> con x, y en decimal sin ceros a la izquierda e y ≥ 1. Deja el cociente, una <code>r</code> y el resto. <code>100/7 → 14r2</code>.',
    ejemplos: [['100/7', '14r2'], ['5/9', '0r5']],
    casos: () => parejas(120, (x, y) => `${x}/${y}`, (x, y) => y >= 1 && (x % 7 === 0 || x < 30 || y > 9), 12), esperado: (w) => { const [x, y] = w.split('/').map(Number); return `${Math.floor(x / y)}r${x % y}`; },
    pistas: ['Dividir es restar el divisor una y otra vez: el cociente cuenta las restas y el resto es lo que sobra.', 'En unario: tacha el dividendo de y en y; cada tramo completo suma 1 al cociente; si se acaba a mitad de tramo, lo que llevabas de ese tramo es el resto.'],
    idea: 'Pasa x e y a unario. Tacha x en tramos de y: cada tramo completo añade una u al cociente; cuando x se acaba a mitad de un tramo, las unidades de y ya usadas en ese tramo son el resto. Cuenta el cociente y luego el resto con contadores decimales al final, separados por r, y borra lo demás.',
    referencia: divDecimal(),
  },
  {
    id: 'dec-bin', nivel: 5, tipo: 'calcular', titulo: 'Decimal a binario', alfabeto: '0123456789', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en decimal sin ceros a la izquierda. Déjalo en binario. <code>13 → 1101</code>.',
    ejemplos: [['13', '1101'], ['0', '0']],
    casos: () => numeros(0, 150, 10), esperado: (w) => (+w).toString(2),
    pistas: ['Puedes dividir entre 2 en decimal una y otra vez (los restos son las cifras binarias)… o contar.', 'Contar: resta 1 al decimal y suma 1 a un contador binario, hasta que el decimal valga 0.'],
    idea: 'Pasa el decimal a unario (restando 1 en decimal) y cuenta las unidades con un contador binario al final de la cinta; borra lo demás.',
    referencia: decimalBinario(),
  },
  {
    id: 'raiz-bin', nivel: 5, tipo: 'calcular', titulo: 'Raíz cuadrada entera en binario', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es n en binario sin ceros a la izquierda. Deja el mayor k con k² ≤ n, en binario. <code>10001 → 100</code> (√17 → 4).',
    ejemplos: [['10001', '100'], ['1000', '10'], ['0', '0']],
    casos: () => numeros(0, 120, 2), esperado: (w) => Math.floor(Math.sqrt(parseInt(w, 2))).toString(2),
    pistas: ['1 + 3 + 5 + … + (2k − 1) = k². ¿Cuántos impares seguidos caben en n?', 'Quita de n el 1, luego el 3, luego el 5…: en la vuelta k quitas 2k + 1. Las vueltas completas son la raíz.'],
    idea: 'Pasa n a unario. Lleva k en unario tras un =: en cada vuelta quita de n dos unidades por cada unidad de k y una más (2k + 1); si cabe entera, añade una u a k. Cuando n se acaba, k es la raíz: cuéntala con un contador binario y borra lo demás.',
    referencia: raizBinaria(),
  },
];
