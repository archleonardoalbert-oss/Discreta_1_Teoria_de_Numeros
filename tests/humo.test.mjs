// abrir_curso.py: la forma de abrir el curso sin el ejecutable. Nunca se abre un navegador de verdad: BROWSER apunta a un
// guion que solo apunta la dirección que recibe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), GUION = path.join(RAIZ, 'abrir_curso.py');
const PUERTO = 8930; // lejos del habitual, por si el curso está abierto

/** Lanza el guion desde otra carpeta y espera a que diga la dirección. */
async function lanzar(args, env = {}) {
  const p = spawn('python3', [GUION, '--puerto', String(PUERTO), ...args], { cwd: os.tmpdir(), env: { ...process.env, ...env } });
  const url = await new Promise((ok, mal) => {
    let s = ''; const t = setTimeout(() => mal(new Error('no dijo la dirección: ' + s)), 8000);
    p.stdout.on('data', (d) => { s += d; const m = s.match(/http:\/\/localhost:\d+\//); if (m) { clearTimeout(t); ok(m[0]); } });
    p.stderr.on('data', (d) => { s += d; });
    p.on('error', mal); p.on('exit', (c) => { clearTimeout(t); mal(new Error(`terminó con ${c}: ${s}`)); });
  });
  return { p, url };
}
const falsoNavegador = (dir) => { const f = path.join(dir, 'navegador.sh'), nota = path.join(dir, 'abierto.txt'); fs.writeFileSync(f, `#!/bin/sh\nprintf '%s\\n' "$1" >> '${nota}'\n`, { mode: 0o755 }); return { f, nota }; };
const espera = async (cond, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { if (cond()) return true; await new Promise((r) => setTimeout(r, 50)); } return false; };

test('abrir_curso.py sirve el curso desde cualquier carpeta y con el tipo correcto en cada archivo', async () => {
  const { p, url } = await lanzar(['--sin-abrir']);
  try {
    const tipos = { '': 'text/html', 'combinatoria/concepto.html?c=1-1-buen-orden': 'text/html', 'combinatoria/motor/pelicula.js': 'text/javascript', 'vendor/katex/katex.min.js': 'text/javascript', 'vendor/fuentes/fuentes.css': 'text/css', 'favicon.svg': 'image/svg+xml' };
    for (const [r, tipo] of Object.entries(tipos)) {
      const res = await fetch(url + r);
      assert.equal(res.status, 200, r || '/');
      assert.ok(res.headers.get('content-type').startsWith(tipo), `${r || '/'}: ${res.headers.get('content-type')}`);
    }
  } finally { p.kill(); }
});

test('abrir_curso.py abre el navegador predeterminado, y una segunda vez reutiliza el que ya está en marcha', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'abrir-')), { f, nota } = falsoNavegador(dir);
  const { p, url } = await lanzar([], { BROWSER: `${f} %s` });
  try {
    const abiertas = () => (fs.existsSync(nota) ? fs.readFileSync(nota, 'utf8').trim().split('\n') : []);
    assert.ok(await espera(() => abiertas().length === 1), 'no abrió el navegador');
    const otra = spawnSync('python3', [GUION, '--puerto', String(PUERTO)], { cwd: '/', env: { ...process.env, BROWSER: `${f} %s` }, timeout: 8000, encoding: 'utf8' });
    assert.equal(otra.status, 0, otra.stderr);
    assert.deepEqual(abiertas(), [url, url], 'misma dirección las dos veces: el progreso depende del puerto');
  } finally { p.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('abrir_curso.py: si el puerto lo tiene otro programa, usa el siguiente', async () => {
  const { createServer } = await import('node:http');
  const ajeno = createServer((_, r) => r.end('otra cosa')); await new Promise((ok) => ajeno.listen(PUERTO, '127.0.0.1', ok));
  try { const { p, url } = await lanzar(['--sin-abrir']); p.kill(); assert.equal(url, `http://localhost:${PUERTO + 1}/`); } finally { ajeno.close(); }
});

test('abrir_curso.py funciona en una terminal que no sabe escribir tildes', async () => {
  const { p, url } = await lanzar(['--sin-abrir'], { PYTHONIOENCODING: 'ascii' });
  try { assert.equal((await fetch(url)).status, 200); } finally { p.kill(); }
});

test('abrir_curso.py: suelto, sin el resto del curso, explica que hay que descomprimir la carpeta', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'suelto-'));
  try {
    fs.copyFileSync(GUION, path.join(dir, 'abrir_curso.py'));
    const r = spawnSync('python3', [path.join(dir, 'abrir_curso.py')], { input: '', timeout: 8000, encoding: 'utf8' });
    assert.equal(r.status, 1); assert.match(r.stdout + r.stderr, /descompr[ií]me/i);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('las páginas abiertas con doble clic (file://) dicen que se use abrir_curso.py', () => {
  const paginas = ['index.html', ...fs.readdirSync(path.join(RAIZ, 'combinatoria')).filter((x) => x.endsWith('.html')).map((x) => `combinatoria/${x}`)];
  for (const f of paginas) { const t = fs.readFileSync(path.join(RAIZ, f), 'utf8'); assert.match(t, /location\.protocol === 'file:'/, f); assert.match(t, /abrir_curso\.py/, f); assert.doesNotMatch(t, /abrir-biblioteca/, f); }
});
