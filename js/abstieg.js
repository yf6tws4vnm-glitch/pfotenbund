/* Pawbound – Abstieg, die Regeln: Gegner je Tiefe, Topf, Bank, Preise und die Auflagen, die man freiwillig annimmt.
   Nur Regeln, ohne Grafik. Der Ablauf allein und zu zweit steht in schacht.js */
(() => {
'use strict';
const PB = globalThis.PB, RG = PB.regeln, { INSELN, REIHE } = PB, AS = PB.abstieg = {};
AS.JE = 5; /* So viele Tiefen hat ein Abschnitt. Danach steht eine Bank, und man wählt neu */

/* ---------- Auflagen: gelten einen Abschnitt lang. plus: so viel mehr kommt je Tiefe in den Topf ---------- */
RG.AUFLAGE = {
  trocken: { n: 'Zugenähter Beutel', z: 'beutel', plus: .55, i: 'Keine Gegenstände im Kampf. Kalle näht selbst. Man sieht es.' },
  stumm: { n: 'Maulkorb', z: 'bund', plus: .3, i: 'Keine Bundkraft. Die Nachbarn liegen hier sehr dicht und sehr lange.' },
  dunkel: { n: 'Licht aus', z: 'mond', plus: .55, i: 'Du siehst nicht mehr, was die Gegner vorhaben, und jeder achte Schlag geht ins Leere.' },
  eile: { n: 'Kalles Sanduhr', z: 'uhr', plus: .35, i: 'Ab der dritten Runde kostet jede weitere dein Team 10 % KP. Kalle will ins Bett.' },
  wunden: { n: 'Offene Wunden', z: 'herz', plus: .4, i: 'Heilung wirkt im Kampf nur zu 60 %. Der Rest läuft unten wieder heraus.' },
  durst: { n: 'Trockene Kehle', z: 'Wasser', plus: .3, i: 'Fähigkeiten kosten 60 % mehr MP. Das Wasser hier unten sollte man nicht trinken.' },
  zorn: { n: 'Schlechte Laune', z: 'schwerter', plus: .5, i: 'Alle Gegner schlagen 12 % härter zu. Montag eben.' },
  fell: { n: 'Dickes Fell', z: 'schild', plus: .5, i: 'Alle Gegner haben 20 % mehr KP und zwei Stück Deckung mehr.' },
  brut: { n: 'Üble Gesellschaft', z: 'schaedel', plus: .45, i: 'Jeder einzelne Gegner hat eine Eigenart. Keine davon ist liebenswert.' }
};
RG.SAND = .1; RG.SANDAB = 3; RG.WUNDE = .6; RG.DURST = 1.6; RG.BLIND = .125;
AS.KEYS = Object.keys(RG.AUFLAGE);
/* Drei stehen zur Wahl. Aus derselben Zahl kommen auf beiden Geräten dieselben drei */
AS.angebot = (saat, t) => { const L = [...AS.KEYS], o = []; for (let i = 0; i < 3; i++) o.push(L.splice(Math.floor(PB.los((saat >>> 0) % 1e6 * 7 + t * 31 + i) * L.length), 1)[0]); return o; };
/* Einen fertigen Kampf mit der Auflage beschweren */
AS.auflegen = (S, k) => {
  if (!Object.hasOwn(RG.AUFLAGE, k || '')) return S; S.auf = k;
  for (const u of S.E) if (u.bes === 9) { if (k === 'zorn') { u.m.ang = Math.round(u.m.ang * 1.12); u.m.wei = Math.round(u.m.wei * 1.12); } if (k === 'fell') { u.kp = u.m.max.kp = Math.round(u.m.max.kp * 1.2); u.deck = u.dmax = (u.dmax || 0) + 2; } }
  return S;
};

/* ---------- Gegner, Topf und Bank ---------- */
AS.zahl = (t, koop) => (t < 3 ? 1 : t < 11 ? 2 : 3) + (koop ? 1 : 0);
AS.gegner = (tiefe, mittel, sterne, { koop = false, auf = null } = {}, r = Math.random) => {
  const L = [...new Set(REIHE.slice(0, Math.min(5, sterne + 1)).flatMap(i => INSELN[i].wild.map(w => w[0])))], n = AS.zahl(tiefe, koop), lv = Math.max(3, Math.round((mittel - 3 + tiefe * .5) * (koop ? n > 3 ? .84 : 1 : n > 2 ? .78 : 1))), Z = Object.keys(PB.ZUG);
  return Array.from({ length: n }, (_, i) => PB.neu(L[r() * L.length | 0], Math.max(2, lv - i), tiefe % AS.JE === 0 && !i ? { bonus: .18 } : {})).map((m, i) => { if (!i && tiefe > 3 || auf === 'brut') { m.zug = Z[r() * Z.length | 0]; } return m; });
};
/* Bank nach jeder fünften Tiefe: 60 % zurück, auch für Gefallene */
AS.rast = (T, a = .6) => { for (const m of T) { m.kp = Math.min(m.max.kp, Math.round(m.kp + m.max.kp * a)); m.mp = Math.min(m.max.mp, Math.round(m.mp + m.max.mp * a)); } };
AS.topf = (tiefe, mittel, auf) => Math.round((20 + mittel * 3) * (.7 + tiefe * .3) * (1 + (RG.AUFLAGE[auf]?.plus || 0)));
/* Totenmarken für einen ganzen Abschnitt mit Auflage. Sie liegen mit im Topf */
AS.marken = tiefe => 2 + Math.floor(tiefe / AS.JE);
/* Erste Male: allein, zu zweit und für die Kerben */
AS.MARKE = { 5: { band: 'grab' }, 10: { sternenherz: 1, grabbrand: 3 }, 15: { band: 'stern' }, 20: { taler: 3000, torte: 2 }, 25: { band: 'schacht' }, 30: { taler: 8000, sternenherz: 2 } };
AS.MARKE2 = { 5: { aschebrot: 4, grabbrand: 2 }, 10: { gelee: 1, taler: 800 }, 15: { band: 'schacht' }, 20: { sternenherz: 1, taler: 3000 } };
AS.KERBE = { 3: { grabbrand: 4, taler: 500 }, 6: { torte: 2, taler: 1500 }, 9: { band: 'schacht', taler: 4000 } };
if (PB.BAENDER) PB.BAENDER.schacht = { n: 'Grubenband', f: '#c8a050', s: [18, 0, 12, 18, 0, 12], nur: 1, info: 'KP und Abwehr +18 %, Angriff und Weisheit +12 %' };

/* ---------- Spielstand ---------- */
AS.sauber = (q, o, zahl) => { q = q && typeof q === 'object' ? q : {}; o.tief2 = zahl(q.tief2, 999); o.kerben = {}; const K = q.kerben && typeof q.kerben === 'object' ? q.kerben : {}; for (const k of AS.KEYS) { const z = zahl(K[k], 999); if (z) o.kerben[k] = z; } return o; };
AS.kerben = s => Object.keys(s?.unten?.kerben || {}).length;
})();
