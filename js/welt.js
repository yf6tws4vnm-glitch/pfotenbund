/* Pfotenbund – Himmel, Wiese, Bäume, Orte, Effekte */
(() => {
'use strict';
const T = THREE, PB = window.PB, { sstep, lerp, F } = PB;
let saat = 7; const rnd = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };

PB.licht = (s, schatten) => {
  const h = new T.HemisphereLight('#dfeaff', '#b9a4c8', 1.75), d = new T.DirectionalLight('#fff1d8', 2.3);
  d.position.set(14, 26, 18); s.add(h, d, d.target);
  if (schatten) { d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = c.bottom = -schatten; c.right = c.top = schatten; c.near = 1; c.far = 90; d.shadow.normalBias = .06; d.shadow.bias = -.0004; }
  return d;
};

/* ---------- Himmel wie gemalt ---------- */
function wolke(i) {
  return PB.bild('wolke' + i, 512, 256, g => {
    const B = []; for (let k = 0; k < 26; k++) { const u = rnd(), r = 26 + 46 * Math.sin(u * Math.PI) * (.5 + rnd() * .6); B.push([60 + u * 392, 190 - r * .7 - rnd() * 60 * Math.sin(u * Math.PI), r]); }
    const lage = (dx, dy, f, s) => { g.fillStyle = f; for (const [x, y, r] of B) { g.beginPath(); g.arc(x + dx, y + dy, r * s, 0, 7); g.fill(); } };
    lage(0, 10, '#a9c4ee', 1); lage(-3, 2, '#d3e4fb', .96); lage(-8, -7, '#ffffff', .86);
    g.globalCompositeOperation = 'destination-out'; const v = g.createLinearGradient(0, 180, 0, 232); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, '#000'); g.fillStyle = v; g.fillRect(0, 170, 512, 90);
  });
}
PB.himmel = (s, abend) => {
  const oben = abend ? '#3d3f8f' : '#3f9be8', mitte = abend ? '#e58fa8' : '#a5dcf8', unten = abend ? '#ffd9a0' : '#fdf3dc';
  s.fog = new T.Fog(abend ? '#e8a9b4' : '#c5e6f6', 55, 190);
  const dom = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: F(oben) }, b: { value: F(mitte) }, c: { value: F(unten) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.02,.16,h));k=mix(k,a,smoothstep(.12,.62,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }));
  dom.renderOrder = -10; const G = new T.Group(); G.add(dom);
  const wk = []; for (let i = 0; i < 17; i++) {
    const a = i / 17 * 6.283 + rnd() * .3, h = 40 + rnd() * 95, r = 330, gr = 90 + rnd() * 90;
    const m = new T.Mesh(new T.PlaneGeometry(gr, gr * .5), new T.MeshBasicMaterial({ map: wolke(i % 5), transparent: true, depthWrite: false, fog: false, color: abend ? '#ffd4cf' : '#fff' }));
    m.position.set(Math.sin(a) * r, h, Math.cos(a) * r); m.lookAt(0, h * .6, 0); m.renderOrder = -8; wk.push(m); G.add(m);
  }
  const berg = PB.bild('berge' + !!abend, 2048, 256, g => {
    for (const [f, y, a, k] of (abend ? [['#a98cc6', 120, 62, 3], ['#8a72b4', 160, 46, 5], ['#6d63a0', 200, 24, 9]] : [['#a9cdea', 120, 62, 3], ['#8fbfd8', 160, 46, 5], ['#7db99a', 200, 24, 9]])) {
      g.fillStyle = f; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 2048; x += 6) { const t = x / 2048 * 6.2832; g.lineTo(x, y - a * (.5 * Math.sin(t * k) + .34 * Math.sin(t * k * 2 + 1) + .16 * Math.abs(Math.sin(t * k * 5 + 2)))); } g.lineTo(2048, 256); g.fill();
    }
  });
  const b = new T.Mesh(new T.CylinderGeometry(300, 300, 74, 64, 1, true), new T.MeshBasicMaterial({ map: berg, transparent: true, side: T.BackSide, fog: false, depthWrite: false })); b.position.y = 24; b.renderOrder = -9; G.add(b);
  G.userData.tick = dt => { G.children.forEach(m => { if (wk.includes(m)) { const p = m.position, w = dt * .0025, x = p.x; p.x = x * Math.cos(w) - p.z * Math.sin(w); p.z = x * Math.sin(w) + p.z * Math.cos(w); m.lookAt(0, p.y * .6, 0); } }); };
  s.add(G); return G;
};

/* ---------- Pflanzen ---------- */
const prim = (x, y, z, sx, sy, sz, c, k = .3) => ({ t: 0, x, y, z, sx, sy, sz, c: F(c), k, b: 0 });
const keg = (x, y, z, r, x2, y2, z2, r2, c, k = .2) => ({ t: 1, x, y, z, r, x2, y2, z2, r2, c: F(c), k, f: 1, b: 0 });
let formen;
function baumFormen() {
  if (formen) return formen;
  const krone = (bl, h) => PB.netz(bl.map(b => prim(...b, '#ffffff', .22)), h, (f, x, y, z, d, ny) => {
    const q = Math.sin(x * 7 + z * 3) * Math.sin(y * 8 + x * 2) * Math.sin(z * 7 - y * 3), v = .72 + .3 * sstep(-.5, .9, ny) + .13 * sstep(.1, .3, q); f[0] = v * .98; f[1] = v; f[2] = v * .92; });
  const ku = (n, R, H, o) => { const a = [[0, H, 0, R, R * .8, R]]; for (let i = 0; i < n; i++) { const w = i / n * 6.283 + o, e = i % 2 ? .28 : -.3; a.push([Math.sin(w) * R * .72, H + e * R, Math.cos(w) * R * .72, R * .56, R * .48, R * .56]); } a.push([.1, H + R * .72, 0, R * .55, R * .46, R * .55]); return a; };
  const stamm = PB.netz([keg(0, 0, 0, .34, .06, 1.6, 0, .2, '#8a6248'), keg(.06, 1.6, 0, .2, 0, 2.8, 0, .14, '#8a6248'), keg(0, .1, 0, .2, .55, -.1, .1, .08, '#75523d'), keg(0, .1, 0, .2, -.45, -.1, .3, .08, '#75523d'), keg(0, .1, 0, .2, -.1, -.1, -.5, .08, '#75523d'), keg(.03, 1.5, 0, .13, .7, 2.3, .2, .08, '#8a6248')], .15);
  const zapfen = PB.netz([keg(0, 1.2, 0, 1.25, 0, 2.5, 0, .3, '#fff', .05), keg(0, 2.2, 0, 1.0, 0, 3.5, 0, .22, '#fff', .05), keg(0, 3.2, 0, .74, 0, 4.7, 0, .05, '#fff', .05)], .2, (f, x, y, z, d, ny) => { const v = .7 + .32 * sstep(-.4, .7, ny); f[0] = v * .92; f[1] = v; f[2] = v; });
  return formen = { rund: krone(ku(7, 1.35, 3.3, .3), .19), breit: krone([...ku(6, 1.15, 3.0, 0), ...ku(5, .8, 3.9, .7)], .18), fern: krone([...ku(6, 1.15, 3.0, 0), ...ku(5, .8, 3.9, .7)], .3), zapfen, busch: krone(ku(5, .55, .35, .4), .12), stamm };
}
function inst(s, geo, farbe, L, o = {}) {
  const m = new T.InstancedMesh(geo, PB.toon({ color: farbe, vertexColors: true, wind: o.wind || 0, rim: o.rim ?? .1 }), L.length), D = new T.Object3D(), c = new T.Color();
  L.forEach((q, i) => { D.position.set(q.x, q.y, q.z); D.rotation.set(0, q.r || 0, 0); D.scale.setScalar(q.s || 1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); if (q.f) m.setColorAt(i, c.set(q.f)); });
  m.castShadow = o.schatten !== false; m.receiveShadow = true; m.frustumCulled = false; s.add(m);
  if (o.kontur) { const k = new T.InstancedMesh(geo, PB.kontur(o.kontur, '#2b1d2e', o.wind || 0), L.length); k.instanceMatrix = m.instanceMatrix; k.frustumCulled = false; s.add(k); }
  return m;
}
PB.baeume = (s, L) => {
  const f = baumFormen(), nach = a => L.filter(q => q.a === a);
  const st = L.filter(q => q.a !== 'busch'); if (st.length) inst(s, f.stamm, '#fff', st.map(q => ({ ...q, f: null, s: q.s * (q.a === 'zapfen' ? .8 : 1) })), { kontur: .035 });
  for (const a of ['rund', 'breit', 'fern', 'zapfen', 'busch']) { const l = nach(a); if (l.length) inst(s, f[a], '#fff', l, { kontur: a === 'busch' ? .025 : .045, wind: a === 'busch' ? .02 : .008, rim: .12 }); }
};
PB.gras = (s, n, ort) => {
  const P = [], C = [], N = [], I = [], u = F('#4f9f45'), o = F('#a6e067');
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
PB.blueten = (s, n = 90, r = 16) => {
  const m = new T.InstancedMesh(new T.CircleGeometry(.055, 5), new T.MeshBasicMaterial({ color: '#ffc4d8', side: T.DoubleSide }), n), D = new T.Object3D(), L = []; m.frustumCulled = false;
  for (let i = 0; i < n; i++) L.push([rnd() * 2 * r - r, rnd() * 7, rnd() * 2 * r - r, rnd() * 9]); s.add(m);
  return (dt, p) => { const t = PB.uZeit.value; L.forEach((q, i) => { q[1] -= dt * .5; q[0] += dt * (.5 + Math.sin(t + q[3]) * .4); if (q[1] < 0) { q[1] = 7; q[0] = p.x + rnd() * 2 * r - r; q[2] = p.z + rnd() * 2 * r - r; } D.position.set(q[0], p.y + q[1], q[2]); D.rotation.set(t * 1.6 + q[3], t + q[3], 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; };
};

/* ---------- Weltkarte ---------- */
PB.ORTE = { start: [0, 45], schrein: [30, 3], teich: [-28, 3], tor: [0, -53], hirsch: [0, -45] };
const WEG = [[[0, 52], [0, 44], [5, 30], [-1, 14], [3, 0], [-2, -16], [2, -30], [0, -55]], [[1, 6], [12, 7], [22, 3], [30, 3]], [[-1, 14], [-10, 12], [-17, 7]]];
const wegAbst = (x, z) => { let m = 99; for (const w of WEG) for (let i = 0; i < w.length - 1; i++) { const [a, b] = w[i], [c, d] = w[i + 1], ex = c - a, ez = d - b, t = Math.min(1, Math.max(0, ((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez))); m = Math.min(m, Math.hypot(x - a - ex * t, z - b - ez * t)); } return m + Math.sin(x * .9) * .25 + Math.cos(z * .8) * .25; };
PB.hoehe = (x, z) => {
  let h = 1.1 * Math.sin(x * .075 + 1) * Math.cos(z * .06) + .45 * Math.sin(x * .15 + z * .11) + .6;
  for (const [n, r] of [['schrein', 11], ['tor', 14], ['hirsch', 11]]) { const [a, b] = PB.ORTE[n]; h = lerp(h, .6, 1 - sstep(r * .55, r, Math.hypot(x - a, z - b))); }
  const t = Math.hypot(x + 28, z - 3); h = lerp(h, -.95, 1 - sstep(6, 13, t));
  const r = Math.hypot(x, z); return h + sstep(58, 84, r) * 15;
};
PB.boden = (x, z) => { const [a, b] = PB.ORTE.schrein, d = Math.hypot(x - a, z - b); return PB.hoehe(x, z) + .2 * (1 - sstep(4.35, 4.75, d)) + .25 * (1 - sstep(3.4, 3.7, d)); };
PB.baueWelt = () => {
  const s = new T.Scene(), W = { s, kreise: [], kronen: [], truhen: [] }, H = PB.hoehe, S = 190, N = 190; saat = 11;
  W.himmel = PB.himmel(s); W.sonne = PB.licht(s, 26);
  const cv = W.karte = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), px = v => (v + S / 2) / S * 1024;
  g.fillStyle = '#79c653'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1500; i++) { g.fillStyle = ['rgba(150,222,98,.28)', 'rgba(80,168,80,.25)', 'rgba(196,234,120,.2)', 'rgba(70,160,100,.18)'][i % 4]; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 6 + rnd() * 34, 5 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
  g.lineCap = g.lineJoin = 'round';
  for (const [f, w] of [['#69b04a', 25], ['#d3b57f', 19], ['#ecd6a3', 14]]) for (const wg of WEG) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); wg.forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.stroke(); }
  for (let i = 0; i < 900; i++) { const x = rnd() * 120 - 60, z = rnd() * 120 - 60, d = wegAbst(x, z); if (d < 1.2) { g.fillStyle = i % 2 ? 'rgba(255,240,205,.8)' : 'rgba(190,155,105,.55)'; g.beginPath(); g.ellipse(px(x), px(z), 1 + rnd() * 2.4, .8 + rnd() * 1.6, rnd() * 3, 0, 7); g.fill(); } }
  for (const [r, f] of [[13, '#a8cf74'], [11.4, '#ead9a6'], [9.4, '#7ecfe0'], [6, '#4aa8d8']]) { g.fillStyle = f; g.beginPath(); g.arc(px(-28), px(3), r / S * 1024, 0, 7); g.fill(); }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const bg = new T.PlaneGeometry(S, S, N, N); bg.rotateX(-Math.PI / 2); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); bg.computeVertexNormals();
  const boden = new T.Mesh(bg, PB.toon({ map: tex, rim: 0 })); boden.receiveShadow = true; s.add(boden);
  // Teich
  const wasser = new T.Mesh(new T.CircleGeometry(12.5, 48), new T.ShaderMaterial({ transparent: true, uniforms: { t: PB.uZeit }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t;float n(vec2 p){return sin(p.x+t*.6)*sin(p.y*1.3-t*.5)+sin(p.x*.7-p.y*1.1+t*.8)*.6;}
      void main(){float a=n(u*1.9)+n(u.yx*2.7+3.)*.6;vec3 c=mix(vec3(.10,.46,.72),vec3(.28,.75,.88),smoothstep(3.,11.,length(u)));c=mix(c,vec3(.85,.98,1.),smoothstep(1.15,1.2,a));c=mix(c,vec3(1.),smoothstep(.0,.1,length(u)-9.95-sin(atan(u.y,u.x)*9.+t)*.12)*.75);gl_FragColor=vec4(c,.88);\n#include <colorspace_fragment>\n}` }));
  wasser.rotation.x = -Math.PI / 2; wasser.position.set(-28, -.3, 3); s.add(wasser); W.kreise.push([-28, 3, 9.6]);
  const frei = (x, z, m = 2.6) => wegAbst(x, z) > m && Math.hypot(x + 28, z - 3) > 12.5 && Math.hypot(x - 30, z - 3) > 9 && Math.hypot(x, z + 48) > 11 && Math.hypot(x, z - 46) > 6;
  // Bäume
  const L = [], GR = ['#6cc24e', '#83cf52', '#58b257', '#9ad856'], RO = ['#ffb0cb', '#ff9fc0', '#ffc6d8'];
  const setz = (x, z, a, sk, f) => { L.push({ x, y: H(x, z) - .08, z, a, s: sk, r: rnd() * 6, f }); if (a !== 'busch') { W.kreise.push([x, z, .55 * sk]); W.kronen.push([x, H(x, z) + (a === 'zapfen' ? 2.4 : 3.4) * sk, z, (a === 'zapfen' ? 1.9 : 2.35) * sk + .25]); } else W.kronen.push([x, H(x, z) + .3, z, 1.05 * sk + .15]); };
  for (let i = 0; i < 900 && L.length < 72; i++) { const x = rnd() * 116 - 58, z = rnd() * 116 - 58; if (Math.hypot(x, z) > 58 || !frei(x, z, 4) || L.some(q => Math.hypot(q.x - x, q.z - z) < 5.4)) continue; const rosa = Math.hypot(x - 30, z - 3) < 21 || Math.hypot(x, z - 40) < 17 && rnd() < .5; const zz = !rosa && z < -12 && rnd() < .6; setz(x, z, zz ? 'zapfen' : rnd() < .5 ? 'rund' : 'breit', .9 + rnd() * .5, (rosa ? RO : zz ? ['#3f9a70', '#4cab78'] : GR)[rnd() * (zz ? 2 : 3) | 0]); }
  for (let i = 0; i < 88; i++) { const a = i / 88 * 6.283 + rnd() * .04, r = 63 + rnd() * 13; setz(Math.sin(a) * r, Math.cos(a) * r, rnd() < .5 ? 'zapfen' : 'fern', 1.3 + rnd() * .8, ['#4fa85c', '#3f9a70', '#6cba55'][i % 3]); }
  for (let i = 0, n = 0; i < 400 && n < 60; i++) { const x = rnd() * 110 - 55, z = rnd() * 110 - 55; if (!frei(x, z, 2.4)) continue; setz(x, z, 'busch', .8 + rnd() * .8, GR[n % 4]); n++; }
  PB.baeume(s, L);
  const ort = m => { const x = m ? m.x + (rnd() - .5) * 3 : rnd() * 124 - 62, z = m ? m.z + (rnd() - .5) * 3 : rnd() * 124 - 62; return Math.hypot(x, z) < 64 && wegAbst(x, z) > 1.5 && Math.hypot(x + 28, z - 3) > 11.6 && Math.hypot(x - 30, z - 3) > 5 ? { x, z, y: H(x, z) - .02 } : null; };
  PB.gras(s, 26000, () => ort()); PB.blumen(s, 900, ort);
  // Felsen
  const fels = PB.netz([prim(0, .25, 0, .7, .5, .6, '#a9b0c4', .06), prim(.4, .15, .3, .45, .38, .4, '#98a0b8', .06), prim(-.4, .2, -.2, .42, .45, .4, '#b5bccd', .06)], .1, (f, x, y, z, d, ny) => { const m = sstep(.55, .75, ny + Math.sin(x * 9) * .12); f[0] = lerp(f[0], .2, m); f[1] = lerp(f[1], .5, m); f[2] = lerp(f[2], .13, m); });
  const Fe = []; for (let i = 0; i < 300 && Fe.length < 26; i++) { const x = rnd() * 112 - 56, z = rnd() * 112 - 56; if (!frei(x, z)) continue; const q = .7 + rnd() * 1.3; Fe.push({ x, y: H(x, z) - .1, z, r: rnd() * 6, s: q }); W.kreise.push([x, z, .75 * q]); } inst(s, fels, '#fff', Fe, { kontur: .025, rim: .06 });

  /* Schrein des Seelenbunds */
  const sch = new T.Group(), [sx, sz] = PB.ORTE.schrein; sch.position.set(sx, H(sx, sz), sz); s.add(sch);
  const stufe = (r, h, y, f) => { const m = PB.teil(new T.CylinderGeometry(r, r + .15, h, 28), f); m.position.y = y; sch.add(m); }; stufe(4.4, .3, .05, '#c9cddd'); stufe(3.5, .3, .3, '#e4e6f0');
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52, x = Math.sin(a) * 3.9, z = Math.cos(a) * 3.9, m = PB.teil(new T.CylinderGeometry(.2, .28, 2.3, 7), '#dfe2ef'); m.position.set(x, 1.2, z); sch.add(m); const e = Object.values(PB.ELEMENTE)[i].f, k = PB.teil(new T.OctahedronGeometry(.3), e, .025, { emissive: e, emissiveIntensity: .45 }); k.position.set(x, 2.85, z); k.userData.k = i; sch.add(k); W.kreise.push([sx + x, sz + z, .4]); }
  const so = PB.teil(new T.CylinderGeometry(.55, .75, .7, 8), '#dfe2ef'); so.position.y = .8; sch.add(so); W.kreise.push([sx, sz, .95]);
  const herz = PB.teil(new T.OctahedronGeometry(.55), '#8fe6ff', .03, { emissive: '#4fc4ff', emissiveIntensity: .5 }); herz.position.y = 2; herz.scale.y = 1.45; sch.add(herz);
  /* Tor im Norden */
  const tor = new T.Group(), [tx, tz] = PB.ORTE.tor; tor.position.set(tx, H(tx, tz), tz); s.add(tor);
  for (const q of [-1, 1]) { const m = PB.teil(new T.CylinderGeometry(.42, .55, 6.4, 10), '#e2506a', .045); m.position.set(q * 2.7, 3.1, 0); tor.add(m); const f = PB.teil(new T.CylinderGeometry(.75, .85, .7, 10), '#4a4560', .045); f.position.set(q * 2.7, .2, 0); tor.add(f); W.kreise.push([tx + q * 2.7, tz, 1]); }
  for (const [w, h, y, f] of [[7.8, .5, 6.3, '#4a4560'], [7.2, .42, 5.85, '#e2506a'], [5.6, .38, 4.75, '#e2506a']]) { const m = PB.teil(new T.BoxGeometry(w, h, .7), f, .045); m.position.y = y; tor.add(m); }
  const portal = new T.Mesh(new T.PlaneGeometry(4.9, 4.7), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { t: PB.uZeit, auf: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,auf;void main(){float r=length(u),a=atan(u.y,u.x);float w=sin(a*3.+r*9.-t*2.)*.5+.5;w=smoothstep(.45,.55,w);vec3 d=mix(vec3(.10,.05,.24),vec3(.32,.17,.6),w),h=mix(vec3(.35,.8,1.),vec3(1.,.95,.75),w);gl_FragColor=vec4(mix(d,h,auf),.93);\n#include <colorspace_fragment>\n}` })); portal.position.y = 2.35; tor.add(portal); W.portal = portal; W.kreise.push([tx, tz, 2.2]);
  /* Truhen */
  for (const [x, z, was] of [[-13, 33, { honig: 2 }], [40, -14, { beere: 2, tau: 1 }], [-34, -20, { honig: 1, tau: 2 }], [17, -36, { beere: 3 }]]) {
    const G = new T.Group(), k = PB.teil(new T.BoxGeometry(1, .5, .7), '#b8743c', .025), d = PB.teil(new T.CylinderGeometry(.36, .36, 1.02, 12, 1, false, 0, Math.PI), '#d08a48', .025), b = PB.teil(new T.BoxGeometry(.2, .26, .08), '#ffd76a', .015), sc = new T.Group();
    d.rotation.z = Math.PI / 2; d.position.z = .35; sc.position.set(0, .5, -.35); sc.add(d); k.position.y = .25; b.position.set(0, .45, .38); G.add(k, sc, b); G.position.set(x, H(x, z), z); G.rotation.y = Math.atan2(-x, -z); s.add(G); W.truhen.push({ G, sc, was, x, z, offen: false }); W.kreise.push([x, z, .8]);
  }
  const blueten = PB.blueten(s);
  W.tick = (dt, pos) => { const t = PB.uZeit.value; W.himmel.position.set(pos.x, 0, pos.z); W.himmel.userData.tick(dt); blueten(dt, pos); W.sonne.position.set(pos.x + 14, pos.y + 26, pos.z + 18); W.sonne.target.position.copy(pos); herz.rotation.y = t * .9; herz.position.y = 2.1 + Math.sin(t * 1.6) * .14; sch.children.forEach(c => { if (c.userData.k !== undefined) { c.rotation.y = t + c.userData.k; c.position.y = 2.85 + Math.sin(t * 1.4 + c.userData.k) * .09; } }); for (const q of W.truhen) q.sc.rotation.x = lerp(q.sc.rotation.x, q.offen ? -1.7 : 0, Math.min(1, dt * 6)); };
  W.schieb = (p, r = .35) => { for (const [x, z, q] of W.kreise) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m && d > 1e-4) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } const d = Math.hypot(p.x, p.z); if (d > 59) { p.x *= 59 / d; p.z *= 59 / d; } p.y = PB.boden(p.x, p.z); };
  W.inKrone = (x, y, z) => W.kronen.some(([a, b, c, r]) => (x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < r * r);
  return W;
};

/* ---------- Kampfplatz ---------- */
PB.baueArena = abend => {
  const s = new T.Scene(); saat = abend ? 99 : 41; const hi = PB.himmel(s, abend), so = PB.licht(s, 13);
  if (abend) { so.color.set('#ffc9a0'); so.position.set(-14, 16, 16); s.children.find(c => c.isHemisphereLight).color.set('#d9c4ff'); }
  const H = (x, z) => sstep(9, 40, Math.hypot(x, z)) * 4 * (.6 + .4 * Math.sin(Math.atan2(x, z) * 5));
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = abend ? '#6fa86a' : '#79c653'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(150,222,98,.25)', 'rgba(70,150,80,.25)', 'rgba(196,234,120,.18)'][i % 3]; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 50, 8 + rnd() * 26, rnd() * 3, 0, 7); g.fill(); }
  const e = (r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.2832, q = r + Math.sin(a * 7) * 5 + Math.sin(a * 13) * 3; g.lineTo(512 + Math.sin(a) * q * 1.25, 512 + Math.cos(a) * q); } g.fill(); }; e(70, 'rgba(90,150,60,.6)'); e(62, '#dcc28c'); e(52, '#efdcab');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const bg = new T.PlaneGeometry(100, 100, 60, 60); bg.rotateX(-Math.PI / 2); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); bg.computeVertexNormals();
  const b = new T.Mesh(bg, PB.toon({ map: t, rim: 0 })); b.receiveShadow = true; s.add(b);
  const L = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd() * .1, r = 15 + rnd() * 17, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 6 && Math.abs(x) < 12) continue; const ro = !abend && i % 5 === 0; L.push({ x, z, y: H(x, z) - .1, a: abend ? 'zapfen' : i % 3 ? 'fern' : 'rund', s: 1 + rnd() * .7, r: rnd() * 6, f: abend ? ['#4c6fa0', '#5b5f9c', '#3f7a80'][i % 3] : ro ? '#ffb0cb' : ['#6cc24e', '#83cf52', '#58b257'][i % 3] }); }
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = 9 + rnd() * 6, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < 5) L.push({ x, z, y: H(x, z) - .05, a: 'busch', s: .8 + rnd() * .7, r: rnd() * 6, f: abend ? '#5f8f80' : '#83cf52' }); } PB.baeume(s, L);
  const ort = m => { const a = rnd() * 6.283, r = 5.2 + Math.sqrt(rnd()) * 21, x = m ? m.x + rnd() * 2 - 1 : Math.sin(a) * r * 1.2, z = m ? m.z + rnd() * 2 - 1 : Math.cos(a) * r; return Math.hypot(x / 1.25, z) > 6.2 ? { x, z, y: H(x, z) - .02 } : null; };
  PB.gras(s, 11000, () => ort()); PB.blumen(s, 260, ort); const bl = PB.blueten(s, 50, 10), nul = new T.Vector3();
  return { s, tick(dt) { hi.userData.tick(dt); bl(dt, nul); } };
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
  else g.arc(0, 0, 32, 0, 7);
  g.fill();
});
const ART = { Licht: 'stern', Schatten: 'ring', Feuer: 'flamme', Natur: 'blatt', Wasser: 'tropfen', Wind: 'bogen' };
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
