// Portada «Biblioteca»: cuatro estanterías (Teoría de Números, Combinatoria, Computabilidad y Exámenes), un libro por tema.
import { LIBROS } from '../combinatoria/contenido/catalogo.js';

// Todos los libros usan el mismo motor (combinatoria/) y el mismo tomo.
const tomo = (l) => `
  <${l.disponible ? `a href="${l.enlace ?? `combinatoria/libro.html?l=${l.numero}`}"` : 'div aria-disabled="true"'} class="tomo-ars t-${l.color}${l.disponible ? '' : ' cerrada'}">
    <span class="numero mono">LIBRO ${l.romano}</span>
    <span class="titulo">${l.titulo}</span>
    ${l.disponible ? '' : '<span class="pronto mono">en preparación</span>'}
    <svg viewBox="0 0 120 50" aria-hidden="true">${l.ilustracion}</svg>
  </${l.disponible ? 'a' : 'div'}>`;

export function montarPortada(raiz) {
  raiz.innerHTML = `
    <header class="portada-cabecera">
      <p class="mono antetitulo">Matemática Discreta</p>
      <h1>Discreta I y Computabilidad</h1>
      <p class="subtitulo">Cada libro reúne las ideas de una conferencia. Ábrelo y recorre cada una con su animación, su demostración y sus retos.</p>
    </header>
    <header class="fila-cabecera">
      <p class="mono antetitulo">Conferencias 1 a 6</p>
      <h2>Teoría de Números</h2>
      <p class="subtitulo">Divisibilidad, primos, congruencias y restos: la aritmética de los enteros, vista en relojes, rectas y rejillas.</p>
    </header>
    <section class="estante estante-ars" aria-label="Libros de teoría de números">
      ${LIBROS.filter((l) => l.fila === 'teoria').map(tomo).join('')}
    </section>
    <header class="fila-cabecera">
      <p class="mono antetitulo">Conferencias 7, 8 y 9</p>
      <h2>Combinatoria</h2>
      <p class="subtitulo">Contar sin contar uno a uno: permutaciones, variaciones, combinaciones y todo lo que sale de ellas.</p>
    </header>
    <section class="estante estante-ars" aria-label="Libros de combinatoria">
      ${LIBROS.filter((l) => !l.fila).map(tomo).join('')}
    </section>
    <header class="fila-cabecera">
      <p class="mono antetitulo">Matemática Discreta II · Conferencias 9 y 10</p>
      <h2>Computabilidad</h2>
      <p class="subtitulo">Qué se puede calcular con un algoritmo y qué no: máquinas de Turing, la máquina universal y el problema de la parada.</p>
    </header>
    <section class="estante estante-ars" aria-label="Libros de computabilidad">
      ${LIBROS.filter((l) => l.fila === 'computabilidad').map(tomo).join('')}
    </section>
    <header class="fila-cabecera">
      <p class="mono antetitulo">Todas las pruebas de la asignatura</p>
      <h2>Exámenes</h2>
      <p class="subtitulo">Las preguntas que salieron de verdad, con una visualización para entender qué piden, pistas que te guían y la solución paso a paso.</p>
    </header>
    <section class="estante estante-ars" aria-label="Exámenes">
      ${LIBROS.filter((l) => l.fila === 'examenes').map(tomo).join('')}
    </section>`;
}
