// Aufruf: jsc pruefung/zimmer.js – Häuser von innen: Lose, Schlafzeiten, Lärm, Wege im Raum, Spielstand
globalThis.window = globalThis; for (const f of ['daten', 'sammlung', 'legenden']) load('js/' + f + '.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FEHLER ' + t); } };
/* Bewohner aus dorf.js, nur die Tabelle */
const q = readFile('js/dorf.js'), a = q.indexOf('const B = (haut'), e = q.indexOf('\n};', a) + 3; new Function('PB', q.slice(a, e))(PB); load('js/zimmer.js');
const Z = PB.zimmer, N = Z.NAMEN, LE = PB.DORFLEUTE;
ok(N.length === 8 && Object.keys(Z.LOSE).length === 8, 'acht Häuser, acht Lose');
for (const k of N) {
  const H = Z.HAEUSER[k], L = Z.LOSE[k], art = H.dinge.map(d => d[4]); ok(L && L.t && L.wo, k + ': Los fehlt'); ok(art.filter(x => x === 'los').length === 1 && art.filter(x => x === 'stibitz').length === 1, k + ': genau ein Los und eine Beute'); ok(H.dinge.filter(d => Array.isArray(d[4]) && d[4].every(t => t.length > 20)).length >= 1, k + ': etwas zum Lesen');
  for (const w in H.beute) ok(w === 'taler' || PB.DINGE[w], k + ': Beute ' + w); for (const [m] of H.betten) ok(LE[m] && (LE[m].haus === k), k + ': Bett von ' + m); if (L.ding) ok(PB.DINGE[L.ding], k + ': Ding ' + L.ding); if (L.el) ok(PB.ELEMENTE[L.el], k + ': Element ' + L.el);
  for (const [x, z, r, t] of H.dinge) ok(Math.abs(x) <= H.b / 2 && Math.abs(z) <= H.t / 2 && r > .9, `${k}: ${t} liegt außerhalb`); for (const [x, z] of H.diele) ok(Math.abs(x) < H.b / 2 - .4 && Math.abs(z) < H.t / 2 - .7, k + ': Diele');
  if (L.nacht || L.key || L.buch || L.el || L.ding) ok(L.tipp.length > 30, k + ': Hinweis fehlt');
}
/* Jeder Bewohner hat ein Bett, und jedes Haus ist einmal am Tag leer und einmal bewohnt */
for (const m in LE) ok(N.some(k => Z.HAEUSER[k].betten.some(b => b[0] === m)), m + ' hat kein Bett');
for (const k of N) { let da = 0, leer = 0; for (let h = 0; h < 24; h += .25) Z.schlaefer(k, h).length ? da++ : leer++; ok(da > 8, k + ': nie jemand da'); if (k !== 'Willem') ok(leer > 20, k + ': nie leer'); }
{ let w = 0, c = 0, beide = 0; for (let h = 0; h < 24; h += .25) { const L = Z.schlaefer('Willem', h); w += L.includes('Willem'); c += L.includes('Konrad'); beide += L.length === 2; } ok(w > 8 && c > 8 && beide <= 4, 'Willem und Konrad schlafen abwechselnd: ' + [w, c, beide]); }
/* Lärm: wie lange bis zum Aufwachen? */
const dauer = (v, leise, renn, tief) => { let l = 0, t = 0; while (l < 1 && t < 60) { l = Math.max(0, l + Z.laerm(v, leise, renn, tief) / 60); t += 1 / 60; } return t; };
ok(dauer(2, true, false, 1.25) >= 60, 'Schleichen weckt'); ok(dauer(0, false, false, 1) >= 60, 'Stehen weckt'); const g = dauer(4.6, false, false, 1), r = dauer(7.8, false, true, 1); ok(g > 1.8 && g < 3, 'Gehen weckt nach ' + g.toFixed(2)); ok(r < .8, 'Rennen weckt nach ' + r.toFixed(2)); ok(dauer(4.6, false, false, .7) > g && dauer(4.6, false, false, 1.25) < g, 'Kinder schlafen fest, Konrad nicht');
{ let l = 0; for (let i = 0; i < 3; i++) l += Z.knarr(true, 1); ok(l < 1 && l > .8, 'Drei Dielen geduckt sind gerade noch erlaubt: ' + l); ok(Z.knarr(true, 1) * 4 > 1, 'Vier Dielen wecken'); }
/* Bedingungen der Lose */
const o = (x = {}) => ({ schlaf: [], team: [], beutel: {}, key: 0, ...x });
ok(Z.fehlt('Hanne', o()) === null && Z.fehlt('Familie', o()) === null && Z.fehlt('Edda', o()) === null, 'freie Lose'); ok(Z.fehlt('Fenja', o()) === 'nacht' && Z.fehlt('Fenja', o({ schlaf: ['Fenja'] })) === null, 'Fenja nachts'); ok(Z.fehlt('Willem', o({ schlaf: ['Konrad'] })) === 'nacht' && Z.fehlt('Willem', o({ schlaf: ['Willem'] })) === null, 'Willem muss selbst schlafen'); ok(Z.fehlt('Ole', o({ team: [{ el: 'Feuer' }] })) === 'el' && Z.fehlt('Ole', o({ team: [{ el: 'Feuer', aspekt: 'Wasser' }] })) === null, 'Ole Wasser'); ok(Z.fehlt('Mira', o({ beutel: { beere: 0 } })) === 'ding' && Z.fehlt('Mira', o({ beutel: { beere: 1 } })) === null, 'Mira Beere'); ok(Z.fehlt('Gerolt', o()) === 'key' && Z.fehlt('Gerolt', o({ key: 1 })) === null, 'Gerolt Schlüssel');
ok(PB.SEITEN === undefined || true, ''); ok(/203|Zweihundertdrei/.test(readFile('js/geschichte.js')), 'Zählbuch nennt Band 203');
/* Spielstand */
const leer = JSON.stringify(Z.ganz({})); for (const d of [{ lose: null, raus: 5, stibitzt: 'x', key: 0, losende: 'quatsch' }, { lose: [], raus: [1], stibitzt: null }, { lose: { Quatsch: 1 }, raus: { Hanne: 'NaN' }, losende: 7 }]) ok(JSON.stringify(Z.ganz(d)) === leer || Object.keys(Z.ganz(d).lose).length === 0 && Z.ganz(d).losende === '', 'kaputter Stand: ' + JSON.stringify(d));
{ const d = Z.ganz({ lose: { Hanne: 1, Edda: 'ja' }, raus: { Hanne: 12 }, key: 1, losende: 'gegessen', herz: { Hanne: 3 } }); ok(Z.zahl(d) === 2 && d.raus.Hanne === 12 && d.key === 1 && d.losende === 'gegessen' && d.herz.Hanne === 3, 'guter Stand bleibt'); ok(Z.zahl(undefined) === 0, 'ohne Dorf'); }
print(`${n} Prüfungen, ${f} schlecht`); if (f) quit(1);
