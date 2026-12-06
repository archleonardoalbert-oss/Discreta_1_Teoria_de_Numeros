// Segundo Trabajo de Control (2do Examen Intrasemestral), curso 2024.
import { animTC2p1, animTC2p3 } from './animaciones/tc-2024.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

export default {
  id: 'tc2-2024', titulo: 'Trabajo de control 2', cabecera: 'Matemática discreta I · 2do Examen Intrasemestral · Curso 2024',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Demuestre el teorema chino del resto.',
      conceptos: ['5-4-chino', '5-1-residuos', '3-1-lema-euclides'],
      pistas: [
        `Es el ${enlace('5-4-chino', 'Teorema Chino del Resto')} (Libro V). Recuerda su enunciado exacto: con módulos coprimos, el sistema tiene solución única módulo el producto.`,
        'Hay dos cosas que probar: que existe solución y que es única. Empieza por la unicidad.',
        'Coloca cada número de $0$ a $mn - 1$ en la casilla (su resto entre $m$, su resto entre $n$). ¿Pueden dos caer en la misma?',
        'Si no se repiten y hay tantos números como casillas, ¿qué pasa con las casillas?',
      ],
      solucion: [
        { texto: '<b>Enunciado.</b> Si $(m, n) = 1$, para todo $a, b$ el sistema $x \\equiv a \\pmod m$, $x \\equiv b \\pmod n$ tiene solución, y es única módulo $mn$. Se coloca cada $x \\in \\{0, \\ldots, mn - 1\\}$ en la casilla $(x \\bmod m,\\ x \\bmod n)$.', porque: 'Hay $m \\cdot n$ casillas.' },
        { texto: 'Dos números distintos no comparten casilla: si $x \\equiv y$ módulo $m$ y módulo $n$, entonces $m \\mid x - y$ y $n \\mid x - y$, y como $(m, n) = 1$, $mn \\mid x - y$; pero $0 < |x - y| < mn$.', porque: 'Lema de Euclides: si $m \\mid nk$ y $(m, n) = 1$, entonces $m \\mid k$.' },
        { texto: 'Son $mn$ números en $mn$ casillas sin repetir: todas las casillas se ocupan, una vez cada una. La casilla $(a \\bmod m, b \\bmod n)$ da la solución, y la unicidad es lo del paso anterior.', porque: 'Una aplicación inyectiva entre conjuntos finitos del mismo tamaño es biyectiva.' },
      ],
      animacion: animTC2p1,
      tecnica: 'Una forma rápida de probar existencia y unicidad a la vez: contar. Si la asignación no repite y hay tantos objetos como casillas, cubre todo.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: `Diga Verdadero o Falso, justifique en cada caso:
<ul class="incisos"><li>Sean $a, b, n \\in \\mathbb{N}$ tales que $a \\ne b$; $1 < a, b < n$, entonces $\\binom{n}{a}$ y $\\binom{n}{b}$ nunca son primos relativos.</li>
<li>Sea $p$ primo, entonces $p \\mid \\binom{2p}{p} - 2$.</li></ul>`,
      conceptos: ['8-5-lider', '8-2-binomio', '3-1-lema-euclides'],
      pistas: [
        `Las dos son verdaderas y salen de identidades combinatorias (Libro VIII), como el ${enlace('8-5-lider', 'comité con líder')}, junto con el ${enlace('3-1-lema-euclides', 'Lema de Euclides')}.`,
        'Para la primera, cuenta de dos formas «un comité de $b$ personas y, dentro, un subcomité de $a$».',
        'Si $\\binom{n}{a}$ y $\\binom{n}{b}$ fueran coprimos, $\\binom{n}{a}$ tendría que dividir a un número más pequeño que él.',
        'Para la segunda, escribe $\\binom{2p}{p}$ eligiendo entre $p$ chicas y $p$ chicos, y recuerda qué binomiales $\\binom{p}{k}$ son múltiplos de $p$.',
      ],
      solucion: [
        { texto: '<b>Primera, verdadera.</b> Sea $a < b$. Contando «comité de $b$ con subcomité de $a$» de dos maneras: $\\binom{n}{b}\\binom{b}{a} = \\binom{n}{a}\\binom{n-a}{b-a}$.', porque: 'Primero el comité y dentro el subcomité, o primero el subcomité y luego el resto del comité.' },
        { texto: 'Si $\\left(\\binom{n}{a}, \\binom{n}{b}\\right) = 1$, entonces $\\binom{n}{a} \\mid \\binom{b}{a}$. Pero $0 < \\binom{b}{a} < \\binom{n}{a}$ porque $b < n$: imposible. Nunca son coprimos.', porque: 'Lema de Euclides.' },
        { texto: '<b>Segunda, verdadera.</b> Eligiendo $p$ personas entre $p$ chicas y $p$ chicos: $\\binom{2p}{p} = \\sum_{k=0}^{p} \\binom{p}{k}\\binom{p}{p-k} = \\sum_{k=0}^{p} \\binom{p}{k}^2$.', porque: 'Principio de la suma según el número $k$ de chicas.' },
        { texto: 'Para $0 < k < p$, $p \\mid \\binom{p}{k}$. Solo quedan $k = 0$ y $k = p$: $\\binom{2p}{p} \\equiv 1 + 1 = 2 \\pmod p$.', porque: 'El primo $p$ está en el numerador de $\\frac{p!}{k!(p-k)!}$ y no en el denominador.' },
      ],
      tecnica: 'Una identidad de «comité dentro de comité» relaciona binomiales de la misma fila; con ella, la divisibilidad se reduce a comparar tamaños.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: `Demuestre que:
<ul class="incisos"><li>$\\sum_{k=1}^{n} k(n - k) = \\sum_{k=1}^{n} \\binom{k}{2}$</li>
<li>${corregido('$\\sum_{k=1}^{n} k^2\\binom{n}{k} = 2^{n-2}(n)(n + 1)$', 'k en lugar de k², y así es falsa')}</li></ul>`,
      conceptos: ['8-6-hockey', '8-5-lider', '7-6-combinacion'],
      pistas: [
        `Razonamiento combinatorio (Libro VIII): el ${enlace('8-6-hockey', 'palo de hockey')} y los ${enlace('8-5-lider', 'comités con líder')}. Ojo: la segunda tiene una errata, comprueba $n = 2$.`,
        'Para la primera, busca un problema cuya respuesta sea $\\binom{n+1}{3}$ y que se pueda contar por un elemento especial.',
        'Elige 3 números de $\\{0, 1, \\ldots, n\\}$ y cuenta según cuál es el del medio.',
        'Para la segunda (con $k^2$): comités con presidente y secretario, que pueden ser la misma persona.',
      ],
      solucion: [
        { texto: 'Se eligen 3 números de $\\{0, 1, \\ldots, n\\}$: hay $\\binom{n+1}{3}$ formas.', porque: 'Combinaciones.' },
        { texto: 'Si el del medio es $k$, el menor se elige entre $0, \\ldots, k-1$ ($k$ formas) y el mayor entre $k+1, \\ldots, n$ ($n - k$): $\\sum_k k(n-k) = \\binom{n+1}{3}$.', porque: 'Principio del producto y de la suma.' },
        { texto: 'Por el palo de hockey (contar por el mayor de los tres), $\\sum_{k=1}^{n} \\binom{k}{2} = \\binom{n+1}{3}$. Los dos lados valen lo mismo.', porque: 'Si el mayor es $k + 1$, los otros dos se eligen entre $0, \\ldots, k$.' },
        { texto: 'La segunda, tal como está escrita, es falsa: con $n = 2$, $\\sum k\\binom{2}{k} = 4$ y $2^0 \\cdot 2 \\cdot 3 = 6$. Lo cierto es $\\sum k^2 \\binom{n}{k} = 2^{n-2}n(n+1)$: comités de $n$ personas con presidente y secretario, que pueden coincidir.', porque: 'Con $k$ personas hay $\\binom{n}{k}$ comités y $k^2$ formas de elegir los dos cargos.' },
        { texto: 'Contando primero los cargos: si es la misma persona, $n \\cdot 2^{n-1}$; si son distintas, $n(n-1) \\cdot 2^{n-2}$. Suma: $2^{n-2}n(2 + n - 1) = 2^{n-2}n(n+1)$.', porque: 'El resto del comité es cualquier subconjunto de los demás.' },
      ],
      animacion: animTC2p3,
      tecnica: 'Para una suma con $k(n-k)$, piensa en tres elementos con el $k$ en medio; para $k^2\\binom{n}{k}$, en dos cargos que pueden recaer en la misma persona.',
    },
  ],
};
