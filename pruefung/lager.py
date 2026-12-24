#!/usr/bin/env python3
"""Schreibt die Dateiliste mit Prüfsummen in sw.js. Vor jeder Veröffentlichung aufrufen:
     python3 pruefung/lager.py           Liste erneuern
     python3 pruefung/lager.py pruefe    nur prüfen (Fehler, wenn sie nicht zum Projekt passt)"""
import hashlib, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
html = open('index.html', encoding='utf-8').read()
namen = ['index.html', 'stil.css', 'manifest.webmanifest'] + re.findall(r'<script[^>]* src="([^"]+)"', html) + ['bilder/katzen.png', 'bilder/schatten.png', 'bilder/symbol-192.png']
assert len(namen) == len(set(namen)), 'Datei doppelt in index.html'
fehlt = [n for n in namen if not os.path.isfile(n)]; assert not fehlt, fehlt
ohne = [f'js/{f}' for f in sorted(os.listdir('js')) if f.endswith('.js') and f'js/{f}' not in namen]; assert not ohne, f'nicht in index.html: {ohne}'
summe = lambda b: hashlib.sha256(b).hexdigest()
L = [f"  '{n}': '{summe(open(n, 'rb').read())[:16]}'" for n in namen]
block = "const LAGER = 'pfotenbund-" + summe('\n'.join(L).encode())[:10] + "', DATEIEN = {\n" + ',\n'.join(L) + '\n};'
alt = open('sw.js', encoding='utf-8').read()
neu, n = re.subn(r"const LAGER = '[^']*', DATEIEN = \{.*?\n\};", lambda m: block, alt, flags=re.S)
assert n == 1, 'Platz für die Liste in sw.js nicht gefunden'
if sys.argv[1:] == ['pruefe']:
    print('Lager stimmt' if neu == alt else 'FEHLER: sw.js passt nicht zum Projekt. Bitte pruefung/lager.py aufrufen.'); sys.exit(neu != alt)
if neu != alt: open('sw.js', 'w', encoding='utf-8').write(neu)
print(f"{len(namen)} Dateien, {'erneuert' if neu != alt else 'unverändert'}")
