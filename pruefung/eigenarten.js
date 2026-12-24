// Aufruf: jsc pruefung/eigenarten.js [-- KP-Faktor Kraft] – spielt Festnahmen und Eigenarten ohne Darstellung durch
load('js/daten.js'); load('js/sammlung.js'); load('js/legenden.js'); load('js/reaktion.js'); load('js/regeln.js'); load('js/schrecken.js'); load('js/neuland.js'); load('js/kleintiere.js');
const RG = PB.regeln, paar = lv => [PB.neu('Mondpfote', lv, { name: 'Mochi', rezept: PB.KATZE1, bonus: Math.min(.36, Math.floor(lv / 6) * .12) }), PB.neu('Sternpfote', lv, { name: 'Sora', rezept: PB.KATZE2, bonus: Math.min(.36, Math.floor(lv / 7) * .12) })];
const ARG = (globalThis.arguments || []).map(Number); let fehl = 0;
for (const [lv, art, H] of [[10, 'Moosgrimm', 'Brummsel'], [10, 'Brummkoenigin', 'Moosling'], [16, 'Lohenfuchs', 'Quallino'], [21, 'Korallkrabb', 'Moosling'], [27, 'Frostwolf', 'Mammulin'], [32, 'Nebelfuerst', 'Sternling'], [40, 'Mondkaiserin', 'Sternling'], [40, 'Runenkoloss', 'Sternling']]) for (const z of [null, 'dornen', 'blut', 'wut', 'panzer', 'gift', 'doppel', 'zaeh']) {
  const n = 400, T = {}; for (const d of [0, 3]) { let sieg = 0, r = 0; for (let i = 0; i < n; i++) { const S = RG.neuerKampf({ typ: 'trainer', gruppen: [[...paar(lv - 1 + d), PB.neu(H, lv - 1 + d)], []], gegner: [PB.brocken(PB.neu(art, lv, { bonus: .3, name: 'X' }), z, ...ARG)] }); let k = 0; while (!S.erg && k++ < 80) { RG.runde(S, { 0: S.bund[0] >= 100 ? { art: 'bund' } : { art: 'kampf' } }); for (const u of S.E) if (!(u.kp >= 0 && u.kp <= u.m.max.kp)) fehl++; } if (S.erg === 'sieg') sieg++; r += k; } T[d] = `${Math.round(sieg / n * 100)}% in ${(r / n).toFixed(1)} Runden`; }
  print(`${art} St.${lv} ${z || 'ohne'}: gleich stark ${T[0]} | 3 Stufen höher ${T[3]}`);
}
print(fehl ? 'FEHLER: KP außerhalb der Grenzen: ' + fehl : 'KP-Grenzen in Ordnung');
