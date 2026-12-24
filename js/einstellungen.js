/* Pfotenbund – Einstellungen: Ton-Regler, Grafikstufen, Kampf, Steuerung, Spielstand */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, esc = UI.esc, EI = PB.einst = {};
/* sch Bildschärfe, pf Pflanzen, sh Schatten, ef Leuchten und Farbstimmung, bl bewegtes Licht, sp Spiegelungen */
const STUFEN = { auto: { sch: 1, pf: 2, sh: 1, ef: 1, bl: 1, sp: 2 }, schoen: { sch: 2, pf: 2, sh: 1, ef: 1, bl: 1, sp: 2 }, mittel: { sch: 1, pf: 1, sh: 1, ef: 1, bl: 1, sp: 1 }, sparsam: { sch: 0, pf: 0, sh: 0, ef: 0, bl: 0, sp: 0 } }, NAME = { auto: 'Automatisch', schoen: 'Schön', mittel: 'Mittel', sparsam: 'Sparsam', eigen: 'Eigene' };
EI.vor = { tempo: 1, musik: 70, klang: 70, guete: 'auto', gr: {}, blut: 1, fx: 0, vib: 1, kam: 100, kreuz: 0 };
const zahl = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, Math.round(+v))) : d;
/* Alte Stände kennen nur an und aus: ton 0/1 und musik 0/1 */
EI.sauber = e => { e = e && typeof e === 'object' ? e : {}; const alt = e.klang === undefined, g = e.gr && typeof e.gr === 'object' ? e.gr : {}; return { tempo: zahl(e.tempo, 1, 3, 1), klang: alt ? e.ton === 0 ? 0 : 70 : zahl(e.klang, 0, 100, 70), musik: alt ? e.musik === 0 || e.ton === 0 ? 0 : 70 : zahl(e.musik, 0, 100, 70), guete: NAME[e.guete] ? e.guete : 'auto', gr: { sch: zahl(g.sch, 0, 2, 1), pf: zahl(g.pf, 0, 2, 2), sh: zahl(g.sh, 0, 1, 1), ef: zahl(g.ef, 0, 1, 1), bl: zahl(g.bl, 0, 1, 1), sp: zahl(g.sp, 0, 2, 2) }, blut: zahl(e.blut === false ? 0 : e.blut, 0, 1, 1), fx: zahl(e.fx, 0, 1, 0), vib: zahl(e.vib, 0, 1, 1), kam: zahl(e.kam, 40, 200, 100), kreuz: zahl(e.kreuz, 0, 1, 0) }; };
EI.grafik = e => STUFEN[e.guete] || { ...STUFEN.auto, ...e.gr };

const regler = (k, t, v, a, b, s, h = '') => `<div class="regler"><span>${t}</span><button class="kn" data-m="${k}" data-d="${-s}" aria-label="${t} weniger">−</button><input type="range" data-r="${k}" min="${a}" max="${b}" step="5" value="${v}" aria-label="${t}"><button class="kn" data-m="${k}" data-d="${s}" aria-label="${t} mehr">+</button><b data-w="${k}">${v ? v + ' %' : 'aus'}</b></div>${h}`;
const reihe = (k, t, L, v) => `<div class="stufen" role="group" aria-label="${t}"><span>${t}</span><div>${L.map(([w, n]) => `<button class="kn ${String(w) === String(v) ? 'an' : ''}" data-s="${k}" data-v="${w}" aria-pressed="${String(w) === String(v)}">${n}</button>`).join('')}</div></div>`;
const JN = [[1, 'An'], [0, 'Aus']];
/* tu: { ton(), grafik(), aussehen(), sichern(), laden(), kopien(), kopie(ort) } – liefert true, wenn ein anderer Spielstand geladen wurde */
EI.auf = (e, tu) => new Promise(ok => {
  let rolle = 0, merk = null;
  const zeig = () => {
    const G = EI.grafik(e), K = tu.kopien(), d = UI.zeig(`<h2>Einstellungen</h2><div class="einst">
      <h3>Ton</h3>${regler('musik', 'Musik', e.musik, 0, 100, 10)}${regler('klang', 'Geräusche', e.klang, 0, 100, 10)}
      <h3>Grafik</h3>${reihe('guete', 'Stufe', Object.entries(NAME).filter(([k]) => k !== 'eigen' || e.guete === 'eigen'), e.guete)}<p class="klein">Automatisch passt sich an, wenn es ruckelt. Sparsam hilft, wenn das Handy warm wird.</p>${reihe('sch', 'Schärfe', [[0, 'Niedrig'], [1, 'Mittel'], [2, 'Hoch']], G.sch)}${reihe('pf', 'Pflanzen', [[0, 'Wenig'], [1, 'Mittel'], [2, 'Dicht']], G.pf)}${reihe('sh', 'Schatten', JN, G.sh)}${reihe('ef', 'Lichteffekte', JN, G.ef)}${reihe('bl', 'Bewegtes Licht', JN, G.bl)}${reihe('sp', 'Spiegelungen', [[0, 'Aus'], [1, 'Mittel'], [2, 'Hoch']], G.ef ? G.sp : 0)}${G.ef ? '' : '<p class="klein">Spiegelungen brauchen Lichteffekte.</p>'}
      <h3>Kampf</h3>${reihe('tempo', 'Tempo', [[1, '×1'], [2, '×2'], [3, '×3']], e.tempo)}${reihe('fx', 'Effekte', [[0, 'Volle Wucht'], [1, 'Ruhig']], e.fx || 0)}<p class="klein">Ruhig: kein Wackeln, keine Blitzbilder, keine Zeitlupe.</p>${reihe('blut', 'Blut', JN, e.blut)}
      <h3>Steuerung</h3>${regler('kam', 'Kamera', e.kam, 40, 200, 20)}${document.body.classList.contains('touch') ? reihe('kreuz', 'Steuerkreuz', JN, e.kreuz || 0) + '<p class="klein">An: Menüs und Kämpfe lassen sich auch mit Kreuz, A und B bedienen. Aus: Tippen genügt, dafür ist mehr zu sehen.</p>' : ''}${navigator.vibrate ? reihe('vib', 'Vibration', JN, e.vib) : ''}
      <h3>Spielstand</h3><div class="liste menue"><button class="kn" data-a="aussehen">Aussehen ändern</button><button class="kn" data-a="sichern">Als Datei sichern</button><button class="kn" data-a="laden">Aus Datei laden</button>${K.length ? '<button class="kn" data-a="kopie">Ältere Sicherung</button>' : ''}</div></div><div class="reihe"><button class="kn" data-zu>Fertig</button></div>`, true, 'einstfen'), box = d;
    box.scrollTop = rolle; if (merk && PB.tasten.steuer) { const b = d.querySelector(merk); if (b) PB.tasten.fokus(b); }
    const setz = (k, v) => { const r = d.querySelector(`[data-r="${k}"]`); v = Math.min(+r.max, Math.max(+r.min, v)); e[k] = v; r.value = v; d.querySelector(`[data-w="${k}"]`).textContent = v ? v + ' %' : 'aus'; if (k !== 'kam') tu.ton(); };
    d.querySelectorAll('[data-r]').forEach(r => { r.oninput = () => setz(r.dataset.r, +r.value); r.onchange = () => r.dataset.r === 'klang' && PB.ton.fx('taler'); }); d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { setz(b.dataset.m, e[b.dataset.m] + +b.dataset.d); PB.ton.fx(b.dataset.m === 'klang' ? 'taler' : 'klick'); });
    d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s, v = b.dataset.v; if (k === 'guete') { if (v !== 'eigen') e.guete = v; } else if (['sch', 'pf', 'sh', 'ef', 'bl', 'sp'].includes(k)) { e.gr = { ...EI.grafik(e), [k]: +v }; if (k === 'sp' && +v) e.gr.ef = 1; e.guete = 'eigen'; } else e[k] = +v; if (k === 'vib' && +v) PB.haptik(30); PB.ton.fx('klick'); if (k !== 'blut' && k !== 'vib' && k !== 'kreuz') tu.grafik(); rolle = box.scrollTop; merk = `[data-s="${k}"][data-v="${v}"]`; zeig(); });
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const a = b.dataset.a; PB.ton.fx('wahl'); rolle = box.scrollTop; if (a === 'aussehen') await tu.aussehen(); if (a === 'sichern') await tu.sichern(); if (a === 'laden' && await tu.laden()) return ok(true); if (a === 'kopie') { const i = await UI.wahl({ titel: 'Ältere Sicherung laden', text: '<p>Dein jetziger Stand wird dabei ersetzt. Sichere ihn vorher als Datei, falls du ihn noch brauchst.</p>', opt: K.map(q => ({ t: q.t, info: esc(q.info) })) }); if (i >= 0 && await UI.ja('Wirklich ersetzen?', `<p>${esc(K[i].info)}</p>`, 'Ja, diesen Stand laden', 'Nein')) { tu.kopie(K[i]); return ok(true); } } zeig(); });
    d.querySelector('[data-zu]').onclick = () => { PB.ton.fx('zu'); UI.zu(); ok(false); };
  }; zeig();
});
})();
