/* Pfotenbund – Ablauf, Steuerung, Spielstand */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, K = PB.kampf, $ = s => document.querySelector(s), { lerp } = PB, ORT = 'pfotenbund-1';
const V = (x, y, z) => new T.Vector3(x, y, z), aus = L => L[Math.random() * L.length | 0];
const R = new T.WebGLRenderer({ canvas: $('#szene'), antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const cam = PB.kamera = new T.PerspectiveCamera(42, 1, .1, 900), W = PB.baueWelt(); let modus = 'titel', held, folge = [], wild = [], ruhe = 0, spur = [], nahe = null, st = PB.stand = null;
let dpr = Math.min(devicePixelRatio || 1, 2); const gr = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', gr); gr();

/* ---------- Spielstand ---------- */
const lies = () => { try { return JSON.parse(localStorage.getItem(ORT)); } catch { return null; } };
const sichere = () => { if (!st) return; try { st.pos = held ? [held.g.position.x, held.g.position.z] : st.pos; localStorage.setItem(ORT, JSON.stringify(st)); } catch { UI.meld('Speichern ist in diesem Browser nicht möglich.'); } };
const heile = () => [...st.team, ...st.lager].forEach(m => { m.kp = m.max.kp; m.mp = m.max.mp; });
const setzStand = s => { st = PB.stand = s; W.truhen.forEach((t, i) => t.offen = !!s.truhen[i]); W.portal.material.uniforms.auf.value = s.boss ? 1 : 0; };

/* ---------- Figuren in der Welt ---------- */
function figurenNeu() { folge.forEach(f => { f.g.removeFromParent(); f.mat.dispose(); }); folge = st.team.map((m, i) => { const f = PB.figurVon(m), p = held.g.position; f.g.position.set(p.x + [-1.2, 1.2, 0][i], 0, p.z + (i === 2 ? 1.7 : .3)); W.schieb(f.g.position, .2); f.g.rotation.y = held.g.rotation.y; W.s.add(f.g); return f; }); UI.team(st.team); }
const ZONEN = [['Moosling', 11, 31, 1], ['Moosling', -8, 24, 1], ['Pilzwicht', -21, 27, 2], ['Pilzwicht', -35, 17, 2], ['Quallino', -20, -7, 2], ['Quallino', -38, -6, 3], ['Eulalei', 14, 15, 2], ['Eulalei', -14, -25, 3], ['Glutfuchs', 20, -20, 3], ['Glutfuchs', 33, -26, 4], ['Moosling', 40, 18, 2], ['Eulalei', 9, -33, 4]];
function setzWild(z) { const [a, x, y, lv] = z, m = PB.neu(a, lv + (Math.random() < .3 ? 1 : 0)), f = PB.figurVon(m); f.g.position.set(x, 0, y); W.schieb(f.g.position); W.s.add(f.g); wild.push({ m, f, z, x, y, dir: Math.random() * 6, t: 0, alarm: 0 }); }
const hirsch = PB.figurVon(PB.neu('Daemmerhirsch', 8)); hirsch.g.position.set(0, PB.hoehe(0, -46), -46); W.s.add(hirsch.g);

/* ---------- Ziele ---------- */
const AUFG = [['Laufe zu einem wilden Monster und freunde dich an.', () => st.gefunden > 0], ['Folge dem Weg nach Osten zum Schrein und schließe einen Bund.', () => st.bund > 0], ['Im Norden bewacht der Dämmerhirsch das Tor. Empfohlen: Stufe 5.', () => st.boss], ['Demo geschafft! Streife weiter umher oder baue neue Tiere.', () => false]];
function ziel() { const i = Math.max(0, AUFG.findIndex(a => !a[1]())); $('#ziel').innerHTML = `<small>Ziel ${Math.min(i + 1, 3)} von 3</small>${AUFG[i][0]}`; st.ziel = i; }

/* ---------- Eingabe ---------- */
const T_ = {}, stick = { x: 0, y: 0 }; let yaw = 0, pitch = .2, abst = 6.6, zuletzt = 0; const pt = new Map();
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; PB.ton.start(); T_[e.code] = 1; if (modus === 'welt' && !UI.offen()) { if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { nahe?.tu(); e.preventDefault(); } else if (e.code === 'Escape' || e.code === 'KeyM' || e.code === 'Tab') { menue(); e.preventDefault(); } } });
addEventListener('keyup', e => T_[e.code] = 0); addEventListener('blur', () => { for (const k in T_) T_[k] = 0; });
addEventListener('pointerdown', e => { PB.ton.start(); if (e.pointerType === 'touch') document.body.classList.add('touch'); }, true);
const cv = $('#szene'); cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, st: e.pointerType === 'touch' && e.clientX < innerWidth * .45 }); });
cv.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; if (p.st) { let x = (e.clientX - p.x0) / 48, y = (e.clientY - p.y0) / 48; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; $('#stick i').style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`; } else { yaw -= (e.clientX - p.x) * .006; pitch = Math.max(.08, Math.min(1.1, pitch + (e.clientY - p.y) * .004)); zuletzt = PB.uZeit.value; } p.x = e.clientX; p.y = e.clientY; });
const los = e => { if (pt.get(e.pointerId)?.st) { stick.x = stick.y = 0; $('#stick i').style.transform = ''; } pt.delete(e.pointerId); }; cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
cv.addEventListener('wheel', e => { abst = Math.max(3.6, Math.min(11, abst + e.deltaY * .006)); }, { passive: true });
$('#menueknopf').onclick = () => modus === 'welt' && !UI.offen() && menue(); $('#taste').onclick = () => nahe?.tu();
const dreh = (g, z, k) => { let d = (z - g.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; g.rotation.y += d * Math.min(1, k); };

/* ---------- Menüs ---------- */
const kurz = m => ({ t: m.name, bild: UI.portraet(m), info: `Stufe ${m.lv} · ${PB.artName(m.art)} · KP ${m.kp}/${m.max.kp}`, rechts: UI.elem(m.el) });
async function menue() {
  for (;;) {
    const i = await UI.wahl({ titel: 'Menü', zurueck: 'Weiterspielen', opt: [{ t: 'Team und Freunde', info: `${st.team.length} im Team, ${st.lager.length} im Lager` }, { t: 'Tier-Werkstatt', info: 'Eigene Tiere nach Foto bauen oder bearbeiten' }, { t: 'Beutel', info: `Sonnenbeeren ${st.beutel.beere} · Honigkekse ${st.beutel.honig} · Morgentau ${st.beutel.tau}` }, { t: 'Ton ' + (PB.ton.an ? 'ausschalten' : 'einschalten') }, { t: 'Speichern und zum Titel' }] });
    if (i < 0) return; if (i === 0) await teamMenue(); if (i === 1) await UI.werkstatt([...st.team, ...st.lager].filter(m => m.rezept), (alt, neu, art) => { if (alt) UI.meld(`${alt.name} sieht jetzt neu aus.`); else { const m = PB.neu(art, Math.max(1, Math.max(...st.team.map(q => q.lv)) - 1), neu); (st.team.length < 3 ? st.team : st.lager).push(m); UI.meld(`${m.name} ist jetzt ${st.team.includes(m) ? 'in deinem Team' : 'im Lager'}!`); } figurenNeu(); sichere(); });
    if (i === 2) { const z = ['beere', 'tau'], j = await UI.wahl({ titel: 'Beutel', opt: [{ t: 'Sonnenbeere ×' + st.beutel.beere, info: 'Heilt 45 KP', aus: !st.beutel.beere }, { t: 'Morgentau ×' + st.beutel.tau, info: 'Gibt 15 MP zurück', aus: !st.beutel.tau }, { t: 'Honigkeks ×' + st.beutel.honig, info: 'Nur im Kampf: Anfreunden klappt leichter', aus: true }] }); if (j >= 0) { const k = await UI.wahl({ titel: 'Für wen?', opt: st.team.map(kurz) }); if (k >= 0) { const m = st.team[k]; st.beutel[z[j]]--; j ? m.mp = Math.min(m.max.mp, m.mp + 15) : m.kp = Math.min(m.max.kp, m.kp + 45); PB.ton.fx('heil'); UI.team(st.team); } } }
    if (i === 3) { PB.ton.an = !PB.ton.an; } if (i === 4) { sichere(); await UI.blende(true); titel(); return; }
  }
}
async function teamMenue() {
  for (;;) {
    const A = [...st.team, ...st.lager], i = await UI.wahl({ titel: 'Team und Freunde', text: 'Bis zu drei Freunde kämpfen mit. Der Rest wartet im Lager.', opt: A.map((m, i) => ({ ...kurz(m), info: (i < st.team.length ? 'Im Team · ' : 'Im Lager · ') + kurz(m).info })) }); if (i < 0) return; const m = A[i], imT = st.team.includes(m);
    const j = await UI.wahl({ titel: m.name, opt: [{ t: 'Steckbrief ansehen' }, { t: imT ? 'Ins Lager schicken' : 'Ins Team holen', aus: imT ? st.team.length < 2 : false }] }); if (j === 0) await UI.steckbrief(m);
    if (j === 1) { if (imT) { st.team.splice(st.team.indexOf(m), 1); st.lager.push(m); } else { if (st.team.length >= 3) { const k = await UI.wahl({ titel: 'Wer geht dafür ins Lager?', opt: st.team.map(kurz) }); if (k < 0) continue; st.lager.push(st.team.splice(k, 1)[0]); } st.lager.splice(st.lager.indexOf(m), 1); st.team.push(m); } figurenNeu(); sichere(); }
  }
}
async function schrein() {
  heile(); UI.team(st.team); PB.ton.fx('heil'); const alle = [...st.team, ...st.lager], T1 = alle.filter(m => m.rezept), M = alle.filter(m => !m.rezept && m.art !== 'Jungdrache');
  for (;;) {
    const i = await UI.wahl({ titel: 'Schrein des Seelenbunds', text: 'Das Licht des Kristalls hat dein Team geheilt.', zurueck: 'Schrein verlassen', opt: [{ t: 'Herzbund', info: 'Ein Monsterfreund schenkt deinem Tier seine Kraft. Dein Tier bleibt es selbst und bekommt Aussehen und Fähigkeit dazu.', aus: !M.length || !T1.length, rot: true }, { t: 'Verschmelzung', info: M.length < 2 ? 'Dafür brauchst du zwei Monsterfreunde.' : 'Aus zwei Monstern schlüpft ein Jungdrache in ihren Farben. Eigene Tiere werden nie verschmolzen.', aus: M.length < 2 }] }); if (i < 0) { sichere(); return; }
    const weg = m => { for (const L of [st.team, st.lager]) { const k = L.indexOf(m); if (k >= 0) L.splice(k, 1); } M.splice(M.indexOf(m), 1); };
    if (i === 0) {
      const a = await UI.wahl({ titel: 'Welches Tier empfängt die Kraft?', opt: T1.map(kurz) }); if (a < 0) continue; const b = await UI.wahl({ titel: 'Welcher Monsterfreund schenkt sie?', text: 'Er zieht danach weiter.', opt: M.map(m => ({ ...kurz(m), info: `Aspekt ${m.el} · lehrt ${PB.FAEH[PB.ASPEKT_F[m.el]].n}` })) }); if (b < 0) continue;
      const t = T1[a], m = M[b]; weg(m); if (t.aspekt) t.faeh = t.faeh.filter(f => f !== PB.ASPEKT_F[t.aspekt]); t.aspekt = m.el; const f = PB.ASPEKT_F[m.el]; if (!t.faeh.includes(f)) t.faeh.push(f); t.bonus = Math.min(.6, (t.bonus || 0) + .12); PB.werte(t); t.kp = t.max.kp; t.mp = t.max.mp; st.bund++; await glanz(PB.ELEMENTE[m.el].f); figurenNeu(); await UI.vorstellung(t, `${t.name} trägt den Aspekt ${m.el}!`, `<p style="text-align:center;margin-top:12px">Neue Fähigkeit: <b>${PB.FAEH[f].n}</b>. Alle Werte steigen um 12 %.</p>`);
    } else {
      const a = await UI.wahl({ titel: 'Erstes Monster', opt: M.map(kurz) }); if (a < 0) continue; const m1 = M[a], R2 = M.filter(m => m !== m1), b = await UI.wahl({ titel: 'Zweites Monster', opt: R2.map(kurz) }); if (b < 0) continue; const m2 = R2[b]; weg(m1); weg(m2);
      const d = PB.neu('Jungdrache', Math.max(1, Math.round((m1.lv + m2.lv) / 2)), { el: m1.el, f1: PB.HAUPTF[m1.art], f2: PB.HAUPTF[m2.art] === PB.HAUPTF[m1.art] ? '#ffcf6a' : PB.HAUPTF[m2.art] }); if (!d.faeh.includes(m2.faeh[0])) d.faeh.push(m2.faeh[0]); (st.team.length < 3 ? st.team : st.lager).push(d); st.bund++; await glanz(PB.ELEMENTE[m1.el].f); figurenNeu(); await UI.vorstellung(d, 'Ein Jungdrache ist geschlüpft!', `<p style="text-align:center;margin-top:12px">Element ${UI.elem(d.el)} · kennt auch <b>${PB.FAEH[m2.faeh[0]].n}</b></p>`);
    }
    ziel(); sichere();
  }
}
async function glanz(f) { PB.ton.fx('bund'); const [x, z] = PB.ORTE.schrein, p = V(x, PB.hoehe(x, z) + 2, z); modus = 'schau'; cam.position.set(x - 5.6, p.y + 1.1, z + 4.6); cam.lookAt(p); for (let i = 0; i < 5; i++) { PB.fx.stoss(W.s, p, f, 'stern', 22, { kraft: 4.5, schwer: -1, dauer: 1.1, gr: .5 }); PB.fx.welle(W.s, V(x, p.y - 1.5, z), f, 5); await new Promise(r => setTimeout(r, 330)); } await UI.blende(true, true); modus = 'welt'; UI.blende(false, true); }

/* ---------- Kampf aus der Welt ---------- */
async function kampf(w, boss) {
  modus = 'uebergang'; PB.ton.fx('begegnung'); $('#linien').classList.add('an'); await new Promise(r => setTimeout(r, 480)); await UI.blende(true, true); $('#linien').classList.remove('an'); let G;
  if (boss) G = [PB.neu('Daemmerhirsch', 8)]; else { G = [w.m]; const n = st.gefunden === 0 && st.siege < 1 ? 0 : Math.random() < .5 ? 1 : w.z[3] >= 3 && Math.random() < .4 ? 2 : 0; for (let i = 0; i < n; i++) G.push(PB.neu(Math.random() < .5 ? w.m.art : aus(['Moosling', 'Pilzwicht', 'Quallino', 'Eulalei', 'Glutfuchs']), Math.max(1, w.m.lv - (i ? 1 : 0)))); const z = {}; G.forEach(m => { const c = z[m.art] = (z[m.art] || 0) + 1; if (G.filter(q => q.art === m.art).length > 1) m.name = PB.artName(m.art) + ' ' + 'ABC'[c - 1]; }); }
  $('#ui').classList.add('imkampf'); for (const s of ['#ziel', '#mini', '#menueknopf', '#taste']) $(s).style.display = 'none'; modus = 'kampf'; document.body.classList.remove('welt'); const e = await K.start(G, { boss }); if (w) { w.f.g.removeFromParent(); w.f.mat.dispose(); wild.splice(wild.indexOf(w), 1); setTimeout(() => modus !== 'titel' && setzWild(w.z), 35000); }
  if (e.erg === 'niederlage') { heile(); const [x, z] = PB.ORTE.schrein; held.g.position.set(x - 6, 0, z + 2.5); W.schieb(held.g.position); } if (e.erg === 'sieg') st.siege++;
  if (boss && e.erg === 'sieg') { st.boss = true; W.portal.material.uniforms.auf.value = 1; hirsch.g.visible = false; }
  for (const m of e.neu) { m.name = PB.artName(m.art); m.kp = m.max.kp; m.mp = m.max.mp; m.xp = 0; (st.team.length < 3 ? st.team : st.lager).push(m); st.gefunden++; }
  ruhe = 3; weltAn(); for (const m of e.neu) await UI.vorstellung(m, `${m.name} ist jetzt dein Freund!`, `<p style="text-align:center;margin-top:12px">${UI.elem(m.el)} ${st.team.includes(m) ? 'Kämpft ab sofort im Team.' : 'Wartet im Lager.'}<br>${UI.esc(PB.ARTEN[m.art].info)}</p>`);
  if (e.erg === 'niederlage') UI.meld('Am Schrein seid ihr wieder zu Kräften gekommen.');
  if (boss && e.erg === 'sieg') await UI.wahl({ titel: 'Das Tor ist offen!', zurueck: 'Weiter umherstreifen', opt: [], text: `Der Dämmerhirsch erinnert sich an den Abend und gibt den Weg frei. ${st.team.filter(m => m.rezept).map(m => UI.esc(m.name)).join(' und ') || 'Dein Team'} hat ihn beeindruckt.<br><br><b>Du hast die Demo geschafft.</b> Hinter dem Tor könnten weitere Inseln, Monster und Verschmelzungen warten.` });
}
function weltAn() { modus = 'welt'; document.body.classList.add('welt'); $('#ui').style.display = ''; for (const s of ['#ziel', '#mini', '#menueknopf']) $(s).style.display = ''; figurenNeu(); spur = []; ziel(); sichere(); PB.ton.musik('feld'); hirsch.g.visible = !st.boss; UI.blende(false); }

/* ---------- Titel ---------- */
let schau = [];
function titel() {
  modus = 'titel'; document.body.classList.remove('welt'); $('#ui').style.display = 'none'; const t = $('#titel'); t.style.display = 'flex'; if (held) held.g.visible = false; folge.forEach(f => { f.g.removeFromParent(); f.mat.dispose(); }); folge = []; schau.forEach(f => { f.g.removeFromParent(); f.mat.dispose(); });
  const s = lies(), P = s ? s.team.filter(m => m.rezept) : []; schau = (P.length ? P : [{ art: 'Mondpfote', rezept: PB.KATZE1 }, { art: 'Sternpfote', rezept: PB.KATZE2 }]).map((m, i, L) => { const f = PB.figurVon(m), x = (i - (L.length - 1) / 2) * 1.25; f.g.position.set(x, PB.hoehe(x, 44), 44 + (i % 2) * .25); f.g.rotation.y = -x * .25; W.s.add(f.g); return f; });
  const k = t.querySelector('.knoepfe'); k.innerHTML = ''; const kn = (x, r, f) => { const b = UI.el(`<button class="kn ${r}" style="pointer-events:auto">${x}</button>`); b.onclick = () => { PB.ton.start(); PB.ton.fx('wahl'); f(); }; k.append(b); }; if (s) kn('Weiterspielen', 'rot', () => { setzStand(s); los2(); });
  kn('Neues Abenteuer', s ? '' : 'rot', async () => { if (s) { const i = await UI.wahl({ titel: 'Neu beginnen?', text: 'Dein bisheriger Spielstand mit allen Tieren wird dabei ersetzt.', opt: [{ t: 'Ja, neu beginnen', rot: true }] }); if (i < 0) return; } const a = PB.neu('Mondpfote', 1, { name: 'Mochi', rezept: PB.KATZE1, foto: { src: 'bilder/katzen.png', teil: 0 } }), b = PB.neu('Sternpfote', 1, { name: 'Sora', rezept: PB.KATZE2, foto: { src: 'bilder/katzen.png', teil: 1 } }); await UI.namen(a, b); setzStand({ team: [a, b], lager: [], beutel: { beere: 3, honig: 1, tau: 1 }, truhen: [], gefunden: 0, bund: 0, siege: 0, boss: false, pos: PB.ORTE.start }); los2(true); }); UI.blende(false);
}
async function los2(neu) {
  await UI.blende(true); $('#titel').style.display = 'none'; schau.forEach(f => { f.g.removeFromParent(); f.mat.dispose(); }); schau = []; if (!held) { held = new PB.Figur(PB.heldRezept(), 'held'); W.s.add(held.g); } held.g.visible = true; held.g.position.set(st.pos[0], 0, st.pos[1]); W.schieb(held.g.position); held.g.rotation.y = Math.PI; yaw = 0; if (!wild.length) ZONEN.forEach(setzWild); ruhe = 2; weltAn();
  if (neu) await UI.wahl({ titel: 'Willkommen auf der Wolkenwiese', zurueck: 'Los geht’s', opt: [], text: `${UI.esc(st.team[0].name)} und ${UI.esc(st.team[1].name)} haben hier ihre Kräfte entdeckt. Geh auf wilde Monster zu, um zu kämpfen. Schwäche sie und wähle <b>Anfreunden</b>.<br><br>Am Schrein im Osten schenken Monsterfreunde deinen Tieren neue Kräfte. Im Norden wartet der Wächter des Tors.` });
}

/* ---------- Karte ---------- */
const mc = $('#mini').getContext('2d'); let mt = 0; function mini() { const p = held.g.position, S = 190, q = 1024 / S, r = 26; mc.fillStyle = '#4fa85c'; mc.fillRect(0, 0, 150, 150); mc.drawImage(W.karte, (p.x + S / 2 - r) * q, (p.z + S / 2 - r) * q, 2 * r * q, 2 * r * q, 0, 0, 150, 150); const pu = (x, z, f, g, rand) => { let a = (x - p.x) / r * 75, b = (z - p.z) / r * 75; const l = Math.hypot(a, b); if (l > 64) { if (!rand) return; a *= 64 / l; b *= 64 / l; } mc.fillStyle = f; mc.strokeStyle = '#2b1d2e'; mc.lineWidth = 2.5; mc.beginPath(); mc.arc(75 + a, 75 + b, g, 0, 7); mc.fill(); mc.stroke(); }; wild.forEach(w => pu(w.f.g.position.x, w.f.g.position.z, '#e2506a', 4)); pu(...PB.ORTE.schrein, '#6fe0ff', 7, true); if (!st.boss) pu(0, -46, '#9a6cf0', 7, true); W.truhen.forEach(t => !t.offen && pu(t.x, t.z, '#ffcb45', 5)); mc.save(); mc.translate(75, 75); mc.rotate(Math.PI - held.g.rotation.y); mc.fillStyle = '#fff'; mc.beginPath(); mc.moveTo(0, -10); mc.lineTo(7, 7); mc.lineTo(-7, 7); mc.closePath(); mc.fill(); mc.stroke(); mc.restore(); }

/* ---------- Schleife ---------- */
function welt(dt) {
  const p = held.g.position, stehen = modus !== 'welt' || UI.offen(); let x = 0, y = 0; if (!stehen) { x = (T_.KeyD || T_.ArrowRight ? 1 : 0) - (T_.KeyA || T_.ArrowLeft ? 1 : 0) + stick.x; y = (T_.KeyS || T_.ArrowDown ? 1 : 0) - (T_.KeyW || T_.ArrowUp ? 1 : 0) + stick.y; } const l = Math.min(1, Math.hypot(x, y)), v = l * (T_.ShiftLeft || T_.ShiftRight || document.body.classList.contains('touch') && l > .9 ? 7.4 : 4.6);
  if (l > .08) { const a = Math.atan2(x, y) + yaw; p.x += Math.sin(a) * v * dt; p.z += Math.cos(a) * v * dt; W.schieb(p); dreh(held.g, a, dt * 11); const z = spur[0]; if (!z || Math.hypot(z.x - p.x, z.z - p.z) > .25) { spur.unshift({ x: p.x, z: p.z }); spur.length = Math.min(spur.length, 40); } if (PB.uZeit.value - zuletzt > 1.6) yaw -= x * dt * .55; } held.tempo = v * .8;
  folge.forEach((f, i) => { const q = f.g.position, z0 = spur[Math.min(spur.length - 1, i === 2 ? 8 : 3 + i)]; let s = 0; if (z0) { const se = [-1.15, 1.15, 0][i], z = { x: z0.x + Math.cos(held.g.rotation.y) * se, z: z0.z - Math.sin(held.g.rotation.y) * se }; const dx = z.x - q.x, dz = z.z - q.z, d = Math.hypot(dx, dz); if (d > 9) { q.x = z.x; q.z = z.z; } else if (d > .32 && Math.hypot(p.x - q.x, p.z - q.z) > 1.05) { s = Math.min(8.4, d * 4); q.x += dx / d * s * dt; q.z += dz / d * s * dt; dreh(f.g, Math.atan2(dx, dz), dt * 9); } } if (!s) dreh(f.g, Math.atan2(p.x - q.x, p.z - q.z), dt * 2); q.y = PB.boden(q.x, q.z); f.tempo = lerp(f.tempo, s, Math.min(1, dt * 8)); f.tick(dt); }); held.tick(dt);
  ruhe -= dt; let start = null; for (const w of wild) { const q = w.f.g.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < 42) { let s = 0; w.t -= dt; if (!stehen && ruhe <= 0 && d < 6.5) { if (!w.alarm) { w.alarm = 1; PB.fx.stoss(W.s, q.clone().add(V(0, 1.7, 0)), '#ffcb45', 'stern', 5, { kraft: 1, gr: .4 }); } s = 2.7; dreh(w.f.g, Math.atan2(dx, dz), dt * 6); } else { w.alarm = 0; if (w.t < 0) { w.t = 2 + Math.random() * 3; w.geh = Math.random() < .55; w.dir = Math.hypot(q.x - w.x, q.z - w.y) > 6 ? Math.atan2(w.x - q.x, w.y - q.z) : Math.random() * 6.28; } if (w.geh && !stehen) { s = 1.1; dreh(w.f.g, w.dir, dt * 3); } } if (s) { q.x += Math.sin(w.f.g.rotation.y) * s * dt; q.z += Math.cos(w.f.g.rotation.y) * s * dt; } W.schieb(q, .4); w.f.tempo = s; w.f.tick(dt); w.f.g.visible = true; } else w.f.g.visible = false; if (!stehen && ruhe <= 0 && d < 1.35) start = w; }
  if (hirsch.g.visible) hirsch.tick(dt); nahe = null; if (!stehen) { const [sx, sz] = PB.ORTE.schrein; if (Math.hypot(p.x - sx, p.z - sz) < 3.4) nahe = { t: 'Schrein berühren', tu: schrein }; if (!st.boss && Math.hypot(p.x, p.z + 46) < 5.5) nahe = { t: 'Dämmerhirsch herausfordern', tu: async () => { const i = await UI.wahl({ titel: 'Bereit für den Wächter?', text: 'Vorher am Schrein zu heilen lohnt sich. Empfohlen ist Stufe 5 mit drei Freunden.', opt: [{ t: 'Herausfordern', rot: true }] }); if (i === 0) kampf(null, true); } }; W.truhen.forEach((t, i) => { if (!t.offen && Math.hypot(p.x - t.x, p.z - t.z) < 2.1) nahe = { t: 'Truhe öffnen', tu() { t.offen = true; st.truhen[i] = 1; PB.ton.fx('truhe'); PB.fx.stoss(W.s, V(t.x, PB.hoehe(t.x, t.z) + .8, t.z), '#ffd76a', 'stern', 18, { hoch: 2 }); const N = { beere: 'Sonnenbeere', honig: 'Honigkeks', tau: 'Morgentau' }; UI.meld('Gefunden: ' + Object.entries(t.was).map(([k, n]) => { st.beutel[k] += n; return `${n}× ${N[k]}`; }).join(', ')); sichere(); } }; }); }
  const b = $('#taste'); b.style.display = nahe ? 'block' : 'none'; if (nahe && b.dataset.t !== nahe.t) { b.dataset.t = nahe.t; b.textContent = document.body.classList.contains('touch') ? nahe.t : nahe.t + '  (E)'; }
  if (modus === 'welt') { const q = Math.max(1, 1.05 / cam.aspect), ort = a => { const z = V(p.x + Math.sin(yaw) * Math.cos(pitch) * a, p.y + 1.3 + Math.sin(pitch) * a, p.z + Math.cos(yaw) * Math.cos(pitch) * a); z.y = Math.max(z.y, PB.hoehe(z.x, z.z) + .5); return z; }; let a = abst * q, z = ort(a); while (a > 2.4 && W.inKrone(z.x, z.y, z.z)) z = ort(a -= .4); cam.position.lerp(z, cam.position.distanceTo(z) > 14 ? 1 : 1 - Math.exp(-dt * 9)); cam.lookAt(p.x, p.y + 1.45, p.z); }
  if ((mt -= dt) < 0) { mt = .08; mini(); } W.tick(dt, p); if (start) kampf(start);
}
let alt = performance.now(), lang = 0, bz = 0; const bild = t => {
  const dt = Math.min(.05, Math.max(.001, (t - alt) / 1000)); if (modus !== 'titel' && t - alt < 200) { lang += t - alt; if (++bz === 90) { if (lang / 90 > 27 && dpr > 1) { dpr = Math.max(1, dpr - .35); gr(); } S_.fps = Math.round(90000 / lang); lang = bz = 0; } } alt = t; PB.uZeit.value += dt; PB.fx.tick(dt * (modus === 'kampf' ? K.tempo : 1));
  if (modus === 'kampf' && K.aktiv) { K.tick(dt, cam); R.render(K.szene, cam); return; }
  if (modus === 'titel') { const s = PB.uZeit.value, q = Math.max(1, 1.1 / cam.aspect); cam.position.set(Math.sin(s * .16) * 1.3, PB.hoehe(0, 44) + 1.05, 44 + 4.7 * q); cam.lookAt(0, PB.hoehe(0, 44) + .95, 44); schau.forEach(f => f.tick(dt)); W.tick(dt, V(0, PB.hoehe(0, 44), 44)); hirsch.tick(dt); } else if (held && st) welt(dt); R.render(W.s, cam);
};
const S_ = window.__spiel = { get modus() { return modus; }, get stand() { return st; }, get held() { return held; }, get wild() { return wild; }, W, R, cam, bild, kampf, schrein, sichere, fps: 0, info: () => R.info.render };
addEventListener('pagehide', () => modus !== 'titel' && sichere()); titel(); R.setAnimationLoop(bild);
})();
