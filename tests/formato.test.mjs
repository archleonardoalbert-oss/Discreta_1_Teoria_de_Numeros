// Auditoría de formato: todo el texto del curso tiene que verse limpio. Se recorren todos los módulos de
// contenido, se extraen las fórmulas ($…$ y $$…$$) de cada cadena y se renderizan con KaTeX en modo estricto
// de errores; además, fuera de las fórmulas no puede quedar LaTeX crudo (\binom, \frac, ^{…}, _{…}) ni un $ suelto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { OPCIONES_KATEX } from '../combinatoria/motor/macros.js';

const require = createRequire(import.meta.url);
const katex = require('../vendor/katex/katex.min.js');
const RAIZ = new URL('../combinatoria/contenido/', import.meta.url).pathname;

const archivos = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? archivos(p) : p.endsWith('.js') ? [p] : []; });

/** Parte una cadena en trozos de texto y de fórmula, como lo hace auto-render ($$ primero, luego $; \$ es un dólar). */
export function trozos(s) {
  const out = []; let i = 0, texto = '';
  while (i < s.length) {
    if (s[i] === '\\' && s[i + 1] === '$') { out.push({ texto }, { escapado: s.slice(Math.max(0, i - 30), i + 10) }); texto = ''; i += 2; continue; }
    const doble = s.startsWith('$$', i), del = doble ? '$$' : s[i] === '$' ? '$' : null;
    if (!del) { texto += s[i++]; continue; }
    let j = i + del.length;
    for (; j < s.length; j++) { if (s[j] === '\\') { j++; continue; } if (s.startsWith(del, j)) break; }
    if (j >= s.length) { out.push({ texto }, { suelto: s.slice(i, i + 40) }); return out; }
    out.push({ texto }, { tex: s.slice(i + del.length, j), display: doble }); texto = ''; i = j + del.length;
  }
  out.push({ texto });
  return out;
}

const CRUDO = /\\(binom|frac|cdot|sum|prod|equiv|pmod|mid|nmid|varphi|lfloor|rceil|ldots|le|ge|ne|in|sqrt|mathbb|bar|overline)\b|\^\{|_\{/;

function revisar(s, donde, fallos) {
  // Las etiquetas HTML y las entidades no son texto visible con LaTeX.
  // Lo que va dentro de <code> no lo toca auto-render (es literal, como el blanco $ de las máquinas).
  for (const t of trozos(s.replace(/<code>[\s\S]*?<\/code>/g, 'código'))) {
    if (t.suelto) fallos.push(`${donde}: «$» sin cerrar cerca de «${t.suelto}»`);
    else if (t.escapado) fallos.push(`${donde}: «\\$» fuera de fórmula (auto-render lo toma como delimitador; usa <code>$</code>) en «${t.escapado}»`);
    else if (t.tex !== undefined && /(^|[^\\a-zA-Z])(ldots|cdots|binom|frac|equiv|cdot|sum|mid|varphi|pmod)\b/.test(t.tex)) fallos.push(`${donde}: comando sin barra (se perdió un \\ en el texto JS) en «${t.tex.slice(0, 60)}»`);
    else if (t.tex !== undefined && /<[a-zA-Z\/!]/.test(t.tex)) fallos.push(`${donde}: «<» dentro de una fórmula se lee como etiqueta HTML (usa \\lt) en «${t.tex.slice(0, 60)}»`);
    else if (t.tex !== undefined) {
      try { katex.renderToString(t.tex, { ...OPCIONES_KATEX, throwOnError: true, displayMode: t.display }); } catch (e) { fallos.push(`${donde}: ${e.message.slice(0, 120)} en «${t.tex.slice(0, 60)}»`); }
    } else {
      const visible = t.texto.replace(/<[^>]*>/g, '');
      if (CRUDO.test(visible)) fallos.push(`${donde}: LaTeX fuera de fórmula en «${visible.match(CRUDO).input.slice(Math.max(0, visible.search(CRUDO) - 20), visible.search(CRUDO) + 30)}»`);
    }
  }
}

function recorrer(v, donde, fallos, vistos = new Set()) {
  if (typeof v === 'string') { if (v.includes('$') || CRUDO.test(v)) revisar(v, donde, fallos); return; }
  if (!v || typeof v !== 'object' || vistos.has(v)) return;
  vistos.add(v);
  for (const [k, x] of Object.entries(v)) {
    // tex (de pistas «simbolos» y escenas) es LaTeX puro: se renderiza entero.
    if ((k === 'tex' || k === 'todo') && typeof x === 'string' && !x.includes('$')) {
      try { katex.renderToString(x, { ...OPCIONES_KATEX, throwOnError: true, displayMode: true }); } catch (e) { fallos.push(`${donde}.${k}: ${e.message.slice(0, 120)}`); }
      continue;
    }
    // Datos de máquinas y ejemplos de cinta: símbolos, no texto con fórmulas.
    if (['codigo', 'src', 'svg', 'css', 'blanco', 'alfabeto', 'delta', 'simbolos', 'ejemplos', 'referencia'].includes(k)) continue;
    recorrer(x, `${donde}.${k}`, fallos, vistos);
  }
}

test('formato: todas las fórmulas del contenido se renderizan y no queda LaTeX suelto', async () => {
  const fallos = [];
  for (const f of archivos(RAIZ)) {
    const m = await import(pathToFileURL(f));
    recorrer(m, f.slice(RAIZ.length), fallos);
  }
  assert.deepEqual(fallos, []);
});

test('formato: los casos generados por los retos también se renderizan', async () => {
  const fallos = [];
  for (const f of archivos(RAIZ).filter((p) => /\/\d+\/retos\.js$/.test(p))) {
    const { default: R } = await import(pathToFileURL(f));
    for (const [parada, retos] of Object.entries(R)) for (const r of retos) {
      if (r.tipo !== 'casos') continue;
      let x = 7; const rng = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e6) / 1e6; };
      for (let i = 0; i < 30; i++) revisar(r.caso(rng).dato, `${parada}/${r.id}`, fallos);
    }
  }
  assert.deepEqual(fallos, []);
});
