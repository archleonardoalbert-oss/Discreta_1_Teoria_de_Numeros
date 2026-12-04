"""Empaqueta una .app de macOS en una imagen .dmg, sin necesitar un Mac.

La imagen es ISO 9660 con Rock Ridge (conserva los permisos de ejecución y los enlaces simbólicos) y Joliet:
macOS la monta con un doble clic como cualquier .dmg. Dentro van la app y un acceso a /Applications.

Uso: python dmg.py <ruta/App.app> <salida.dmg> <nombre del volumen>
Necesita pycdlib (pip install pycdlib).
"""
import os
import re
import sys
from pathlib import Path

import pycdlib

app, salida, volumen = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
iso = pycdlib.PyCdlib()
iso.new(interchange_level=4, rock_ridge='1.09', joliet=3, vol_ident=re.sub(r'[^A-Z0-9_]', '_', volumen.upper())[:16])

usados = set()


def iso_nombre(padre, nombre):
    """Nombre ISO 9660 único dentro de su carpeta (el nombre real lo guarda Rock Ridge)."""
    base = re.sub(r'[^A-Z0-9_.]', '_', nombre.upper())[:30] or 'X'
    candidato, i = base, 1
    while f'{padre}/{candidato}' in usados:
        candidato, i = f'{base[:26]}_{i}', i + 1
    usados.add(f'{padre}/{candidato}')
    return f'{padre}/{candidato}'


def joliet(ruta_real):
    return '/' + '/'.join(p[:64] for p in ruta_real.parts)


abiertos = []


def agregar(origen, iso_padre, real_padre):
    for hijo in sorted(origen.iterdir()):
        real = real_padre / hijo.name
        ruta = iso_nombre(iso_padre, hijo.name)
        if hijo.is_dir():
            iso.add_directory(ruta, rr_name=hijo.name, joliet_path=joliet(real), file_mode=0o040755)
            agregar(hijo, ruta, real)
        else:
            modo = 0o100755 if os.access(hijo, os.X_OK) else 0o100644
            fp = open(hijo, 'rb')
            abiertos.append(fp)
            iso.add_fp(fp, hijo.stat().st_size, ruta + ';1',
                       rr_name=hijo.name, joliet_path=joliet(real) + ';1', file_mode=modo)


raiz_app = iso_nombre('', app.name)
iso.add_directory(raiz_app, rr_name=app.name, joliet_path=joliet(Path(app.name)), file_mode=0o040755)
agregar(app, raiz_app, Path(app.name))
iso.add_symlink(iso_nombre('', 'Applications') + ';1', rr_symlink_name='Applications', rr_path='/Applications')

iso.write(str(salida))
iso.close()
for fp in abiertos:
    fp.close()
print(f'{salida} ({salida.stat().st_size // 1024} KB)')
