// Aufruf: jsc pruefung/schauer.js – Schauergestalten, Nachtlisten, Unterholz und Gesichter
globalThis.window = globalThis; for (const f of ['daten', 'stimmung', 'sammlung', 'legenden', 'stollen', 'reaktion', 'regeln', 'taktik', 'lagen', 'schrecken', 'neuland', 'kleintiere', 'schauer', 'schurken', 'attacken']) try { load('js/' + f + '.js'); } catch (e) { if (f !== 'stimmung') throw e; }
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FEHLER ' + t); } }, RG = PB.regeln, A = PB.ARTEN, I = PB.INSELN, lies = p => read(p);
ok(PB.SCHAUER.length === 8, 'acht Schauergestalten');
const EL = {}; for (const a of PB.SCHAUER) {
  const d = A[a]; ok(d && d.n && d.info && d.info.length < 130, a + ' vollständig beschrieben'); EL[d.el] = 1; ok(!d.boss && !d.einmalig && d.rate > 0, a + ' lässt sich gewinnen');
  for (const s of [1, 10, 30, 50]) { const m = PB.neu(a, s); ok(Object.values(m.max).every(v => Number.isFinite(v) && v > 0), a + ' gültige Werte St.' + s); ok(m.faeh.every(k => PB.FAEH[k]), a + ' kennt nur echte Fähigkeiten: ' + m.faeh); }
  ok(PB.neu(a, 50).faeh.length >= 3, a + ' lernt drei Fähigkeiten'); ok(PB.HAUPTF[a], a + ' hat eine Hauptfarbe');
  const wo = Object.keys(I).filter(i => I[i].wild.some(w => w[0] === a)), nachts = Object.keys(PB.NACHTART).filter(i => PB.NACHTART[i].includes(a)); ok(d.nurNachts ? !wo.length && nachts.length === 7 : wo.length === 1, a + ' hat sein Revier: ' + wo + nachts);
  for (const i of wo) { const c = I[i], alle = c.wild.filter(w => w[0] === a), rest = c.wild.filter(w => !PB.SCHAUER.includes(w[0])).map(w => w[3]); ok(alle.length === 3, a + ' dreimal da'); for (const [, x, z, lv] of alle) { ok(Math.hypot(x, z) < c.grenze - 3, `${a} innerhalb der Grenze ${x},${z}`); ok(lv >= Math.min(...rest) - 1 && lv <= Math.max(...rest) + 1, `${a} passt zur Stufe der Gegend ${lv} (${Math.min(...rest)}–${Math.max(...rest)})`); ok(!c.fluessig.some(([, u, v, r]) => Math.hypot(x - u, z - v) < r * .97), `${a} steht trocken ${x},${z}`); } }
}
ok(Object.keys(EL).length >= 6, 'viele Elemente: ' + Object.keys(EL));
/* Nachts zeigt sich in jeder Gegend jede Nachtart */
const formel = lies('js/abenteuer.js').match(/w\.i % 3 === 1\) return N\[(.+?)\];/); ok(formel, 'Nachtauswahl gefunden'); const waehle = new Function('w', 'N', 'return N[' + formel[1] + ']');
for (const [i, N] of Object.entries(PB.NACHTART)) { const da = new Set(I[i].wild.map((_, k) => k).filter(k => k % 3 === 1).map(k => waehle({ i: k }, N))); ok(N.every(a => da.has(a)), `${i}: alle Nachtarten kommen vor, nur ${[...da]}`); ok(N.every(a => A[a]), i + ' Nachtarten gibt es'); ok(new Set(N).size === N.length, i + ' keine doppelt'); }
/* Unterholz: nur gebaute Sorten, gültige Farben, für Handys sparsam */
globalThis.THREE = {}; load('js/unterholz.js'); const Q = lies('js/unterholz.js'), GIBT = [...Q.matchAll(/^  (\w+)\(\) \{ const Q = roh\(\)/gm)].map(m => m[1]); ok(GIBT.length >= 10, 'Sorten: ' + GIBT);
for (const [id, L] of Object.entries(PB.UNTERHOLZ)) { ok(L.length && L.length <= 3, id + ' höchstens drei Lagen'); ok(L.reduce((s, l) => s + l[1], 0) <= 2600, id + ' nicht zu viele Teile'); for (const [art, z, F, g] of L) { ok(GIBT.includes(art), `${id}: ${art} ist gebaut`); ok(z > 0 && g > .4 && g < 1.4 && F.length === 4 && F.every(q => /^#[0-9a-f]{6}$/.test(q)), `${id}: ${art} gültig`); } }
/* Gesichter: Auswahl wird geprüft, alte Figuren behalten ihr Gesicht */
const M = lies('js/mensch.js'); for (const k of ['BLICKE', 'MUENDER', 'ZUEGE']) PB[k] = new Function('return ' + M.match(new RegExp('PB\\.' + k + ' = (\\{[^}]+\\})'))[1])();
{ const a = RG.sauberAvatar({}); ok(a.blick === 'klar' && a.mund === 'ruhig' && a.zug === 'ohne', 'alte Figur bleibt gleich'); const b = RG.sauberAvatar({ blick: 'muede', mund: 'zahn', zug: 'falten' }); ok(b.blick === 'muede' && b.mund === 'zahn' && b.zug === 'falten', 'Auswahl bleibt'); const c = RG.sauberAvatar({ blick: '__proto__', mund: 'constructor', zug: '<b>' }); ok(c.blick === 'klar' && c.mund === 'ruhig' && c.zug === 'ohne', 'Unfug wird verworfen'); }
const FO = lies('js/form.js'), BL = FO.match(/const BLICK = \{(.+?)\};\n/)[1]; for (const k in PB.BLICKE) ok(BL.includes(k + ': {'), 'Blick gezeichnet: ' + k); for (const k in PB.MUENDER) ok(k === 'ruhig' || FO.includes(`mund === '${k}'`), 'Mund gezeichnet: ' + k); for (const k in PB.ZUEGE) ok(k === 'ohne' || FO.includes(`mund === '${k}'`), 'Zug gezeichnet: ' + k);
print(f ? `${f} von ${n} Prüfungen mit Fehler` : `alles in Ordnung (${n} Prüfungen, ${Object.keys(A).length} Arten)`); if (f) quit(1);
