/* Pfotenbund – Legenden: acht Monster, die es nur einmal gibt. Dazu Händlerwaren und Findelhof (nur Daten und reine Regeln) */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, FAEH, DINGE, BAENDER } = PB;

/* ---------- Eigene Fähigkeiten: kann sonst niemand ---------- */
const U = (n, art, el, mal, ziel, info, o = {}) => ({ n, mp: 13, art, mal, el, ziel, info, legende: 1, ...o });
Object.assign(FAEH, {
  lindenruf: U('Lindenruf', 'mag', 'Natur', 1.75, 'alle', 'Einmalig: der alte Baum auf seinem Rücken blüht auf'), schmiedesturm: U('Schmiedesturm', 'phys', 'Feuer', 2.8, 'einer', 'Einmalig: ein Sturmlauf mit glühenden Hörnern'),
  wolkensang: U('Wolkensang', 'mag', 'Wasser', 1.6, 'alle', 'Einmalig: ein Lied, bei dem sich alle Gegner müde fühlen', { st: 'schlaf', chance: .3 }), juwelenpanzer: U('Juwelenstoß', 'phys', 'Erde', 2.7, 'einer', 'Einmalig: zwei Tonnen Edelstein in Bewegung'),
  pfauenrad: U('Eisrad', 'mag', 'Eis', 1.6, 'alle', 'Einmalig: sein Rad blendet jeden, der hinsieht', { st: 'schwach', chance: .5 }), himmelsband: U('Himmelsband', 'mag', 'Wind', 1.8, 'alle', 'Einmalig: ein Wirbel vom Boden bis zu den Sternen'),
  ahnenlicht: U('Ahnenlicht', 'mag', 'Licht', 3, 'einer', 'Einmalig: das Licht aller Tiere, die je geliebt wurden'), rabenstunde: U('Rabenstunde', 'mag', 'Schatten', 2.8, 'einer', 'Einmalig: für einen Schlag steht die Zeit still')
});

/* ---------- Eigenheiten: wirken im Kampf immer, für das ganze Team ---------- */
PB.EIGEN = {
  wald: { n: 'Waldatem', info: 'Heilt das Team nach jeder Runde ein wenig.' }, glut: { n: 'Schmiedeherz', info: 'Alle Angriffe des Teams werden 15 % stärker.' }, fels: { n: 'Edelsteinhaut', info: 'Das Team steckt 18 % weniger Schaden ein.' },
  flut: { n: 'Quellgesang', info: 'Das Team bekommt nach jeder Runde MP zurück.' }, frost: { n: 'Kalter Glanz', info: 'Wer diese Legende anfasst, wird oft geschwächt.' }, wind: { n: 'Rückenwind', info: 'Das Team ist 25 % schneller.' },
  stern: { n: 'Sternenschutz', info: 'Schlaf, Gift und Schwäche prallen am Team ab.' }, schatten: { n: 'Dritte Pupille', info: 'Das Team landet dreimal so oft einen Volltreffer.' }
};

/* ---------- Die acht Legenden ---------- */
PB.LEGENDEN = {};
const W0 = [31, 11.5, 11.5, 10.5, 10.5, 10.5], Z0 = [6.1, 2.1, 2.35, 2.05, 1.9, 2.05];
/* form: Gewichte der Werte [KP, MP, ANG, ABW, TEM, WEI] */
const L = (id, el, eigen, titel, lv, ort, form, f, info, o) => {
  const r = 1.5; ARTEN[id] = { n: id, id, el, rolle: 'legendär', rang: r, legende: 1, eigen, titel, w: W0.map((v, i) => v * r * form[i]), z: Z0.map((v, i) => v * r * form[i]), f, info, rate: .42, scheu: 0, reit: 1 }; PB.LEGENDEN[id] = { id, lv, insel: ort[0], x: ort[1], z: ort[2], ...o }; PB.HAUPTF[id] = PB.ELEMENTE[el].f;
};
L('Ursalind', 'Natur', 'wald', 'Hüter der alten Linde', 14, ['wiese', 0, 0], [1.2, 1, 1, 1.1, .75, 1], { 1: 'rankenhieb', 2: 'blattwirbel', 3: 'steinhaut', 4: 'lindenruf', 24: 'morgenlied' }, 'Auf seinem Rücken wächst die erste Linde der Welt. Unter ihr liegen alle, die er je mochte. Deshalb geht er so vorsichtig.', { art: 'gabe', gabe: { honig: 3 }, spur: 'Ein Bär, der nach Honig sucht, ist nie weit von süßem Gebäck.', wie: 'Lege drei Honigkekse in den Steinkreis.', nah: 'Moos wächst über die Steine. In der Mitte liegen Krümel. Es riecht nach Lindenblüten und ganz schwach nach Honig.' });
L('Brandur', 'Feuer', 'glut', 'Der Stier, der die Klippen schmiedete', 19, ['glut', 0, 0], [1.05, .8, 1.25, 1.05, 1, .8], { 1: 'glutbiss', 2: 'steinschlag', 3: 'ansporn', 4: 'schmiedesturm', 28: 'glutregen' }, 'Mit jedem Hufschlag hat er eine Klippe geformt. Dass dort schon jemand wohnte, tut ihm bis heute nicht leid.', { art: 'zeit', von: 11, bis: 14.5, spur: 'Wenn kein Stein mehr einen Schatten wirft, erwacht der Schmied.', wie: 'Komm mittags, zwischen 11 und 14:30 Uhr.', nah: 'Der Boden ist noch warm. Die Steine sehen aus wie eine Sonnenuhr, und alle zeigen auf Mittag.' });
L('Skarabor', 'Erde', 'fels', 'Der wandelnde Schatz', 24, ['koralle', 0, 0], [1.1, .8, 1.15, 1.35, .7, .85], { 1: 'steinschlag', 2: 'beben', 3: 'steinhaut', 4: 'juwelenpanzer', 32: 'bergsturz' }, 'Piraten suchten hundert Jahre nach dem großen Schatz. Er lief jedes Mal ein Stück weiter, bis keine Piraten mehr da waren.', { art: 'gabe', gabe: { perlfisch: 1 }, spur: 'Die Piraten bezahlten ihn mit dem, was im Meer am schönsten glänzt.', wie: 'Bringe einen Perlfisch mit. Den angelst du in der Korallenbucht.', nah: 'Im Sand liegen Münzen, die niemand aufhebt. Eine Kuhle in der Mitte hat die Form eines Fisches.' });
L('Nimbaluna', 'Wasser', 'flut', 'Das Lied über den Wolken', 27, ['hafen', 0, 0], [1.3, 1.2, .8, 1, .8, 1.1], { 1: 'wasserstrahl', 2: 'blasenbad', 3: 'flutwelle', 4: 'wolkensang', 35: 'morgenlied' }, 'Singt jeden, der über Bord geht, in den Schlaf. Das Lied kennt am Hafen jeder. Pfeifen darf man es nicht.', { art: 'zeit', von: 18, bis: 21.4, sterne: 3, spur: 'Wenn der Himmel über dem Hafen golden wird, singt jemand zwischen den Wolken.', wie: 'Komm abends zwischen 18 und 21:30 Uhr, mit mindestens drei Sternen.', nah: 'Aus der Ferne klingt ein tiefer Ton. Die Wolken am Rand der Insel bewegen sich, als würden sie atmen.' });
L('Kristavon', 'Eis', 'frost', 'Das Polarlicht auf Beinen', 29, ['frost', 0, 0], [.95, 1.1, .9, .95, 1.1, 1.25], { 1: 'eislanze', 2: 'schneesturm', 3: 'samtblick', 4: 'pfauenrad', 36: 'gletscherspeer' }, 'In jeder Feder ist ein letzter Blick eingefroren. Deshalb fühlt man sich so beobachtet.', { art: 'zeit', von: 22, bis: 5, spur: 'Es zeigt sein Rad nur, wenn der Himmel dunkel genug ist, um hinzusehen.', wie: 'Komm nachts, zwischen 22 und 5 Uhr.', nah: 'Der Schnee schimmert grün und violett, obwohl die Sonne scheint. Eine einzelne Feder aus Eis steckt im Boden.' });
L('Korvanox', 'Schatten', 'schatten', 'Der Rabe, der die Stunden zählt', 31, ['dorf', 0, 0], [.9, 1.1, 1.1, .85, 1.25, 1.2], { 1: 'nachtstrahl', 2: 'knurren', 3: 'finsternis', 4: 'rabenstunde', 38: 'mondfinsternis' }, 'Kennt jede Stunde, die je geschlagen hat. Auch deine letzte. Er findet sie ganz hübsch.', { art: 'zeit', von: 23, bis: 2.5, sterne: 4, spur: 'In Lindental erzählt man sich, dass die Uhr nachts einmal zu oft schlägt.', wie: 'Komm um Mitternacht, zwischen 23 und 2:30 Uhr, mit mindestens vier Sternen.', nah: 'Schwarze Federn liegen im Kreis, wie die Zahlen einer Uhr. Alle zeigen auf die Zwölf.' });
L('Zephyrax', 'Wind', 'wind', 'Der längste Drache der Lüfte', 34, ['sterne', 0, 0], [1, 1.05, 1, .9, 1.35, 1.1], { 1: 'windschnitt', 2: 'sturmtanz', 3: 'drachenhauch', 4: 'himmelsband', 40: 'himmelsklinge' }, 'Niemand hat je Kopf und Schwanz gleichzeitig gesehen. Jedenfalls niemand, der danach noch etwas erzählt hat.', { art: 'ritt', spur: 'Der Wind verneigt sich nur vor jemandem, der getragen wird.', wie: 'Komm reitend an. Aufsitzen kannst du zum Beispiel auf Lohenfuchs, Bergkröt oder Wogenross.', nah: 'Hier weht es im Kreis. Im Staub sind Hufabdrücke, und daneben ein langer, geschwungener Strich.' });
L('Astralynx', 'Licht', 'stern', 'Die erste Sternenkatze', 40, ['sterne', 0, 1], [1.05, 1.1, 1.15, 1, 1.15, 1.15], { 1: 'mondkralle', 2: 'sternenschauer', 3: 'schnurren', 4: 'ahnenlicht', 44: 'sonnenstrahl' }, 'Jede Katze der Welt stammt von ihr ab. Sie hat die Sterne vom Tisch geschubst, einen nach dem anderen, und dabei Blickkontakt gehalten.', { art: 'alle', spur: 'Sie kommt, wenn alle anderen gekommen sind, und dann ganz von selbst.', wie: 'Freunde dich mit allen sieben anderen Legenden an.', nah: 'Sieben Lichter sind in den Stein gemeißelt. In der Mitte ist ein Pfotenabdruck aus Sternenstaub.' });
PB.LEGENDENZAHL = Object.keys(PB.LEGENDEN).length;

/* Ist eine Legende gerade bereit? w: { stunde, sterne, beutel, reitet, freunde } → Text, was fehlt, oder null */
PB.legendeFehlt = (id, w) => {
  const l = PB.LEGENDEN[id]; if (w.sterne < (l.sterne || 0)) return 'sterne'; if (l.art === 'zeit') return (l.von < l.bis ? w.stunde >= l.von && w.stunde <= l.bis : w.stunde >= l.von || w.stunde <= l.bis) ? null : 'zeit';
  if (l.art === 'gabe') return Object.entries(l.gabe).every(([k, n]) => (w.beutel[k] || 0) >= n) ? null : 'gabe'; if (l.art === 'ritt') return w.reitet ? null : 'ritt'; return w.freunde.filter(f => f !== id).length >= PB.LEGENDENZAHL - 1 ? null : 'alle';
};
/* Als Gegner ist eine Legende zäher, schlägt aber sanfter zu: Der Kampf soll lang genug sein, um sie zu beeindrucken */
PB.legendeGegner = (id, lv) => { const m = PB.neu(id, lv, { bonus: .2 }), j = Math.max(0, Math.min(1, (lv - 14) / 20)); m.max.kp = m.kp = Math.round(m.max.kp * (1.65 + j * 2.1)); m.ang = Math.round(m.ang * (.42 + j * .24)); m.wei = Math.round(m.wei * (.34 + j * .22)); m.abw = Math.round(m.abw * (.92 + j * .16)); m.max.mp = m.mp = 999; return m; };
PB.tauschbar = m => !ARTEN[m.art].tier && !ARTEN[m.art].legende && !m.rezept;
PB.BUCHLOHN?.push([54, { taler: 4000, torte: 5 }], [58, { band: 'legende', taler: 10000 }]);

/* ---------- Waren der Inselhändler. nur: gibt es nicht bei Pip ---------- */
Object.assign(DINGE, {
  keks: { n: 'Futterkeks', info: 'Gibt einem Freund 60 Erfahrung', preis: 28, xp: 60, wert: 11, nur: 1 }, kraftkeks: { n: 'Kraftkeks', info: 'Gibt einem Freund 400 Erfahrung', preis: 150, xp: 400, ab: 2, wert: 60, nur: 1 }, meisterkeks: { n: 'Meisterkeks', info: 'Gibt einem Freund 2500 Erfahrung', preis: 780, xp: 2500, ab: 4, wert: 300, nur: 1 },
  tee: { n: 'Kräutertee', info: 'Heilt das ganze Team vollständig', preis: 110, heil: 1, min: 40, alle: 1, ab: 1, wert: 45, nur: 1 }, lockduft: { n: 'Lockduft', info: 'Fünf Minuten lang schillern Monster dreimal so oft', preis: 160, duft: 'lock', ab: 1, wert: 60, nur: 1 }, ruheduft: { n: 'Ruheduft', info: 'Fünf Minuten lang greift dich kein Monster an', preis: 45, duft: 'ruhe', wert: 18, nur: 1 },
  haken: { n: 'Goldhaken', info: 'Zehn Würfe lang beißen seltene Fische viel öfter', preis: 140, haken: 10, ab: 2, wert: 55, nur: 1 }, fernrohr: { n: 'Sternenkarte', info: 'Verrät, wie du die nächste Legende findest', preis: 260, karte: 1, ab: 1, wert: 90, nur: 1 }
});
Object.assign(BAENDER, {
  perle: { n: 'Perlenband', f: '#ffe4f0', s: [10, 12, 0, 0, 0, 14], preis: 420, ab: 2, nur: 1, info: 'Weisheit +14 %, MP +12 %, KP +10 %' }, eis: { n: 'Gletscherband', f: '#9fe4ff', s: [6, 0, 0, 14, 10, 0], preis: 480, ab: 3, nur: 1, info: 'Abwehr +14 %, Tempo +10 %, KP +6 %' }, legende: { n: 'Legendenband', f: '#ffb03a', s: [18, 18, 18, 18, 18, 18], info: 'Alle Werte +18 %' }
});
/* Händler: Insel → Name, Laden, Spruch, Waren (Ding oder b:Band, Preisfaktor), kauft: was sie teurer ankaufen */
PB.HAENDLER = {
  wiese: { n: 'Klara', laden: 'Klaras Kräuterkarren', spruch: 'Alles frisch von der Wiese. Den Tee trinkst du besser im Sitzen. Neben jemandem, der dich mag.', waren: [['beere', .8], ['tau', .85], ['keks', 1], ['tee', 1], ['ruheduft', 1], ['lockduft', 1]], kauft: ['beere', 'nektar', 'honig'], faktor: 1.25 },
  glut: { n: 'Rufus', laden: 'Rufus’ Glutbasar', spruch: 'Fass nichts an! Der Letzte hat etwas angefasst. Den Handschuh verkaufe ich dir gern. Die Hand geht extra.', waren: [['b:rot', .9], ['b:stein', .85], ['b:glut', .85], ['keks', 1], ['kraftkeks', .95], ['feder', .9]], kauft: ['grundel', 'magmaaal', 'funkenrochen'], faktor: 1.5 },
  koralle: { n: 'Perla', laden: 'Perlas Muschelmarkt', spruch: 'Frischer Fisch, frische Perlen, kaum getragene Eheringe.', waren: [['haken', 1], ['b:perle', 1], ['b:wind', .9], ['nektar', .85], ['kraftkeks', 1], ['tee', .95]], kauft: Object.keys(PB.FISCHE), faktor: 1.35 },
  frost: { n: 'Björn', laden: 'Björns Suppenküche', spruch: 'Erst Suppe, dann sterben. Nie andersherum. Kalte Suppe ist wirklich traurig.', suppe: 1, waren: [['tee', .8], ['b:eis', 1], ['b:mond', .9], ['kraftkeks', .95], ['meisterkeks', 1], ['ruheduft', .9]], kauft: ['eissardine', 'forelle', 'hecht'], faktor: 1.5 },
  sterne: { n: 'Stella', laden: 'Stellas Sternkrämerei', spruch: 'Alles hier war einmal ein Stern. Oder jemand. Kein Umtausch.', waren: [['fernrohr', 1], ['sternenherz', .85], ['gelee', .9], ['torte', .9], ['meisterkeks', .92], ['lockduft', .9]], kauft: ['guppy', 'kometenaal', 'traumrochen'], faktor: 1.5 }
};
const B = (haut, haar, frisur, jacke, akzent, hose, auge) => ({ haut, haar, frisur, jacke, akzent, hose, auge });
Object.assign(PB.LEUTE, {
  Klara: B('#ffd9bd', '#c8743a', 'zopf', '#7cc850', '#ffffff', '#6a4a3a', '#4a8a5a'), Rufus: B('#8f5c40', '#2f2430', 'kurz', '#e2703a', '#ffd76a', '#4a2a30', '#d88a3a'), Perla: B('#ffe0c8', '#3aa8c8', 'lang', '#fff4f8', '#ff9ec4', '#3a6a9a', '#3a9ac8'), 'Björn': B('#ffe4d6', '#e8c07a', 'wild', '#8a5a44', '#f4f0e8', '#3f4a6a', '#5a9ad0'), Stella: B('#c98f68', '#e8e0ff', 'dutt', '#4a3f9c', '#ffe27a', '#2a2450', '#c4a8ff'), Rosa: B('#ffd9bd', '#8a4a2a', 'dutt', '#ff9ec4', '#ffffff', '#5a6a9a', '#7a5a3a')
});
PB.ROSA = [0, 0];

/* ---------- Findelhof: alle 30 Minuten suchen drei andere ein Zuhause ---------- */
PB.findlinge = (sterne, z = PB.fach(30)) => [0, 1, 2].map(i => {
  const r = k => PB.los(z * 97 + i * 13 + k), I = PB.REIHE[Math.min(4, Math.floor(r(1) * (Math.min(4, sterne) + 1)))], P = PB.INSELN[I].wild, w = P[Math.floor(r(2) * P.length)], glanz = r(3) < 1 / 14 ? 1 : 0, lv = w[3] + Math.floor(r(4) * 4);
  return { art: w[0], lv, glanz, insel: I, preis: Math.round((50 + lv * 24) * (ARTEN[w[0]].scheu ? 1.5 : 1) * (glanz ? 2.5 : 1) / 5) * 5, grund: ['Lag eines Morgens vor der Tür.', 'Kam mit dem Schiff und wollte nicht zurück.', 'Hat sich verlaufen und gefällt sich hier.', 'Wurde zu groß für sein altes Zuhause.', 'Frisst alles. Wirklich alles.', 'Sucht jemanden, der gern spazieren geht.'][Math.floor(r(5) * 6)] };
});
})();
