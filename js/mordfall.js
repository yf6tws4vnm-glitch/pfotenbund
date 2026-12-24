/* Pfotenbund – Mordfälle in Kielholm: Regeln ohne Darstellung. Jeder Fall entsteht aus einer Zahl und hat genau eine Lösung. */
(() => {
'use strict';
const PB = globalThis.PB, M = PB.mord = {};
/* Feste Merkmale: Hand (l/r), Schuh (g/k), Geruch (rum/tran). Keine zwei sind gleich */
const MERK = M.MERK = { Swantje: ['l', 'k', 'tran'], Boje: ['r', 'g', 'rum'], Aal: ['r', 'k', 'rum'], Quast: ['l', 'g', 'rum'], Rieke: ['l', 'g', 'tran'], Fiete: ['r', 'k', 'tran'], Tran: ['r', 'g', 'tran'] };
M.WORT = [{ l: 'links', r: 'rechts' }, { g: 'große Schuhe', k: 'kleine Schuhe' }, { rum: 'Rum', tran: 'Lampenöl' }];
M.ORTE = ['in der Schenke', 'in der Kapelle', 'unten am Steg', 'auf der Werft', 'an der Krabbenbahn', 'oben am Leuchtturm'];
M.KURZ = ['Schenke', 'Kapelle', 'Steg', 'Werft', 'Krabbenbahn', 'Leuchtturm'];
M.TATORT = [['hinter der Kapelle', 14, -26], ['beim alten Wrack', -22, -12], ['am Oststrand', 31.5, -7.5], ['am Südstrand', 11, 31]];
M.OPFER = [
  ['Reeder Harms', 'Hatte sein Schiff versichert. Und die Mannschaft. Auf seinen Namen.'], ['Steuereintreiber Pohl', 'Kam allein, mit einer Liste. Mutig. Die Liste fehlt.'], ['Vertreter Klapp', 'Verkaufte Rettungsringe aus Blei. Mit Garantie.'], ['Balduin der Tröster', 'In seiner Tasche: elf Verlobungsringe, zwölf Eheversprechen.'], ['Kartograf Enders', 'Hatte Kielholm gerade in die Seekarte eingezeichnet. Großer Fehler.'], ['Der Heringsprinz', 'Kein echter Prinz. Auch kein echter Hering.'],
  ['Inspektor Grau', 'Wollte das Leuchtfeuer prüfen. Fand etwas. Leider.'], ['Wahrsagerin Olga', 'Hat es kommen sehen. Ist trotzdem hingegangen.'], ['Kapitän Brandt', 'Sein Schiff steckt inzwischen in vier Häusern.'], ['Tenor Luigi', 'Sang um drei Uhr nachts. Elf Leute haben sich schon bedankt.'], ['Notar Siebrecht', 'Trug ein Testament bei sich. Die letzte Seite wurde gegessen.'], ['Koch Alfons', 'Seine Suppe hat dreißig Matrosen erledigt. Er hatte also Vorsprung.']
];
M.WAFFE = [['ein Austernmesser', 'Es steckt noch. Aus Höflichkeit hat es keiner angefasst.'], ['eine Harpune', 'Wer immer das war, wollte ganz sichergehen. Dreimal.'], ['ein gefrorener Kabeljau', 'Die Tatwaffe ist inzwischen aufgetaut. Die Möwen vernichten gerade Beweise.'], ['ein kleiner Anker', 'Kleiner Anker, großes Loch.'], ['eine Rumflasche', 'Leer. Vorher ausgetrunken. Hier ist man sparsam.'], ['ein Paddel', 'Es ist in der Mitte gebrochen. Das Opfer leider auch.'], ['eine Schiffsglocke', 'Es hat dabei geläutet. Alle dachten, es gibt Essen.']];

/* z: Fallnummer. t ist der Täter, paar sind die beiden gefundenen Merkmale, paare decken sich gegenseitig, luegt nennt falsche Orte */
M.fall = z => {
  const N = Object.keys(MERK); for (let v = 0; v < 400; v++) {
    let k = 0; const l = () => PB.los(z * 911 + v * 61 + ++k), w = L => L[Math.floor(l() * L.length)], misch = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(l() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
    const t = w(N), paar = w([[0, 1], [0, 2], [1, 2], [1, 0], [2, 0], [2, 1]]), passt = N.filter(n => paar.every(i => MERK[n][i] === MERK[t][i])); if (passt.length < 2) continue;
    const R = misch(N.filter(n => n !== t)), allein = [t, R[0], R[1]]; if (passt.some(n => n !== t && allein.includes(n))) continue;
    const orte = misch(M.ORTE.map((_, i) => i)).slice(0, 2), paare = [[R[2], R[3]], [R[4], R[5]]], luegt = {}; for (const n of allein) if (l() < .45) luegt[n] = orte[Math.floor(l() * 2)];
    return { z, t, paar, passt, allein, paare, orte, luegt, stunde: (20 + Math.floor(l() * 8)) % 24, opfer: Math.floor(l() * M.OPFER.length), waffe: Math.floor(l() * M.WAFFE.length), ort: Math.floor(l() * M.TATORT.length), motiv: Math.floor(l() * 2) };
  } return null;
};
/* Aussage: wo jemand gewesen sein will und wer das bestätigt */
M.aussage = (f, n) => { const i = f.paare.findIndex(p => p.includes(n)); if (i >= 0) return { ort: f.orte[i], mit: f.paare[i].find(q => q !== n) }; return n in f.luegt ? { ort: f.luegt[n], mit: null } : { ort: null, mit: null }; };
/* So löst man es: wer von niemandem bestätigt wird und zu beiden Spuren passt */
M.loesung = f => Object.keys(MERK).filter(n => { const a = M.aussage(f, n), b = a.mit && M.aussage(f, a.mit).mit === n; return !b && f.paar.every(i => MERK[n][i] === MERK[f.t][i]); });
/* Drei Kisten Strandgut je Tag: Inhalt und ehrliche Hinweise */
M.KISTE = { muenz: ['schwer', 'klimpert'], proviant: ['leicht', 'klimpert'], selten: ['leicht', 'still'], fuss: ['schwer', 'still'] };
M.kisten = (tag, n = 3) => Array.from({ length: n }, (_, i) => { const l = k => PB.los(tag * 77 + i * 13 + k), r = l(1), art = r < .3 ? 'muenz' : r < .58 ? 'proviant' : r < .72 ? 'selten' : 'fuss'; return { art, frei: l(2) < .5 ? 0 : 1, wurf: l(3) }; });
/* Krabbenrennen: Quote so, dass das Haus knapp vorn liegt */
M.quoten = z => { const w = [0, 1, 2, 3].map(i => .5 + PB.los(z * 17 + i) * 1.6), s = w.reduce((a, b) => a + b, 0); return w.map(q => ({ p: q / s, q: Math.floor(.93 * s / q * 10) / 10 })); };
M.sieger = (Q, r = Math.random()) => { for (let i = 0; i < 4; i++) if ((r -= Q[i].p) < 0) return i; return 3; };
})();
