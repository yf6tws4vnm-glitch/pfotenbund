/* Pfotenbund – Stollen: Erze, Anhänger, neue Tiere und die Regeln fürs Schürfen (nur Daten und reine Regeln, läuft auch ohne Browser) */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, DINGE } = PB, SO = PB.stollen = {};

/* ---------- Vier neue Tiere von unter Tage ---------- */
const wie = (id, v, k, n, el, rolle, f, info, o = {}) => { const A = ARTEN[v]; ARTEN[id] = { n, id, el, rolle, rang: A.rang * k, w: A.w.map(q => q * k), z: A.z.map(q => q * k), f, info, rate: .8, scheu: 0, ...o }; };
wie('Grubling', 'Glutfuchs', 1.04, 'Grubling', 'Erde', 'angriff', { 1: 'steinschlag', 9: 'knurren', 15: 'beben' }, 'Gräbt, weil alle graben. Hat einmal gefragt, wonach. Seitdem gräbt er allein.');
wie('Schachtwuehler', 'Glutfuchs', 1.2, 'Schachtwühler', 'Erde', 'angriff', { 1: 'steinschlag', 9: 'knurren', 15: 'beben', 24: 'bergsturz' }, 'Sein Gang ist breiter als der Stollen. Danach ist es sein Stollen.', { von: 'Grubling', rate: .45, reit: 1 });
wie('Russfink', 'Eulalei', 1.06, 'Rußfink', 'Wind', 'tempo', { 1: 'windschnitt', 8: 'samtblick', 14: 'sturmtanz' }, 'Hört er auf zu singen, solltest du laufen. Er singt sehr schlecht. Viele hoffen trotzdem weiter.', { scheu: 1 });
wie('Grubenvogt', 'Eulalei', 1.23, 'Grubenvogt', 'Wind', 'tempo', { 1: 'windschnitt', 8: 'samtblick', 14: 'sturmtanz', 26: 'himmelsklinge' }, 'Hat jedes Grubengas überlebt und die Kollegen nicht. Trägt ihre Helme auf. Einen nach dem anderen.', { von: 'Russfink', rate: .45 });
Object.assign(PB.ENTWICKLUNG, { Grubling: { zu: 'Schachtwuehler', lv: 24 }, Russfink: { zu: 'Grubenvogt', lv: 26 } });
Object.assign(PB.HAUPTF, { Grubling: '#8a6a58', Schachtwuehler: '#8a6a58', Russfink: '#f2c23a', Grubenvogt: '#f2c23a' });
PB.NACHTART.glut.push('Grubling'); PB.BUCHLOHN.push([62, { taler: 6000, sternenherz: 2, torte: 3 }]);
/* Fundorte fürs Pfotenbuch, die auf keiner Insel eingetragen sind */
PB.FUNDORT = { Grubling: 'Schlackenheim, beim Schürfen', Russfink: 'Schlackenheim, ab der zweiten Sohle' };

/* ---------- Erze ---------- */
const E = (n, wert, info) => ({ n, wert, info, erz: 1, nur: 1 });
Object.assign(DINGE, {
  kohle: E('Kohle', 5, 'Brennt gut. Hustet gut'), knochen: E('Alter Knochen', 7, 'Gehörte jemandem. Der braucht ihn nicht mehr'), schwefel: E('Schwefel', 8, 'Riecht nach Ei und schlechtem Gewissen'), eisen: E('Eisenerz', 10, 'Schwer, rostig, ehrlich'),
  silber: E('Silber', 28, 'Läuft an, sobald jemand lügt. Hier also sofort'), kristall: E('Höhlenkristall', 60, 'Hunderttausend Jahre gewachsen, in einer Sekunde abgeschlagen'), rubin: E('Blutrubin', 130, 'Er war angeblich schon vor den Unfällen rot')
});
SO.ERZE = Object.keys(DINGE).filter(k => DINGE[k].erz);

/* ---------- Anhänger: zweiter Platz neben dem Halsband. Sie ändern keine Werte, sondern Regeln ---------- */
PB.ANHAENGER = {
  lampe: { n: 'Grubenlampe', f: '#ffcf5a', mat: { kohle: 3, eisen: 1 }, preis: 60, info: 'Schläft im Kampf nie ein', hoert: ['Eine Schlampe?', 'Na, na. So redet man nicht über die Direktorin a. D.'] },
  maske: { n: 'Atemmaske', f: '#8a9a7a', mat: { kohle: 2, schwefel: 2 }, preis: 60, info: 'Kann nicht vergiftet werden', hoert: ['Eine Atempause?', 'Die gibt es hier nicht. Steht im Vertrag.'] },
  stachel: { n: 'Stacheleisen', f: '#9aa0ae', mat: { eisen: 4, knochen: 1 }, preis: 90, info: 'Wer es normal angreift, verletzt sich dabei', hoert: ['Stachelschwein?', 'Haben wir nicht. Hatten wir. War lecker.'] },
  klopf: { n: 'Klopfstein', f: '#b8a890', mat: { knochen: 3, silber: 1 }, preis: 90, info: 'Handelt in der ersten Runde vor allen anderen', hoert: ['Kloßstein?', 'So nennen wir das Kantinenessen auch.'] },
  wetz: { n: 'Wetzstein', f: '#a8c0d0', mat: { eisen: 2, silber: 1 }, preis: 110, info: 'Landet viel öfter einen Volltreffer', hoert: ['Witzstein?', 'Kenne ich einen. Kommt ein Bergmann nach Hause. Ha!'] },
  pulver: { n: 'Schwarzpulver', f: '#4a4450', mat: { schwefel: 3, kohle: 3 }, preis: 120, info: 'Die erste Angriffsfähigkeit im Kampf trifft 30 % härter', hoert: ['Backpulver?', 'Gern. Geht beides auf.'] },
  magnet: { n: 'Magnetstein', f: '#d85a4a', mat: { eisen: 5, kristall: 1 }, preis: 150, info: 'Zieht oft Angriffe auf sich, die andere treffen sollten, und steckt 12 % mehr weg', hoert: ['Magd im Stein?', 'Ja, die liegt in Schacht vier. Schlimme Sache.'] },
  kessel: { n: 'Dampfkessel', f: '#d08a4a', mat: { kohle: 4, eisen: 3, silber: 2 }, preis: 160, info: 'Fähigkeiten kosten ein Viertel weniger MP', hoert: ['Dampfnudel?', 'Mit Vanillesoße, bitte. Zwei.'] },
  glocke: { n: 'Totenglocke', f: '#c8b060', mat: { silber: 3, knochen: 3 }, preis: 160, info: 'Geht der Träger zu Boden, greift der Rest des Teams stärker an', hoert: ['Tortenglocke?', 'Wer hat denn hier Torte?'] },
  kanari: { n: 'Kanarienfeder', f: '#ffe04a', mat: { silber: 2, kristall: 1 }, preis: 180, info: 'Übersteht einmal je Kampf einen tödlichen Treffer mit 1 KP', hoert: ['Kanarienbraten?', 'Pst! Die alte Piepenbrink hat Ohren wie ein Luchs!'] },
  blutstein: { n: 'Blutstein', f: '#b0182c', mat: { rubin: 1, eisen: 2 }, preis: 220, info: 'Heilt den Träger um 12 % des Schadens, den er austeilt', hoert: ['Blutspende?', 'War letzte Woche. Unfreiwillig, aber ergiebig.'] },
  marke: { n: 'Marke 42', f: '#9affc8', info: 'Unter halben KP schlägt der Träger 25 % härter zu' }
};
SO.kannSchmieden = (s, k) => { const A = PB.ANHAENGER[k]; return !!A?.mat && s.taler >= A.preis && Object.entries(A.mat).every(([m, n]) => (s.beutel[m] || 0) >= n); };
SO.schmiede = (s, k) => { if (!SO.kannSchmieden(s, k)) return false; const A = PB.ANHAENGER[k]; s.taler -= A.preis; for (const [m, n] of Object.entries(A.mat)) s.beutel[m] -= n; s.anhaenger[k] = (s.anhaenger[k] || 0) + 1; return true; };
SO.anhFrei = (s, k) => (s.anhaenger[k] || 0) - [...s.team, ...s.lager].filter(m => m.anh === k).length;

/* ---------- Schürfen ----------
   Feld aus 7 × 6 Platten, jede ein bis drei Schichten dick. Darunter liegen Funde und Grubengas.
   Freigelegte Platten zeigen, wie oft der Kanarienvogel hustet: so viele Gasblasen liegen direkt daneben.
   last = Einsturzgefahr von 0 bis 100. Bei 100 kommt die Decke herunter. */
const B = SO.B = 7, H = SO.H = 6, N = B * H, ganz = (r, a, b) => a + Math.floor(r() * (b - a + 1)), nimm = (r, G) => { let s = 0; for (const k in G) s += G[k]; let v = r() * s; for (const k in G) if ((v -= G[k]) < 0) return k; return Object.keys(G)[0]; };
SO.SOHLEN = [
  { n: 'Erste Sohle', sterne: 0, preis: 20, gas: 4, dick: [.5, .92], stueck: 5, pool: { kohle: 5, knochen: 3, schwefel: 3, eisen: 3 }, art: ['Grubling'], lv: 14, info: 'Hier haben schon die Großväter gegraben. Sie liegen auch noch da.' },
  { n: 'Zweite Sohle', sterne: 3, preis: 35, gas: 5, dick: [.38, .84], stueck: 6, pool: { kohle: 3, knochen: 2, schwefel: 3, eisen: 4, silber: 3 }, art: ['Grubling', 'Russfink'], lv: 22, info: 'Es ist wärmer. Das Lachen hört hier auf, das Husten fängt an.' },
  { n: 'Dritte Sohle', sterne: 4, preis: 65, gas: 6, dick: [.28, .74], stueck: 6, pool: { eisen: 3, schwefel: 2, knochen: 2, silber: 4, kristall: 2 }, art: ['Grubling', 'Russfink', 'Lavaschneck'], lv: 30, info: 'Die Wände schwitzen. Man sollte nicht fragen, was.' },
  { n: 'Unter der letzten Sohle', sterne: 5, preis: 110, gas: 7, dick: [.2, .64], stueck: 6, pool: { silber: 4, eisen: 2, kristall: 3, rubin: 1.6 }, art: ['Schachtwuehler', 'Russfink', 'Runengolem'], lv: 38, info: 'Dieser Gang steht auf keinem Plan. Irgendjemand hat trotzdem gefegt.' }
];
/* Form und Menge je Fund: [Breite, Höhe], Stückzahl von–bis */
const FORM = { kohle: [[2, 1], 2, 3], knochen: [[1, 1], 1, 2], schwefel: [[1, 1], 1, 3], eisen: [[1, 2], 1, 2], silber: [[1, 1], 1, 1], kristall: [[2, 2], 1, 1], rubin: [[1, 1], 1, 1], marke: [[1, 1], 1, 1] };
SO.nah = i => { const x = i % B, y = i / B | 0, L = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < B && y + b >= 0 && y + b < H) L.push(i + a + b * B); return L; };
SO.neu = (sohle, o = {}, r = Math.random) => {
  const Q = SO.SOHLEN[sohle], S = { sohle, d: [], g: Array(N).fill(0), w: Array(N).fill(-1), m: Array(N).fill(0), L: [], last: 0, vogel: o.vogel ?? 1, tot: 0, knall: 0, gas: Q.gas, gelegt: 0, ende: null };
  for (let i = 0; i < N; i++) { const v = r(); S.d.push(v < Q.dick[0] ? 1 : v < Q.dick[1] ? 2 : 3); }
  const lege = k => { const [[a, b], v, n] = FORM[k], dreh = r() < .5, W = dreh ? b : a, T = dreh ? a : b; for (let t = 0; t < 80; t++) { const x = ganz(r, 0, B - W), y = ganz(r, 0, H - T), Z = []; for (let i = 0; i < W; i++) for (let j = 0; j < T; j++) Z.push(x + i + (y + j) * B); if (Z.some(i => S.w[i] >= 0)) continue; Z.forEach(i => { S.w[i] = S.L.length; }); S.L.push({ k, n: ganz(r, v, n), z: Z, da: 0 }); return; } };
  if (o.marke) lege('marke'); for (let i = 0; i < Q.stueck; i++) lege(nimm(r, Q.pool)); return S;
};
/* Das Gas wird erst beim ersten Schlag verteilt, damit niemand sofort in die Luft fliegt */
const legeGas = (S, i, r) => { S.gelegt = 1; const nie = new Set([i, ...SO.nah(i)]); let n = 0; for (let t = 0; t < 900 && n < S.gas; t++) { const j = ganz(r, 0, N - 1); if (nie.has(j) || S.g[j]) continue; S.g[j] = 1; n++; } S.gas = n; };
SO.husten = (S, i) => SO.nah(i).filter(j => S.g[j] === 1).length;
/* Durch die letzte Schicht schimmert schon, ob etwas darunterliegt */
SO.schimmer = (S, i) => S.d[i] === 1 && S.w[i] >= 0 ? S.L[S.w[i]].k : null;
const plus = i => { const x = i % B, y = i / B | 0; return [x > 0 && i - 1, x < B - 1 && i + 1, y > 0 && i - B, y < H - 1 && i + B].filter(q => q !== false); };
SO.trifft = (i, art) => art === 'hacke' ? [i, ...plus(i)] : [i];
const LAST = { meissel: 2, hacke: 5, vogel: 3, gas: 20 };
const pruef = (S, ev) => { for (const f of S.L) if (!f.da && f.z.every(j => !S.d[j])) { f.da = 1; ev.push({ t: 'fund', k: f.k, n: f.n, z: f.z }); } if (S.last >= 100) { S.last = 100; S.ende = 'einsturz'; ev.push({ t: 'einsturz' }); } else if (S.L.every(f => f.da)) { S.ende = 'leer'; ev.push({ t: 'leer' }); } return ev; };
const knall = (S, i, ev) => { S.g[i] = 2; S.knall++; S.last += LAST.gas; const Z = SO.nah(i).filter(j => S.d[j] > 0 && S.g[j] !== 1); for (const j of Z) S.d[j]--; ev.push({ t: 'gas', i, z: Z }); };
/* Ein Schlag. art: 'meissel' (eine Platte, eine Schicht) oder 'hacke' (Kreuz, in der Mitte zwei Schichten) → Ereignisse */
SO.schlag = (S, i, art, r = Math.random) => {
  const ev = []; if (S.ende || !(i >= 0 && i < N)) return ev; const Z = SO.trifft(i, art).filter(j => S.d[j] > 0 && S.m[j] !== 1); if (!Z.length) return ev; if (!S.gelegt) legeGas(S, i, r);
  S.last += LAST[art]; ev.push({ t: 'schlag', i, art, z: Z }); for (const j of Z) S.d[j] = Math.max(0, S.d[j] - (art === 'hacke' && j === i ? 2 : 1)); for (const j of Z) if (!S.d[j] && S.g[j] === 1) knall(S, j, ev); return pruef(S, ev);
};
/* Den Vogel vorschicken: Er findet Gas auf einer verdeckten Platte. Überleben tut er es dann nicht */
SO.vorschicken = (S, i, r = Math.random) => {
  const ev = []; if (S.ende || S.vogel < 1 || !S.d[i] || S.m[i]) return ev; if (!S.gelegt) legeGas(S, i, r); S.last += LAST.vogel; if (S.g[i] === 1) { S.g[i] = 0; S.vogel--; S.tot++; S.m[i] = 2; ev.push({ t: 'vogeltot', i }); } else { S.m[i] = 2; ev.push({ t: 'vogelgut', i }); } return pruef(S, ev);
};
/* Fähnchen: nur eine Notiz */
SO.fahne = (S, i) => { if (!S.ende && S.d[i] && S.m[i] !== 2) { S.m[i] = S.m[i] ? 0 : 1; return true; } return false; };
/* Beute: bei Einsturz bleibt die Hälfte. Marken gehen nie verloren */
SO.beute = S => { const o = {}; for (const f of S.L) if (f.da) o[f.k] = (o[f.k] || 0) + f.n; if (S.ende === 'einsturz') for (const k in o) if (k !== 'marke') { o[k] = Math.floor(o[k] / 2); if (!o[k]) delete o[k]; } return o; };

/* ---------- Gedinge: drei Aufträge am Tag, für alle gleich ---------- */
SO.gedinge = (tag, sterne = 5) => { let z = tag * 7919 + 413; const r = () => PB.los(z++), P = SO.ERZE.filter(k => SO.SOHLEN.some(q => q.sterne <= sterne && q.pool[k])), L = []; while (L.length < 3 && P.length) { const k = P.splice(Math.floor(r() * P.length), 1)[0], w = DINGE[k].wert, n = Math.max(1, Math.min(6, Math.round((34 + r() * 40) / w))); L.push({ k, n, lohn: Math.round((n * w * 1.9 + 18) / 5) * 5 }); } return L; };
/* Gegner der Geschichte, l = mittlere Stufe des Teams */
PB.KAMPF9 = {
  sport: l => [PB.neu('Schachtwuehler', l + 1, { anh: 'stachel' }), PB.neu('Russfink', l, { anh: 'klopf' }), PB.neu('Grubling', l)],
  mitBerta: l => [PB.neu('Schachtwuehler', l, { anh: 'magnet' }), PB.neu('Grubenvogt', l - 1, { anh: 'wetz' }), PB.neu('Grubling', Math.max(3, l - 3), { anh: 'stachel' })],
  allein: l => [PB.neu('Schachtwuehler', l + 2, { anh: 'magnet' }), PB.neu('Grubenvogt', l + 1, { anh: 'wetz' }), PB.neu('Glutpanzer', Math.max(5, l - 5))],
  herbert: l => { const m = PB.neu('Grubenvogt', Math.max(12, l), { name: 'Herbert, Nr. 42', bonus: .14, anh: 'marke' }); m.kp = m.max.kp = Math.round(m.max.kp * 3.5); m.mp = m.max.mp = m.max.mp * 2; return [m]; }
};
})();
