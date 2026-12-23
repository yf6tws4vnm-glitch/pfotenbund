/* Pfotenbund – Himmel, Wiese, Bäume, Orte, Effekte */
(() => {
'use strict';
const T = THREE, PB = window.PB, { sstep, lerp, F } = PB;
const mischF = (a, b, t) => '#' + F(a).lerp(F(b), t).getHexString();
let saat = 7; const rnd = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };

PB.licht = (s, schatten, c = ['#dfeaff', '#b9a4c8', 1.75, '#fff1d8', 2.3], karte = 2048) => {
  const h = new T.HemisphereLight(c[0], c[1], c[2]), d = new T.DirectionalLight(c[3], c[4]);
  d.position.set(14, 26, 18); s.add(h, d, d.target);
  if (schatten) { d.castShadow = true; d.shadow.mapSize.set(karte, karte); const k = d.shadow.camera; k.left = k.bottom = -schatten; k.right = k.top = schatten; k.near = 1; k.far = 90; d.shadow.normalBias = .06; d.shadow.bias = -.0004; }
  return d;
};
/* Speicher der Grafikkarte freigeben, wenn eine Insel verlassen wird */
PB.entsorge = s => s.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { if (m.map?.userData.eigen) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight) o.shadow?.map?.dispose(); });

/* ---------- Himmel wie gemalt ---------- */
function wolke(i) {
  return PB.bild('wolke' + i, 512, 256, g => {
    const B = []; for (let k = 0; k < 26; k++) { const u = rnd(), r = 26 + 46 * Math.sin(u * Math.PI) * (.5 + rnd() * .6); B.push([60 + u * 392, 190 - r * .7 - rnd() * 60 * Math.sin(u * Math.PI), r]); }
    const lage = (dx, dy, f, s) => { g.fillStyle = f; for (const [x, y, r] of B) { g.beginPath(); g.arc(x + dx, y + dy, r * s, 0, 7); g.fill(); } };
    lage(0, 10, '#a9c4ee', 1); lage(-3, 2, '#d3e4fb', .96); lage(-8, -7, '#ffffff', .86);
    g.globalCompositeOperation = 'destination-out'; const v = g.createLinearGradient(0, 180, 0, 232); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, '#000'); g.fillStyle = v; g.fillRect(0, 170, 512, 90);
  });
}
PB.himmel = (s, c, boss) => {
  const [oben, mitte, unten] = boss ? c.bossH : c.himmel, dunkel = c.nacht || boss, nf = boss ? mischF(mitte, unten, .3) : c.nebel[0];
  s.fog = new T.Fog(nf, c.nebel[1], c.nebel[2]);
  const dom = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: F(oben) }, b: { value: F(mitte) }, c: { value: F(unten) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.02,.16,h));k=mix(k,a,smoothstep(.12,.62,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }));
  dom.renderOrder = -10; const G = new T.Group(); G.add(dom);
  if (dunkel) { const P = [], n = c.nacht ? 900 : 260; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, h = Math.asin(.12 + rnd() * .86); P.push(Math.cos(a) * Math.cos(h) * 380, Math.sin(h) * 380, Math.sin(a) * Math.cos(h) * 380); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: '#fff6e0', size: 2.2, sizeAttenuation: false, transparent: true, opacity: .9, fog: false, depthWrite: false })); p.renderOrder = -9.5; G.add(p); }
  if (c.nacht && !boss) { const m = new T.Mesh(new T.CircleGeometry(34, 48), new T.MeshBasicMaterial({ color: '#fff0d0', fog: false, depthWrite: false })); m.position.set(-150, 190, -280); m.lookAt(0, 0, 0); m.renderOrder = -9; G.add(m); const n = new T.Mesh(new T.CircleGeometry(46, 48), new T.MeshBasicMaterial({ color: '#ffe0f4', transparent: true, opacity: .22, fog: false, depthWrite: false })); n.position.copy(m.position).multiplyScalar(1.01); n.lookAt(0, 0, 0); n.renderOrder = -9.2; G.add(n); }
  const wk = [], wf = boss ? mischF(c.wolken, unten, .45) : c.wolken; for (let i = 0; i < 17; i++) {
    const a = i / 17 * 6.283 + rnd() * .3, h = 40 + rnd() * 95, r = 330, gr = 90 + rnd() * 90;
    const m = new T.Mesh(new T.PlaneGeometry(gr, gr * .5), new T.MeshBasicMaterial({ map: wolke(i % 5), transparent: true, depthWrite: false, fog: false, color: wf, opacity: c.nacht ? .6 : 1 }));
    m.position.set(Math.sin(a) * r, h, Math.cos(a) * r); m.lookAt(0, h * .6, 0); m.renderOrder = -8; wk.push(m); G.add(m);
  }
  if (c.berge) { const bf = boss ? c.berge.map((b, i) => mischF(b, oben, .45 + i * .08)) : c.berge, berg = PB.bild('berge' + bf.join(), 2048, 256, g => {
    for (const [i, y, a, k] of [[0, 120, 62, 3], [1, 160, 46, 5], [2, 200, 24, 9]]) { g.fillStyle = bf[i]; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 2048; x += 6) { const t = x / 2048 * 6.2832; g.lineTo(x, y - a * (.5 * Math.sin(t * k) + .34 * Math.sin(t * k * 2 + 1) + .16 * Math.abs(Math.sin(t * k * 5 + 2)))); } g.lineTo(2048, 256); g.fill(); } });
    const b = new T.Mesh(new T.CylinderGeometry(300, 300, 74, 64, 1, true), new T.MeshBasicMaterial({ map: berg, transparent: true, side: T.BackSide, fog: false, depthWrite: false })); b.position.y = 24; b.renderOrder = -9; G.add(b); }
  if (c.rand === 'leere' && !boss) for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + rnd(), r = 62 + rnd() * 110, gr = 60 + rnd() * 60, m = new T.Mesh(new T.PlaneGeometry(gr, gr * .5), new T.MeshBasicMaterial({ map: wolke(i % 5), transparent: true, depthWrite: false, fog: false, color: c.wolken, opacity: .85 })); m.position.set(Math.sin(a) * r, -16 - rnd() * 14, Math.cos(a) * r); m.lookAt(0, 6, 0); m.renderOrder = -7; G.add(m); }
  G.userData.tick = dt => { for (const m of wk) { const p = m.position, w = dt * .0025, x = p.x; p.x = x * Math.cos(w) - p.z * Math.sin(w); p.z = x * Math.sin(w) + p.z * Math.cos(w); m.lookAt(0, p.y * .6, 0); } };
  s.add(G); return G;
};

/* ---------- Pflanzen ---------- */
const prim = (x, y, z, sx, sy, sz, c, k = .3) => ({ t: 0, x, y, z, sx, sy, sz, c: F(c), k, b: 0 });
const keg = (x, y, z, r, x2, y2, z2, r2, c, k = .2) => ({ t: 1, x, y, z, r, x2, y2, z2, r2, c: F(c), k, f: 1, b: 0 });
const formen = {}, voll = (f, x, y, z, d, ny) => { const v = .74 + .3 * sstep(-.4, .8, ny); f[0] *= v * .98; f[1] *= v; f[2] *= v; };
const krone = (bl, h) => PB.netz(bl.map(b => prim(...b, '#ffffff', .22)), h, (f, x, y, z, d, ny) => { const q = Math.sin(x * 7 + z * 3) * Math.sin(y * 8 + x * 2) * Math.sin(z * 7 - y * 3), v = .72 + .3 * sstep(-.5, .9, ny) + .13 * sstep(.1, .3, q); f[0] = v * .98; f[1] = v; f[2] = v * .92; });
const ku = (n, R, H, o) => { const a = [[0, H, 0, R, R * .8, R]]; for (let i = 0; i < n; i++) { const w = i / n * 6.283 + o, e = i % 2 ? .28 : -.3; a.push([Math.sin(w) * R * .72, H + e * R, Math.cos(w) * R * .72, R * .56, R * .48, R * .56]); } a.push([.1, H + R * .72, 0, R * .55, R * .46, R * .55]); return a; };
const W_ = '#ffffff', BAU = {
  stamm: () => PB.netz([keg(0, 0, 0, .34, .06, 1.6, 0, .2, '#8a6248'), keg(.06, 1.6, 0, .2, 0, 2.8, 0, .14, '#8a6248'), keg(0, .1, 0, .2, .55, -.1, .1, .08, '#75523d'), keg(0, .1, 0, .2, -.45, -.1, .3, .08, '#75523d'), keg(0, .1, 0, .2, -.1, -.1, -.5, .08, '#75523d'), keg(.03, 1.5, 0, .13, .7, 2.3, .2, .08, '#8a6248')], .15),
  rund: () => krone(ku(7, 1.35, 3.3, .3), .19), breit: () => krone([...ku(6, 1.15, 3.0, 0), ...ku(5, .8, 3.9, .7)], .18), fern: () => krone([...ku(6, 1.15, 3.0, 0), ...ku(5, .8, 3.9, .7)], .3), busch: () => krone(ku(5, .55, .35, .4), .12),
  zapfen: () => PB.netz([keg(0, 1.2, 0, 1.25, 0, 2.5, 0, .3, W_, .05), keg(0, 2.2, 0, 1.0, 0, 3.5, 0, .22, W_, .05), keg(0, 3.2, 0, .74, 0, 4.7, 0, .05, W_, .05)], .2, (f, x, y, z, d, ny) => { const v = .7 + .32 * sstep(-.4, .7, ny); f[0] = v * .92; f[1] = v; f[2] = v; }),
  schneetanne: () => PB.netz([keg(0, 1.2, 0, 1.25, 0, 2.5, 0, .3, W_, .05), keg(0, 2.2, 0, 1.0, 0, 3.5, 0, .22, W_, .05), keg(0, 3.2, 0, .74, 0, 4.7, 0, .05, W_, .05)], .2, (f, x, y, z, d, ny) => { const v = .75 + .25 * sstep(-.4, .7, ny), m = sstep(.18, .4, ny + Math.sin(x * 5 + z * 4) * .12); f[0] = lerp(v, 2.6, m); f[1] = lerp(v, 1.75, m); f[2] = lerp(v, 1.8, m); }),
  kaktus: () => PB.netz([keg(0, 0, 0, .42, 0, 2.6, 0, .36, W_, .1), keg(.3, 1.1, 0, .22, 1.0, 1.25, 0, .24, W_, .12), keg(1.0, 1.25, 0, .24, 1.05, 2.1, 0, .2, W_, .1), keg(-.3, 1.5, 0, .2, -.85, 1.6, .1, .2, W_, .12), keg(-.85, 1.6, .1, .2, -.9, 2.3, .1, .17, W_, .1)], .13, (f, x, y, z, d, ny) => { const v = (.78 + .24 * sstep(-.4, .7, ny)) * (.86 + .14 * Math.cos(Math.atan2(x, z) * 9)); f[0] = f[1] = f[2] = v; }),
  turm: () => PB.netz([prim(0, .8, 0, 1.3, 1.2, 1.2, W_, .3), prim(.15, 2.2, .1, 1.05, 1.1, 1.0, W_, .3), prim(-.1, 3.5, 0, 1.15, .8, 1.1, W_, .25), prim(.1, 4.3, 0, .85, .5, .8, W_, .2)], .24, (f, x, y, z, d, ny) => { const s = .82 + .16 * sstep(-.2, .2, Math.sin(y * 5.5 + Math.sin(x * 2) * .5)), v = s * (.8 + .26 * sstep(-.3, .7, ny)); f[0] = v; f[1] = v * .98; f[2] = v * .94; }),
  palmstamm: () => PB.netz([keg(0, 0, 0, .26, .25, 1.5, 0, .19, '#b08a5c', .1), keg(.25, 1.5, 0, .19, .75, 3.0, 0, .15, '#b08a5c', .1), prim(.72, 3.0, .16, .17, .17, .17, '#7a5236', .03), prim(.9, 2.98, -.08, .16, .16, .16, '#7a5236', .03)], .1, (f, x, y) => { const v = .86 + .16 * sstep(-.1, .1, Math.sin(y * 16)); f[0] *= v; f[1] *= v; f[2] *= v; }),
  palme: () => { const P = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .2, s = Math.sin(a), c = Math.cos(a); P.push(keg(.75, 3.1, 0, .14, .75 + s * .9, 3.5, c * .9, .26, W_, .05), keg(.75 + s * .9, 3.5, c * .9, .26, .75 + s * 1.75, 2.75, c * 1.75, .05, W_, .05)); } return PB.netz(P, .13, voll); },
  koralle: () => PB.netz([keg(0, 0, 0, .3, 0, .9, 0, .2, W_, .1), keg(0, .8, 0, .2, .6, 1.6, .1, .14, W_, .1), keg(0, .8, 0, .2, -.5, 1.8, -.1, .14, W_, .1), keg(.6, 1.6, .1, .14, .7, 2.2, .3, .12, W_, .06), keg(.6, 1.6, .1, .14, 1.05, 1.9, -.1, .11, W_, .06), keg(-.5, 1.8, -.1, .14, -.8, 2.4, .1, .12, W_, .06), keg(-.5, 1.8, -.1, .14, -.3, 2.5, -.3, .11, W_, .06)], .11, voll),
  kristall: () => { const g = new T.BufferGeometry(), P = [], C = [], N = [], sp = (x, z, r, h, kx, kz) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, A = [x + Math.sin(a) * r, 0, z + Math.cos(a) * r], B = [x + Math.sin(b) * r, 0, z + Math.cos(b) * r], m = h * .72, A2 = [A[0] + kx * m, m, A[2] + kz * m], B2 = [B[0] + kx * m, m, B[2] + kz * m], S = [x + kx * h, h, z + kz * h], n = [Math.sin((a + b) / 2), .25, Math.cos((a + b) / 2)], v = .78 + .3 * (i % 3) / 2; for (const q of [A, B, B2, A, B2, A2, A2, B2, S]) { P.push(...q); N.push(...n); C.push(v, v, v); } } }; sp(0, 0, .42, 2.7, .05, 0); sp(.5, .2, .28, 1.7, .28, .1); sp(-.45, .1, .3, 1.9, -.24, .06); sp(.05, -.5, .24, 1.3, 0, -.3); sp(.1, .5, .2, 1.0, .05, .35); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; },
  saeule: () => PB.netz([keg(0, .2, 0, .62, 0, .25, 0, .6, W_, .04), keg(0, .3, 0, .4, 0, 3.1, 0, .36, W_, .04), prim(0, 3.2, 0, .6, .24, .6, W_, .04), prim(.55, .1, .5, .35, .28, .3, W_, .04)], .12, (f, x, y, z, d, ny) => { const v = (.8 + .22 * sstep(-.4, .7, ny)) * (y > .5 && y < 2.9 ? .9 + .1 * Math.cos(Math.atan2(x, z) * 10) : 1); f[0] = f[1] = f[2] = v; })
};
const form = n => formen[n] ||= BAU[n]();
/* Eigenschaften je Pflanze: [Teile, Radius, Kronenhöhe, Kronenradius, Kontur, Wind] */
const ART_ = { rund: [['stamm', 'rund'], .55, 3.4, 2.35], breit: [['stamm', 'breit'], .55, 3.4, 2.35], fern: [['stamm', 'fern'], .55, 3.4, 2.35], zapfen: [['stamm', 'zapfen'], .55, 2.4, 1.9], schneetanne: [['stamm', 'schneetanne'], .55, 2.4, 1.9], busch: [['busch'], 0, .3, 1.05], kaktus: [['kaktus'], .6, 1.5, 1.2], turm: [['turm'], 1.35, 2.4, 2.4], palme: [['palmstamm', 'palme'], .4, 3.2, 1.5], koralle: [['koralle'], .5, 1.4, 1.1], kristall: [['kristall'], .7, 1.3, 1.1], saeule: [['saeule'], .7, 1.7, .9] };
function inst(s, geo, farbe, L, o = {}) {
  const m = new T.InstancedMesh(geo, PB.toon({ color: farbe, vertexColors: true, wind: o.wind || 0, rim: o.rim ?? .1 }), L.length), D = new T.Object3D(), c = new T.Color();
  L.forEach((q, i) => { D.position.set(q.x, q.y, q.z); D.rotation.set(0, q.r || 0, 0); D.scale.setScalar(q.s || 1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); if (q.f) m.setColorAt(i, c.set(q.f)); });
  m.castShadow = o.schatten !== false; m.receiveShadow = true; m.frustumCulled = false; s.add(m);
  if (o.kontur) { const k = new T.InstancedMesh(geo, PB.kontur(o.kontur, '#2b1d2e', o.wind || 0), L.length); k.instanceMatrix = m.instanceMatrix; k.frustumCulled = false; s.add(k); }
  return m;
}
PB.baeume = (s, L) => {
  const T_ = {}; for (const q of L) for (const t of ART_[q.a][0]) (T_[t] ||= []).push(/stamm/.test(t) ? { ...q, f: null, s: q.s * (/zapfen|tanne/.test(q.a) ? .8 : 1) } : q);
  for (const t in T_) { const stamm = /stamm/.test(t), hart = /turm|saeule|kristall|kaktus/.test(t); inst(s, form(t), '#fff', T_[t], { kontur: t === 'kristall' ? .03 : t === 'busch' ? .025 : stamm ? .035 : .045, wind: stamm || hart ? 0 : t === 'busch' ? .02 : .008, rim: t === 'kristall' ? .35 : .12 }); }
};
PB.gras = (s, n, ort, farben = ['#4f9f45', '#a6e067']) => {
  const P = [], C = [], N = [], I = [], u = F(farben[0]), o = F(farben[1]);
  for (let b = 0; b < 5; b++) { const a = b * 1.31, w = .035, h = .24 + (b % 3) * .09, x = Math.sin(a) * .1, z = Math.cos(a) * .1, dx = Math.cos(a * 2) * w, dz = Math.sin(a * 2) * w, i = P.length / 3; P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.sin(a) * .1, h, z + Math.cos(a) * .1); C.push(u.r, u.g, u.b, u.r, u.g, u.b, o.r, o.g, o.b); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); I.push(i, i + 1, i + 2); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setIndex(I);
  const L = []; for (let i = 0; i < n * 3 && L.length < n; i++) { const p = ort(); if (p) L.push({ ...p, r: rnd() * 6.28, s: .75 + rnd() * .7, f: ['#ffffff', '#eaffd8', '#fff6d0', '#d8f5dc'][i % 4] }); }
  const m = inst(s, G, '#fff', L, { wind: .32, schatten: false, rim: 0 }); m.material.side = T.DoubleSide; 
  // Rückseiten sollen gleich hell sein wie Vorderseiten
  const alt = m.material.onBeforeCompile; m.material.onBeforeCompile = sh => { alt(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.material.customProgramCacheKey = () => 'pb-gras';
};
PB.blumen = (s, n, ort) => {
  const P = [], C = [], N = [], I = [], y = F('#ffcf3f'), w = F('#ffffff'), g = F('#5aa848'), tri = (a, b, c, k, ...cs) => { const i = P.length / 3; P.push(...a, ...b, ...c); (cs.length ? cs : [k, k, k]).forEach(q => C.push(q.r, q.g, q.b)); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); I.push(i, i + 1, i + 2); };
  tri([-.012, 0, 0], [.012, 0, 0], [0, .3, 0], g);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = .5; tri([0, .3, 0], [Math.sin(a - b) * .1, .33, Math.cos(a - b) * .1], [Math.sin(a + b) * .1, .33, Math.cos(a + b) * .1], w); tri([Math.sin(a - b) * .1, .33, Math.cos(a - b) * .1], [Math.sin(a) * .15, .33, Math.cos(a) * .15], [Math.sin(a + b) * .1, .33, Math.cos(a + b) * .1], w); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = a + 1.257; tri([0, .335, 0], [Math.sin(a) * .035, .335, Math.cos(a) * .035], [Math.sin(b) * .035, .335, Math.cos(b) * .035], y); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setIndex(I);
  const L = []; let mitte; for (let i = 0; i < n * 3 && L.length < n; i++) { if (i % 9 === 0) mitte = ort(); if (!mitte) continue; const p = ort(mitte); if (p) L.push({ ...p, r: rnd() * 6, s: .9 + rnd() * .7, f: ['#ffffff', '#ffb3cf', '#ffe98a', '#b9c6ff'][(i / 9 | 0) % 4] }); }
  inst(s, G, '#fff', L, { wind: .2, schatten: false, rim: 0 }).material.side = T.DoubleSide;
};
PB.teilchen = (s, c, n, r = 16) => {
  const [farbe, vx, vy] = c.teilchen, m = new T.InstancedMesh(new T.CircleGeometry(vy > 0 || c.rand === 'berge' ? .045 : .055, 5), new T.MeshBasicMaterial({ color: farbe, side: T.DoubleSide }), n), D = new T.Object3D(), L = []; m.frustumCulled = false;
  for (let i = 0; i < n; i++) L.push([rnd() * 2 * r - r, rnd() * 7, rnd() * 2 * r - r, rnd() * 9]); s.add(m);
  return (dt, p) => { const t = PB.uZeit.value; L.forEach((q, i) => { q[1] += dt * vy; q[0] += dt * (vx + Math.sin(t + q[3]) * .4); if (q[1] < 0 || q[1] > 7.2 || Math.abs(q[0] - p.x) > r * 1.3 || Math.abs(q[2] - p.z) > r * 1.3) { q[1] = vy < 0 ? 7 : rnd() * 2; q[0] = p.x + rnd() * 2 * r - r; q[2] = p.z + rnd() * 2 * r - r; } D.position.set(q[0], p.y + q[1], q[2]); D.rotation.set(t * 1.6 + q[3], t + q[3], 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; };
};

/* ---------- Flüssigkeiten ---------- */
const FL = { wasser: ['.10,.46,.72', '.28,.75,.88', '.85,.98,1.', '1.,1.,1.'], lava: ['1.,.72,.16', '.96,.32,.08', '.36,.10,.10', '1.,.92,.5'], eis: ['.62,.84,.96', '.82,.94,1.', '1.,1.,1.', '1.,1.,1.'], stern: ['.12,.08,.36', '.36,.22,.70', '1.,.86,.62', '.75,.65,1.'] };
function fluessig(typ, r, meer) {
  const [a, b, h, u] = FL[typ], v = typ === 'lava' ? '.35' : typ === 'eis' ? '0.' : '1.'; return new T.Mesh(meer ? new T.RingGeometry(meer, r, 96, 3) : new T.CircleGeometry(r, 48), new T.ShaderMaterial({ transparent: true, fog: false, uniforms: { t: PB.uZeit }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t;float n(vec2 p,float s){return sin(p.x+s*.6)*sin(p.y*1.3-s*.5)+sin(p.x*.7-p.y*1.1+s*.8)*.6;}
      void main(){float s=t*${v},l=length(u),a=n(u*${meer ? '.7' : '1.9'},s)+n(u.yx*${meer ? '1.1' : '2.7'}+3.,s)*.6;vec3 c=mix(vec3(${a}),vec3(${b}),${meer ? `smoothstep(${(meer + 60).toFixed(1)},${(meer + 4).toFixed(1)},l)` : `smoothstep(${(r * .24).toFixed(1)},${(r * .88).toFixed(1)},l)`});c=mix(c,vec3(${h}),smoothstep(1.15,1.2,a)${typ === 'eis' ? '*.6' : ''});
      ${meer ? `c=mix(c,vec3(1.),smoothstep(.0,.25,sin(t*.9+atan(u.y,u.x)*7.)*.5+${(meer + 6.4).toFixed(1)}-l)*.8);` : `c=mix(c,vec3(${u}),smoothstep(.0,.1,l-${(r * .796).toFixed(2)}-sin(atan(u.y,u.x)*9.+s)*.12)*.75);`}gl_FragColor=vec4(c,${typ === 'lava' ? '1.' : meer ? '.94' : '.88'});\n#include <colorspace_fragment>\n}` }));
}
/* Schild mit Schrift */
PB.schild = (text, farbe = '#fff8ea', gr = 1) => { const t = PB.bild('schild' + text + farbe, 512, 128, g => { g.font = '900 62px ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#2b1d2e'; g.strokeText(text, 256, 66, 480); g.fillStyle = farbe; g.fillText(text, 256, 66, 480); }), m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.scale.set(3.4 * gr, .85 * gr, 1); return m; };

/* ---------- Inseln ---------- */
PB.baueInsel = async (id, q = 1, fort = () => {}) => {
  const c = PB.INSELN[id], s = new T.Scene(), W = { id, c, s, kreise: [], kronen: [], truhen: [], splitter: [], tore: [] }, S = 190, leer = c.rand === 'leere'; saat = c.saat * 131 + 7;
  let uhr = performance.now(); const atem = async p => { fort(p); if (performance.now() - uhr > 24) { await new Promise(r => setTimeout(r)); uhr = performance.now(); } };
  const weg = (x, z) => { let m = 99; for (const w of c.wege) for (let i = 0; i < w.length - 1; i++) { const [a, b] = w[i], [d, e] = w[i + 1], ex = d - a, ez = e - b, t = Math.min(1, Math.max(0, ((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez))); m = Math.min(m, Math.hypot(x - a - ex * t, z - b - ez * t)); } return m + Math.sin(x * .9) * .25 + Math.cos(z * .8) * .25; };
  const eben = [[...c.schrein, 11], [c.start[0], c.start[1], 9]]; if (c.boss) eben.push([...c.boss, 11], [c.boss[0], c.boss[1] - 8, 12]); if (id === 'hafen') eben.push([-20, 8, 9], [20, 8, 11], [0, 0, 26]);
  const H = W.hoehe = (x, z) => {
    let h = c.amp * (1.1 * Math.sin(x * .075 + c.saat) * Math.cos(z * .06) + .45 * Math.sin(x * .15 + z * .11)) + .6;
    for (const [a, b, r] of eben) h = lerp(h, .6, 1 - sstep(r * .55, r, Math.hypot(x - a, z - b)));
    for (const [t, a, b, r] of c.fluessig) { const d = Math.hypot(x - a, z - b); h = lerp(h, t === 'eis' ? -.12 : -.95, 1 - sstep(r * (t === 'eis' ? .72 : .48), r * 1.04, d)); }
    const r = Math.hypot(x, z); if (c.rand === 'huegel') h += sstep(c.R, c.R + 26, r) * 15; if (c.rand === 'klippen') h += sstep(c.R, c.R + 5, r + Math.sin(Math.atan2(x, z) * 11) * 1.6) * 7 + sstep(c.R + 9, c.R + 15, r + Math.sin(Math.atan2(x, z) * 7) * 2) * 8; if (c.rand === 'berge') h += sstep(c.R, c.R + 32, r) * (20 + 7 * Math.sin(Math.atan2(x, z) * 9) + 4 * Math.sin(Math.atan2(x, z) * 17)); if (c.rand === 'meer') h = lerp(h, -4, sstep(c.R - 1, c.R + 13, r)); if (leer) h = lerp(h, .1, sstep(c.R - 5, c.R, r)); return h;
  };
  W.boden = (x, z) => { const [a, b] = c.schrein, d = Math.hypot(x - a, z - b); let h = H(x, z) + .2 * (1 - sstep(4.35, 4.75, d)) + .25 * (1 - sstep(3.4, 3.7, d)); for (const [t, a2, b2, r] of c.fluessig) if (t === 'eis' && Math.hypot(x - a2, z - b2) < r) h = Math.max(h, .1); return h; };
  W.himmel = PB.himmel(s, c); W.sonne = PB.licht(s, 26, c.licht, q < .8 ? 1024 : 2048); await atem(.08);
  /* Bodenbild */
  const cv = W.karte = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), px = v => (v + S / 2) / S * 1024, rgba = (f, a) => { const k = parseInt(f.slice(1), 16); return `rgba(${k >> 16},${k >> 8 & 255},${k & 255},${a})`; };
  g.fillStyle = c.boden[0]; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1500; i++) { g.fillStyle = rgba(c.boden[1 + i % 3], .26); g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 6 + rnd() * 34, 5 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
  if (c.rand === 'meer') { const v = g.createRadialGradient(512, 512, px(c.R - 9) - 512, 512, 512, px(c.R + 3) - 512); v.addColorStop(0, 'rgba(232,205,150,0)'); v.addColorStop(1, 'rgba(226,196,138,1)'); g.fillStyle = v; g.fillRect(0, 0, 1024, 1024); }
  g.lineCap = g.lineJoin = 'round'; for (const [f, w] of [[mischF(c.boden[2], c.weg[0], .3), 25], [c.weg[0], 19], [c.weg[1], 14]]) for (const wg of c.wege) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); wg.forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.stroke(); }
  for (let i = 0; i < 900; i++) { const x = rnd() * 120 - 60, z = rnd() * 120 - 60; if (weg(x, z) < 1.2) { g.fillStyle = i % 2 ? rgba(c.weg[2], .8) : rgba(mischF(c.weg[0], '#3a2a30', .25), .55); g.beginPath(); g.ellipse(px(x), px(z), 1 + rnd() * 2.4, .8 + rnd() * 1.6, rnd() * 3, 0, 7); g.fill(); } }
  const UF = { wasser: [mischF(c.boden[0], '#ead9a6', .4), '#ead9a6', '#7ecfe0', '#4aa8d8'], lava: ['#8a4a3c', '#5a2c30', '#d8501f', '#ff9a2a'], eis: ['#dfeaf8', '#cfe4f8', '#bfe2f8', '#a8d8f4'], stern: ['#8c80d0', '#c4b4ff', '#5a48b0', '#3a2c88'] };
  for (const [t, a, b, r] of c.fluessig) UF[t].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(px(a), px(b), r * [1.04, .91, .75, .48][i] / S * 1024, 0, 7); g.fill(); });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.userData.eigen = 1; const bm = PB.toon({ map: tex, rim: 0 }); await atem(.16);
  if (leer) { // schwebende Insel: runde Scheibe mit Felsunterseite
    const n = 88, m = 44, P = [], U = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, w = c.R + Math.sin(a * 5) * 1.2 + Math.sin(a * 11) * .6, r = w * Math.sqrt(j / m), x = Math.sin(a) * r, z = Math.cos(a) * r; P.push(x, H(x, z) - (j === m ? .6 : 0), z); U.push((x + S / 2) / S, 1 - (z + S / 2) / S); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const b = new T.Mesh(G, bm); b.receiveShadow = true; s.add(b);
    const u = new T.CylinderGeometry(c.R, c.R * .16, 24, n, 7, true), p = u.attributes.position, C = [], f1 = F(c.fels), f2 = F(mischF(c.fels, '#1c1430', .5)); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (12 - y) / 24, a = Math.atan2(p.getX(i), p.getZ(i)), r = lerp(c.R + Math.sin(a * 5) * 1.2 + Math.sin(a * 11) * .6, c.R * .14, k ** .75) * (1 + Math.sin(a * 13 + k * 9) * .05 * (k > 0)); p.setXYZ(i, Math.sin(a) * r, y - 12, Math.cos(a) * r); const q2 = f1.clone().lerp(f2, k); C.push(q2.r, q2.g, q2.b); } u.setAttribute('color', new T.Float32BufferAttribute(C, 3)); u.computeVertexNormals(); s.add(new T.Mesh(u, PB.toon({ vertexColors: true, rim: .05 })));
  } else { const n = q < .8 ? 140 : 190, bg = new T.PlaneGeometry(S, S, n, n); bg.rotateX(-Math.PI / 2); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); bg.computeVertexNormals(); const b = new T.Mesh(bg, bm); b.receiveShadow = true; s.add(b); if (c.rand === 'meer') { const m = fluessig('wasser', 260, c.R - 4); m.rotation.x = -Math.PI / 2; m.position.y = -.45; s.add(m); } }
  for (const [t, a, b, r] of c.fluessig) { const m = fluessig(t, r); m.rotation.x = -Math.PI / 2; m.position.set(a, t === 'eis' ? .06 : -.3, b); s.add(m); if (t !== 'eis') W.kreise.push([a, b, r * .77]); } await atem(.3);
  /* Pflanzen */
  const nass = (x, z, m) => c.fluessig.some(([, a, b, r]) => Math.hypot(x - a, z - b) < r * m), hafen = id === 'hafen';
  const punkte = [...c.truhen, ...c.splitter, ...(c.npc ? [[c.npc[1], c.npc[2]]] : [])], frei = (x, z, m = 2.6) => weg(x, z) > m && !nass(x, z, 1.02) && Math.hypot(x - c.schrein[0], z - c.schrein[1]) > 9 && (!c.boss || Math.hypot(x - c.boss[0], z - c.boss[1] + 3) > 11) && Math.hypot(x - c.start[0], z - c.start[1]) > 6 && !punkte.some(p => Math.hypot(x - p[0], z - p[1]) < 3) && !(hafen && (Math.hypot(x + 20, z - 8) < 8 || Math.hypot(x - 20, z - 8) < 10 || Math.hypot(x, z) < 14));
  const L = [], AR = Object.keys(c.baum), aussen = c.grenze + 1, setz = (x, z, a, sk, f) => { const A = ART_[a]; L.push({ x, y: H(x, z) - .08, z, a, s: sk, r: rnd() * 6, f }); if (A[1]) W.kreise.push([x, z, A[1] * sk]); W.kronen.push([x, H(x, z) + A[2] * sk, z, A[3] * sk + .25]); };
  for (let i = 0, n = 0; i < 1400 && n < c.baumN; i++) { const x = rnd() * 2 * aussen - aussen, z = rnd() * 2 * aussen - aussen; if (Math.hypot(x, z) > aussen - (leer ? 3 : 0) - (c.rand === 'meer' ? 4 : 0) || !frei(x, z, 4) || L.some(k => Math.hypot(k.x - x, k.z - z) < 5)) continue; const a = AR[rnd() * AR.length | 0], F_ = c.baum[a]; setz(x, z, a, (a === 'turm' ? .7 : .9) + rnd() * .5, F_[rnd() * F_.length | 0]); n++; }
  if (c.rand === 'huegel') for (let i = 0; i < 88; i++) { const a = i / 88 * 6.283 + rnd() * .04, r = c.R + 5 + rnd() * 13; setz(Math.sin(a) * r, Math.cos(a) * r, rnd() < .5 ? 'zapfen' : 'fern', 1.3 + rnd() * .8, ['#4fa85c', '#3f9a70', '#6cba55'][i % 3]); }
  if (c.rand === 'klippen') for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd() * .1, r = c.R + 8 + rnd() * 16; setz(Math.sin(a) * r, Math.cos(a) * r, rnd() < .7 ? 'turm' : 'kaktus', 1.4 + rnd() * 1.4, AR.includes('turm') ? c.baum.turm[i % 3] : '#b06450'); }
  if (c.rand === 'berge') for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283 + rnd() * .05, r = c.R + 4 + rnd() * 15; setz(Math.sin(a) * r, Math.cos(a) * r, 'schneetanne', 1.3 + rnd() * .8, c.baum.schneetanne[i % 3]); }
  for (let i = 0, n = 0; i < 500 && n < c.buschN; i++) { const x = rnd() * 2 * aussen - aussen, z = rnd() * 2 * aussen - aussen; if (Math.hypot(x, z) > c.grenze - 1 || !frei(x, z, 2.4)) continue; setz(x, z, 'busch', .8 + rnd() * .8, c.busch[n % c.busch.length]); n++; }
  PB.baeume(s, L); await atem(.55);
  const gr = leer || c.rand === 'meer' ? c.R - 3 : c.R + 6, ort = m => { const x = m ? m.x + (rnd() - .5) * 3 : rnd() * 2 * gr - gr, z = m ? m.z + (rnd() - .5) * 3 : rnd() * 2 * gr - gr; return Math.hypot(x, z) < gr && weg(x, z) > 1.5 && !nass(x, z, .95) && Math.hypot(x - c.schrein[0], z - c.schrein[1]) > 5 && !(hafen && (Math.hypot(x - 20, z - 8) < 7 || Math.hypot(x + 20, z - 8) < 4)) ? { x, z, y: H(x, z) - .02 } : null; };
  if (c.grasN) PB.gras(s, Math.round(c.grasN * q * (q < .8 ? .7 : 1)), () => ort(), c.gras); await atem(.7); if (c.blumen) PB.blumen(s, Math.round(c.blumen * q), ort);
  const fk = F(c.fels), schnee = c.rand === 'berge', moos = schnee ? [1, 1, 1] : c.rand === 'klippen' ? [fk.r * 1.25, fk.g * 1.25, fk.b * 1.2] : c.nacht ? [.3, .65, .62] : [.2, .5, .13];
  const fels = PB.netz([prim(0, .25, 0, .7, .5, .6, c.fels, .06), prim(.4, .15, .3, .45, .38, .4, mischF(c.fels, '#3a3050', .15), .06), prim(-.4, .2, -.2, .42, .45, .4, mischF(c.fels, '#ffffff', .15), .06)], .1, (f, x, y, z, d, ny) => { const m = sstep(.55, .75, ny + Math.sin(x * 9) * .12); for (let i = 0; i < 3; i++) f[i] = lerp(f[i], moos[i], m); });
  const Fe = []; for (let i = 0; i < 400 && Fe.length < (hafen ? 8 : 26); i++) { const x = rnd() * 112 - 56, z = rnd() * 112 - 56; if (Math.hypot(x, z) > c.grenze - 2 || !frei(x, z)) continue; const k = .7 + rnd() * 1.3; Fe.push({ x, y: H(x, z) - .1, z, r: rnd() * 6, s: k }); W.kreise.push([x, z, .75 * k]); } inst(s, fels, '#fff', Fe, { kontur: .025, rim: .06 }); await atem(.8);

  /* Schrein */
  const [sx, sz] = c.schrein, sch = new T.Group(); sch.position.set(sx, H(sx, sz), sz); s.add(sch); const stufe = (r, h, y, f) => { const m = PB.teil(new T.CylinderGeometry(r, r + .15, h, 28), f); m.position.y = y; sch.add(m); }; stufe(4.4, .3, .05, '#c9cddd'); stufe(3.5, .3, .3, '#e4e6f0'); const drehK = [];
  Object.values(PB.ELEMENTE).forEach((e, i) => { const a = i / 8 * 6.283 + .39, x = Math.sin(a) * 3.9, z = Math.cos(a) * 3.9, m = PB.teil(new T.CylinderGeometry(.18, .26, 2.3, 7), '#dfe2ef'), k = PB.teil(new T.OctahedronGeometry(.27), e.f, .025, { emissive: e.f, emissiveIntensity: .45 }); m.position.set(x, 1.2, z); k.position.set(x, 2.85, z); sch.add(m, k); drehK.push([k, i]); W.kreise.push([sx + x, sz + z, .32]); });
  const so = PB.teil(new T.CylinderGeometry(.55, .75, .7, 8), '#dfe2ef'); so.position.y = .8; sch.add(so); W.kreise.push([sx, sz, .95]); const herz = PB.teil(new T.OctahedronGeometry(.55), '#8fe6ff', .03, { emissive: '#4fc4ff', emissiveIntensity: .5 }); herz.position.y = 2; herz.scale.y = 1.45; sch.add(herz);
  /* Tore */
  const tor = (x, z, ry, ziel, farben, auf, k = 1) => {
    const G = new T.Group(); G.position.set(x, H(x, z), z); G.rotation.y = ry; G.scale.setScalar(k); s.add(G); const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const o of [-1, 1]) { const m = PB.teil(new T.CylinderGeometry(.42, .55, 6.4, 10), farben[0], .045), f = PB.teil(new T.CylinderGeometry(.75, .85, .7, 10), '#4a4560', .045); m.position.set(o * 2.7, 3.1, 0); f.position.set(o * 2.7, .2, 0); G.add(m, f); W.kreise.push([x + o * 2.7 * k * cs, z - o * 2.7 * k * sn, .9 * k]); }
    for (const [w, h, y, f] of [[7.8, .5, 6.3, '#4a4560'], [7.2, .42, 5.85, farben[0]], [5.6, .38, 4.75, farben[0]]]) { const m = PB.teil(new T.BoxGeometry(w, h, .7), f, .045); m.position.y = y; G.add(m); }
    const hl = F(farben[1]), p = new T.Mesh(new T.PlaneGeometry(4.9, 4.7), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { t: PB.uZeit, auf: { value: auf ? 1 : 0 }, k: { value: hl } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,auf;uniform vec3 k;void main(){float r=length(u),a=atan(u.y,u.x),w=smoothstep(.45,.55,sin(a*3.+r*9.-t*2.)*.5+.5);vec3 d=mix(vec3(.10,.05,.24),vec3(.32,.17,.6),w),h=mix(k,vec3(1.,.97,.85),w);gl_FragColor=vec4(mix(d,h,auf),.93);\n#include <colorspace_fragment>\n}` })); p.position.y = 2.35; G.add(p);
    if (ziel) { const sd = PB.schild(PB.INSELN[ziel].n, '#fff8ea', 1.5); sd.position.y = 7.5; G.add(sd); } W.kreise.push([x, z, 1.3 * k]); const t = { x, z, ziel, G, r: 3.4 * k, auf: v => p.material.uniforms.auf.value = v ? 1 : 0 }; W.tore.push(t); return t;
  };
  const TF = { wiese: ['#58b257', '#9ae86a'], glut: ['#e8703a', '#ffb04a'], koralle: ['#2f9fc8', '#6ff0ff'], frost: ['#6a9ce8', '#c8f0ff'], sterne: ['#7a5ad0', '#e8b4ff'] };
  if (hafen) {
    [[-24, -8], [-13, -17], [0, -21], [13, -17], [24, -8]].forEach(([x, z], i) => { const k = PB.REIHE[i], a = Math.atan2(x, z), t = tor(x * 1.12, z * 1.12, a + Math.PI, k, TF[k], false, .82); t.nr = i; });
    /* Laden */
    const la = new T.Group(); la.position.set(-20, H(-20, 8), 8); la.rotation.y = Math.PI / 2 - .35; s.add(la); const add = (G, geo, f, x, y, z, rx = 0, ry = 0, rz = 0, d = .035) => { const m = PB.teil(geo, f, d); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); G.add(m); return m; };
    add(la, new T.BoxGeometry(5, 2.7, 3), '#fff0d4', 0, 1.35, -1.2); add(la, new T.ConeGeometry(4.3, 2.2, 4), '#e2506a', 0, 3.75, -1.2, 0, Math.PI / 4); add(la, new T.BoxGeometry(4.4, .16, 1.1), '#b8743c', 0, 1.05, .95); add(la, new T.BoxGeometry(4.2, .95, .8), '#d08a48', 0, .5, .95); for (let i = 0; i < 6; i++) add(la, new T.BoxGeometry(.8, .1, 1.5), i % 2 ? '#ffffff' : '#3f8fe0', -2 + i * .8, 2.55, .95, .35); add(la, new T.SphereGeometry(.2, 12, 10), '#ff7a5a', -1.4, 1.32, .95); add(la, new T.SphereGeometry(.2, 12, 10), '#ffcb45', -.9, 1.32, 1.05); add(la, new T.CylinderGeometry(.16, .2, .45, 10), '#8fe6ff', .5, 1.36, .95); add(la, new T.CylinderGeometry(.16, .2, .45, 10), '#ff9ec4', 1.1, 1.36, 1); const l1 = PB.schild('Pips Laden', '#ffcb45', 1.3); l1.position.set(-20, H(-20, 8) + 6, 8); s.add(l1); W.kreise.push([-20.6, 8.3, 2.9]); W.laden = [-15.6, 6.2];
    /* Turnierhof */
    const tu = new T.Group(); tu.position.set(20, H(20, 8), 8); s.add(tu); add(tu, new T.CylinderGeometry(5.6, 5.9, .36, 32), '#e8d2a4', 0, .06, 0); add(tu, new T.CylinderGeometry(4.6, 4.6, .1, 32), '#f6e8c8', 0, .28, 0, 0, 0, 0, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .31, x = Math.sin(a) * 6.3, z = Math.cos(a) * 6.3; if (x < -4.2) continue; add(tu, new T.CylinderGeometry(.16, .2, 3.6, 8), '#8a6248', x, 1.8, z); const fl = add(tu, new T.ConeGeometry(.42, 1.1, 3), ['#e2506a', '#ffcb45', '#3f8fe0'][i % 3], x, 3.3, z + .3, Math.PI / 2, 0, 0, .02); fl.userData.f = 1; W.kreise.push([20 + x, 8 + z, .35]); } const l2 = PB.schild('Turnierhof', '#ffcb45', 1.3); l2.position.set(20, H(20, 8) + 5, 8); s.add(l2); W.turnier = [14.6, 6.6];
    for (const [, x, z] of c.feste) { const G = new T.Group(); G.position.set(x, H(x, z), z); add(G, new T.CylinderGeometry(.08, .12, 2.6, 8), '#4a4560', 0, 1.3, 0, 0, 0, 0, .02); add(G, new T.SphereGeometry(.34, 14, 12), '#ffe27a', 0, 2.75, 0, 0, 0, 0, .025).children[0].material.emissive.set('#a86a10'); s.add(G); W.kreise.push([x, z, .3]); } W.nana = [3.5, 9];
  } else { const [bx, bz] = c.boss; W.rueck = tor(c.start[0], c.start[1] + (c.rand === 'leere' ? 6.6 : 9.4), Math.PI, 'hafen', TF[id], true, .72); W.tor = tor(bx, bz - 8, 0, null, TF[id], false);
    const si = W.siegel = new T.Mesh(new T.CylinderGeometry(5.4, 5.4, 5, 48, 1, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { t: PB.uZeit }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t;void main(){float w=smoothstep(.86,.95,sin(u.x*75.4+u.y*9.+t)*.5+.5)+smoothstep(.86,.95,sin(u.x*75.4-u.y*9.-t)*.5+.5);gl_FragColor=vec4(mix(vec3(.65,.5,1.),vec3(1.,.95,.8),w),(1.-u.y)*(.22+w*.6));}` })); si.position.set(bx, H(bx, bz) + 2.4, bz); s.add(si); W.siegelK = [bx, bz, 5.3]; }
  /* Truhen und Sternsplitter */
  c.truhen.forEach(([x, z, was], i) => { const G = new T.Group(), k = PB.teil(new T.BoxGeometry(1, .5, .7), '#b8743c', .025), d = PB.teil(new T.CylinderGeometry(.36, .36, 1.02, 12, 1, false, 0, Math.PI), '#d08a48', .025), b = PB.teil(new T.BoxGeometry(.2, .26, .08), '#ffd76a', .015), sc = new T.Group(); d.rotation.z = Math.PI / 2; d.position.z = .35; sc.position.set(0, .5, -.35); sc.add(d); k.position.y = .25; b.position.set(0, .45, .38); G.add(k, sc, b); G.position.set(x, H(x, z), z); G.rotation.y = Math.atan2(-x, -z); s.add(G); W.truhen.push({ G, sc, was, x, z, offen: false, i }); W.kreise.push([x, z, .8]); });
  c.splitter.forEach(([x, z], i) => { const G = new T.Group(), st = PB.teil(new T.OctahedronGeometry(.42), '#ffd76a', .03, { emissive: '#ffb02a', emissiveIntensity: .7 }), l = new T.Mesh(new T.CylinderGeometry(.55, .75, 14, 20, 1, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(1.,.88,.5,(1.-u.y)*.34);}' })); st.scale.y = 1.5; l.position.y = 6.8; G.add(st, l); G.position.set(x, H(x, z), z); s.add(G); W.splitter.push({ G, st, x, z, i, da: true }); });
  const teil = PB.teilchen(s, c, q < .8 ? 44 : 90); await atem(.95);
  W.tick = (dt, pos) => { const t = PB.uZeit.value; W.himmel.position.set(pos.x, 0, pos.z); W.himmel.userData.tick(dt); teil(dt, pos); W.sonne.position.set(pos.x + 14, pos.y + 26, pos.z + 18); W.sonne.target.position.copy(pos); herz.rotation.y = t * .9; herz.position.y = 2.1 + Math.sin(t * 1.6) * .14; for (const [k, i] of drehK) { k.rotation.y = t + i; k.position.y = 2.85 + Math.sin(t * 1.4 + i) * .09; } for (const q of W.truhen) q.sc.rotation.x = lerp(q.sc.rotation.x, q.offen ? -1.7 : 0, Math.min(1, dt * 6)); for (const q of W.splitter) { q.G.visible = q.da; q.st.rotation.y = t * 1.8; q.st.position.y = 1.15 + Math.sin(t * 2 + q.i) * .16; } };
  W.schieb = (p, r = .35) => { for (const [x, z, k] of W.siegelZu ? [...W.kreise, W.siegelK] : W.kreise) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = k + r; if (d < m && d > 1e-4) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } const d = Math.hypot(p.x, p.z); if (d > c.grenze) { p.x *= c.grenze / d; p.z *= c.grenze / d; } p.y = W.boden(p.x, p.z); };
  W.inKrone = (x, y, z) => W.kronen.some(([a, b, d, r]) => (x - a) ** 2 + (y - b) ** 2 + (z - d) ** 2 < r * r); fort(1); return W;
};

/* ---------- Kampfplatz passend zur Insel ---------- */
PB.baueArena = (id, boss, q = 1) => {
  const c = PB.INSELN[id], s = new T.Scene(); saat = boss ? 99 + c.saat : 41 + c.saat; const hi = PB.himmel(s, c, boss), so = PB.licht(s, 13, c.licht, q < .8 ? 1024 : 2048), dk = f => boss ? mischF(f, c.bossH[0], .34) : f; if (boss) { so.color.set(c.bossH[3]); so.position.set(-14, 16, 16); }
  const H = (x, z) => sstep(9, 40, Math.hypot(x, z)) * 4 * (.6 + .4 * Math.sin(Math.atan2(x, z) * 5)), k = document.createElement('canvas'); k.width = k.height = 1024; const g = k.getContext('2d'); g.fillStyle = dk(c.boden[0]); g.fillRect(0, 0, 1024, 1024); g.globalAlpha = .26; for (let i = 0; i < 900; i++) { g.fillStyle = dk(c.boden[1 + i % 3]); g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 50, 8 + rnd() * 26, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
  const e = (r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.2832, w = r + Math.sin(a * 7) * 5 + Math.sin(a * 13) * 3; g.lineTo(512 + Math.sin(a) * w * 1.25, 512 + Math.cos(a) * w); } g.fill(); }; e(72, dk(mischF(c.boden[2], c.weg[0], .3))); e(63, dk(c.weg[0])); e(53, dk(c.weg[1]));
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.eigen = 1; const bg = new T.PlaneGeometry(100, 100, 60, 60); bg.rotateX(-Math.PI / 2); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); bg.computeVertexNormals(); const b = new T.Mesh(bg, PB.toon({ map: t, rim: 0 })); b.receiveShadow = true; s.add(b);
  const L = [], AR = Object.keys(c.baum); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + rnd() * .1, r = 15 + rnd() * 17, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 6 && Math.abs(x) < 12) continue; const n = AR[i % AR.length], f = c.baum[n]; L.push({ x, z, y: H(x, z) - .1, a: n, s: 1 + rnd() * .7, r: rnd() * 6, f: dk(f[i % f.length]) }); }
  for (let i = 0; i < 24; i++) { const a = rnd() * 6.283, r = 9 + rnd() * 6, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < 5) L.push({ x, z, y: H(x, z) - .05, a: 'busch', s: .8 + rnd() * .7, r: rnd() * 6, f: dk(c.busch[i % c.busch.length]) }); } PB.baeume(s, L);
  const ort = m => { const a = rnd() * 6.283, r = 5.2 + Math.sqrt(rnd()) * 21, x = m ? m.x + rnd() * 2 - 1 : Math.sin(a) * r * 1.2, z = m ? m.z + rnd() * 2 - 1 : Math.cos(a) * r; return Math.hypot(x / 1.25, z) > 6.2 ? { x, z, y: H(x, z) - .02 } : null; }; PB.gras(s, Math.round(Math.min(11000, c.grasN * .5) * q), () => ort(), c.gras.map(dk)); if (c.blumen) PB.blumen(s, Math.round(200 * q), ort); const te = PB.teilchen(s, c, 44, 10), nul = new T.Vector3();
  return { s, tick(dt) { hi.userData.tick(dt); te(dt, nul); } };
};

/* ---------- Effekte ---------- */
const FX = PB.fx = { L: [] };
const symb = art => PB.bild('fx' + art, 96, 96, g => {
  g.translate(48, 48); g.fillStyle = '#fff'; g.beginPath();
  if (art === 'stern') for (let i = 0; i < 8; i++) { const r = i % 2 ? 13 : 44; g.lineTo(Math.sin(i * .7854) * r, -Math.cos(i * .7854) * r); }
  else if (art === 'blatt') { g.moveTo(0, -42); g.quadraticCurveTo(36, 0, 0, 42); g.quadraticCurveTo(-36, 0, 0, -42); }
  else if (art === 'flamme') { g.moveTo(0, -44); g.quadraticCurveTo(38, 4, 16, 34); g.quadraticCurveTo(0, 46, -18, 34); g.quadraticCurveTo(-36, 6, 0, -44); }
  else if (art === 'ring') { g.arc(0, 0, 40, 0, 7); g.arc(0, 0, 28, 0, 7, true); }
  else if (art === 'herz') { g.moveTo(0, 34); g.bezierCurveTo(-60, -8, -28, -48, 0, -20); g.bezierCurveTo(28, -48, 60, -8, 0, 34); }
  else if (art === 'bogen') { g.arc(-10, 0, 46, -1.1, 1.1); g.arc(-34, 0, 58, .75, -.75, true); }
  else if (art === 'flocke') { g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#fff'; for (let i = 0; i < 6; i++) { g.rotate(1.0472); g.moveTo(0, 0); g.lineTo(0, -40); g.moveTo(0, -24); g.lineTo(12, -34); g.moveTo(0, -24); g.lineTo(-12, -34); } g.stroke(); }
  else if (art === 'stein') for (const [x, y] of [[-34, 8], [-18, -30], [16, -36], [38, -4], [22, 32], [-16, 34]]) g.lineTo(x, y);
  else g.arc(0, 0, 32, 0, 7);
  g.fill();
});
const ART = { Licht: 'stern', Schatten: 'ring', Feuer: 'flamme', Natur: 'blatt', Wasser: 'tropfen', Wind: 'bogen', Eis: 'flocke', Erde: 'stein' };
FX.stoss = (s, p, farbe, art = 'stern', n = 16, o = {}) => {
  for (let i = 0; i < n; i++) {
    const m = new T.Sprite(new T.SpriteMaterial({ map: symb(art), color: i % 3 ? farbe : '#ffffff', transparent: true, depthWrite: false, rotation: Math.random() * 6 }));
    m.position.copy(p); const a = Math.random() * 6.283, u = Math.random() * 2 - .6, k = (o.kraft || 3) * (.4 + Math.random() * .8);
    s.add(m); FX.L.push({ m, v: new T.Vector3(Math.cos(a) * k, u * k * .8 + (o.hoch || 0), Math.sin(a) * k), t: 0, d: (o.dauer || .7) * (.7 + Math.random() * .6), g: o.schwer ?? 4, gr: (o.gr || .3) * (.6 + Math.random() * .8), dr: (Math.random() - .5) * 9 });
  }
};
FX.regen = (s, p, el) => { const f = PB.ELEMENTE[el].f; for (let i = 0; i < 22; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: symb(ART[el]), color: i % 3 ? f : '#fff', transparent: true, depthWrite: false })), x = p.x + (Math.random() - .5) * 3, z = p.z + (Math.random() - .5) * 4; m.position.set(x - 2, 4.5 + Math.random() * 3.5, z); s.add(m); FX.L.push({ m, v: new T.Vector3(3.6, -10, 0), t: -Math.random() * .4, d: .55, g: 0, gr: .5, dr: 6 }); } };
FX.hieb = (s, p, farbe) => { for (let i = 0; i < 3; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: symb('bogen'), color: i ? farbe : '#fff', transparent: true, depthWrite: false, depthTest: false, rotation: -.7 + i * .16 })); m.position.copy(p); m.position.x += (i - 1) * .22; m.renderOrder = 9; s.add(m); FX.L.push({ m, v: new T.Vector3(1.4, -1.6, 0), t: -i * .045, d: .26, g: 0, gr: 1.7, dr: 0 }); } };
FX.welle = (s, p, farbe, gr = 3) => { const m = new T.Mesh(new T.RingGeometry(.82, 1, 48), new T.MeshBasicMaterial({ color: farbe, transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.copy(p); m.position.y += .08; s.add(m); FX.L.push({ m, v: new T.Vector3(), t: 0, d: .6, g: 0, welle: gr }); };
FX.element = el => ART[el] || 'stern';
FX.tick = dt => { FX.L = FX.L.filter(q => { q.t += dt; q.m.visible = q.t >= 0; if (q.t < 0) return true; const k = q.t / q.d; if (k >= 1) { q.m.removeFromParent(); q.m.material.dispose(); return false; } q.v.y -= q.g * dt; q.m.position.addScaledVector(q.v, dt); q.m.material.opacity = 1 - k * k; if (q.welle) q.m.scale.setScalar(.2 + q.welle * Math.sqrt(k)); else { q.m.scale.setScalar(q.gr * (k < .15 ? k / .15 : 1 - k * .5)); q.m.material.rotation += q.dr * dt; } return true; }); };
})();
