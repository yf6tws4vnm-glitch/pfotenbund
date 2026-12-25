/* Pfotenbund – alle Spieldaten: Elemente, Fähigkeiten, Arten, Gegenstände, Inseln, Geschichte */
(() => {
'use strict';
const PB = globalThis.PB ||= {};
PB.VERSION = '2.22.0';
PB.NEU = 'Zu zweit hält die Verbindung mehr aus: Ein Kampf wartet auf den anderen, und nach dem Neuladen geht es zurück in denselben Raum. Neulinge werden gefragt, wo sie anfangen. Das Spiel läuft flüssiger und schont den Akku.';

PB.ELEMENTE = {
  Feuer: { f: '#ff7a45', i: '▲' }, Natur: { f: '#6fcf5b', i: '❀' }, Wasser: { f: '#4fb4ff', i: '●' },
  Eis: { f: '#9fe4ff', i: '✱' }, Wind: { f: '#7fe3cf', i: '≈' }, Erde: { f: '#d9a35c', i: '◆' },
  Licht: { f: '#ffd76a', i: '✦' }, Schatten: { f: '#a47cf2', i: '☾' }
};
/* Zwei Dreiecke und ein Paar: Feuer > Natur > Wasser > Feuer · Eis > Wind > Erde > Eis · Licht <> Schatten */
PB.STARK = { Feuer: 'Natur', Natur: 'Wasser', Wasser: 'Feuer', Eis: 'Wind', Wind: 'Erde', Erde: 'Eis', Licht: 'Schatten', Schatten: 'Licht' };

/* ziel: einer | alle | freund | team | gefallen */
PB.FAEH = {
  mondkralle: { n: 'Mondkralle', mp: 4, art: 'phys', mal: 1.65, el: 'Licht', ziel: 'einer', info: 'Prankenhieb aus Mondlicht' },
  glutbiss: { n: 'Glutbiss', mp: 4, art: 'phys', mal: 1.6, el: 'Feuer', ziel: 'einer', info: 'Biss mit glühenden Zähnen' },
  schattentatze: { n: 'Schattentatze', mp: 4, art: 'phys', mal: 1.6, el: 'Schatten', ziel: 'einer', info: 'Hieb aus dem Dunkel' },
  steinschlag: { n: 'Steinschlag', mp: 4, art: 'phys', mal: 1.6, el: 'Erde', ziel: 'einer', info: 'Wuchtiger Rammstoß' },
  frostbiss: { n: 'Frostbiss', mp: 4, art: 'phys', mal: 1.6, el: 'Eis', ziel: 'einer', info: 'Eiskalter Biss' },
  rankenhieb: { n: 'Rankenhieb', mp: 4, art: 'phys', mal: 1.6, el: 'Natur', ziel: 'einer', info: 'Peitschende Ranken' },
  flutklaue: { n: 'Flutklaue', mp: 4, art: 'phys', mal: 1.6, el: 'Wasser', ziel: 'einer', info: 'Hieb mit der Kraft der Brandung' },
  sturzflug: { n: 'Sturzflug', mp: 4, art: 'phys', mal: 1.6, el: 'Wind', ziel: 'einer', info: 'Angriff aus großer Höhe' },
  wasserstrahl: { n: 'Wasserstrahl', mp: 4, art: 'mag', mal: 1.6, el: 'Wasser', ziel: 'einer', info: 'Gebündelter Wasserstrahl' },
  windschnitt: { n: 'Windschnitt', mp: 4, art: 'mag', mal: 1.6, el: 'Wind', ziel: 'einer', info: 'Scharfe Windklinge' },
  flammenball: { n: 'Flammenball', mp: 5, art: 'mag', mal: 1.75, el: 'Feuer', ziel: 'einer', info: 'Feuerkugel mit Wucht' },
  lichtpfeil: { n: 'Lichtpfeil', mp: 5, art: 'mag', mal: 1.75, el: 'Licht', ziel: 'einer', info: 'Ein Pfeil aus reinem Licht' },
  eislanze: { n: 'Eislanze', mp: 5, art: 'mag', mal: 1.75, el: 'Eis', ziel: 'einer', info: 'Durchbohrender Eiszapfen' },
  nachtstrahl: { n: 'Nachtstrahl', mp: 5, art: 'mag', mal: 1.75, el: 'Schatten', ziel: 'einer', info: 'Strahl aus Dunkelheit' },
  dornensaat: { n: 'Dornensaat', mp: 5, art: 'mag', mal: 1.1, el: 'Natur', ziel: 'einer', st: 'gift', chance: .85, info: 'Schadet und vergiftet' },
  sternenschauer: { n: 'Sternenschauer', mp: 8, art: 'mag', mal: 1.15, el: 'Licht', ziel: 'alle', info: 'Sternschnuppen treffen alle' },
  blattwirbel: { n: 'Blattwirbel', mp: 7, art: 'mag', mal: 1.1, el: 'Natur', ziel: 'alle', info: 'Klingenblätter treffen alle' },
  glutregen: { n: 'Glutregen', mp: 8, art: 'mag', mal: 1.15, el: 'Feuer', ziel: 'alle', info: 'Funken regnen auf alle' },
  flutwelle: { n: 'Flutwelle', mp: 8, art: 'mag', mal: 1.15, el: 'Wasser', ziel: 'alle', info: 'Eine Welle rollt über alle' },
  sturmtanz: { n: 'Sturmtanz', mp: 8, art: 'mag', mal: 1.15, el: 'Wind', ziel: 'alle', info: 'Wirbelwind trifft alle' },
  schneesturm: { n: 'Schneesturm', mp: 8, art: 'mag', mal: 1.15, el: 'Eis', ziel: 'alle', info: 'Eisiger Sturm trifft alle' },
  beben: { n: 'Beben', mp: 8, art: 'phys', mal: .95, el: 'Erde', ziel: 'alle', info: 'Der Boden bebt unter allen' },
  finsternis: { n: 'Finsternis', mp: 8, art: 'mag', mal: 1.15, el: 'Schatten', ziel: 'alle', info: 'Dunkelheit verschlingt alle' },
  drachenhauch: { n: 'Drachenhauch', mp: 7, art: 'mag', mal: 1.25, el: 'eigen', ziel: 'alle', info: 'Odem im eigenen Element' },
  zwillingslicht: { n: 'Zwillingslicht', mp: 9, art: 'mag', mal: 1.45, el: 'eigen', ziel: 'alle', info: 'Zwei Schweife, ein Lichtsturm' },
  schnurren: { n: 'Heilschnurren', mp: 6, art: 'heil', mal: 1.45, ziel: 'team', info: 'Heilt das ganze Team' },
  blasenbad: { n: 'Blasenbad', mp: 4, art: 'heil', mal: 2.5, ziel: 'freund', info: 'Heilt ein Teammitglied kräftig' },
  morgenlied: { n: 'Morgenlied', mp: 11, art: 'heil', mal: 2.3, ziel: 'team', info: 'Starke Heilung für alle' },
  weckruf: { n: 'Weckruf', mp: 10, art: 'wieder', mal: .5, ziel: 'gefallen', info: 'Holt ein erschöpftes Teammitglied zurück' },
  samtblick: { n: 'Samtblick', mp: 4, art: 'status', st: 'schlaf', chance: .7, ziel: 'einer', info: 'Hypnotischer Blick lässt einschlafen' },
  sporen: { n: 'Schlafsporen', mp: 6, art: 'status', st: 'schlaf', chance: .45, ziel: 'alle', info: 'Kann alle Gegner einschläfern' },
  giftstaub: { n: 'Giftstaub', mp: 5, art: 'status', st: 'gift', chance: .75, ziel: 'alle', info: 'Vergiftet alle Gegner' },
  ansporn: { n: 'Ansporn', mp: 5, art: 'status', st: 'mut', ziel: 'team', info: 'Team greift 3 Runden stärker an' },
  steinhaut: { n: 'Steinhaut', mp: 5, art: 'status', st: 'panzer', ziel: 'team', info: 'Team hält 3 Runden mehr aus' },
  knurren: { n: 'Knurren', mp: 4, art: 'status', st: 'schwach', chance: .8, ziel: 'alle', info: 'Gegner greifen schwächer an' },
  geweihsturm: { n: 'Geweihsturm', mp: 0, art: 'phys', mal: 1.5, el: 'Schatten', ziel: 'einer' },
  daemmerung: { n: 'Dämmerfall', mp: 0, art: 'mag', mal: 1.15, el: 'Schatten', ziel: 'alle' },
  panzerstoss: { n: 'Panzerstoß', mp: 0, art: 'phys', mal: 1.5, el: 'Erde', ziel: 'einer' },
  magmaregen: { n: 'Magmaregen', mp: 0, art: 'mag', mal: 1.2, el: 'Feuer', ziel: 'alle' },
  tentakel: { n: 'Tentakelschlag', mp: 0, art: 'phys', mal: .85, el: 'Wasser', ziel: 'alle' },
  strudel: { n: 'Mahlstrom', mp: 0, art: 'mag', mal: 1.25, el: 'Wasser', ziel: 'alle' },
  eisgebruell: { n: 'Eisgebrüll', mp: 0, art: 'mag', mal: .8, el: 'Eis', ziel: 'alle', st: 'schwach', chance: .5 },
  lawine: { n: 'Lawine', mp: 0, art: 'mag', mal: 1.3, el: 'Eis', ziel: 'alle' },
  vergessen: { n: 'Vergessen', mp: 0, art: 'mag', mal: .75, el: 'Schatten', ziel: 'alle', st: 'schlaf', chance: .22 },
  weltennacht: { n: 'Weltennacht', mp: 0, art: 'mag', mal: 1.4, el: 'Schatten', ziel: 'alle' }
};
PB.ASPEKT_F = { Natur: 'blattwirbel', Feuer: 'glutbiss', Wasser: 'flutklaue', Wind: 'sturzflug', Schatten: 'schattentatze', Licht: 'lichtpfeil', Eis: 'frostbiss', Erde: 'steinschlag' };
PB.STATUS = { schlaf: 'schläft', gift: 'vergiftet', mut: 'Angriff +', panzer: 'Abwehr +', schwach: 'Angriff −' };

/* Rollen: [KP, MP, Angriff, Abwehr, Tempo, Weisheit] · Grundwert und Zuwachs je Stufe */
const ROLLE = {
  ausgewogen: [[28, 10, 10, 9, 9, 9], [5.4, 1.9, 2.1, 1.8, 1.6, 1.8]], angriff: [[26, 9, 12, 8, 11, 7], [5, 1.6, 2.5, 1.5, 1.9, 1.4]],
  panzer: [[32, 8, 9, 12, 5, 8], [6.6, 1.5, 1.9, 2.4, 1, 1.5]], tempo: [[24, 10, 10, 7, 14, 9], [4.6, 1.8, 2.1, 1.4, 2.5, 1.7]],
  magie: [[25, 14, 8, 8, 8, 12], [4.8, 2.6, 1.5, 1.6, 1.5, 2.5]], heiler: [[29, 16, 8, 9, 8, 12], [5.4, 2.8, 1.5, 1.8, 1.4, 2.3]]
};
const A = (n, el, rolle, rang, f, info, o = {}) => ({ n, el, rolle, rang, w: ROLLE[rolle][0].map(v => v * (1 + (rang - 1) * .5)), z: ROLLE[rolle][1].map(v => v * rang), f, info, rate: 1, ...o });
PB.ARTEN = {
  Mondpfote: { n: 'Mondpfote', tier: true, el: 'Licht', rolle: 'angriff', w: [34, 14, 13, 9, 13, 9], z: [6, 2, 2.55, 1.7, 2.1, 1.6], f: { 1: 'mondkralle', 3: 'samtblick', 6: 'sternenschauer', 14: 'knurren', 20: 'lichtpfeil' }, info: 'Schnell und mutig. Ein eigenes Tier.' },
  Sternpfote: { n: 'Sternpfote', tier: true, el: 'Licht', rolle: 'heiler', w: [38, 18, 13, 11, 9, 13], z: [6.6, 2.8, 1.74, 2, 1.5, 2.3], f: { 1: 'schnurren', 4: 'ansporn', 8: 'lichtpfeil', 13: 'weckruf', 18: 'morgenlied' }, info: 'Ruhig und fürsorglich. Ein eigenes Tier.' },
  Moosling: A('Moosling', 'Natur', 'ausgewogen', 1, { 1: 'rankenhieb', 6: 'blattwirbel', 12: 'steinhaut' }, 'Wächst gern auf warmen Steinen. Und auf Leuten, die zu lange liegen bleiben.', { rate: 1.1 }),
  Eulalei: A('Eulalei', 'Wind', 'tempo', 1, { 1: 'windschnitt', 8: 'sturmtanz', 14: 'samtblick' }, 'Weiß, wann du stirbst. Sagt es nicht. Schaut nur so.'),
  Pilzwicht: A('Pilzwicht', 'Schatten', 'panzer', 1, { 1: 'giftstaub', 5: 'sporen', 12: 'nachtstrahl' }, 'Wächst dort am besten, wo jemand liegt. Fragt sich, warum ihn keiner zum Picknick einlädt.'),
  Quallino: A('Quallino', 'Wasser', 'magie', 1, { 1: 'wasserstrahl', 5: 'blasenbad', 12: 'flutwelle' }, 'Schwebt über Teichen und leuchtet. Wer dem Licht folgt, kann hoffentlich schwimmen.'),
  Brummsel: A('Brummsel', 'Licht', 'heiler', 1, { 1: 'lichtpfeil', 4: 'blasenbad', 11: 'ansporn' }, 'Summt auf jeder Beerdigung. Eingeladen hat ihn noch nie jemand.'),
  Glutfuchs: A('Glutfuchs', 'Feuer', 'angriff', 1.05, { 1: 'glutbiss', 9: 'knurren', 15: 'glutregen' }, 'Seine Schwanzflamme verrät, wie er sich fühlt. Drei Scheunen wissen es inzwischen auch.', { rate: .9 }),
  Kieselkroet: A('Kieselkröt', 'Erde', 'panzer', 1.05, { 1: 'steinschlag', 8: 'steinhaut', 14: 'beben' }, 'Bewegt sich so selten, dass auf ihm schon zwei Heiratsanträge und ein Mord stattfanden.'),
  Kaktusel: A('Kaktusel', 'Natur', 'ausgewogen', 1.05, { 1: 'dornensaat', 8: 'rankenhieb', 15: 'giftstaub' }, 'Möchte umarmt werden. Einer hat es getan. Es gibt ein Foto. Man zeigt es nicht gern.'),
  Lavaschneck: A('Lavaschneck', 'Feuer', 'magie', 1.05, { 1: 'flammenball', 10: 'steinhaut', 14: 'glutregen' }, 'In seinem Haus ist es 900 Grad warm. Besuch bleibt meistens für immer.'),
  Krabbold: A('Krabbold', 'Wasser', 'panzer', 1.1, { 1: 'flutklaue', 12: 'steinhaut', 17: 'beben' }, 'Winkt jedem zu. Es ist eine Drohung. Es war immer eine Drohung.'),
  Perlotter: A('Perlotter', 'Wasser', 'heiler', 1.1, { 1: 'wasserstrahl', 9: 'blasenbad', 15: 'schnurren' }, 'Hält im Schlaf Pfötchen, damit niemand wegtreibt. Manchmal auch mit Ertrunkenen.'),
  Seepony: A('Seepony', 'Wasser', 'tempo', 1.1, { 1: 'flutklaue', 12: 'flutwelle', 18: 'ansporn' }, 'Begleitet sinkende Schiffe bis zum Grund. Aus Höflichkeit.'),
  Papagallo: A('Papagallo', 'Wind', 'angriff', 1.1, { 1: 'sturzflug', 11: 'knurren', 16: 'sturmtanz' }, 'Wiederholt alles, was du sagst, nur ehrlicher. Hat vier Ehen beendet.', { rate: .9 }),
  Frostwelpe: A('Frostwelpe', 'Eis', 'angriff', 1.15, { 1: 'frostbiss', 14: 'knurren', 19: 'schneesturm' }, 'Leckt dir die Tränen aus dem Gesicht. Er mag einfach Salz.', { rate: .9 }),
  Pingulin: A('Pingulin', 'Eis', 'magie', 1.15, { 1: 'eislanze', 13: 'blasenbad', 19: 'schneesturm' }, 'Trägt Schwarz, seit er denken kann. Es kommt immer ein Anlass.'),
  Schneehops: A('Schneehops', 'Eis', 'tempo', 1.15, { 1: 'frostbiss', 13: 'samtblick', 20: 'ansporn' }, 'Hinterlässt Spuren, die im Kreis führen. Im Frühling findet man dann die, die ihnen gefolgt sind.'),
  Mammulin: A('Mammulin', 'Erde', 'panzer', 1.15, { 1: 'steinschlag', 14: 'steinhaut', 20: 'beben' }, 'Vergisst nie ein Gesicht. Auch die nicht, die keiner mehr trägt.', { rate: .85 }),
  Sternling: A('Sternling', 'Licht', 'magie', 1.2, { 1: 'lichtpfeil', 16: 'schnurren', 22: 'sternenschauer' }, 'War einmal jemand. Weiß es nicht mehr. Bitte nicht darauf ansprechen.'),
  Nebelgeist: A('Nebelgeist', 'Schatten', 'magie', 1.2, { 1: 'nachtstrahl', 16: 'samtblick', 22: 'finsternis' }, 'Erschreckt Leute zu Tode und entschuldigt sich danach. Meistens zu spät.'),
  Runengolem: A('Runengolem', 'Erde', 'panzer', 1.2, { 1: 'steinschlag', 17: 'steinhaut', 23: 'beben' }, 'Seine Runen bedeuten: Bitte nicht klettern. Darunter stehen die Namen derer, die es taten.', { rate: .8 }),
  Mondmotte: A('Mondmotte', 'Schatten', 'tempo', 1.2, { 1: 'windschnitt', 17: 'giftstaub', 23: 'finsternis' }, 'Folgt jedem Licht. Sitzt am liebsten an Totenbetten, wegen der Kerzen.'),
  Kristallkitz: A('Kristallkitz', 'Licht', 'ausgewogen', 1.2, { 1: 'mondkralle', 17: 'schnurren', 23: 'sternenschauer' }, 'Sein Geweih klingt bei jedem Schritt. Die Toten finden das schön. Man sieht es ihnen an.', { rate: .8 }),
  Jungdrache: A('Jungdrache', 'Feuer', 'ausgewogen', 1.22, { 1: 'drachenhauch', 18: 'knurren' }, 'Trägt die Farben beider Eltern. Und deren sämtliche Probleme.', { fusion: 1, rate: 0 }),
  Phoenixkueken: A('Phönixküken', 'Feuer', 'magie', 1.28, { 1: 'flammenball', 12: 'weckruf', 18: 'glutregen' }, 'Stirbt etwa zweimal die Woche. Man gewöhnt sich an die Asche im Bett.', { fusion: 1, rate: 0 }),
  Wellenschlange: A('Wellenschlange', 'Wasser', 'ausgewogen', 1.28, { 1: 'wasserstrahl', 12: 'flutwelle', 18: 'steinhaut' }, 'Ein sehr kleiner Schrecken der Meere. Badewannen zählen als Meer.', { fusion: 1, rate: 0 }),
  Greifling: A('Greifling', 'Wind', 'angriff', 1.28, { 1: 'sturzflug', 12: 'ansporn', 18: 'sturmtanz' }, 'Halb Adler, halb Löwe, ganz verfressen. Der Hund des Nachbarn wird noch vermisst.', { fusion: 1, rate: 0 }),
  Bluetenhirsch: A('Blütenhirsch', 'Natur', 'heiler', 1.28, { 1: 'rankenhieb', 12: 'morgenlied', 18: 'blattwirbel' }, 'Wo er schläft, wird es Frühling. Auf Friedhöfen schläft er am besten.', { fusion: 1, rate: 0 }),
  Zwillingsfuchs: A('Zwillingsfuchs', 'Licht', 'angriff', 1.34, { 1: 'zwillingslicht', 14: 'ansporn', 20: 'morgenlied' }, 'Entsteht nur, wenn zwei ihre Monster verbinden. Hält länger als die meisten Ehen.', { fusion: 1, koop: 1, rate: 0 }),
  /* Wächter: w = feste Kampfwerte, plan = Fähigkeiten nach Runde, gross = Aufholkamera */
  Daemmerhirsch: { n: 'Dämmerhirsch', el: 'Schatten', boss: 1, lv: 6, w: [330, 99, 25, 15, 15, 18], z: [0, 0, 0, 0, 0, 0], f: { 1: 'geweihsturm' }, plan: ['', 'geweihsturm', 'daemmerung'], warn: 'sammelt Dunkelheit', info: 'War das Kalb eines Jungen, der hinunterging. Ruft bis heute.', rate: 0 },
  Glutpanzer: { n: 'Glutpanzer', el: 'Feuer', boss: 1, lv: 12, w: [840, 99, 46, 33, 14, 37], z: [0, 0, 0, 0, 0, 0], f: { 1: 'panzerstoss' }, plan: ['panzerstoss', '', 'magmaregen'], warn: 'beginnt zu glühen', info: 'Wollte den verschütteten Bergleuten den Weg freigraben. Hat nie aufgehört.', rate: 0 },
  Korallkrake: { n: 'Korallkrake', el: 'Wasser', boss: 1, lv: 17, w: [1240, 99, 65, 41, 28, 55], z: [0, 0, 0, 0, 0, 0], f: { 1: 'tentakel' }, plan: ['tentakel', '', 'strudel'], warn: 'zieht das Wasser zusammen', info: 'Acht Arme, elf Matrosen. Er hat nachgezählt. Er lässt niemanden mehr los.', rate: 0 },
  Frostmaehne: { n: 'Frostmähne', el: 'Eis', boss: 1, lv: 22, w: [1650, 99, 81, 51, 45, 67], z: [0, 0, 0, 0, 0, 0], f: { 1: 'eisgebruell' }, plan: ['eisgebruell', '', 'lawine'], warn: 'holt tief Luft', info: 'Ihre Reiterin sagte: Warte hier. Also wartet sie hier.', rate: 0 },
  Umbraxis: { n: 'Umbraxis', el: 'Schatten', boss: 1, deck: 5, lv: 28, w: [2150, 99, 90, 57, 52, 69], z: [0, 0, 0, 0, 0, 0], f: { 1: 'vergessen' }, plan: ['vergessen', 'geweihsturm', 'weltennacht'], warn: 'löscht die Sterne aus', info: 'Frisst Erinnerungen, damit niemand trauern muss. Er hieß einmal Krümel.', rate: 0 }
};
for (const k in PB.ARTEN) PB.ARTEN[k].id = k;
PB.artName = a => PB.ARTEN[a]?.n || a;
PB.HAUPTF = { Moosling: '#7cc850', Glutfuchs: '#f0803a', Quallino: '#6cc6f2', Eulalei: '#9a90dc', Pilzwicht: '#b05ccc', Brummsel: '#ffd24a', Kieselkroet: '#a89a86', Kaktusel: '#58b06a', Lavaschneck: '#e2583a', Krabbold: '#ee6a5c', Perlotter: '#9a7050', Seepony: '#4fc7c0', Papagallo: '#e8483f', Frostwelpe: '#8fc4ea', Pingulin: '#4a6fb0', Schneehops: '#d6ecfb', Mammulin: '#a87a58', Sternling: '#ffe066', Nebelgeist: '#c3b4ee', Runengolem: '#7f8fae', Mondmotte: '#8f7ad6', Kristallkitz: '#f2c9a0', Phoenixkueken: '#ff9a3a', Wellenschlange: '#3fa6d8', Greifling: '#e6b86a', Bluetenhirsch: '#a8d86a', Zwillingsfuchs: '#fff0c8', Jungdrache: '#ffcf6a' };
/* Besondere Verschmelzungen (Reihenfolge egal); alles andere wird ein Jungdrache in den Farben der Eltern */
PB.FUSION = [[['Glutfuchs', 'Lavaschneck'], ['Papagallo', 'Eulalei'], 'Phoenixkueken'], [['Quallino', 'Perlotter'], ['Seepony', 'Krabbold'], 'Wellenschlange'], [['Eulalei', 'Papagallo', 'Mondmotte'], ['Frostwelpe', 'Mammulin', 'Schneehops'], 'Greifling'], [['Moosling', 'Kaktusel', 'Brummsel'], ['Kristallkitz', 'Sternling'], 'Bluetenhirsch']];

PB.DINGE = {
  beere: { n: 'Sonnenbeere', info: 'Heilt 40 % der KP eines Freundes', preis: 12, heil: .4, min: 40 },
  nektar: { n: 'Blütennektar', info: 'Heilt das ganze Team um 45 %', preis: 45, heil: .45, min: 40, alle: 1, ab: 1 },
  tau: { n: 'Morgentau', info: 'Gibt 25 MP zurück', preis: 20, mp: 25 },
  feder: { n: 'Phönixfeder', info: 'Weckt einen erschöpften Freund', preis: 60, wieder: .5, ab: 1 },
  honig: { n: 'Honigkeks', info: 'Ein Monster freundet sich leichter an', preis: 25, honig: .7 },
  torte: { n: 'Sternentorte', info: 'Anfreunden klappt viel leichter', preis: 90, honig: 1.6, ab: 3 }
};
/* Halsbänder: s = Bonus auf [KP, MP, Angriff, Abwehr, Tempo, Weisheit] in Prozent */
PB.BAENDER = {
  rot: { n: 'Mutband', f: '#e2506a', s: [0, 0, 12, 0, 0, 0], preis: 120, info: 'Angriff +12 %' },
  blau: { n: 'Wellenband', f: '#3f8fe0', s: [0, 20, 0, 0, 0, 8], preis: 120, info: 'MP +20 %, Weisheit +8 %' },
  gruen: { n: 'Blattband', f: '#58b257', s: [14, 0, 0, 6, 0, 0], preis: 120, info: 'KP +14 %, Abwehr +6 %' },
  wind: { n: 'Federband', f: '#7fe3cf', s: [0, 0, 5, 0, 22, 0], preis: 260, ab: 2, info: 'Tempo +22 %, Angriff +5 %' },
  stein: { n: 'Steinband', f: '#b08c62', s: [8, 0, 0, 20, 0, 0], preis: 260, ab: 2, info: 'Abwehr +20 %, KP +8 %' },
  glut: { n: 'Glutband', f: '#ff7a45', s: [0, 0, 20, 0, 6, 0], preis: 520, ab: 3, info: 'Angriff +20 %, Tempo +6 %' },
  mond: { n: 'Mondband', f: '#c3b4ee', s: [0, 15, 0, 0, 0, 22], preis: 520, ab: 3, info: 'Weisheit +22 %, MP +15 %' },
  stern: { n: 'Sternenband', f: '#ffd76a', s: [14, 14, 14, 14, 14, 14], info: 'Alle Werte +14 %' },
  bund: { n: 'Bruderband', f: '#ff9ec4', s: [20, 10, 10, 10, 10, 10], info: 'KP +20 %, alles andere +10 %' }
};

/* ---------- Inseln ---------- */
const B = (haut, haar, frisur, jacke, akzent, hose, auge) => ({ haut, haar, frisur, jacke, akzent, hose, auge });
PB.INSELN = {
  hafen: {
    n: 'Aschenhafen', nr: 0, musik: 'hafen', rand: 'leere', R: 33, grenze: 31, amp: .25, start: [0, 22], schrein: [0, -4], fluessig: [], saat: 5,
    himmel: ['#4a9ff0', '#aee0fb', '#fff3da'], nebel: ['#d4ecfa', 60, 210], wolken: '#ffffff', berge: null, licht: ['#e2ecff', '#c4a8c8', 1.75, '#fff0d4', 2.3],
    boden: ['#84cb5c', '#9bdc6e', '#6ab85a', '#c0e88a'], weg: ['#bda983', '#e6d5ae', '#f6ebcf'], fels: '#a08a7c', gras: ['#5aa84c', '#b2e873'], grasN: 7000,
    wege: [[[0, 27], [0, 10]], [[-24, -8], [-13, -17], [0, -21], [13, -17], [24, -8]], [[0, -21], [0, -8]], [[-20, 8], [-9, 5], [0, 10], [9, 5], [20, 8]], [[0, 15.6], [8, 17.4], [15, 17.2], [21, 21]], [[-4, 4], [-6, -5], [0, -10], [6, -5], [4, 4]]],
    baum: { rund: ['#7ccf58', '#94da66'], breit: ['#ffb0cb', '#ffc6d8'] }, baumN: 13, busch: ['#8ad860', '#6cc24e'], buschN: 16, teilchen: ['#ffc4d8', .5, -.5], blumen: 260, feste: [], truhen: [], splitter: [], wild: []
  },
  wiese: {
    n: 'Galgenwiese', nr: 1, musik: 'feld', rand: 'huegel', R: 58, grenze: 57, amp: 1, start: [0, 46], schrein: [30, 3], boss: [0, -45], bossArt: 'Daemmerhirsch', fluessig: [['wasser', -28, 3, 12.5]], saat: 11,
    himmel: ['#3f9be8', '#a5dcf8', '#fdf3dc'], nebel: ['#c5e6f6', 55, 190], wolken: '#ffffff', berge: ['#a9cdea', '#8fbfd8', '#7db99a'], licht: ['#dfeaff', '#b9a4c8', 1.75, '#fff1d8', 2.3], bossH: ['#3d3f8f', '#e58fa8', '#ffd9a0', '#ffc9a0'],
    boden: ['#79c653', '#96de62', '#50a850', '#c4ea78'], weg: ['#d3b57f', '#ecd6a3', '#fff0cd'], fels: '#a9b0c4', gras: ['#4f9f45', '#a6e067'], grasN: 26000,
    wege: [[[0, 52], [0, 44], [5, 30], [-1, 14], [3, 0], [-2, -16], [2, -30], [0, -53]], [[1, 6], [12, 7], [22, 3], [30, 3]], [[-1, 14], [-10, 12], [-15, 8]]],
    baum: { rund: ['#6cc24e', '#83cf52'], breit: ['#58b257', '#9ad856', '#ffb0cb'], zapfen: ['#3f9a70', '#4cab78'] }, baumN: 66, busch: ['#6cc24e', '#83cf52', '#58b257'], buschN: 46, teilchen: ['#ffc4d8', .5, -.5], blumen: 800, feste: [],
    npc: ['Finn', 5, 37], truhen: [[-13, 33, { honig: 2, taler: 30 }], [40, -14, { beere: 2, tau: 1 }], [-34, -20, { nektar: 1, taler: 40 }], [17, -36, { band: 'gruen' }], [44, 24, { feder: 1 }]], splitter: [[-44, -4], [38, 34], [-20, -40]],
    wild: [['Moosling', 11, 31, 1], ['Moosling', -8, 24, 1], ['Brummsel', 22, 22, 1], ['Pilzwicht', -21, 27, 2], ['Pilzwicht', -36, 17, 2], ['Quallino', -20, -9, 3], ['Quallino', -39, -8, 3], ['Eulalei', 14, 15, 2], ['Eulalei', -14, -26, 4], ['Brummsel', 20, -20, 3], ['Moosling', 40, 16, 3], ['Eulalei', 9, -33, 5], ['Pilzwicht', 33, -28, 4]]
  },
  glut: {
    n: 'Glutklippen', nr: 2, musik: 'glut', rand: 'klippen', R: 56, grenze: 54, amp: 1.2, start: [0, 46], schrein: [-28, 10], boss: [0, -44], bossArt: 'Glutpanzer', fluessig: [['lava', 25, 4, 10], ['lava', -24, -24, 8.5]], saat: 23,
    himmel: ['#c8553f', '#f6a765', '#ffe3a6'], nebel: ['#f2b88a', 45, 170], wolken: '#ffe2c4', berge: ['#d98a68', '#b96450', '#8c4844'], licht: ['#ffe6d2', '#a06a78', 1.65, '#ffdcae', 2.4], bossH: ['#4a1530', '#c43c2c', '#ffb050', '#ff9a60'],
    boden: ['#d59a62', '#e6b478', '#bd7e50', '#f0c98e'], weg: ['#a86a48', '#f0d09c', '#fff0c8'], fels: '#a86250', gras: ['#a8843c', '#e8d070'], grasN: 7000,
    wege: [[[0, 52], [-4, 36], [6, 22], [-6, 6], [5, -14], [-2, -30], [0, -53]], [[-6, 6], [-17, 6], [-28, 10]], [[6, 22], [22, 26], [38, 20]]],
    baum: { kaktus: ['#6fb868', '#58a868'], turm: ['#c4765a', '#b06450', '#d58a66'] }, baumN: 58, busch: ['#c8a048', '#a88c40'], buschN: 30, teilchen: ['#ffb45a', .2, .9], blumen: 120, feste: [],
    npc: ['Tara', -7, 37], truhen: [[-40, 26, { taler: 90, honig: 1 }], [42, -14, { feder: 1 }], [-42, -8, { nektar: 2 }], [18, -34, { band: 'rot' }], [40, 34, { tau: 3 }]], splitter: [[44, 8], [-44, -24], [22, -26]],
    wild: [['Kaktusel', 14, 34, 6], ['Glutfuchs', -16, 28, 6], ['Kieselkroet', 28, 32, 7], ['Kieselkroet', -36, 0, 7], ['Lavaschneck', 38, 6, 8], ['Kaktusel', 10, 8, 7], ['Glutfuchs', -18, -8, 8], ['Lavaschneck', -36, -30, 9], ['Glutfuchs', 14, -26, 9], ['Kieselkroet', 34, -24, 9], ['Lavaschneck', 16, -10, 8], ['Kaktusel', -14, -40, 10]]
  },
  koralle: {
    n: 'Korallenbucht', nr: 3, musik: 'bucht', rand: 'meer', R: 52, grenze: 50, amp: .7, start: [0, 42], schrein: [-26, -6], boss: [0, -42], bossArt: 'Korallkrake', fluessig: [['wasser', 20, -4, 11.5]], saat: 37,
    himmel: ['#1f8fe0', '#7fdcf4', '#fff0cc'], nebel: ['#b8ecf4', 55, 190], wolken: '#ffffff', berge: ['#9ad8ee', '#6cc4e0', '#4cb0d4'], licht: ['#e4f4ff', '#c8b0a8', 1.8, '#fff4d8', 2.4], bossH: ['#12335e', '#2f7f9c', '#9fe0c8', '#a8e0ff'],
    boden: ['#f0dda6', '#f8eabc', '#e4c98c', '#fff4cf'], weg: ['#d8b67c', '#fbeec6', '#ffffff'], fels: '#c0a898', gras: ['#5cab58', '#b8e878'], grasN: 9000,
    wege: [[[0, 48], [3, 34], [-5, 20], [3, 10], [-3, -14], [2, -28], [0, -49]], [[-4, 4], [-15, 0], [-26, -6]], [[-5, 20], [16, 24], [32, 22]]],
    baum: { palme: ['#5cc06a', '#7ad470', '#48b078'], koralle: ['#ff8a8a', '#ffb06a', '#e88ae0'] }, baumN: 60, busch: ['#6cc878', '#8cd870'], buschN: 26, teilchen: ['#ffffff', .4, .25], blumen: 260, feste: [],
    npc: ['Kapitän Lio', 7, 33], truhen: [[-34, 24, { taler: 140 }], [38, 12, { nektar: 2 }], [-38, -20, { band: 'wind' }], [18, -32, { feder: 2 }], [26, 32, { torte: 1 }]], splitter: [[40, -16], [-42, 8], [-20, -36]],
    wild: [['Krabbold', 14, 32, 11], ['Krabbold', -16, 30, 11], ['Papagallo', 26, 16, 12], ['Perlotter', 8, -12, 12], ['Seepony', 34, 2, 13], ['Seepony', -36, -4, 13], ['Papagallo', -20, 14, 12], ['Perlotter', 32, -18, 14], ['Krabbold', -30, -24, 14], ['Papagallo', 14, -30, 15], ['Seepony', -12, -28, 15], ['Perlotter', -30, 14, 13]]
  },
  frost: {
    n: 'Frostgipfel', nr: 4, musik: 'frost', rand: 'berge', R: 56, grenze: 54, amp: 1.4, start: [0, 46], schrein: [28, 12], boss: [0, -44], bossArt: 'Frostmaehne', fluessig: [['eis', -24, 14, 12], ['eis', 27, -20, 9]], saat: 51,
    himmel: ['#5a86d8', '#b8d8f6', '#fbeef4'], nebel: ['#dbe9f8', 40, 160], wolken: '#f4f8ff', berge: ['#c4d6f0', '#a0bce4', '#86a6d6'], licht: ['#eaf2ff', '#a8b0d8', 1.85, '#fff0e4', 2.0], bossH: ['#1c2a5e', '#4c80b8', '#c8f0f0', '#c8e8ff'],
    boden: ['#e6eefa', '#ffffff', '#cfdcf0', '#f4f8ff'], weg: ['#b0bed8', '#d4deee', '#eef4fc'], fels: '#94a4c4', gras: ['#8fb4c8', '#e0f2f8'], grasN: 5000,
    wege: [[[0, 52], [4, 36], [-6, 24], [4, 8], [-4, -12], [3, -28], [0, -53]], [[4, 8], [16, 10], [28, 12]], [[-4, -12], [-20, -16], [-36, -12]]],
    baum: { schneetanne: ['#4c8f8c', '#3f7f88', '#5a9c94'], kristall: ['#a8e4ff', '#c4d4ff'] }, baumN: 70, busch: ['#d8e8f4', '#b8d4e4'], buschN: 26, teilchen: ['#ffffff', .3, -.9], blumen: 0, feste: [],
    npc: ['Skadi', -5, 37], truhen: [[-38, 28, { taler: 220 }], [42, 2, { nektar: 3 }], [-44, -22, { band: 'glut' }], [18, -36, { feder: 2, torte: 1 }], [34, 32, { tau: 4 }]], splitter: [[-44, 4], [42, 22], [40, -28]],
    wild: [['Pingulin', 14, 32, 16], ['Schneehops', -16, 34, 16], ['Frostwelpe', 24, 24, 17], ['Pingulin', -34, 24, 17], ['Mammulin', 14, -4, 18], ['Frostwelpe', -18, -6, 18], ['Schneehops', 38, 4, 18], ['Mammulin', -34, -18, 19], ['Pingulin', 22, -30, 19], ['Frostwelpe', -16, -32, 20], ['Schneehops', 12, 18, 17], ['Mammulin', 38, -10, 20]]
  },
  sterne: {
    n: 'Sternenruinen', nr: 5, musik: 'sterne', rand: 'leere', R: 55, grenze: 52, amp: .6, start: [0, 44], schrein: [-26, 4], boss: [0, -42], bossArt: 'Umbraxis', fluessig: [['stern', 24, 10, 10]], saat: 77, nacht: 1,
    himmel: ['#17164a', '#4a3a94', '#d886b8'], nebel: ['#5c4a9c', 45, 180], wolken: '#9a84d8', berge: null, licht: ['#cfc8ff', '#6a4a9c', 1.75, '#e8dcff', 1.9], bossH: ['#05040f', '#2c1040', '#a02860', '#ff9ab8'],
    boden: ['#6c62ac', '#8478c4', '#584e98', '#9c90dc'], weg: ['#4c4488', '#b8aee8', '#dcd4ff'], fels: '#7a70b0', gras: ['#5a4fa8', '#a8f0e8'], grasN: 15000,
    wege: [[[0, 50], [-4, 34], [5, 20], [-4, 4], [4, -14], [-2, -28], [0, -49]], [[-4, 4], [-15, 3], [-26, 4]], [[4, -14], [20, -18], [36, -10]]],
    baum: { breit: ['#b48cf0', '#8c9cf4', '#f09cd4'], saeule: ['#c8c0ec', '#b0a8e0'], kristall: ['#ffd98a', '#9cf0ff', '#ff9cd4'] }, baumN: 64, busch: ['#8c7ce0', '#6c9cdc'], buschN: 30, teilchen: ['#ffe9a0', .15, .35], blumen: 420, feste: [],
    npc: ['Echo', 6, 35], truhen: [[-38, 22, { taler: 350 }], [40, 14, { nektar: 3, feder: 2 }], [-40, -18, { band: 'mond' }], [20, -34, { torte: 2 }], [30, 30, { tau: 5 }]], splitter: [[42, -2], [-42, 8], [-18, -36]],
    wild: [['Sternling', 14, 30, 21], ['Nebelgeist', -16, 28, 21], ['Kristallkitz', 26, 26, 22], ['Mondmotte', -32, 16, 22], ['Runengolem', 12, 2, 23], ['Nebelgeist', 36, 4, 23], ['Sternling', -16, -10, 23], ['Mondmotte', 28, -24, 24], ['Runengolem', -34, -10, 24], ['Kristallkitz', -12, -30, 25], ['Nebelgeist', 14, -30, 25], ['Sternling', -34, -26, 25]]
  }
};
PB.REIHE = ['wiese', 'glut', 'koralle', 'frost', 'sterne'];

/* ---------- Leute ---------- */
PB.LEUTE = {
  'Nana Wolke': B('#f2c9a8', '#e8e4f0', 'dutt', '#8f7ad6', '#ffd76a', '#5a4a8a', '#6a5acd'), Pip: B('#d9a27c', '#7a4a2a', 'kurz', '#f0a848', '#3f8fe0', '#5a4636', '#4a8a5a'), Ronja: B('#ffd9bd', '#d8553f', 'zopf', '#38405e', '#ffcb45', '#2b2f48', '#c4562f'),
  Finn: B('#ffd9bd', '#e8b84a', 'wild', '#6fbf5a', '#e2506a', '#7a5a3c', '#4a8ad0'), Tara: B('#a8704c', '#2f2430', 'zopf', '#e8703a', '#ffd76a', '#6a3a34', '#d98a2f'), 'Kapitän Lio': B('#c98f68', '#3f6fa8', 'kurz', '#f4f0e6', '#2f6fc8', '#2f3f6a', '#2f8fae'), Skadi: B('#ffe4d6', '#dff0ff', 'lang', '#4f7fc4', '#ffffff', '#3a4a78', '#5ab4e8'), Echo: B('#d8c8f4', '#a48cf0', 'lang', '#2f2a5e', '#ffd76a', '#1f1c40', '#ffcf6a')
};
PB.TEXTE = {
  prolog: ['Da bist du ja! Ich bin Nana Wolke. Über den Wolken hält ein altes Versprechen fünf Inseln zusammen: der Sternenbund.', 'Aber etwas frisst die Erinnerungen der Wächter. Sie wissen nicht mehr, wer Freund ist, und versperren die Wege.', 'Nur wer wirklich verbunden ist, kann sie wecken. Du und deine Tiere zum Beispiel.', 'Geh durch das grüne Tor zur Galgenwiese. Sammle dort drei Sternsplitter, dann öffnet sich das Siegel des Wächters.'],
  hafen: { 0: ['Die Galgenwiese liegt hinter dem grünen Tor. Drei Sternsplitter öffnen das Siegel des Dämmerhirschs.'], 1: ['Der Hirsch erinnert sich wieder! Das orange Tor führt zu den Glutklippen. Zieh dich warm an. Oder besser: gar nicht warm.'], 2: ['Zwei Sterne leuchten. In der Korallenbucht wartet Kapitän Lio auf jemanden wie dich.'], 3: ['Drei Sterne! Die Frostgipfel sind hart. Nimm Freunde mit, die Eis aushalten: Erde schlägt Eis.'], 4: ['Nur noch ein Stern. Hinter den Ruinen schläft Umbraxis, der Drache des Vergessens. Licht ist seine Schwäche.'], 5: ['Alle fünf Sterne leuchten, und der Bund hält. Danke. Im Turnierhof warten jetzt die stärksten Gegner auf dich.'] },
  insel: {
    wiese: { hallo: ['Hi, ich bin Finn! Der Dämmerhirsch lässt niemanden mehr durch.', 'Drei Sternsplitter liegen auf der Wiese verstreut. Auf deiner Karte sind sie als goldene Punkte eingezeichnet.', 'Und noch was: Ich hätte so gern mal einen Quallino gesehen. Freundest du dich mit einem an?'], wunsch: 'Quallino', lohn: { taler: 80, honig: 2 }, dank: ['Ein echter Quallino! Der glibbert ja sogar freundlich. Hier, das ist für dich.'], nach: ['Der Hirsch hat mich heute gegrüßt. Mit Namen!'] },
    glut: { hallo: ['Tara, Kletterin. Vorsicht, die Lava ist frisch.', 'Der Glutpanzer hält uns alle für Kieselsteine. Drei Splitter brechen sein Siegel.', 'Zeig mir einen Kieselkröt als Freund, dann bekommst du etwas Gutes.'], wunsch: 'Kieselkroet', lohn: { taler: 160, band: 'stein' }, dank: ['Ha! Der hat sich sogar bewegt. Nimm das Steinband.'], nach: ['Der Glutpanzer wärmt jetzt unsere heißen Quellen. Herrlich.'] },
    koralle: { hallo: ['Ahoi! Kapitän Lio. Mein Schiff steckt fest, weil der Korallkrake die Bucht umklammert.', 'Natur schlägt Wasser, merk dir das. Und sammle die drei Splitter am Strand.', 'Mein Papagei ist weggeflogen. Findest du einen Papagallo als Freund?'], wunsch: 'Papagallo', lohn: { taler: 240, torte: 1 }, dank: ['Er hat mich beleidigt! Ja, das ist genau die richtige Sorte.'], nach: ['Der Krake hat mein Schiff freigeschoben. Acht Arme sind schon praktisch.'] },
    frost: { hallo: ['Ich bin Skadi. Hier oben friert sogar das Echo ein.', 'Die Frostmähne war einmal der sanfteste aller Wächter. Weck sie auf, bitte.', 'Wenn du mir einen Mammulin zeigst, glaube ich, dass du es schaffst.'], wunsch: 'Mammulin', lohn: { taler: 340, feder: 2 }, dank: ['So flauschig. Und so schwer. Du schaffst das.'], nach: ['Die Frostmähne hat gestern meine Hände gewärmt.'] },
    sterne: { hallo: ['Du kannst mich sehen? Ich bin Echo. Ich glaube, ich habe hier einmal gewohnt.', 'Umbraxis frisst Erinnerungen, weil er selbst keine hat. Bekämpfe ihn, aber hasse ihn nicht.', 'Ein Kristallkitz könnte mir helfen, mich zu erinnern. Bringst du eins mit?'], wunsch: 'Kristallkitz', lohn: { taler: 500, band: 'stern' }, dank: ['Dieses Klingen … Jetzt weiß ich es wieder. Ich war die Erste, die den Bund geschlossen hat.'], nach: ['Jemand hat an mich gedacht. Das genügt.'] }
  },
  sieg: {
    Daemmerhirsch: 'Der Dämmerhirsch blinzelt, als würde er aus einem langen Traum aufwachen. Der erste Stern leuchtet wieder.', Glutpanzer: 'Der Glutpanzer brummt zufrieden und kühlt ab. Der zweite Stern leuchtet.', Korallkrake: 'Der Korallkrake lässt die Bucht los und winkt mit allen acht Armen. Der dritte Stern leuchtet.', Frostmaehne: 'Die Frostmähne legt den Kopf auf deine Schulter. Der vierte Stern leuchtet.',
    Umbraxis: 'Umbraxis sinkt zu Boden. Zum ersten Mal erinnert er sich an etwas: an dich. Alle fünf Sterne leuchten, und der Sternenbund hält wieder.'
  }
};
/* Turnierhof: je drei Kämpfe hintereinander, ab = nötige Sterne */
PB.CUPS = [
  { n: 'Blütenpokal', ab: 1, taler: 150, lohn: { band: 'blau' }, k: [[['Moosling', 6], ['Brummsel', 6]], [['Pilzwicht', 7], ['Eulalei', 7]], [['Quallino', 8], ['Moosling', 8], ['Eulalei', 8]]] },
  { n: 'Glutpokal', ab: 2, taler: 350, lohn: { feder: 3 }, k: [[['Glutfuchs', 12], ['Kaktusel', 12]], [['Lavaschneck', 13], ['Kieselkroet', 13]], [['Glutfuchs', 14], ['Jungdrache', 14], ['Kieselkroet', 14]]] },
  { n: 'Wellenpokal', ab: 3, taler: 650, lohn: { band: 'wind' }, k: [[['Krabbold', 17], ['Seepony', 17]], [['Perlotter', 18], ['Papagallo', 18]], [['Wellenschlange', 18], ['Krabbold', 17], ['Phoenixkueken', 18]]] },
  { n: 'Frostpokal', ab: 4, taler: 1000, lohn: { band: 'glut' }, k: [[['Frostwelpe', 22], ['Schneehops', 22]], [['Mammulin', 23], ['Pingulin', 23], ['Pingulin', 23]], [['Greifling', 24], ['Mammulin', 24], ['Frostwelpe', 24]]] },
  { n: 'Sternenpokal', ab: 5, taler: 2500, lohn: { band: 'stern' }, k: [[['Runengolem', 29], ['Kristallkitz', 29], ['Mondmotte', 29]], [['Bluetenhirsch', 29], ['Greifling', 29], ['Phoenixkueken', 28]], [['Zwillingsfuchs', 32], ['Wellenschlange', 31], ['Runengolem', 31]]] }
];
PB.KATZE1 = { tier: 'Katze', fell: 'lang', muster: 'point', maske: 1, statur: .86, krause: 1.15, grund: '#d9ccb8', abz: '#30221f', bauch: '#f7f1e6', nase: '#0f0909', auge: '#9ccbee' };
PB.KATZE2 = { tier: 'Katze', fell: 'lang', muster: 'point', maske: .84, statur: 1.2, krause: .72, grund: '#e6ddd0', abz: '#463630', bauch: '#fbf8f2', nase: '#1c1210', auge: '#aed6f2' };
/* Jede Frisur passt zu jedem Körper */
PB.FRISUREN = { wild: 'Wild', kurz: 'Kurz', bob: 'Bob', lang: 'Lang', zopf: 'Zöpfe', dutt: 'Dutt', pferd: 'Pferdeschwanz', scheitel: 'Seitenscheitel' };
PB.AVATAR = { haut: '#ffd9bd', haar: '#2f2430', frisur: 'wild', jacke: '#2a2830', akzent: '#8a1a26', hose: '#1e1c22', auge: '#d9713f', koerper: 'm', kopf: 'ohne', mal: 'ohne' };
})();
