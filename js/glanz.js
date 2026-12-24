/* Pawbound – Glanz: bewegtes Licht mit Schatten, echte Spiegelung auf Wasser, Eis, Öl und nassem Boden, Gewitter.
   Die Schattierer stehen in form.js (Boden, Figuren, Bauten) und natur.js (Wasser). Hier entstehen ihre Werte. */
(() => {
'use strict';
const T = THREE, PB = window.PB, U = PB.U, FX = PB.fx, O = PB.optik, V = (x, y, z) => new T.Vector3(x, y, z), C = f => new T.Color(f), warm = C('#ffb060');

/* ---------- Bewegtes Licht ---------- */
/* Wer von selbst leuchtet: [Farbe, Reichweite, Stärke, Höhe]. Feuermonster ohne Eintrag glimmen */
const LEUCHTET = {
  Irrlicht: ['#ffb84a', 5.6, 1, .8], Grabfuchs: ['#8affb8', 4.6, .75, .6], Glutfuchs: ['#ff7a2a', 4.6, .8, .7], Lohenfuchs: ['#ff6a1a', 6, 1, 1], Vulkanschneck: ['#ff5a18', 5.6, .95, 1.1], Phoenixkueken: ['#ffae3a', 4.8, .85, .7], Kesselwanst: ['#ff6a22', 4.8, .85, .6], Heizerling: ['#ff7a2a', 4.8, .85, .7], Brandur: ['#ff5a18', 7, 1.1, 1.3], Glutpanzer: ['#ff4a14', 8, 1.1, 1.4], Direktor: ['#ff4a22', 7, 1, 1.5],
  Sternling: ['#ffe48a', 3.8, .55, .7], Novastern: ['#ffe48a', 5.4, .8, 1.1], Astralynx: ['#cfa8ff', 6, .7, 1], Mondqualle: ['#8ab4ff', 4.6, .65, 1], Mondkaiserin: ['#a8a0ff', 4.6, .55, 1.2], Umbraxis: ['#9a4aff', 8, .9, 1.6], Kristallhirsch: ['#9ae8ff', 4.6, .5, 1.2], Kristallkitz: ['#9ae8ff', 3.4, .4, .8], Frostmaehne: ['#8ad4ff', 7, .7, 1.4], MutterWinter: ['#ffb45a', 6.5, .9, 1.2], Uhrwerkspinne: ['#ffb040', 3.4, .5, .5], Eisengel: ['#ffd890', 4.6, .6, 1.4], Daemmerhirsch: ['#c08aff', 7, .7, 1.6], Nimbaluna: ['#8ac8ff', 5.6, .6, 1.2]
};
const schein = art => LEUCHTET[art] || (PB.ARTEN[art]?.el === 'Feuer' ? ['#ff7a2a', 3.8, .6, .6] : null);
const LI = PB.strahler = { an: 1, max: 5, warf: 1, blitze: [], blitz: 0 }, pool = new Map(); let nr = 0, mitte = V(0, 0, 0);
const dazu = (id, x, y, z, r, f, k, sofort) => { if (k < .02) return; let q = pool.get(id); if (!q) pool.set(id, q = { id, a: sofort ? 1 : 0, f: C('#ffffff') }); q.x = x; q.y = y; q.z = z; q.r = r; q.f.copy(f); q.k = k; q.nr = nr; q.sofort = sofort; const d = Math.hypot(x - mitte.x, z - mitte.z); q.w = d > r + 26 ? 0 : k * r / (1 + Math.max(0, d - r * .4) * .3) + (q.a > .5 ? .25 : 0) + (sofort ? 3 : 0); };
/* Ein Effekt leuchtet kurz auf */
LI.kurz = (s, p, farbe, r = 5, k = 1, d = .5, spaet = 0) => { if (!LI.an) return; if (LI.blitze.length > 10) LI.blitze.shift(); LI.blitze.push({ s, x: p.x, y: p.y, z: p.z, f: C(farbe), r, k, d, t: -spaet, id: 'b' + ++LI.zahl }); }; LI.zahl = 0;
const farben = new Map(), F = f => { let c = farben.get(f); if (!c) farben.set(f, c = C(f)); return c; };
const LATERNE = new T.Color(1.75, 1.06, .5), ROT = F('#ff2a18'), GOLD = F('#ffc24a'), FEIND = F('#ff7a3a');
const figurLicht = (id, f, art, k) => { const L = schein(art); if (!L || !f?.g.visible) return; const p = f.g.position, t = U.uZeit.value, gr = Math.min(1.6, f.R?.gr || 1); dazu(id, p.x, p.y + L[3] * gr, p.z, L[1], F(L[0]), L[2] * k * (.9 + .07 * Math.sin(t * 9 + p.x) + .05 * Math.sin(t * 21 + p.z))); };
/* Figuren, die Schatten werfen: nächste zuerst */
const werfer = L => { const A = U.uFi.value, m = LI.warf ? Math.min(6, L.length) : 0; if (L.length > 6) L.sort((a, b) => a[0].g.position.distanceToSquared(mitte) - b[0].g.position.distanceToSquared(mitte)); for (let i = 0; i < m; i++) { const [f, mensch] = L[i], p = f.g.position, g = f.R?.gr || 1; A[i].set(p.x, p.z, mensch ? .27 : .4 * g, p.y + (mensch ? 1.62 : 1.05 * g)); } U.uFn.value = m; };
LI.tick = (s, dt, o = {}) => {
  nr++; const n = Math.max(U.uNacht.value, s.userData.dauer || 0), t = U.uZeit.value, tief = .3 + .7 * n;
  if (!LI.an) { U.uDn.value = U.uFn.value = 0; pool.clear(); LI.blitze.length = 0; return; }
  if (o.mitte) mitte.copy(o.mitte);
  for (const b of LI.blitze) { b.t += dt; if (b.s === s && b.t >= 0 && b.t < b.d) { const q = b.t / b.d; dazu(b.id, b.x, b.y, b.z, b.r, b.f, b.k * Math.min(1, q * 9) * (1 - q) ** 1.3 * (1 + .18 * Math.sin(t * 47 + b.x)), 1); } } LI.blitze = LI.blitze.filter(b => b.t < b.d);
  const L = s.userData.lampen; if (L && n > .08) for (let i = 0; i < L.length; i++) { const [x, z, r, f, k] = L[i]; if (Math.abs(x - mitte.x) < 24 && Math.abs(z - mitte.z) < 24) dazu('l' + i, x, (o.H ? o.H(x, z) : 0) + 1.9, z, r * 1.05, F(f), k * n * .62 * (.9 + .08 * Math.sin(t * 8.3 + i * 2.1) + .06 * Math.sin(t * 19.7 + i))); }
  o.quellen?.(dazu, tief, n, t); werfer(o.figuren || []);
  /* Die wichtigsten bekommen einen Platz; Wechsel blenden weich */
  const A = []; for (const [id, q] of pool) { if (q.nr !== nr) { q.w = 0; if (q.sofort || (q.a -= dt * 5) <= 0) { pool.delete(id); continue; } } A.push(q); } A.sort((a, b) => b.w - a.w);
  let z = 0; for (let i = 0; i < A.length; i++) { const q = A[i], soll = i < LI.max && q.w > .12 ? 1 : 0; if (q.nr === nr) q.a = q.sofort ? soll : Math.max(0, Math.min(1, q.a + (soll ? 1 : -1) * dt * 4)); if (q.a > .01 && z < 6) { U.uDP.value[z].set(q.x, q.y, q.z, q.r); U.uDF.value[z].set(q.f.r, q.f.g, q.f.b).multiplyScalar(q.k * q.a); z++; } } U.uDn.value = z;
};
/* Angriffe und Zauber werfen Licht auf Boden und Figuren */
{ const stoss = FX.stoss, regen = FX.regen, HELL = { flamme: 1.25, stern: .7, ring: .65, flocke: .6, bogen: .4, kristall: .6 };
  FX.stoss = (s, p, farbe, art = 'stern', n = 16, o = {}) => { const h = HELL[art]; if (h && n >= 8) LI.kurz(s, p, farbe, 3.2 + Math.min(3.4, n * .11), h * Math.min(1.5, .45 + n * .045), (o.dauer || .7) * .8); return stoss(s, p, farbe, art, n, o); };
  FX.regen = (s, p, el) => { const f = PB.ELEMENTE[el]?.f || '#ffffff'; LI.kurz(s, { x: p.x - 1, y: 3.2, z: p.z }, f, 9, el === 'Feuer' ? 1.9 : 1.25, .75); LI.kurz(s, { x: p.x + .2, y: .9, z: p.z }, f, 6.5, el === 'Feuer' ? 1.7 : 1.1, .5, .38); return regen(s, p, el); }; }

/* ---------- Laterne am Gürtel: leuchtet, sobald es dämmert ---------- */
const laterne = f => { if (f.lat) return f.lat; const G = new T.Group(), g = new T.Group(), h = PB.teil(new T.CylinderGeometry(.052, .06, .03, 8), '#3a322e', .008), d = PB.teil(new T.ConeGeometry(.07, .06, 8), '#3a322e', .008), k = new T.Mesh(new T.CylinderGeometry(.042, .046, .1, 8), new T.MeshBasicMaterial({ color: C('#ffb24a').multiplyScalar(2.4) })), b = PB.teil(new T.TorusGeometry(.036, .007, 5, 12), '#4a423c', 0); h.position.y = -.17; k.position.y = -.105; d.position.y = -.03; b.position.y = .015; g.add(h, k, d, b); G.add(g); G.position.set(.27, .74, .06); f.g.add(G); return f.lat = { G, g, k }; };
const traegt = (f, n, dt, id) => { const L = laterne(f), an = n > .25; L.G.visible = an; if (!an) return; /* hängt am Becken: geht mit, wenn die Figur sich duckt, neigt oder reitet */ const B = f.bones[0], bk = f.innen.scale.y, bc = Math.cos(B.rotation.x), bs = Math.sin(B.rotation.x), ly = (B.position.y + .74 * bc - .06 * bs) * bk, lz = (B.position.z + .74 * bs + .06 * bc) * bk; L.G.position.set(.27 * bk, ly, lz); const t = U.uZeit.value, w = f.tempo || 0; /* pendelt im Schritttakt */ L.g.rotation.x = Math.sin((f.gg?.p || 0) * 6.2832 * 2 + .6) * Math.min(.5, w * .07) + (f.duck || 0) * .1; L.g.rotation.z = Math.sin(t * 3.1) * .06; const y = f.g.rotation.y, p = f.g.position; dazu(id, p.x + Math.cos(y) * .34 + Math.sin(y) * (lz + .06), p.y + ly + .04, p.z - Math.sin(y) * .34 + Math.cos(y) * (lz + .06), 8.2, LATERNE, n * (.92 + .05 * Math.sin(t * 9.1) + .04 * Math.sin(t * 23.7))); };

/* Die Welt meldet ihre Lichter; danach entfällt das alte, flache Laternenlicht */
LI.welt = (dt, SP) => {
  const W = SP.W, held = SP.held; if (!W) return; if (!held || SP.modus === 'titel') { LI.tick(W.s, dt, { mitte: held?.g.position || mitte.set(0, 0, W.c.start?.[1] || 0), H: W.hoehe }); return; }
  const n0 = Math.max(U.uNacht.value, W.c.nacht ? .4 : 0), P = PB.koop?.P?.fig, FL = [[held, 1]], p = held.g.position, nah = f => f.g.visible && Math.abs(f.g.position.x - p.x) < 15 && Math.abs(f.g.position.z - p.z) < 15; if (P && nah(P)) FL.push([P, 1]); for (const f of SP.folge) if (f && nah(f)) FL.push([f, 0]);
  for (const w of SP.wild) if (w.da && nah(w.f)) FL.push([w.f, 0]); for (const l of SP.leute) if (nah(l.f)) FL.push([l.f, 1]); for (const q of !W.innen && PB.feinde?.L || []) if (q.da && nah(q.f)) FL.push([q.f, 1]); for (const q of W.bewohner || []) if (q.f && !q.drin && nah(q.f)) FL.push([q.f, 1]);
  LI.tick(W.s, dt, { mitte: p, H: W.hoehe, figuren: FL, quellen: (da, tief, n, t) => {
    traegt(held, n0, dt, 'h'); if (P?.g.visible) traegt(P, n0, dt, 'p');
    SP.st?.team.forEach((m, i) => SP.folge[i] && figurLicht('t' + i, SP.folge[i], m.art, tief)); for (const w of SP.wild) if (w.da) figurLicht('w' + w.i, w.f, w.art, tief);
    for (const q of W.splitter) if (q.da) da('s' + q.i, q.x, q.G.position.y + 1.3, q.z, 5.5, GOLD, tief * (.75 + .15 * Math.sin(t * 2.2 + q.i)));
    if (W.siegel?.visible && W.siegelZu) da('si', W.siegelK[0], 1.4, W.siegelK[1], 11, ROT, tief * (.8 + .2 * Math.sin(t * 2.3)));
    (!W.innen && PB.feinde?.L || []).forEach((q, i) => { if (q.da && q.f.g.visible) da('f' + i, q.f.g.position.x, q.f.g.position.y + 1, q.f.g.position.z, 5.2, FEIND, n * .7); });
  } }); if (LI.an) U.uLampe.value.w = 0; else { traegt(held, n0, dt, 'h'); if (P?.g.visible) traegt(P, n0, dt, 'p'); pool.clear(); }
};
LI.kampf = dt => { const K = PB.kampf, f = K.figuren; mitte.set(0, 0, 0); LI.tick(K.szene, dt * K.tempo, { figuren: f.map(q => [q, 0]), quellen: (da, tief) => f.forEach((q, i) => figurLicht('k' + i, q, q.art, Math.max(.6, tief))) }); };

/* ---------- Nässe: Regen macht nass, danach trocknet es langsam. Manche Gegenden bleiben feucht, vereist oder ölig ---------- */
const GLATT = { hafen: [.2, 0], kielholm: [.5, 0], rost: [.62, 1], ofen: [.6, 2], frost: [.5, 2], schlacke: [.34, 1], unterlinden: [.35, 0], koralle: [.12, 0] }; let ort = null;
const naesse = (id, dt, kampf) => { const [g, art] = GLATT[id] || [0, 0], re = PB.regen?.(id)?.[0] || 0, soll = Math.max(g, re > .05 ? Math.min(1, .35 + re * .8) : 0); if (ort !== id) { ort = id; U.uNass.value = soll; } else U.uNass.value += (soll - U.uNass.value) * Math.min(1, dt * (soll > U.uNass.value ? .25 : .035)); const hier = kampf ? 0 : re; U.uSpY.value.z = hier; U.uSpY.value.w = art; return hier; };

/* ---------- Spiegel: dieselbe Szene, von unter der Wasserfläche gesehen ---------- */
const SPI = PB.spiegel = { an: 2, k: 0, y: 0, info: {} }, cam2 = new T.PerspectiveCamera(), eb = new T.Plane(), q4 = new T.Vector4(), kl = new T.Vector4(), a = V(0, 0, 0), b = V(0, 0, 0), rot = new T.Matrix4(), sicht = new T.Frustum(), ku = new T.Sphere(), gr = new T.Vector2(); let ziel = null, szene = null, seit = 9, fluten = [], halb = false; cam2.layers.set(1);
/* Was ins Spiegelbild gehört: Himmel, Boden, Bauten, Bäume, Figuren, Flammen. Nicht: Gras, Regen, Konturen, Schriften, Wasser selbst */
const merke = s => { fluten = []; s.traverse(o => {
  if (o.isLight) { o.layers.enable(1); return; } if (o.userData.flut) { fluten.push(o); return; } if (!o.isMesh && !o.isSprite && !o.isPoints && !o.isLine || o.userData.sp !== undefined) return; const m = o.material, g = o.geometry; let ja = 1;
  if (o.isSprite) ja = m.blending === T.AdditiveBlending || o.userData.fx; else if (o.userData.teppich || g?.isInstancedBufferGeometry || o.renderOrder === -2 && m.isShaderMaterial || m.userData?.kontur) ja = 0;
  o.userData.sp = ja; if (ja) o.layers.enable(1); }); };
/* Höhe der Spiegelfläche: das nächste Wasser im Bild, sonst der nasse Boden vor den Füßen */
const suche = (cam, m) => { let best = null, bd = 1e9; for (const f of fluten) { if (f.userData.flut === 'lava' || !f.visible) continue; f.getWorldPosition(a); const r = f.userData.r; ku.set(a, r); if (!sicht.intersectsSphere(ku)) continue; const d = r > 1e3 ? Math.max(0, f.userData.innen - Math.hypot(m.x - a.x, m.z - a.z)) : Math.max(0, Math.hypot(m.x - a.x, m.z - a.z) - r); if (d < bd) { bd = d; best = a.y; } } return best !== null && bd < 46 ? [best, bd] : null; };
SPI.aus = () => { U.uSpY.value.y = 0; U.uSp.value = PB.SCHWARZ; SPI.k = 0; };
SPI.vor = (R, s, cam, m, boden, dt) => {
  if (!SPI.an) { if (SPI.k) SPI.aus(); return; } if (s !== szene) { szene = s; seit = 9; SPI.k = 0; } if ((seit += dt) > .7) { seit = 0; merke(s); }
  if (SPI.an === 1 && SPI.k > 0 && (halb = !halb)) return; /* Handy: Spiegelbild nur in jedem zweiten Bild, die gemerkte Sicht bleibt gültig */
  cam.updateMatrixWorld(); sicht.setFromProjectionMatrix(rot.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const w = suche(cam, m), nass = U.uNass.value > .03 || s.userData.blank; if (!w && !nass) { SPI.aus(); return; }
  const soll = w && (w[1] < 5 || !nass) ? w[0] : boden; SPI.y = SPI.k ? SPI.y + (soll - SPI.y) * Math.min(1, dt * 5) : soll; const y = SPI.y, p = cam.getWorldPosition(a); if (p.y < y + .05) { SPI.aus(); return; }
  /* Kamera an der Fläche spiegeln (wie der Reflector von three.js), Nahebene schräg auf die Fläche legen */
  cam2.position.set(p.x, 2 * y - p.y, p.z); cam.getWorldDirection(b); b.y *= -1; rot.extractRotation(cam.matrixWorld); cam2.up.set(0, 1, 0).applyMatrix4(rot); cam2.up.y *= -1; cam2.up.negate(); b.add(cam2.position); cam2.lookAt(b); cam2.near = cam.near; cam2.far = cam.far; cam2.updateMatrixWorld(); cam2.projectionMatrix.copy(cam.projectionMatrix);
  U.uSpM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam2.projectionMatrix).multiply(cam2.matrixWorldInverse);
  eb.normal.set(0, 1, 0); eb.constant = -(y - .06); eb.applyMatrix4(cam2.matrixWorldInverse); kl.set(eb.normal.x, eb.normal.y, eb.normal.z, eb.constant); const e = cam2.projectionMatrix.elements; q4.set((Math.sign(kl.x) + e[8]) / e[0], (Math.sign(kl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); kl.multiplyScalar(2 / kl.dot(q4)); e[2] = kl.x; e[6] = kl.y; e[10] = kl.z + 1; e[14] = kl.w; cam2.projectionMatrixInverse.copy(cam2.projectionMatrix).invert();
  R.getDrawingBufferSize(gr); const f = SPI.an > 1 ? Math.min(.5, 860 / gr.x) : Math.min(.36, 460 / gr.x), B = Math.max(64, gr.x * f | 0), Ho = Math.max(64, gr.y * f | 0); if (!ziel || ziel.width !== B || ziel.height !== Ho) { ziel?.dispose(); ziel = new T.WebGLRenderTarget(B, Ho, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); }
  const alt = R.shadowMap.autoUpdate, du = U.uDurch.value, na = U.uNass.value, rt = R.getRenderTarget(); R.shadowMap.autoUpdate = false; U.uSp.value = PB.SCHWARZ; U.uSpY.value.y = 0; U.uDurch.value = 0; U.uNass.value = 0; R.setRenderTarget(ziel); R.render(s, cam2); SPI.info = { calls: R.info.render.calls, tris: R.info.render.triangles, B, H: Ho }; R.setRenderTarget(rt); R.shadowMap.autoUpdate = alt; U.uDurch.value = du; U.uNass.value = na;
  U.uSp.value = ziel.texture; SPI.k = Math.min(1, SPI.k + dt * 3 + .02); U.uSpY.value.x = y; U.uSpY.value.y = SPI.k;
};

/* ---------- Gewitter: bei starkem Regen ab und zu ein Blitz, der Donner folgt nach der Entfernung ---------- */
let naechster = 14, bolz = null; const zacke = (x, z, h) => { const P = [], ix = []; let px = 0, pz = 0; const N = 11; for (let i = 0; i <= N; i++) { const k = 1 - i / N, b = .16 + .5 * k; P.push(px - b, h * k, pz, px + b, h * k, pz); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); px += (Math.random() - .5) * 6; pz += (Math.random() - .5) * 2; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: C('#c4d4ff').multiplyScalar(3.2), side: T.DoubleSide, fog: false, transparent: true })); m.position.set(x, 0, z); m.frustumCulled = false; return m; };
PB.gewitter = (s, cam) => { const w = Math.atan2(cam.getWorldDirection(a).x, a.z) + (Math.random() - .5) * 1.1, d = 62 + Math.random() * 26; bolz?.m.removeFromParent(); const m = zacke(cam.position.x + Math.sin(w) * d, cam.position.z + Math.cos(w) * d, 44); m.lookAt(cam.position.x, 0, cam.position.z); m.layers.enable(1); m.userData.sp = 1; s.add(m); bolz = { m, t: 0 }; setTimeout(() => PB.ton.fx('donner'), 500 + d * 14); };
const wettern = (s, cam, dt, re) => { if (re > .55 && (naechster -= dt) < 0) { naechster = 16 + Math.random() * 26; PB.gewitter(s, cam); } if (bolz) { bolz.t += dt; const t = bolz.t, k = t < .07 ? 1 : t < .14 ? .25 : t < .2 ? .8 : Math.max(0, .8 - (t - .2) * 2.4); bolz.m.material.opacity = Math.min(1, k * 1.4); O.blitz = k; if (t > .6) { bolz.m.removeFromParent(); bolz.m.geometry.dispose(); bolz.m.material.dispose(); bolz = null; O.blitz = 0; } } };

/* ---------- vor jedem Bild ---------- */
PB.glanz = (R, SP, cam, dt, modus) => {
  const kampf = modus === 'kampf', s = kampf ? PB.kampf.szene : SP.W?.s; if (!s) return; const id = kampf ? PB.kampf.ort || SP.st?.insel : SP.W.id, re = naesse(id, dt, kampf); if (kampf) LI.kampf(dt); else LI.welt(dt, SP);
  const so = s.userData.sonne ||= s.children.find(o => o.isDirectionalLight); if (O.richtung) { U.uSoR.value.copy(O.richtung); const l = so; if (l) U.uSoF.value.set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * .55 * (1 - re * .85)); }
  wettern(s, cam, dt, re); if (!O.an || !O.kann(R) || so?.castShadow && !so.shadow.map) { SPI.aus(); return; } /* ohne fertigen Sonnenschatten lehnt WebGL die Spiegelung ab: ein Bild warten */ const m = kampf ? mitte : SP.held?.g.position || mitte, sch = !kampf && SP.W.c.schrein; s.userData.blank = SPI.an > 1 && sch && Math.hypot(m.x - sch[0], m.z - sch[1]) < 15; const h = kampf ? 0 : SP.W.hoehe ? SP.W.hoehe(m.x, m.z) : 0; SPI.vor(R, s, cam, m, h, dt);
};
})();
