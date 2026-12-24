// Aufruf: jsc pruefung/bewegung.js – Bewegungen: jede Attacke hat je Körperbau eine Pose, Abläufe laufen vorwärts und enden in Ruhe, Winkel bleiben menschenmöglich, Launen und Satzgesten gibt es wirklich
globalThis.window = globalThis; globalThis.setTimeout = globalThis.setTimeout || (() => 0); load('js/daten.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; if (f < 25) print('FEHLER ' + t); } };
class V { set() { return this; } copy() { return this; } } globalThis.THREE = { Vector3: V, Quaternion: V, Euler: V, Matrix4: V }; globalThis.window.THREE = THREE;
PB.lerp ||= (a, b, t) => a + (b - a) * t; PB.sstep ||= (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
PB.Figur ||= class { setze() {} }; PB.gang ||= { steht: () => true }; (0, eval)(readFile('js/gebaerden.js')); const GB = PB.gebaerden;
const bein = kn => ({ bein: [{ n: 'beinL', kn: kn ? 'knieL' : null, L: .5, h: [.5, 0] }], arm: [], L: .5 }), fig = (gang, kn = true, art = 'x') => ({ art, R: { gang, gelenke: bein(kn) } });
/* Bilder der Attacken stehen als Text in attacken.js */
const T = readFile('js/attacken.js'), Q = new Set([...T.matchAll(/\|(klaue|biss|stich|klinge|wucht|hagel|sturz|fels|lava|saeule|ranken|welle|kristall|geister|wirbel|blaetter|nova|blitz|aura|kugel|strahl|wolke|ring)\b/g)].map(q => q[1])); ok(Q.size > 14, 'Attackenbilder gefunden: ' + Q.size);
const winkel = (P, wo) => { for (const Z of [P.B, P.P]) for (const k in Z) for (const w of Z[k]) ok(Number.isFinite(w) && Math.abs(w) < 3.3, `${wo}: ${k} dreht ${w}`); for (const k in P.K) ok(Number.isFinite(P.K[k]), `${wo}: ${k} ist keine Zahl`); };
const leer = P => !Object.keys(P.B).length && !Object.keys(P.P).length && Object.entries(P.K).every(([k, v]) => /^r[xyz]$/.test(k) ? Math.abs(v % (Math.PI * 2)) < 1e-6 : Math.abs(v) < 1e-6);
const lauf = (L, wo, ende = true) => { let alt = -1; for (const [t, p] of L) { ok(t > alt - 1e-9 && Number.isFinite(t), `${wo}: Zeit springt zurück (${alt} → ${t})`); alt = t; if (typeof p !== 'function') winkel(p, wo); } if (ende) ok(leer(L[L.length - 1][1]), wo + ' endet nicht in Ruhe'); return alt; };
for (const g of ['vier', 'zwei', 'schweb', 'huepf']) {
  ok(GB.HIEBE[g] && GB.WAHL[g], 'Körperbau ' + g); ok('' in GB.WAHL[g], g + ' ohne Auffangbewegung');
  for (const b of [...Q, 'unbekannt']) for (const kn of [true, false]) for (const nah of [true, false]) for (let i = 0; i < 4; i++) { const s = GB.stil(fig(g, kn), b, nah); ok(GB.HIEBE[g][s], `${g}: Bild ${b} → ${s} fehlt`); }
  for (const s in GB.HIEBE[g]) { const e = lauf(GB.ablauf(fig(g), s), `${g}.${s}`); ok(e > .3 && e < 2.4, `${g}.${s} dauert ${e.toFixed(2)} s`); }
  for (const s of [...GB.LAUNE[g], ...GB.KAMPFLAUNE[g]]) ok(GB.GESTEN[s] || s === 'putzen', `${g}: Laune ${s} fehlt`);
}
for (const s of [...GB.LAUNE.leute, ...GB.LAUNE.hock]) ok(GB.GESTEN[s] || s === 'putzen', `Laune ${s} fehlt`);
for (const s in GB.GESTEN) { const e = lauf(GB.GESTEN[s], 'Geste ' + s); ok(e > .3 && e < 6, `Geste ${s} dauert ${e} s`); }
for (const a in GB.BOSSART) { for (const s of GB.BOSSART[a]) lauf(GB.ablauf(fig('zwei', true, a), s), `${a}.${s}`); ok(GB.stil(fig('zwei', true, a), 'biss', true) === GB.BOSSART[a][0] && GB.stil(fig('zwei', true, a), 'nova', false) === GB.BOSSART[a][1], a + ' nutzt seine eigenen Bewegungen'); }
/* Zu jedem Satz gibt es eine Geste, die es wirklich gibt */
for (const s of ['Nein, danke.', 'Ja, gern.', 'Hallo du!', 'Was willst du?', 'Alle tot. Leider.', 'Tja …', 'Raus hier!', 'Ein Witz.', 'Der Regen fällt.', '']) for (const w of ['Nana Wolke', 'Balduin Applaus']) for (let i = 0; i < 12; i++) { const g = GB.zuSatz(w, s, i); ok(GB.GESTEN[g], `Satz „${s}“ → ${g} fehlt`); }
print(`${n} Prüfungen, ${f ? f + ' falsch' : 'alles richtig'}`); if (f) throw Error('nicht bestanden');
