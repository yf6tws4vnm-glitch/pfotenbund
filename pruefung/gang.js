// Aufruf: jsc pruefung/gang.js – Laufen: Fuß haftet am Boden, Bahn ohne Sprünge, Gelenkrechnung, Gangarten; Schleichen: Hörweite, Überrumpeln, Stick und Taste
globalThis.window = globalThis; globalThis.setTimeout = globalThis.setTimeout || (() => 0); load('js/daten.js');
let n = 0, f = 0; const ok = (b, t) => { n++; if (!b) { f++; if (f < 25) print('FEHLER ' + t); } }, nah = (a, b, e) => Math.abs(a - b) <= e;
PB.lerp = (a, b, t) => a + (b - a) * t; PB.sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const q = readFile('js/gang.js'), j = q.indexOf('/* Stellung der Hüfte'), ende = j > 0 ? j : q.indexOf('\nconst lage'); const kopf = q.slice(0, ende > 0 ? ende : q.indexOf('\nfunction lage'));
(0, eval)(kopf + '\n})();'); const G = PB.gang;
let schlupf = 0, sprung = 0, tief = 0;
for (const vier of [false, true]) for (const L of [.2, .45, .8, 1.3]) for (let v = .3; v <= 11; v += .35) {
  const g = G.art(v, L, vier), wo = `${vier ? 'vier' : 'zwei'} L${L} v${v.toFixed(2)}`; ok(g.d > .2 && g.d < .7 && g.X > 0 && g.f > 0 && isFinite(g.f), 'Gangart ' + wo); ok(nah(g.f * g.X / g.d, v, 1e-9), 'Schrittlänge passt zum Tempo ' + wo);
  /* In der Standphase wandert der Fuß mit Laufgeschwindigkeit nach hinten. Ausgenommen sind Aufsetzen und Abrollen */
  const vor = vier ? .5 : .45; for (let p = g.d * .3; p < g.d * .55; p += g.d * .05) { const a = G.bahn(p, g, L, vier, vor), b = G.bahn(p + .001, g, L, vier, vor); schlupf = Math.max(schlupf, Math.abs(-(b[0] - a[0]) / .001 * g.f / v - 1)); }
  let alt = G.bahn(.9999, g, L, vier, vor); for (let i = 0; i <= 400; i++) { const b = G.bahn(Math.min(.99999, i / 400), g, L, vier, vor), w = Math.hypot(b[0] - alt[0], b[1] - alt[1]) / L; if (i) sprung = Math.max(sprung, w); else ok(w < .03, 'Bahn schließt nicht ' + wo + ' ' + w.toFixed(3)); tief = Math.min(tief, b[1] / L); ok(b.every(isFinite), 'Zahl ' + wo); alt = b; }
}
ok(schlupf < .02, 'Fuß rutscht: ' + schlupf); ok(sprung < .06, 'Bahn springt: ' + sprung); ok(tief > -.02, 'Fuß im Boden: ' + tief);
/* Gang wechselt in der richtigen Reihenfolge und ohne Rücksprung */
for (const vier of [false, true]) { let k = 0, z = 0; for (let v = 0; v < 12; v += .1) { const g = G.art(v, .8, vier); ok(g.k >= k - 1e-9 && g.q >= z - 1e-9, 'Gangart springt zurück'); k = g.k; z = g.q; } ok(k === 1 && z > .95, 'Rennen wird nie erreicht'); }
/* Zweigelenk trifft jedes erreichbare Ziel */
for (const r of [1, -1]) for (let y = -.95; y < -.2; y += .05) for (let z = -.4; z <= .4; z += .1) { const d = Math.hypot(y, z); if (d > .985 || d < .1) continue; const [a, b] = G.beugen(.52, .47, y, z, r), Y = -.52 * Math.cos(a) - .47 * Math.cos(b), Z = .52 * Math.sin(a) + .47 * Math.sin(b); ok(nah(Y, y, .002) && nah(Z, z, .002), `Ziel ${y.toFixed(2)}/${z.toFixed(2)} → ${Y.toFixed(3)}/${Z.toFixed(3)}`); }
for (const [y, z] of [[0, 0], [-5, 0], [0, 5]]) ok(G.beugen(.5, .5, y, z, 1).every(isFinite), 'Ziel außer Reichweite');

/* ---------- Schleichen ---------- */
load('js/schleichen.js'); const S = PB.schleichen, W = o => S.weite(o), PI = Math.PI;
ok(W({}) === 6.5 && W({ scheu: 1 }) === 3.4 && W({ scheu: 1, renn: 1 }) === 9 && W({ schlaf: 1 }) === 1.5 && W({ schlaf: 1, renn: 1 }) === 4.4, 'Ohne Schleichen bleibt alles wie früher');
ok(W({ leise: 1, win: 0 }) < 4 && W({ leise: 1, win: 0 }) > 2.5, 'vorn'); for (const a of ['gras', 'weg', 'schnee']) ok(W({ leise: 1, win: PI, laut: S.LAUT[a] }) < 1.35, a + ': von hinten kommt man bis zum Anfassen heran'); for (const a of ['nass', 'holz']) ok(W({ leise: 1, win: PI, laut: S.LAUT[a] }) > 1.35, a + ' verrät dich');
ok(W({ leise: 1, schlaf: 1, laut: 1.4 }) < 1.35, 'Schlafende weckt man leise nicht'); let v0 = 99; for (let w = 0; w <= PI; w += .05) { const x = W({ leise: 1, win: w }); ok(x <= v0 + 1e-9, 'Hörweite wächst nach hinten'); v0 = x; } ok(nah(W({ kleid: .2 }), 5.2, 1e-9), 'Kleidung');
ok(S.trifft({ leise: 1, schlaf: 1, win: 0 }) && S.trifft({ leise: 1, win: 3 }) && !S.trifft({ leise: 1, win: .3 }) && !S.trifft({ leise: 1, alarm: 1, win: 3 }) && !S.trifft({ leise: 0, schlaf: 1, win: 3 }), 'Wann es ein Überfall ist');
for (const max of [1, 3, 40, 999]) { const [m] = S.schwaeche([{ kp: max, max: { kp: max } }]); ok(m.kp >= 1 && m.kp <= Math.max(1, Math.round(max * .75)), 'Schwächen'); } ok(S.schwaeche([{ kp: 5, max: { kp: 100 } }])[0].kp === 5, 'Schwächen heilt nicht');
const lauf = (l, zeit, renn = false, geht = true) => { let a; for (let t = 0; t < zeit; t += 1 / 60) a = S.pruef(1 / 60, l, renn, geht); return a; };
ok(!lauf(1, .5) && !lauf(.4, .1) && lauf(.4, .5), 'leichter Stick'); ok(!lauf(1, .4), 'voller Stick beendet'); lauf(.4, .5); ok(lauf(0, .5) && !lauf(0, 4), 'stehen bleiben'); S.fest = true; ok(lauf(1, 1) && lauf(0, 9), 'Taste hält'); ok(!lauf(1, .1, true) && !S.fest, 'Rennen beendet'); S.fest = true; ok(!lauf(1, .1, false, false), 'Beim Reiten nicht');
S.fest = false; for (let l = .1; l <= 1; l += .1) ok(S.tempo(l) <= 2.15 && S.tempo(l) > 0, 'Tempo');
print(f ? f + ' Fehler' : `Gang und Schleichen in Ordnung: ${n} Prüfungen, Schlupf ${(schlupf * 100).toFixed(2)} %`); if (f) quit(1);
