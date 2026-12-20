#!/usr/bin/env python3
"""Cambia la escena por pasos de una parada por su película. Para cada id dado (por ejemplo 4-1-congruencia) busca
combinatoria/contenido/<n>/<id>.pelicula.js, quita `escena: {...}` y `manipulacion: '...'` de la parada, pone
`pelicula,` y añade el import. Uso: python3 herramientas/enchufar-pelicula.py 4-1-congruencia [2-4-euclides …]"""
import pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent / 'combinatoria' / 'contenido'

def saltar_cadena(s, k):
    """k apunta a la comilla de apertura; devuelve el índice de la de cierre (con plantillas ${…} anidadas)."""
    q, k = s[k], k + 1
    while s[k] != q:
        if s[k] == '\\': k += 1
        elif q == '`' and s.startswith('${', k): k = fin_de(s, k + 1, '{', '}')
        k += 1
    return k

def fin_de(s, i, abre, cierra):
    """Índice del cierre que corresponde a la apertura en s[i], saltando cadenas, plantillas y comentarios."""
    prof, k = 0, i
    while k < len(s):
        c = s[k]
        if c in '\'"`': k = saltar_cadena(s, k)
        elif s.startswith('//', k): k = s.index('\n', k)
        elif s.startswith('/*', k): k = s.index('*/', k) + 1
        elif c == abre: prof += 1
        elif c == cierra:
            prof -= 1
            if prof == 0: return k
        k += 1
    raise ValueError('sin cerrar')

for pid in sys.argv[1:]:
    n = pid.split('-')[0]
    f, peli = RAIZ / n / f'{pid}.js', RAIZ / n / f'{pid}.pelicula.js'
    if not peli.exists(): print('falta la película:', peli.name); continue
    s = f.read_text()
    m = re.search(r'^  escena: \{', s, re.M)
    if m:
        fin = fin_de(s, s.index('{', m.start()), '{', '}')
        if s[fin + 1:fin + 2] == ',': fin += 1
        s = s[:m.start()] + '  pelicula,' + s[fin + 1:]
    elif '  pelicula,' not in s:
        print('sin escena:', f.name); continue
    m = re.search(r'^  manipulacion: ', s, re.M)
    if m:
        k = m.end()
        fin = saltar_cadena(s, k)
        if s[fin + 1:fin + 2] == ',': fin += 1
        fin_linea = s.index('\n', fin)
        s = s[:m.start()] + s[fin_linea + 1:]
    linea = f"import pelicula from './{pid}.pelicula.js';"
    if linea not in s:
        ultima = list(re.finditer(r'^import .*;$', s, re.M))[-1]
        s = s[:ultima.end()] + '\n' + linea + s[ultima.end():]
    f.write_text(s)
    print('ok', f.name)
