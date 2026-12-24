/* Prüft die Charakterfächer: Umzug aus 1.x, Wechsel, Löschen, voller Speicher */
var M = {}, VOLL = Infinity, gr = () => Object.values(M).reduce((a, b) => a + b.length, 0);
var localStorage = { getItem: k => k in M ? M[k] : null, setItem(k, v) { const n = gr() - (M[k] || '').length + v.length; if (n > VOLL) throw Error('voll'); M[k] = String(v); }, removeItem(k) { delete M[k]; }, key: i => Object.keys(M)[i] ?? null, get length() { return Object.keys(M).length; } };
var window = { PB: {} }; load('js/staende.js'); const S = window.PB.staende, O = S.ORT, mk = (id, n = 1, x = '') => JSON.stringify({ id, team: [{ n }], zuletzt: n, x }); let fehler = 0, n = 0;
const gut = (b, t) => { n++; if (!b) { fehler++; print('FEHLER ' + t); } }, ids = () => S.alle().map(q => q.s.id).sort().join();
M = { [O]: mk('a', 5), [O + '-sicher']: mk('a', 4), [O + '-davor']: mk('b', 2) }; S.umzug(); gut(ids() === 'a,b', 'Umzug behält beide'); gut(!M[O + '-davor'], 'davor geräumt'); S.umzug(); gut(ids() === 'a,b', 'Umzug zweimal');
/* Wechsel wie im Spiel: platzFuer, ORT schreiben, fertig */
const wechsel = id => { const t = M[O + '-c-' + id]; if (!S.platzFuer(id)) return false; try { localStorage.setItem(O, t); } catch { return false; } S.fertig(id); return true; };
gut(wechsel('b') && S.aktiv().id === 'b' && ids() === 'a,b', 'Wechsel a nach b'); gut(JSON.parse(M[O + '-c-a']).team[0].n === 5, 'a unverändert im Fach'); gut(!M[O + '-c-b'], 'Fach b frei'); gut(wechsel('a') && ids() === 'a,b', 'zurück zu a');
S.platzFuer('neu'); localStorage.setItem(O, mk('neu', 9)); S.fertig('neu'); gut(ids() === 'a,b,neu', 'neuer Charakter');
gut(S.weg('b') && ids() === 'a,neu' && S.geloescht().id === 'b', 'löschen mit Kopie'); gut(S.zurueck() && ids() === 'a,b,neu' && !S.geloescht(), 'zurückholen'); gut(S.weg('neu') && !S.aktiv() && ids() === 'a,b', 'aktiven löschen'); gut(!S.weg('gibtsnicht') && S.geloescht().id === 'neu', 'unbekannte Kennung ändert nichts');
M = { [O]: 'kaputt{', [O + '-sicher']: mk('a', 4) }; gut(S.aktiv().id === 'a', 'Sicherung springt ein'); S.platzFuer('z'); localStorage.setItem(O, mk('z')); S.fertig('z'); gut(ids() === 'a,z', 'Sicherung wird Charakter');
/* Voller Speicher: Wechsel wird abgelehnt, nichts geht verloren */
M = { [O]: mk('a', 5, 'x'.repeat(900)), [O + '-c-b']: mk('b', 2, 'y'.repeat(900)) }; VOLL = gr() + 100; const vor = JSON.stringify(M); gut(!wechsel('b'), 'voller Speicher lehnt ab'); gut(JSON.stringify(M) === vor, 'voller Speicher: nichts verändert');
M[O + '-sicher'] = mk('a', 4, 'z'.repeat(900)); VOLL = gr() + 100; gut(wechsel('b') && ids() === 'a,b', 'Sicherungskopie macht Platz'); VOLL = Infinity;
for (const k of 'cdefgh') M[O + '-c-' + k] = mk(k); S.weg('c'); gut(!S.zurueck() && S.geloescht().id === 'c', 'Zurückholen nur mit freiem Platz');
print(fehler ? `${fehler} von ${n} Prüfungen fehlgeschlagen` : `Charakterfächer: ${n} Prüfungen in Ordnung`);
