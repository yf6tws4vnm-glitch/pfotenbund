/* Pfotenbund – Spuren und Reaktionen: Ein Elementangriff hinterlässt eine Spur, ein zweites Element löst daraus etwas aus.
   Nur Daten, keine Darstellung. Die Rechenregeln stehen in regeln.js, das Schauspiel in reakschau.js */
(() => {
'use strict';
const PB = globalThis.PB, { DINGE, BAENDER } = PB;
/* So heißt es, wenn ein Element an jemandem haftet */
PB.SPUR = { Feuer: 'angesengt', Natur: 'überwuchert', Wasser: 'nass', Eis: 'eiskalt', Wind: 'zerzaust', Erde: 'voll Erde', Licht: 'geblendet', Schatten: 'verfinstert' };

/* Schlüssel: beide Elemente in der Reihenfolge von PB.ELEMENTE. Welches zuerst kam, ist egal.
   w: Zusatzschaden als Anteil des auslösenden Treffers · a: Wirkung · flaeche: wirkt auch, wenn der Treffer schon tödlich war */
const R = (n, a, w, tut, info, akte, flaeche) => ({ n, a, w, tut, info, akte, ...(flaeche ? { flaeche: 1 } : {}) });
PB.REAKTION = {
  'Licht+Schatten': R('Zwielicht', 'wucht', .6, 'Halb hell, halb dunkel. Genau dazwischen reißt es.', 'Starker Zusatzschaden', 'Todeszeitpunkt: Dämmerung. Todesursache: beide Seiten.'),
  'Feuer+Wasser': R('Verbrüht', 'schwach', .35, 'Kochender Dampf. Das Fell löst sich vom Rest.', 'Zusatzschaden, dazu Angriff −', 'Durchgegart. Kern noch rosa.'),
  'Feuer+Natur': R('Scheiterhaufen', 'brand', .15, 'Trockenes Holz, frischer Braten.', 'Setzt in Brand: drei Runden lang Schaden', 'Selbstentzündung. Sagt der Mann mit der Fackel.'),
  'Feuer+Eis': R('Hitzesprung', 'offen', .2, 'Erst kalt, dann heiß. Etwas springt. Es war kein Glas.', 'Abwehr −: drei Runden lang ein Viertel mehr Schaden', 'Sprung in der Schüssel. Und im Rest.'),
  'Feuer+Wind': R('Feuersturm', 'alle', .4, 'Der Wind trägt das Feuer weiter. Er fragt nicht, zu wem.', 'Schaden für die ganze Gegenseite', 'Sammelgrab empfohlen. Eine Schaufel genügt.', 1),
  'Wasser+Eis': R('Festgefroren', 'starr', .1, 'Es friert fest, wo es steht. Die Augen bewegen sich noch.', 'Der nächste Zug fällt aus', 'Haltbar bis auf Weiteres.'),
  'Wasser+Wind': R('Ausgewrungen', 'mp', .15, 'Alles Gute läuft heraus. Jemand hält einen Eimer darunter.', 'Nimmt Stärkungen weg, dein Team bekommt MP', 'Tropft nach. Eimer nicht wegstellen.', 1),
  'Wasser+Erde': R('Nasses Grab', 'ende', .2, 'Der Boden wird weich. Er hat Hunger.', 'Trifft umso härter, je weniger KP noch da sind', 'Todesfall und Beerdigung am selben Termin. Vorbildlich.'),
  'Natur+Licht': R('Blutblüte', 'heil', .2, 'Aus der Wunde wächst eine Blüte. Sie schmeckt gut.', 'Heilt dein schwächstes Tier', 'Schöner Strauß. Bitte nicht auf den Esstisch.', 1),
  'Natur+Schatten': R('Fäulnis', 'gift', .1, 'Es fault. Von innen, und mit Geduld.', 'Vergiftet die ganze Gegenseite', 'War schon vorher hinüber. Wusste es nur noch nicht.', 1),
  'Eis+Erde': R('Splitterbruch', 'alle', .35, 'Gefrorene Erde, in tausend Stücken. Alle bekommen etwas ab.', 'Schaden für die ganze Gegenseite', 'Puzzle, vierhundert Teile. Eins fehlt immer.', 1),
  'Eis+Licht': R('Brennglas', 'brand', .25, 'Das Eis bündelt das Licht. Es riecht nach verbranntem Haar.', 'Zusatzschaden, dazu drei Runden Brand', 'Kind mit Lupe. Nur größer.'),
  'Eis+Schatten': R('Kältetod', 'ende', .2, 'Es wird ganz warm, sagen sie. Kurz vorher.', 'Trifft umso härter, je weniger KP noch da sind', 'Lächelt. Das tun sie alle.'),
  'Wind+Erde': R('Sandschliff', 'schwach', .3, 'Sand in den Augen. Sehr viel Sand. Sehr schnell.', 'Zusatzschaden, dazu Angriff −', 'Glatt poliert. Man kann sich darin spiegeln.')
};
Object.assign(PB.STATUS, { brand: 'brennt', starr: 'festgefroren', offen: 'Abwehr −' });

/* ---------- Spurgläser: hinterlassen im Kampf eine Spur, damit das Team etwas zum Auslösen hat ---------- */
const G = (n, glas, info, ab) => ({ n, glas, info: `${info}. Hinterlässt im Kampf eine Spur: ${glas}`, preis: 15, wert: 5, nur: 1, ...(ab ? { ab } : {}) });
Object.assign(DINGE, {
  tinte: G('Nachttinte', 'Schatten', 'Damit unterschreibt man Totenscheine'), wischwasser: G('Wischwasser', 'Wasser', 'Vom Boden der Leichenhalle'), lampenoel: G('Lampenöl', 'Feuer', 'Brennt gut. Auch auf Kleidung'), graberde: G('Graberde', 'Erde', 'Einmal benutzt'),
  grablicht: G('Grablicht', 'Licht', 'Der Vorbesitzer sieht ohnehin nichts mehr', 1), grabmoos: G('Grabmoos', 'Natur', 'Wächst nur auf guten Leuten', 1), kaelte: G('Leichenkälte', 'Eis', 'Im Glas. Bitte nicht fragen, wie', 2), atem: G('Letzter Atem', 'Wind', 'Riecht nach Pfefferminz und Reue', 2)
});
PB.GLAESER = Object.keys(DINGE).filter(k => DINGE[k].glas);
BAENDER.trauer = { n: 'Trauerflor', f: '#3a3444', s: [8, 12, 14, 0, 0, 14], nur: 1, info: 'Angriff und Weisheit +14 %, MP +12 %, KP +8 %' };
if (PB.ANHAENGER) PB.ANHAENGER.messer = { n: 'Seziermesser', f: '#c8d4dc', info: 'Reaktionen, die der Träger auslöst, treffen 30 % härter' };
})();
