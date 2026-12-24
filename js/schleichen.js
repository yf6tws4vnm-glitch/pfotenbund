/* Pawbound – Schleichen: geduckt und leise. Monster hören schlechter, von hinten fast nichts. Wer unbemerkt ankommt, überrumpelt sie */
(() => {
'use strict';
const PB = window.PB, SL = PB.schleichen = { an: false, k: 0, fest: false }, klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (a, b, x) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/* Wie laut ein Untergrund unter leisen Sohlen ist */
const LAUT = SL.LAUT = { gras: .9, schnee: 1, weg: 1, holz: 1.4, nass: 1.4 };
/* Hörweite eines Monsters in Metern. win: 0 = du stehst vor ihm, PI = hinter ihm */
SL.weite = ({ schlaf, scheu, wut = 1, renn, leise, laut = 1, win = 0, kleid = 0 }) => (schlaf ? renn ? 4.4 : 1.5 : scheu ? renn ? 9 : 3.4 : 6.5 * wut) * (leise ? (.55 - .37 * weich(.9, 1.5, win)) * laut : 1) * (1 - kleid);
/* Überrumpelt ist, wer schläft, wegschaut oder dich noch nicht bemerkt hat */
SL.trifft = ({ leise, schlaf, alarm, win }) => !!leise && (!!schlaf || !alarm && win > 1.05);
/* Alle Gegner starten mit einem Viertel weniger KP */
SL.schwaeche = G => { for (const m of G) m.kp = Math.max(1, Math.round(Math.min(m.kp, m.max.kp * .75))); if (G.lage === 'hinterhalt') G.lage = null; /* Wer selbst überrascht wird, lauert nicht */ return G; };
/* Leicht gedrückter Stick oder Umschalter. Rennen beendet es sofort */
let ruhig = 0, voll = 0;
SL.pruef = (dt, l, renn, geht) => {
  if (!geht || renn) { if (renn) SL.fest = false; ruhig = 0; return SL.an = false; }
  if (l > .08 && l < .56) { ruhig += dt; voll = 0; } else if (l >= .62) { voll += dt; if (voll > .12) ruhig = 0; } else if (l <= .08 && ruhig < 5) ruhig = Math.max(0, ruhig - dt * .25);
  ruhig = Math.min(ruhig, .7); return SL.an = SL.fest || ruhig > .28;
};
SL.tempo = l => SL.fest ? 2.15 * klemm(l, .45) : Math.min(2.15, l * 4.2);
if (!PB.ui || !window.THREE) return;

const T = window.THREE, UI = PB.ui, SP = () => PB.spiel, $ = s => document.querySelector(s), N = 40, V = (x, y, z) => new T.Vector3(x, y, z);
const winkel = (g, dx, dz) => Math.abs(((Math.atan2(dx, dz) - g.rotation.y) % 6.283 + 9.425) % 6.283 - Math.PI);
let laut = 1, lT = 0, ringe = [], W0 = null, gesagt = 0;
/* dx, dz: vom Monster zum Hörbaren. fremd: Es ist der Mitspieler */
SL.hoert = (w, dx, dz, renn, fremd) => SL.weite({ schlaf: w.tat === 'schlaf', scheu: PB.ARTEN[w.art].scheu, wut: PB.ereignis.wut(), renn, leise: fremd ? !!PB.koop.P?.d : SL.an, laut: fremd ? 1 : laut, win: winkel(w.f.g, dx, dz), kleid: PB.kleider.w('leise') });
SL.sicht = () => 1 - .38 * SL.k;
SL.ueberrascht = w => { const p = SP().held.g.position, q = w.f.g.position; return SL.trifft({ leise: SL.an, schlaf: w.tat === 'schlaf', alarm: w.alarm, win: winkel(w.f.g, p.x - q.x, p.z - q.z) }); };
SL.text = schlaf => `Überrumpelt! ${schlaf ? 'Böses Erwachen' : 'Damit hat niemand gerechnet'}: Die Gegner starten geschwächt.`;
SL.um = () => { if (!SP()?.frei() || PB.abenteuer.reitet() >= 0) return; SL.fest = !SL.fest; if (!SL.fest) ruhig = 0; PB.ton.fx(SL.fest ? 'zu' : 'klick'); PB.haptik?.(8); };
/* Hörkreis am Boden: vorn weit, hinten eng. Ein niedriger Lichtsaum, der auch im hohen Gras zu sehen ist; wird rot, sobald es knapp wird */
const ring = () => { const p = new Float32Array(N * 9), c = new Float32Array(N * 12), ix = []; for (let i = 0; i < N; i++) { const a = i * 3, b = (i + 1) % N * 3; for (const j of [0, 1]) ix.push(a + j, a + j + 1, b + j, b + j, a + j + 1, b + j + 1); c.set([1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0], i * 12); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.frustumCulled = false; m.renderOrder = 2; return m; };
const leg = (W, m, w) => { const q = w.f.g.position, r = w.f.g.rotation.y, A = m.geometry.attributes.position; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, s = Math.sin(a + r), c = Math.cos(a + r), R = Math.max(.7, SL.hoert(w, s, c, false)); for (const [j, e, h] of [[0, Math.max(.2, R - .5), .07], [1, R, .09], [2, R, .95]]) { const x = q.x + s * e, z = q.z + c * e; A.setXYZ(i * 3 + j, x, W.boden(x, z) + h, z); } } A.needsUpdate = true; };
const GELB = new T.Color('#ffe6a0'), ROT = new T.Color('#ff3a24');
SL.tick = (dt, W, held, folge, P) => {
  SL.k += ((SL.an ? 1 : 0) - SL.k) * Math.min(1, dt * 8); if (SL.k < .003) SL.k = 0; held.duck = SL.k; for (const f of folge) f.duck = SL.k; if (P?.fig) P.fig.duck = (P.fig.duck || 0) + ((P.d ? 1 : 0) - (P.fig.duck || 0)) * Math.min(1, dt * 8);
  const L = document.body.classList; if (L.contains('leise') !== SL.an) { L.toggle('leise', SL.an); $('#leiseknopf')?.classList.toggle('rot', SL.an); }
  if (W0 !== W) { W0 = W; ringe.forEach(m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }); ringe = []; } if (!SL.k) { for (const m of ringe) m.visible = false; return; }
  const p = held.g.position; if ((lT -= dt) < 0) { lT = .15; const g = PB.tritte.grund(W, p.x, p.z); laut = LAUT[g] || 1; if (SL.an && !W.innen && laut > 1.2 && gesagt < 2 && PB.uZeit.value > 3) { gesagt++; UI.meld(g === 'nass' ? 'Platsch. Wasser verrät dich.' : 'Holz knarrt. Das hört man.'); } }
  const nah = SP().wild.filter(w => w.da && w.f.g.visible).map(w => [w, Math.hypot(w.f.g.position.x - p.x, w.f.g.position.z - p.z)]).filter(q => q[1] < 17).sort((a, b) => a[1] - b[1]).slice(0, 4);
  for (let i = 0; i < 4; i++) { const n = nah[i]; if (!n) { if (ringe[i]) ringe[i].visible = false; continue; } const m = ringe[i] ||= (() => { const m = ring(); W.s.add(m); return m; })(), [w, d] = n, q = w.f.g.position, R = SL.hoert(w, p.x - q.x, p.z - q.z, false), knapp = w.alarm ? 1 : weich(R + 2.4, R + .3, d); leg(W, m, w); m.visible = true; m.material.color.lerpColors(GELB, ROT, knapp); m.material.opacity = SL.k * klemm((17 - d) / 5) * (.34 + .4 * knapp); }
};
/* Umschalter für alle Geräte */
const kn = $('#leiseknopf'); if (kn) { kn.classList.add('rund'); kn.innerHTML = PB.zeichen('leise'); kn.onclick = () => SL.um(); }
addEventListener('keydown', e => { if (e.code === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey && !/INPUT|SELECT/.test(e.target.tagName)) SL.um(); });
})();
