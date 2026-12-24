// Aufruf: jsc pruefung/leiste.js – Menüleiste: jeder Bereich hat Zeichen, Namen und ein Ziel im Spiel, die großen Fenster gibt es wirklich, Schattenrisse passen zur Artenliste des Pfotenbuchs
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FEHLER ' + t); } }, L = readFile('js/leiste.js'), S = readFile('js/spiel.js'), Z = readFile('js/zeichen.js'), html = readFile('index.html');
const quelle = [...html.matchAll(/<script[^>]* src="(js\/[^"]+)"/g)].map(m => m[1]), alles = quelle.filter(q => q !== 'js/leiste.js').map(q => readFile(q)).join('\n'), B = [...L.match(/LE\.B = \[(.*?)\];/)[1].matchAll(/\['(\w+)', '([^']+)', '(\w+)'\]/g)];
ok(B.length === 7, 'sieben Bereiche erwartet, gefunden: ' + B.length); ok(new Set(B.map(b => b[1])).size === B.length, 'Bereich doppelt');
const a = S.indexOf('async function bereich(k)'), teil = S.slice(a, a + 6000); ok(a > 0, 'bereich(k) fehlt');
for (const [, k, t, z] of B) { ok(new RegExp(`\\b${z}:`).test(Z), `Zeichen ${z} fehlt`); ok(t.length < 11, `${t} ist zu lang für die Leiste`); if (k !== 'start') ok(teil.includes(`'${k}'`), `Bereich ${k} wird im Spiel nicht geöffnet`); }
for (const k of L.match(/GROSS = \/([^/]+)\//)[1].split('|')) ok(alles.includes(k), `Fensterklasse ${k} benutzt niemand`);
ok(quelle.indexOf('js/leiste.js') === quelle.indexOf('js/ui.js') + 1, 'leiste.js muss direkt nach ui.js laden');
/* Schattenrisse: Anzahl und Prüfzahl der Artenliste */
ok(/PB\.leiste\?\.fenster/.test(readFile('js/ui.js')), 'UI.zeig meldet Fenster nicht an'); const m = readFile('js/lexikon.js').match(/SCH = LX\.SCH = \{ n: (\d+), h: (\d+) \}/); ok(!!m, 'Angaben zu den Schattenrissen fehlen');
globalThis.window = globalThis; globalThis.setTimeout = globalThis.setTimeout || (() => 0); for (const q of ['daten', 'sammlung', 'legenden', 'reaktion', 'regeln', 'taktik', 'lagen', 'schrecken', 'neuland', 'kleintiere', 'attacken', 'stollen', 'schurken', 'schauer']) load(`js/${q}.js`); const LX = {}, { ARTEN, INSELN } = PB, N = LX.liste = [], zeile = readFile('js/lexikon.js').match(/const N = LX\.liste = \[\]; (\{.*\})\n/)[1]; new Function('N', 'PB', 'ARTEN', 'INSELN', zeile)(N, PB, ARTEN, INSELN);
const h = N.reduce((h, a) => [...a].reduce((h, q) => (h * 31 + q.charCodeAt(0)) >>> 0, h), 7); ok(N.length === +m[1] && h === +m[2], `Artenliste hat sich geändert (${N.length}, ${h}): bilder/schatten.png neu erzeugen`);
print(f ? `${f} von ${n} falsch` : `Alles gut: ${n} Prüfungen`); if (f) quit(1);
