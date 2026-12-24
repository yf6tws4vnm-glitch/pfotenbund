/* Pawbound – Attacken: Jede Tierfamilie hat vier eigene, jede entwickelte Form dazu eine eigene Meisterattacke.
   Nur Daten, läuft auch ohne Browser. Muss nach allen Dateien geladen werden, die Arten anlegen. */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, FAEH } = PB;
/* Grundform: [Art, Stärke, MP, Ziel] */
const FORM = {
  p1: ['phys', 1.45, 3, 'einer'], p2: ['phys', 1.75, 5, 'einer'], p3: ['phys', 2.15, 8, 'einer'], pa: ['phys', 1, 8, 'alle'], m1: ['mag', 1.45, 3, 'einer'], m2: ['mag', 1.75, 5, 'einer'], m3: ['mag', 2.1, 8, 'einer'], ma: ['mag', 1.12, 8, 'alle'],
  hf: ['heil', 2.4, 5, 'freund'], ht: ['heil', 1.4, 7, 'team'], tm: ['status', 0, 5, 'team', 'mut'], tp: ['status', 0, 5, 'team', 'panzer'], ew: ['status', 0, 4, 'alle', 'schwach', .75], es: ['status', 0, 4, 'einer', 'schlaf', .7], ea: ['status', 0, 6, 'alle', 'schlaf', .42], eg: ['status', 0, 5, 'alle', 'gift', .75], eo: ['status', 0, 4, 'einer', 'offen', .9]
};
/* Beigaben: Zustand mit Chance oder eigene Regel. f macht den Schlag etwas schwächer oder stärker */
const DAZU = {
  g: [{ st: 'gift', chance: .45 }, .9, 'vergiftet oft'], b: [{ st: 'brand', chance: .35 }, .9, 'setzt manchmal in Brand'], f: [{ st: 'starr', chance: .2 }, .85, 'friert manchmal fest'], s: [{ st: 'schwach', chance: .45 }, .9, 'senkt oft den Angriff'], o: [{ st: 'offen', chance: .45 }, .88, 'bricht oft die Abwehr'], z: [{ st: 'schlaf', chance: .22 }, .85, 'schläfert manchmal ein'],
  k: [{ krit: .25 }, .92, 'landet oft Volltreffer'], v: [{ saug: .35 }, .85, 'heilt den Angreifer um ein Drittel des Schadens'], x: [{ mehr: 1 }, 1, 'trifft zwei- bis viermal'], e: [{ erst: 1 }, .8, 'kommt fast immer zuerst'], r: [{ rueck: .18 }, 1.25, 'verletzt auch den Angreifer'], d: [{ spalt: 1 }, .92, 'ignoriert die halbe Abwehr'], w: [{ rache: 1 }, .95, 'wird unter halben KP viel stärker']
};
const TUT = { heil: { freund: 'Heilt ein Teammitglied kräftig', team: 'Heilt das ganze Team' }, mut: 'Team greift drei Runden stärker an', panzer: 'Team hält drei Runden mehr aus', schwach: 'Schwächt den Angriff aller Gegner', gift: 'Vergiftet alle Gegner', offen: 'Bricht drei Runden lang die Abwehr' };
const baue = PB.baueAttacke = (n, form, el, bild, plus = {}) => {
  const [g, z = ''] = form.split('.'), [art, mal, mp, ziel, st, chance] = FORM[g], o = { n, mp, art, ziel, bild, ...(mal ? { mal } : {}), ...(st ? { st } : {}), ...(chance ? { chance } : {}), ...(art === 'heil' ? {} : { el }) }, T = [];
  for (const c of z) { const [r, f, t] = DAZU[c]; Object.assign(o, r); o.mal *= f; T.push(t); } if (o.mal) o.mal = Math.round(o.mal * 100) / 100;
  o.info = art === 'heil' ? TUT.heil[ziel] : art === 'status' ? st === 'schlaf' ? ziel === 'alle' ? 'Kann alle Gegner einschläfern' : 'Lässt einen Gegner einschlafen' : TUT[st] : `Trifft ${ziel === 'alle' ? 'alle Gegner' : 'einen Gegner'}${T.length ? ', ' + T.join(', ') : g[1] === '3' ? ' sehr hart' : ''}`; return Object.assign(o, plus);
};
/* Familie: vier Attacken „Name|Form|Bild“, gelernt auf Stufe 1, 5, 11 und 18. Bild = Schauspiel im Kampf */
const EIGEN = {
  Mondpfote: 'Mondsichel|p1.k|klaue;Neun Leben|p2.w|klaue;Tatzenhagel|p2.x|hagel;Vom Tisch gefegt|p3.o|wucht', Sternpfote: 'Sternenhusten|m1|kugel;Milchtritt|tm|aura;Haarballen der Götter|m2.s|kugel;Schoß der Nacht|ht|aura',
  Moosling: 'Wurzelfessel|m1.s|ranken;Moosbart|tp|aura;Laubgericht|m2|blaetter;Waldgrab|pa.o|ranken', Eulalei: 'Federmesser|m1.k|klinge;Lautloser Fall|p2.e|sturz;Nackendreher|p2.d|klaue;Mitternachtsböe|ma.s|wirbel',
  Pilzwicht: 'Faulhauch|m1.g|wolke;Sporenteppich|ea|wolke;Hexenring|m2.v|ring;Letzte Mahlzeit|m3.g|wolke', Quallino: 'Nesselkuss|m1.g|blitz;Salzwasserlunge|m2.s|kugel;Quellende Flut|ma|welle;Tiefenglimmen|es|ring',
  Brummsel: 'Honigstich|p1.g|stich;Wabenschild|tp|aura;Goldener Seim|hf|aura;Schwarmgericht|m2.x|hagel', Glutfuchs: 'Funkenfell|p1.b|biss;Lodernder Haken|p2|klaue;Fuchsfeuer|m2.b|kugel;Brandrodung|pa.b|saeule',
  Kieselkroet: 'Kopfnuss|p1|wucht;Panzerrolle|p2.r|wucht;Erdkruste|tp|aura;Steinbruch|p3.o|fels', Kaktusel: 'Nadelkissen|p1.x|hagel;Stachelumarmung|p2.v|ranken;Wüstendurst|eg|wolke;Dornenwalzer|pa.g|ranken',
  Lavaschneck: 'Schlackespur|m1.b|lava;Zähe Glut|ew|lava;Magmablase|m2|kugel;Kernschmelze|m3.b|saeule', Krabbold: 'Scherenschnitt|p1.k|klinge;Seitwärtsschlag|p2.e|wucht;Salzkruste|tp|aura;Knochenknacker|p3.d|klaue',
  Perlotter: 'Muschelwurf|p1|kugel;Perlenglanz|hf|aura;Strudelrolle|p2.s|wirbel;Stille Bucht|ht|aura', Seepony: 'Gischttritt|p1.e|welle;Brandungsritt|p2|welle;Schaumkrone|m2.s|kugel;Sturmflutgalopp|pa|welle',
  Papagallo: 'Schnabelhieb|p1.d|stich;Schimpfwort|ew|ring;Kunterbunter Tod|p2.k|sturz;Kreischorkan|ma.o|wirbel', Frostwelpe: 'Kalte Schnauze|p1.f|biss;Rudelruf|tm|ring;Eiszahn|p2.k|biss;Winterhetze|p2.x|hagel',
  Pingulin: 'Rutschpartie|p1.e|wucht;Eisscholle|m2.f|kristall;Frackzwang|ew|ring;Polarnacht|ma.f|sturm', Schneehops: 'Flockentritt|p1.x|hagel;Hakenschlag|p2.e|wucht;Weißes Rauschen|es|ring;Lawinensprung|p3.r|sturm',
  Mammulin: 'Rüsselschelle|p1.s|wucht;Knochenrammen|p2.r|wucht;Ahnenfell|tp|aura;Eiszeitstampfer|pa.o|fels', Sternling: 'Funkelfaden|m1|strahl;Wunschpunsch|hf|aura;Sternbild des Beils|m2.k|klinge;Letztes Leuchten|m3.w|nova',
  Nebelgeist: 'Kalter Atem|m1.s|wolke;Irrweg|es|ring;Seelenzoll|m2.v|strahl;Totenwache|ma.z|geister', Runengolem: 'Runenfaust|p1.o|wucht;Grabplatte|p2|fels;Uralter Eid|tp|aura;Tag des Siegels|p3|nova',
  Mondmotte: 'Flügelstaub|m1.g|wolke;Lichthunger|m2.v|strahl;Kokon aus Nacht|es|ring;Mottenschwarm|ma.g|hagel', Kristallkitz: 'Splitterhuf|p1.k|kristall;Prismablick|m2.o|strahl;Klingendes Geweih|ht|aura;Tausend Spiegel|ma|kristall',
  Jungdrache: 'Milchzahn|p1.k|biss;Drachentrotz|tm|aura;Schuppenschlag|p2.o|wucht;Erster Zorn|m3.w|saeule', Phoenixkueken: 'Glutfeder|m1.b|klinge;Aschebad|ht|aura;Brennender Schrei|m2.o|strahl;Sterben üben|m3.r|nova',
  Wellenschlange: 'Schlinge|p1.s|welle;Kaltblut|m2.v|strahl;Gezeitenbiss|p2.k|biss;Neunte Welle|m3|welle', Greifling: 'Krallengriff|p1.o|klaue;Aufwind|tm|wirbel;Wappenstoß|p2.d|sturz;Himmelsurteil|p3.k|sturz',
  Bluetenhirsch: 'Blütenstaub|m1.z|blaetter;Tautrunk|hf|aura;Frühlingserwachen|ht|blaetter;Pfahlwurzel|m3.d|ranken', Zwillingsfuchs: 'Doppelbiss|p1.x|biss;Spiegelfeuer|m2.b|kugel;Blutsbrüder|tm|aura;Zweimal sterben|p3.w|klinge',
  Grubling: 'Spatenstich|p1.d|stich;Schuttwurf|p2.s|fels;Tiefer graben|tm|aura;Einsturz|pa.o|fels', Russfink: 'Rußwolke|m1.s|wolke;Warnpfiff|tm|ring;Schlagwetter|m2.b|nova;Letzter Triller|ma.z|wirbel',
  Zahnratte: 'Durchnagen|p1.d|biss;Ölfleck|ew|wolke;Getriebeschaden|p2.x|hagel;Fließbandarbeit|p2.k|klinge', Kesselwanst: 'Heißer Dampf|m1.b|wolke;Nachlegen|tm|saeule;Bauchklatscher|p2.r|wucht;Kesselplatzer|pa.b|nova',
  Stopfpuppe: 'Nadelprobe|p1.k|stich;Leere Knopfaugen|es|ring;Lieblingsstück|m2.v|geister;Aufgetrennt|m3.o|klinge', Schlotkraehe: 'Aderlass|p1.v|stich;Pestmaske|eg|wolke;Smogsturz|p2.g|sturz;Schwarzer Regen|ma.g|hagel',
  Uhrwerkspinne: 'Federspannung|p1.e|stich;Zeigerstich|p2.d|klinge;Stillstand|es|ring;Stundenschlag|m3.k|nova', Frostleiche: 'Klammer Griff|p1.f|klaue;Anstehen|tp|aura;Gefrierbrand|p2.s|kristall;Vordrängeln|p3|wucht',
  Rippenwolf: 'Hohler Magen|p1.v|biss;Knochenheulen|ew|ring;Markbrecher|p2.o|biss;Hungerwinter|pa.v|sturm', Schneeblind: 'Tasten|m1.s|geister;Wärmeklau|m2.v|strahl;Augen zu|ea|ring;Weiße Leere|m3.z|sturm',
  Heizerling: 'Schaufelschlag|p1.o|wucht;Kohlenwurf|p2.b|kugel;Überstundenwut|tm|saeule;Selbst verheizt|p3.r|saeule', Eisengel: 'Steinerner Kuss|m1.f|kristall;Kalter Trost|ht|aura;Grablicht|m2.z|saeule;Kinderchor|ma.s|geister',
  Traenenmotte: 'Tränentrunk|m1.v|kugel;Schuppenstaub|ew|wolke;Totenkopfschlag|m2.o|wirbel;Schluchzen|ma.s|ring', Grubenkeiler: 'Hauerstoß|p1.o|wucht;Schlagwetter|p2.b|wucht;Grubenlicht|tm|aura;Stolleneinbruch|pa.r|fels',
  Laternenmaul: 'Köder|m1.s|strahl;Schlund|p2.v|biss;Winke, winke|es|ring;Tiefer schlucken|p3.d|biss', Kehrtkauz: 'Halswende|p1.e|klaue;Verdrehter Blick|ew|ring;Rückgratknoten|p2.o|sturz;Alles kehrt|ma.x|wirbel',
  Wurzelwitwe: 'Haarschlinge|m1.s|ranken;Vorratskammer|hf|aura;Giftwurzel|m2.g|ranken;Kokon|m3.z|ranken', Schmierkroete: 'Ölzunge|p1.o|wucht;Ölfilm|tp|aura;Altlast|eg|wolke;Fass läuft über|ma.g|welle',
  Kaltmann: 'Kalte Hand|p1.f|klaue;Schneekleid|tp|aura;Eimer auf|p2.s|wucht;Tauwetter|pa.v|sturm', Nachtalb: 'Brustsitzer|p1.s|sturz;Gute Nacht|es|ring;Alpdruck|m2.v|geister;Schäfchen zählen|ma.z|geister',
  Siechhase: 'Tollwutbiss|p1.g|biss;Zuckende Pfote|p2.e|klaue;Seuchenlauf|eg|wolke;Löffel abgeben|p3.w|klinge', Ascheechse: 'Ascheschwanz|p1.s|wucht;Häutung|hf|aura;Funkenzunge|m2.b|strahl;Glutgrube|pa.b|lava',
  Knochenkrabbe: 'Rippenzange|p1.d|klaue;Schädelhelm|tp|aura;Knochensalat|p2.x|hagel;Massengrab|pa.s|geister', Grabfuchs: 'Leichenduft|m1.g|wolke;Umgraben|p2.o|klaue;Totstellen|hf|aura;Grabräuber|p2.v|klinge',
  Irrlicht: 'Kaltes Feuer|m1.b|kugel;Falscher Weg|es|ring;Moorleuchten|m2.s|strahl;Tanz im Sumpf|ma.b|geister',
  Ursalind: 'Honigpranke|p2.v|klaue;Winterschlaf|ht|aura;Wurzelbeben|pa.o|ranken', Brandur: 'Hornglut|p2.b|wucht;Ambossschlag|p3.o|wucht;Schmiedefeuer|tm|saeule', Skarabor: 'Goldrausch|p2.k|klaue;Fluch des Schatzes|ew|geister;Edelsteinhagel|pa.x|hagel', Nimbaluna: 'Wolkenbruch|m2|welle;Wiegenflut|ht|welle;Tiefer Ton|ma.s|ring',
  Kristavon: 'Eisfeder|m2.f|kristall;Tausend Augen|ma.z|ring;Letzter Blick|m3.f|strahl', Korvanox: 'Uhrzeiger|p2.d|klinge;Dreizehnter Schlag|m3.k|nova;Schwarze Federn|ma.s|hagel', Zephyrax: 'Jetstrom|m2.e|wirbel;Drachenflug|tm|wirbel;Auge des Sturms|ma.o|sturm', Astralynx: 'Sternenkralle|p2.k|klaue;Milchstraße|ht|aura;Vom Himmel geschubst|m3.o|nova'
};
/* Meisterattacken: nur für entwickelte Formen. Stärke bleibt 2,35 */
const MEISTER = {
  Moosgrimm: 'Bart des Waldes|ranken', Sturmeule: 'Enthauptender Wind|klinge', Pilzbaron: 'Erlass zur Verwesung|wolke', Mondqualle: 'Springflut der Toten|welle', Brummkoenigin: 'Königlicher Befehl|hagel', Lohenfuchs: 'Drei Schweife Hölle|saeule', Bergkroet: 'Ganzer Berg|fels', Kaktorero: 'Letzter Tanz|ranken', Vulkanschneck: 'Ausbruch mit Ansage|lava', Korallkrabb: 'Riffgericht|klaue', Flutotter: 'Perle im Sarg|kugel', Wogenross: 'Schiffbruch|welle', Sturmgallo: 'Sieben Flüche|sturz',
  Frostwolf: 'Heulen der Verlorenen|biss', Kaiserpingulin: 'Staatsbegräbnis|kristall', Blizzhops: 'Schatten vor dem Sprung|sturm', Mammulord: 'Erbe der Herde|fels', Novastern: 'Stern verglüht|nova', Nebelfuerst: 'Laterne aus|geister', Runenkoloss: 'Verbotene Rune|nova', Mondkaiserin: 'Schwarzer Hofstaat|hagel', Kristallhirsch: 'Krone aus Licht|strahl', Schachtwuehler: 'Schacht ohne Boden|fels', Grubenvogt: 'Letzte Schicht|wirbel'
};
/* Zweites Element: Jede Familie beherrscht eine Attacke außerhalb ihres eigenen. „Name Platz Element“, Platz zählt ab 0 */
const NEBEN = Object.fromEntries('Mondpfote 1 Schatten;Sternpfote 2 Natur;Moosling 2 Schatten;Eulalei 1 Schatten;Pilzwicht 2 Natur;Quallino 1 Erde;Brummsel 3 Natur;Glutfuchs 2 Natur;Kieselkroet 1 Wind;Kaktusel 1 Erde;Lavaschneck 2 Erde;Krabbold 1 Erde;Perlotter 2 Wind;Seepony 1 Wind;Papagallo 2 Licht;Frostwelpe 3 Schatten;Pingulin 3 Schatten;Schneehops 1 Erde;Mammulin 3 Eis;Sternling 2 Schatten;Nebelgeist 2 Licht;Runengolem 1 Schatten;Mondmotte 1 Licht;Kristallkitz 3 Eis;Jungdrache 2 Erde;Phoenixkueken 2 Wind;Wellenschlange 1 Eis;Greifling 2 Erde;Bluetenhirsch 3 Erde;Zwillingsfuchs 1 Feuer;Grubling 1 Wind;Russfink 2 Feuer;Zahnratte 2 Feuer;Kesselwanst 2 Wasser;Stopfpuppe 2 Licht;Schlotkraehe 2 Feuer;Uhrwerkspinne 1 Schatten;Frostleiche 2 Feuer;Rippenwolf 2 Schatten;Schneeblind 1 Eis;Heizerling 1 Erde;Eisengel 2 Schatten;Traenenmotte 2 Schatten;Grubenkeiler 1 Feuer;Laternenmaul 1 Wasser;Kehrtkauz 2 Erde;Wurzelwitwe 2 Schatten;Schmierkroete 3 Feuer;Kaltmann 2 Wasser;Nachtalb 2 Eis;Siechhase 1 Natur;Ascheechse 2 Wind;Knochenkrabbe 2 Wasser;Grabfuchs 1 Erde;Irrlicht 2 Wasser;Ursalind 2 Erde;Brandur 1 Erde;Skarabor 2 Licht;Nimbaluna 2 Wind;Kristavon 1 Licht;Korvanox 1 Licht;Zephyrax 2 Wasser;Astralynx 2 Schatten'.split(';').map(t => { const [w, i, el] = t.split(' '); return [w, [+i, el]]; }));
PB.NEBEN = NEBEN;
const STUFEN = [1, 5, 11, 18], frei = (f, l) => { while (f[l]) l++; return l; };
PB.EIGENATTACKEN = {};
for (const w in EIGEN) {
  if (!ARTEN[w]) continue; const A = ARTEN[w], el = w === 'Jungdrache' ? 'eigen' : A.el, L = EIGEN[w].split(';').map((t, i) => { const [n, form, bild] = t.split('|'), id = w.toLowerCase() + (i + 1); FAEH[id] = baue(n, form, NEBEN[w]?.[0] === i ? NEBEN[w][1] : el, bild, { von: w }); return id; }); PB.EIGENATTACKEN[w] = L;
  for (const a in ARTEN) {
    const Z = ARTEN[a]; if (a !== w && Z.von !== w) continue; const alt = Object.entries(Z.f), f = {};
    /* Legenden behalten ihre einmalige Attacke und die späte Meisterattacke */
    if (Z.legende) { f[1] = L[0]; f[2] = L[1]; f[3] = L[2]; for (const [l, q] of alt) if (+l >= 4) f[l] = q; Z.f = f; continue; }
    /* Die Meisterattacke behält ihre Stufe, die eigene weicht notfalls eine nach vorn */
    for (const [l, q] of alt) if (FAEH[q].mal === 2.35) f[l] = q; L.forEach((q, i) => { const s = STUFEN[i]; f[f[s] ? s - 1 : s] = q; });
    for (const [l, q] of alt) { const F = FAEH[q]; if (F.mal === 2.35) { const [n, bild] = MEISTER[a].split('|'), id = a.toLowerCase() + 'M'; FAEH[id] = { ...F, n, bild, von: a, info: 'Meisterattacke: trifft einen Gegner sehr hart' }; f[l] = id; } else if (A.tier || F.art === 'heil' || F.art === 'wieder' || q === 'zwillingslicht' || q === 'drachenhauch') f[frei(f, +l)] = q; else if (+l > 11) f[frei(f, +l + 8)] = q; }
    Z.f = f;
  }
}
/* Ältere Attacken bekommen ebenfalls ein Schauspiel */
const BILD = { mondkralle: 'klaue', glutbiss: 'biss', schattentatze: 'klaue', steinschlag: 'fels', frostbiss: 'biss', rankenhieb: 'ranken', flutklaue: 'klaue', sturzflug: 'sturz', wasserstrahl: 'strahl', windschnitt: 'klinge', flammenball: 'kugel', lichtpfeil: 'strahl', eislanze: 'kristall', nachtstrahl: 'strahl', dornensaat: 'ranken', sternenschauer: 'hagel', blattwirbel: 'blaetter', glutregen: 'hagel', flutwelle: 'welle', sturmtanz: 'wirbel', schneesturm: 'sturm', beben: 'fels', finsternis: 'geister', drachenhauch: 'saeule', zwillingslicht: 'nova' };
for (const k in BILD) FAEH[k].bild = BILD[k];
for (const k in FAEH) FAEH[k].bild ||= { heil: 'aura', wieder: 'aura', phys: 'wucht', mag: 'nova' }[FAEH[k].art] || (FAEH[k].ziel === 'team' ? 'aura' : 'ring');
})();
