// Aufruf: jsc pruefung/ereignis.js – Weltereignisse: Plan, Uhr, gleicher Ablauf auf zwei Geräten, Zählung, Spielstand
globalThis.window = globalThis; for (const f of ['daten', 'sammlung', 'legenden', 'stollen', 'reaktion', 'regeln', 'taktik', 'lagen', 'schrecken', 'neuland']) load('js/' + f + '.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FEHLER ' + t); } }, gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* Nur der Regelteil der Datei: Alles danach zeichnet */
const teil = (d, a, b) => { const q = readFile(d), i = a ? q.indexOf(a) : 0, j = q.indexOf(b, i); if (i < 0 || j < 0) throw Error('Stelle fehlt in ' + d); return q.slice(i, j); };
PB.ui = { meld() {}, el: () => ({}), esc: x => x }; PB.abenteuer = { neu: () => ({ alt: 1 }), ganz: (o, s) => { o.alt = s.alt; } }; globalThis.setTimeout = globalThis.setTimeout || (() => 0); globalThis.THREE = {}; PB.sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
new Function('PB', 'sstep', teil('js/optik.js', 'const TAG = 900;', '\nPB.tag =') + '\n' + readFile('js/optik.js').split('\n').find(z => z.startsWith('PB.tag =')))(PB, PB.sstep);
(0, eval)(teil('js/ereignis.js', '', '/* ---------- Himmel und Licht') + '})();');
const EV = PB.ereignis, AB = PB.abenteuer, ART = EV.ART, KEYS = Object.keys(ART); let uhr = 0; Date.now = () => uhr * 1000; const TAG = 900, T0 = 1990000 * TAG;
/* Texte und Zeiten */
for (const k of KEYS) { const a = ART[k]; for (const q of ['n', 'z', 'f', 'was', 'zaehlt', 'spruch', 'vor', 'nach', 'text', 'lohn']) ok(a[q], `${k}: ${q} fehlt`); ok(a.von > .022 && a.von < a.bis && a.bis < 1 && a.soll > 0, k + ': Zeiten'); ok((a.bis - a.von) * TAG >= 120, k + ': zu kurz'); }
for (const q of ['asche', 'zug']) for (const w of ['blut', 'stern']) ok(ART[q].bis <= ART[w].von, q + ' überschneidet ' + w);
for (const id of EV.ORTE) ok(PB.INSELN[id] || id === 'dorf', 'Ort unbekannt: ' + id);
/* Plan: abwechslungsreich, keine lange Flaute */
const zahl = { ohne: 0 }; let flaute = 0, max = 0; for (let d = 1990000; d < 1996000; d++) { const P = EV.plan(d); ok(gleich(P, EV.plan(d)), 'Plan wechselt'); for (const k of [P.tag, P.nacht]) if (k) zahl[k] = (zahl[k] || 0) + 1; if (!P.tag && !P.nacht) { zahl.ohne++; max = Math.max(max, ++flaute); } else flaute = 0; }
for (const k of KEYS) ok(zahl[k] > 6000 * .27 && zahl[k] < 6000 * .45, `${k} kommt ${zahl[k]} von 6000 Tagen`); ok(max <= 8, 'Flaute ' + max + ' Tage');
/* Uhr: Beide Geräte sehen dasselbe, auch mit verschiedenem Fortschritt */
const A = { insel: 'wiese', ereignis: AB.neu().ereignis }, B = { insel: 'wiese', ereignis: { nr: 7, n: 3, weg: [1], fertig: 1, geleit: 1, zahl: { zug: 4 } } }; let gesehen = 0;
for (let t = 0; t < 60 * TAG; t += 7) { uhr = T0 + t; PB.stand = A; const a = EV.jetzt(); PB.stand = B; const b = EV.jetzt(); ok(!a === !b && (!a || a.k === b.k && a.nr === b.nr && a.s === b.s && a.rest === b.rest), 'Geräte uneins bei ' + t); if (a) { gesehen++; ok(a.s >= 0 && a.s <= 1 && a.rest >= 0 && a.rest <= TAG * .25 && !/undefined|NaN/.test(a.kurz), 'Anzeige bei ' + t); } }
ok(gesehen > 1000, 'Ereignisse kommen vor: ' + gesehen); PB.stand = A; for (const id of ['unterlinden', 'kielholm', 'schlacke', 'halle', undefined]) ok(EV.jetzt(id ?? 'nirgends') === null, 'Ereignis am falschen Ort: ' + id);
/* Blutmond: zählt echte Siege, keine Freundschaftskämpfe; am nächsten Tag beginnt die Zählung neu */
const tage = k => { const L = []; for (let d = 1990000; L.length < 2; d++) if (Object.values(EV.plan(d)).includes(k)) L.push(d); return L; }, um = (d, k) => { uhr = (d + (ART[k].von + ART[k].bis) / 2) * TAG; }, [d1, d2] = tage('blut');
um(d1, 'blut'); ok(EV.jetzt()?.k === 'blut' && EV.wut() > 1 && EV.stufe() === 2 && EV.elite() > .2 && EV.plus('wild') === .5 && !EV.plus('duell') && !EV.plus('cup'), 'Wirkung des Blutmonds'); for (const t of ['wild', 'duell', 'cup', 'boss']) EV.sieg(t); ok(A.ereignis.n === 2 && EV.jetzt().stand === 2, 'Siege gezählt: ' + A.ereignis.n);
um(d2, 'blut'); ok(EV.jetzt().stand === 0, 'alter Fortschritt gilt weiter'); EV.sieg('wild'); ok(A.ereignis.n === 1 && A.ereignis.fertig === 0, 'Neubeginn');
um(tage('stern')[0], 'stern'); EV.sieg('wild'); ok(A.ereignis.n === 1 && EV.wut() === 1 && EV.stufe() === 0 && !EV.plus('wild'), 'Sternenregen ohne Blutmond-Wirkung');
/* Geleit gilt genau einmal */
PB.stand = B; ok(EV.geleit() === 50 && EV.geleit() === 0, 'Geleit einmalig'); PB.stand = null; ok(EV.jetzt() === null && EV.geleit() === 0, 'ohne Spielstand'); 
/* Spielstand: alte, kaputte und gute Stände */
const ganz = q => { const o = {}; AB.ganz(o, { alt: 5, ereignis: q }); ok(o.alt === 5, 'Rest des Stands bleibt'); return o.ereignis; }, leer = AB.neu().ereignis; ok(AB.neu().alt === 1, 'neuer Stand vollständig');
for (const q of [undefined, null, 5, 'x', [], { n: NaN, nr: -4, weg: 'abc', zahl: null }, { nr: 'x', n: -1, weg: [-1, 99, 1.5, '2'], zahl: { x: 5, blut: 'NaN' } }]) ok(gleich(ganz(q), leer), 'kaputter Stand: ' + JSON.stringify(q));
const gut = { nr: 19900001, n: 12.5, weg: [0, 3], fertig: 1, geleit: 1, zahl: { blut: 2, zug: 9 } }; ok(gleich(ganz(gut), gut) && gleich(ganz(ganz(gut)), gut), 'guter Stand bleibt'); const viel = ganz({ nr: 1e99, n: 1e9, weg: Array(500).fill(1), geleit: 9, zahl: { zug: 1e9 } }); ok(viel.nr === 1e9 && viel.n === 99 && viel.weg.length === 40 && viel.geleit === 1 && viel.zahl.zug === 9999, 'Grenzen');
print(f ? f + ' Fehler' : `Ereignisse in Ordnung: ${n} Prüfungen, längste Flaute ${max} Tage, ${KEYS.map(k => `${ART[k].n} ${Math.round(zahl[k] / 60)} %`).join(', ')}`); if (f) quit(1);
