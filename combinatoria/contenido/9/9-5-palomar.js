import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;
const techo = (m, n) => Math.ceil(m / n);

export default {
  id: '9-5-palomar',
  titulo: 'Principio del palomar',
  origen: 'El principio del palomar de la Conferencia 9, en su forma simple y en la general con ⌈m/n⌉.',
  pregunta: 'Hay 7 palomas y 3 casillas. ¿Seguro que alguna casilla tiene al menos 2 palomas? ¿Y al menos 3? ¿Cuál es el máximo que se puede garantizar?',
  puente: 'El palomar es fácil de enunciar; lo difícil es saber quiénes son las palomas y quiénes las casillas. La conferencia da tres ejemplos. El primero: una suma divisible por $n$.',
  escena: {
    id: 'palomar', W: 1100, H: 620,
    entradas: [
      { id: 'm', etiqueta: 'palomas $m$', min: 1, max: 13, valor: 7 },
      { id: 'n', etiqueta: 'casillas $n$', min: 1, max: 6, valor: 3 },
    ],
    pasos: [
      { dur: 2400, texto: 'Hay $m$ palomas y $n$ casillas. Cada paloma va a una casilla.' },
      { dur: 5000, texto: 'Se reparten lo más parejo posible: una en cada casilla, y otra vuelta, y otra… Aun así, si $m > n$, alguna casilla recibe más de una.' },
      { dur: 3000, texto: 'Siempre hay una casilla con al menos <span class="o">$\\lceil m/n \\rceil$</span> palomas: el cociente redondeado hacia arriba. Repartir parejo es lo mejor que se puede hacer, y aun así se llega.' },
      { dur: 4200, texto: '¿Por qué? Si todas tuvieran como mucho $\\lceil m/n \\rceil - 1$ (la <span class="c">línea</span>), cabrían como mucho $n(\\lceil m/n \\rceil - 1) < m$ palomas. <span class="rj">Sobrarían palomas</span>: contradicción.' },
    ],
    primitivas({ q, paso, e }) {
      const m = e.m, n = e.n, P = [], t = techo(m, n), w = Math.min(160, 900 / n), dy = Math.min(38, 330 / t);
      const cx = (j) => 550 + (j - (n - 1) / 2) * (w + 20), yFondo = 540;
      for (let j = 0; j < n; j++) {
        const lleno = paso >= 2 ? Array.from({ length: m }, (_, i) => i % n === j).filter(Boolean).length : 0;
        const brilla = paso === 2 && lleno === t ? ev(q(2), 0.2, 0.6) : 0;
        P.push(caja(cx(j) - w / 2, 170, w, yFondo - 170 + 20, { color: brilla > 0 ? mezcla(CIAN, ORO, brilla) : CIAN, radio: 14, alfa: ev(q(0), 0, 0.4), alfaRelleno: 0.04 + 0.06 * brilla, brillo: 10 + 14 * brilla }));
        P.push(texto(cx(j), 590, `casilla ${j + 1}`, { tam: 13, color: CIAN, alfa: ev(q(0), 0, 0.4) }));
      }
      for (let i = 0; i < m; i++) {
        const j = i % n, nivel = Math.floor(i / n), [sx, sy] = [550 + (i - (m - 1) / 2) * Math.min(64, 1000 / m), 80];
        const [tx, ty] = [cx(j), yFondo - 10 - nivel * dy];
        const vuela = paso === 0 ? 0 : paso === 1 ? ev(q(1), (i / m) * 0.8, (i / m) * 0.8 + 0.2) : 1;
        const excede = paso === 3 && nivel >= t - 1 ? ev(q(3), 0.4, 0.8) : 0; // por encima de la línea: no cabrían
        const [x, y] = [mix(sx, tx, vuela), mix(sy, ty, vuela) - Math.sin(vuela * Math.PI) * 50];
        P.push(orbe(x, y, '', { r: Math.min(15, dy * 0.42), color: excede > 0.5 ? ROJO : VIOLETA, alfa: ev(q(0), (i / m) * 0.5, (i / m) * 0.5 + 0.4), brillo: excede > 0.5 ? 22 : 14 }));
      }
      if (paso === 2) P.push(tex(550, 120, R`\left\lceil \tfrac{${m}}{${n}} \right\rceil = ${t}`, { clave: 'techo', tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.4, 0.8)) }));
      if (paso === 3) {
        const yL = yFondo - 10 - (t - 1.5) * dy, a = ev(q(3), 0, 0.4);
        P.push(linea([cx(0) - w / 2 - 10, yL], [cx(n - 1) + w / 2 + 10, yL], { color: CIAN, ancho: 1.6, alfa: a, discontinua: [6, 6], brillo: 6 }));
        P.push(texto(cx(n - 1) + w / 2 + 14, yL, `${t - 1}`, { tam: 15, color: CIAN, alfa: a, ancla: 'l' }));
        P.push(tex(550, 120, R`n\left(\left\lceil \tfrac{m}{n}\right\rceil - 1\right) = ${n}\cdot ${t - 1} = ${n * (t - 1)} < ${m}`, { clave: 'contra', tam: 26, color: ROJO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.5, 0.9)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Pon $m = n$: puede haber una paloma por casilla, y $\\lceil m/n \\rceil = 1$.</li><li>Pon $m = n + 1$: ya hay una casilla con 2. Es la forma simple del principio.</li><li>En el paso 4, las palomas rojas son las que no cabrían si ninguna casilla pasara de la línea.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si hay más palomas que casillas, alguna casilla tiene al menos dos. Más en general: la casilla más llena tiene al menos el promedio, redondeado hacia arriba. No dice <em>cuál</em> casilla: solo que existe.' },
    { tipo: 'ejemplo', texto: 'Con 7 palomas y 3 casillas:', tabla: [['Reparto más parejo', '3, 2, 2'], ['Garantizado', '⌈7/3⌉ = 3'], ['Si todas tuvieran ≤ 2', 'cabrían solo 6 < 7']], cierre: 'Ejemplo de la vida: en un grupo de 13 personas, al menos dos cumplen años el mismo mes.' },
    { tipo: 'simbolos', intro: 'La notación.', piezas: [
      { tex: R`\lceil x \rceil`, dice: '«Techo de $x$»: el menor entero mayor o igual que $x$. $\\lceil 2{,}33 \\rceil = 3$, $\\lceil 2 \\rceil = 2$.' },
      { tex: R`\left\lceil \tfrac{m}{n} \right\rceil`, dice: 'El promedio de palomas por casilla, redondeado hacia arriba.' },
    ], todo: R`m > n(k - 1) \ \Rightarrow\ \text{alguna casilla tiene} \ge k`, lee: 'Con $k = \\lceil m/n \\rceil$ siempre se cumple $m > n(k-1)$.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Principio del palomar', tex: 'Si se tiene un palomar con $n$ agujeros o casillas y $m$, $m > n$, palomas, entonces existe una casilla que contiene más de una paloma. De manera general, existe una casilla que tiene al menos $\\left\\lceil \\frac{m}{n} \\right\\rceil$ palomas.' },
    { tipo: 'demo', titulo: 'El palomar, por contradicción', plan: 'La conferencia lo enuncia sin demostración. La prueba es una línea, y es la de la escena.<span class="anadido">Esta demostración no está en la conferencia.</span>', pasos: [
      { texto: 'Sea $k = \\lceil m/n \\rceil$. Supongamos que todas las casillas tienen como mucho $k - 1$ palomas.', porque: 'Reducción al absurdo.' },
      { texto: 'Entonces en total hay como mucho $n(k - 1)$ palomas.', porque: 'Sumando las $n$ casillas.' },
      { texto: 'Pero $k - 1 < m/n$, así que $n(k - 1) < m$: no caben todas.', porque: '$k$ es el menor entero $\\ge m/n$, así que $k - 1 < m/n$.' },
      { texto: 'Contradicción: alguna casilla tiene al menos $k$ palomas. Con $m > n$, $k \\ge 2$: la forma simple.', porque: 'Si $m > n$, entonces $m/n > 1$ y $\\lceil m/n \\rceil \\ge 2$.' },
    ] },
    { tipo: 'nota', titulo: 'La parte difícil', texto: 'El principio es obvio. Lo que cuesta es elegir bien: ¿qué son las palomas?, ¿qué son las casillas? En los ejemplos de la conferencia las palomas son sumas parciales, personas o colores, y las casillas son restos, números de conocidos o tipos de relación.' },
  ],
  tecnicas: [
    { titulo: 'Palomas y casillas', texto: 'Para probar que «dos cosas coinciden en algo», toma las cosas como palomas y los valores posibles de ese algo como casillas. Si hay más cosas que valores, dos coinciden.' },
    { titulo: 'Cuenta las casillas con cuidado', texto: 'A veces hay $n$ casillas pero dos no pueden estar ocupadas a la vez, y en realidad son $n - 1$. Eso pasa en el ejemplo de los conocidos.' },
  ],
  retos: [
    { id: 'meses', tipo: 'calcular', enunciado: '¿Cuántas personas hacen falta, como mínimo, para asegurar que 3 cumplen años el mismo mes?', respuesta: 25, pistas: ['Con 24 puede haber 2 por mes.'], explicacion: '$\\lceil \\frac{25}{12} \\rceil = 3$, y con 24 no se garantiza.' },
    { id: 'calcetines', tipo: 'calcular', enunciado: 'En un cajón hay calcetines de 4 colores. ¿Cuántos hay que sacar a ciegas para asegurar un par del mismo color?', respuesta: 5, pistas: ['Las casillas son los colores.'], explicacion: '5 calcetines en 4 colores: dos coinciden. Con 4 podrían ser todos distintos.' },
    { id: 'cuatro', tipo: 'manipular', enunciado: 'En la escena, con 3 casillas, pon el menor número de palomas que garantiza una casilla con 4.', cumple: (e) => e.n === 3 && e.m === 10, pendiente: (e) => (e.n !== 3 ? 'Pon 3 casillas.' : `Con ${e.m} palomas se garantizan ${techo(e.m, 3)}.`), pistas: ['Hace falta $m > 3 \\cdot 3$.'], explicacion: '$m = 10$: $\\lceil 10/3 \\rceil = 4$. Con 9 pueden ir 3, 3, 3.' },
    { id: 'cual', tipo: 'elegir', enunciado: 'El palomar asegura que en 13 personas dos nacieron el mismo mes. ¿Dice cuáles?', opciones: ['No: solo asegura que existen', 'Sí: las dos primeras', 'Sí: las de enero', 'Solo si son más de 24'], correcta: 0, explicacion: 'Es un principio de existencia: garantiza que algo ocurre sin decir dónde.' },
    { id: 'cuadrado', tipo: 'demostrar', enunciado: 'Demuestra que si se eligen 5 puntos dentro de un cuadrado de lado 2, hay dos a distancia como mucho $\\sqrt{2}$.', pistas: ['Parte el cuadrado en 4 cuadrados de lado 1.'], solucion: [
      { texto: 'Divide el cuadrado en 4 cuadrados de lado 1.', porque: 'Las casillas.' },
      { texto: 'Hay 5 puntos y 4 cuadrados: dos puntos caen en el mismo cuadrado pequeño.', porque: 'Principio del palomar.' },
      { texto: 'Dos puntos de un cuadrado de lado 1 están a distancia como mucho su diagonal, $\\sqrt{2}$.', porque: 'La diagonal es la mayor distancia dentro de un cuadrado.' },
    ] },
  ],
};
