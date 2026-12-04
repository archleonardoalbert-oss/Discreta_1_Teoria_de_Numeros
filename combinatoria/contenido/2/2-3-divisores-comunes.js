import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { ovalo } from '../11/dibujos.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('2-3-divisores-comunes');
export const divisores = (n) => [...Array(n).keys()].map((i) => i + 1).filter((d) => n % d === 0);

export default {
  id: '2-3-divisores-comunes',
  titulo: 'Los divisores del mcd',
  origen: 'El teorema de la Conferencia 2: los divisores comunes de a y b son exactamente los divisores de (a, b); y sus corolarios: el mcd de varios números, los cocientes coprimos y a | bc con (a, b) = 1.',
  pregunta: 'Los divisores comunes de 24 y 36 son 1, 2, 3, 4, 6 y 12. ¿No te recuerdan a algo? ¿Por qué son justo los divisores de 12?',
  puente: '¿Cómo se calcula el mcd sin buscar todos los divisores? Euclides lo hizo con rectángulos y cuadrados. La próxima parada.',
  escena: {
    id: 'divisores-comunes', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: '$a$', min: 2, max: 60, valor: 24 }, { id: 'b', etiqueta: '$b$', min: 2, max: 60, valor: 36 }],
    pasos: [
      { dur: 3400, texto: 'Los divisores de $a$ a la izquierda, los de $b$ a la derecha. Los que están en los dos, en el centro: los <b>divisores comunes</b>.' },
      { dur: 3800, texto: 'Ahora, debajo, los divisores del mcd. <span class="o">Son exactamente los mismos</span>: cada uno cae sobre un divisor común, y no sobra ninguno.' },
      { dur: 4200, texto: 'Por qué: si $d$ divide a $a$ y a $b$, divide a toda combinación $ax + by$, en particular al mcd. Y al revés, todo divisor del mcd divide a $a$ y a $b$, porque el mcd los divide.' },
      { dur: 4200, texto: 'Consecuencia: al dividir los dos entre su mcd, $\\frac{a}{(a,b)}$ y $\\frac{b}{(a,b)}$ ya no comparten nada: son <b>primos relativos</b>. El mcd se llevó todo lo común.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b, g = mcd(a, b), da = divisores(a), db = divisores(b), dg = divisores(g);
      const ap = ev(q(0), 0, 0.4);
      ovalo(P, 400, 250, 300, 170, { color: CIAN, alfa: ap, etiqueta: `divisores de ${a}`, posEtiqueta: [260, 70] });
      ovalo(P, 700, 250, 300, 170, { color: VIOLETA, alfa: ap, etiqueta: `divisores de ${b}`, posEtiqueta: [840, 70] });
      const solo = (lista, cx) => lista.forEach((d, i) => P.push(texto(cx + ((i % 3) - 1) * 46, 190 + Math.floor(i / 3) * 40, String(d), { tam: 17, color: TEXTO, alfa: ap * ev(q(0), 0.2 + i * 0.03, 0.4 + i * 0.03) })));
      solo(da.filter((d) => b % d), 230);
      solo(db.filter((d) => a % d), 870);
      const com = da.filter((d) => b % d === 0);
      com.forEach((d, i) => P.push(texto(550 + ((i % 3) - 1) * 50, 190 + Math.floor(i / 3) * 44, String(d), { tam: 20, color: d === g ? ORO : mezcla(CIAN, VIOLETA, 0.5), alfa: ap * ev(q(0), 0.5, 0.8), brillo: d === g ? 10 : 4 })));
      if (paso >= 1) {
        dg.forEach((d, i) => {
          const u = paso === 1 ? ev(q(1), 0.1 + (i / dg.length) * 0.6, 0.3 + (i / dg.length) * 0.6) : 1;
          const j = com.indexOf(d), [xd, yd] = [550 + ((j % 3) - 1) * 50, 190 + Math.floor(j / 3) * 44];
          const [x0, y0] = [550 + (i - (dg.length - 1) / 2) * 60, 520];
          P.push(orbe(x0, y0, String(d), { r: 18, color: ORO, alfa: ev(u, 0, 0.3), brillo: 12 }));
          if (u >= 1) P.push({ tipo: 'linea', de: [x0, y0 - 18], a: [xd, yd + 12], color: ORO, ancho: 1, alfa: 0.4 });
        });
        P.push(texto(550, 470, `divisores de (${a}, ${b}) = ${g}`, { tam: 16, color: ORO, alfa: ev(q(1), 0, 0.3) }));
      }
      if (paso === 2) P.push(tex(550, 590, R`d \mid a,\ d \mid b \;\Rightarrow\; d \mid ax + by = (a, b)`, { clave: 'por', tam: 22, color: ORO, alfa: Math.max(0.001, ev(q(2), 0.2, 0.6)) }));
      if (paso === 3) P.push(tex(550, 590, R`\left(\tfrac{${a}}{${g}}, \tfrac{${b}}{${g}}\right) = (${a / g}, ${b / g}) = ${mcd(a / g, b / g)}`, { clave: `coc${a}-${b}`, tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $a$ y $b$: la fila de abajo (divisores del mcd) siempre coincide con el centro del diagrama.</li><li>Con dos primos relativos, el centro solo tiene el 1.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'El mcd no es solo el mayor divisor común: los contiene a todos. Cualquier divisor común lo divide. Por eso, para conocer los divisores comunes de dos números, basta mirar los divisores de su mcd.' },
    { tipo: 'ejemplo', texto: 'Con 24 y 36:', tabla: [['Divisores comunes', '1, 2, 3, 4, 6, 12'], ['(24, 36)', '12'], ['Divisores de 12', '1, 2, 3, 4, 6, 12'], ['Cocientes', '24 ÷ 12 = 2 y 36 ÷ 12 = 3, primos relativos']], cierre: 'Después de sacar el 12, al 2 y al 3 ya no les queda nada en común.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'cuantos', tipo: 'calcular', enunciado: '¿Cuántos divisores comunes positivos tienen 72 y 120?', respuesta: 8, pistas: ['$(72, 120) = 24$.'], explicacion: 'Los divisores de 24: 1, 2, 3, 4, 6, 8, 12, 24.' },
    { id: 'tres', tipo: 'calcular', enunciado: '¿Cuánto vale $(12, 18, 27)$?', respuesta: 3, pistas: ['$(12, (18, 27)) = (12, 9)$.'], explicacion: '$(18, 27) = 9$ y $(12, 9) = 3$.' },
    { id: 'solo-uno', tipo: 'manipular', enunciado: 'En la escena, elige $a$ y $b$ mayores que 20 con exactamente 4 divisores comunes.', cumple: (e) => e.a > 20 && e.b > 20 && divisores(mcd(e.a, e.b)).length === 4, pendiente: (e) => `Ahora tienen ${divisores(mcd(e.a, e.b)).length}.`, pistas: ['El mcd tiene que tener 4 divisores: 6, 8, 10, 14…'], explicacion: 'Por ejemplo 24 y 30: $(24, 30) = 6$, con divisores 1, 2, 3, 6.' },
    { id: 'producto', tipo: 'elegir', enunciado: 'Si $7 \\mid 3c$, ¿qué se puede asegurar?', opciones: ['$7 \\mid c$, porque $(7, 3) = 1$', 'Nada', '$3 \\mid c$', '$7 \\mid 3$'], correcta: 0, explicacion: 'Teorema de la conferencia: si $a \\mid bc$ y $(a, b) = 1$, entonces $a \\mid c$.' },
    { id: 'cocientes', tipo: 'demostrar', enunciado: 'Demuestra que $\\left(\\frac{a}{d}, \\frac{b}{d}\\right) = 1$ cuando $d = (a, b)$.', pistas: ['Usa que $d = ax + by$.'], solucion: [
      { texto: '$d = ax + by$ para ciertos enteros $x, y$.', porque: 'El mcd es combinación lineal.' },
      { texto: 'Dividiendo entre $d$: $1 = \\frac{a}{d}x + \\frac{b}{d}y$.', porque: '$d \\mid a$ y $d \\mid b$, así que los cocientes son enteros.' },
      { texto: 'Un divisor común de $\\frac{a}{d}$ y $\\frac{b}{d}$ divide a 1: son primos relativos.', porque: '1 es combinación lineal de ellos.' },
    ] },
  ],
};
