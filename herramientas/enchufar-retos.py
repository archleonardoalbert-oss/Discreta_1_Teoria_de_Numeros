#!/usr/bin/env python3
"""Sustituye el bloque `retos: [...]` de cada parada de un libro por `retos: RETOS['<id>']`, tomados de
combinatoria/contenido/<n>/retos.js. Uso: python3 herramientas/enchufar-retos.py <número de libro>"""
import pathlib, re, sys

def fin_de_array(s, i):
    """Índice del ']' que cierra el '[' de s[i], saltando cadenas, plantillas y comentarios."""
    prof, k = 0, i
    while k < len(s):
        c = s[k]
        if c in '\'"`':
            q, k = c, k + 1
            while s[k] != q:
                if s[k] == '\\': k += 1
                elif q == '`' and s.startswith('${', k):
                    k = fin_llaves(s, k + 1)
                k += 1
        elif s.startswith('//', k): k = s.index('\n', k)
        elif s.startswith('/*', k): k = s.index('*/', k) + 1
        elif c == '[': prof += 1
        elif c == ']':
            prof -= 1
            if prof == 0: return k
        k += 1
    raise ValueError('array sin cerrar')

def fin_llaves(s, i):
    prof, k = 0, i
    while True:
        c = s[k]
        if c in '\'"`':
            q, k = c, k + 1
            while s[k] != q:
                if s[k] == '\\': k += 1
                k += 1
        elif c == '{': prof += 1
        elif c == '}':
            prof -= 1
            if prof == 0: return k
        k += 1

n = sys.argv[1]
carpeta = pathlib.Path(__file__).resolve().parent.parent / 'combinatoria' / 'contenido' / n
for f in sorted(carpeta.glob(f'{n}-*.js')):
    s = f.read_text()
    m = re.search(r'^  retos: \[', s, re.M)
    if not m: print('sin retos:', f.name); continue
    ini = m.start(); fin = fin_de_array(s, s.index('[', ini))
    if s[fin + 1:fin + 2] == ',': fin += 1
    pid = f.stem
    s = s[:ini] + f"  retos: RETOS['{pid}'],{'' if s[fin:fin+1] == ',' else ''}" + s[fin + 1:]
    if "import RETOS from './retos.js';" not in s:
        ultima = list(re.finditer(r'^import .*;$', s, re.M))[-1]
        s = s[:ultima.end()] + "\nimport RETOS from './retos.js';" + s[ultima.end():]
    f.write_text(s)
    print('ok', f.name)
