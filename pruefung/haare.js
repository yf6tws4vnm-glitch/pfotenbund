// Aufruf: jsc pruefung/haare.js – Haare: jede Frisur hat Strähnen, alle Punkte liegen am Kopf, Augen bleiben frei, Hüte schneiden sauber ab, nur langes Haar bekommt Schwungknochen
globalThis.window = globalThis; globalThis.setTimeout = globalThis.setTimeout || (() => 0); globalThis.THREE = {}; load('js/daten.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; if (f < 25) print('FEHLER ' + t); } };
PB.F ||= () => ({ r: 0, g: 0, b: 0 }); PB.lerp ||= (a, b, t) => a + (b - a) * t; PB.sstep ||= (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
load('js/haar.js'); const HA = PB.haare, lauf = (frisur, kopf, hut) => { const R = { kn: [], K(...q) { this.kn.push(q); return this; } }; HA.auf(R, { frisur, kopf, haar: '#334455', akzent: '#aa0000' }, hut); return R; };
for (const k in PB.FRISUREN) {
  ok(HA.STIL[k], `Frisur ${k} hat keine Strähnen`); const R = lauf(k, 'ohne', false), S = R.straehnen.filter(q => q.P); ok(S.length >= 24 && S.length < 90, `${k}: ${S.length} Strähnen`);
  for (const q of S) { ok(q.w > .01 && q.w < .1 && q.n >= 4, `${k}: Breite ${q.w}`); for (const p of q.P) { ok(p.length === 3 && p.every(Number.isFinite), `${k}: Punkt ${p}`); ok(Math.hypot(p[0], p[2]) < .3 && p[1] > 1 && p[1] < 1.78, `${k}: Punkt weit weg ${p.map(x => x.toFixed(2))}`); } }
  /* Vor den Augen (x .03–.065, y unter 1.45) endet nichts, außer beim Seitenscheitel auf einer Seite */
  const zu = s => S.some(q => { const p = q.P[q.P.length - 1]; return p[2] > .07 && p[1] < 1.45 && p[0] * s > .025 && p[0] * s < .07; }); ok(!(zu(1) && zu(-1)), `${k}: beide Augen verdeckt`); if (k !== 'scheitel') ok(!zu(1) && !zu(-1), `${k}: Auge verdeckt`);
  /* Beide Seiten sind bedeckt */ for (const s of [-1, 1]) ok(S.some(q => q.P.some(p => p[0] * s > .09)), `${k}: Seite kahl`); ok(S.some(q => q.P.some(p => p[2] < -.1)), `${k}: Hinterkopf kahl`);
  const lang = Math.min(...S.map(q => Math.min(...q.P.map(p => p[1])))) < 1.3; ok(!lang || R.kn.length === 2 && R.haarK, `${k}: langes Haar ohne Schwung`); ok(lang || !R.kn.length, `${k}: kurzes Haar mit Schwungknochen`);
  for (const h of ['zylinder', 'helm', 'pelz', 'topf', 'kapuze', 'hexe', 'neuer Hut']) { const H = lauf(k, h, true).straehnen; ok(H.every(q => q.band ? q.band[1] < 1.6 : q.kante < 1.6), `${k} unter ${h}: Kante fehlt oder Band steckt im Hut`); if (h === 'kapuze') ok(H.every(q => q.band || q.P[q.P.length - 1][2] >= -.02), `${k} sticht hinten durch die Kapuze`); }
}
print(`${n} Prüfungen, ${f ? f + ' falsch' : 'alles richtig'}`); if (f) throw Error('nicht bestanden');
