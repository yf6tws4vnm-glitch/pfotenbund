/* Prüft, dass kein PB-Name von zwei Dateien vergeben wird: Die spätere Datei würde die frühere still ersetzen. Aufruf: jsc pruefung/namen.js */
const ERLAUBT = { stand: 'wird beim Laden gesetzt', menschRezept: 'wird bewusst umhüllt' }, wo = {}, html = readFile('index.html'), L = [...html.matchAll(/src="(js\/[a-z0-9]+\.js)"/g)].map(m => m[1]); let n = 0;
for (const f of L) for (const m of readFile(f).matchAll(/(?:^|[;{},\s(])PB\.([A-Za-z_]+) = (?!=)/g)) { (wo[m[1]] ||= new Set()).add(f); n++; }
const F = Object.entries(wo).filter(([k, s]) => s.size > 1 && !ERLAUBT[k]).map(([k, s]) => `PB.${k} steht in ${[...s].join(' und ')}`); const sw = readFile('sw.js'); for (const f of L) if (!sw.includes(f.slice(3, -3))) F.push(f + ' fehlt in sw.js');
print(F.length ? 'FEHLER ' + F.join(' | ') : `alles in Ordnung (${L.length} Dateien, ${n} Namen)`);
