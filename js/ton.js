/* Pfotenbund – Klang, komplett im Browser erzeugt */
(() => {
'use strict';
const PB = window.PB, hz = n => 440 * 2 ** ((n - 69) / 12); let A, mus, fx, art = null, takt = 0, naechst = 0; const Ton = PB.ton = { an: true };
Ton.start = () => { if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); mus = A.createGain(); fx = A.createGain(); mus.gain.value = .16; fx.gain.value = .3; const k = A.createDynamicsCompressor(); mus.connect(k); fx.connect(k); k.connect(A.destination); setInterval(plan, 60); } if (A.state === 'suspended') A.resume(); };
const n = (f, t, d, typ = 'triangle', v = .3, zu = fx, f2) => { const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(zu); o.start(t); o.stop(t + d + .02); };
const r = (t, d, v = .3, hp = 800, zu = fx) => { const b = A.createBuffer(1, A.sampleRate * d, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hp; g.gain.value = v; s.connect(f).connect(g).connect(zu); s.start(t); };
const FXT = {
  klick: t => n(880, t, .07, 'triangle', .18), wahl: t => { n(660, t, .07); n(990, t + .06, .12); }, zu: t => n(500, t, .12, 'triangle', .2, fx, 330),
  hieb: t => { r(t, .18, .7, 1800); n(220, t, .14, 'square', .16, fx, 80); }, krit: t => { r(t, .3, 1, 1200); n(330, t, .25, 'sawtooth', .2, fx, 60); n(1320, t, .2); },
  zauber: t => [72, 76, 79, 84, 88].forEach((k, i) => n(hz(k), t + i * .055, .3, 'triangle', .2)), heil: t => [67, 72, 76, 79].forEach((k, i) => n(hz(k), t + i * .09, .45, 'sine', .3)),
  schlaf: t => [79, 76, 72, 69].forEach((k, i) => n(hz(k), t + i * .13, .3, 'sine', .26)), begegnung: t => { [64, 67, 70, 76].forEach((k, i) => n(hz(k), t + i * .07, .16, 'square', .16)); r(t, .3, .4, 3000); },
  bund: t => [60, 64, 67, 72, 76, 79, 84].forEach((k, i) => n(hz(k), t + i * .08, .6, 'triangle', .24)), sieg: t => [[67, 0], [67, .13], [67, .26], [72, .39], [76, .62], [74, .8], [79, .98]].forEach(([k, d]) => { n(hz(k), t + d, .34, 'square', .12); n(hz(k - 12), t + d, .34, 'triangle', .26); }),
  stufe: t => [72, 76, 79, 84].forEach((k, i) => n(hz(k), t + i * .07, .22, 'square', .1)), ko: t => n(400, t, .5, 'triangle', .3, fx, 90), truhe: t => [60, 67, 72, 76].forEach((k, i) => n(hz(k), t + i * .1, .4)), miau: t => { n(620, t, .16, 'sawtooth', .06, fx, 940); n(940, t + .14, .26, 'sawtooth', .06, fx, 560); }, schritt: t => r(t, .05, .09, 500)
};
Ton.fx = k => { if (A && Ton.an) try { FXT[k](A.currentTime); } catch {} };
Ton.musik = a => { art = a; takt = 0; if (A) naechst = A.currentTime + .1; };
/* Melodien: 16tel-Raster, 0 = Pause */
const M = {
  feld: { bpm: 104, ak: [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74], [60, 64, 67], [64, 67, 71], [65, 69, 72], [67, 71, 74]], mel: '76 0 0 79 0 0 84 0 83 0 79 0 0 0 76 0|72 0 0 76 0 0 81 0 79 0 0 0 0 0 0 0|77 0 0 76 0 0 72 0 74 0 76 0 77 0 81 0|79 0 0 0 0 0 74 0 71 0 0 0 0 0 0 0|76 0 0 79 0 0 84 0 86 0 84 0 0 0 83 0|79 0 0 83 0 0 88 0 86 0 83 0 0 0 0 0|84 0 0 81 0 0 77 0 81 0 84 0 81 0 77 0|79 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0' },
  kampf: { bpm: 152, bass: 1, ak: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]], mel: '69 0 72 0 76 0 0 74 0 72 0 71 0 0 72 0|69 0 0 0 64 0 67 0 69 0 0 0 0 0 0 0|72 0 0 77 0 0 76 0 74 0 72 0 74 0 76 0|74 0 0 71 0 0 67 0 71 0 74 0 79 0 0 0' },
  boss: { bpm: 164, bass: 1, ak: [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54]], mel: '76 0 0 75 76 0 0 79 0 0 78 0 76 0 0 0|72 0 0 71 72 0 0 76 0 0 74 0 72 0 0 0|74 0 78 0 81 0 0 78 0 0 74 0 78 0 81 0|83 0 0 0 82 0 0 0 83 0 0 0 87 0 0 0' }
};
for (const k in M) M[k].t = M[k].mel.split(/[| ]/).map(Number);
function plan() { if (!art || !Ton.an || document.hidden) { if (A) naechst = A.currentTime + .1; return; } const m = M[art], d = 60 / m.bpm / 4; while (naechst < A.currentTime + .18) { const i = takt % m.t.length, a = m.ak[(i / 16 | 0) % m.ak.length], s = i % 16, t = naechst; if (m.t[i]) { n(hz(m.t[i]), t, d * 3.4, 'triangle', .34, mus); n(hz(m.t[i]) * 2.003, t, d * 2, 'sine', .08, mus); } if (s % (m.bass ? 2 : 4) === 0) n(hz(a[0] - 12), t, d * (m.bass ? 1.8 : 3.4), m.bass ? 'sawtooth' : 'triangle', m.bass ? .16 : .3, mus); if (s % 2 === (m.bass ? 1 : 0)) n(hz(a[(s / 2 | 0) % 3] + 12), t, d * 2, 'sine', .15, mus); if (m.bass) { if (s % 8 === 0) n(120, t, .12, 'sine', .5, mus, 45); if (s % 8 === 4) r(t, .12, .5, 1600, mus); if (s % 2 === 0) r(t, .03, .18, 7000, mus); } else if (s % 8 === 4) r(t, .04, .16, 6000, mus); takt++; naechst += d; } }
})();
