/* Pawbound – Charakterhalle: Kapellenruine als Bühne, davor die Liste aller Charaktere wie in einem Online-Rollenspiel */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, { Bau } = PB, { stell, mix } = PB.bh, PI = Math.PI, S = PB.staende, esc = UI.esc, $ = s => document.querySelector(s);
const z_ = i => { const q = Math.sin(i * 78.3 + 5) * 43758.5; return q - Math.floor(q); }, STEIN = '#4e4a52', DUNKEL = '#34313a', EISEN = '#2c2a30', WACHS = '#cfc4a8';
PB.INSELN.halle = {
  n: 'Die Halle der Verpflichteten', nr: 0, buehne: 1, rueck: { x: 0, z: 34 }, musik: 'halle', rand: 'leere', R: 30, grenze: 27, amp: .2, start: [0, 24], schrein: [0, 60], fluessig: [], saat: 13, nacht: 1,
  himmel: ['#07070c', '#12121c', '#2a2430'], nebel: ['#17151d', 9, 46], wolken: '#2a2832', berge: null, licht: ['#9fb0d8', '#1c1824', 1.25, '#8a9cc8', 1.05], bossH: ['#050508', '#12101a', '#2a2030', '#7a6a8a'],
  boden: ['#3a383c', '#454147', '#2f2d33', '#524c50'], weg: ['#2a282d', '#5a5458', '#6a6266'], fels: '#4a4650', gras: ['#2e3028', '#5a5a48'], grasN: 700, moos: [.16, .18, .12],
  wege: [[[0, 24], [0, -4]]], baum: { saeule: ['#3e3a44'] }, baumN: 0, busch: ['#2a2a24'], buschN: 0, teilchen: ['#b8b0a8', .05, -.35], blumen: 0, feste: [], truhen: [], splitter: [], wild: []
};
PB.PLAETZE.halle = [['kapelle', 0, 0, 0, 9]];
const quader = (b, f, w, h, d, x, y, z, k) => { b.box(f, w, h, d, x, y, z); for (let i = 0; i < k; i++) { const v = z_(i * 3 + w * 7 + x), q = z_(i * 5 + h * 3 + z); b.box(mix(f, i % 2 ? '#8a8490' : '#120e14', .16), Math.min(w * .9, .62), .3, Math.min(d * .9, .62) + .06, x + (v - .5) * Math.max(0, w - .7), y - h / 2 + .2 + Math.floor(q * (h - .4) / .4) * .4, z + (z_(i * 9) - .5) * Math.max(0, d - .7)); } return b; };
const kerze = (b, x, y, z, h) => b.zyl(WACHS, .05, .07, h, x, y + h / 2, z, 0, 0, 0, { n: 7 }).kug('#ffb050', .045, x, y + h + .06, z, { licht: 1, n: 6, m: 5, s: [1, 1.8, 1] });
PB.BAUTEN.kapelle = (W, x, z) => {
  const b = new Bau();
  /* Rückwand mit leerem Spitzbogenfenster, rechts eingestürzt */
  for (const e of [-1, 1]) { quader(b, STEIN, 2.7, e < 0 ? 7.4 : 5.1, .8, e * 3.6, e < 0 ? 3.7 : 2.55, -5.4, 26); for (let i = 0; i < 9; i++) { const a = i / 9 * 1.12, q = (i + 1) / 9 * 1.12, P = w => [e * (2.15 - (1 - Math.cos(w)) * 3.8), 3.4 + Math.sin(w) * 3.5, -5.4]; b.stab(DUNKEL, P(a), P(q), .24, .24, 6); } b.stab(DUNKEL, [e * 2.15, 0, -5.4], [e * 2.15, 3.45, -5.4], .24, .24, 6); }
  b.box(STEIN, 4.4, .9, .8, 0, .45, -5.4).stab(DUNKEL, [0, .9, -5.4], [0, 5.6, -5.4], .09).stab(DUNKEL, [-2, 3.2, -5.4], [2, 3.2, -5.4], .08); b.ring(DUNKEL, .8, .08, 0, 4.7, -5.4, 0, 0, 0, { n: 20 });
  /* Seitenwände und Strebepfeiler */
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const Z = -3.8 + i * 2.9, h = [6.2, 5.2, 3.6, 1.9][i] * (e < 0 ? 1 : .82); quader(b, STEIN, .8, h, 1.1, e * 5.3, h / 2, Z, 10); b.box(DUNKEL, .5, h * .7, .7, e * 5.95, h * .35, Z, 0, 0, e * .1); if (i < 3) quader(b, mix(STEIN, '#120e14', .2), .5, 1.1 + z_(i + e) * .7, 1.9, e * 5.3, .5, Z + 1.45, 5); }
  /* Dachsparren, Schutt, Stufen */
  b.stab('#2e2420', [-5.3, 6.1, -3.6], [1.4, 7.3, -3.9], .17, .13).stab('#2e2420', [-5.3, 5.1, -.9], [-.6, 6.9, -1.3], .16, .1).stab('#2e2420', [4.6, .3, 1.8], [2.4, 4.1, -4.6], .17, .12); for (let i = 0; i < 26; i++) { const a = z_(i) * 6.28, r = 3.6 + z_(i + 40) * 2.8, k = .2 + z_(i + 80) * .42; b.box(i % 2 ? STEIN : DUNKEL, k * 1.3, k, k, Math.sin(a) * r, k * .3, Math.cos(a) * r * .8 - 1.4, z_(i + 9), z_(i + 3) * 6, z_(i + 7)); }
  b.zyl(DUNKEL, 2.5, 2.7, .16, 0, .06, 1.2, 0, 0, 0, { n: 30 }).zyl(STEIN, 2.1, 2.2, .12, 0, .16, 1.2, 0, 0, 0, { n: 30 }).ring('#6a1a22', 1.75, .03, 0, .225, 1.2, PI / 2, 0, 0, { n: 40, m: 5 });
  /* Kerzen auf Sims und Boden */
  for (let i = 0; i < 24; i++) { const e = i % 2 ? 1 : -1, r = 2.75 + z_(i + 21) * 1.4, a = e * (1.15 + z_(i + 60) * 1.35); kerze(b, Math.sin(a) * r, 0, Math.cos(a) * r * .7 + .2, .14 + z_(i + 30) * .4); } for (let i = 0; i < 7; i++) kerze(b, -1.7 + i * .56, .9, -5.1, .16 + z_(i + 71) * .3);
  /* Käfige an Ketten, einer bewohnt */
  for (const [X, Y, Z, voll] of [[-3.4, 3.1, -3, 1], [3.1, 2.5, -3.4, 0], [-4.1, 4.4, -.6, 0]]) { b.stab(EISEN, [X, Y + 1.3, Z], [X, Y + 3.4, Z], .025); for (const [r, y] of [[.42, 0], [.48, .6], [.26, 1.15]]) b.ring(EISEN, r, .03, X, Y + y, Z, PI / 2, 0, 0, { n: 16, m: 5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, p = (r, y) => [X + Math.sin(a) * r, Y + y, Z + Math.cos(a) * r]; b.stab(EISEN, p(.42, 0), p(.48, .6), .022).stab(EISEN, p(.48, .6), p(.26, 1.15), .022).stab(EISEN, p(.26, 1.15), [X, Y + 1.32, Z], .022); } if (voll) b.kug('#c8bc9c', .15, X + .05, Y + .62, Z + .1, { s: [.9, 1, 1.05] }).kug('#120c10', .04, X, Y + .64, Z + .23).kug('#120c10', .04, X + .11, Y + .64, Z + .23).stab('#c8bc9c', [X, Y + .06, Z], [X + .03, Y + .5, Z], .04).stab('#c8bc9c', [X + .1, Y + .3, Z + .1], [X + .3, Y - .32, Z + .42], .03); }
  /* Zwei verhüllte Steinfiguren */
  for (const e of [-1, 1]) { const X = e * 3.9, Z = -4.1; b.box(DUNKEL, 1, .7, 1, X, .35, Z).keg('#5a5660', .52, 2.1, X, 1.7, Z, 0, 0, 0, { n: 9 }).kug('#5a5660', .25, X, 2.62, Z + .04, { s: [1, 1.15, 1] }).kug('#0c090c', .16, X, 2.6, Z + .15, { s: [1, 1.2, .7] }).stab('#5a5660', [X - e * .3, 2.1, Z], [X - e * .1, 1.75, Z + .42], .1, .07); }
  stell(W, b, x, z, 0); for (const [X, Z, r, k] of [[-2.7, .4, 5, 1], [2.7, .4, 5, 1], [0, -4.6, 6, .8]]) PB.lampe?.(W, X, Z, r, '#ff9a48', k);
  /* Mond hinter dem Fenster */
  const g = PB.bild('hallenmond', 256, 256, c => { const v = c.createRadialGradient(128, 128, 30, 128, 128, 128); v.addColorStop(0, 'rgba(210,214,226,1)'); v.addColorStop(.38, 'rgba(176,184,206,1)'); v.addColorStop(.42, 'rgba(110,120,156,.5)'); v.addColorStop(1, 'rgba(60,66,96,0)'); c.fillStyle = v; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(80,84,104,.4)'; for (const [a, d, r] of [[112, 112, 14], [146, 136, 19], [122, 154, 9], [150, 104, 7]]) { c.beginPath(); c.arc(a, d, r, 0, 7); c.fill(); } }), m = new T.Sprite(new T.SpriteMaterial({ map: g, transparent: true, depthWrite: false, fog: false })); m.scale.setScalar(9); m.position.set(x + .6, 6.1, z - 17); W.s.add(m);
};

/* ---------- Liste ---------- */
const ort = s => PB.INSELN[s.insel]?.n || 'Unbekannt', sternZahl = s => PB.REIHE.filter(i => s.besiegt?.[PB.INSELN[i].bossArt]).length, dauer = t => t >= 3600 ? `${Math.floor(t / 3600)} Std. ${Math.floor(t % 3600 / 60)} Min.` : `${Math.max(1, Math.round((t || 0) / 60))} Min.`, stufe = s => Math.max(...s.team.map(m => m.lv));
const H = PB.halle = { wahl: null };
/* H.zeig({ L, wahl, neu, los, koop, weg, zurueck, raum, laden, app, tipp }) baut die Oberfläche in #titel */
H.zeig = o => {
  const t = $('#titel'), s = o.L.find(q => q.s.id === o.wahl)?.s; t.querySelector('.halle')?.remove();
  const d = UI.el(`<div class="halle"><div class="figuren" role="listbox" aria-label="Deine Charaktere">${o.L.map(({ s: q }) => `<button class="figur ${q.id === o.wahl ? 'an' : ''}" role="option" aria-selected="${q.id === o.wahl}" data-id="${esc(q.id)}"><img src="${UI.portraet(q.avatar)}" alt=""><span><b>${esc(q.name)}</b><small>Stufe ${stufe(q)} · ${esc(ort(q))}</small></span></button>`).join('')}${o.L.length < S.MAX ? '<button class="figur neu" data-neu><i>+</i><span><b>Neuer Charakter</b><small>Männlich oder weiblich</small></span></button>' : ''}</div>
  ${s ? `<div class="akte"><h2>${esc(s.name)}</h2><p>${esc(ort(s))}</p><dl><dt>Sterne</dt><dd>${sternZahl(s)} von 5</dd><dt>Siege</dt><dd>${s.siege | 0}</dd><dt>Gespielt</dt><dd>${dauer(s.dauer)}</dd></dl><button class="klein" data-weg>Charakter löschen</button></div>` : ''}
  <div class="tat">${s ? `${o.raum ? `<button class="kn rot gross" data-raum>Raum ${esc(o.raum)} beitreten</button>` : ''}<button class="kn ${o.raum ? '' : 'rot'} gross" data-los>Welt betreten</button><button class="kn" data-koop>Zusammen spielen</button>` : `<button class="kn rot gross" data-neu>Charakter erstellen</button><button class="kn" data-laden>Spielstand laden</button>`}${o.app ? '<button class="kn" data-app>Als App installieren</button>' : ''}</div></div>`);
  const auf = (k, f) => d.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { PB.ton.start(); PB.ton.fx('wahl'); f(b); });
  auf('id', b => o.waehle(b.dataset.id)); auf('neu', o.neu); auf('los', o.los); auf('koop', o.koop); auf('raum', o.beitritt); auf('weg', () => o.weg(s)); auf('laden', o.laden); auf('app', o.app || (() => {}));
  const g = S.geloescht(); if (g && o.L.length < S.MAX) { const k = UI.el(`<button class="klein zurueck">${esc(String(g.name || 'Charakter').slice(0, 12))} zurückholen</button>`); k.onclick = () => { PB.ton.fx('wahl'); o.zurueck(); }; d.querySelector('.figuren').append(k); }
  t.insertBefore(d, t.querySelector('small.fuss')); d.querySelector('.figur.an')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
})();
