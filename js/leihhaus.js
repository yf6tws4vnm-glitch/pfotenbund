/* Pawbound – Leihhaus der toten Tiere, die Regeln: sechs Leihtiere gleicher Stufe, drei Kämpfe, wechselnde Hausregeln.
   Eigene Stufen, Ausrüstung und Beutel zählen hier nicht. Nur Regeln, ohne Grafik. Der Ablauf steht in leihe.js */
(() => {
'use strict';
const PB = globalThis.PB, RG = PB.regeln, { ARTEN } = PB, LH = PB.leih = {};
LH.LV = 30; LH.KRAFT = 400; LH.REGAL = 6; LH.KAEMPFE = 3;
LH.RUNDE = ['Erste Mahnung', 'Zweite Mahnung', 'Vollstreckung'];

/* ---------- Hausregeln: gelten für beide Seiten gleich, je Kampf eine ---------- */
RG.HAUS = {
  umkehr: { n: 'Rückwärtsgang', z: 'uhr', i: 'Die Langsamsten sind zuerst dran. Tote haben es nicht eilig.' },
  glas: { n: 'Dünne Haut', z: 'schwerter', i: 'Jeder Treffer richtet 40 % mehr an. Bei allen. Hier ist nichts mehr richtig festgewachsen.' },
  zinsen: { n: 'Zinsen', z: 'taler', i: 'Nach jeder Runde verliert jedes Tier 8 % KP. Umbringen tun Zinsen niemanden. Das ist ja das Gemeine.' },
  frei: { n: 'Anschreiben lassen', z: 'buch', i: 'Fähigkeiten kosten keine MP. Bezahlt wird später. Von wem auch immer.' },
  still: { n: 'Totenstille', z: 'herz', i: 'Heilung wirkt nicht. Aufwecken geht. Das machen die hier ständig.' },
  erbe: { n: 'Erbschaft', z: 'schaedel', i: 'Fällt ein Tier, erben seine Freunde: Mut für drei Runden und 15 % KP. Trauer kommt später.' }
};
RG.GLAS = 1.4; RG.ZINS = .08; RG.ERBE = .15; RG.LEIHKP = 2.2;
LH.KEYS = Object.keys(RG.HAUS);

/* ---------- Die Kundschaft: lauter gewöhnliche Arten, auf gleiche Kraft gebracht ---------- */
/* Erst beim ersten Gebrauch zählen: Spätere Regionen bringen eigene Arten mit */
let arten = null; Object.defineProperty(LH, 'ARTEN', { get: () => arten ||= Object.values(ARTEN).filter(a => !a.boss && !a.legende && !a.tier && !a.koop && !a.eigen).map(a => a.id) });
LH.NAMEN = ['Krümel', 'Herr Pohl', 'Schnitzel', 'Oma Trudi', 'Mumpitz', 'Der Kurze', 'Wackel', 'Knopf', 'Frau Sülz', 'Nummer 9', 'Brösel', 'Pudding', 'Onkel Kurt', 'Das Dritte', 'Mops', 'Schorf', 'Fussel', 'Tante Gerda', 'Lümmel', 'Kalle Zwo', 'Hugo', 'Plunder', 'Rüdiger', 'Zipfel', 'Ohne Namen', 'Schlotter', 'Murks', 'Erna', 'Klecks', 'Der Neue'];
LH.TOD = ['Hat den Karren gehört. Hielt ihn für Musik.', 'Zu viel Kuchen. Bereut nichts.', 'Wurde „nur kurz“ vor die Tür gelassen.', 'Ist im Schlaf gestorben. Nicht im eigenen.', 'Wollte wissen, ob der Pilz essbar ist. War er. Einmal.', 'Hat gewonnen. Danach nicht mehr.', 'Fiel in den Brunnen. Der Brunnen klagt noch.', 'Vom Besitzer vergessen. Der Besitzer liegt nebenan.', 'Langeweile, sagt der Schein. Der Schein lügt.', 'Kam zurück, um die Rechnung zu bezahlen.', 'Ist über die eigene Beerdigung gestolpert.', 'Hatte neun Leben. Hat falsch gezählt.', 'Stand im Weg. Der Weg war stärker.', 'Todesursache: Dienstag.', 'Sollte ein Schal werden. Hat gebissen.', 'Wartet auf jemanden. Sag bitte nichts.', 'Hat dem Doktor vertraut.', 'Unterschrift unter dem falschen Vertrag.', 'War nur zu Besuch. Seit elf Jahren.', 'Wurde wiederbelebt. Dreimal. Mag es nicht mehr.'];

const zieh = (saat, k) => PB.los((saat >>> 0) % 1e6 * 13 + k * 97 + 5);
/* n verschiedene aus einer Liste. Aus derselben Zahl kommt auf beiden Geräten dasselbe */
const wahl = (L, n, saat, ok = () => true) => { const R = [...L], o = []; for (let i = 0; o.length < n && R.length; i++) { const x = R.splice(Math.floor(zieh(saat, i) * R.length), 1)[0]; if (ok(x, o)) o.push(x); } return o; };
const bunt = (a, o) => o.filter(b => ARTEN[b].el === ARTEN[a].el).length < 1;
/* Schwache Arten bekommen einen Zuschlag, bis alle ungefähr gleich viel können */
LH.tier = (art, id, name, { lv = LH.LV, plus = 0 } = {}) => { const k = PB.kraft(PB.neu(art, LH.LV)), b = Math.min(.45, Math.max(0, LH.KRAFT / k - 1)), m = PB.neu(art, lv, { bonus: Math.round((b + plus) * 100) / 100 }); m.id = id; m.name = name || ARTEN[art].n; return m; };
/* Sechs Leihtiere mit sechs verschiedenen Elementen */
LH.regal = saat => { const A = wahl(LH.ARTEN, LH.REGAL, saat, bunt), N = wahl(LH.NAMEN, LH.REGAL, saat + 311), T = wahl(LH.TOD, LH.REGAL, saat + 577); return A.map((a, i) => ({ ...LH.tier(a, 'l' + ((saat >>> 0) % 1e6).toString(36) + 'x' + i, N[i]), tod: T[i] })); };
LH.haus = saat => wahl(LH.KEYS, LH.KAEMPFE, saat + 1009);
/* Gegner je Kampf. Mit jedem Durchgang in Folge steigt die Stufe um eins, höchstens um sechs. Die Vollstreckung ist etwas zäher */
LH.stufe = serie => LH.LV - 1 + Math.min(6, Math.max(0, serie | 0));
LH.gegner = (saat, n, { koop = false, serie = 0 } = {}) => wahl(LH.ARTEN, koop ? 4 : 3, saat + 2003 * (n + 1), bunt).map((a, i) => LH.tier(a, 'g' + ((saat >>> 0) % 1e6).toString(36) + 'x' + n + i, '', { lv: LH.stufe(serie), plus: n === 2 ? .04 : 0 }));
/* Vor jedem Kampf ist alles wieder heil. Toter als tot wird hier niemand */
LH.heil = T => { for (const m of T) { m.kp = m.max.kp; m.mp = m.max.mp; } return T; };
/* Nach einem Sieg: eins der eigenen gegen eins der geschlagenen Tiere, wieder auf Leihstufe */
LH.tausche = (T, i, g, saat) => { const o = [...T], m = g && LH.tier(g.art, 't' + ((saat >>> 0) % 1e6).toString(36) + 'x' + i, g.name); if (!m || !o[i]) return o; o[i] = { ...m, tod: LH.TOD[Math.floor(zieh(saat, 40 + i) * LH.TOD.length)] }; return o; };
LH.kampf = ({ gruppen, gegner, haus }) => RG.neuerKampf({ typ: 'cup', gruppen, gegner, leih: 1, haus });

/* ---------- Schuldbuch: Stempel für Arten und Hausregeln, sonst nichts ---------- */
const ob = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, ganz = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0;
LH.sauber = q => { q = ob(q); const o = { kennt: q.kennt ? 1 : 0, n: ganz(q.n, 99999), zwei: ganz(q.zwei, 99999), serie: ganz(q.serie, 9999), best: ganz(q.best, 9999), art: {}, haus: {} }; for (const a of LH.ARTEN) { const n = ganz(ob(q.art)[a], 9999); if (n) o.art[a] = n; } for (const k of LH.KEYS) { const n = ganz(ob(q.haus)[k], 9999); if (n) o.haus[k] = n; } return o; };
/* Ein ganzer Durchgang ist geschafft. → was neu im Buch steht */
LH.stempel = (q, T, H, zwei) => { const neu = { art: [], haus: [], best: 0 }; for (const m of T) if (LH.ARTEN.includes(m.art)) { if (!q.art[m.art]) neu.art.push(m.art); q.art[m.art] = (q.art[m.art] || 0) + 1; } for (const k of H) { if (!q.haus[k]) neu.haus.push(k); q.haus[k] = (q.haus[k] || 0) + 1; } q.n++; if (zwei) q.zwei++; q.serie++; if (q.serie > q.best) { q.best = q.serie; neu.best = q.best; } return neu; };
LH.zahl = q => ({ art: Object.keys(q?.art || {}).length, von: LH.ARTEN.length, haus: Object.keys(q?.haus || {}).length, hausVon: LH.KEYS.length });
})();
