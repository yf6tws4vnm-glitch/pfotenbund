/* Pawbound – Möbel: Katalog, Regeln und Spielstand der eigenen Wohnung. Bauen und Einrichten stehen in js/wohnung.js */
(() => {
'use strict';
const PB = globalThis.PB, WO = PB.wohnung = {};

/* ---------- Das Haus ---------- */
WO.PREIS = 300;
/* Drei Größen. b × t in Metern, tuer: Lage der Tür an der Südwand */
WO.GROESSE = [{ n: 'Ein Zimmer', b: 6.5, t: 5.5, tuer: 0 }, { n: 'Mit Anbau', b: 8.25, t: 6.5, tuer: 0, preis: 900, info: 'Gerolt reißt eine Wand ein. Dahinter war schon ein Zimmer. Er fragt nicht, du auch nicht.' }, { n: 'Großes Haus', b: 10, t: 7.5, tuer: 0, preis: 2600, info: 'Noch ein Raum. Er war zugemauert, von innen.' }];
WO.WAENDE = [['Schimmelgelb', '#b3a077', 0], ['Lehm', '#a9805f', 40], ['Moos', '#77835f', 40], ['Nachtblau', '#59688a', 60], ['Weinrot', '#8c4a4c', 60], ['Asche', '#7c777a', 40], ['Altrosa', '#b08a90', 60], ['Pechschwarz', '#3f3a44', 90]];
WO.BOEDEN = [['Alte Dielen', '#5a4636', 0], ['Nussbaum', '#4a3022', 80], ['Helle Birke', '#9a7a56', 80], ['Rotes Holz', '#6e3428', 110], ['Mooreiche', '#2e2826', 110], ['Treibholz', '#6c6a68', 80]];
WO.STOFFE = [['Rostrot', '#8a4230', 0], ['Tannengrün', '#3c5c48', 30], ['Königsblau', '#3a5288', 30], ['Violett', '#6a4a86', 30], ['Senf', '#a5803a', 30], ['Trauerschwarz', '#2c282e', 30]];

/* ---------- Möbel ----------
   art: boden (steht), flach (liegt, man läuft darüber), klein (steht auf Möbeln oder am Boden), wand (hängt)
   w × t: Stellfläche in Metern, h: Höhe der Ablage, b: gemütlich, g: gruselig, tun: was man damit machen kann */
WO.GRUPPEN = { schlafen: 'Schlafen', sitzen: 'Sitzen und Tische', stauraum: 'Stauraum', licht: 'Feuer und Licht', boden: 'Teppiche', deko: 'Schönes und Schlimmes', wand: 'Für die Wand', tier: 'Für deine Tiere', trophae: 'Trophäen' };
const Q = (gr, n, p, art, w, t, b, g, info, o = {}) => ({ gr, n, p, art, w, t, b, g, info, ...o });
WO.MOEBEL = {
  strohsack: Q('schlafen', 'Strohsack', 0, 'boden', 1, 2, 1, 1, 'War schon da. Hat einen Abdruck, der nicht deiner ist.', { tun: 'schlaf' }),
  bett: Q('schlafen', 'Bett', 120, 'boden', 1.2, 2.25, 4, 0, 'Vier Beine, eine Decke, kaum Flecken.', { tun: 'schlaf' }),
  himmelbett: Q('schlafen', 'Himmelbett', 950, 'boden', 1.6, 2.3, 9, 0, 'Mit Vorhängen. Man sieht nicht, wer davor steht.', { tun: 'schlaf' }),
  sarg: Q('schlafen', 'Sarg, gebraucht', 340, 'boden', .9, 2.1, 2, 6, 'Einmal probegelegen. Lange.', { tun: 'schlaf', h: .62 }),
  stuhl: Q('sitzen', 'Stuhl', 25, 'boden', .45, .45, 1, 0, 'Knarrt, wenn du dich setzt. Knarrt auch sonst.'),
  sessel: Q('sitzen', 'Ohrensessel', 180, 'boden', .9, .85, 4, 0, 'Die Ohren sind gepolstert. Er hört trotzdem alles.'),
  bank: Q('sitzen', 'Bank', 55, 'boden', 1.4, .45, 2, 0, 'Platz für drei. Oder für einen, der liegt.'),
  tisch: Q('sitzen', 'Esstisch', 70, 'boden', 1.4, .85, 2, 0, 'Mit Kerben. Jemand hat hier Tage gezählt.', { h: .8 }),
  beistell: Q('sitzen', 'Beistelltisch', 35, 'boden', .55, .55, 1, 0, 'Für alles, was griffbereit liegen muss.', { h: .58 }),
  schreib: Q('sitzen', 'Schreibtisch', 160, 'boden', 1.3, .7, 3, 0, 'In der Schublade liegen sieben angefangene Abschiedsbriefe. Alle an dieselbe Tante.', { h: .82 }),
  truhe: Q('stauraum', 'Truhe', 80, 'boden', .95, .6, 1, 0, 'Öffnet dein Inventar. Klopft manchmal.', { tun: 'inventar', h: .6 }),
  regal: Q('stauraum', 'Bücherregal', 140, 'boden', 1.4, .42, 3, 0, 'Voller Ratgeber. „Allein leben“, „Allein sterben“, „Kochen für einen“.'),
  glasregal: Q('stauraum', 'Einmachregal', 110, 'boden', 1.2, .42, 1, 2, 'Gurken, Rüben, Finger. Nein, das sind Möhren. Vermutlich.'),
  kommode: Q('stauraum', 'Kommode', 90, 'boden', 1.15, .52, 2, 0, 'Drei Schubladen. Die unterste klemmt und das ist gut so.', { h: .92 }),
  spiegel: Q('stauraum', 'Ankleidespiegel', 240, 'boden', .8, .4, 2, 3, 'Hier ziehst du dich um. Dein Spiegelbild ist immer etwas früher fertig.', { tun: 'kleider' }),
  fass: Q('stauraum', 'Fass', 30, 'boden', .65, .65, 0, 0, 'Leer. Es gluckert.', { h: .83 }),
  kamin: Q('licht', 'Kamin', 420, 'boden', 1.8, .8, 7, 0, 'Wärmt den Raum. Der Rauch geht irgendwohin.', { h: 1.27 }),
  herd: Q('licht', 'Kochstelle', 260, 'boden', 1.1, .8, 3, 0, 'Aus Beeren wird Medizin. Aus Mitbringseln wird Suppe.', { tun: 'koch' }),
  kerze: Q('licht', 'Kerze', 12, 'klein', .16, .16, 1, 0, 'Aus Talg. Frag nicht, von wem.'),
  leuchter: Q('licht', 'Standleuchter', 160, 'boden', .55, .55, 3, 1, 'Fünf Kerzen, fünf Schatten. Zähl lieber nur die Kerzen.'),
  schaedelkerze: Q('licht', 'Kerze auf Schädel', 75, 'klein', .24, .26, 0, 3, 'Er hält still. Das ist seine beste Eigenschaft.'),
  laterne: Q('licht', 'Laterne', 45, 'klein', .24, .24, 2, 0, 'Für den Weg nach Hause. Du bist schon da.'),
  rund: Q('boden', 'Runder Teppich', 90, 'flach', 2.4, 2.4, 3, 0, 'Verdeckt fast alles.'),
  laeufer: Q('boden', 'Läufer', 65, 'flach', 1, 2.5, 2, 0, 'Lang und schmal. Passt genau über das, worüber er passen soll.'),
  fell: Q('boden', 'Fell', 130, 'flach', 1.5, 1.9, 2, 2, 'Von irgendetwas. Der Händler wurde sehr still.'),
  kreis: Q('boden', 'Kreidekreis', 40, 'flach', 2, 2, 0, 5, 'Fünf Kerzenstummel, ein Kreis. Niemand hat ihn gemalt, alle treten darüber.'),
  farn: Q('deko', 'Farn', 40, 'klein', .4, .4, 2, 0, 'Braucht wenig Licht und keine Gespräche.'),
  zahnpflanze: Q('deko', 'Topfpflanze mit Zähnen', 210, 'boden', .6, .6, 1, 4, 'Bitte nicht gießen. Füttern.'),
  buecher: Q('deko', 'Bücherstapel', 18, 'klein', .34, .3, 1, 0, 'Das oberste heißt „Mein Nachbar, der Mörder“. Mit persönlicher Widmung.'),
  globus: Q('deko', 'Globus', 110, 'klein', .36, .36, 2, 0, 'Lindental fehlt. Jemand hat die Stelle herausgekratzt.'),
  grammofon: Q('deko', 'Grammofon', 320, 'boden', .6, .6, 4, 1, 'Spielt, was du willst. Zwischen den Liedern atmet jemand.', { tun: 'musik' }),
  standuhr: Q('deko', 'Standuhr', 380, 'boden', .6, .45, 3, 3, 'Geht rückwärts. Sehr genau.'),
  puppe: Q('deko', 'Alte Puppe', 95, 'klein', .3, .26, 0, 6, 'Sie sitzt jeden Morgen woanders. Immer etwas näher am Bett.'),
  kaefig: Q('deko', 'Leerer Käfig', 85, 'boden', .75, .75, 0, 3, 'Die Tür steht offen. Von innen aufgebogen.', { h: 1.12 }),
  auge: Q('deko', 'Glas mit Auge', 60, 'klein', .18, .18, 0, 4, 'Es blinzelt nicht. Es hat ja kein Lid.'),
  staffelei: Q('deko', 'Staffelei', 150, 'boden', .8, .7, 3, 1, 'Ein Bild von deinem Haus. Am Fenster steht jemand. Gestern stand er noch weiter hinten.'),
  stillleben: Q('wand', 'Stillleben', 35, 'wand', .7, .55, 2, 0, 'Obst mit Messer. Vom Messer tropft Obst.'),
  ahne: Q('wand', 'Fremder Ahne', 70, 'wand', .55, .7, 1, 3, 'Nicht deine Familie. Sieht dir jeden Tag ähnlicher.'),
  karte: Q('wand', 'Landkarte', 60, 'wand', .95, .65, 2, 0, 'Mit roten Kreuzen. Du warst schon an allen. Leider.'),
  steckbrief: Q('wand', 'Steckbrief', 20, 'wand', .4, .5, 0, 1, 'Mit deinem Gesicht. Die Belohnung ist beleidigend niedrig.'),
  familie: Q('wand', 'Familienbild', 150, 'wand', .95, .75, 6, 0, 'Zeigt dein Team, so wie es heute ist. Alle haben stillgehalten. Einer musste festgehalten werden.'),
  wanduhr: Q('wand', 'Wanduhr', 90, 'wand', .45, .45, 2, 0, 'Zeigt die echte Zeit. Du hast weniger davon, als du denkst.'),
  geweih: Q('wand', 'Geweih', 110, 'wand', .9, .7, 1, 2, 'Das Tier dazu läuft noch herum und ist sehr nachtragend.'),
  wandlicht: Q('wand', 'Wandleuchter', 65, 'wand', .3, .45, 2, 0, 'Zwei Kerzen. Eine geht immer aus, wenn du hinsiehst.'),
  behang: Q('wand', 'Wandteppich', 210, 'wand', 1.3, 1.25, 5, 0, 'Eine Jagdszene. Es ist nicht ganz klar, wer wen jagt.'),
  maske: Q('wand', 'Maske', 140, 'wand', .35, .5, 0, 5, 'Innen noch warm.'),
  kranz: Q('wand', 'Trockenblumen', 30, 'wand', .5, .5, 2, 0, 'Vom Grab. Da hat sie ja keiner mehr gebraucht.'),
  kissen: Q('tier', 'Tierkissen', 40, 'boden', .95, .95, 1, 0, 'Ein Schlafplatz. Riecht nach nassem Hund, auch ohne Hund.', { schlaf: 1 }),
  korb: Q('tier', 'Weidenkorb', 110, 'boden', 1.05, 1.05, 2, 0, 'Ein Schlafplatz mit Rand. Wer darin schläft, lernt etwas mehr.', { schlaf: 1.25 }),
  wanne: Q('tier', 'Zinkwanne', 260, 'boden', 1.25, 1.05, 1, 0, 'Schlafplatz. Wassermonster lernen darin viel mehr. Den Stöpsel bitte drin lassen.', { schlaf: 1, el: 'Wasser' }),
  glutschale: Q('tier', 'Glutschale', 260, 'boden', 1.1, 1.1, 2, 1, 'Schlafplatz. Feuermonster lernen darin viel mehr. Andere nur einmal.', { schlaf: 1, el: 'Feuer' }),
  laubbett: Q('tier', 'Laubbett', 260, 'boden', 1.15, 1.15, 2, 0, 'Schlafplatz. Naturmonster lernen darin viel mehr. Das Laub fällt auch im Sommer.', { schlaf: 1, el: 'Natur' }),
  kratzbaum: Q('tier', 'Kratzbaum', 180, 'boden', .8, .7, 3, 0, 'Rettet die Sessel. Die Sessel sehen das anders.'),
  napf: Q('tier', 'Futternapf', 15, 'klein', .34, .3, 1, 0, 'Immer leer. Immer vorwurfsvoll.')
};
/* ---------- Trophäen: kosten nichts, man muss sie sich verdienen ---------- */
const boss = i => PB.INSELN[i].bossArt, Tr = (id, n, art, w, t, info, da, o = {}) => { WO.MOEBEL[id] = Q('trophae', n, 0, art, w, t, 3, 1, info, { da, wie: o.wie, ...o }); };
for (const i of PB.REIHE) Tr('kopf_' + i, `Trophäe: ${PB.ARTEN[boss(i)].n}`, 'wand', .85, .95, 'Ein Bild genügt. Den echten Kopf wollte niemand tragen.', s => !!s.besiegt?.[boss(i)], { wie: `${PB.ARTEN[boss(i)].n} besiegen`, insel: i });
Tr('buste', 'Gestürzte Büste', 'boden', .7, .7, 'Von Balduin Applaus. Die Nase fehlt. Du weißt, wo sie ist.', s => !!s.schurken?.gala?.e, { wie: 'Balduin Applaus stürzen' });
Tr('stuhlbein', 'Der letzte Stuhl', 'boden', .6, .6, 'Vom Vorsitz. Er hat nur noch drei Beine und keine Meinung mehr.', s => !!s.schurken?.stuhl?.e, { wie: 'Den Vorsitz beenden' });
Tr('stundenglas', 'Zerbrochene Stunde', 'klein', .3, .3, 'Der Sand läuft heraus, aber er wird nicht weniger.', s => !!s.schurken?.stunde?.e, { wie: 'Die letzte Stunde anhalten' });
Tr('pokal', 'Turnierpokal', 'klein', .26, .26, 'Innen klebt noch etwas vom Vorbesitzer.', s => Object.keys(s.cups || {}).length > 0, { wie: 'Ein Turnier gewinnen' });
Tr('goldpokal', 'Der große Pokal', 'klein', .34, .34, 'Alle Turniere gewonnen. Ronja hat geweint. Kai auch, aber anders.', s => Object.keys(s.cups || {}).length >= PB.CUPS.length, { wie: 'Alle Turniere gewinnen' });
Tr('grubenlampe', 'Kalles Grubenlampe', 'klein', .24, .24, 'Zeigt immer nach unten.', s => Math.max(s.unten?.tief || 0, s.unten?.tief2 || 0) >= 10, { wie: 'Im Abstieg Tiefe 10 schaffen' });
Tr('knochenkrone', 'Krone aus der Tiefe', 'klein', .34, .34, 'Passt dir. Das hätte dir zu denken geben sollen.', s => Math.max(s.unten?.tief || 0, s.unten?.tief2 || 0) >= 15, { wie: 'Im Abstieg Tiefe 15 schaffen' });
Tr('pfandschein', 'Eingelöster Pfandschein', 'wand', .5, .62, 'Der Stempel sagt „bezahlt“. Der Fleck sagt etwas anderes.', s => (s.leihe?.n || 0) > 0, { wie: 'Im Leihhaus drei Kämpfe hintereinander gewinnen' });
Tr('urnenpokal', 'Urne mit Henkeln', 'klein', .34, .3, 'Halb Pokal, halb Urne. Bitte nicht schütteln.', s => (s.leihe?.best || 0) >= 3, { wie: 'Im Leihhaus drei Durchgänge in Folge schaffen' });
Tr('goldkugeln', 'Drei goldene Kugeln', 'wand', .7, .7, 'Das Zeichen der Zunft. Agathe hat jetzt eine Lücke über der Tür.', s => Object.keys(s.leihe?.haus || {}).length >= 6, { wie: 'Alle sechs Hausregeln überstehen' });
Tr('schuldbuch', 'Agathes altes Schuldbuch', 'klein', .32, .26, 'Dreißig Arten, alle abgehakt. Manche Haken sind Krallen.', s => Object.keys(s.leihe?.art || {}).length >= 30, { wie: 'Dreißig Arten im Leihhaus abstempeln' });
Tr('fischtafel', 'Fang des Lebens', 'wand', .95, .45, 'Acht Fischarten. Dieser hier singt um Mitternacht.', s => Object.keys(s.fische || {}).length >= 8, { wie: 'Acht Fischarten angeln' });
Tr('losurne', 'Die Losurne', 'klein', .34, .34, 'Acht Zettel, eine Meinung. Sie steht jetzt lieber bei dir.', s => !!s.dorf?.losende, { wie: 'Das Geheimnis der Lose aufdecken' });
for (const id in WO.MOEBEL) WO.MOEBEL[id].id = id;
WO.ABLAGE = [1.15, 1.6, 2.05]; /* Höhen an der Wand */

/* ---------- Spielstand ----------
   m: Möbel im Raum [id, x, z, Drehung 0..3, Monster-id]; an der Wand [id, Wand 0 N · 1 O · 2 W, Stelle, Höhe 0..2]
   l: Lager, gr: Größe, u: Untermieter-Geschichte, gb: Gästebuch */
WO.leer = () => ({ da: 0, gr: 0, wand: 0, boden: 0, stoff: 0, frei: { w: [0], b: [0], s: [0] }, m: [], l: {}, u: 0, ut: -1, ende: '', miete: -1, gb: [], ruhe: -1, besuch: -1, lern: -1, frisch: 0, ep: 0, tal: 0 });
WO.START = [['strohsack', -2.55, -1.55, 0], ['fass', 2.7, -2.2, 0], ['kerze', 2.7, -2.2, 0], ['stuhl', 1.9, -1.9, 3]];
const ob = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, z = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, ganz = (v, a, b, d) => Math.round(z(v, a, b, d)), hat = id => typeof id === 'string' && Object.hasOwn(WO.MOEBEL, id);
WO.sauberM = L => (Array.isArray(L) ? L : []).filter(q => Array.isArray(q) && hat(q[0])).slice(0, 90).map(([id, a, b, c, d]) => WO.MOEBEL[id].art === 'wand' ? [id, ganz(a, 0, 2, 0), z(b, -6, 6, 0), ganz(c, 0, 2, 1)] : [id, z(a, -6, 6, 0), z(b, -6, 6, 0), ganz(c, 0, 3, 0), ...(typeof d === 'string' && WO.MOEBEL[id].schlaf ? [d.slice(0, 12)] : [])]);
WO.ganz = s => {
  const o = WO.leer(); s = ob(s); o.da = s.da ? 1 : 0; o.gr = ganz(s.gr, 0, WO.GROESSE.length - 1, 0); o.wand = ganz(s.wand, 0, WO.WAENDE.length - 1, 0); o.boden = ganz(s.boden, 0, WO.BOEDEN.length - 1, 0); o.stoff = ganz(s.stoff, 0, WO.STOFFE.length - 1, 0);
  for (const [k, L] of [['w', WO.WAENDE], ['b', WO.BOEDEN], ['s', WO.STOFFE]]) o.frei[k] = [...new Set([0, ...(Array.isArray(ob(s.frei)[k]) ? s.frei[k] : []).filter(i => Number.isInteger(i) && i >= 0 && i < L.length)])];
  o.m = WO.sauberM(s.m); for (const [id, n] of Object.entries(ob(s.l))) if (hat(id) && n > 0) o.l[id] = ganz(n, 1, 99, 1); o.u = ganz(s.u, 0, 9, 0); for (const k of ['ut', 'miete', 'ruhe', 'besuch', 'lern']) o[k] = Math.floor(z(s[k], -1, 1e9, -1)); o.frisch = ganz(s.frisch, 0, 50, 0); o.ep = z(s.ep, 0, .6, 0); o.tal = z(s.tal, 0, .6, 0); o.ende = ['bleibt', 'geht', 'verraten'].includes(s.ende) ? s.ende : '';
  o.gb = (Array.isArray(s.gb) ? s.gb : []).filter(q => Array.isArray(q) && typeof q[0] === 'string' && Number.isInteger(q[1]) && q[1] >= 0 && q[1] < WO.GAST.length).slice(-12).map(q => [/* hieß bis 2.12 anders */ q[0] === 'Veit' && s.ende === 'bleibt' ? 'Thies' : q[0].slice(0, 12), q[1], Math.floor(z(q[2], 0, 1e15, 0))]); return o;
};

/* ---------- Stellregeln ---------- */
/* halbe Breite und Tiefe nach der Drehung */
WO.maß = ([id, , , r]) => { const q = WO.MOEBEL[id]; return r % 2 ? [q.t / 2, q.w / 2] : [q.w / 2, q.t / 2]; };
/* Feste Fenster je Haus: [Wand, Stelle]. Davor hängt nichts */
WO.fenster = G => [[0, Math.round(-G.b * .28 * 4) / 4], [1, -.25], [2, .5]];
/* Passt das Möbel nr an seinen Platz? '' oder der Grund, warum nicht */
WO.passt = (G, M, nr) => {
  const m = M[nr], q = WO.MOEBEL[m[0]]; if (q.art === 'wand') { const l = (m[1] ? G.t : G.b) / 2, [, w, a, h] = m; if (Math.abs(a) + q.w / 2 > l - .05) return 'Hier endet die Wand.'; if (WO.ABLAGE[h] - q.t / 2 < .3 || WO.ABLAGE[h] + q.t / 2 > 2.68) return 'Das passt nicht in der Höhe.'; for (const [v, e] of WO.fenster(G)) if (v === w && Math.abs(e - a) < q.w / 2 + .62) return 'Da ist ein Fenster.'; for (const [i, n] of M.entries()) { const p = WO.MOEBEL[n[0]]; if (i !== nr && p.art === 'wand' && n[1] === w && Math.abs(n[2] - a) < (p.w + q.w) / 2 - .02 && Math.abs(WO.ABLAGE[n[3]] - WO.ABLAGE[h]) < (p.t + q.t) / 2 - .02) return 'Da hängt schon etwas.'; } return ''; }
  const [a, b] = WO.maß(m), [, x, y] = m; if (Math.abs(x) + a > G.b / 2 + .01 || Math.abs(y) + b > G.t / 2 + .01) return 'Da ist die Wand.'; if (q.art === 'flach') return '';
  /* Vor der Tür und dem Hausbuch rechts daneben bleibt frei */ if (y + b > G.t / 2 - (q.art === 'klein' ? .75 : 1.15) && x + a > G.tuer - .65 && x - a < G.tuer + 1.3) return 'Tür und Hausbuch müssen frei bleiben.';
  for (const [i, n] of M.entries()) { const p = WO.MOEBEL[n[0]]; if (i === nr || p.art === 'wand' || p.art === 'flach') continue; const [c, d] = WO.maß(n), nah = Math.abs(n[1] - x) < a + c - .02 && Math.abs(n[2] - y) < b + d - .02; if (!nah) continue; if (q.art === 'klein' && p.art === 'boden') { if (p.h && Math.abs(n[1] - x) <= c - .06 && Math.abs(n[2] - y) <= d - .06) continue; return p.h ? 'Zu nah an der Kante.' : 'Darauf hält nichts.'; } if (q.art === 'boden' && p.art === 'klein') { if (WO.traegt(M, i) === nr && Math.abs(n[1] - x) <= a - .06 && Math.abs(n[2] - y) <= b - .06) continue; return 'Da steht schon etwas.'; } return 'Da steht schon etwas.'; }
  return '';
};
/* Auf welchem Möbel steht das kleine Ding? -1 = auf dem Boden */
WO.traegt = (M, nr) => { const [id, x, y] = M[nr]; if (WO.MOEBEL[id].art !== 'klein') return -1; return M.findIndex((n, i) => { const p = WO.MOEBEL[n[0]]; if (i === nr || p.art !== 'boden' || !p.h) return false; const [c, d] = WO.maß(n); return Math.abs(n[1] - x) <= c && Math.abs(n[2] - y) <= d; }); };
WO.hoehe = (M, nr) => { const i = WO.traegt(M, nr); return i < 0 ? 0 : WO.MOEBEL[M[i][0]].h; };
/* Anbau: Was an einer Wand stand, steht danach wieder an der Wand. Was nicht passt, bleibt, wo es war */
WO.wachse = (M, A, N) => { const neu = M.map(m => [...m]), rand = (v, h, a, n) => Math.abs(v) + h > a - .13 ? Math.sign(v) * (n - h) : v; M.forEach((m, i) => { const q = WO.MOEBEL[m[0]]; if (q.art !== 'boden' && q.art !== 'flach') return; const [a, b] = WO.maß(m), x = rand(m[1], a, A.b / 2, N.b / 2), z = rand(m[2], b, A.t / 2, N.t / 2); if (x === m[1] && z === m[2]) return; const auf = M.map((_, j) => j).filter(j => WO.traegt(M, j) === i), P = neu.map(k => [...k]); for (const j of [i, ...auf]) { P[j][1] += x - m[1]; P[j][2] += z - m[2]; } if (![i, ...auf].some(j => WO.passt(N, P, j))) for (const j of [i, ...auf]) neu[j] = P[j]; }); return neu; };
/* Erster freier Platz für ein neues Möbel, von der Mitte nach außen */
WO.platz = (G, M, id) => { const q = WO.MOEBEL[id], L = []; if (q.art === 'wand') { for (const h of [1, 2, 0]) for (const w of [0, 1, 2]) for (let a = 0; a < (w ? G.t : G.b) / 2; a += .25) for (const s of a ? [a, -a] : [0]) L.push([id, w, s, h]); } else for (let r = 0; r < 6; r += .25) for (let i = 0; i < Math.max(1, r * 25); i++) { const a = i / Math.max(1, r * 25) * 6.2832; L.push([id, Math.round(Math.cos(a) * r * 4) / 4, Math.round((Math.sin(a) * r - .4) * 4) / 4, 0]); } for (const m of L) if (!WO.passt(G, [...M, m], M.length)) return m; return null; };

/* ---------- Wohlfühlen und Fürchten ---------- */
/* Das zweite gleiche Möbel zählt halb, jedes weitere gar nicht */
WO.wert = M => { const n = {}; let b = 0, g = 0; for (const [id] of M) { const q = WO.MOEBEL[id], k = [1, .5][n[id] || 0] || 0; n[id] = (n[id] || 0) + 1; b += q.b * k; g += q.g * k; } return { b: Math.floor(b), g: Math.floor(g) }; };
const RANG_B = [[0, 'Bruchbude'], [8, 'Unterschlupf'], [20, 'Bleibe'], [38, 'Zuhause'], [60, 'Schmuckstück'], [85, 'Hier würde man dich vermissen']], RANG_G = [[0, ''], [8, 'leicht beunruhigend'], [20, 'Nachbarn wechseln die Straßenseite'], [36, 'Spukhaus'], [52, 'Hier spukt es aus Höflichkeit nicht']], rang = (L, v) => L.reduce((a, q) => v >= q[0] ? q[1] : a, '');
WO.rang = ({ b, g }) => [rang(RANG_B, b), rang(RANG_G, g)].filter(Boolean).join(', ');
/* Ausschlafen: gemütlich bringt Erfahrung, gruselig bringt Taler (Albträume härten ab) */
WO.schlafwert = ({ b, g }) => ({ kaempfe: 5 + Math.min(7, Math.floor(b / 12)), ep: Math.round(Math.min(.25, .05 + b * .0028) * 100) / 100, tal: Math.round(Math.min(.25, g * .005) * 100) / 100 });
/* Was ein schlafendes Tier je Spieltag lernt */
WO.traum = (m, id, tage) => { const q = WO.MOEBEL[id], k = q.schlaf * (q.el && (m.aspekt || m.el) === q.el ? 1.8 : 1); return Math.round(PB.xpBis(m.lv) * .07 * k * Math.min(4, tage)); };
WO.verkauf = id => Math.floor(WO.MOEBEL[id].p * .5);
WO.KUECHE = [{ n: 'Nektar einkochen', aus: { beere: 4 }, zu: { nektar: 1 }, t: 'Vier Beeren rein, eine Stunde rühren, nicht an den letzten Bewohner denken.' }, { n: 'Sternentorte backen', aus: { honig: 3, beere: 2 }, zu: { torte: 1 }, t: 'Hannes Rezept. Den Satz mit dem Finger hast du weggelassen.' }, { n: 'Federn auskochen', aus: { nektar: 1, tau: 1 }, zu: { feder: 1 }, t: 'Wie aus Saft eine Feder wird, weiß niemand. Der Topf auch nicht.' }];
/* Was Besucher ins Gästebuch schreiben können */
WO.GAST = ['Schön hier. Zu schön. Was versteckst du?', 'Ich war hier. Der Kühle hinter der Wand auch.', 'Ein Stern Abzug für das Schreien.', 'Bestes Haus im Dorf. Die anderen sind allerdings verflucht.', 'Habe nichts geklaut. Zähl trotzdem nach.', 'Der Teppich hat mich angefasst.', 'Ich ziehe ein. Widerspruch ist zwecklos.', 'Deine Tiere haben schlecht über dich geredet.'];
})();
