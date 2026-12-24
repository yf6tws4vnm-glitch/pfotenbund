/* Pfotenbund – Unterwegs: Reisende auf den Straßen, Schafe, Steppenläufer und einer, der nur nachts kommt */
(() => {
'use strict';
const T = THREE, PB = window.PB, U = PB.U, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), R = Math.random, SP = () => PB.spiel, aus = L => L[R() * L.length | 0];
const dreh = (a, z, k) => { let d = (z - a) % 6.2832; if (d > PI) d -= 6.2832; if (d < -PI) d += 6.2832; return a + d * Math.min(1, k); };
const L = (haut, haar, frisur, jacke, akzent, hose, auge) => ({ haut, haar, frisur, jacke, akzent, hose, auge });

/* w: welcher Weg der Insel, a–b: welcher Abschnitt davon. Nachts bleibt nur unterwegs, wer nachts: 1 hat. */
PB.REISENDE = {
  wiese: [
    { look: L('#e8b894', '#6a5a50', 'kurz', '#6a7a4a', '#c8a060', '#4a3e34', '#4a3a2a'), w: 0, a: 1, b: 5, ding: 'hacke', sagt: ['Schöne Wiese, was? Darunter liegt ein ganzes Regiment. Deshalb wächst hier alles so gut.', 'Mein Esel hat gestern aufgegeben. Zäh war er. Aber mit Rosmarin geht alles.', 'Früher kamen hier mehr Leute durch. Früher kamen auch mehr Leute an.'] },
    { look: L('#f2d0b4', '#8a2f3a', 'lang', '#7a3a5a', '#e8d2a0', '#3a2f44', '#3f8a6a'), w: 0, a: 3, b: 7, v: 1.7, sagt: ['Ich suche meinen Mann. Es eilt nicht.', 'Wenn du einen mit Holzbein siehst: Du hast mich nie gesehen.', 'Er sagte, er holt nur kurz Tabak. Vor neun Jahren. Der Tabak muss ausgezeichnet sein.'] },
    { look: L('#8f5c40', '#2a2028', 'kurz', '#3f5a7a', '#d8b050', '#2f3040', '#5a3a24'), w: 1, a: 0, b: 3, nachts: 1, ding: 'laterne', sagt: ['Nachts reisen ist sicherer. Da sieht man nicht, was einen anstarrt.', 'Bleib auf dem Weg. Nicht wegen der Regeln. Wegen der Zähne.'] },
  ],
  glut: [
    { look: L('#c98f68', '#1f1820', 'wild', '#8a4a2a', '#ffb03a', '#3a2a24', '#c86a2a'), w: 0, a: 1, b: 5, sagt: ['Trink Wasser. Oder Schnaps. Eins von beidem bringt dich schneller um.', 'Mein Bruder ist in den Krater gefallen. Er war schon immer der Hitzkopf der Familie.', 'Der Kaktus dahinten hat mir zugehört. Besser als meine letzten drei Frauen.'] },
    { look: L('#e0aa80', '#d8d4e4', 'kurz', '#5a4a44', '#8a2f2f', '#2f2a2a', '#5a5a6a'), w: 1, a: 0, b: 2, ding: 'hammer', sagt: ['Vierzig Jahre Bergbau. Ich habe noch sieben Finger und beide Meinungen.', 'Wir haben zu tief gegraben. Hat uns keiner geglaubt. Jetzt glaubt uns keiner, weil keiner mehr da ist.', 'Unten klopft es. Immer dreimal. Wir haben aufgehört, zurückzuklopfen.'] },
  ],
  koralle: [
    { look: L('#a86a48', '#f0d8a0', 'lang', '#d86a4a', '#ffffff', '#3f5a8a', '#2f6a8a'), w: 0, a: 1, b: 5, sagt: ['Traumstrand, sagen alle. Die Flut bringt jeden Morgen neue Schuhe. Leider nie ohne Inhalt.', 'Nur ein Bein? Nein, zwei. Das andere liegt zu Hause.', 'Der Rum ist alle. Damit ist es jetzt offiziell eine Notlage.'] },
    { look: L('#ffd9bd', '#3a2a3a', 'zopf', '#3a4a6a', '#e2506a', '#e8e0d0', '#4a4a6a'), w: 2, a: 0, b: 2, nachts: 1, ding: 'laterne', sagt: ['Ich zünde jeden Abend ein Licht für die Mannschaft an. Manchmal pustet es jemand aus.', 'Das Meer gibt alles zurück. Es fragt nur nicht, ob du es noch haben willst.'] },
  ],
  frost: [
    { look: L('#ffe0d0', '#c8703a', 'wild', '#4a6a8a', '#ffffff', '#3a3a4a', '#5a9ad8'), w: 0, a: 1, b: 5, sagt: ['Kalt? Das ist noch gar nichts. Kalt ist es, wenn du deine Zehen in der Tasche trägst.', 'Der Schneemann da oben stand gestern noch woanders. Und er war dünner.', 'Hier draußen bekommt jeder ein ehrliches Begräbnis. Im März, wenn der Boden taut.'] },
    { look: L('#e8c0a0', '#8a8494', 'lang', '#5a3a4a', '#d8d0e8', '#2f2f3f', '#6a5a7a'), w: 1, a: 0, b: 2, v: 1.1, nachts: 1, ding: 'laterne', sagt: ['Wenn du müde wirst: nicht hinsetzen. Die Aussicht genießen hier schon genug.', 'Meine Tochter wollte die Lichter am Himmel zählen. Ich zähle für sie weiter.'] },
  ],
  sterne: [
    { look: L('#d8b8d8', '#4a3a7a', 'lang', '#2f2a5a', '#ffd76a', '#1f1a34', '#b08aff'), w: 0, a: 1, b: 5, nachts: 1, sagt: ['Jeder Splitter war mal jemand. Hat dir das am Hafen keiner gesagt? Natürlich nicht.', 'Schau nicht zu lange nach unten. Es lernt sonst dein Gesicht.', 'Ich bin seit einer Woche hier. Oder seit hundert Jahren. Die Verpflegung ist jedenfalls mies.'] },
    { look: L('#f2c9a8', '#e8e0f0', 'wild', '#6a5a9a', '#6fe0ff', '#2f2a44', '#4a4ad0'), w: 2, a: 0, b: 2, nachts: 1, sagt: ['Die Sterne singen. Der Text ist unanständig.', 'Ich habe meinen Namen verloren. Falls du ihn findest: Er war kurz und nicht besonders schön.'] },
  ],
};
/* Der Zähler: steht nachts am Rand des Lichts und ist fort, sobald man nah genug für eine Frage ist */
PB.ZAEHLER = { look: L('#b8b0c0', '#17131f', 'lang', '#1c1826', '#3a3048', '#14111c', '#ff5a4a'), sagt: ['Vierhundertelf … vierhundertzwölf …', 'Du stehst noch nicht auf der Liste. Noch nicht.', 'Sag ihr, ich habe die ganze Zeit mitgezählt.', 'Einer fehlt. Es fehlt immer einer.', 'Sie riechen mich nicht. Deine Tiere. Frag dich, warum.', 'Du schläfst zu wenig. Das ist gut. Schlaf nicht.'] };

function laeufer(W, id) {
  const N = []; (PB.REISENDE[id] || []).forEach((q, i) => {
    if (W.q < .5 && i > 1) return; const w = W.c.wege[q.w % W.c.wege.length], S = w.slice(q.a, q.b + 1).map(([x, z]) => [x + (i % 2 ? 1.1 : -1.1), z]); if (S.length < 2) return; const pfad = [...S, ...S.slice(1, -1).reverse()], f = PB.mensch(q.look), k = i * 2 % pfad.length, [x, z] = pfad[k]; f.g.position.set(x, W.boden(x, z), z); W.s.add(f.g); if (q.ding) PB.geraet(f, q.ding); N.push({ f, q, pfad, i: (k + 1) % pfad.length, t: R() * 4, rede: 0, st: 0, da: 1, letzter: -1 });
  });
  W.reisende = N; W.wegmit.push(...N.map(n => n.f)); W.ticks.push((dt, t, pos) => { const nacht = U.uNacht.value > .6; for (const n of N) {
    const p = n.f.g.position, dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz); let v = 0; n.rede -= dt; if (d > 24) n.da = !nacht || n.q.nachts ? 1 : 0; if (!n.da) { n.f.g.visible = false; continue; }
    if (d < 2.4) { n.f.g.rotation.y = dreh(n.f.g.rotation.y, Math.atan2(dx, dz), dt * 6); if (n.rede < 0 && SP()?.modus === 'welt') { n.rede = 9; n.letzter = (n.letzter + 1) % n.q.sagt.length; SP().blase(n.f, n.q.sagt[n.letzter]); PB.ton.fx('sprich'); } }
    else if (n.t > 0) n.t -= dt; else { const [x, z] = n.pfad[n.i], ex = x - p.x, ez = z - p.z, e = Math.hypot(ex, ez); if (e < .5 || (n.st += dt) > 26) { n.st = 0; n.i = (n.i + 1) % n.pfad.length; if (R() < .4) n.t = 2 + R() * 5; } else { v = n.q.v || 1.4; n.f.g.rotation.y = dreh(n.f.g.rotation.y, Math.atan2(ex, ez), dt * 5); p.x += Math.sin(n.f.g.rotation.y) * v * dt; p.z += Math.cos(n.f.g.rotation.y) * v * dt; W.schieb(p, .3); } }
    n.f.tempo = v; if (n.f.g.visible = d < 46 && (!PB.sieht || PB.sieht(p, 2.6))) n.f.tick(dt);
  } });
}
function zaehler(W) {
  const f = PB.mensch(PB.ZAEHLER.look); f.g.scale.setScalar(1.16); f.g.visible = false; W.s.add(f.g); W.wegmit.push(f); let wann = 14 + R() * 25, da = 0, sagt = 0; const Z = W.zaehler = { f, get da() { return !!da; }, ruf() { wann = 0; } };
  W.ticks.push((dt, t, pos) => { const p = f.g.position, d = Math.hypot(pos.x - p.x, pos.z - p.z), darf = U.uNacht.value > .7 && SP()?.modus === 'welt' && !['bruch', 'nana'].includes(PB.stand?.ende);
    if (!da) { if (!darf || (wann -= dt) > 0) return; for (let i = 0; i < 24; i++) { const a = R() * 6.283, r = 12 + R() * 3, x = pos.x + Math.sin(a) * r, z = pos.z + Math.cos(a) * r; if (Math.hypot(x, z) > W.c.grenze - 2 || W.nass(x, z, 1.05) || W.kreise.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2] + .8) || [...(SP().leute || []), ...W.reisende.map(n => n.f.g.position)].some(l => Math.hypot(l.x - x, l.z - z) < 7)) continue; p.set(x, W.boden(x, z), z); da = 1; sagt = 3 + R() * 3; f.g.visible = true; f.g.rotation.y = Math.atan2(pos.x - x, pos.z - z); PB.ton.fx('fern'); break; } if (!da) wann = 3; return; }
    f.g.rotation.y = Math.atan2(pos.x - p.x, pos.z - p.z); f.tempo = 0; f.tick(dt); if ((sagt -= dt) < 0) { sagt = 99; SP().blase(f, aus(PB.ZAEHLER.sagt)); PB.ton.fx('sprich'); }
    if (d < 6.2 || d > 30 || !darf) { da = 0; f.g.visible = false; wann = 45 + R() * 70; if (d < 30) { PB.fx.stoss(W.s, p.clone().add(V(0, 1, 0)), '#2a2038', 'rund', 26, { kraft: 1.8, hoch: 1.4, schwer: -.5, dauer: 1.4, gr: .7 }); PB.ton.fx('verweht'); } }
  });
}
/* Vertrocknetes Gestrüpp, das der Wind über die Glutklippen treibt */
function steppenlaeufer(W) {
  const { schwarm, keg } = PB.lb, n = W.q >= .5 ? 6 : 3, G = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 26), g = keg(['#a8743c', '#8a5a2c', '#c08a4a'][i % 3], .035, .62, 0, .3, 0); G.push(g.rotateX(b).rotateY(a)); } const S = schwarm(W, G, n, { kontur: .01 }), A = Array.from({ length: n }, (_, i) => ({ x: 1e4, z: 0, g: .6 + R() * .6, v: 2.2 + R() * 2, d: 0, s: R() * 9, i })); A.forEach((_, i) => S.takt(i, 0, 0, 0, 0)); const wx = .86, wz = .5;
  W.ticks.push((dt, t, pos) => { for (const a of A) { const e = Math.hypot(a.x - pos.x, a.z - pos.z); if (e > 40 || Math.hypot(a.x, a.z) > W.c.grenze + 4) { const q = (R() - .5) * 44; a.x = pos.x - wx * 32 - wz * q; a.z = pos.z - wz * 32 + wx * q; } const boe = .7 + .5 * Math.sin(t * .6 + a.s), v = a.v * boe; a.x += (wx + Math.sin(t * .8 + a.s) * .25) * v * dt; a.z += (wz + Math.cos(t * .7 + a.s) * .25) * v * dt; const p = V(a.x, 0, a.z); W.schieb(p, .3); a.x = p.x; a.z = p.z; a.d += v * dt / (a.g * .62); const nass = W.nass(a.x, a.z, 1); S.setz(a.i, a.x, nass ? -50 : W.boden(a.x, a.z) + a.g * .55 + Math.abs(Math.sin(a.d * .5)) * .5 * boe, a.z, Math.atan2(wx, wz), a.d, 0, a.g); } S.fertig(); });
}
/* Eine freie Stelle nahe einem Wunschort, für alle Geräte gleich */
const wiesenplatz = PB.freierPlatz = (W, x0, z0, r) => { let b = null, m = -1; for (let i = 0; i < 60; i++) { const a = i * 2.4, e = i * .28, x = x0 + Math.sin(a) * e, z = z0 + Math.cos(a) * e; if (Math.hypot(x, z) > W.c.grenze - r - 2 || W.nass(x, z, 1.1)) continue; const q = Math.min(W.weg(x, z) - 3, ...W.kreise.map(k => Math.hypot(k[0] - x, k[1] - z) - k[2])); if (q > m) { m = q; b = [x, z]; } if (q > r) break; } return b; };
PB.unterwegs = (W, id) => { laeufer(W, id); if (id !== 'hafen') zaehler(W); if (id === 'wiese') { const p = wiesenplatz(W, 24, -14, 5); if (p) { W.schafe = p; PB.schafe(W, p[0], p[1], 5, W.q >= .5 ? 8 : 4); } } if (id === 'glut') steppenlaeufer(W); };
})();
