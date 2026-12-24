// Aufruf: jsc pruefung/kleidung.js – Kleidung: Listen vollständig, alles erreichbar, Spielstand sauber, Rabatt ohne Gewinn beim Wiederverkauf
globalThis.window = globalThis; for (const f of ['daten', 'sammlung', 'legenden', 'stollen', 'reaktion', 'regeln', 'taktik', 'schrecken', 'neuland', 'kleintiere', 'schurken', 'attacken', 'beute']) load('js/' + f + '.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; print('FEHLER ' + t); } }, gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* Attrappen für alles, was zeichnet: Hier zählen nur Daten und Regeln */
const stumm = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : stumm(), apply: () => stumm(), construct: () => stumm() });
const q = readFile('js/bauten.js'), i = q.indexOf('PB.PLAETZE = {'), j = q.indexOf('PB.baueBauten'); if (!PB.PLAETZE) new Function('PB', 'zu', q.slice(i, j))(PB, (x, z, a, b) => Math.atan2(a - x, b - z));
globalThis.THREE = stumm(); for (const k of ['F', 'bild', 'TRACHT', 'sstep', 'mische']) PB[k] = PB[k] || stumm(); PB.KOPFTRACHT = PB.KOPFTRACHT || {}; PB.ui = PB.ui || stumm(); PB.bh = PB.bh || stumm(); PB.BAUTEN = PB.BAUTEN || {}; PB.LEUTE = PB.LEUTE || {};
/* Diese Orte entstehen erst in Dateien, die zeichnen. Hier reicht ihr Name */
for (const id of ['dorf', 'unterlinden', 'kielholm', 'schlacke']) PB.INSELN[id] = PB.INSELN[id] || { n: id };
for (const id of Object.keys(PB.INSELN)) PB.PLAETZE[id] = PB.PLAETZE[id] || [];
PB.abenteuer = { neu: () => ({}), ganz: () => {}, baue() {}, raeume() {}, tick() {} };
load('js/kleidung.js'); load('js/schrank.js');
const KL = PB.kleider, K = PB.KLEIDUNG, RG = PB.regeln, AB = PB.abenteuer, { KLEIDGRUND: G, KLEIDFARBE: C, KLEIDPLATZ: P, GARNITUR, INSELN } = PB;
/* Daten */
ok(gleich(Object.keys(K).sort(), Object.keys(G).sort()) && gleich(Object.keys(K).sort(), Object.keys(P).sort()) && gleich(Object.keys(K).sort(), Object.keys(C).sort()), 'Plätze stimmen überein');
const namen = {}; for (const d of KL.ALLE) { const t = d.p + ':' + d.id; ok(d.n && d.info, 'Text fehlt ' + t); ok(!/undefined|NaN/.test(d.n + d.info + KL.text(d.wirk) + KL.wo(d)) && KL.wo(d), 'Anzeige ' + t); if (d.id !== 'ohne') { ok(!namen[d.n], 'Name doppelt ' + d.n); namen[d.n] = 1; }
  const wege = [d.start, d.wo, d.fund, d.troph, d.schurke].filter(Boolean).length; ok(wege === 1, `${t}: ${wege} Bezugswege`); if (d.wo) ok(d.preis > 0 && (KL.SHOP[d.wo] || PB.HAENDLER[d.wo]), t + ' ohne Laden oder Preis'); if (d.fund) ok(INSELN[d.fund[0]]?.truhen?.[d.fund[1]], t + ' Truhe fehlt'); if (d.troph) ok(INSELN[d.troph]?.bossArt, t + ' Wächter fehlt'); if (d.schurke) ok(d.schurke <= PB.SCHURKENREIHE.length, t + ' Vereine'); if (d.ab) ok(d.ab <= 5, t + ' Sterne'); for (const w in d.wirk || {}) ok(KL.ART[w] && d.wirk[w] > 0 && d.wirk[w] <= KL.ART[w][2], t + ' Wirkung ' + w); }
for (const p in G) ok(K[p][G[p]]?.start, 'Grundkleidung nicht von Anfang an: ' + p);
for (const g of Object.values(GARNITUR)) { ok(g.n && g.info && g.wirk, 'Garnitur ' + g.n); for (const [p, id] of Object.entries(g.teile)) ok(K[p]?.[id], `Garnitur ${g.n}: ${p}:${id}`); ok(KL.garnitur({ ...g.teile }).includes(g), 'Garnitur wird erkannt: ' + g.n); }
for (const id in KL.SHOP) { ok(KL.ware(id).length >= 3, 'Laden fast leer: ' + id); ok(KL.SHOP[id].ort?.length === 3 && PB.PLAETZE[id].some(q => q[0] === 'schneiderei'), 'Laden ohne Ort: ' + id); ok(PB.LEUTE[KL.SHOP[id].n], 'Person fehlt: ' + KL.SHOP[id].n); } for (const id in PB.HAENDLER) if (!KL.SHOP[id]) ok(KL.ware(id).length >= 1, 'Händler ohne Kleidung: ' + id);
/* Spielstand */
ok(gleich(KL.sauber(null), {}) && gleich(KL.sauber([]), {}) && gleich(KL.sauber('x'), {}), 'Unsinn ergibt leeren Schrank'); const s1 = KL.sauber({ 'oben:weste': 2, 'oben:mantel': 1, 'oben:gibtsnicht': 1, constructor: 1, 'kopf:krone': 'ja' }); ok(gleich(s1, { 'kopf:krone': 1, 'oben:weste': 2 }) || gleich(s1, { 'oben:weste': 2, 'kopf:krone': 1 }), 'nur bekannte Stücke: ' + JSON.stringify(s1)); ok(gleich(KL.sauber(s1), s1), 'Säubern ist stabil');
const alt = {}; AB.ganz(alt, {}); ok(gleich(alt.kleider, {}), 'alter Stand bekommt leeren Schrank'); ok(gleich(AB.neu().kleider, {}), 'neuer Stand');
const a0 = RG.sauberAvatar(PB.AVATAR); ok(gleich(RG.sauberAvatar(a0), a0) && !('oben' in a0), 'alte Figur unverändert'); const a1 = RG.sauberAvatar({ ...PB.AVATAR, oben: 'weste', unten: 'boese', schuhf: '#112233', handf: 'rot', ruecken: 'constructor' }); ok(a1.oben === 'weste' && !a1.unten && a1.schuhf === '#112233' && !a1.handf && !a1.ruecken, 'Figur wird gesäubert: ' + JSON.stringify(a1));
/* Vergabe rückwirkend und genau einmal */
const stand = () => ({ taler: 0, truhen: {}, besiegt: {}, schurken: PB.schurken.neu(), kleider: {}, avatar: { ...PB.AVATAR } }); let s = PB.stand = stand(); globalThis.setTimeout = () => 0; globalThis.clearTimeout = () => {}; ok(KL.pruefe().length === 0, 'nichts geschafft, nichts bekommen');
for (const id in INSELN) { s.truhen[id] = (INSELN[id].truhen || []).map(() => 1); if (INSELN[id].bossArt) s.besiegt[INSELN[id].bossArt] = 1; } const N = KL.pruefe(); ok(N.length === KL.ALLE.filter(d => d.fund || d.troph).length, 'alle Funde und Trophäen vergeben: ' + N.length); ok(KL.pruefe().length === 0, 'keine doppelte Vergabe');
/* Wirkung und Preise */
let viel = 0; const Z = p => { const L = Object.keys(K[p]); return L[Math.random() * L.length | 0]; }; for (let k = 0; k < 6000; k++) { const a = Object.fromEntries(Object.keys(K).map(p => [p, Z(p)])), w = KL.wirk(a); for (const q in w) { ok(w[q] > 0 && w[q] <= KL.ART[q][2], 'Deckel ' + q); viel = Math.max(viel, w[q]); } } ok(viel > 0, 'Wirkung vorhanden');
const best = {}; for (const p in K) for (const id in K[p]) if (K[p][id].wirk?.rabatt > (K[p][best[p]]?.wirk?.rabatt || 0)) best[p] = id; PB.stand = { ...stand(), avatar: { ...PB.AVATAR, ...best } }; const r = KL.w('rabatt'); ok(r > 0 && r <= .15, 'Rabatt ' + r); for (const p of [1, 2, 9, 100, 999]) ok(KL.preis(p) >= 1 && KL.preis(p) <= p, 'Preis ' + p);
/* Kein Gewinn beim Weiterverkauf: billigster Einkauf mit bestem Rabatt gegen teuersten Verkauf */
const { DINGE } = PB, teuer = k => Math.max(DINGE[k].wert || 0, ...Object.values(PB.HAENDLER).filter(H => H.kauft.includes(k)).map(H => Math.round((DINGE[k].wert || 0) * H.faktor)));
for (const [id, H] of Object.entries(PB.HAENDLER)) for (const [k, fak] of H.waren) if (!k.startsWith('b:') && teuer(k)) { const ein = KL.preis(Math.max(1, Math.round(DINGE[k].preis * fak))); ok(ein >= teuer(k), `Gewinn mit ${k} aus ${id}: ein ${ein}, aus ${teuer(k)}`); }
for (const k in DINGE) if (DINGE[k].preis && teuer(k)) ok(KL.preis(DINGE[k].preis) >= teuer(k), `Gewinn mit ${k}: ein ${KL.preis(DINGE[k].preis)}, aus ${teuer(k)}`);
print(f ? `${f} von ${n} fehlgeschlagen` : `Kleidung in Ordnung: ${KL.ALLE.length} Stücke, ${n} Prüfungen, höchster Rabatt ${Math.round(r * 100)} %`);
if (globalThis.arguments?.includes('liste')) for (const id of [...Object.keys(KL.SHOP), ...Object.keys(PB.HAENDLER)]) print(id + ': ' + KL.ware(id).map(d => `${d.p}/${d.id} ${d.n} ${d.preis}${d.ab ? ' ab ' + d.ab : ''} [${KL.text(d.wirk)}]`).join(' | '));
