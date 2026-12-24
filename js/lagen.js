/* Pawbound – Kampflagen: wilde Kämpfe beginnen nicht immer gleich, und Wächter ändern sich, wenn es ihnen schlecht geht. Nur Regeln, ohne Grafik */
(() => {
'use strict';
const PB = globalThis.PB, RG = PB.regeln, { ARTEN } = PB, hat = (o, k) => Object.hasOwn(o, k || ''), W = () => Math.random();

/* ---------- Lagen wilder Kämpfe ----------
   xp: Zuschlag auf die Erfahrung · sag: Zeile zum Auftakt · info: was man wissen muss, steht in der ersten Runde */
const LAGE = RG.LAGE = {
  hinterhalt: { n: 'Hinterhalt', xp: .2, sag: 'Hinterhalt! Sie haben auf euch gewartet.', info: 'Hinterhalt: In dieser Runde sind sie zuerst dran. Schützen hilft.' },
  rudel: { n: 'Rudel', xp: .25, sag: 'Ein Rudel. Vorn steht eins, das keine Angst mehr kennt.', info: 'Solange das Leittier steht, schlagen die anderen härter zu. Fällt es, geraten sie in Panik.' },
  ruf: { n: 'Hilferuf', xp: .1, sag: 'Es holt tief Luft. Es ist nicht allein hier draußen.', info: 'Es ruft gleich Verstärkung. Bring es vorher zum Taumeln oder zu Fall.' },
  dieb: { n: 'Grabräuber', xp: .1, sag: 'Es trägt etwas im Maul. Das gehört jemandem, der es nicht mehr braucht.', info: 'Es hat Beute und will nach der nächsten Runde weg. Beeilt euch.' },
  fluch: { n: 'Verflucht', xp: .4, sag: 'Etwas stimmt nicht damit. Es wirft den falschen Schatten.', info: 'Wer es erschlägt, erbt den Fluch. Licht, Reaktionen, Bundkraft oder Freundschaft lösen ihn.' }
};
/* Merkmale einzelner Gegner in einer Lage: Schild unter dem Namen */
RG.MERKMAL = { leit: 'Leittier', dieb: 'Beute', fluch: 'Verflucht' };
/* n: Zahl der Gegner · wir: eigene Kämpfer · alarm: es hat euch verfolgt · nacht: 0 oder 1 */
RG.lageWahl = ({ n, wir, siege, alarm, nacht = 0 }, r = W) => {
  if (siege < 4 || wir < 2 || r() > .24 + nacht * .1) return null;
  const T = [['hinterhalt', alarm ? 3 : nacht ? 2 : .6], ['rudel', n > 1 ? 4 : 0], ['ruf', n < wir && n < 3 ? 2.4 : 0], ['dieb', n === 1 ? 1.4 : 0], ['fluch', n < 3 ? 1.5 + nacht : 0]]; let x = r() * T.reduce((s, q) => s + q[1], 0);
  for (const [k, w] of T) if ((x -= w) < 0) return k; return null;
};
const staerker = (u, kp, kraft = 1) => { u.kp = Math.max(1, Math.round(u.kp * kp)); u.m.max.kp = Math.round(u.m.max.kp * kp); u.m.ang = Math.round(u.m.ang * kraft); u.m.wei = Math.round(u.m.wei * kraft); };
/* Vor der ersten Planung: Lage auf den Kampf anwenden */
RG.lageAn = (S, k) => {
  const G = S.E.filter(u => u.seite === 1); if (S.typ !== 'wild' || !hat(LAGE, k) || !G.length || G.some(u => u.zug || ARTEN[u.m.art].boss) || k === 'rudel' && G.length < 2) return; S.lage = k; const a = G[0];
  if (k === 'hinterhalt') for (const u of G) staerker(u, 1.2);
  if (k === 'rudel') { a.leit = 1; staerker(a, 1.5); }
  if (k === 'ruf') staerker(a, 1.55);
  if (k === 'dieb') { a.dieb = 1; staerker(a, 2.1, .85); }
  if (k === 'fluch') { a.fluch = 1; staerker(a, 1.9, 1.1); }
};
const leitet = S => S.E.find(u => u.leit && u.kp > 0 && !u.weg);
/* Beim Planen: Rufen und Abhauen sind Züge wie jeder andere. Man sieht sie vorher und kann sie verhindern */
RG.lagePlan = (S, u) => {
  if (S.lage === 'ruf' && !S.gerufen && S.runde < 3 && u === S.E.find(q => q.seite === 1 && q.kp > 0 && !q.weg)) return { art: 'ruf' };
  if (u.dieb && S.runde >= 2) return { art: 'weg' }; return null;
};
RG.lagePlanen = S => { const l = S.lage === 'rudel' && leitet(S); if (l) for (const u of RG.lebt(S, 1)) if (u !== l) u.st.mut = Math.max(u.st.mut || 0, 1); };
/* Wann ist ein Sonderzug dran? Hinterhalt: alle Gegner zuerst. Wer flieht, tut es zuletzt */
RG.lageTempo = (S, u, a) => (S.lage === 'hinterhalt' && S.runde === 1 && u.seite === 1 ? 2e4 : 0) + (a.art === 'weg' ? S.kipp ? 1e5 : -1e5 : 0);
const einer = (S, art, lv, zug) => { const i = S.E.filter(u => u.seite === 1).length; if (S.E.length >= 9 || i > 8) return null; const u = RG.einheit(PB.neu(art, Math.max(1, lv)), 1, 9, i); if (zug) u.zug = zug; u.neu = 1; u.deck = u.dmax = RG.deckung(S, u); S.E.push(u); return u; };
RG.lageZug = (S, u, a, ev, stand) => {
  if (a.art === 'ruf') { S.gerufen = 1; const n = einer(S, u.m.art, u.m.lv - 1); ev.push({ t: 'ruf', u: u.u, ...(n ? { z: n.u } : {}) }); }
  else if (a.art === 'weg') { u.weg = 1; u.flucht = 1; ev.push({ t: 'entwischt', u: u.u }); }
};
/* Nach jeder Handlung: Ist das Leittier gefallen, setzen die anderen einmal aus */
RG.lageNach = (S, ev, stand) => {
  const l = S.E.find(u => u.leit && !u.panik && (u.kp <= 0 || u.weg)); if (!l) return; l.panik = 1; const L = []; for (const u of RG.lebt(S, 1)) { delete u.st.mut; u.st.schwach = 3; if (!u.bruch) { u.bruch = 1; u.deck = 0; } L.push({ ...stand(u), bruch: 1 }); } if (L.length) ev.push({ t: 'panik', u: l.u, L });
};
/* Der Fluch geht auf den über, der zuschlägt. Licht löst ihn */
RG.lageTod = (S, u, z, el, ev, stand) => {
  if (!z.fluch || z.kp > 0 || z.los) return; z.los = 1; if (el === 'Licht') { ev.push({ t: 'fluch', u: u.u, z: z.u, gut: 1, st: { ...u.st }, kp: u.kp }); return; }
  const d = Math.min(u.kp - 1, Math.round(u.m.max.kp * .16)); if (d > 0) u.kp -= d; u.st.schwach = 3; ev.push({ t: 'fluch', z: z.u, ...stand(u), d: Math.max(0, d) });
};
RG.lageLohn = S => ({ xp: 1 + (hat(LAGE, S.lage) ? LAGE[S.lage].xp : 0), taler: S.E.reduce((s, u) => s + (u.dieb && u.kp <= 0 ? 45 + u.m.lv * 9 : 0), 0) });

/* ---------- Wächter in Not ----------
   ab: Anteil der KP, unter dem es losgeht · tut ändert den Kampf und gibt die Betroffenen zurück. H: { S, u, stand, wir, sie, status, treffe, dazu } */
RG.PHASEN = {
  Daemmerhirsch: [{ ab: .5, n: 'Das Kalb ruft', text: 'Der Dämmerhirsch schreit wie ein Kind. Aus dem Gras antwortet etwas.', tut: H => { H.dazu('Siechhase', 2); return []; } }],
  Glutpanzer: [{ ab: .5, n: 'Der Panzer platzt', text: 'Der Panzer reißt auf. Darunter ist alles weich. Und sehr heiß.', tut: H => { H.u.m.abw = Math.round(H.u.m.abw * .72); H.u.m.ang = Math.round(H.u.m.ang * 1.1); return H.wir().map(z => H.treffe(z, .1)); } }],
  Korallkrake: [{ ab: .5, n: 'Elf Matrosen', text: 'Er zählt noch einmal nach. Einer fehlt. Er nimmt sich einen von euch.', tut: H => { const z = H.wir().sort((a, b) => Math.max(b.m.ang, b.m.wei) - Math.max(a.m.ang, a.m.wei))[0]; if (!z) return []; z.st.schwach = 3; return [H.treffe(z, .18)]; } }],
  Frostmaehne: [{ ab: .5, n: 'Weißer Sturm', text: 'Der Sturm dreht. Wer rennt, kommt nicht vom Fleck. Ab jetzt sind die Langsamen zuerst dran.', tut: H => { H.S.sturm = 1; return []; } }],
  Umbraxis: [{ ab: .55, n: 'Es war einmal', text: 'Umbraxis frisst eine Erinnerung. Ihr wisst nicht mehr, welche.', tut: H => H.wir().map(z => { const p = Math.round(z.mp * .3); z.mp -= p; return { ...H.stand(z), wort: `−${p} MP` }; }) },
    { ab: .25, n: 'Krümel', text: 'Jemand ruft: „Krümel?“ Umbraxis hält inne. Er kennt den Namen.', tut: H => { H.u.m.ang = Math.round(H.u.m.ang * .8); H.u.m.wei = Math.round(H.u.m.wei * .8); H.u.bruch = 1; H.u.deck = 0; return [{ ...H.stand(H.u), wort: 'Erinnert sich' }]; } }],
  Direktor: [{ ab: .5, n: 'Notventil', text: 'Sein Herz pfeift. Er dreht es weiter auf. Dampf für alle.', tut: H => { H.u.st.mut = 3; return H.wir().map(z => { const r = H.treffe(z, .06); if (z.kp > 0) z.st.brand = 2; return { ...r, st: { ...z.st } }; }); } }],
  MutterWinter: [{ ab: .5, n: 'Unter dem Rock', text: '„Kommt raus, Kinder. Wir haben Besuch.“', tut: H => { H.dazu('Frostleiche', 15); return []; } }],
  Klatschkoloss: [{ ab: .5, n: 'Zugabe', text: 'Niemand hat Zugabe gerufen. Er spielt sie trotzdem.', tut: H => { const h = Math.round(H.u.m.max.kp * .1); H.u.kp += h; H.u.st.mut = 3; return [{ ...H.stand(H.u), h }]; } }],
  Eisenstuhl: [{ ab: .5, n: 'Enteignung', text: 'Eure Bundkraft ist ab sofort Staatseigentum. Der Bescheid folgt.', tut: H => { H.S.bund = [0, 0]; H.u.st.panzer = 3; H.u.st.mut = 3; return [{ ...H.stand(H.u), wort: 'Panzer' }]; } }],
  Dauergrinser: [{ ab: .6, n: 'Alle lachen', text: '„Lacht!“ Und ihr lacht. Es tut weh.', tut: H => H.wir().map(z => { delete z.st.mut; delete z.st.panzer; z.st.gift = 2; return { ...H.stand(z), wort: 'Lacht' }; }) },
    { ab: .28, n: 'Das Lächeln reißt', text: 'Das Lächeln reißt ein. Dahinter ist nichts, was lächelt.', tut: H => { H.u.m.ang = Math.round(H.u.m.ang * 1.12); H.u.bruch = 1; H.u.deck = 0; return [{ ...H.stand(H.u), wort: 'Offen' }]; } }]
};
/* Am Ende der Runde. Je Runde höchstens eine Wandlung */
RG.phase = (S, ev, stand) => {
  for (const u of RG.lebt(S, 1)) {
    const P = hat(RG.PHASEN, u.m.art) && RG.PHASEN[u.m.art], n = u.ph || 0, p = P && P[n]; if (!p || u.kp > u.m.max.kp * p.ab) continue; u.ph = n + 1; const neu = [];
    const H = { S, u, stand, wir: () => RG.lebt(S, 0), treffe: (z, k) => { const d = Math.max(0, Math.min(z.kp - 1, Math.round(z.m.max.kp * k * (z.schutz ? .5 : 1)))); z.kp -= d; return { ...stand(z), d }; }, dazu: (art, lv) => { const q = einer(S, art, lv); if (q) neu.push(q.u); } };
    const L = p.tut(H); ev.push({ t: 'phase', n: u.ph, art: u.m.art, ...stand(u), L, neu });
  }
};
})();
