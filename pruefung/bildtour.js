/* Prüfhilfe Bildtour: await helfer(tag) startet das Spiel und legt __hin(id, x, z, blick, neigung, tag) an (reist hin, räumt Gegner weg, wartet auf ein helles Bild) */
window.w = ms => new Promise(r => setTimeout(r, ms));
if (!window.__err) { window.__err = []; addEventListener('error', e => __err.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); const ce = console.error; console.error = (...a) => { __err.push(a.map(String).join(' ').slice(0, 1500)); ce(...a); }; }
window.helfer = async (tag = .15) => {
  await new Promise(r => { const s = document.createElement('script'); s.src = 'pruefung/start.js?' + Date.now(); s.onload = r; document.head.append(s); }); await start(tag); await w(400); window.S = __spiel;
  window.__heil = () => S.st.team.forEach(m => { m.kp = m.max.kp; m.mp = m.max.mp; });
  window.__ruhe = () => { for (const q of S.wild) { q.da = false; q.wieder = 1e12; } PB.feinde.L.forEach(F => { F.da = false; F.f.g.visible = false; }); };
  window.__weg = async () => { const t = performance.now(); while ((S.modus !== 'welt' || PB.ui.offen()) && performance.now() - t < 25000) { if (S.modus === 'kampf') { PB.kampf.tempo = 12; __heil(); klick('Fliehen') || klick('Kämpfen'); } if (PB.ui.offen()) { const L = [...document.querySelectorAll('#fenster .kn')]; (L.find(b => /Weiter|Alles klar|Gut|Aufstehen|Zurück|Behalten/.test(b.textContent)) || L.at(-1))?.click(); } await w(120); } PB.kampf.tempo = 1; return S.modus; };
  window.__hin = async (id, x, z, y, p, t) => { await __weg(); if (S.st.insel !== id) { await S.reise(id); await bis(() => S.modus === 'welt', 30000); } __ruhe(); await schau(id, x, z, y, p, t); __ruhe(); await bis(() => +getComputedStyle(document.querySelector('#blende')).opacity < .02, 8000); await w(1000); return { m: S.modus, fps: S.fps, err: __err.slice(0, 2) }; };
  return S.st.name + ' ' + S.st.insel;
};
