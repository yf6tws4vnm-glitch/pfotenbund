/* Prüft Bildgrenze und Grafikautomatik mit nachgebildeten Handys. Aufruf im Projektordner: jsc pruefung/takt.js */
globalThis.window = globalThis; globalThis.PB = {}; load('js/takt.js'); const TK = PB.takt; let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FALSCH: ' + t); } };
/* Handy: hz Bildschirm, kosten(stufe, sekunde) ms je Bild, kappe(sekunde) ms Mindestabstand (Stromsparmodus) */
const handy = ({ hz = 60, kosten, kappe = () => 0, grenze = 60, i = 0, max = 1.75, dauer = 120, hand = true }) => {
  const L = TK.leiter(max, hand), r = TK.regler({ n: L.length, i, hand, grenze }), v = 1000 / hz; let t = 0, alt = 0, roh = 0, saat = 7; const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647, V = [[0, r.i]]; let bilder = 0, still = 0, frei = 0;
  while (t < dauer * 1000) { const k = kappe(t / 1000), takt = Math.max(v, k); t += Math.max(takt, Math.ceil((frei - t) / takt - .001) * takt); const j = t + (zufall() - .5) * .8; if (!TK.faellig(j - alt, grenze)) { r.leer(j - roh); roh = j; continue; } const neu = r.bild(j - alt); alt = roh = j; bilder++; if (r.still) still++; frei = t + (r.still ? 1 : kosten(L[r.i], t / 1000, r.i) * (.94 + zufall() * .12)); if (neu) V.push([Math.round(t / 1000), r.i]); }
  return { r, L, V, bilder: bilder / dauer, still };
};
const flott = () => 8, schwer = q => 6 + 9 * q.dpr * q.dpr * (q.matt ? .8 : 1) * [1, .85, .7, .5][q.spar];
/* Leiter */
{ const L = TK.leiter(1.75, true); ok(L.length === 8 && L[0].dpr === 1.75 && L[7].spar === 3 && L.every((q, i) => !i || q.dpr <= L[i - 1].dpr && q.matt >= L[i - 1].matt && q.spar >= L[i - 1].spar), 'Leiter Handy ' + JSON.stringify(L)); ok(TK.leiter(1, false).length === 2, 'Leiter Rechner'); }
/* Bildgrenze */
for (const [hz, g, soll] of [[60, 60, 60], [120, 60, 60], [90, 60, 45], [144, 60, 72], [60, 30, 30], [120, 30, 30], [90, 30, 30], [120, 0, 120]]) { const q = handy({ hz, grenze: g, kosten: () => 4, dauer: 20 }); ok(Math.abs(q.bilder - soll) < 1.5, `${hz} Hz, Grenze ${g}: ${q.bilder.toFixed(1)} statt ${soll}`); ok(q.V.length === 1, `${hz} Hz, Grenze ${g}: Stufe bleibt`); }
/* Stromsparmodus: schnelles Handy, 30 Bilder vorgegeben → Grafik bleibt schön */
{ const q = handy({ kosten: flott, kappe: () => 33.34 }); ok(q.r.i === 0 && q.V.length === 1 && q.r.kappe > 30, 'Stromsparmodus von Anfang an: ' + JSON.stringify(q.V)); ok(q.r.proben === 1 && q.still <= 9, `nur eine Probe: ${q.r.proben}, ${q.still} Bilder`); }
{ const q = handy({ kosten: flott, kappe: s => s > 40 && s < 80 ? 33.34 : 0 }); ok(q.r.i === 0 && q.V.length === 1 && !q.r.kappe, 'Stromsparmodus an und wieder aus: ' + JSON.stringify(q.V)); }
{ const q = handy({ kosten: () => 60, kappe: () => 33.34 }); ok(q.r.i > 2, 'Stromsparmodus und trotzdem zu schwer: runter'); }
/* Wirklich zu schwer → runter, bis es passt, dann Ruhe */
{ const q = handy({ kosten: schwer, dauer: 600 }), ziel = q.L.findIndex(x => schwer(x) * 1.06 < 16.6), W = q.V.filter(([s]) => s > 60); print('Mittelklasse: ' + JSON.stringify(q.V)); ok(Math.abs(q.r.i - ziel) <= 1, `pendelt sich ein: ${q.r.i} statt ${ziel}`); ok(q.V.find(([, i]) => i >= ziel)?.[0] < 30, 'schnell genug unten'); ok(W.length <= 8, `kein Flattern: ${W.length} Wechsel in neun Minuten`); }
/* Kurzer Hänger (zum Beispiel Nachladen) → kommt wieder hoch */
{ const q = handy({ kosten: (x, s) => s > 10 && s < 18 ? 40 : 8, dauer: 240 }); print('Hänger: ' + JSON.stringify(q.V)); ok(q.V.some(([, i]) => i > 0) && q.r.i === 0, 'nach einem Hänger wieder schön'); }
/* 90 und 120 Hz dürfen nicht als Überlast gelten, und von unten geht es wieder hoch */
for (const hz of [90, 120]) { const q = handy({ hz, kosten: flott, i: 4, dauer: 240 }); ok(q.r.i === 0, `${hz} Hz klettert: ${JSON.stringify(q.V)}`); }
/* Rechner */
{ const q = handy({ kosten: flott, hand: false, max: 2 }); ok(q.V.length === 1, 'Rechner ruhig'); }
/* Lücken (Hintergrund) stören nicht */
{ const r = TK.regler({ n: 8, hand: true }); for (let i = 0; i < 400; i++) r.bild(i % 50 ? 16.7 : 5000); ok(r.i === 0 && !r.still, 'Lücken'); ok(!r.bild(NaN) && !r.bild(-4), 'Unsinn'); }
/* Gerätespeicher */
{ const z = 1e12; ok(TK.start(null, z, 8).i === 0 && !TK.start('x', z, 8).sturz, 'leer'); ok(TK.start({ i: 3, z: z - 1e6 }, z, 8).i === 3, 'gemerkt'); ok(TK.start({ i: 3, z: z - 20 * 864e5 }, z, 8).i === 0, 'veraltet'); const s = TK.start({ i: 3, z: z - 1e4, lauf: z - 5000 }, z, 8); ok(s.sturz && s.i === 5 && s.stuerze === 1, 'nach Absturz sparsamer'); ok(!TK.start({ i: 1, z, lauf: z - 36e5 }, z, 8).sturz, 'altes Zeichen zählt nicht'); ok(TK.start({ i: 99, z, lauf: z }, z, 8).i === 7, 'Grenze'); }
print(`${n} Prüfungen, ${f} schlecht`); if (f) quit(1);
