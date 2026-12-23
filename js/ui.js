/* Pfotenbund – Fenster, Porträts, Tier-Werkstatt */
(() => {
'use strict';
const T = THREE, PB = window.PB, $ = s => document.querySelector(s), UI = PB.ui = {};
const esc = UI.esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const el = UI.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

/* ---------- Porträts über einen zweiten kleinen Renderer ---------- */
let R, S, C, bilder = new Map();
function atelier() { if (R) return; R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); S = new T.Scene(); const h = new T.HemisphereLight('#e6eeff', '#c4b0d0', 1.85), d = new T.DirectionalLight('#fff1d8', 2.2); d.position.set(3, 5, 6); S.add(h, d); C = new T.PerspectiveCamera(26, 1, .1, 50); }
const frei = f => { f.g.removeFromParent(); f.mat.dispose(); };
UI.portraet = (m, held) => {
  const k = held ? 'held' : m.art + JSON.stringify(m.rezept || '') + (m.aspekt || '') + (m.f1 || '') + (m.f2 || '');
  if (!bilder.has(k)) {
    atelier(); R.setPixelRatio(1); R.setSize(256, 256, false); const f = held ? new PB.Figur(PB.heldRezept(), 'held') : PB.figurVon(m); f.blinz = 9; f.t = .4; f.tick(0); f.g.rotation.y = .42; S.add(f.g);
    const boss = m?.art === 'Daemmerhirsch', y = boss ? 2.5 : f.R.gang === 'huepf' ? .5 : f.R.gang === 'schweb' ? .82 : held ? 1.0 : .82, w = boss ? 7 : f.R.gang === 'vier' ? 2.5 : f.R.gang === 'zwei' ? 3 : 3.2; C.position.set(0, y + .1, w); C.lookAt(0, y, 0); R.render(S, C); bilder.set(k, R.domElement.toDataURL()); frei(f);
  }
  return bilder.get(k);
};
UI.elem = e => `<span class="elem" style="background:${PB.ELEMENTE[e].f}">${PB.ELEMENTE[e].i} ${e}</span>`;
UI.bal = (a, b, k = '') => { const q = Math.max(0, Math.min(1, a / b)); return `<div class="bal ${k}"><i class="${k ? '' : q < .25 ? 'knapp' : q < .5 ? 'halb' : ''}" style="width:${q * 100}%"></i></div>`; };
UI.team = (t, dran) => { $('#team').innerHTML = t.map(m => `<div class="karte ${m === dran ? 'dran' : ''} ${m.kp <= 0 ? 'ko' : ''}"><img src="${UI.portraet(m)}" alt=""><div class="r"><div class="n">${esc(m.name)}<span>St. ${m.lv}</span></div>${UI.bal(m.kp, m.max.kp)}${UI.bal(m.mp, m.max.mp, 'mp')}<div class="wert"><span>KP ${Math.max(0, m.kp)}/${m.max.kp}</span><span>MP ${m.mp}</span></div></div></div>`).join(''); };
UI.meld = t => { const e = el(`<div class="meld">${esc(t)}</div>`); $('#meldungen').append(e); setTimeout(() => e.remove(), 2800); };
UI.blende = async (an, weiss) => { const b = $('#blende'); b.classList.toggle('weiss', !!weiss); b.classList.toggle('weg', !an); await new Promise(r => setTimeout(r, 420)); };

/* ---------- Fenster ---------- */
UI.offen = () => $('#fenster').style.display === 'flex';
const zeig = UI.zeig = (inhalt, breit) => { const f = $('#fenster'); f.innerHTML = ''; const d = el(`<div class="fen ${breit ? 'breit' : ''}" role="dialog"></div>`); typeof inhalt === 'string' ? d.innerHTML = inhalt : d.append(inhalt); f.append(d); f.style.display = 'flex'; return d; };
const zu = UI.zu = () => { $('#fenster').style.display = 'none'; $('#fenster').innerHTML = ''; };
/* Auswahl → Promise(Index) · −1 = zurück */
UI.wahl = ({ titel, text = '', opt, zurueck = 'Zurück', breit }) => new Promise(ok => {
  const d = zeig(`<h2>${esc(titel)}</h2>${text ? `<p>${text}</p>` : ''}<div class="liste"></div><div class="reihe"></div>`, breit), l = d.querySelector('.liste'), ende = i => { PB.ton.fx(i < 0 ? 'zu' : 'wahl'); zu(); ok(i); };
  opt.forEach((o, i) => { const b = el(`<button class="kn ${o.rot ? 'rot' : ''}">${o.bild ? `<img src="${o.bild}" alt="">` : ''}<div>${esc(o.t)}${o.info ? `<small>${o.info}</small>` : ''}</div>${o.rechts || ''}</button>`); b.disabled = !!o.aus; b.onclick = () => ende(i); l.append(b); });
  if (zurueck) { const b = el(`<button class="kn" data-zu>${esc(zurueck)}</button>`); b.onclick = () => ende(-1); d.querySelector('.reihe').append(b); }
  (d.querySelector('.liste .kn:not(:disabled)') || d.querySelector('.kn'))?.focus({ preventScroll: true });
});
addEventListener('keydown', e => {
  const w = UI.offen() ? $('#fenster') : $('#befehle').children.length ? $('#befehle') : $('#titel').style.display === 'flex' ? $('#titel') : null; if (!w || /INPUT|SELECT/.test(document.activeElement?.tagName) && e.key !== 'Escape') return;
  const b = [...w.querySelectorAll('.kn:not(:disabled)')], i = b.indexOf(document.activeElement), v = { ArrowDown: 1, s: 1, ArrowRight: 1, ArrowUp: -1, w: -1, ArrowLeft: -1 }[e.key];
  if (v && b.length) { b[(i + v + b.length) % b.length].focus(); PB.ton.fx("klick"); e.preventDefault(); e.stopImmediatePropagation(); }
  if (e.key === 'e' && i >= 0) { b[i].click(); e.preventDefault(); e.stopImmediatePropagation(); } if (e.key === 'Escape') { const z = w.querySelector('[data-zu]'); if (z) { z.click(); e.stopImmediatePropagation(); e.preventDefault(); } }
}, true);
UI.steckbrief = m => UI.wahl({ titel: m.name, breit: true, opt: [], text: `<div class="steck"><img src="${UI.portraet(m)}" alt=""><div>${UI.elem(m.el)} ${m.aspekt ? 'Aspekt: ' + UI.elem(m.aspekt) : ''}<p style="margin:9px 0">${esc(PB.ARTEN[m.art].info)}</p><div class="werte"><div>Stufe<b>${m.lv}</b></div><div>KP<b>${m.kp}/${m.max.kp}</b></div><div>Angriff<b>${m.ang}</b></div><div>MP<b>${m.mp}/${m.max.mp}</b></div><div>Abwehr<b>${m.abw}</b></div><div>Tempo<b>${m.tem}</b></div><div>Weisheit<b>${m.wei}</b></div><div>Art<b>${PB.artName(m.art)}</b></div></div><div class="wert" style="margin-top:9px"><span>Erfahrung</span><span>${m.xp} / ${PB.xpBis(m.lv)}</span></div>${UI.bal(m.xp, PB.xpBis(m.lv), 'xp')}<p style="margin:10px 0 0">${m.faeh.map(f => `<b>${PB.FAEH[f].n}</b> (${PB.FAEH[f].mp} MP): ${PB.FAEH[f].info}`).join('<br>')}</p></div></div>` });
UI.vorstellung = (m, titel, text) => UI.wahl({ titel, zurueck: 'Weiter', opt: [], text: `<span style="display:block;text-align:center"><img src="${UI.portraet(m)}" alt="" style="width:min(280px,60vw);border-radius:20px;border:4px solid var(--tinte);background:radial-gradient(#fff,#9edcf8)"></span>${text}` });
UI.namen = (a, b) => new Promise(ok => {
  const d = zeig(`<h2>Wie heißen deine beiden?</h2><p>Sie sind nach deinem Foto gebaut und begleiten dich als Erste.</p><div class="paar">${[a, b].map((m, i) => `<label><img src="${UI.portraet(m)}" alt=""><input type="text" maxlength="12" value="${esc(m.name)}" aria-label="Name Tier ${i + 1}"><small>${i ? 'Ruhig: heilt und stärkt das Team' : 'Mutig: schnell und angriffslustig'}</small></label>`).join('')}</div><p>Weitere eigene Tiere baust du später unter <b>Menü → Tier-Werkstatt</b>.</p><div class="reihe"><button class="kn rot">Abenteuer beginnen</button></div>`);
  const E = d.querySelectorAll('input'); d.querySelector('.kn').onclick = () => { PB.ton.fx('wahl'); [a, b].forEach((m, i) => m.name = E[i].value.trim() || m.name); zu(); ok(); };
});

/* ---------- Tier-Werkstatt ---------- */
function vorschlag(ctx, w, h) { // schlägt Fellfarben aus dem Foto vor
  const D = ctx.getImageData(0, 0, w, h).data, P = []; let durch = 0; for (let i = 3; i < D.length; i += 4) if (D[i] < 40) durch++;
  const frei = durch > w * h * .08; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = (y * w + x) * 4; if (D[i + 3] < 200 || !frei && ((x / w - .5) / .36) ** 2 + ((y / h - .5) / .4) ** 2 > 1) continue; P.push([D[i], D[i + 1], D[i + 2]]); }
  if (P.length < 20) return null; const he = c => .3 * c[0] + .59 * c[1] + .11 * c[2]; let K = [0, .25, .5, .75, .98].map(q => [...P].sort((a, b) => he(a) - he(b))[Math.floor(q * (P.length - 1))]), N;
  for (let r = 0; r < 9; r++) { const s = K.map(() => [0, 0, 0, 0]); for (const p of P) { let b = 0, m = 1e9; K.forEach((k, i) => { const d = (p[0] - k[0]) ** 2 + (p[1] - k[1]) ** 2 + (p[2] - k[2]) ** 2; if (d < m) { m = d; b = i; } }); s[b][0] += p[0]; s[b][1] += p[1]; s[b][2] += p[2]; s[b][3]++; } K = s.map((q, i) => q[3] ? q.slice(0, 3).map(v => v / q[3]) : K[i]); N = s.map(q => q[3] / P.length); }
  const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), O = K.map((k, i) => ({ k, n: N[i], h: he(k) })).sort((a, b) => b.n - a.n), grund = O[0], abz = O.filter(o => o !== grund && o.n > .05).sort((a, b) => Math.abs(b.h - grund.h) - Math.abs(a.h - grund.h))[0] || O[1];
  const A = P.filter(p => { const M = Math.max(...p), m = Math.min(...p); return M > 85 && (p[2] === M ? (M - m) / M > .16 : p[1] === M && (M - m) / M > .28); }); const auge = A.length > 4 && A.length < P.length * .06 ? A.reduce((s, p) => s.map((v, i) => v + p[i] / A.length), [0, 0, 0]) : null;
  const [g, z] = grund.n < abz.n * 1.6 && abz.h > grund.h ? [abz, grund] : [grund, abz]; const satt = c => { const M = Math.max(...c) || 1; return c.map(v => Math.min(240, M * 1.7) * (v / M) ** 1.7); };
  const hl = g.k.map(v => he(g.k) > 120 ? v + (255 - v) * .42 : v); return { grund: hex(hl), abz: hex(z.k), auge: auge && hex(satt(auge)) };
}
UI.werkstatt = async (eigene, fertig) => {
  const i = await UI.wahl({ titel: 'Tier-Werkstatt', text: 'Baue deine echten Tiere nach. Ein Foto hilft bei den Farben und bleibt auf diesem Gerät.', opt: [{ t: 'Neues Tier', info: 'Katze, Hund oder Hase', rot: true }, ...eigene.map(m => ({ t: m.name + ' bearbeiten', info: `${m.rezept.tier} · Stufe ${m.lv}`, bild: UI.portraet(m) }))] });
  if (i < 0) return; const alt = i ? eigene[i - 1] : null, r = { ...(alt?.rezept || { tier: 'Katze', fell: 'kurz', muster: 'tabby', grund: '#d9a368', abz: '#8a4f28', bauch: '#fff3df', nase: '#d98a86', auge: '#6cc24e' }) }; let foto = alt?.foto || null, ziel = 'grund', pruef = false;
  const wv = (n, o, v) => `<select data-f="${n}">${o.map(([a, b]) => `<option value="${a}" ${v === a ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const d = zeig(`<h2>${alt ? esc(alt.name) + ' bearbeiten' : 'Neues Tier'}</h2><div class="werk"><div><canvas class="dreh"></canvas><p style="text-align:center;margin:8px 0 0;font-size:13px">Ziehen zum Drehen</p></div><div class="felder">
    <label class="ganz">Name<input type="text" maxlength="12" data-name value="${esc(alt?.name || '')}" placeholder="Name deines Tiers"></label>
    <label>Tierart${wv('tier', [['Katze', 'Katze'], ['Hund', 'Hund'], ['Hase', 'Hase']], r.tier)}</label><label>Wesen<select data-art ${alt ? 'disabled' : ''}><option value="Mondpfote">Mutig (Angriff)</option><option value="Sternpfote" ${alt?.art === 'Sternpfote' ? 'selected' : ''}>Fürsorglich (Heilung)</option></select></label>
    <label>Fell${wv('fell', [['kurz', 'Kurz'], ['lang', 'Lang und flauschig']], r.fell)}</label><label>Muster${wv('muster', [['point', 'Maske (Ragdoll, Siam)'], ['tabby', 'Getigert'], ['zwei', 'Zweifarbig'], ['fleck', 'Gefleckt'], ['uni', 'Einfarbig']], r.muster)}</label>
    <div class="farben">${[['grund', 'Fell'], ['abz', 'Muster'], ['bauch', 'Brust'], ['auge', 'Augen'], ['nase', 'Nase']].map(([k, n]) => `<label data-z="${k}">${n}<input type="color" value="${r[k]}"></label>`).join('')}</div>
    <div class="foto"><canvas width="240" height="240"></canvas><div><p>Foto laden, dann übernimmt das Spiel passende Farben. Zum Nachbessern oben eine Farbe wählen und ins Foto tippen.</p><label class="kn" style="display:inline-block;font-size:14px">Foto wählen<input type="file" accept="image/*" hidden></label></div></div></div></div><div class="reihe"><button class="kn rot" data-ok>${alt ? 'Änderungen übernehmen' : 'Tier aufnehmen'}</button><button class="kn" data-zu>Abbrechen</button></div>`, true);
  atelier(); const cv = d.querySelector('.dreh'), g2 = cv.getContext('2d'), fc = d.querySelector('.foto canvas'), fx = fc.getContext('2d', { willReadFrequently: true }); cv.width = cv.height = 640; let F, dreh = .45, zieh = null, lauf = true, warte = 0, letzt = performance.now();
  const bau = () => { if (F) frei(F); F = PB.figurVon({ art: 'Mondpfote', rezept: r, aspekt: alt?.aspekt }); }, spaeter = () => { clearTimeout(warte); warte = setTimeout(bau, 130); }; bau();
  const mal = t => { if (!lauf || !d.isConnected) { frei(F); return; } const dt = Math.min(.05, (t - letzt) / 1000); letzt = t; if (zieh === null) dreh += dt * .25; F.tick(dt); F.g.rotation.y = dreh; S.add(F.g); R.setSize(640, 640, false); C.position.set(0, 1.0, 4.1); C.lookAt(0, .68, 0); R.render(S, C); F.g.removeFromParent(); g2.clearRect(0, 0, 640, 640); g2.drawImage(R.domElement, 0, 0); requestAnimationFrame(mal); }; requestAnimationFrame(mal);
  cv.onpointerdown = e => { zieh = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (zieh !== null) { dreh += (e.clientX - zieh) * .012; zieh = e.clientX; } }; cv.onpointerup = () => zieh = null;
  d.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { r[s.dataset.f] = s.value; spaeter(); });
  const setzF = (k, v) => { r[k] = v; d.querySelector(`[data-z=${k}] input`).value = v; spaeter(); }, waehl = k => { ziel = k; d.querySelectorAll('[data-z]').forEach(l => l.classList.toggle('an', l.dataset.z === k)); }; waehl('grund');
  d.querySelectorAll('[data-z]').forEach(l => { const i = l.querySelector('input'); l.addEventListener('pointerdown', () => waehl(l.dataset.z)); i.oninput = () => { r[l.dataset.z] = i.value; spaeter(); }; });
  d.querySelector('[type=file]').onchange = e => { const f = e.target.files[0]; if (!f) return; const l = new FileReader(); l.onload = () => { const b = new Image(); b.onload = () => { const s = 240 / Math.max(b.width, b.height); fx.clearRect(0, 0, 240, 240); fx.drawImage(b, 120 - b.width * s / 2, 120 - b.height * s / 2, b.width * s, b.height * s); pruef = true; foto = { src: fc.toDataURL('image/webp', .85) }; const v = vorschlag(fx, 240, 240); if (v) for (const k in v) if (v[k]) setzF(k, v[k]); }; b.onerror = () => UI.meld('Dieses Bild lässt sich nicht öffnen. Bitte JPG oder PNG nehmen.'); b.src = l.result; }; l.readAsDataURL(f); };
  fc.onclick = e => { if (!pruef) return UI.meld('Bitte zuerst ein Foto wählen.'); const q = fc.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 240, y = (e.clientY - q.top) / q.height * 240, D = fx.getImageData(Math.max(0, x - 2), Math.max(0, y - 2), 5, 5).data; let s = [0, 0, 0], n = 0; for (let i = 0; i < D.length; i += 4) if (D[i + 3] > 128) { s[0] += D[i]; s[1] += D[i + 1]; s[2] += D[i + 2]; n++; } if (n) setzF(ziel, '#' + s.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('')); };
  await new Promise(ok => { d.querySelector('[data-zu]').onclick = () => { lauf = false; zu(); ok(); }; d.querySelector('[data-ok]').onclick = () => { const n = d.querySelector('[data-name]').value.trim(); if (!n) { UI.meld('Gib deinem Tier noch einen Namen.'); d.querySelector('[data-name]').focus(); return; } lauf = false; zu(); PB.ton.fx('bund'); if (alt) { alt.name = n; alt.rezept = r; alt.foto = foto; } fertig(alt, { name: n, rezept: r, foto }, d.querySelector('[data-art]').value); ok(); }; });
};
})();
