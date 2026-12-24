/* Pfotenbund – Kampfdarstellung: spielt die Ereignisse aus regeln.js ab und fragt Befehle ab */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, $ = s => document.querySelector(s), { FAEH, ELEMENTE, ARTEN, DINGE, fx } = PB, RG = PB.regeln;
const V = (x, y, z) => new T.Vector3(x, y, z), zuf = (a, b) => a + Math.random() * (b - a);
const K = PB.kampf = { tempo: 1, aktiv: false, cam: { p: V(0, 3, 10), z: V(0, 1, 0) } }; let E, tweens = [], schock = 0, kippe = 0, kippZ = 0, camZ = K.cam;
const warte = ms => new Promise(r => setTimeout(r, ms / K.tempo)), tween = (ms, f) => new Promise(ok => tweens.push({ t: 0, d: ms / 1000, f, ok }));
const sag = t => { const s = $('#sprech'); s.textContent = t; K.unten = s.getBoundingClientRect().bottom; }, U = id => E.U.find(u => u.id === id), lebt = L => L.filter(u => u.kp > 0 && !u.weg), mitte = u => { const p = u.f.g.position.clone(); p.y += u.hoch * .55; return p; };
function zahl(u, t, k = '') { const e = UI.el(`<div class="zahl ${k}">${UI.esc(t)}</div>`), p = u.f.g.position.clone(); p.y += u.hoch * .8; p.project(PB.kamera); e.style.left = Math.max(40, Math.min(innerWidth - 40, (p.x * .5 + .5) * innerWidth + zuf(-14, 14))) + 'px'; e.style.top = (-p.y * .5 + .5) * innerHeight - (k === 'wort' ? 48 : 0) + 'px'; $('#zahlen').append(e); setTimeout(() => e.remove(), 950); }
/* ---------- Kamera: quer von der Seite, hochkant schräg von hinten ---------- */
const hoch = () => PB.kamera.aspect < .85;
const total = () => { const g = E.boss; if (hoch()) { const q = Math.min(1.35, Math.max(1, .5 / PB.kamera.aspect)); const pad = document.body.classList.contains('pad') && document.body.classList.contains('touch') ? 1 : 0, v = (E.links.length > 3 ? 1.13 : 1) * (1 + pad * .13), u = (E.links.length > 3 ? 1.35 : 0) + pad * 1.05; return { p: V(-11.6 * q * v, (g ? 7 : 7.6) * q * v - u * .4, 5.4 * q * v), z: V((g ? 1.4 : .5) - u * .5, (g ? -.9 : -1.9) - u, 0) }; } const q = Math.max(1, 1.45 / PB.kamera.aspect), n = E.links.length > 3 ? 1.12 : 1, f = innerHeight < 480 ? 1 : 0; return { p: V((g ? -1 : 0) - f * 3.4, 2.7 * q * n + .3 + f * 2.6, (g ? 10.4 : 9) * q * n * (1 + f * .1)), z: V((g ? .9 : .55) + f * 1.6, (g ? 1.1 : .2) - f * 1, 0) }; };
addEventListener('resize', () => setTimeout(() => { if (K.aktiv && $('#befehle').children.length) kam(); }, 60));
const nah = (u, w = 3.6) => { const p = u.f.g.position, s = u.s, g = u.gross ? 1.9 : 1, h = hoch() ? 1.5 : 1; return { p: V(p.x + s * 1.5 * g, u.hoch * .75 + .45 * h, p.z + w * g * h), z: V(p.x + s * .25, u.hoch * (hoch() ? .28 : .55), p.z) }; };
const kam = z => camZ = z || total();
const karten = dran => UI.team(E.links.map(u => ({ ...u.m, kp: u.kp, mp: u.mp, st: u.st, fremd: E.koop && !u.mein ? E.partner : null })), E.links.indexOf(dran), true);

/* Große Tiere stehen hinten, kleine vorn: so verdeckt niemand das Team */
const aufstellung = L => { const P = L.map(u => u.basis).sort((a, b) => a.z - b.z); [...L].sort((a, b) => b.wucht - a.wucht).forEach((u, i) => { u.basis = P[i]; u.f.g.position.copy(u.basis); }); return L; };
function sicht(e, links, i, n) {
  const A = ARTEN[e.m.art], g = !!A.boss || !!A.legende && !links, f = PB.figurVon(e.m), geo = f.innen.children[1].geometry, oben = (geo.boundingBox || (geo.computeBoundingBox(), geo.boundingBox)).max.y * f.R.gr, s = links ? 1 : -1, z = n === 1 ? 0 : (i - (n - 1) / 2) * (n > 3 ? 1.42 : 1.75), u = { id: e.u, m: { ...e.m, foto: E.fotos[e.m.id] }, wucht: oben, kp: e.kp, mp: e.mp, st: { ...e.st }, f, s, mein: e.bes === E.ich, hoch: A.boss ? 1.45 * f.R.gr : g ? oben * .86 : Math.min(2.2, Math.max(1.2, oben * .86)), gross: g, basis: V(-s * (g ? 3.1 : 2.4 + (i % 2) * (n > 3 ? 1.15 : n === 3 && links ? -.8 : .75)), 0, z) };
  f.g.position.copy(u.basis); f.g.rotation.y = s * (Math.PI / 2) - s * (links ? .5 : g ? .6 : .85); if (u.kp <= 0) f.setze('ko'); E.s.add(f.g);
  if (E.koop && links) { const r = new T.Mesh(new T.RingGeometry(.62, .74, 40), new T.MeshBasicMaterial({ color: u.mein ? '#ffcb45' : '#5fe08a', transparent: true, opacity: .85, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = .03; f.g.add(r); } return u;
}
function tafeln() { $('#gegner').innerHTML = ''; E.rechts.forEach(u => { u.el = UI.el('<button class="g"></button>'); u.el.onclick = () => u.waehl?.(); $('#gegner').append(u.el); }); }
K.tick = (dt, cam) => {
  if (!E) return; dt *= K.tempo; E.arena.tick(dt); for (const u of E.U) { if (u.st.schlaf && u.kp > 0 && u.f.zust === 'ruhe') u.f.setze('schlaf'); else if (!u.st.schlaf && u.f.zust === 'schlaf') u.f.setze('ruhe'); u.f.tick(dt); }
  tweens = tweens.filter(q => { q.t += dt; const k = Math.min(1, q.t / q.d); q.f(k); if (k >= 1) q.ok(); return k < 1; });
  const c = K.cam, a = 1 - Math.exp(-dt * 5.5), t = PB.uZeit.value; c.p.lerp(camZ.p, a); c.z.lerp(camZ.z, a); schock = Math.max(0, schock - dt * 2.6);
  cam.position.set(c.p.x + Math.sin(t * .35) * .35 + (Math.random() - .5) * schock * .35, c.p.y + Math.sin(t * .5) * .08 + (Math.random() - .5) * schock * .35, c.p.z); cam.lookAt(c.z); kippe += (kippZ - kippe) * (1 - Math.exp(-dt * 3)); if (Math.abs(kippe) > .001) cam.rotateZ(kippe);
  const ort = []; for (const u of E.rechts) { if (!u.el) continue; const da = u.kp > 0 && !u.weg; u.el.style.display = da ? '' : 'none'; if (!da) continue; const p = u.f.g.position.clone(); p.y += u.hoch + (u.gross ? .75 : .22); p.project(cam); ort.push([u, Math.max(74, Math.min(innerWidth - 74, (p.x * .5 + .5) * innerWidth)), Math.max(112, (-p.y * .5 + .5) * innerHeight)]); const h = `<b><i style="background:${ELEMENTE[u.m.el].f}">${ELEMENTE[u.m.el].i}</i>${UI.esc(u.m.name)} <small>St. ${u.m.lv}</small></b>${UI.bal(u.kp, u.m.max.kp)}<span>${Object.keys(u.st).map(s => PB.STATUS[s]).filter(Boolean).join(' · ')}</span>`; if (u.h !== h) u.el.innerHTML = u.h = h; }
  /* Namensschilder weichen einander nach oben aus */ ort.sort((a, b) => b[2] - a[2]).forEach((a, i) => { for (let n = 0; n < 4; n++) for (let j = 0; j < i; j++) if (Math.abs(a[1] - ort[j][1]) < 132 && Math.abs(a[2] - ort[j][2]) < 37) a[2] = ort[j][2] - 37; }); const tief = Math.min(...ort.map(a => a[2])), frei = Math.max(96, (K.unten || 0) + 46), ab = tief < frei ? frei - tief : 0; for (const [u, x, y] of ort) { u.el.style.left = x + 'px'; u.el.style.top = y + ab + 'px'; }
};
/* ---------- Befehle ---------- */
function befehl(kopf, opt, zurueck, gitter, hinweis) {
  return new Promise(ok => {
    if (E.aus) return ok(-2); const b = $('#befehle'); b.className = gitter ? 'gitter' : ''; b.innerHTML = `<div class="kopf">${UI.esc(kopf)}</div>`; const info = UI.el('<div class="info tafel"></div>'), ende = i => { PB.ton.fx(i < 0 ? 'zu' : 'klick'); b.innerHTML = ''; E.U.forEach(u => { u.waehl = null; u.el?.classList.remove('wahl'); }); E.abbruch = null; ok(i); }; E.abbruch = () => ende(-2);
    opt.forEach((o, i) => { const k = UI.el(`<button class="kn ${o.rot ? 'rot' : ''}" ${o.el ? `style="--e:${ELEMENTE[o.el].f}"` : ''}><span>${UI.esc(o.t)}</span><small>${UI.esc(o.r || '')}</small></button>`); if (o.el) k.classList.add('el'); k.disabled = !!o.aus; k.onclick = () => ende(i); k.onfocus = k.onmouseenter = () => { info.textContent = o.i || ''; }; if (o.u && !o.aus) { o.u.waehl = () => ende(i); o.u.el?.classList.add('wahl'); } b.append(k); });
    if (zurueck) { const k = UI.el('<button class="kn" data-zu><span>Zurück</span></button>'); k.onclick = () => ende(-1); b.append(k); }
    if (opt.some(o => o.i)) { info.textContent = opt.find(o => !o.aus)?.i || ''; b.append(info); } if (!document.body.classList.contains('touch')) b.querySelector('.kn:not(:disabled)')?.focus({ preventScroll: true }); if (hinweis) info.textContent = hinweis;
  });
}
const wen = async (L, kopf, el) => { if (L.length === 1) return L[0]; const i = await befehl(kopf, L.map(u => { const w = el ? PB.wirkung(el, u.m.el) : 1; return { t: u.m.name, r: w > 1 ? 'sehr wirksam' : w < 1 ? 'kaum wirksam' : `KP ${u.kp}`, u }; }), true); return i < 0 ? null : L[i]; };
async function plane() {
  let item = null; const st = PB.stand, S = E.S, ich = E.ich, meine = () => lebt(E.links.filter(u => u.mein)), wild = S.typ === 'wild';
  for (;;) {
    if (E.aus) return null; kam(); karten(); if (!meine().length) return { art: 'kampf', b: {} }; const w = RG.warnung(S), pl = RG.platzDran(S); sag(w ? w.text : pl ? pl.vor : 'Was soll dein Team tun?'); if (w) { const u = U(w.u); if (u) fx.stoss(E.s, mitte(u), ELEMENTE[u.m.el].f, 'ring', 16, { kraft: 2, schwer: -1 }); }
    const bu = Math.round(S.bund[ich]), voll = bu >= 100, ho = st.beutel, nutz = k => ho[k] > 0 && (DINGE[k].heil || DINGE[k].mp || DINGE[k].wieder || DINGE[k].honig), hat = Object.keys(DINGE).some(nutz) && S.typ !== 'duell';
    const opt = [{ t: 'Kämpfen', r: 'Auto', i: 'Deine Tiere entscheiden selbst.' }, { t: 'Befehle', i: 'Du wählst für jedes Tier einzeln.' }, { t: voll ? 'Bundkraft!' : 'Bundkraft', r: bu + ' %', rot: voll, aus: !voll, i: E.koop ? 'Alle greifen zusammen an. Nutzt ihr sie beide in derselben Runde, wird sie viel stärker.' : 'Alle deine Tiere greifen gemeinsam an.' }];
    if (wild) opt.push({ t: 'Anfreunden', i: E.koop ? 'Zeigt eure Stärke. Zusammen beeindruckt ihr mehr, und beide bekommen das Monster.' : 'Alle zeigen ihre Stärke. Geschwächte Monster schließen sich leichter an.' }); opt.push({ t: 'Beutel', r: item ? '✓' : '', aus: !hat || !!item, i: 'Ein Gegenstand pro Runde, danach kannst du noch handeln.' }); if (wild) opt.push({ t: 'Fliehen', i: 'Zurück auf die Insel' }); if (S.typ === 'duell') opt.push({ t: 'Aufgeben', i: 'Das Duell beenden' });
    const i = await befehl('Runde ' + S.runde + (pl ? ' · ' + pl.n : '') + (item ? ' · ' + DINGE[item.was].n + ' bereit' : ''), opt, false, true, pl ? `${pl.n}: ${pl.info}` : ''); if (i === -2) return null; const t = opt[i].t;
    if (t === 'Kämpfen') return { art: 'kampf', b: {}, item }; if (t === 'Bundkraft!') return { art: 'bund', item }; if (t === 'Fliehen') return { art: 'flucht' }; if (t === 'Aufgeben') return { art: 'aufgabe' };
    if (t === 'Anfreunden') { const z = await wen(lebt(E.rechts), 'Mit wem anfreunden?'); if (z) return { art: 'freund', z: z.id, item }; continue; }
    if (t === 'Beutel') { const L = Object.keys(DINGE).filter(k => nutz(k) && (!DINGE[k].honig || wild)), j = await befehl('Beutel', L.map(k => ({ t: DINGE[k].n, r: '×' + ho[k], i: DINGE[k].info })), true, true); if (j < 0) continue; const D = DINGE[L[j]], tot = E.links.filter(u => u.kp <= 0), ziele = D.honig ? lebt(E.rechts) : D.wieder ? tot : lebt(E.links); if (!ziele.length) { sag('Dafür ist gerade niemand da.'); await warte(900); continue; } const z = D.alle ? ziele[0] : await wen(ziele, 'Für wen?'); if (z) item = { was: L[j], z: z.id }; continue; }
    if (t === 'Befehle') {
      const b = {}, L = meine().filter(u => !u.st.schlaf); let n = 0; if (!L.length) { sag('Deine Tiere schlafen gerade.'); await warte(900); return { art: 'kampf', b, item }; }
      while (n >= 0 && n < L.length) {
        const u = L[n]; karten(u); kam(nah(u, 4.4)); sag(`Was soll ${u.m.name} tun?`);
        const o = [{ t: 'Angriff', i: 'Normaler Angriff ohne MP' }, ...u.m.faeh.map(f => ({ t: FAEH[f].n, r: RG.kosten(S, u.m, f) + ' MP', aus: RG.kosten(S, u.m, f) > u.mp, i: FAEH[f].info, el: FAEH[f].el === 'eigen' ? u.m.el : FAEH[f].el })), { t: 'Schützen', i: 'Weniger als halber Schaden in dieser Runde' }], j = await befehl(u.m.name, o, true, true); if (j === -2) return null;
        if (j < 0) { n--; continue; } if (j === o.length - 1) { b[u.id] = { art: 'schutz' }; n++; continue; }
        const f = j ? u.m.faeh[j - 1] : null, zi = f ? FAEH[f].ziel : 'einer'; let z = null; if (['einer', 'freund', 'gefallen'].includes(zi)) { kam(); const Z = zi === 'einer' ? lebt(E.rechts) : zi === 'freund' ? lebt(E.links) : E.links.filter(q => q.kp <= 0); if (!Z.length) { sag('Niemand ist erschöpft.'); await warte(900); continue; } z = await wen(Z, zi === 'einer' ? 'Welcher Gegner?' : 'Wem helfen?', zi === 'einer' && f ? RG.elVon(u, f) : null); if (!z) continue; } b[u.id] = f ? { art: 'faeh', f, z: z?.id } : { art: 'angriff', z: z.id }; n++;
      }
      if (n >= 0) return { art: 'kampf', b, item };
    }
  }
}
/* ---------- Ereignisse abspielen ---------- */
async function schnitt(u, F) {
  const k = u.id + F.n; if (E.gezeigt.has(k) || !ARTEN[u.m.art].tier && !u.gross && !ARTEN[u.m.art].fusion) return; E.gezeigt.add(k); const s = $('#schnitt'), b = s.querySelector('.bildchen'), P = u.m.foto; s.style.setProperty('--f', ELEMENTE[u.m.aspekt || u.m.el].f); s.querySelector('b').textContent = F.n;
  b.className = 'bildchen' + (P?.teil === 0 ? ' links' : P?.teil ? ' rechts' : ''); b.style.cssText = P ? `background-image:url("${P.src}");${P.teil !== undefined ? `background-size:auto 128%;background-position:${P.teil ? 98 : 2}% 12%;aspect-ratio:.5;width:auto` : ''}` : `background-image:url("${UI.portraet(u.m)}")`; s.style.display = 'block'; PB.ton.fx(u.m.rezept?.tier === 'Katze' ? 'miau' : 'zauber'); await new Promise(r => setTimeout(r, 900 / Math.min(1.5, K.tempo))); s.style.display = 'none';
}
const stand = e => { const u = U(e.u); if (!u) return null; if (Number.isFinite(e.kp)) u.kp = e.kp; if (Number.isFinite(e.mp)) u.mp = e.mp; if (e.st) u.st = { ...e.st }; return u; };
/* Blut: Tiere bluten rot, Steinwesen bröckeln, Pflanzen verlieren Saft. Abschaltbar in den Einstellungen. */
const SAFT = { Natur: '#4c6b1c', Erde: '#5b4a3c', Eis: '#8fc4dc', Licht: '#c99a3a', Schatten: '#2b1038' };
const klecks = r => { const g = new T.BufferGeometry(), P = [0, 0, 0], I = [], n = 26, a = Math.random() * 9, b = Math.random() * 9; for (let i = 0; i < n; i++) { const w = i / n * 6.283, zack = Math.max(0, Math.sin(w * 5 + a) * Math.sin(w * 3 + b)), k = r * (.62 + .16 * Math.sin(w * 2 + b) + .1 * Math.sin(w * 7 + a) + .75 * zack * zack); P.push(Math.cos(w) * k, Math.sin(w) * k, 0); I.push(0, i + 1, (i + 1) % n + 1); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
function blut(z, el, e) { if (PB.stand?.einst.blut === 0) return; const A = ARTEN[z.m.art], f = !A.tier && SAFT[z.m.el] || '#8c0a18', n = e.ko ? 26 : e.k ? 18 : el ? 5 : 9, p = mitte(z); fx.stoss(E.s, p, f, 'rund', n, { kraft: e.ko || e.k ? 4 : 2.8, hoch: 1.4, schwer: 9, dauer: .75, gr: .17, rein: 1 });
  const L = E.lachen ||= []; for (let i = 0, k = e.ko ? 7 : e.k ? 4 : 2; i < k; i++) { const r = (e.ko ? .3 : .14) * (.5 + Math.random()), m = new T.Mesh(klecks(r), new T.MeshBasicMaterial({ color: f, transparent: true, opacity: .78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), a = Math.random() * 6.283, w = Math.random() * (e.ko ? .9 : 1.3); m.rotation.x = -Math.PI / 2; m.scale.y = .6 + Math.random() * .5; m.position.set(z.f.g.position.x + Math.sin(a) * w, .035 + L.length * .0004, z.f.g.position.z + Math.cos(a) * w); E.s.add(m); L.push(m); } while (L.length > 46) { const m = L.shift(); m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
async function faellt(u) { await warte(240); u.f.setze('ko'); PB.ton.fx('ko'); if (u.s < 0) setTimeout(() => { if (!E || u.kp > 0) return; fx.stoss(E.s, mitte(u), '#ffffff', 'tropfen', 12, { hoch: 1, schwer: 1 }); u.f.g.visible = false; }, 650 / K.tempo); }
const steht = u => { u.f.g.visible = true; u.f.setze('ruhe'); };
async function triff(e, el, wer) {
  const z = stand(e); if (!z) return; blut(z, el, e); z.f.setze('treffer'); z.f.blitz = 1; schock = e.k || e.ko ? .8 : .4; PB.ton.fx(e.k ? 'krit' : 'hieb'); PB.haptik?.(e.k || e.ko ? 30 : 12); fx.stoss(E.s, mitte(z), el ? ELEMENTE[el].f : '#ffe9a8', fx.element(el), 14, { kraft: 3.4, gr: .32 }); zahl(z, e.d, e.k ? 'krit' : ''); if (e.w > 1) setTimeout(() => E && zahl(z, 'Sehr wirksam!', 'wort'), 160 / K.tempo); else if (e.w < 1) setTimeout(() => E && zahl(z, 'Kaum wirksam', 'wort'), 160 / K.tempo); if (e.s) setTimeout(() => E && zahl(z, PB.STATUS[e.s], 'wort'), 420 / K.tempo); karten(wer); if (e.ko) await faellt(z);
}
function heilt(e) { const q = stand(e); if (!q) return; if (e.auf) steht(q); zahl(q, e.h ? '+' + e.h : e.wort || '', e.h ? 'heil' : 'wort'); fx.stoss(E.s, mitte(q), '#ff9ec4', 'herz', 9, { kraft: 1.2, hoch: 1.4, schwer: -.5, dauer: 1 }); }
const SPIEL = {
  async sag(e) { sag(e.text); await warte(800); }, async flucht() { sag('Ihr lauft davon!'); PB.ton.fx('zu'); E.links.forEach(u => { u.f.g.rotation.y = -Math.PI / 2; u.f.tempo = 6; }); await tween(700, k => E.links.forEach(u => u.f.g.position.x = u.basis.x - k * 5)); },
  async item(e) { const D = DINGE[e.was]; if (!D) return; if (e.b === E.ich) { const b = PB.stand.beutel; b[e.was] = Math.max(0, (b[e.was] || 0) - 1); } sag(`${e.b === E.ich ? 'Du benutzt' : E.partner + ' benutzt'} ${D.n}.`); kam(); PB.ton.fx('heil'); e.L.forEach(heilt); karten(); await warte(950); },
  async eigen(e) { const u = U(e.u), g = PB.EIGEN[e.e]; if (!u || !g) return; if (!e.L.length) { sag(`${u.m.name} · ${g.n}: ${g.info}`); kam(nah(u, 5)); fx.welle(E.s, u.f.g.position, ELEMENTE[u.m.el].f, 4.5); fx.stoss(E.s, mitte(u), ELEMENTE[u.m.el].f, fx.element(u.m.el), 16, { kraft: 2, hoch: 1.6, schwer: -.6, dauer: 1.1, gr: .4 }); PB.ton.fx('zauber'); await warte(1500); kam(); return; } sag(`${g.n} von ${u.m.name}`); fx.stoss(E.s, mitte(u), ELEMENTE[u.m.el].f, fx.element(u.m.el), 10, { kraft: 1.4, hoch: 1.4, schwer: -.5, dauer: .9 }); PB.ton.fx('heil'); e.L.forEach(heilt); karten(); await warte(560); },
  async schutz(e) { const u = U(e.u); if (!u) return; sag(`${u.m.name} geht in Deckung.`); fx.welle(E.s, u.f.g.position, '#8fd0ff', 1.8); await warte(330); },
  async schlaf(e) { const u = stand(e); if (!u) return; sag(e.wach ? `${u.m.name} wacht auf!` : `${u.m.name} schläft tief und fest.`); await warte(650); },
  async gift(e) { const u = stand(e); if (!u) return; sag(`${u.m.name} leidet unter dem Gift.`); fx.stoss(E.s, mitte(u), '#b06ad8', 'tropfen', 10, { kraft: 1.4, hoch: 1 }); zahl(u, e.d); u.f.setze('treffer'); karten(); await warte(420); if (e.ko) await faellt(u); },
  async freund(e) { const z = U(e.z); if (!z) return; sag(`Zeigt ${z.m.name}, was ihr könnt!`); kam(nah(z, 4.6)); await warte(300); for (const l of e.L) { const u = U(l.u); if (!u) continue; u.f.setze('angriff'); await warte(190); fx.stoss(E.s, mitte(z), '#ffd76a', 'stern', 10); z.f.setze('treffer'); PB.ton.fx('hieb'); zahl(z, l.p + ' %', 'krit'); sag(`Eindruck: ${l.p} %`); await warte(480); } await warte(350); if (e.ok) { z.f.setze('sieg'); fx.stoss(E.s, mitte(z), '#ff9ec4', 'herz', 26, { kraft: 2.4, hoch: 1.6, schwer: 1, dauer: 1.2 }); PB.ton.fx('bund'); sag(`${z.m.name} möchte mitkommen!`); await warte(1400); z.weg = true; z.f.g.visible = false; } else { sag(`${z.m.name} ist noch nicht überzeugt.`); await warte(900); } },
  async bund(e) { const T_ = e.T.map(U).filter(Boolean), s = T_[0]?.s || 1; sag(e.doppel ? 'Doppelte Bundkraft! Beide Teams greifen an!' : 'Bundkraft!'); PB.ton.fx('bund'); PB.haptik?.(40); kam({ p: V(-s * 6, 1.6, hoch() ? 6 : 4), z: V(-s * 2.4, .8, 0) }); T_.forEach(u => { u.f.setze('zauber'); fx.stoss(E.s, mitte(u), ELEMENTE[u.m.aspekt || u.m.el].f, fx.element(u.m.aspekt || u.m.el), 18, { kraft: 2, hoch: 2, schwer: -1, dauer: 1 }); }); await warte(700); $('#linien').classList.add('an'); kam(); T_.forEach(u => u.f.tempo = 6); await tween(320, k => T_.forEach(u => u.f.g.position.x = u.basis.x + s * k * k * 3.4)); for (let i = 0; i < 3; i++) { e.L.forEach(l => { const z = U(l.u); if (z) { z.f.setze('treffer'); z.f.blitz = 1; fx.hieb(E.s, mitte(z), '#ffd76a'); } }); schock = .8; PB.ton.fx('hieb'); await warte(150); } await Promise.all(e.L.map(l => triff(l, T_[0]?.m.el))); $('#linien').classList.remove('an'); await warte(300); T_.forEach(u => u.f.tempo = 0); await tween(300, k => T_.forEach(u => u.f.g.position.x = u.basis.x + s * (1 - k) * 3.4)); await warte(200); },
  async aktion(e) {
    const u = U(e.u); if (!u) return; const F = e.f && FAEH[e.f], el = F ? RG.elVon(u, e.f) : null, z = U(e.L[0]?.u || e.z); u.mp = e.mp ?? u.mp; karten(u.s > 0 ? u : null); const o = u.basis; if (!z) return;
    if (F) { sag(`${u.m.name}: ${F.n}!`); kam(nah(u)); if (u.s > 0 || u.gross) await schnitt(u, F); await warte(u.gross ? 200 : 260); } else sag(`${u.m.name} greift ${z.m.name} an.`);
    if (!F || F.art === 'phys') {
      const viele = e.L.length > 1; viele ? kam() : kam(nah(z, 4.8)); const ziel = z.basis.clone(); if (viele) ziel.z = 0; ziel.x -= u.s * (u.gross || z.gross ? 2.1 : 1.15); if (F) $('#linien').classList.add('an'); u.f.tempo = 6; await tween(F ? 240 : 320, k => u.f.g.position.lerpVectors(o, ziel, k * k * (3 - 2 * k))); u.f.tempo = 0; u.f.setze('angriff'); await warte(230); e.L.forEach(l => { const q = U(l.u); if (q) fx.hieb(E.s, mitte(q), el ? ELEMENTE[el].f : '#ffe9a8'); }); await Promise.all(e.L.map(l => triff(l, el, u.s > 0 ? u : null))); $('#linien').classList.remove('an'); await warte(280); u.f.tempo = 4; await tween(280, k => { u.f.g.position.lerpVectors(ziel, o, k); u.f.g.position.y = Math.sin(k * Math.PI) * .5; }); u.f.tempo = 0;
    } else {
      u.f.setze('zauber'); fx.welle(E.s, u.f.g.position, ELEMENTE[el || u.m.el].f, u.gross ? 4 : 2.2); PB.ton.fx(F.art === 'heil' || F.art === 'wieder' ? 'heil' : F.st === 'schlaf' ? 'schlaf' : 'zauber'); await warte(400);
      if (F.art === 'mag') { e.L.length > 1 ? kam() : kam(nah(z, 4.6)); $('#linien').classList.add('an'); e.L.forEach(l => { const q = U(l.u); if (q) fx.regen(E.s, q.f.g.position, el); }); await warte(470); $('#linien').classList.remove('an'); await Promise.all(e.L.map(async (l, i) => { await warte(i * 120); await triff(l, el, u.s > 0 ? u : null); })); }
      else if (F.art === 'heil' || F.art === 'wieder') { kam(); e.L.forEach(heilt); }
      else { e.L.length > 1 ? kam() : kam(nah(z, 4.4)); const f = { schlaf: ['#b9a4ff', 'ring'], gift: ['#b06ad8', 'tropfen'], mut: ['#ffb84a', 'flamme'], panzer: ['#8fd0ff', 'ring'], schwach: ['#8a7ab0', 'bogen'] }[F.st]; e.L.forEach(l => { const q = stand(l); if (!q) return; fx.stoss(E.s, mitte(q), f[0], f[1], 9, { kraft: 1, hoch: 1.3, schwer: -.2, dauer: .9 }); zahl(q, l.ok ? PB.STATUS[F.st] : 'Widersteht', 'wort'); }); }
      karten(); await warte(430);
    }
    if (e.nach) { const q = stand(e.nach); if (q) { zahl(q, e.wort || 'Geschwächt', 'wort'); fx.stoss(E.s, mitte(q), e.wort ? '#e0203a' : '#9fe4ff', e.wort ? 'rund' : 'kristall', e.wort ? 14 : 8, { kraft: 1.4, hoch: 1, dauer: .8 }); } await warte(260); } await warte(120); kam(); karten();
  },
  /* Der Platz greift ein: erst das Schauspiel, dann die Zahlen */
  async platz(e) {
    const P = Object.hasOwn(RG.PLATZ, e.ort || '') && RG.PLATZ[e.ort]; if (!P || !Array.isArray(e.L)) return; const Z = e.L.map(l => U(l.u)).filter(Boolean), H = { s: E.s, fx, V, tween, warte, mitte, Z, hoch: hoch(), schock: v => { schock = v; }, kipp: v => { kippZ = v; }, ton: n => PB.ton.fx(n), gut: Z.filter((u, i) => e.L[i]?.h !== undefined), weh: Z.filter((u, i) => e.L[i]?.d) }; kam(); sag(P.tut); await warte(420); try { await PB.platzSchau?.[e.ort]?.(H); } catch (x) { console.error('Platz', e.ort, x); } finally { kippZ = 0; }
    for (const l of e.L) { const u = stand(l); if (!u) continue; if (l.d) { zahl(u, l.d); u.f.setze('treffer'); u.f.blitz = 1; PB.haptik?.(16); } else if (l.h) { zahl(u, '+' + l.h, 'heil'); fx.stoss(E.s, mitte(u), '#ff9ec4', 'herz', 6, { kraft: 1.1, hoch: 1.4, schwer: -.5, dauer: 1 }); } else if (l.wort) zahl(u, l.wort, 'wort'); } if (H.gut.length) PB.ton.fx('heil'); karten(); await warte(760);
  },
  async stand(e) { const u = stand(e); if (u && u.kp > 0 && u.f.zust === 'ko') steht(u); }, async ende() {}
};
async function abspielen(ev) { for (const e of ev) { if (!E) return; try { await SPIEL[e.t]?.(e); } catch (x) { console.error('Kampfereignis', e.t, x); } } if (E) { karten(); kam(); } }

/* ---------- Ablauf ----------
   S: Kampfzustand, ich: eigene Nummer, fern: Verbindung zum Mitspieler (oder null) */
K.start = async ({ S, ich = 0, fern = null, insel, boss, partner = '', fotos = {}, guete = 1, ansage }) => {
  const arena = PB.baueArena(insel, boss, guete), links = S.typ === 'duell' ? ich : 0; E = { arena, s: arena.s, S, ich, boss, partner, fotos, koop: S.koop, U: [], gezeigt: new Set() }; const Li = S.E.filter(u => u.seite === links), Re = S.E.filter(u => u.seite !== links); Li.sort((a, b) => (b.bes === ich) - (a.bes === ich)); E.links = []; E.rechts = [];
  E.links = aufstellung(Li.map((e, i) => sicht(e, true, i, Li.length))); E.rechts = aufstellung(Re.map((e, i) => sicht(e, false, i, Re.length))); E.U = [...E.links, ...E.rechts]; K.szene = arena.s; K.aktiv = true; tweens = []; document.body.classList.add('kampf'); $('#kampf').style.display = 'block'; tafeln(); karten(); $('#befehle').innerHTML = '';
  kam(boss ? { p: V(-1, 1.2, 8), z: V(2.8, 2.6, 0) } : { p: V(-2.6, 1.3, 5), z: V(2.4, .8, 0) }); K.cam.p.copy(camZ.p); K.cam.z.copy(camZ.z); PB.ton.musik(boss ? (S.E.some(u => u.m.art === 'Umbraxis') ? 'finale' : 'boss') : 'kampf'); sag(ansage || (Re.length > 1 ? 'Eine wilde Gruppe erscheint!' : `${Re[0].m.name} erscheint!`)); await UI.blende(false); await warte(1000);
  while (!E.S.erg) {
    const r = E.S.runde; E.aus = false; let B = await plane(), ev; if (!E) return null; if (!B) B = { art: 'kampf', b: {} }; if (!fern) { if (B.art === 'aufgabe') { E.S.erg = 'sieg' + (1 - ich); break; } ev = RG.runde(E.S, { [ich]: B }); }
    else { $('#befehle').innerHTML = ''; kam(); sag(`${partner} überlegt noch …`);
      if (fern.host) { const x = await fern.hole('befehl', r); const beide = { [ich]: B, [1 - ich]: x }; if (B.art === 'aufgabe') { E.S.erg = 'sieg' + (1 - ich); ev = [{ t: 'ende' }]; } else if (x?.art === 'aufgabe') { E.S.erg = 'sieg' + ich; ev = [{ t: 'ende' }]; } else ev = RG.runde(E.S, beide); fern.sende('runde', { r, ev, S: E.S }); if (!fern.da()) fern = null; }
      else { fern.sende('befehl', { r, B }); const x = await fern.hole('runde', r); if (x) { E.S = x.S; ev = x.ev; } else { fern = null; sag(`${partner} ist gerade weg. Die Tiere kämpfen weiter.`); await warte(900); ev = RG.runde(E.S, { [ich]: B }); } } }
    await abspielen(ev);
  }
  $('#befehle').innerHTML = ''; const erg = E.S.erg, gew = erg === 'sieg' || erg === 'sieg' + ich; PB.ton.musik(null);
  if (gew) { PB.ton.fx('sieg'); const w = hoch() ? 8 : 4.8; kam({ p: V(-.2, 1.5, w), z: V(-2.5, hoch() ? -.4 : .8, 0) }); lebt(E.links).forEach(u => { u.st = {}; u.f.setze('sieg'); u.f.g.rotation.y = .5; }); sag(S.typ === 'duell' ? 'Du gewinnst das Freundschaftsduell!' : boss ? 'Der Bund ist stärker als das Vergessen!' : 'Geschafft!'); await warte(1500); } else if (erg !== 'flucht') { sag(S.typ === 'duell' ? `${partner} gewinnt das Duell. Gut gekämpft!` : 'Dein Team ist erschöpft …'); await warte(1700); }
  const aus = { erg, gew, S: E.S }; return aus;
};
K.ende = async () => { if (!E) return; await UI.blende(true); E.U.forEach(u => u.f.weg()); fx.L.forEach(q => q.m.removeFromParent()); fx.L = []; PB.entsorge(E.arena.s); E = null; K.aktiv = false; document.body.classList.remove('kampf'); $('#kampf').style.display = 'none'; $('#gegner').innerHTML = ''; };
K.abbruch = r => { if (E && E.S.runde === r) { E.aus = true; E.abbruch?.(); } };
K.sag = t => E && sag(t);
K.zeigTempo = () => { $('#tempo').textContent = 'Tempo ×' + K.tempo; }; $('#tempo').onclick = () => { K.tempo = K.tempo >= 3 ? 1 : K.tempo + 1; if (PB.stand) PB.stand.einst.tempo = K.tempo; K.zeigTempo(); };
})();
