#!/usr/bin/env python3
"""Tiny local web server for DukaanBuddy (no installs needed, only Python 3).

    python serve.py          -> http://localhost:8000
    python serve.py 9000     -> choose another port

Open the printed http://localhost link on your laptop. The microphone and
"Install app" work on http://localhost. To use it on your phone, deploy the
folder to any HTTPS static host (see README.txt) - phones need HTTPS for the
microphone and for installing.
"""
import http.server
import os
import socket
import sys
import webbrowser

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.webmanifest': 'application/manifest+json',
        '.js': 'text/javascript',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')  # always show your latest edits
        super().end_headers()

    def log_message(self, fmt, *args):  # keep the console quiet
        pass


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return None


with http.server.ThreadingHTTPServer(('0.0.0.0', port), Handler) as httpd:
    url = f'http://localhost:{port}/assistant.html'
    print('\nDukaanBuddy is running')
    print(f'  Laptop : {url}')
    ip = lan_ip()
    if ip:
        print(f'  Phone on same Wi-Fi (typing + dashboard only, no mic/install): http://{ip}:{port}/assistant.html')
    print('  Press Ctrl+C to stop.\n')
    try:
        webbrowser.open(url)
    except Exception:
        pass
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nStopped.')
