/* Pfotenbund – Kopfgeld: Entlaufene aus Unterlinden, Eigenarten im Kampf, Totenmarken und Verträge mit dem Amt */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, GE = PB.geschichte, T = THREE, { ARTEN, INSELN, BAENDER, REIHE } = PB, esc = UI.esc, SP = () => PB.spiel, st = () => PB.stand, u = () => st().unten, FACH = 30;
BAENDER.henker = { n: 'Henkersband', f: '#8a1426', s: [0, 0, 24, 0, 24, 0], nur: 1, info: 'Angriff +24 %, Tempo +24 %' };

/* ---------- Eigenarten: gelten für Entlaufene und tief im Abstieg ---------- */
const ZUG = PB.ZUG = {
  dornen: { n: 'Dornen', info: 'Wer zubeißt, blutet selbst. Magie aus der Ferne ist sicher.' }, blut: { n: 'Blutdurst', info: 'Heilt sich mit jedem Treffer. Schwächen oder schnell beenden.' }, wut: { n: 'Raserei', info: 'Unter der Hälfte der KP schlägt es viel härter zu.' }, panzer: { n: 'Sargdeckel', info: 'Drei Runden lang prallt fast alles ab. Danach nicht mehr.' },
  gift: { n: 'Leichengift', info: 'Treffer vergiften oft.' }, doppel: { n: 'Zwei Seelen', info: 'Jede zweite Runde greift es doppelt an.' }, zaeh: { n: 'Untot', info: 'Steht einmal wieder auf. Nur Bundkraft beendet es sofort.' }
};
/* Name, Insel, Art, Eigenart, Steckbrief, letzte Worte */
const LISTE = [
  ['Blutige Berta', 'wiese', 'Brummkoenigin', 'blut', 'Hat ihren Imker überlebt. Und seinen Nachfolger. Und die Suchmannschaft.', 'Schade. Du hättest so gut geschmeckt.'], ['Der stille Gärtner', 'wiese', 'Moosgrimm', 'dornen', 'Begrub seine Opfer unter Rosen. Die Rosen gewannen Preise.', 'Gieß sie. Bitte. Dienstags.'], ['Onkel Pilz', 'wiese', 'Pilzbaron', 'gift', 'Lud zum Essen ein. Alle kamen. Keiner ging.', 'Es war das Rezept meiner Mutter. Sie kam auch nicht mehr nach Hause.'],
  ['Aschen-Alma', 'glut', 'Lohenfuchs', 'wut', 'Verbrannte vier Scheunen und eine Ehe.', 'Die Ehe war den Aufwand wert.'], ['Der Deckel', 'glut', 'Bergkroet', 'panzer', 'Wurde im eigenen Sarg beerdigt. Fand ihn bequem und nahm ihn mit.', 'Ich will den Sarg zurück. Der ist maßgefertigt.'], ['Stachel-Jupp', 'glut', 'Kaktorero', 'dornen', 'Umarmte gern zum Abschied. Daher die vielen Abschiede.', 'Komm. Eine noch. Zum Abschied.'],
  ['Käpt’n Ohnebein', 'koralle', 'Korallkrabb', 'panzer', 'Hat acht Beine. Der Name bezieht sich auf die anderen.', 'Ich nehme eins als Andenken. Nein? Schade.'], ['Die Flüsterin', 'koralle', 'Sturmgallo', 'doppel', 'Wiederholte Geheimnisse, bis jemand sie umbrachte. Jetzt wiederholt sie auch das.', 'Er war es. Er war es. Frag, wer. Frag, wer.'], ['Nasser Nils', 'koralle', 'Flutotter', 'zaeh', 'Dreimal ertränkt. Kam dreimal tropfend zum Abendessen.', 'Bis zum nächsten Mal. Stell schon mal ein Handtuch raus.'],
  ['Kalter Konstantin', 'frost', 'Kaiserpingulin', 'zaeh', 'Lag elf Jahre im Eis. Beschwerte sich danach über die Zugluft.', 'Mach wenigstens den Deckel richtig zu.'], ['Großmutter Frost', 'frost', 'Blizzhops', 'doppel', 'Strickt aus allem, was Haare hat. Aus allem.', 'Du hast schönes Haar, Kind.'], ['Der Schlinger', 'frost', 'Frostwolf', 'blut', 'Fraß den Schlitten, die Hunde und den Fahrplan.', 'Der nächste Schlitten geht um halb neun. Glaube ich. Rülps.'],
  ['Graf Niemand', 'sterne', 'Nebelfuerst', 'doppel', 'Beerbte lauter Leute, die ihn nie getroffen haben. Nur einmal, ganz kurz.', 'Haben Sie eigentlich schon ein Testament?'], ['Die Witwe', 'sterne', 'Mondkaiserin', 'gift', 'Fünfmal verheiratet. Fünfmal Suppe.', 'Du siehst hungrig aus, Schatz.'], ['Nummer 413', 'sterne', 'Runenkoloss', 'wut', 'Steht in keiner Liste. Behauptet, du zu sein.', 'Einer von uns beiden ist zu viel. Zähl nach.']
].map(([n, insel, art, zug, akte, wort]) => ({ n, insel, art, zug, akte, wort })), VON = Object.fromEntries(LISTE.map(q => [q.n, q])), STUFE = { wiese: 10, glut: 16, koralle: 21, frost: 27, sterne: 32 };
/* ---------- Verträge: dauerhaft, je drei Stufen ---------- */
const VERTRAG = {
  geld: { n: 'Blutgeld', je: 10, info: s => `+${s} % Taler aus Kämpfen`, klein: 'Jeder Tote zahlt noch einmal. Wir nennen es Pfand.' }, lehre: { n: 'Lehrgeld', je: 8, info: s => `+${s} % Erfahrung`, klein: 'Man lernt nur aus Fehlern. Vorzugsweise aus denen anderer.' }, pflaster: { n: 'Pflaster', je: 5, info: s => `Nach jedem Sieg ${s} % KP zurück`, klein: 'Gebraucht, aber kaum.' },
  zunge: { n: 'Süße Zunge', je: 12, info: s => `Monster anfreunden: +${s} %`, klein: 'Die Zunge gehörte einem Versicherungsvertreter.' }, start: { n: 'Böses Blut', je: 15, info: s => `Bundkraft startet bei ${s} % (allein)`, klein: 'Eine Unterschrift genügt. Womit, dürfen Sie raten.' }
}, KOSTEN = [4, 8, 14], hat = k => (st()?.unten?.vertrag?.[k] || 0) * VERTRAG[k].je / 100;
const sold0 = GE.sold, heil0 = GE.heil; GE.sold = () => sold0() + hat('geld'); GE.heil = () => heil0() + hat('pflaster'); GE.lehre = () => hat('lehre'); GE.zunge = () => hat('zunge'); GE.start = () => Math.round(hat('start') * 100);

const KG = PB.kopfgeld = { LISTE, VERTRAG };
/* Drei Gesuchte je halbe Stunde, bevorzugt solche, die noch frei herumlaufen */
KG.heute = () => { const f = PB.fach(FACH), j = u().jagd; if (j.f !== f || !j.L.length) { const offen = REIHE.slice(0, Math.min(5, SP().sterne() + 1)), L = LISTE.filter(q => offen.includes(q.insel)).map((q, i) => [Math.min(3, u().kopf[q.n] || 0) + PB.los(f * 13 + i * 7), q]).sort((a, b) => a[0] - b[0]), W = []; for (const [, q] of L) if (W.length < 3 && (offen.length < 3 || !W.some(k => k.insel === q.insel))) W.push(q); u().jagd = { f, L: W.map(q => q.n), weg: {} }; } return u().jagd.L.map(n => VON[n]).filter(Boolean); };
const frei = q => !u().jagd.weg[q.n], stufe = q => { const m = st().team.reduce((a, k) => a + k.lv, 0) / st().team.length; return Math.round(Math.max(STUFE[q.insel], Math.min(STUFE[q.insel] + 16, m + 1))); }, marken = q => 2 + REIHE.indexOf(q.insel) / 2 | 0, rest = () => { const m = Math.max(1, Math.ceil(FACH - Date.now() / 6e4 % FACH)); return m === 1 ? 'noch 1 Minute' : `noch ${m} Minuten`; };
KG.liste = async () => {
  for (;;) {
    const L = KG.heute(), n = LISTE.filter(q => u().kopf[q.n]).length, i = await UI.wahl({ titel: 'Steckbriefe', breit: true, text: `<p>Diese drei sind uns entlaufen. Sie waren tot, es hat ihnen nicht gefallen. Der Aushang wechselt, ${rest()}.</p><p class="lohn"><b>${u().marken}</b> Totenmarken · <b>${n}</b> von ${LISTE.length} gefasst</p>`, opt: L.map(q => ({ t: q.n, bild: UI.portraet({ art: q.art }), info: frei(q) ? `${esc(INSELN[q.insel].n)} · Stufe ${stufe(q)} · ${ZUG[q.zug].n}` : 'Liegt wieder. Diesmal mit Nägeln', rechts: `<span class="preis marke">${marken(q) + (u().kopf[q.n] ? 0 : 2)}</span>` })) }); if (i < 0) return;
    const q = L[i]; await UI.hinweis(q.n, `<span class="gross"><img src="${UI.portraet({ art: q.art })}" alt=""></span><p>${esc(q.akte)}</p><p><b>${ZUG[q.zug].n}:</b> ${ZUG[q.zug].info}</p><p>${frei(q) ? `Zuletzt gesehen: <b>${esc(INSELN[q.insel].n)}</b>. Achte auf roten Rauch.` : 'Schon gefasst.'}</p><p><small>${u().kopf[q.n] ? `Von dir gefasst: ${u().kopf[q.n]}-mal` : 'Beim ersten Mal zwei Marken extra.'}</small></p>`, 'Zurück zur Liste');
  }
};
KG.vertraege = async () => {
  for (;;) {
    const s = u(), K = Object.keys(VERTRAG), i = await UI.wahl({ titel: 'Verträge', breit: true, text: `<p>Dauerhaft, unkündbar und auf Haut gedruckt.</p><p class="lohn"><b>${s.marken}</b> Totenmarken</p>`, opt: K.map(k => { const v = VERTRAG[k], l = s.vertrag[k] || 0; return { t: `${v.n} ${'●'.repeat(l)}${'○'.repeat(3 - l)}`, info: l >= 3 ? v.info(v.je * 3) : `${l ? `Jetzt ${v.info(v.je * l)}. Danach: ` : ''}${v.info(v.je * (l + 1))}<br><i>${v.klein}</i>`, rechts: l >= 3 ? '' : `<span class="preis marke">${KOSTEN[l]}</span>`, aus: l >= 3 || s.marken < KOSTEN[l] }; }) }); if (i < 0) return;
    const k = K[i], l = s.vertrag[k] || 0; s.marken -= KOSTEN[l]; s.vertrag[k] = l + 1; PB.ton.fx('stern'); UI.meld(`Unterschrieben: ${VERTRAG[k].n} ${'●'.repeat(l + 1)}`, 3200); SP().sichere();
  }
};

/* ---------- Auf den Inseln ---------- */
let D = null; const nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
nach('baue', (W, id) => {
  D = null; if (!REIHE.includes(id) || !u().war || !u().kennt.Ottilie) return; const q = KG.heute().find(q => q.insel === id && frei(q)); if (!q) return; const w = PB.los(u().jagd.f * 3 + W.c.nr) * 6.283, p = PB.freierPlatz(W, Math.sin(w) * W.c.grenze * .5, Math.cos(w) * W.c.grenze * .5, 2.2); if (!p) return;
  const f = PB.figurVon({ art: q.art }), y = W.boden(...p); f.g.scale.setScalar(1.3); f.g.position.set(p[0], y, p[1]); W.s.add(f.g); PB.lampe(W, p[0], p[1], 7, '#ff2038', .9); PB.lichtkarte(W.s, W.lampen, W.S); const gl = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: PB.schein(), color: '#d01028', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60, blending: T.AdditiveBlending, fog: false })); gl.position.set(p[0], y + .16, p[1]); gl.renderOrder = 2; W.s.add(gl); const sd = PB.schild(q.n, '#ff8a8a', .8); sd.position.set(p[0], y + 3.4, p[1]); W.s.add(sd); D = { q, f, sd, gl, x: p[0], z: p[1], da: true, t: 0, r: 0 }; (W.marken ||= []).push({ x: p[0], z: p[1], f: '#c0142c', da: () => D?.da });
  let gemeldet = 0; W.ticks.push((dt, t, held) => { if (!D?.da) return void (gl.visible = false); gl.material.opacity = .5 + .12 * Math.sin(t * 2.1); const dx = held.x - p[0], dz = held.z - p[1], d = Math.hypot(dx, dz); if (!gemeldet && (D.t += dt) > 3.5 && SP().modus === 'welt' && !UI.offen()) { gemeldet = 1; UI.meld(`Steckbrief: ${q.n} treibt sich ${PB.richtung(p[0], p[1])} herum.`, 4200); } if (!(f.g.visible = sd.visible = d < 60)) return; if (d < 9) { let a = Math.atan2(dx, dz) - f.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); f.g.rotation.y += a * Math.min(1, dt * 4); } if ((D.r -= dt) < 0) { D.r = .16; PB.fx.stoss(W.s, new T.Vector3(p[0] + (Math.random() - .5) * 2.4, y + .3, p[1] + (Math.random() - .5) * 2.4), '#c4142c', 'rauch', 1, { rein: 1, kraft: .3, hoch: 1.2, schwer: -.5, dauer: 2.2, gr: 1.5 }); } f.tick(dt); });
});
nach('raeume', () => { D?.f.weg(); D = null; });
nach('orte', (W, L) => { if (D) L.push({ x: D.x, z: D.z, r: 3.6, t: () => D?.da ? `Festnehmen: ${D.q.n}` : null, tu: stelle }); });
async function stelle() {
  const d = D, S = SP(), s = st(); if (!d?.da) return; const { q } = d, lv = stufe(q); if (!await UI.ja(q.n, `<p>${esc(q.akte)}</p><p>Stufe ${lv}, Element ${UI.elem(ARTEN[q.art].el)}<br><b>${ZUG[q.zug].n}:</b> ${ZUG[q.zug].info}</p>`, 'Festnehmen', 'So tun, als wäre nichts')) return;
  const e = await S.kampf({ typ: 'trainer', gegner: [PB.brocken(PB.neu(q.art, lv, { bonus: .3, name: q.n }), q.zug)], ansage: `Gesucht: ${q.n}. ${ZUG[q.zug].n}!` }); if (!e?.gew) return; const erst = !u().kopf[q.n], m = marken(q) + (erst ? 2 : 0); d.da = false; d.f.g.visible = d.sd.visible = false; u().jagd.weg[q.n] = 1; u().kopf[q.n] = Math.min(999, (u().kopf[q.n] || 0) + 1);
  const i = await UI.wahl({ titel: `${q.n} liegt am Boden`, text: `<p><i>„${esc(q.wort)}“</i></p>`, zurueck: '', opt: [{ t: 'Ausliefern', info: `Das Amt zahlt ${m} Totenmarken`, rot: true }, { t: 'Laufen lassen', info: `Gegen alles, was in den Taschen steckt: ${lv * 14} Taler` }] });
  if (i === 1) { s.taler += lv * 14; UI.meld(`Erhalten: ${lv * 14} Taler. Beim nächsten Aushang hängt das Gesicht wieder da.`, 3800); PB.ton.fx('taler'); } else { u().marken += m; UI.meld(`Erhalten: ${m} Totenmarken`, 3600); PB.ton.fx('bund'); }
  if (erst && LISTE.every(k => u().kopf[k.n])) { PB.ton.fx('stern'); await UI.hinweis('Alle fünfzehn gefasst', `<p>Ottilie nimmt den Aushang ab. Dahinter hängt noch ein Steckbrief. Er ist leer bis auf das Bild. Es ist deins.</p><p>„Reine Formsache“, sagt sie.</p><p class="mitte"><b>Erhalten: ${S.lohn({ band: 'henker' })}</b></p>`); } S.ziel(); S.sichere();
}
KG.jetzt = () => D;

/* ---------- Spielstand ---------- */
const alt = PB.unten.sauber, ob = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, zahl = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0;
PB.unten.sauber = q => { const o = alt(q), j = ob(ob(q).jagd); q = ob(q); o.marken = zahl(q.marken, 99999); o.kopf = {}; for (const { n } of LISTE) { const z = zahl(ob(q.kopf)[n], 999); if (z) o.kopf[n] = z; } o.vertrag = {}; for (const k in VERTRAG) { const z = zahl(ob(q.vertrag)[k], 3); if (z) o.vertrag[k] = z; } o.jagd = { f: zahl(j.f, 1e9), L: (Array.isArray(j.L) ? j.L : []).filter(n => Object.hasOwn(VON, n)).slice(0, 3), weg: {} }; for (const n of o.jagd.L) if (ob(j.weg)[n]) o.jagd.weg[n] = 1; return o; };
})();
