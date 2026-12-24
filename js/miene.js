/* Pawbound – Mienen: der Mund folgt den Buchstaben des Satzes, Augen und Brauen folgen der Stimmung */
(() => {
'use strict';
const PB = window.PB, MI = PB.miene = {}, TAKT = .058;
/* Welche Mundform gehört zu welchem Buchstaben? '' = der eigene Ruhemund */
const FORM = {}; for (const [f, L] of [['auf', 'aä'], ['breit', 'eiyj'], ['rund', 'oöuüqw'], ['zu', 'mbp.,;:!?…–']]) for (const b of L) FORM[b] = f === 'zu' ? '' : f;
MI.form = (s, i) => { const b = s[i]?.toLowerCase(); if (b === undefined) return ''; if (b in FORM) return FORM[b]; if (b === ' ') return ''; /* Mitlaute halten halb die Form des vorigen Selbstlauts */ for (let k = i - 1; k >= 0 && k > i - 3; k--) { const q = FORM[s[k].toLowerCase()]; if (q !== undefined) return q === 'auf' ? 'breit' : q; } return 'breit'; };
MI.dauer = s => s.length * TAKT;
/* Welche Stimmung gehört zu welcher Geste? */
const ZU = { faust: 'wut', zeigen: 'wut', arme: 'wut', nein: 'trauer', seufz: 'trauer', stirn: 'trauer', achsel: 'staunen', kinn: 'staunen', kratz: 'staunen', lachen: 'froh', gruss: 'freude', nicken: 'freude', klatsch: 'freude', verbeug: 'freude' };
MI.zuGeste = n => ZU[n] || '';
/* spricht: Satz beginnen; still: sofort schweigen */
MI.sprich = (f, s, stimmung = '') => { f.spr = { s, t: 0 }; f.laune_ = stimmung; };
MI.still = f => { f.spr = null; f.laune_ = ''; };
const SILBEN = ['na ja also gut', 'oh weh oh weh', 'aber nein doch', 'so war das nie', 'und dann war er tot'];
/* Je Bild: welcher Mund, welche Brauen */
MI.tick = (f, dt) => {
  if (!f.mundbild) return; const g = f.gst?.n, z = f.zust; let mund = '';
  if (z === 'ko' || z === 'schlaf') f.spr = null; else if (g === 'gaehnen') mund = f.gst.t > .3 && f.gst.t < 1.5 ? 'gross' : ''; else if (g === 'lachen' || z === 'sieg') mund = 'lach';
  else if (f.spr) { f.spr.t += dt; const i = Math.floor(f.spr.t / TAKT); if (i >= f.spr.s.length) f.spr = null; else mund = MI.form(f.spr.s, i - i % 2); }
  else if (g === 'wort' && !f.redet) { const s = f.sil ||= SILBEN[Math.random() * SILBEN.length | 0], i = Math.floor(f.gst.t / TAKT); mund = i < s.length ? MI.form(s, i - i % 2) : ''; }
  if (g !== 'wort') f.sil = null; if (z === 'treffer') mund = 'gross';
  f.mund(mund);
};
/* '' oder eine Stimmung; „froh“ schließt die Augen und wird in gang.js wie der Sieg behandelt */
MI.blick = f => { const z = f.zust; if (z === 'angriff' || z === 'kampf') return 'wut'; if (z === 'treffer') return 'trauer'; return f.laune_ || (f.redet ? '' : MI.zuGeste(f.gst?.n)); };
})();
