import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './9-5-palomar.pelicula.js';

const R = String.raw;
const techo = (m, n) => Math.ceil(m / n);

export default {
  id: '9-5-palomar',
  titulo: 'Principio del palomar',
  origen: 'El principio del palomar de la Conferencia 9, en su forma simple y en la general con ⌈m/n⌉.',
  pregunta: 'Hay 7 palomas y 3 casillas. ¿Seguro que alguna casilla tiene al menos 2 palomas? ¿Y al menos 3? ¿Cuál es el máximo que se puede garantizar?',
  puente: 'El palomar es fácil de enunciar; lo difícil es saber quiénes son las palomas y quiénes las casillas. La conferencia da tres ejemplos. El primero: una suma divisible por $n$.',
  pelicula,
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
  retos: RETOS['9-5-palomar'],
};
