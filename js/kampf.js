/* Pfotenbund – rundenbasierter Kampf */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, $ = s => document.querySelector(s), { FAEH, ELEMENTE, ARTEN, fx } = PB;
const V = (x, y, z) => new T.Vector3(x, y, z), zuf = (a, b) => a + Math.random() * (b - a), aus = L => L[Math.random() * L.length | 0];
const K = PB.kampf = { tempo: 1, aktiv: false, cam: { p: V(0, 3, 10), z: V(0, 1, 0) } }; let arenen = {}, E, tweens = [], schock = 0, camZ;
const warte = ms => new Promise(r => setTimeout(r, ms / K.tempo));
const tween = (ms, f) => new Promise(ok => tweens.push({ t: 0, d: ms / 1000, f, ok }));
const sag = t => { $('#sprech').textContent = t; };
const lebt = L => L.filter(u => u.m.kp > 0), mitte = u => { const p = u.f.g.position.clone(); p.y += u.hoch * .55; return p; };
function zahl(u, t, k = '') { const e = UI.el(`<div class="zahl ${k}">${UI.esc(t)}</div>`), p = u.f.g.position.clone(); p.y += u.hoch * .8; p.project(PB.kamera); e.style.left = (p.x * .5 + .5) * innerWidth + zuf(-14, 14) + 'px'; e.style.top = (-p.y * .5 + .5) * innerHeight - (k === 'wort' ? 48 : 0) + 'px'; $('#zahlen').append(e); setTimeout(() => e.remove(), 950); }
/* Kamera */
const total = () => { const q = Math.max(1, 1.45 / PB.kamera.aspect); return { p: V(E.boss ? -1 : 0, 2.7 * q + .3, (E.boss ? 10.4 : 9) * q), z: V(E.boss ? .9 : .55, E.boss ? 1.1 : .25, 0) }; };
const nah = (u, w = 3.6) => { const p = u.f.g.position, s = u.seite, g = u.gross ? 2 : 1; return { p: V(p.x + s * 1.5 * g, u.hoch * .75 + .45, p.z + w * g), z: V(p.x + s * .25, u.hoch * .55, p.z) }; };
const kam = z => camZ = z || total();
const team = () => UI.team(E.wir.map(u => u.m), E.dran?.m);

function einheit(m, seite, i, n, boss) {
  const f = PB.figurVon(m), z = n === 1 ? 0 : (i - (n - 1) / 2) * 1.75, x = seite * -1 * (2.5 + (i % 2) * .7) * -1; const u = { m, f, seite, hoch: boss ? 3.6 : 1.25, gross: boss, status: {}, basis: V(-seite * (boss ? 3.1 : 2.4 + (i % 2) * .75), 0, z) };
  f.g.position.copy(u.basis); f.g.rotation.y = seite * (Math.PI / 2) - seite * (seite > 0 ? .5 : boss ? .6 : .85); E.s.add(f.g); return u;
}
function gegnerTafeln() { $('#gegner').innerHTML = ''; E.die.forEach(u => { u.el = UI.el('<div class="g"></div>'); $('#gegner').append(u.el); }); }
K.tick = (dt, cam) => {
  if (!E) return; dt *= K.tempo; E.arena.tick(dt); [...E.wir, ...E.die].forEach(u => { if (u.status.schlaf && u.m.kp > 0 && u.f.zust === 'ruhe') u.f.setze('schlaf'); u.f.tick(dt); });
  tweens = tweens.filter(q => { q.t += dt; const k = Math.min(1, q.t / q.d); q.f(k); if (k >= 1) q.ok(); return k < 1; });
  const c = K.cam, a = 1 - Math.exp(-dt * 5.5), t = PB.uZeit.value; c.p.lerp(camZ.p, a); c.z.lerp(camZ.z, a); schock = Math.max(0, schock - dt * 2.6);
  cam.position.set(c.p.x + Math.sin(t * .35) * .35 + (Math.random() - .5) * schock * .35, c.p.y + Math.sin(t * .5) * .08 + (Math.random() - .5) * schock * .35, c.p.z); cam.lookAt(c.z);
  E.die.forEach(u => { if (!u.el) return; const p = u.f.g.position.clone(); p.y += u.hoch + (u.gross ? .75 : .22); p.project(cam); const z = u.m.kp > 0; u.el.style.display = z ? '' : 'none'; if (!z) return; u.el.style.left = (p.x * .5 + .5) * innerWidth + 'px'; u.el.style.top = Math.max(118, (-p.y * .5 + .5) * innerHeight) + 'px'; const h = `${UI.esc(u.m.name)} <small>St. ${u.m.lv}</small>${UI.bal(u.m.kp, u.m.max.kp)}${u.status.schlaf ? 'schläft' : ''}`; if (u.h !== h) u.el.innerHTML = u.h = h; });
};
/* ---------- Eingaben ---------- */
function befehl(kopf, opt, zurueck) {
  return new Promise(ok => {
    const b = $('#befehle'); b.innerHTML = `<div class="kopf">${UI.esc(kopf)}</div>`; const info = UI.el('<div class="info tafel"></div>'), ende = i => { PB.ton.fx(i < 0 ? 'zu' : 'klick'); b.innerHTML = ''; ok(i); };
    opt.forEach((o, i) => { const k = UI.el(`<button class="kn"><span>${UI.esc(o.t)}</span><small>${o.r || ''}</small></button>`); k.disabled = !!o.aus; k.onclick = () => ende(i); k.onfocus = k.onmouseenter = () => { info.textContent = o.i || ''; o.zeig?.(); }; b.append(k); });
    if (zurueck) { const k = UI.el('<button class="kn" data-zu><span>Zurück</span></button>'); k.onclick = () => ende(-1); b.append(k); }
    if (opt.some(o => o.i)) { info.textContent = opt.find(o => !o.aus)?.i || ''; b.append(info); } b.querySelector('.kn:not(:disabled)')?.focus({ preventScroll: true });
  });
}
const wen = async (L, kopf) => { if (L.length === 1) return L[0]; const i = await befehl(kopf, L.map(u => ({ t: u.m.name, r: `KP ${u.m.kp}` })), true); return i < 0 ? null : L[i]; };
const elVon = (u, f) => f.el === 'eigen' ? u.m.el : f.el;

function auto(u) { // Tiere entscheiden selbst
  const G = lebt(E.die), W = lebt(E.wir), k = u.m.faeh.map(f => ({ id: f, ...FAEH[f] })).filter(f => f.mp <= u.m.mp), schwach = [...W].sort((a, b) => a.m.kp / a.m.max.kp - b.m.kp / b.m.max.kp)[0];
  const h = k.find(f => f.art === 'heil'); if (h && schwach.m.kp < schwach.m.max.kp * .45) return { u, f: h.id, z: schwach };
  const z = [...G].sort((a, b) => a.m.kp - b.m.kp)[0], a = k.filter(f => f.mal && f.art !== 'heil').sort((x, y) => wert(y) - wert(x))[0]; function wert(f) { return f.mal * PB.wirkung(elVon(u, f), z.m.el) * (f.ziel === 'alle' ? G.length : 1); }
  if (a && (wert(a) >= 1.9 || z.m.kp > u.m.ang * 1.6) && Math.random() < .75) return { u, f: a.id, z }; return { u, z };
}
async function plane() {
  for (;;) {
    kam(); E.dran = null; team(); sag('Was soll dein Team tun?');
    const ho = PB.stand.beutel, i = await befehl('Runde ' + E.runde, [{ t: 'Kämpfen', i: 'Deine Tiere entscheiden selbst.' }, { t: 'Befehle geben', i: 'Du wählst für jedes Tier einzeln.' }, { t: 'Anfreunden', aus: E.boss, i: 'Alle zeigen ihre Stärke. Geschwächte Monster schließen sich leichter an.' }, { t: 'Beutel', i: 'Beeren, Honig und Tau', aus: !(ho.beere + ho.honig + ho.tau) }, { t: 'Fliehen', aus: E.boss, i: 'Zurück auf die Wiese' }]);
    if (i === 0) return { art: 'kampf', A: lebt(E.wir).filter(u => !u.status.schlaf).map(auto) };
    if (i === 2) { const z = await wen(lebt(E.die), 'Mit wem anfreunden?'); if (z) return { art: 'freund', z }; }
    if (i === 4) return { art: 'flucht' };
    if (i === 3) {
      const j = await befehl('Beutel', [{ t: 'Sonnenbeere', r: '×' + ho.beere, aus: !ho.beere, i: 'Heilt 45 KP' }, { t: 'Honigkeks', r: '×' + ho.honig, aus: !ho.honig || E.boss, i: 'Das Monster freundet sich in diesem Kampf leichter an' }, { t: 'Morgentau', r: '×' + ho.tau, aus: !ho.tau, i: 'Gibt 15 MP zurück' }], true); if (j < 0) continue;
      const z = await wen(j === 1 ? lebt(E.die) : lebt(E.wir), 'Für wen?'); if (z) return { art: 'beutel', was: ['beere', 'honig', 'tau'][j], z };
    }
    if (i === 1) {
      const A = []; let L = lebt(E.wir).filter(u => !u.status.schlaf), n = 0;
      while (n >= 0 && n < L.length) {
        const u = L[n]; E.dran = u; team(); kam(nah(u, 4.4)); sag(`Was soll ${u.m.name} tun?`);
        const o = [{ t: 'Angriff', i: 'Normaler Angriff ohne MP' }, ...u.m.faeh.map(f => ({ t: FAEH[f].n, r: FAEH[f].mp + ' MP', aus: FAEH[f].mp > u.m.mp, i: FAEH[f].info })), { t: 'Schützen', i: 'Halber Schaden in dieser Runde' }], j = await befehl(u.m.name, o, true);
        if (j < 0) { n--; A.pop(); continue; } if (j === o.length - 1) { A.push({ u, schutz: true }); n++; continue; }
        const f = j ? u.m.faeh[j - 1] : null, zi = f ? FAEH[f].ziel : 'einer'; let z = null; if (zi === 'einer' || zi === 'freund') { kam(); z = await wen(lebt(zi === 'einer' ? E.die : E.wir), zi === 'einer' ? 'Welcher Gegner?' : 'Wem helfen?'); if (!z) continue; } A.push({ u, f, z }); n++;
      }
      if (n >= 0) { E.dran = null; return { art: 'kampf', A }; }
    }
  }
}
/* ---------- Handlungen ---------- */
async function schnitt(u, f) {
  if (!ARTEN[u.m.art].tier && !u.gross && u.m.art !== 'Jungdrache') return; const s = $('#schnitt'), b = s.querySelector('.bildchen'), F = u.m.foto; s.style.setProperty('--f', ELEMENTE[u.m.aspekt || u.m.el].f); s.querySelector('b').textContent = f.n;
  b.className = 'bildchen' + (F?.teil === 0 ? ' links' : F?.teil ? ' rechts' : ''); b.style.cssText = F ? `background-image:url("${F.src}");${F.teil !== undefined ? `background-size:auto 128%;background-position:${F.teil ? 98 : 2}% 12%;aspect-ratio:.5;width:auto` : ''}` : `background-image:url("${UI.portraet(u.m)}")`; s.style.display = 'block'; PB.ton.fx(u.m.rezept?.tier === 'Katze' ? 'miau' : 'zauber'); await new Promise(r => setTimeout(r, 900 / Math.min(1.5, K.tempo))); s.style.display = 'none';
}
function schaden(u, z, f) {
  const mag = f?.art === 'mag', el = f ? elVon(u, f) : null, w = PB.wirkung(el, z.m.el); let d = mag ? u.m.wei * f.mal * 1.35 - z.m.abw * .35 : u.m.ang * (f?.mal || 1) - z.m.abw * .55; if (u.status.mut) d *= 1.3; if (z.status.schutz) d *= .5;
  const k = !mag && Math.random() < .07; d = Math.max(1, Math.round(Math.max(d, u.m.ang * .18) * w * zuf(.88, 1.12) * (k ? 1.7 : 1))); return { d, w, k };
}
async function triff(u, z, f) {
  const { d, w, k } = schaden(u, z, f), el = f ? elVon(u, f) : null; z.m.kp = Math.max(0, z.m.kp - d); z.f.setze('treffer'); z.f.blitz = 1; schock = k || z.m.kp <= 0 ? .8 : .4; PB.ton.fx(k ? 'krit' : 'hieb');
  fx.stoss(E.s, mitte(z), el ? ELEMENTE[el].f : '#ffe9a8', fx.element(el), 14, { kraft: 3.4, gr: .32 }); zahl(z, d, k ? 'krit' : ''); if (w > 1) setTimeout(() => zahl(z, 'Sehr wirksam!', 'wort'), 160 / K.tempo); else if (w < 1) setTimeout(() => zahl(z, 'Kaum wirksam', 'wort'), 160 / K.tempo);
  if (z.status.schlaf && Math.random() < .6) { z.status.schlaf = 0; z.f.setze('treffer'); } team(); if (z.m.kp <= 0) { await warte(260); z.f.setze('ko'); PB.ton.fx('ko'); z.status = {}; if (z.seite < 0) setTimeout(() => { fx.stoss(E.s, mitte(z), '#ffffff', 'tropfen', 12, { hoch: 1, schwer: 1 }); z.f.g.visible = false; }, 650 / K.tempo); }
}
async function handle({ u, f, z, schutz }) {
  if (u.m.kp <= 0) return; if (u.status.schlaf) { u.status.schlaf--; if (u.status.schlaf <= 0) { u.status.schlaf = 0; u.f.setze('ruhe'); sag(`${u.m.name} wacht auf!`); } else sag(`${u.m.name} schläft tief und fest.`); await warte(750); return; }
  const G = u.seite > 0 ? E.die : E.wir, W = u.seite > 0 ? E.wir : E.die; E.dran = u.seite > 0 ? u : null; team(); if (schutz) { u.status.schutz = 1; sag(`${u.m.name} geht in Deckung.`); await warte(450); return; }
  const F = f && FAEH[f]; if (F?.ziel === 'freund') { if (!z || z.m.kp <= 0) z = lebt(W)[0]; } else if (!z || z.m.kp <= 0 || !G.includes(z)) z = aus(lebt(G)); if (!z) return; const o = u.f.g.position.clone();
  if (F) { u.m.mp -= F.mp; sag(`${u.m.name}: ${F.n}!`); kam(nah(u)); if (u.seite > 0 || u.gross) await schnitt(u, F); else await warte(300); } else sag(`${u.m.name} greift ${z.m.name} an.`);
  if (!F || F.art === 'phys') {
    kam(nah(z, 4.8)); const ziel = z.basis.clone(); ziel.x -= u.seite * (u.gross || z.gross ? 2.1 : 1.15); if (F) $('#linien').classList.add('an'); u.f.tempo = 6; await tween(F ? 240 : 340, k => u.f.g.position.lerpVectors(o, ziel, k * k * (3 - 2 * k))); u.f.tempo = 0; u.f.setze('angriff'); await warte(240); fx.hieb(E.s, mitte(z), F ? ELEMENTE[elVon(u, F)].f : '#ffe9a8'); await triff(u, z, F); $('#linien').classList.remove('an'); await warte(320); u.f.tempo = 4; await tween(300, k => { u.f.g.position.lerpVectors(ziel, o, k); u.f.g.position.y = Math.sin(k * Math.PI) * .5; }); u.f.tempo = 0;
  } else {
    u.f.setze('zauber'); fx.welle(E.s, u.f.g.position, ELEMENTE[elVon(u, F) || u.m.el].f, u.gross ? 4 : 2.2); PB.ton.fx(F.art === 'heil' ? 'heil' : F.art === 'schlaf' ? 'schlaf' : 'zauber'); await warte(420);
    if (F.art === 'mag') { const Z = F.ziel === 'alle' ? lebt(G) : [z]; Z.length > 1 ? kam({ p: V(-u.seite * 1.5, 2.6, 8.4), z: V(u.seite * 2.2, .9, 0) }) : kam(nah(z, 4.6)); $('#linien').classList.add('an'); Z.forEach(q => fx.regen(E.s, q.f.g.position, elVon(u, F))); await warte(480); $('#linien').classList.remove('an'); await Promise.all(Z.map(async (q, i) => { await warte(i * 130); await triff(u, q, F); })); }
    if (F.art === 'heil') { const Z = F.ziel === 'team' ? lebt(W) : [z]; kam(); Z.forEach(q => { const h = Math.min(q.m.max.kp - q.m.kp, Math.round(u.m.wei * F.mal * zuf(.9, 1.1))); q.m.kp += h; zahl(q, '+' + h, 'heil'); fx.stoss(E.s, mitte(q), '#ff9ec4', 'herz', 9, { kraft: 1.2, hoch: 1.4, schwer: -.5, dauer: 1 }); }); team(); }
    if (F.art === 'schlaf') { kam(nah(z, 4.4)); const ja = Math.random() < F.chance * (z.gross ? .4 : 1); fx.stoss(E.s, mitte(z), '#b9a4ff', 'ring', 9, { kraft: .9, hoch: 1, schwer: -.3, dauer: 1 }); if (ja) { z.status.schlaf = z.gross ? 1 : 2; zahl(z, 'Schläft', 'wort'); } else zahl(z, 'Widersteht', 'wort'); }
    if (F.art === 'mut') { kam(); lebt(W).forEach(q => { q.status.mut = 3; zahl(q, 'Angriff +', 'wort'); fx.stoss(E.s, mitte(q), '#ffb84a', 'flamme', 9, { kraft: 1, hoch: 1.6, schwer: 0, dauer: .9 }); }); }
    await warte(480);
  }
  await warte(200); kam(); E.dran = null; team();
}
function gegnerZug(u) {
  const W = lebt(E.wir); if (u.gross) { if (E.runde % 3 === 0) return { u, f: 'daemmerung' }; return Math.random() < .3 ? { u, f: 'geweihsturm', z: aus(W) } : { u, z: aus(W) }; }
  const k = u.m.faeh.filter(f => FAEH[f].mp <= u.m.mp && (FAEH[f].art !== 'heil' || lebt(E.die).some(q => q.m.kp < q.m.max.kp * .5))); if (k.length && Math.random() < .3) { const f = aus(k); return { u, f, z: FAEH[f].ziel === 'freund' ? [...lebt(E.die)].sort((a, b) => a.m.kp - b.m.kp)[0] : aus(W) }; } return { u, z: aus(W) };
}
async function anfreunden(z) {
  const W = lebt(E.wir).filter(u => !u.status.schlaf); let p = 0; sag(`Zeigt ${z.m.name}, was ihr könnt!`); kam(nah(z, 4.6));
  const q = 1 + (1 - z.m.kp / z.m.max.kp) * 1.15 + (z.status.schlaf ? .25 : 0) + (z.honig || 0); 
  for (const u of W) { u.f.setze('angriff'); await warte(190); fx.stoss(E.s, mitte(z), '#ffd76a', 'stern', 10); z.f.setze('treffer'); PB.ton.fx('hieb'); p = Math.min(100, p + 15 * Math.min(1.9, u.m.ang / z.m.abw) * q * ARTEN[z.m.art].rate); zahl(z, Math.round(p) + ' %', 'krit'); sag(`Eindruck: ${Math.round(p)} %`); await warte(480); }
  await warte(350); if (Math.random() * 100 < p) { z.f.setze('sieg'); fx.stoss(E.s, mitte(z), '#ff9ec4', 'herz', 26, { kraft: 2.4, hoch: 1.6, schwer: 1, dauer: 1.2 }); PB.ton.fx('bund'); sag(`${z.m.name} möchte mitkommen!`); await warte(1500); E.neu.push(z.m); z.weg = true; z.f.g.visible = false; z.m.kp = 0; return true; }
  sag(`${z.m.name} ist noch nicht überzeugt.`); await warte(1000); return false;
}
/* ---------- Ablauf ---------- */
K.start = async (gegner, { boss } = {}) => {
  const st = PB.stand, art = boss ? 'abend' : 'tag'; const a = arenen[art] ||= PB.baueArena(!!boss); E = { arena: a, s: a.s, boss, runde: 1, neu: [], wir: [], die: [] }; const w = st.team.filter(m => m.kp > 0);
  E.wir = w.map((m, i) => einheit(m, 1, i, w.length)); E.die = gegner.map((m, i) => einheit(m, -1, i, gegner.length, boss)); K.szene = a.s; K.aktiv = true; tweens = []; document.body.classList.add('kampf'); $('#kampf').style.display = 'block'; gegnerTafeln(); team(); $('#befehle').innerHTML = '';
  kam(boss ? { p: V(-1, 1.2, 8), z: V(2.8, 2.6, 0) } : { p: V(-2.6, 1.3, 5), z: V(2.4, .8, 0) }); K.cam.p.copy(camZ.p); K.cam.z.copy(camZ.z); PB.ton.musik(boss ? 'boss' : 'kampf'); sag(boss ? 'Der Dämmerhirsch versperrt das Tor!' : gegner.length > 1 ? 'Eine wilde Gruppe erscheint!' : `${gegner[0].name} erscheint!`); await UI.blende(false); await warte(1000);
  let erg = null; while (!erg) {
    if (boss && E.runde % 3 === 0) { sag('Der Dämmerhirsch sammelt Dunkelheit. Schützen wäre klug!'); fx.stoss(E.s, mitte(E.die[0]), '#9a6cf0', 'ring', 20, { kraft: 2, schwer: -1 }); await warte(1500); }
    const p = await plane(); [...E.wir, ...E.die].forEach(u => u.status.schutz = 0); let A = lebt(E.die).map(gegnerZug);
    if (p.art === 'flucht') { sag('Ihr lauft davon!'); PB.ton.fx('zu'); if (Math.random() < .8) { E.wir.forEach(u => { u.f.g.rotation.y = -Math.PI / 2; u.f.tempo = 6; }); await tween(700, k => E.wir.forEach(u => u.f.g.position.x = u.basis.x - k * 5)); erg = 'flucht'; break; } await warte(600); sag('Kein Durchkommen!'); await warte(700); }
    if (p.art === 'freund') await anfreunden(p.z);
    if (p.art === 'beutel') { st.beutel[p.was]--; const m = p.z.m; if (p.was === 'honig') { p.z.honig = (p.z.honig || 0) + .7; sag(`${m.name} mampft den Honigkeks. Lecker!`); p.z.f.setze('sieg'); } else { sag(`${m.name} bekommt ${p.was === 'beere' ? 'eine Sonnenbeere' : 'Morgentau'}.`); if (p.was === 'beere') { const h = Math.min(45, m.max.kp - m.kp); m.kp += h; zahl(p.z, '+' + h, 'heil'); } else m.mp = Math.min(m.max.mp, m.mp + 15); } PB.ton.fx('heil'); fx.stoss(E.s, mitte(p.z), '#ff9ec4', 'herz', 10, { hoch: 1.5, schwer: 0 }); team(); await warte(1000); p.z.f.setze('ruhe'); }
    if (p.art === 'kampf') { const S = p.A.filter(q => q.schutz); for (const q of S) await handle(q); const schl = lebt(E.wir).filter(u => u.status.schlaf).map(u => ({ u })); A = [...A, ...schl, ...p.A.filter(q => !q.schutz)]; }
    A.map(q => ({ q, t: q.u.m.tem * zuf(.8, 1.2) })).sort((a, b) => b.t - a.t); const R = A.map(q => ({ q, t: q.u.m.tem * zuf(.8, 1.2) })).sort((x, y) => y.t - x.t);
    for (const { q } of R) { if (!lebt(E.die).length || !lebt(E.wir).length) break; await handle(q); }
    [...E.wir, ...E.die].forEach(u => { if (u.status.mut) u.status.mut--; }); if (!lebt(E.die).length) erg = 'sieg'; else if (!lebt(E.wir).length) erg = 'niederlage'; E.runde++;
  }
  const out = { erg, neu: E.neu };
  if (erg === 'sieg') {
    PB.ton.musik(null); PB.ton.fx('sieg'); kam({ p: V(-.2, 1.5, 4.8), z: V(-2.5, .8, 0) }); lebt(E.wir).forEach(u => { u.status = {}; u.f.setze('sieg'); u.f.g.rotation.y = .5; }); const xp = Math.round(E.die.filter(u => !u.weg).reduce((s, u) => s + u.m.lv * 7 + 9, 0) + E.neu.length * 9) * (boss ? 2 : 1); sag(`Geschafft! Jeder erhält ${xp} Erfahrung.`); await warte(1700);
    for (const u of E.wir) { const m = u.m; if (m.kp <= 0) continue; m.xp += xp; while (m.xp >= PB.xpBis(m.lv)) { m.xp -= PB.xpBis(m.lv); m.lv++; const v = m.max.kp, n = PB.werte(m); m.kp += m.max.kp - v; PB.ton.fx('stufe'); fx.stoss(E.s, mitte(u), '#ffd76a', 'stern', 18, { hoch: 2 }); team(); sag(`${m.name} erreicht Stufe ${m.lv}!`); await warte(1000); for (const f of n) { sag(`${m.name} lernt ${FAEH[f].n}!`); await warte(1300); } } }
    if (!boss && Math.random() < .4) { const w = aus(['beere', 'beere', 'honig', 'tau']); st.beutel[w]++; sag(`Gefunden: ${{ beere: 'Sonnenbeere', honig: 'Honigkeks', tau: 'Morgentau' }[w]}`); await warte(1100); } st.team.forEach(m => { if (m.kp <= 0) m.kp = Math.ceil(m.max.kp * .25); });
  }
  if (erg === 'niederlage') { PB.ton.musik(null); sag('Dein Team ist erschöpft …'); await warte(1800); }
  await UI.blende(true); [...E.wir, ...E.die].forEach(u => { u.f.g.removeFromParent(); u.f.mat.dispose(); }); fx.L.forEach(q => q.m.removeFromParent()); fx.L = []; E = null; K.aktiv = false; document.body.classList.remove('kampf'); $('#kampf').style.display = 'none'; return out;
};
$('#tempo').onclick = e => { K.tempo = K.tempo === 1 ? 2 : 1; e.target.textContent = 'Tempo ×' + K.tempo; };
})();
