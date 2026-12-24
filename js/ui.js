/* Pfotenbund – Fenster, Porträts, Dialoge, Aussehen, Tier-Werkstatt */
(() => {
'use strict';
const T = THREE, PB = window.PB, $ = s => document.querySelector(s), UI = PB.ui = {};
const esc = UI.esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const el = UI.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

/* ---------- Porträts über einen zweiten kleinen Renderer ---------- */
let R, S, C; const bilder = new Map(), kiste = new T.Box3();
function atelier() { if (R) return; R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); S = new T.Scene(); const h = new T.HemisphereLight('#e6eeff', '#c4b0d0', 1.85), d = new T.DirectionalLight('#fff1d8', 2.2); d.position.set(3, 5, 6); S.add(h, d); C = new T.PerspectiveCamera(26, 1, .1, 80); }
UI.portraet = m => {
  const mensch = !m.art, k = mensch ? 'M' + JSON.stringify(m) : m.art + JSON.stringify(m.rezept || '') + (m.aspekt || '') + (m.f1 || '') + (m.f2 || '') + (m.band || '') + (m.glanz ? 'G' : '');
  if (!bilder.has(k)) {
    atelier(); R.setPixelRatio(1); R.setSize(224, 224, false); const f = mensch ? PB.mensch(m) : PB.figurVon(m); f.blinz = 9; f.t = .4; f.tick(0); f.g.rotation.y = .42; S.add(f.g);
    const g = f.innen.children[1].geometry; if (!g.boundingBox) g.computeBoundingBox(); kiste.copy(g.boundingBox); const q = f.R.gr, h = (kiste.max.y - kiste.min.y) * q, b = Math.max(kiste.max.x - kiste.min.x, (kiste.max.z - kiste.min.z) * .72) * q; let y = kiste.min.y * q + h / 2 + f.innen.position.y, w = Math.max(h, b * .92) * .5 / Math.tan(13 * Math.PI / 180) * 1.03 + .3;
    if (mensch) { y = 1.06; w = 2.5; } C.position.set(0, y + .12 * q, w); C.lookAt(0, y, 0); const wo = PB.U.uWolk.value; PB.U.uWolk.value = 0; R.render(S, C); PB.U.uWolk.value = wo; if (bilder.size > 90) bilder.delete(bilder.keys().next().value); bilder.set(k, R.domElement.toDataURL()); f.weg();
  }
  return bilder.get(k);
};
/* Drehbare Figur für das Pfotenbuch: zeichnet mit demselben kleinen Renderer auf eine eigene Fläche */
UI.buehne = (c, m, d, farbig = true) => {
  atelier(); const f = PB.figurVon(m), x = c.getContext('2d'), n = c.width; f.g.rotation.y = .42; const g = f.innen.children[1].geometry; if (!g.boundingBox) g.computeBoundingBox(); const q = f.R.gr, b = g.boundingBox.clone(), h = (b.max.y - b.min.y) * q, r = Math.max(Math.abs(b.min.x), b.max.x, Math.abs(b.min.z), b.max.z) * q, y = b.min.y * q + h / 2, w = Math.max(h * .56, r * 1.02) / Math.tan(13 * Math.PI / 180) * 1.05 + r * .7; let F_ = f, zieh = null, dreh = .5, an = true, t0 = performance.now(), pose = 0;
  const bild = t => { if (!an) return; requestAnimationFrame(bild); if (!c.isConnected) return aus(); const dt = Math.min(.05, (t - t0) / 1e3); t0 = t; if (pose > 0 && (pose -= dt) <= 0) F_.setze('ruhe'); if (!zieh) { F_.g.rotation.y += dreh * dt; dreh += (.5 - dreh) * dt; } F_.tick(dt); S.add(F_.g); R.setPixelRatio(1); R.setSize(n, n, false); C.position.set(0, y + h * .1, w); C.lookAt(0, y, 0); const wo = PB.U.uWolk.value; PB.U.uWolk.value = 0; R.render(S, C); PB.U.uWolk.value = wo; F_.g.removeFromParent(); x.clearRect(0, 0, n, n); x.drawImage(R.domElement, 0, 0); if (!farbig) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3a2f4a'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'source-over'; } };
  const aus = () => { if (!an) return; an = false; F_.weg(); }; requestAnimationFrame(bild);
  c.onpointerdown = e => { zieh = e.clientX; dreh = 0; c.setPointerCapture?.(e.pointerId); }; c.onpointermove = e => { if (zieh === null) return; const v = e.clientX - zieh; zieh = e.clientX; F_.g.rotation.y += v * .012; dreh = Math.max(-6, Math.min(6, v * .6)); }; c.onpointerup = c.onpointercancel = () => zieh = null;
  d.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => { F_.setze('ruhe'); F_.setze(b.dataset.pose); pose = b.dataset.pose === 'schlaf' ? 4 : 1.6; PB.ton.fx(b.dataset.pose === 'angriff' ? 'hieb' : b.dataset.pose === 'sieg' ? 'wahl' : 'schlaf'); }); const gl = d.querySelector('[data-glanz]'); let schein = false; if (gl) gl.onclick = () => { schein = !schein; const a = F_.g.rotation.y; F_.weg(); F_ = PB.figurVon({ ...m, glanz: schein ? 1 : 0 }); F_.g.rotation.y = a; F_.blitz = 1; gl.classList.toggle('rot', schein); PB.ton.fx('splitter'); };
  return aus;
};
UI.elem = e => PB.ELEMENTE[e] ? `<span class="elem" style="background:${PB.ELEMENTE[e].f}">${PB.ELEMENTE[e].i} ${e}</span>` : '';
UI.bal = (a, b, k = '') => { const q = Math.max(0, Math.min(1, a / b)) || 0; return `<div class="bal ${k}"><i class="${k ? '' : q < .25 ? 'knapp' : q < .5 ? 'halb' : ''}" style="width:${q * 100}%"></i></div>`; };
/* Zustände im Kampf, dazu die Spur eines Elements in seiner Farbe */
UI.zustand = st => { const e = PB.regeln.spurVon({ st }); return [...Object.keys(st).map(s => PB.STATUS[s]).filter(Boolean), ...(e ? [`<i class="spur" style="--e:${PB.ELEMENTE[e].f}">${PB.ELEMENTE[e].i} ${PB.SPUR[e]}</i>`] : [])].join(' · '); };
/* Teamkarten; im Kampf mit Statusanzeige und Name des Mitspielers */
let teamHtml = ''; UI.team = (t, dran = -1, kampf) => { const h = t.map((m, i) => `<div class="karte ${i === dran ? 'dran' : ''} ${m.kp <= 0 ? 'ko' : ''} ${m.fremd ? 'fremd' : ''}"><img src="${UI.portraet(m)}" alt=""><div class="r"><div class="n"><b>${esc(m.name)}</b><span>St. ${m.lv}</span></div>${UI.bal(m.kp, m.max.kp)}${UI.bal(m.mp, m.max.mp, 'mp')}<div class="wert"><span>KP ${Math.max(0, m.kp)}/${m.max.kp}</span><span>MP ${m.mp}</span></div>${m.fremd ? `<div class="von">${esc(m.fremd)}</div>` : ''}${kampf && m.st ? `<div class="status">${UI.zustand(m.st)}</div>` : ''}</div></div>`).join(''); if (h !== teamHtml) $('#team').innerHTML = teamHtml = h; $('#team').dataset.n = t.length; };
UI.meld = (t, d = 2800) => { const L = $('#meldungen'); while (L.children.length > 3) L.firstChild.remove(); const e = el(`<div class="meld" style="animation-duration:${d}ms">${esc(t)}</div>`); L.append(e); setTimeout(() => e.remove(), d); };
UI.blende = async (an, weiss) => { const b = $('#blende'); b.classList.toggle('weiss', !!weiss); b.classList.toggle('weg', !an); await new Promise(r => setTimeout(r, 420)); };
UI.laden = (p, name) => { const l = $('#laden'); if (p === false) { l.style.display = 'none'; return; } l.style.display = 'flex'; if (name) l.querySelector('b').textContent = name; l.querySelector('i').style.width = Math.round(p * 100) + '%'; };

/* ---------- Fenster ---------- */
UI.offen = () => $('#fenster').style.display === 'flex';
const zeig = UI.zeig = (inhalt, breit, k = '') => { const f = $('#fenster'); f.innerHTML = ''; f.className = k; const d = el(`<div class="fen ${breit ? 'breit' : ''}" role="dialog"></div>`); typeof inhalt === 'string' ? d.innerHTML = inhalt : d.append(inhalt); f.append(d); f.style.display = 'flex'; return d; };
const zu = UI.zu = () => { const f = $('#fenster'); f.style.display = 'none'; f.innerHTML = ''; f.onclick = null; };
const tastatur = () => !document.body.classList.contains('touch');
/* Auswahl → Promise(Index) · −1 = zurück */
UI.wahl = ({ titel, text = '', opt, zurueck = 'Zurück', breit, raster }) => new Promise(ok => {
  const d = zeig(`<h2>${esc(titel)}</h2>${text ? `<div class="text">${text}</div>` : ''}<div class="liste ${raster ? 'raster ' + (raster === true ? '' : raster) : ''}"></div><div class="reihe"></div>`, breit || raster), l = d.querySelector('.liste'), ende = i => { PB.ton.fx(i < 0 ? 'zu' : 'wahl'); zu(); ok(i); };
  opt.forEach((o, i) => { const b = el(`<button class="kn ${o.rot ? 'rot' : ''}">${o.bild ? `<img src="${o.bild}" alt="">` : ''}<div>${esc(o.t)}${o.info ? `<small>${o.info}</small>` : ''}</div>${o.rechts || ''}</button>`); b.disabled = !!o.aus; b.onclick = () => ende(i); l.append(b); });
  if (zurueck) { const b = el(`<button class="kn" data-zu>${esc(zurueck)}</button>`); b.onclick = () => ende(-1); d.querySelector('.reihe').append(b); }
  if (tastatur()) (d.querySelector('.liste .kn:not(:disabled)') || d.querySelector('.kn'))?.focus({ preventScroll: true });
});
UI.ja = async (titel, text, ja = 'Ja', nein = 'Nein') => await UI.wahl({ titel, text, opt: [{ t: ja, rot: true }], zurueck: nein }) === 0;
UI.hinweis = (titel, text, w = 'Weiter') => UI.wahl({ titel, text, opt: [], zurueck: w });
/* Texteingabe → Text oder null */
UI.eingabe = ({ titel, text = '', wert = '', max = 12, platz = '', ok: k = 'Fertig', gross }) => new Promise(ok => {
  const d = zeig(`<h2>${esc(titel)}</h2>${text ? `<div class="text">${text}</div>` : ''}<input type="text" maxlength="${max}" value="${esc(wert)}" placeholder="${esc(platz)}" autocomplete="off" autocorrect="off" spellcheck="false" class="${gross ? 'code' : ''}" ${gross ? 'autocapitalize="characters"' : ''} aria-label="${esc(titel)}"><div class="reihe"><button class="kn rot" data-ok>${esc(k)}</button><button class="kn" data-zu>Zurück</button></div>`), i = d.querySelector('input');
  const f = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } PB.ton.fx('wahl'); zu(); ok(v); }; d.querySelector('[data-ok]').onclick = f; d.querySelector('[data-zu]').onclick = () => { PB.ton.fx('zu'); zu(); ok(null); }; i.onkeydown = e => { if (e.key === 'Enter') { f(); e.preventDefault(); e.stopPropagation(); } }; i.focus();
});
/* Wartefenster: { zu(), text(t), p } – p wird bei „Abbrechen“ erfüllt */
UI.warte = (titel, text = '', knopf = 'Abbrechen') => { const d = zeig(`<h2>${esc(titel)}</h2><div class="text" data-t>${esc(text)}</div><div class="punkte"><i></i><i></i><i></i></div><div class="reihe">${knopf ? `<button class="kn" data-zu>${esc(knopf)}</button>` : ''}</div>`); let ab; const p = new Promise(r => ab = r), h = { p, zu() { if (d.isConnected) zu(); }, text(t) { d.querySelector('[data-t]').textContent = t; } }; const b = d.querySelector('[data-zu]'); if (b) b.onclick = () => { PB.ton.fx('zu'); h.zu(); ab('ab'); }; return h; };
/* Gespräch: Zeilen nacheinander, Tippen blättert weiter */
UI.rede = (name, zeilen) => new Promise(ok => {
  let i = 0, n = 0, t = 0; const av = PB.LEUTE[name], d = zeig(`<img src="${av ? UI.portraet(av) : ''}" alt=""><div class="sag"><b>${esc(name)}</b><p></p></div><button class="kn" data-zu>Weiter</button>`, true, 'unten'), p = d.querySelector('p'), k = d.querySelector('.kn');
  const zeile = () => { n = 0; clearInterval(t); t = setInterval(() => { n += 2; p.textContent = zeilen[i].slice(0, n); if (n % 6 === 0) PB.ton.fx('sprich'); if (n >= zeilen[i].length || !d.isConnected) clearInterval(t); }, 28); k.textContent = i < zeilen.length - 1 ? 'Weiter' : 'Alles klar'; };
  const vor = e => { e?.stopPropagation(); if (n < zeilen[i].length) { n = 999; clearInterval(t); p.textContent = zeilen[i]; return; } PB.ton.fx('klick'); if (++i >= zeilen.length) { clearInterval(t); zu(); ok(); } else zeile(); }; k.onclick = vor; $('#fenster').onclick = vor; if (tastatur()) k.focus({ preventScroll: true }); zeile();
});
addEventListener('keydown', e => {
  const w = UI.offen() ? $('#fenster') : $('#befehle').children.length ? $('#befehle') : $('#titel').style.display === 'flex' ? $('#titel') : null; if (!w || /INPUT|SELECT/.test(document.activeElement?.tagName) && e.key !== 'Escape') return;
  const b = [...w.querySelectorAll('.kn:not(:disabled)')], i = b.indexOf(document.activeElement), v = { ArrowDown: 1, s: 1, ArrowRight: 1, ArrowUp: -1, w: -1, ArrowLeft: -1 }[e.key];
  if (v && b.length) { b[(i + v + b.length) % b.length].focus(); PB.ton.fx('klick'); e.preventDefault(); e.stopImmediatePropagation(); }
  if (e.key === 'e' && i >= 0) { b[i].click(); e.preventDefault(); e.stopImmediatePropagation(); } if (e.key === 'Escape') { const z = w.querySelector('[data-zu]'); if (z) { z.click(); e.stopImmediatePropagation(); e.preventDefault(); } }
}, true);

/* ---------- Steckbrief und Ergebnis ---------- */
UI.kurz = m => ({ t: m.name, bild: UI.portraet(m), info: `Stufe ${m.lv} · ${esc(PB.artName(m.art))}${m.plus ? ' +' + m.plus : ''}<br>KP ${m.kp}/${m.max.kp}`, rechts: UI.elem(m.el) });
UI.steckbrief = (m, opt = []) => { const A = PB.ARTEN[m.art], B = m.band && PB.BAENDER[m.band]; return UI.wahl({ titel: m.name + (m.plus ? ' +' + m.plus : ''), breit: true, opt, text: `<div class="steck"><img src="${UI.portraet(m)}" alt=""><div>${UI.elem(m.el)} ${m.aspekt ? 'Aspekt: ' + UI.elem(m.aspekt) : ''}<p>${esc(A.info)}</p><div class="werte"><div>Stufe<b>${m.lv}</b></div><div>KP<b>${m.kp}/${m.max.kp}</b></div><div>Angriff<b>${m.ang}</b></div><div>MP<b>${m.mp}/${m.max.mp}</b></div><div>Abwehr<b>${m.abw}</b></div><div>Tempo<b>${m.tem}</b></div><div>Weisheit<b>${m.wei}</b></div><div>Art<b>${esc(PB.artName(m.art))}</b></div></div><div class="wert"><span>Erfahrung</span><span>${m.xp} / ${PB.xpBis(m.lv)}</span></div>${UI.bal(m.xp, PB.xpBis(m.lv), 'xp')}<p>Halsband: <b>${B ? esc(B.n) + '</b> (' + esc(B.info) + ')' : 'keins</b>'}${m.anh && PB.ANHAENGER[m.anh] ? `<br>Anhänger: <b>${esc(PB.ANHAENGER[m.anh].n)}</b> (${esc(PB.ANHAENGER[m.anh].info)})` : ''}</p><p>${m.faeh.map(f => `<b>${PB.FAEH[f].n}</b> (${PB.FAEH[f].mp} MP): ${PB.FAEH[f].info}`).join('<br>')}</p></div></div>` }); };
UI.vorstellung = (m, titel, text) => UI.wahl({ titel, zurueck: 'Weiter', opt: [], text: `<span class="gross"><img src="${UI.portraet(m)}" alt=""></span>${text}` });
UI.ergebnis = ({ xp, taler, L }) => UI.wahl({ titel: 'Geschafft!', zurueck: 'Weiter', opt: [], text: `<p class="lohn"><b>+${xp}</b> Erfahrung${taler ? ` · <b>+${taler}</b> Taler` : ''}</p><div class="erg">${L.map(q => `<div><img src="${UI.portraet(q.m)}" alt=""><div><b>${esc(q.m.name)}</b> <span>St. ${q.m.lv}</span>${q.auf.length ? '<em>Stufe gestiegen!</em>' : ''}${UI.bal(q.m.xp, PB.xpBis(q.m.lv), 'xp')}${q.auf.flatMap(a => a.neu).map(f => `<small>Neu gelernt: <b>${PB.FAEH[f].n}</b></small>`).join('')}</div></div>`).join('')}</div>` });

/* ---------- Drehbare Vorschau ---------- */
function vorschau(cv, bau, o = {}) {
  atelier(); const g2 = cv.getContext('2d'); cv.width = cv.height = 560; let F = null, dreh = .45, zieh = null, lauf = true, z = 0, letzt = performance.now(); const neu = () => { F?.weg(); F = bau(); };
  const mal = t => { if (!lauf || !cv.isConnected) { F?.weg(); return; } const dt = Math.min(.05, (t - letzt) / 1000); letzt = t; if (zieh === null) dreh += dt * .25; F.tick(dt); F.g.rotation.y = dreh; S.add(F.g); R.setPixelRatio(1); R.setSize(560, 560, false); C.position.set(0, o.y || 1.0, o.w || 4.1); C.lookAt(0, o.z || .68, 0); R.render(S, C); F.g.removeFromParent(); g2.clearRect(0, 0, 560, 560); g2.drawImage(R.domElement, 0, 0); requestAnimationFrame(mal); };
  cv.onpointerdown = e => { zieh = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (zieh !== null) { dreh += (e.clientX - zieh) * .012; zieh = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => zieh = null; neu(); requestAnimationFrame(mal);
  return { spaeter() { clearTimeout(z); z = setTimeout(neu, 110); }, halt() { lauf = false; } };
}
/* ---------- Eigene Spielfigur ---------- */
const FARBEN = { haut: ['#ffe4d6', '#ffd9bd', '#f2c9a8', '#d9a27c', '#b87c56', '#8a5a3c', '#5e3c2a'], haar: ['#2f2430', '#5a3a28', '#8a4f28', '#e8b84a', '#d8553f', '#e8e4f0', '#3f4f8f', '#6fbf5a', '#e87ab0', '#8f6ad8'], jacke: ['#f4f0e6', '#e2506a', '#3f8fe0', '#58b257', '#f0a848', '#8f7ad6', '#38405e', '#2f8fae'], akzent: ['#e2506a', '#ffcb45', '#3f8fe0', '#58b257', '#8f7ad6', '#ffffff', '#38405e'], hose: ['#38405e', '#5a4636', '#2b2f48', '#6a3a34', '#4a6a4a', '#8a8a96'], auge: ['#d9713f', '#4a8ad0', '#58a868', '#7a4a2a', '#8f6ad8', '#2f8fae'] };
UI.aussehen = (name = '', av = PB.AVATAR, { neu } = {}) => new Promise(ok => {
  const a = { ...PB.AVATAR, ...av }, d = zeig(`<h2>${neu ? 'Wer bist du?' : 'Aussehen ändern'}</h2><div class="werk"><div><canvas class="dreh"></canvas><div class="reihe mitte"><button class="kn" data-wuerfel>Zufällig</button></div></div><div class="felder eins"><label>Dein Name<input type="text" maxlength="12" value="${esc(name)}" placeholder="Name" autocomplete="off"></label><label>Frisur<select>${[['wild', 'Wild'], ['kurz', 'Kurz'], ['lang', 'Lang'], ['zopf', 'Zöpfe'], ['dutt', 'Dutt']].map(([k, n]) => `<option value="${k}" ${a.frisur === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${[['haut', 'Haut'], ['haar', 'Haare'], ['auge', 'Augen'], ['jacke', 'Jacke'], ['akzent', 'Schal'], ['hose', 'Hose']].map(([k, n]) => `<div class="tupfer" data-k="${k}"><span>${n}</span>${FARBEN[k].map(f => `<button style="background:${f}" data-f="${f}" aria-label="${n} ${f}"></button>`).join('')}</div>`).join('')}</div></div><div class="reihe"><button class="kn rot" data-ok>${neu ? 'Weiter' : 'Übernehmen'}</button><button class="kn" data-zu>Zurück</button></div>`, true), V = vorschau(d.querySelector('.dreh'), () => PB.mensch(a), { y: 1.15, z: .82, w: 4.3 }), sel = d.querySelector('select'), inp = d.querySelector('input');
  const mark = () => { d.querySelectorAll('.tupfer button').forEach(b => b.classList.toggle('an', a[b.parentNode.dataset.k] === b.dataset.f)); sel.value = a.frisur; V.spaeter(); }; mark(); d.querySelectorAll('.tupfer button').forEach(b => b.onclick = () => { a[b.parentNode.dataset.k] = b.dataset.f; PB.ton.fx('klick'); mark(); }); sel.onchange = () => { a.frisur = sel.value; mark(); };
  d.querySelector('[data-wuerfel]').onclick = () => { for (const k in FARBEN) a[k] = FARBEN[k][Math.random() * FARBEN[k].length | 0]; a.frisur = ['wild', 'kurz', 'lang', 'zopf', 'dutt'][Math.random() * 5 | 0]; PB.ton.fx('klick'); mark(); };
  d.querySelector('[data-ok]').onclick = () => { const n = inp.value.trim(); if (!n) { UI.meld('Gib dir noch einen Namen.'); inp.focus(); return; } V.halt(); PB.ton.fx('wahl'); zu(); ok({ name: n, avatar: a }); }; d.querySelector('[data-zu]').onclick = () => { V.halt(); PB.ton.fx('zu'); zu(); ok(null); };
});
UI.namen = (a, b) => new Promise(ok => {
  const d = zeig(`<h2>Wie heißen die beiden?</h2><div class="text">Sie sind nach dem Foto gebaut und begleiten dich als Erste.</div><div class="paar">${[a, b].map((m, i) => `<label><img src="${UI.portraet(m)}" alt=""><input type="text" maxlength="12" value="${esc(m.name)}" autocomplete="off" aria-label="Name Tier ${i + 1}"><small>${i ? 'Ruhig: heilt und stärkt das Team' : 'Mutig: schnell und angriffslustig'}</small></label>`).join('')}</div><div class="reihe"><button class="kn rot">Abenteuer beginnen</button><button class="kn" data-zu>Zurück</button></div>`), E = d.querySelectorAll('input');
  d.querySelector('.kn').onclick = () => { PB.ton.fx('wahl'); [a, b].forEach((m, i) => m.name = E[i].value.trim() || m.name); zu(); ok(true); }; d.querySelector('[data-zu]').onclick = () => { PB.ton.fx('zu'); zu(); ok(false); };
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
/* Baut oder ändert ein eigenes Tier → { name, rezept, foto, art } oder null */
UI.tierBauen = (alt, { titel, art, abbruch = 'Abbrechen' } = {}) => new Promise(ok => {
  const r = { ...(alt?.rezept || { tier: 'Katze', fell: 'kurz', muster: 'tabby', grund: '#d9a368', abz: '#8a4f28', bauch: '#fff3df', nase: '#d98a86', auge: '#6cc24e' }) }; let foto = alt?.foto || null, ziel = 'grund', pruef = false;
  const wv = (n, o, v) => `<select data-f="${n}">${o.map(([a, b]) => `<option value="${a}" ${v === a ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const d = zeig(`<h2>${esc(titel || (alt ? alt.name + ' bearbeiten' : 'Neues Tier'))}</h2><div class="werk"><div><canvas class="dreh"></canvas></div><div class="felder">
    <label class="ganz">Name<input type="text" maxlength="12" data-name value="${esc(alt?.name || '')}" placeholder="Name deines Tiers" autocomplete="off"></label>
    <label>Tierart${wv('tier', [['Katze', 'Katze'], ['Hund', 'Hund'], ['Hase', 'Hase']], r.tier)}</label>${art || alt ? '' : '<label>Wesen<select data-art><option value="Mondpfote">Mutig (Angriff)</option><option value="Sternpfote">Fürsorglich (Heilung)</option></select></label>'}
    <label>Fell${wv('fell', [['kurz', 'Kurz'], ['lang', 'Lang und flauschig']], r.fell)}</label><label>Muster${wv('muster', [['point', 'Maske (Ragdoll, Siam)'], ['tabby', 'Getigert'], ['zwei', 'Zweifarbig'], ['fleck', 'Gefleckt'], ['uni', 'Einfarbig']], r.muster)}</label>
    <div class="farben">${[['grund', 'Fell'], ['abz', 'Muster'], ['bauch', 'Brust'], ['auge', 'Augen'], ['nase', 'Nase']].map(([k, n]) => `<label data-z="${k}">${n}<input type="color" value="${r[k]}"></label>`).join('')}</div>
    <div class="foto"><canvas width="240" height="240"></canvas><div><p>Ein Foto liefert passende Farben. Zum Nachbessern oben eine Farbe wählen und ins Foto tippen. Das Bild bleibt auf deinem Gerät und wird nur im Koop deinem Mitspieler gezeigt.</p><label class="kn">Foto wählen<input type="file" accept="image/*" hidden></label></div></div></div></div><div class="reihe"><button class="kn rot" data-ok>${alt ? 'Änderungen übernehmen' : 'Tier aufnehmen'}</button><button class="kn" data-zu>${esc(abbruch)}</button></div>`, true);
  const fc = d.querySelector('.foto canvas'), fx = fc.getContext('2d', { willReadFrequently: true }), V = vorschau(d.querySelector('.dreh'), () => PB.figurVon({ art: 'Mondpfote', rezept: r, aspekt: alt?.aspekt }));
  d.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { r[s.dataset.f] = s.value; V.spaeter(); });
  const setzF = (k, v) => { r[k] = v; d.querySelector(`[data-z=${k}] input`).value = v; V.spaeter(); }, waehl = k => { ziel = k; d.querySelectorAll('[data-z]').forEach(l => l.classList.toggle('an', l.dataset.z === k)); }; waehl('grund');
  d.querySelectorAll('[data-z]').forEach(l => { const i = l.querySelector('input'); l.addEventListener('pointerdown', () => waehl(l.dataset.z)); i.oninput = () => { r[l.dataset.z] = i.value; V.spaeter(); }; });
  d.querySelector('[type=file]').onchange = e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), b = new Image(); b.onload = () => { const s = 240 / Math.max(b.width, b.height); fx.clearRect(0, 0, 240, 240); fx.drawImage(b, 120 - b.width * s / 2, 120 - b.height * s / 2, b.width * s, b.height * s); URL.revokeObjectURL(u); pruef = true; const durch = fx.getImageData(1, 1, 1, 1).data[3] < 40; let q = fc.toDataURL('image/webp', .82); if (!q.startsWith('data:image/webp')) q = durch ? fc.toDataURL('image/png') : fc.toDataURL('image/jpeg', .82); foto = { src: q }; const v = vorschlag(fx, 240, 240); if (v) for (const k in v) if (v[k]) setzF(k, v[k]); }; b.onerror = () => { URL.revokeObjectURL(u); UI.meld('Dieses Bild lässt sich nicht öffnen. Bitte JPG oder PNG nehmen.'); }; b.src = u; };
  fc.onclick = e => { if (!pruef) return UI.meld('Bitte zuerst ein Foto wählen.'); const q = fc.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 240, y = (e.clientY - q.top) / q.height * 240, D = fx.getImageData(Math.max(0, x - 2), Math.max(0, y - 2), 5, 5).data; let s = [0, 0, 0], n = 0; for (let i = 0; i < D.length; i += 4) if (D[i + 3] > 128) { s[0] += D[i]; s[1] += D[i + 1]; s[2] += D[i + 2]; n++; } if (n) setzF(ziel, '#' + s.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('')); };
  d.querySelector('[data-zu]').onclick = () => { V.halt(); PB.ton.fx('zu'); zu(); ok(null); };
  d.querySelector('[data-ok]').onclick = () => { const n = d.querySelector('[data-name]').value.trim(); if (!n) { UI.meld('Gib deinem Tier noch einen Namen.'); d.querySelector('[data-name]').focus(); return; } const w = art || alt?.art || d.querySelector('[data-art]').value; V.halt(); zu(); PB.ton.fx('bund'); ok({ name: n, rezept: r, foto, art: w }); };
});
UI.werkstatt = async (eigene, fertig) => {
  for (;;) { const i = await UI.wahl({ titel: 'Tier-Werkstatt', text: 'Baue echte Tiere nach. Ein Foto hilft bei den Farben.', opt: [{ t: 'Neues Tier', info: 'Katze, Hund oder Hase', rot: true, aus: eigene().length >= 8 }, ...eigene().map(m => ({ t: m.name + ' bearbeiten', info: `${esc(m.rezept.tier)} · Stufe ${m.lv}`, bild: UI.portraet(m) }))] }); if (i < 0) return; const alt = i ? eigene()[i - 1] : null, e = await UI.tierBauen(alt); if (e) await fertig(alt, e); }
};
})();
