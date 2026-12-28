import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cable, codigo, giro, lamparas, maquina } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-6-parada.pelicula.js';

const R = String.raw;
const PY = [
  'def termina(P, x):        # hipotético: True si P(x) termina',
  '    ...',
  '',
  'def Diagonal(P):',
  '    if termina(P, P):      # si P termina con su propio código...',
  '        while True:        # ...yo no termino',
  '            pass',
  '    else:',
  '        return             # ...y si no termina, yo sí',
  '',
  'Diagonal(Diagonal)         # termina  <=>  no termina',
];

export default {
  id: '11-6-parada',
  titulo: 'El problema de la parada',
  origen: 'La sección 3.3 de la Conferencia 10: PARADA es reconocible (Teorema 4) pero no decidible (Teorema 5, Turing 1936), con la máquina D y su versión en Python.',
  pregunta: 'Imagina un compilador que te avisa de todos tus ciclos infinitos: «la línea 12 nunca termina». Dado un programa y una entrada, ¿termina o se queda colgado? ¿Puede existir un algoritmo que lo responda siempre?',
  puente: '¿Por qué esta demostración se llama «diagonalización»? La próxima parada pone todas las máquinas en una tabla infinita y mira su diagonal.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si existiera una máquina $H$ que predijera siempre si un programa para, se podría construir un programa rebelde, $D$, que consulta a $H$ sobre sí mismo y hace lo contrario de lo que $H$ predice. $H$ se equivocaría con $D$. Así que $H$ no puede existir.' },
    { tipo: 'ejemplo', texto: 'Los dos casos de $D$ con su propio código:', tabla: [['Supón que D para con ⟨D⟩', 'H dice «sí» → D entra en ciclo → D no para'], ['Supón que D no para con ⟨D⟩', 'H dice «no» → D se detiene → D para']], cierre: 'Las dos posibilidades se contradicen: el error estaba en suponer que $H$ existe.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 4', tex: 'PARADA es reconocible. Demostración: la siguiente máquina reconoce PARADA: $R$ = «Con entrada $\\langle M, w \\rangle$: 1. Simular $M$ con la entrada $w$ (como hace $U$). 2. Si la simulación se detiene, aceptar.» Si $M$ se detiene con $w$, $R$ lo descubre y acepta. Si no, $R$ no se detiene y por tanto no acepta. Luego $L(R) = \\text{PARADA}$.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 5 (Turing, 1936)', tex: 'PARADA no es decidible.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Turing, 1936', plan: 'Por reducción al absurdo.', pasos: [
      { texto: 'Supongamos que existe un decididor $H$ para PARADA: con entrada $\\langle M, w \\rangle$, $H$ siempre se detiene, y acepta si $M$ se detiene con $w$ y rechaza si no.', porque: 'La hipótesis que se va a contradecir.' },
      { texto: 'Usando a $H$ como subrutina construimos una máquina nueva, que recibe el código de una máquina: $D$ = «Con entrada $\\langle M \\rangle$: 1. Ejecutar $H$ con la entrada $\\langle M, \\langle M \\rangle \\rangle$; es decir, preguntar si $M$ se detiene cuando recibe su propio código. 2. Si $H$ acepta, entrar en un ciclo infinito. Si $H$ rechaza, detenerse.»', porque: 'Recibir su propio código es legítimo: las máquinas son cadenas (parada 2).' },
      { texto: '$D$ es una MT legítima: $H$ siempre responde, y entrar en un ciclo infinito es fácil. En resumen, $D$ hace lo contrario de lo que $M$ hace con su propio código: $D$ se detiene con $\\langle M \\rangle$ $\\iff$ $M$ no se detiene con $\\langle M \\rangle$.', porque: 'Si $H$ no respondiera siempre, $D$ podría quedarse colgada en el paso 1 y no sería un razonamiento válido.' },
      { texto: 'Como $D$ es una MT, tiene un código $\\langle D \\rangle$. ¿Qué ocurre al ejecutar $D$ con la entrada $\\langle D \\rangle$? Basta sustituir $M$ por $D$ en la línea anterior: $D$ se detiene con $\\langle D \\rangle$ $\\iff$ $D$ no se detiene con $\\langle D \\rangle$.', porque: 'La equivalencia vale para toda máquina $M$, también para $D$.' },
      { texto: 'Contradicción. La única suposición fue la existencia de $H$; por tanto, $H$ no existe.', porque: 'Una afirmación equivalente a su negación es imposible.' },
    ] },
    { tipo: 'nota', titulo: 'Qué significa, y qué no', texto: 'No dice que nunca se pueda saber si un programa concreto termina: muchas veces se sabe. Dice que no hay <em>un único</em> algoritmo que lo responda bien para <em>todos</em> los programas. Y por la tesis de Church-Turing, no lo hay en ningún lenguaje ni en ninguna computadora.' },
  ],
  tecnicas: [
    { titulo: 'Autorreferencia', texto: 'Para refutar «existe una máquina que predice todo sobre las máquinas», construye una máquina que use esa predicción sobre sí misma y haga lo contrario.' },
    { titulo: 'Las piezas supuestas deben responder siempre', texto: 'Al usar una máquina hipotética como subrutina, comprueba que la construcción termina en cada paso. Aquí funciona porque $H$, por hipótesis, siempre responde.' },
  ],
  retos: RETOS['11-6-parada'],
};
