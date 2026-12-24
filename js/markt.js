/* Pfotenbund – Legendenkreise, Inselhändler, Findelhof und Waren mit besonderer Wirkung */
(() => {
'use strict';
const T = THREE, PB = window.PB, AB = PB.abenteuer, UI = PB.ui, esc = UI.esc, { ARTEN, DINGE, BAENDER, INSELN } = PB, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), warte = ms => new Promise(r => setTimeout(r, ms));
const MK = PB.markt = {}, SP = () => PB.spiel, st = () => PB.stand, sterne = () => SP().sterne(), zu = (x, z, a, b) => Math.atan2(a - x, b - z), min = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m === 1 ? '1 Minute' : m + ' Minuten'; };

/* ---------- Feste Plätze ---------- */
const ORT = { Ursalind: [49, 0], Brandur: [-45, 13], Skarabor: [42, -6], Nimbaluna: [-13, -8], Kristavon: [-32, -34], Korvanox: [-31, -16.5], Zephyrax: [-31, 33], Astralynx: [-22, -22] };
for (const [id, [x, z]] of Object.entries(ORT)) { const l = PB.LEGENDEN[id]; l.x = x; l.z = z; PB.PLAETZE[l.insel].push(['legende', x, z, 0, 3.4, { id }]); }
const STAND = { wiese: [-1.4, 28.6, 0, '#7cc850', ['#ff6a8a', '#8fdc5c', '#ffd76a']], glut: [-9.5, 14, 0, '#e2703a', ['#ffb03a', '#e2506a', '#8a5a4a']], koralle: [-7.4, 27, 0, '#3aa8c8', ['#ffe4f0', '#5ab4f0', '#ff9ec4']], frost: [-7.4, 29, 0, '#8a5a44', ['#f4f0e8', '#ffb84a', '#9fe4ff']], sterne: [-7.2, 32.6, 0, '#4a3f9c', ['#ffe27a', '#c4a8ff', '#9cf0ff']] };
for (const [i, [x, z, , f, ware]] of Object.entries(STAND)) PB.PLAETZE[i].push(['stand', x, z, zu(x, z, 0, z + 1.5), 2.4, { f, ware }]);
const HOF = [23, 9]; PB.PLAETZE.hafen.push(['gatter', ...HOF, zu(...HOF, 14, 9), 2.9]);

/* ---------- Bauwerke ---------- */
const { stell, stoss } = PB.bh;
PB.BAUTEN.gatter = (W, x, z, ry) => { const b = new PB.Bau(), n = 11; for (let i = 0; i <= n; i++) { const a = .75 + i / n * 4.78, X = Math.sin(a) * 2.7, Z = Math.cos(a) * 2.7; b.stab('#a8744a', [X, -.2, Z], [X, .85, Z], .08); if (i < n) { const c = .75 + (i + 1) / n * 4.78; for (const h of [.35, .68]) b.stab('#c98a50', [X, h, Z], [Math.sin(c) * 2.7, h, Math.cos(c) * 2.7], .05); } } b.box('#e8c86a', 1.5, .22, 1.2, -.9, .1, -1.1, 0, .4).box('#b8743c', 1, .3, .5, 1.2, .16, -1.2, 0, -.5).box('#6ac0e8', .86, .06, .36, 1.2, .3, -1.2, 0, -.5); stell(W, b, x, z, ry); stoss(W, x, z, ry, [[0, -.4, 2.3]]); };
const licht = f => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { f: { value: new T.Color(f) }, a: { value: 0 }, t: PB.uZeit }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 f;uniform float a,t;void main(){float s=.6+.4*sin(v.x*44.+t*1.4)*sin(v.x*19.-t*.9);float h=pow(1.-v.y,1.6)*smoothstep(0.,.04,v.y);gl_FragColor=vec4(f*h*s*a,1.);}' });
PB.BAUTEN.legende = (W, x, z, ry, { id }) => {
  const f = PB.ELEMENTE[ARTEN[id].el].f, b = new PB.Bau(), g = '#5a5470', h = '#77708f'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52, X = Math.sin(a) * 3.2, Z = Math.cos(a) * 3.2, H = 1.7 + (i % 3) * .32; b.box(i % 2 ? g : h, .78, H, .5, X, H / 2 - .12, Z, (i % 3 - 1) * .08, a, (i % 2 - .5) * .12).box(i % 2 ? h : g, .92, .22, .62, X, .06, Z, 0, a); b.box(f, .13, .62, .04, X * .915, H * .52, Z * .915, 0, a, 0, { licht: 1 }).box(f, .36, .1, .04, X * .915, H * .66, Z * .915, 0, a, .6, { licht: 1 }).box(f, .36, .1, .04, X * .915, H * .4, Z * .915, 0, a, -.6, { licht: 1 }); W.kreise.push([x + X, z + Z, .5]); }
  b.zyl(h, 1.9, 2.1, .24, 0, .02, 0, 0, 0, 0, { n: 12 }).zyl(g, 1.45, 1.5, .2, 0, .12, 0, 0, 0, 0, { n: 12 }).ring(f, 1.16, .05, 0, .24, 0, Math.PI / 2, 0, 0, { n: 40, m: 6, licht: 1 }); for (let i = 0; i < 4; i++) b.kug(i ? f : f, i ? .15 : .24, i ? Math.sin((i - 2) * .75) * .52 : 0, .23, i ? -Math.cos((i - 2) * .75) * .5 : .14, { n: 10, m: 6, licht: 1 }); stell(W, b, x, z, ry);
  const s = new T.Mesh(new T.CylinderGeometry(1.5, 1.15, 15, 26, 1, true), licht(f)); s.position.set(x, W.hoehe(x, z) + 7.5, z); s.renderOrder = 3; W.s.add(s); (W.legenden ||= []).push({ id, x, z, saeule: s, an: 0 });
};

/* ---------- Legenden ---------- */
MK.lage = () => { const s = st(), S = SP(); return { stunde: PB.stunde(), sterne: sterne(), beutel: s.beutel, reitet: AB.reitet() >= 0, freunde: Object.keys(PB.LEGENDEN).filter(k => s.gefangen[k]) }; };
MK.da = id => SP().alle().some(m => m.art === id);
MK.fehlt = id => { const f = PB.legendeFehlt(id, MK.lage()); return f === 'gabe' && st().legenden[id] >= 2 ? null : f; };
/* 0 unbekannt · 1 Kreis gefunden · 2 schon einmal gerufen · 3 befreundet */
MK.spur = id => st().gefangen[id] ? 3 : st().legenden[id] || 0;
async function kreis(L) {
  const { id } = L, l = PB.LEGENDEN[id], A = ARTEN[id], s = st(), S = SP(), neu = !s.legenden[id]; s.legenden[id] = Math.max(1, s.legenden[id] || 0); if (neu) { PB.ton.fx('splitter'); s.gesehen[id] = 1; S.sichere(); }
  if (MK.da(id)) return UI.hinweis('Ein stiller Kreis', `<p>Die Zeichen leuchten nur noch schwach. ${id} ist jetzt bei dir und schaut sich um, als wäre es ein altes Zuhause.</p>`); const f = MK.fehlt(id);
  if (f) return UI.hinweis('Ein uralter Steinkreis', `<p class="mitte">${UI.elem(A.el)}</p><p>${esc(l.nah)}</p><p><i>„${esc(l.spur)}“</i></p>${s.legenden[id] >= 2 || s.karten[id] ? `<p><b>${esc(l.wie)}</b></p>` : ''}${f === 'sterne' ? `<p><small>Die Zeichen reagieren erst ab ${l.sterne} Sternen.</small></p>` : ''}`);
  const lv = Math.max(l.lv, Math.min(l.lv + 14, Math.round(s.team.reduce((q, m) => q + m.lv, 0) / s.team.length) + 1)), gabe = l.gabe && s.legenden[id] < 2 ? Object.entries(l.gabe).map(([k, n]) => `${n}× ${DINGE[k].n}`).join(', ') : ''; if (!await UI.ja('Der Kreis erwacht!', `<p class="mitte">${UI.elem(A.el)}</p><p>${esc(l.nah)}</p><p>Etwas sehr Altes ist hier. Etwa Stufe ${lv}. Heile dein Team vorher am Schrein, und nimm Honigkekse mit.</p>${gabe ? `<p>Du legst in die Mitte: <b>${gabe}</b></p>` : ''}`, gabe ? 'Hinlegen und rufen' : 'Rufen', 'Noch nicht')) return;
  if (gabe) for (const [k, n] of Object.entries(l.gabe)) s.beutel[k] -= n; s.legenden[id] = 2; S.sichere(); await auftritt(L, A); const e = await S.kampf({ typ: 'wild', gegner: [PB.legendeGegner(id, lv)], ansage: `${id} prüft dich!` }); if (!e) return;
  if (MK.da(id)) { PB.ton.fx('stern'); UI.meld(`Legende ${MK.lage().freunde.length} von ${PB.LEGENDENZAHL} ist jetzt dein Freund!`, 4600); PB.koop.hallo(); } else await UI.hinweis(id, `<p>${e.gew ? `${id} nickt dir zu und verschwindet im Licht. Besiegen lässt sich eine Legende, aber nur wer <b>Anfreunden</b> wählt, nimmt sie mit.` : `${id} wartet. Komm wieder, wenn du bereit bist.`}</p><p>Der Kreis bleibt offen${l.gabe ? ', und deine Gabe zählt weiter' : ''}.</p>`);
}
async function auftritt(L, A) {
  const S = SP(), W = S.W, f = PB.figurVon({ art: L.id }), y = W.hoehe(L.x, L.z) + .2, q = V(L.x, y, L.z), h = S.held.g.position, r = Math.atan2(h.x - q.x, h.z - q.z), fa = PB.ELEMENTE[A.el].f, art = PB.fx.element(A.el), vor = S.modus, gr = f.R.gr; S.modus = 'schau'; document.body.classList.remove('welt'); const wir = [S.held, ...S.folge]; for (const x of wir) x.g.visible = false; f.g.position.copy(q); f.g.rotation.y = r; f.g.scale.setScalar(.01); W.s.add(f.g); f.tick(.01); PB.ton.fx('wandel'); const cam = S.cam, a0 = r + .55;
  const stell_ = k => { const w = 7.4 - k * 1.3, a = a0 - k * .5; cam.position.set(q.x + Math.sin(a) * w, y + 1.2 + k * 1.1, q.z + Math.cos(a) * w); cam.lookAt(q.x, y + gr * (.45 + k * .3), q.z); }; const t0 = performance.now(), D = 4300; let t1 = t0, n = 0, da = false; const bild = $ => document.querySelector($), tafel = UI.el(`<div class="titelkarte"><small>${esc(A.titel)}</small><b>${esc(A.n)}</b>${UI.elem(A.el)}</div>`);
  while (true) { const t = performance.now(), k = Math.min(1, (t - t0) / D), dt = Math.min(.05, (t - t1) / 1e3); t1 = t; stell_(k); if (k > .3 && !da) { da = true; f.blitz = 1; PB.fx.stoss(W.s, q.clone().add(V(0, 1.2, 0)), fa, 'stern', 34, { kraft: 6.5, schwer: 0, dauer: 1.4, gr: .6 }); PB.fx.welle(W.s, q, '#ffffff', 9); PB.ton.fx('stern'); PB.haptik?.(70); f.setze('sieg'); document.body.append(tafel); } const g = Math.min(1, Math.max(0, (k - .26) / .1)); f.g.scale.setScalar(Math.max(.01, g * (1 + Math.sin(g * Math.PI) * .25))); f.tick(dt); L.saeule.material.uniforms.a.value = k < .3 ? .4 + k * 3 : Math.max(.22, 1.3 - (k - .3) * 5); if (t - t0 > n * 170) { n++; PB.fx.stoss(W.s, q.clone().add(V((Math.random() - .5) * 3, .2, (Math.random() - .5) * 3)), fa, art, 3, { kraft: .7, hoch: 3, schwer: -1, dauer: 1.1, gr: .4 }); } if (k >= 1) break; await warte(12); }
  tafel.remove(); f.weg(); for (const x of wir) x.g.visible = true; S.modus = vor;
}

/* ---------- Händler ---------- */
async function haendler(i) {
  const H = PB.HAENDLER[i], s = st(), waren = H.waren.map(([k, f]) => { const b = k.startsWith('b:') ? k.slice(2) : null, d = b ? BAENDER[b] : DINGE[k]; return { ...(b ? { b } : { k }), preis: Math.max(1, Math.round(d.preis * f)), ab: d.ab || 0 }; }).filter(w => w.ab <= sterne() + 1);
  if (!s.npc[H.n]) { s.npc[H.n] = 1; await UI.rede(H.n, [H.spruch, `Ich bin ${H.n}. Manches bekommst du nur bei mir, und für ${H.kauft.length > 6 ? 'Fische' : H.kauft.slice(0, 2).map(k => DINGE[k].n).join(' und ')} zahle ich mehr als Pip.`]); SP().sichere(); }
  for (;;) { const satt = s.team.every(m => m.kp >= m.max.kp && m.mp >= m.max.mp), O = [{ t: 'Einkaufen', rot: true, info: 'Nur in dieser Gegend' }, { t: 'Verkaufen', info: `Zahlt ${Math.round(H.faktor * 100 - 100)} % mehr als Pip` }, ...(H.suppe ? [{ t: 'Heiße Suppe essen', info: satt ? 'Alle sind satt und munter' : 'Heilt dein Team vollständig, 30 Taler', aus: satt || s.taler < 30 }] : [])], w = await UI.wahl({ titel: H.laden, text: `<p>${esc(H.spruch)}</p><p class="lohn"><b>${s.taler}</b> Taler</p>`, zurueck: 'Weitergehen', opt: O }); if (w < 0) return; if (w === 0) await AB.theke(H.laden, waren); if (w === 1) await AB.verkauf(`An ${H.n} verkaufen`, k => H.kauft.includes(k), H.faktor); if (w === 2) { s.taler -= 30; for (const m of s.team) { m.kp = m.max.kp; m.mp = m.max.mp; } PB.ton.fx('heil'); UI.team(s.team); PB.koop.team?.(); UI.meld('Mmmh! Alle sind wieder bei Kräften.'); SP().sichere(); } }
}

/* ---------- Findelhof: drei Monster suchen ein Zuhause ---------- */
let D = null;
const weg = (z, i) => st().tauschhof['f' + z + '_' + i];
const hofNeu = () => { const S = SP(), W = S.W, z = PB.fach(30); D.hof?.forEach(h => h.f.weg()); D.z = z; D.hof = PB.findlinge(sterne(), z).map((m, i) => { if (weg(z, i)) return null; const f = PB.figurVon(m), a = zu(...HOF, 14, 9) + (i - 1) * 1.1; f.g.position.set(HOF[0] + Math.sin(a) * 1.05, W.boden(...HOF), HOF[1] + Math.cos(a) * 1.05); f.g.scale.setScalar(.82); f.g.rotation.y = a + (i - 1) * .3; W.s.add(f.g); return { f, t: i * 1.3, a: f.g.rotation.y }; }).filter(Boolean); };
async function rosa() {
  const s = st(), S = SP(); if (!s.npc.Rosa) { s.npc.Rosa = 1; await UI.rede('Rosa', ['Ich bin Rosa, und das hier ist der Findelhof. Ihre Leute sind hinuntergegangen. Sie sitzen immer noch am Tor.', 'Mit deiner Spende kaufe ich Futter. Und Schnaps, ich will ehrlich sein. Dafür nimmst du einen von ihnen mit, ja?']); S.sichere(); }
  for (;;) { const z = PB.fach(30); for (const k in s.tauschhof) if (/^f\d/.test(k) && !k.startsWith('f' + z)) delete s.tauschhof[k]; const F = PB.findlinge(sterne(), z), i = await UI.wahl({ titel: 'Rosas Findelhof', text: `<p class="lohn"><b>${s.taler}</b> Taler</p><p>Neue Findlinge in ${min((z + 1) * 18e5 - Date.now())}.</p>`, breit: true, zurueck: 'Weitergehen', opt: F.map((m, i) => ({ t: (m.glanz ? '✨ ' : '') + ARTEN[m.art].n, bild: UI.portraet(m), info: weg(z, i) ? 'Hat ein Zuhause gefunden!' : `Stufe ${m.lv} · ${esc(m.grund)}${s.gefangen[m.art] ? '' : ' · <b>Neu für dich</b>'}`, rechts: `<span class="preis">${m.preis}</span>`, aus: !!weg(z, i) || s.taler < m.preis })) }); if (i < 0) return; const m = F[i]; if (!await UI.ja(`${ARTEN[m.art].n} mitnehmen?`, `<span class="gross"><img src="${UI.portraet(m)}" alt=""></span><p class="mitte">${UI.elem(ARTEN[m.art].el)} Stufe ${m.lv}<br>Deine Spende: <b>${m.preis}</b> Taler</p>`, 'Mitnehmen', 'Noch nicht')) continue; s.taler -= m.preis; s.tauschhof[`f${z}_${i}`] = 1; const n = S.fuege(PB.neu(m.art, m.lv, { bonus: .04, ...(m.glanz ? { glanz: 1 } : {}) })); PB.ton.fx('bund'); S.figurenNeu(); hofNeu(); S.sichere(); await UI.vorstellung(n, `${n.name} ist jetzt dein Freund!`, `<p class="mitte">${s.team.includes(n) ? 'Kämpft ab sofort im Team.' : 'Wartet im Lager.'}<br>${esc(ARTEN[n.art].info)}</p>`); PB.koop.hallo(); }
}

/* ---------- Waren mit besonderer Wirkung ---------- */
AB.nutze = async k => {
  const d = DINGE[k], s = st(), S = SP(), weg = () => { s.beutel[k]--; S.sichere(); };
  if (d.xp) { const Z = S.alle().filter(m => m.lv < 50); if (!Z.length) return UI.meld('Alle sind schon auf der höchsten Stufe.'); const i = await UI.wahl({ titel: `Wer bekommt den ${d.n}?`, raster: true, opt: Z.map(UI.kurz) }); if (i < 0) return; const m = Z[i], a = m.lv, L = PB.gibXp(m, d.xp), n = L.flatMap(l => l.neu || []); weg(); PB.ton.fx(L.length ? 'stufe' : 'heil'); UI.meld(L.length ? `${m.name} ist jetzt Stufe ${m.lv}${m.lv - a > 1 ? ` (+${m.lv - a})` : ''}!${n.length ? ' Neu: ' + n.map(f => PB.FAEH[f].n).join(', ') : ''}` : `${m.name} schmatzt zufrieden.`, 3400); UI.team(s.team); const z = PB.kannEntwickeln(m, 'stufe', PB.tag().nacht > .5); if (z && m.nein !== m.lv && await UI.ja(`${m.name} leuchtet!`, `<p class="mitte">${esc(m.name)} kann sich entwickeln.</p>`, 'Entwickeln', 'Noch nicht')) { await AB.wandel(m, z); return 1; } return; }
  if (d.duft) { s.duft[d.duft] = Math.max(Date.now(), s.duft[d.duft] || 0) + 3e5; weg(); PB.ton.fx('zauber'); UI.meld(d.duft === 'lock' ? 'Es duftet nach Sternenstaub. Fünf Minuten lang schillert es öfter!' : 'Es duftet nach Lavendel. Fünf Minuten lang lassen dich alle in Ruhe.', 3800); if (d.duft === 'lock') S.wild.forEach(w => { if (Math.random() < .12 && w.da && !w.m.glanz) { w.m.glanz = 1; S.artSetzen(w, w.art, true); } }); return; }
  if (d.haken) { s.haken = (s.haken || 0) + d.haken; weg(); PB.ton.fx('truhe'); return UI.meld(`Goldhaken an der Angel! Noch ${s.haken} Würfe.`, 3400); }
  if (d.karte) { const id = Object.keys(PB.LEGENDEN).filter(q => !s.gefangen[q] && !s.karten[q]).sort((a, b) => PB.LEGENDEN[a].lv - PB.LEGENDEN[b].lv)[0]; if (!id) return UI.meld('Die Karte zeigt nichts Neues mehr. Du kennst alle Spuren.'); const l = PB.LEGENDEN[id]; s.karten[id] = 1; s.gesehen[id] = 1; weg(); PB.ton.fx('stern'); await UI.hinweis('Die Sternenkarte leuchtet', `<span class="gross dunkel"><img src="${UI.portraet({ art: id })}" alt=""></span><p class="mitte">${UI.elem(ARTEN[id].el)} <b>${id}</b>, ${esc(ARTEN[id].titel)}</p><p>Ein Steinkreis auf: <b>${INSELN[l.insel].n}</b>. ${esc(l.wie)}</p>`); return; }
};
AB.ruhig = () => (st()?.duft.ruhe || 0) > Date.now();
AB.duftet = () => (st()?.duft.lock || 0) > Date.now();
/* Goldhaken: der erste Wurf des Zufalls entscheidet über die Seltenheit */
AB.hakenGlueck = () => { const s = st(); if (!s.haken) return 1; s.haken--; return .42; };

/* ---------- In den Ablauf der Abenteuer einhängen ---------- */
const nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
nach('neu', () => {}); const neu0 = AB.neu, ganz0 = AB.ganz; AB.neu = () => ({ ...neu0(), legenden: {}, karten: {}, duft: {}, haken: 0 });
AB.ganz = (o, s) => { ganz0(o, s); const ob = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}; o.legenden = {}; o.karten = {}; for (const k in PB.LEGENDEN) { const v = Math.floor(+ob(s.legenden)[k]); if (v >= 1 && v <= 2) o.legenden[k] = v; if (ob(s.karten)[k]) o.karten[k] = 1; } o.duft = {}; for (const k of ['lock', 'ruhe']) { const v = +ob(s.duft)[k]; if (v > Date.now() && v < Date.now() + 36e5) o.duft[k] = v; } o.haken = Math.min(999, Math.max(0, Math.floor(+s.haken || 0))); return o; };
nach('baue', (W, id) => {
  const S = SP(); D = { id, hof: null }; if (id === 'hafen') { const [x, z] = HOF, l = S.mensch('Rosa', x - 3.1, z + 2.5); l.f.g.rotation.y = -1.2; l.t = () => 'Rosas Findelhof'; l.tu = rosa; D.rosa = l; hofNeu(); }
  const H = PB.HAENDLER[id]; if (H) { const [x, z] = STAND[id], a = zu(x, z, 0, z + 1.5), l = S.mensch(H.n, x + Math.sin(a) * 1.35 + Math.cos(a) * 2.2, z + Math.cos(a) * 1.35 - Math.sin(a) * 2.2); l.f.g.rotation.y = a; l.t = () => H.laden; l.tu = () => haendler(id); }
});
nach('raeume', () => { D?.hof?.forEach(h => h.f.weg()); D = null; });
nach('orte', (W, L) => { for (const l of W.legenden || []) L.push({ x: l.x, z: l.z, r: 2.6, t: () => MK.da(l.id) ? 'Stiller Steinkreis' : MK.fehlt(l.id) ? 'Uralter Steinkreis' : 'Der Kreis leuchtet!', tu: () => kreis(l) }); });
let tk = 0;
nach('tick', (dt, p, v, stehen) => {
  const S = SP(), W = S.W, s = st(); if (!W || !s || !D) return; if ((tk -= dt) < 0) { tk = .5; for (const l of W.legenden || []) l.soll = MK.da(l.id) ? .12 : MK.fehlt(l.id) ? 0 : 1; if (D.hof && D.z !== PB.fach(30) && S.modus === 'welt') hofNeu(); }
  for (const l of W.legenden || []) { l.an += ((l.soll || 0) - l.an) * Math.min(1, dt * 1.5); l.saeule.material.uniforms.a.value = l.an * .85; l.saeule.visible = l.an > .02; const d = Math.hypot(p.x - l.x, p.z - l.z); if (l.an > .5 && d < 40 && Math.random() < dt * 5) PB.fx.stoss(W.s, V(l.x + (Math.random() - .5) * 4, W.hoehe(l.x, l.z) + .3, l.z + (Math.random() - .5) * 4), PB.ELEMENTE[ARTEN[l.id].el].f, 'stern', 1, { kraft: .3, hoch: 1.8, schwer: -.6, dauer: 1.8, gr: .26 }); if (!stehen && d < 11 && !l.rief) { l.rief = 1; if (!MK.da(l.id)) { PB.ton.fx('splitter'); UI.meld(l.an > .4 ? 'Der Steinkreis leuchtet. Etwas wartet auf dich!' : 'Hier liegt etwas Uraltes in der Luft …', 3600); } } }
  if (D.hof) for (const h of D.hof) { if (Math.hypot(p.x - HOF[0], p.z - HOF[1]) > 34) { h.f.g.visible = false; continue; } h.f.g.visible = true; if ((h.t -= dt) < 0) { h.t = 2.5 + Math.random() * 4; h.f.setze(['ruhe', 'ruhe', 'friss', 'sieg', 'schlaf'][Math.floor(Math.random() * 5)]); } h.f.tick(dt); }
});
})();
