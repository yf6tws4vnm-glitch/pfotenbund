/* Pfotenbund – Lichtkarte: alle Laternen, Fenster, Feuer und Lavaseen einer Insel, von oben in ein Bild gebacken.
   Jeder Bildpunkt kostet nur einen Zugriff, egal wie viele Lampen es gibt. */
(() => {
'use strict';
const T = THREE, PB = window.PB, U = PB.U, warm = '#ffb052', glut = '#ff7a30', gruen = '#4affa4';
/* je Bauwerk: [quer, vor, Reichweite, Farbe, Stärke] im eigenen Koordinatensystem */
const LAMPEN = {
  laterne: [[0, 0, 8.5, warm, 1]], totenlicht: [[.4, 0, 7, gruen, .8]], haus: [[.95, 2.9, 4.6, warm, .75], [2.9, 0, 3.4, warm, .5]], iglu: [[0, 2.8, 4, warm, .7]], schenke: [[1, 3.6, 6.5, warm, .95], [4.2, .6, 3.4, warm, .5]], amt: [[0, 3, 5.5, '#ffe0a0', .8]],
  feuer: [[0, 0, 9, glut, 1]], feuerplatz: [[0, 0, 9.5, glut, 1]], ofen: [[0, 1.6, 4.6, glut, .85]], esse: [[0, 0, 5.6, glut, .9]], brutstube: [[0, 2.6, 5, warm, .7]], uhrturm: [[0, 2.2, 4, warm, .5]], leuchtturm: [[0, 3, 5.5, warm, .6]], stand: [[0, 1, 3.4, warm, .4]], knochentisch: [[0, 0, 3.6, gruen, .7]],
  schiffslampe: [[.8, 0, 8.5, warm, 1]], wrackhaus: o => o?.leer ? [] : [[.95, 2.9, 4.6, warm, .7], [2.9, .2, 3.2, warm, .45]], nassesgrab: [[1.6, 3.8, 7, warm, .95], [4.3, 0, 3.4, warm, .5]], wache: [[-1, 3, 4.4, warm, .6]], kapelle: [[0, 4.2, 5.5, '#ffc070', .85]], leuchtfeuer: [[0, 0, 9, '#7affb0', .5]], krabbenbahn: [[0, 0, 7, warm, .55]], galion: [[1, 1.4, 6.5, gruen, .55]],
  bahnhof: [[-3, -.4, 5, warm, .8], [0, 2, 6, warm, .5]], raederturm: [[0, 5.4, 10, glut, 1], [-5, 0, 6, warm, .5], [5, 0, 6, warm, .5]], kesselhaus: [[0, 2.6, 6, glut, 1]], sargband: [[0, 1.4, 6.5, warm, .7]], stechuhr: [[0, 1, 3.6, warm, .6]], kran: [[0, 1, 4, warm, .4]], lok: [[0, 5, 5.5, '#ff4a30', .7]], plakat: [[0, 1, 3, warm, .5]], gesetz: [[0, 1, 3.4, '#cfe0ff', .5]], schlange: [[0, .8, 4, '#bcd4f0', .5]],
  fackel: [[0, 0, 8, glut, .9]], grubenlicht: [[.56, 0, 8.5, warm, 1]], foerderkorb: [[0, 1, 5.5, warm, .7]], foerderturm: [[0, 1.6, 5, warm, .6]], herbert: [[0, 0, 7.5, warm, .8]], schlagwetter: [[1, 3.8, 7, warm, 1], [4.4, 0, 3.6, warm, .5], [-3.5, 4.4, 4.5, glut, .7]], lohnbuero: [[.5, 3, 5.5, '#ffe0a0', .85]], dampfhammer: [[0, 1, 6, glut, .9], [-2.35, -.6, 5, glut, .9]], villa: [[0, 4, 9, '#ffe8c0', .9], [-4, 4, 6, '#ffe8c0', .6], [4, 4, 6, '#ffe8c0', .6]], krankenstube: [[1, 2.8, 5, '#ffe0c0', .7]], kaserne: [[-2.8, 2.8, 5.5, warm, .8], [2.8, 2.8, 5.5, warm, .8]], vogelhaus: [[0, 0, 5.5, '#ffe090', .8]], wachhaus: [[0, 1.6, 4, '#ff9a80', .7]], stollen: [[0, 1.6, 6.5, warm, 1]], schacht9: [[0, 1.6, 6, '#ff5a4a', .6]], hochofen: [[0, 4, 11, glut, 1], [0, 0, 8, glut, .7]], mietgrab: [[0, .4, 3.5, gruen, .5]], werksrund: [[-11.7, -6.6, 9, warm, .9], [12, -6.4, 9, warm, .9], [10, -14, 11, glut, .9]], kampflicht: [[0, .5, 13, '#ffb468', .62]],
  pilz: o => [[0, 0, 5, o?.f || '#e2506a', .6]], sternrad: [[0, 0, 7, '#d8a8ff', .6]], bogen: [[0, 0, 5, '#a88cff', .45]], ankerkette: [[0, 0, 8.5, gruen, .55]], leiter: [[0, 0, 5, '#ffe0a8', .8]], grube: [[-5, 0, 5, gruen, .5], [5, 0, 5, gruen, .5]], gruberund: [[-10.6, -5.4, 9, gruen, .9], [-4, -9.6, 9, gruen, .9], [4, -9.6, 9, gruen, .9], [10.6, -5.4, 9, gruen, .9]]
};
/* Fackel: brennt nur, wenn es dunkel ist */
let FLAMME; PB.BAUTEN.fackel = (W, x, z) => {
  const b = new PB.Bau(), h = '#6a4a38', y = W.hoehe(x, z); b.stab(h, [0, 0, 0], [0, 2.1, 0], .09, .07).keg('#4a4454', .26, .42, 0, 2.22, 0, Math.PI, 0, 0, { n: 9 }).ring('#6a6478', .25, .035, 0, 2.42, 0, Math.PI / 2, 0, 0, { n: 14, m: 5 }).kug('#8f8798', .2, .16, .05, .1, { s: [1, .6, 1] }).kug('#7a7284', .17, -.15, .04, -.06, { s: [1, .6, 1] }); PB.bh.stell(W, b, x, z, 0, { kontur: .018 }); W.kreise.push([x, z, .25]);
  FLAMME ||= [[.24, .8, '#ff7a24', 2.2], [.15, .52, '#ffd25a', 2.6]].map(([r, l, f, k]) => { const g = new T.SphereGeometry(r, 9, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / r; if (v > 0) { p.setXYZ(i, p.getX(i) * (1 - v * .55), v * l, p.getZ(i) * (1 - v * .55)); } } return [g, new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(k) })]; });
  const G = new T.Group(); for (const [g, m] of FLAMME) G.add(new T.Mesh(g.clone(), m.clone())); G.position.set(x, y + 2.45, z); W.s.add(G); W.ticks.push((dt, t) => { const n = Math.max(U.uNacht.value, W.c.nacht ? 1 : 0); G.visible = n > .15; const f = 1 + .16 * Math.sin(t * 11 + x) + .1 * Math.sin(t * 23 + z); G.scale.set(n * (1.05 - .1 * f), n * f, n * (1.05 - .1 * f)); G.rotation.z = .1 * Math.sin(t * 6 + x); });
};
PB.BAUTEN.kampflicht = () => {};
PB.lampe = (W, x, z, r, f, k = 1) => { (W.lampen ||= []).push([x, z, r, f, k]); };
PB.lampenVon = (W, art, x, z, ry = 0, o) => { const L = LAMPEN[art]; for (const [a, b, r, f, k] of typeof L === 'function' ? L(o) : L || []) PB.lampe(W, x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), r, f, k); };
/* backt neu, sobald Lampen dazugekommen sind */
PB.lichtkarte = (s, L, S) => {
  const d = s.userData; if (!L?.length || d.lkZahl === L.length) return; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; const m = n / S, F = new T.Color();
  for (const [x, z, r, f, k] of L) { F.set(f); const X = (x + S / 2) * m, Y = (z + S / 2) * m, G = g.createRadialGradient(X, Y, 0, X, Y, r * m), a = v => `rgba(${[F.r, F.g, F.b].map(q => Math.round(q * 255)).join()},${(v * k).toFixed(3)})`; for (const [p, v] of [[0, .85], [.2, .7], [.36, .5], [.42, .34], [.66, .15], [.72, .08], [1, 0]]) G.addColorStop(p, a(v)); g.fillStyle = G; g.fillRect(X - r * m, Y - r * m, 2 * r * m, 2 * r * m); }
  d.lk?.dispose(); const t = d.lk = new T.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T.LinearFilter; d.lkS = S; d.lkZahl = L.length; const alt = d.eigen || []; d.eigen = [...alt.filter(q => !q.istLk), t]; t.istLk = 1; d.lampen = L;
};
/* vor jedem Bild: Karte der gezeigten Szene, Stärke nach Tageszeit */
PB.leuchte = (s, n) => { const d = s.userData, t = PB.uZeit.value; U.uLK.value = d.lk || PB.SCHWARZ; U.uLKs.value.set(1 / (d.lkS || 1), d.lk ? n * (1 + .035 * Math.sin(t * 7.3) + .025 * Math.sin(t * 17.9)) : 0); };
})();
