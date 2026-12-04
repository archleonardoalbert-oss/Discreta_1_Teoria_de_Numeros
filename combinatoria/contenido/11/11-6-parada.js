import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cable, codigo, giro, lamparas, maquina } from './dibujos.js';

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
  escena: {
    id: 'parada', W: 1100, H: 620,
    pasos: [
      { dur: 4200, texto: '$\\text{PARADA} = \\{\\langle M, w \\rangle \\mid M \\text{ se detiene con la entrada } w\\}$. Sería maravilloso decidirlo: un compilador que avisara de todos los <span class="r">ciclos infinitos</span>.' },
      { dur: 5600, texto: '<b>La mitad fácil</b>: PARADA es reconocible. La máquina $R$ simula $M$ con $w$ (como U) y, si la simulación se detiene, acepta. Si $M$ para, $R$ lo descubre. Si no, <span class="r">$R$ se queda simulando para siempre</span>: nunca dice «no».' },
      { dur: 4400, texto: '<b>Supongamos</b> que existe un decididor $H$ para PARADA: con entrada $\\langle M, w \\rangle$, $H$ <em>siempre</em> se detiene, y acepta si $M$ para con $w$ y rechaza si no. Vamos a usarlo como pieza.' },
      { dur: 6200, texto: 'Con $H$ construimos $D$, que recibe el código de una máquina. $D$ pregunta a $H$: «¿se detiene $M$ cuando recibe <em>su propio código</em>?». Si $H$ dice sí, $D$ <span class="r">entra en un ciclo infinito</span>; si dice no, $D$ <span class="o">se detiene</span>. $D$ hace lo contrario que $M$ con su código.' },
      { dur: 7600, texto: '$D$ es una máquina, así que tiene código: $\\langle D \\rangle$. ¿Qué hace $D$ con $\\langle D \\rangle$? Si se detiene, $H$ dijo sí, y entonces $D$ cicla. Si no se detiene, $H$ dijo no, y entonces $D$ se detiene. <span class="rj">$D$ se detiene con $\\langle D\\rangle$ ⟺ $D$ no se detiene con $\\langle D \\rangle$.</span>' },
      { dur: 4800, texto: 'La única suposición fue que $H$ existía. Por tanto <b>$H$ no existe</b>: PARADA no es decidible. Lo mismo, en Python, tal como suele contarse.' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso === 0) {
        codigo(P, 200, 200, ['n = 7', 'while n != 1:', '    n = 3*n + 1 if n % 2 else n // 2', 'print("terminé")'], { alfa: ev(q(0), 0, 0.3), ancho: 560, tam: 17, dy: 30 });
        P.push(caja(560, 380, 420, 70, { color: ROSA, radio: 12, alfa: ev(q(0), 0.4, 0.7), alfaRelleno: 0.08 }));
        P.push(texto(770, 405, 'aviso: el bucle de la línea 2', { tam: 16, color: ROSA, alfa: ev(q(0), 0.4, 0.7) }));
        P.push(texto(770, 430, '¿termina para todo n? (nadie lo sabe)', { tam: 14, color: GRIS, alfa: ev(q(0), 0.5, 0.8) }));
        P.push(texto(550, 520, 'un compilador así necesitaría decidir PARADA', { tam: 17, color: TEXTO, alfa: ev(q(0), 0.75, 1) }));
        return P;
      }
      if (paso === 1) {
        const casos = [['⟨M₁, w⟩: M₁ para', true], ['⟨M₂, w⟩: M₂ cicla', false]], i = q(1) < 0.5 ? 0 : 1, t = i === 0 ? q(1) * 2 : (q(1) - 0.5) * 2;
        maquina(P, 550, 300, 240, 120, 'R', { color: CIAN, detalle: 'simula M con w; si para, acepta' });
        cable(P, [[160, 300], [428, 300]], { t: ev(t, 0, 0.35), etiqueta: casos[i][0], colorPaquete: VIOLETA });
        if (t > 0.4) { if (casos[i][1]) lamparas(P, 730, 300, ev(t, 0.4, 0.7) > 0.5 ? 'si' : null); else giro(P, 730, 300, q(1) * 5, { r: 18, texto: 'simulando…' }); }
        P.push(texto(550, 470, 'R reconoce PARADA, pero no la decide: nunca responde «no»', { tam: 17, color: TEXTO, alfa: ev(q(1), 0.8, 1) }));
        return P;
      }
      if (paso === 2) {
        maquina(P, 550, 300, 240, 120, 'H', { color: ORO, detalle: 'supuesta: siempre responde', discontinua: true });
        cable(P, [[160, 300], [428, 300]], { t: ev(q(2), 0.1, 0.5), etiqueta: '⟨M, w⟩', colorPaquete: VIOLETA });
        if (q(2) > 0.55) lamparas(P, 730, 300, q(2) > 0.75 ? 'si' : 'no', { textos: ['sí: M para', 'no: M no para'] });
        P.push(texto(550, 470, 'una máquina que se detiene con toda entrada y acierta siempre', { tam: 17, color: ORO, alfa: ev(q(2), 0.6, 0.9) }));
        return P;
      }
      if (paso === 3 || paso === 4) {
        // la máquina D, con H dentro
        const a = paso === 3 ? ev(q(3), 0, 0.25) : 1;
        P.push(caja(240, 160, 640, 300, { color: ROSA, radio: 20, alfa: a, alfaRelleno: 0.04, brillo: 10 }));
        P.push(texto(270, 185, 'D', { tam: 24, color: ROSA, alfa: a, peso: 700, ancla: 'l' }));
        maquina(P, 360, 310, 150, 70, 'duplicar', { color: CIAN, alfa: a, detalle: '⟨M⟩ → ⟨M, ⟨M⟩⟩', tam: 15 });
        maquina(P, 560, 310, 120, 80, 'H', { color: ORO, alfa: a, discontinua: true });
        cable(P, [[435, 310], [500, 310]], { alfa: a });
        const entrada = paso === 3 ? '⟨M⟩' : '⟨D⟩';
        cable(P, [[110, 310], [285, 310]], { alfa: a, t: paso === 3 ? ev(q(3), 0.2, 0.45) : ev(q(4), 0, 0.15), etiqueta: entrada, colorPaquete: paso === 4 ? ROSA : VIOLETA });
        // las dos salidas de H
        cable(P, [[620, 290], [700, 230]], { alfa: a, color: ORO });
        cable(P, [[620, 330], [700, 390]], { alfa: a, color: ROJO });
        P.push(texto(650, 240, 'sí', { tam: 14, color: ORO, alfa: a }));
        P.push(texto(650, 390, 'no', { tam: 14, color: ROJO, alfa: a }));
        giro(P, 770, 225, (paso === 3 ? q(3) : q(4)) * 5, { r: 16, alfa: a, texto: 'ciclo infinito' });
        P.push(texto(770, 395, 'detenerse', { tam: 16, color: ORO, alfa: a, brillo: 6 }));
        if (paso === 3) P.push(tex(550, 540, R`D \text{ se detiene con } \langle M\rangle \iff M \text{ no se detiene con } \langle M\rangle`, { clave: 'dm', tam: 22, color: TEXTO, alfa: Math.max(0.001, ev(q(3), 0.6, 0.95)) }));
        if (paso === 4) {
          // el razonamiento circular: dos casos, cada uno lleva al contrario
          const t = q(4), caso = t < 0.45 ? 0 : t < 0.9 ? 1 : 2;
          const msgs = ['Si D se detiene con ⟨D⟩ → H responde «sí» → D entra en el ciclo → no se detiene', 'Si D no se detiene con ⟨D⟩ → H responde «no» → D se detiene'];
          if (caso < 2) { P.push(texto(550, 510, msgs[caso], { tam: 16, color: caso === 0 ? ROSA : ORO, brillo: 6 })); P.push(caja(caso === 0 ? 700 : 700, caso === 0 ? 195 : 365, 140, 60, { color: caso === 0 ? ROSA : ORO, radio: 10, alfa: 0.9, alfaRelleno: 0.08, brillo: 18 })); }
          else { P.push(tex(550, 520, R`D \text{ se detiene con } \langle D\rangle \iff D \text{ no se detiene con } \langle D\rangle`, { clave: 'dd', tam: 24, color: ROJO, brillo: 12 })); P.push(texto(550, 570, 'CONTRADICCIÓN', { tam: 22, color: ROJO, brillo: 14, espaciado: 3 })); }
        }
        return P;
      }
      codigo(P, 140, 120, PY, { tam: 15, dy: 27, ancho: 820, resalta: q(5) < 0.33 ? [0] : q(5) < 0.66 ? [3, 4, 5, 8] : [10], colorResalta: q(5) < 0.66 ? ORO : ROJO });
      P.push(texto(550, 560, 'Lleva casi un siglo explotando cabezas. La única hipótesis fue que termina existía.', { tam: 16, color: GRIS, alfa: ev(q(5), 0.7, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 2, la entrada que cicla deja a $R$ girando sin respuesta: por eso $R$ solo reconoce.</li><li>En el paso 5, sigue los dos casos: cada uno lleva al contrario de lo que suponía.</li><li>La caja de $H$ tiene borde discontinuo: es una suposición, no una máquina que exista.</li></ul>',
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
  retos: [
    { id: 'anio', tipo: 'calcular', enunciado: '¿En qué año publicó Turing este resultado?', respuesta: 1936, pistas: ['El mismo año de su artículo de las máquinas.'], explicacion: '1936, en «On Computable Numbers».' },
    { id: 'que-pregunta', tipo: 'elegir', enunciado: '¿Qué le pregunta $D$ a $H$ cuando recibe $\\langle M \\rangle$?', opciones: ['Si $M$ se detiene con la entrada $\\langle M \\rangle$', 'Si $M$ se detiene con la cadena vacía', 'Si $D$ se detiene', 'Si $M$ acepta alguna cadena'], correcta: 0, explicacion: 'Pregunta por $\\langle M, \\langle M \\rangle \\rangle$: $M$ con su propio código.' },
    { id: 'r-vs-h', tipo: 'elegir', enunciado: '¿Qué diferencia hay entre $R$ (Teorema 4) y la supuesta $H$?', opciones: ['$R$ puede no detenerse; $H$ siempre se detiene', '$R$ es más rápida', '$H$ simula y $R$ no', 'Ninguna'], correcta: 0, explicacion: '$R$ reconoce PARADA; $H$ la decidiría.' },
    { id: 'complemento', tipo: 'demostrar', enunciado: 'Usa el Teorema 3 para demostrar que el complemento de PARADA no es reconocible.', pistas: ['PARADA es reconocible y no decidible.'], solucion: [
      { texto: 'PARADA es reconocible (Teorema 4).', porque: 'La máquina $R$.' },
      { texto: 'Si su complemento también lo fuera, por el Teorema 3 PARADA sería decidible.', porque: 'Decidible ⟺ ella y su complemento reconocibles.' },
      { texto: 'Pero PARADA no es decidible (Teorema 5): su complemento no es reconocible.', porque: 'Es el Corolario 6 de la conferencia.' },
    ] },
  ],
};
