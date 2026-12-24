/* Regeltest Absicht und Deckung: jsc pruefung/deckung.js (im Projektordner) */
load('js/daten.js'); load('js/sammlung.js'); load('js/legenden.js'); load('js/reaktion.js'); load('js/regeln.js'); load('js/taktik.js'); load('js/lagen.js'); load('js/schrecken.js'); load('js/neuland.js'); load('js/kleintiere.js'); load('js/attacken.js'); load('js/beute.js'); const RG = PB.regeln, { ARTEN, FAEH } = PB;
const ist = (w, t) => { if (!w) throw Error(t); }, team = lv => ['Moosling', 'Glutfuchs', 'Brummsel'].map(a => PB.neu(a, lv)), kampf = (typ, gegner, lv = 30) => RG.neuerKampf({ typ, gruppen: [team(lv)], gegner });
/* 1. Angesagter Zug: Ziel und Attacke der Ansage stimmen mit dem Ereignis überein, solange beide noch stehen */
let gleich = 0, anders = 0, bruch = 0, aus = 0, prall = 0;
for (let i = 0; i < 500; i++) {
  const S = kampf(i % 2 ? 'trainer' : 'wild', [PB.neu('Pilzwicht', 30), PB.neu('Kieselkroet', 30), PB.neu('Brummsel', 30)]); let n = 0;
  while (!S.erg && n++ < 90) {
    const plan = JSON.parse(JSON.stringify(S.plan)), vor = Object.fromEntries(S.E.map(u => [u.u, { deck: u.deck, bruch: u.bruch, da: u.kp > 0 }])), schutz = i % 5 === 0 && n < 5 ? { 0: { art: 'kampf', b: Object.fromEntries(S.E.filter(u => u.bes === 0 && u.kp > 0).map(u => [u.u, { art: 'schutz' }])) } } : {};
    for (const u of S.E) if (u.seite === 1 && u.kp > 0) { const a = RG.absicht(S, u); ist(a && a.Z.every(z => S.E.some(q => q.u === z && q.seite === 0 && q.kp > 0)), 'Absicht zielt falsch'); }
    const ev = RG.runde(S, schutz);
    for (const e of ev) {
      if (e.t === 'aktion' && plan[e.u]) { const q = plan[e.u], tot = ev.slice(0, ev.indexOf(e)).some(x => (x.L || []).some(l => l.u === q.z && l.ko)); (e.f || '') === (q.f || '') && (tot || !q.z || FAEH[e.f]?.ziel || (e.L[0]?.u || e.z) === q.z) ? gleich++ : anders++; if (e.nbruch) prall++; }
      for (const l of e.L || []) if (l.bruch) bruch++;
      if (e.t === 'taumel') { aus++; ist(!ev.some(x => x.t === 'aktion' && x.u === e.u && ev.indexOf(x) > ev.indexOf(e)), 'Taumelnder handelt trotzdem'); }
    }
    for (const u of S.E) if (u.seite === 1) { ist(u.deck >= 0 && u.deck <= u.dmax, 'Deckung außerhalb ' + u.deck + '/' + u.dmax); ist(u.bruch !== 2, 'Taumeln endet nicht'); if (u.kp > 0 && !u.bruch) ist(u.deck > 0, 'Leere Deckung ohne Taumeln'); }
  }
  ist(S.erg, 'Kampf endet nicht');
}
ist(gleich > 200 && anders / (gleich + anders) < .08, `Ansage stimmt zu selten: ${gleich}/${anders}`); ist(bruch > 50 && aus > 20, 'Kaum Brüche'); 
/* 2. Große Gegner: Bruch verhindert den angesagten großen Angriff, danach steht die Deckung fester */
const bosse = Object.keys(ARTEN).filter(a => ARTEN[a].boss); let fester = 0;
for (const b of bosse) { const S = kampf('boss', [PB.neu(b, 30)], 60), u = S.E.find(q => q.seite === 1), d = u.dmax; ist(d >= 3, b + ' ohne Deckung'); u.m.max.kp = u.kp = 9999; u.deck = 0; u.bruch = 1; const ev = RG.runde(S, {}); ist(ev.some(e => e.t === 'taumel' && e.u === u.u) && !ev.some(e => e.t === 'aktion' && e.u === u.u), b + ' handelt im Taumel'); ist(u.dmax === d + 1 && u.deck === u.dmax && !u.bruch, b + ' richtet sich falsch auf'); fester++; }
/* 3. Duell: weder Deckung noch Plan */
{ const S = RG.neuerKampf({ typ: 'duell', gruppen: [team(20), team(20)] }); ist(!Object.keys(S.plan || {}).length && S.E.every(u => !u.dmax), 'Duell mit Deckung'); for (let i = 0; i < 6 && !S.erg; i++) RG.runde(S, {}); }
/* 4. Fremde Daten im Koop: Unsinn wird gekappt */
{ const S = kampf('wild', [PB.neu('Pilzwicht', 10)]), u = S.E.find(q => q.seite === 1); u.deck = 1e9; u.dmax = 'x'; u.bruch = 'ja'; S.plan = { [u.u]: { art: 'faeh', f: 'constructor', z: '<b>' }, __proto__: null }; const Q = RG.sauberS(JSON.parse(JSON.stringify(S))), q = Q.E.find(x => x.seite === 1); ist(q.dmax <= 12 && q.deck <= 12 && [undefined, 1, 2].includes(q.bruch), 'Deckung nicht gekappt'); ist(!Q.plan[u.u].f && !Q.plan[u.u].z, 'Plan nicht gesäubert'); RG.absicht(Q, q); S.plan = 'x'; ist(RG.sauberS(JSON.parse(JSON.stringify(S))).plan, 'Plan fehlt'); }
print(`Absicht stimmt ${gleich} von ${gleich + anders}, Brüche ${bruch}, ausgesetzt ${aus}, abgeprallt mit Bruch ${prall}, Wächter geprüft ${fester}. OK`);
