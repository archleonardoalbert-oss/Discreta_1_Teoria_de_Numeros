#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Abre el curso de Discreta I y Computabilidad en tu navegador predeterminado.

    Windows:        doble clic en este archivo, o   py abrir_curso.py
    Linux y macOS:  python3 abrir_curso.py

Solo necesita Python 3: no hay que instalar nada más, y funciona sin internet.

Opciones:
    --sin-abrir     sirve el curso sin abrir el navegador
    --puerto N      empieza a buscar puerto en N (por defecto, 8780)
"""
from __future__ import print_function
import os
import sys

if sys.version_info[0] < 3:
    sys.exit("Este programa necesita Python 3. Prueba con:  python3 abrir_curso.py")

import http.client
import socketserver
import threading
import webbrowser
from http.server import HTTPServer, SimpleHTTPRequestHandler

RAIZ = os.path.dirname(os.path.abspath(__file__))
PUERTO = 8780                  # siempre el mismo si está libre: el progreso se guarda en el navegador y depende de él
QUIEN = "/__abrir_curso"       # responde la carpeta del curso; así una segunda ventana reconoce a la primera

# Los tipos se fijan aquí porque en algunos Windows el registro dice que un .js es texto, y el navegador no lo ejecuta.
TIPOS = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json",
    ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif",
    ".woff2": "font/woff2", ".ttf": "font/ttf", ".pdf": "application/pdf",
}


class Paginas(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **TIPOS)

    def do_GET(self):
        if self.path != QUIEN:
            return SimpleHTTPRequestHandler.do_GET(self)
        cuerpo = RAIZ.encode("utf-8", "replace")
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        SimpleHTTPRequestHandler.end_headers(self)

    def log_message(self, *args):
        pass


class Servidor(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = os.name != "nt"   # en Windows dejaría que dos programas compartieran el puerto

    def server_bind(self):
        # sin buscar el nombre del equipo, que en algunas redes tarda muchos segundos
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address[:2]

    def handle_error(self, request, client_address):
        pass   # el navegador corta conexiones a menudo: no es un fallo del curso


def decir(texto):
    """Escribe en la terminal; si no sabe escribir tildes, pone un signo en su lugar en vez de fallar."""
    try:
        print(texto, flush=True)
    except UnicodeEncodeError:
        print(texto.encode("ascii", "replace").decode("ascii"), flush=True)


def es_este_curso(puerto):
    """¿Quien ocupa el puerto es este mismo curso, abierto en otra ventana?"""
    con = http.client.HTTPConnection("127.0.0.1", puerto, timeout=2)
    try:
        con.request("GET", QUIEN)
        r = con.getresponse()
        return r.status == 200 and r.read() == RAIZ.encode("utf-8", "replace")
    except (OSError, http.client.HTTPException):
        return False
    finally:
        con.close()


def preparar(primero):
    """El servidor en el primer puerto libre, o (None, puerto) si el curso ya está abierto."""
    for puerto in range(primero, primero + 50):
        try:
            return Servidor(("127.0.0.1", puerto), Paginas), puerto
        except OSError:
            if es_este_curso(puerto):
                return None, puerto
    raise OSError("no hay ningún puerto libre entre {} y {}".format(primero, primero + 49))


def abrir(url):
    try:
        abierto = webbrowser.open(url)
    except Exception:
        abierto = False
    if not abierto:
        decir("No he podido abrir el navegador. Escribe tú esta dirección en él:\n\n    " + url)


def terminar_con_error(mensaje):
    decir("\n" + mensaje + "\n")
    if os.name == "nt" and sys.stdin and sys.stdin.isatty():
        input("Pulsa Intro para cerrar esta ventana.")   # con doble clic, la ventana se cerraría sin dejar leer
    sys.exit(1)


def main():
    args = sys.argv[1:]
    if "-h" in args or "--help" in args:
        decir(__doc__)
        return
    try:
        primero = int(args[args.index("--puerto") + 1]) if "--puerto" in args else PUERTO
    except (IndexError, ValueError):
        terminar_con_error("Después de --puerto va un número, por ejemplo:  --puerto 9000")
    if not all(os.path.exists(os.path.join(RAIZ, x)) for x in ("index.html", "combinatoria", "vendor")):
        terminar_con_error("Aquí falta el resto del curso.\n\nSi lo descargaste en un .zip, descomprime la carpeta entera y "
                           "abre el abrir_curso.py\nque hay dentro de ella.")
    os.chdir(RAIZ)
    try:
        servidor, puerto = preparar(primero)
    except OSError as e:
        terminar_con_error("No he podido abrir el curso: {}.".format(e))

    url = "http://localhost:{}/".format(puerto)
    con_navegador = "--sin-abrir" not in args
    if servidor is None:
        decir("El curso ya estaba abierto en " + url)
        if con_navegador:
            abrir(url)
        return
    decir("\n  Discreta I y Computabilidad\n\n  Abierto en " + url +
          "\n\n  Deja esta ventana abierta mientras estudias.\n  Para terminar, ciérrala o pulsa Ctrl+C.\n")
    if con_navegador:
        hilo = threading.Thread(target=abrir, args=(url,))
        hilo.daemon = True
        hilo.start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        decir("\n  Curso cerrado.")
    finally:
        servidor.server_close()


if __name__ == "__main__":
    main()
