/* Pfotenbund – Formwerkstatt: aus Rezepten werden weiche, animierbare Anime-Figuren.
   Körper = verschmolzene Grundformen (SDF) → Netz (Surface Nets) → Skelett + Cel-Shading + Tuschekontur. */
(() => {
'use strict';
const T = THREE, PB = window.PB = globalThis.PB ||= {};
const uZeit = PB.uZeit = { value: 0 };
const sstep = PB.sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lerp = PB.lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Material ---------- */
const stufen = (() => {
  const n = 128, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / n; d[i] = 255 * (.12 + .4 * sstep(.44, .47, x) + .48 * sstep(.56, .59, x)); }
  const t = new T.DataTexture(d, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const SCHWARZ = PB.SCHWARZ = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); SCHWARZ.needsUpdate = true;
const U = PB.U = { uLK: { value: SCHWARZ }, uLKs: { value: new T.Vector2(1, 0) }, uZeit, uRausch: { value: null }, uWolk: { value: 0 }, uWolkF: { value: new T.Color('#8f9fd8') }, uNacht: { value: 0 }, uLampe: { value: new T.Vector4(0, -99, 0, 0) }, uDurch: { value: 0 }, uStoer: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -99, 0, .01)) } };
/* Anime-Schattierung mit gemalter Oberfläche, Sonnenkante und ziehenden Wolkenschatten.
   boden: Wiese/Wege bekommen feine Struktur · laub: Blätterkarten behalten runde Normalen · glanz: harter Lichtpunkt */
/* Was zwischen Kamera und Held steht, wird gerastert durchsichtig: Zylinder um die Blickachse */
const DURCH = `if(uDurch>.01){ vec3 ax=uLampe.xyz-cameraPosition; float al=length(ax); ax/=al; vec3 zu=vPW-cameraPosition; float tf=dot(zu,ax); if(tf<al-1.3){ float ab=length(zu-ax*tf),sicht=smoothstep(1.5,2.7,ab)+smoothstep(al-2.4,al-1.3,tf); sicht=mix(1.,sicht,uDurch); if(sicht<.98&&sicht<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.01) discard; } }`;
PB.toon = (o = {}) => {
  const { rim = .22, wind = 0, malen = .16, boden = 0, laub = 0, glanz = 0, figur = 0, ...rest } = o;
  const m = new T.MeshToonMaterial({ gradientMap: stufen, ...rest });
  m.onBeforeCompile = s => {
    s.uniforms.uRim = { value: rim }; s.uniforms.uWind = { value: wind }; s.uniforms.uMal = { value: malen }; s.uniforms.uGlanz = { value: glanz }; Object.assign(s.uniforms, U); if (figur) s.uniforms.uSch = m.userData.sch ||= { value: 0 };
    s.vertexShader = 'uniform float uWind,uZeit;varying vec3 vPW,vPO;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vPO=position;
      #ifdef USE_INSTANCING
        vec3 wp=instanceMatrix[3].xyz; float wk=uWind*max(0.,position.y);
        transformed.x+=sin(uZeit*1.7+wp.x*.35+wp.z*.22)*wk; transformed.z+=cos(uZeit*1.3+wp.z*.4)*wk*.6;
        ${laub ? 'float fl=sin(uZeit*3.1+position.x*5.+position.y*4.+wp.x)*.022; transformed+=vec3(fl,fl*.6,-fl);' : ''}
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      vPW=(modelMatrix*wq).xyz;`);
    s.fragmentShader = (figur ? 'uniform float uSch;' : '') + 'uniform sampler2D uLK;uniform vec2 uLKs;uniform vec4 uLampe;uniform float uDurch;uniform float uRim,uMal,uZeit,uWolk,uGlanz;uniform sampler2D uRausch;uniform vec3 uWolkF;varying vec3 vPW,vPO;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (figur || boden ? '' : DURCH)).replace('#include <map_fragment>', '#include <map_fragment>\n' + (boden ? `
      { float g1=texture2D(uRausch,vPW.xz*.31).g,g2=texture2D(uRausch,vPW.zx*.083+.3).r,g3=texture2D(uRausch,vPW.xz*.021).r;
        vec3 gk=diffuseColor.rgb*(.86+.17*smoothstep(.42,.58,g1)+.12*smoothstep(.46,.56,g2)); gk=mix(gk,gk*vec3(1.12,1.08,.82),smoothstep(.45,.7,g3)*.6); diffuseColor.rgb=mix(diffuseColor.rgb,gk,float(${boden})); }` : `
      { vec3 no=abs(cross(dFdx(vPO),dFdy(vPO))); no/=max(max(no.x,no.y),max(no.z,1e-9)); no*=no*no; no/=no.x+no.y+no.z; float st=texture2D(uRausch,vPO.xy*vec2(1.1,.8)+vPO.z*.13).g*no.z+texture2D(uRausch,vPO.zy*vec2(1.1,.8)+.37).g*no.x+texture2D(uRausch,vPO.xz*.62+.71).r*no.y; diffuseColor.rgb*=1.+(smoothstep(.36,.64,st)-.5)*uMal; }`))
      .replace('#include <color_fragment>', '#include <color_fragment>' + (figur ? `
      if(uSch>.5){ vec3 ak=vec3(.57735),q=diffuseColor.rgb*cos(2.5)+cross(ak,diffuseColor.rgb)*sin(2.5)+ak*dot(ak,diffuseColor.rgb)*(1.-cos(2.5)); float gr=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sa=gr-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)); diffuseColor.rgb=mix(gr*vec3(1.,.8,.42),max(q,0.)*1.12,smoothstep(.08,.3,sa)); }` : ''))
      .replace('#include <normal_fragment_begin>', laub ? 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;' : '#include <normal_fragment_begin>')
      .replace('#include <opaque_fragment>', `
      float rimF=1.-abs(dot(normalize(normal),normalize(vViewPosition))),seite=.35;
      #if NUM_DIR_LIGHTS > 0
        seite=.3+.95*max(0.,dot(normalize(normal),directionalLights[0].direction)*.6+.4);
        ${glanz ? 'vec3 hv=normalize(directionalLights[0].direction+normalize(vViewPosition)); outgoingLight+=directionalLights[0].color*smoothstep(.93,.96,dot(normalize(normal),hv))*uGlanz;' : ''}
      #endif
      outgoingLight+=diffuseColor.rgb*vec3(1.,.96,.88)*smoothstep(.56,.72,rimF)*uRim*2.*seite;
      ${figur ? 'if(uSch>.5){ float fu=texture2D(uRausch,vPO.xy*2.3+vPO.z).b,tw=sin(uZeit*3.+fu*60.+vPO.y*9.); outgoingLight+=vec3(1.5,1.25,.6)*smoothstep(.86,.96,fu)*smoothstep(.2,1.,tw)+diffuseColor.rgb*smoothstep(.5,.8,rimF)*.7; }' : ''}
      float ws=texture2D(uRausch,vPW.xz*.0065+vec2(uZeit*.0042,uZeit*.0026)).r; outgoingLight*=mix(vec3(1.),uWolkF,smoothstep(.55,.64,ws)*uWolk*${figur ? '.3' : '1.'});
      { float ld=distance(vPW,uLampe.xyz),lf=uLampe.w*(.55*smoothstep(7.5,1.2,ld)+.3*smoothstep(4.6,4.2,ld)+.22*smoothstep(7.4,7.,ld)); outgoingLight+=diffuseColor.rgb*vec3(1.08,.68,.34)*lf; }
      if(uLKs.y>.01){ vec2 lu=vec2(vPW.x,-vPW.z)*uLKs.x+.5; vec3 lk=texture2D(uLK,lu).rgb; float lh=smoothstep(8.5,2.6,vPW.y)*uLKs.y*${laub ? '.62' : boden ? '.9' : '1.05'};
        ${boden || laub ? '' : `const vec3 su=vec3(1.); float le=.7*uLKs.x,l0=dot(lk,su); vec2 lg=vec2(dot(texture2D(uLK,lu+vec2(le,0.)).rgb,su)-l0,l0-dot(texture2D(uLK,lu+vec2(0.,le)).rgb,su)); float ll=length(lg); vec3 nw=(vec4(normalize(normal),0.)*viewMatrix).xyz; lh*=mix(1.,smoothstep(-.35,.5,dot(nw.xz,lg/(ll+1e-4))+.35*nw.y)*1.25+.12,smoothstep(.004,.05,ll));`}
        outgoingLight+=(diffuseColor.rgb*.92+.035)*lk*lh; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `pb-toon${boden ? 'b' + boden : ''}${laub ? 'l' : ''}${glanz ? 'g' : ''}${figur ? 'f' : ''}`;
  return m;
};
PB.kontur = (dicke = .012, farbe = '#2b1d2e', wind = 0, figur = 0) => {
  const m = new T.MeshBasicMaterial({ color: farbe, side: T.BackSide });
  m.onBeforeCompile = s => {
    s.uniforms.uDicke = { value: dicke }; s.uniforms.uWind = { value: wind }; Object.assign(s.uniforms, U);
    if (!figur) { s.vertexShader = 'varying vec3 vPW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      vPW=(modelMatrix*wq).xyz;`); s.fragmentShader = 'uniform vec4 uLampe;uniform float uDurch;varying vec3 vPW;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(uDurch>.5&&distance(vPW,cameraPosition)<4.4) discard;\n' + DURCH); }
    s.vertexShader = 'uniform float uDicke,uWind,uZeit;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed+=normal*uDicke;
      #ifdef USE_INSTANCING
        vec3 wp=instanceMatrix[3].xyz; float wk=uWind*max(0.,position.y);
        transformed.x+=sin(uZeit*1.7+wp.x*.35+wp.z*.22)*wk; transformed.z+=cos(uZeit*1.3+wp.z*.4)*wk*.6;
      #endif`);
  };
  m.customProgramCacheKey = () => 'pb-kontur' + (figur ? 'f' : '');
  return m;
};
/* Einfache Requisite mit Kontur */
PB.teil = (geo, farbe, dicke = .025, o = {}) => {
  const g = new T.Group(), m = new T.Mesh(geo, PB.toon({ color: farbe, ...o }));
  m.castShadow = m.receiveShadow = true; g.add(m);
  if (dicke) g.add(new T.Mesh(geo, PB.kontur(dicke)));
  return g;
};

/* ---------- SDF ---------- */
function primD(p, x, y, z) {
  if (p.t === 0) {
    const a = (x - p.x) / p.sx, b = (y - p.y) / p.sy, c = (z - p.z) / p.sz;
    const k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-5) return -Math.min(p.sx, p.sy, p.sz);
    const k1 = Math.sqrt((a / p.sx) ** 2 + (b / p.sy) ** 2 + (c / p.sz) ** 2);
    return k0 * (k0 - 1) / k1;
  }
  const f = p.f, dx = x - p.x, dy = y - p.y, dz = (z - p.z) / f, ex = p.x2 - p.x, ey = p.y2 - p.y, ez = (p.z2 - p.z) / f;
  let h = (dx * ex + dy * ey + dz * ez) / (ex * ex + ey * ey + ez * ez); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const qx = dx - ex * h, qy = dy - ey * h, qz = dz - ez * h;
  return (Math.sqrt(qx * qx + qy * qy + qz * qz) - p.r - (p.r2 - p.r) * h) * Math.min(1, f);
}
function feld(prims, x, y, z) {
  let d = 1e9;
  for (let i = 0; i < prims.length; i++) {
    const p = prims[i], e = primD(p, x, y, z), k = p.k, m = d < e ? d : e, h = k - Math.abs(d - e);
    d = h > 0 ? m - h * h / k * .25 : m;
  }
  return d;
}
PB.netz = (prims, h, farbeAn, knochen, tau = .009) => {
  if (!knochen) h *= PB.grobBaum || 1;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const inc = (x, y, z, a, b, c) => { [[x, a], [y, b], [z, c]].forEach(([v, r], i) => { lo[i] = Math.min(lo[i], v - r); hi[i] = Math.max(hi[i], v + r); }); };
  for (const p of prims) p.t === 0 ? inc(p.x, p.y, p.z, p.sx, p.sy, p.sz) : (inc(p.x, p.y, p.z, p.r, p.r, p.r * p.f), inc(p.x2, p.y2, p.z2, p.r2, p.r2, p.r2 * p.f));
  const m = .07 + 2 * h; for (let i = 0; i < 3; i++) { lo[i] -= m; hi[i] += m; }
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const v = new Float32Array(nx * ny * nz), I = (x, y, z) => x + nx * (y + ny * z), B = 4, rad = B * h * .87 * 1.5 + .05, bnx = Math.ceil(nx / B), bny = Math.ceil(ny / B), Lnah = new Map(); let LP = prims;
  /* Nur Grundformen, die in diesem Würfel überhaupt mitreden können – Reihenfolge bleibt erhalten */
  const nahe = (i, j, l, x, y, z) => { const D = prims.map(p => primD(p, x, y, z)), m = Math.min(...D), g = Math.max(m, 0) + B * h * 2.2 + .16; LP = prims.filter((p, q) => D[q] < g + p.k); Lnah.set(i + bnx * (j + bny * l), LP); };
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const mx = lo[0] + (bx + 1.5) * h, my = lo[1] + (by + 1.5) * h, mz = lo[2] + (bz + 1.5) * h, c = feld(prims, mx, my, mz), weit = Math.abs(c) > rad;
    if (!weit) nahe(bx / B, by / B, bz / B, mx, my, mz);
    for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++)
      v[I(x, y, z)] = weit ? c : feld(LP, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
  }
  const idx = new Int32Array(v.length).fill(-1), pos = [], ind = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let mask = 0; for (let i = 0; i < 8; i++) { c[i] = v[I(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]; if (c[i] < 0) mask |= 1 << i; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) {
      const t = c[a] / (c[a] - c[b]);
      sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2, b >> 2, t); n++;
    }
    idx[I(x, y, z)] = pos.length / 3; pos.push(lo[0] + (x + sx / n) * h, lo[1] + (y + sy / n) * h, lo[2] + (z + sz / n) * h);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ind.push(a, b, c, a, c, d) : ind.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = v[I(x, y, z)] < 0;
    if (s !== v[I(x + 1, y, z)] < 0) quad(idx[I(x, y - 1, z - 1)], idx[I(x, y, z - 1)], idx[I(x, y, z)], idx[I(x, y - 1, z)], s);
    if (s !== v[I(x, y + 1, z)] < 0) quad(idx[I(x - 1, y, z - 1)], idx[I(x - 1, y, z)], idx[I(x, y, z)], idx[I(x, y, z - 1)], s);
    if (s !== v[I(x, y, z + 1)] < 0) quad(idx[I(x - 1, y - 1, z)], idx[I(x, y - 1, z)], idx[I(x, y, z)], idx[I(x - 1, y, z)], s);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), e = h * .6;
  const ds = new Float32Array(prims.length), bw = new Float32Array(knochen || 1);
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], PN = Lnah.get(((x - lo[0]) / h / B | 0) + bnx * (((y - lo[1]) / h / B | 0) + bny * ((z - lo[2]) / h / B | 0))) || prims;
    let a = feld(PN, x + e, y, z) - feld(PN, x - e, y, z), b = feld(PN, x, y + e, z) - feld(PN, x, y - e, z), g = feld(PN, x, y, z + e) - feld(PN, x, y, z - e);
    const l = Math.hypot(a, b, g) || 1; nor.set([a / l, b / l, g / l], i * 3);
    let dm = 1e9, nah = 0; const pn = PN.length; for (let j = 0; j < pn; j++) { ds[j] = primD(PN[j], x, y, z); if (ds[j] < dm) { dm = ds[j]; nah = j; } }
    let r = 0, gg = 0, bb = 0, s = 0; bw.fill(0);
    for (let j = 0; j < pn; j++) {
      const q = ds[j] - dm, w = Math.exp(-q / tau), c = PN[j].c; r += c.r * w; gg += c.g * w; bb += c.b * w; s += w;
      if (knochen) bw[PN[j].b] += Math.exp(-q / .035);
    }
    let dom = 0;
    if (knochen) {
      let sum = 0; const best = [0, 1, 2, 3];
      const ord = Array.from(bw.keys()).sort((p, q) => bw[q] - bw[p]).slice(0, 4); while (ord.length < 4) ord.push(0);
      ord.forEach((o, k) => { best[k] = bw.length > k ? bw[o] : 0; sum += best[k]; });
      ord.forEach((o, k) => { si[i * 4 + k] = o; sw[i * 4 + k] = best[k] / sum; }); dom = ord[0];
    }
    const f = [r / s, gg / s, bb / s]; farbeAn && farbeAn(f, x, y, z, dom, nor[i * 3 + 1], PN[nah]); col.set(f, i * 3);
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(col, 3));
  if (knochen) { G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
  G.setIndex(ind); return G;
};

/* ---------- Rezept-Sprache ---------- */
const F = PB.F = h => new T.Color(h);
PB.Rezept = class {
  constructor(o = {}) { this.kn = [['wurzel', null, 0, 0, 0]]; this.prims = []; this.farben = []; this.bilder = []; this.haare = []; this.kugeln = []; this.gang = 'huepf'; this.h = .036; this.gr = 1; Object.assign(this, o); }
  K(n, p, x, y, z) { this.kn.push([n, p, x, y, z]); if (n.endsWith('L')) this.kn.push([n.slice(0, -1) + 'R', p.endsWith('L') ? p.slice(0, -1) + 'R' : p, -x, y, z]); return this; }
  _p(o) { if (this.extra) o.extra = true; if (o.t === 1) { if (o.f < 1) { o.f = Math.max(o.f, .55); o.r = Math.max(o.r, .03); o.r2 = Math.max(o.r2, .028); } o.r2 = Math.max(o.r2, this.h * .7); } this.prims.push(o); return this; }
  E(b, c, x, y, z, sx, sy, sz, k = .08) { return this._p({ t: 0, bn: b, c: F(c), x, y, z, sx, sy, sz: sz ?? sx, k }); }
  C(b, c, x, y, z, r, x2, y2, z2, r2, k = .06, f = 1) { return this._p({ t: 1, bn: b, c: F(c), x, y, z, r, x2, y2, z2, r2, k, f }); }
  E2(b, c, x, ...r) { const s = b.endsWith('L') ? b.slice(0, -1) + 'R' : b; return this.E(b, c, x, ...r).E(s, c, -x, ...r); }
  C2(b, c, x, y, z, r, x2, ...q) { const s = b.endsWith('L') ? b.slice(0, -1) + 'R' : b; return this.C(b, c, x, y, z, r, x2, ...q).C(s, c, -x, y, z, r, -x2, ...q); }
  /* Farbfleck: Ellipsoid, weicher Rand; nur = nur auf Knochen */
  P(c, x, y, z, rx, ry, rz, w = .15, nur = null) { this.farben.push({ c: F(c), x, y, z, rx, ry, rz, w, nur }); return this; }
  P2(c, x, ...r) { return this.P(c, x, ...r).P(c, -x, ...r); }
  M(fn) { this.farben.push({ fn, immer: this.extra }); return this; }
  B(b, art, x, y, w, h, o = {}) { this.bilder.push({ b, art, x, y, w, h, ...o }); return this; }
  B2(b, art, x, y, w, h, o = {}) { return this.B(b, art, x, y, w, h, o).B(b, art, -x, y, w, h, { ...o, yaw: -(o.yaw || 0), dreh: -(o.dreh || 0), flip: true }); }
};

/* ---------- Gesichter (gemalt, auf den Körper projiziert) ---------- */
const texCache = new Map();
function bild(key, w, h, malen) {
  if (!texCache.has(key)) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t);
  }
  return texCache.get(key);
}
PB.bild = bild;
const misch = (a, b, t) => '#' + F(a).lerp(F(b), t).getHexString();
const auge = (f, zu, lid, stil) => bild('a' + f + zu + lid + stil, 256, 256, g => {
  g.lineCap = g.lineJoin = 'round';
  if (zu) {
    g.strokeStyle = lid; g.lineWidth = 17; g.beginPath();
    if (zu === 'froh') { g.moveTo(42, 160); g.quadraticCurveTo(128, 62, 214, 160); }
    else if (zu === 'ko') { g.moveTo(60, 80); g.lineTo(196, 176); g.moveTo(196, 80); g.lineTo(60, 176); }
    else { g.moveTo(40, 130); g.quadraticCurveTo(128, 196, 216, 130); }
    g.stroke(); return;
  }
  const form = () => { g.beginPath(); g.moveTo(24, 128); g.bezierCurveTo(40, 34, 190, 14, 228, 104); g.bezierCurveTo(238, 190, 178, 240, 124, 238); g.bezierCurveTo(64, 236, 26, 196, 24, 128); g.closePath(); };
  form(); g.fillStyle = '#fffaf4'; g.fill(); g.save(); form(); g.clip();
  const v = g.createLinearGradient(0, 40, 0, 235); v.addColorStop(0, misch(f, '#0a0820', .78)); v.addColorStop(.45, f); v.addColorStop(1, misch(f, '#ffffff', .55));
  g.fillStyle = v; g.beginPath(); g.ellipse(128, 136, 88, 104, 0, 0, 7); g.fill();
  g.strokeStyle = misch(f, '#0a0820', .72); g.lineWidth = 9; g.stroke();
  g.fillStyle = '#120d1c'; g.beginPath(); stil === 'schlitz' ? g.ellipse(128, 132, 30, 62, 0, 0, 7) : g.ellipse(128, 132, 44, 54, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(20,10,40,.32)'; g.beginPath(); g.ellipse(128, 26, 130, 52, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(88, 92, 29, 34, -.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(168, 186, 14, 16, 0, 0, 7); g.fill(); g.globalAlpha = .55; g.beginPath(); g.ellipse(100, 200, 26, 9, .2, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#1a1020'; g.lineWidth = 20; g.beginPath(); g.moveTo(22, 122); g.bezierCurveTo(44, 34, 186, 14, 230, 100); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(214, 72); g.lineTo(248, 62); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(230, 100); g.bezierCurveTo(238, 190, 178, 240, 124, 238); g.bezierCurveTo(64, 236, 26, 196, 24, 122); g.stroke();
  if (stil === 'boese') { g.strokeStyle = '#1a1020'; g.lineWidth = 44; g.beginPath(); g.moveTo(10, 92); g.lineTo(240, 20); g.stroke(); }
});
const schnauze = (nase, strich, art) => bild('s' + nase + strich + art, 256, 200, g => {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = strich; g.lineWidth = 9;
  if (art === 'mund') { g.fillStyle = '#7c2b3c'; g.beginPath(); g.moveTo(70, 60); g.quadraticCurveTo(128, 82, 186, 60); g.quadraticCurveTo(170, 158, 128, 158); g.quadraticCurveTo(86, 158, 70, 60); g.fill(); g.stroke(); g.fillStyle = '#ff8c94'; g.beginPath(); g.ellipse(128, 138, 26, 14, 0, 0, 7); g.fill(); return; }
  if (art === 'strich') { g.beginPath(); g.moveTo(88, 84); g.quadraticCurveTo(128, 122, 168, 84); g.stroke(); return; }
  g.beginPath(); g.moveTo(128, 70); g.lineTo(128, 104); g.moveTo(66, 104); g.quadraticCurveTo(96, 146, 128, 104); g.quadraticCurveTo(160, 146, 190, 104); g.stroke();
  g.fillStyle = nase; g.beginPath(); g.moveTo(94, 38); g.quadraticCurveTo(128, 24, 162, 38); g.quadraticCurveTo(164, 62, 128, 80); g.quadraticCurveTo(92, 62, 94, 38); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(114, 42, 12, 5, -.2, 0, 7); g.fill();
});
const roete = bild('rot', 64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,110,120,.6)'); r.addColorStop(1, 'rgba(255,110,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const zeichen = f => bild('z' + f, 128, 128, g => { g.translate(64, 64); g.fillStyle = f; g.shadowColor = '#fff'; g.shadowBlur = 14; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 15 : 46; g.lineTo(Math.sin(i * Math.PI / 4) * r, -Math.cos(i * Math.PI / 4) * r); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); });

function decalGeo(R, d, kp) {
  const n = 9, yaw = d.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), cd = Math.cos(d.dreh || 0), sd = Math.sin(d.dreh || 0), P = [], U = [], ind = [], PR = R.prims.filter(p => p.bn === d.b);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = i / n - .5, w = j / n - .5, a = (u * cd - w * sd * d.h / d.w) * d.w, b = (u * sd * d.w / d.h + w * cd) * d.h;
    const rx = d.x + a, ry = d.y + b; let t = 1.6, hit = false, x, z;
    for (let s = 0; s < 70; s++) { x = kp[0] + rx * cs + t * sn; z = kp[2] - rx * sn + t * cs; const f = feld(PR, x, ry, z); if (f < .0015) { hit = true; break; } t -= f * .8; if (t < -.4) break; }
    if (!hit) { t = .05; x = kp[0] + rx * cs + t * sn; z = kp[2] - rx * sn + t * cs; }
    const o = d.off || .008; P.push(x + sn * o - kp[0], ry - kp[1], z + cs * o - kp[2]); U.push(d.flip ? 1 - i / n : i / n, j / n);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, b, c + 1, a, c + 1, c); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(ind); return G;
}

/* ---------- Figur ---------- */
const geoCache = new Map();
PB.Figur = class {
  constructor(R, key) {
    this.R = R; const map = this.map = {}; R.kn.forEach((k, i) => map[k[0]] = i);
    let c = key && geoCache.get(key);
    if (!c) {
      R.prims.forEach(p => { p.b = map[p.bn]; if (p.b === undefined) throw Error('Knochen fehlt: ' + p.bn); });
      const male = (f, x, y, z, dom, ny, pr) => {
        const kn = R.kn[dom][0];
        for (const q of R.farben) {
          if (pr.extra && !q.immer) continue;
          if (q.fn) { q.fn(f, x, y, z, kn, ny); continue; }
          if (q.nur && !kn.startsWith(q.nur)) continue;
          const d = Math.sqrt(((x - q.x) / q.rx) ** 2 + ((y - q.y) / q.ry) ** 2 + ((z - q.z) / q.rz) ** 2), w = 1 - sstep(1 - q.w, 1 + q.w, d);
          if (w > 0) { f[0] = lerp(f[0], q.c.r, w); f[1] = lerp(f[1], q.c.g, w); f[2] = lerp(f[2], q.c.b, w); }
        }
      };
      c = { geo: PB.netz(R.prims, R.h * (PB.grob || 1), male, R.kn.length, R.tau), dec: R.bilder.map(d => decalGeo(R, d, R.kn[map[d.b]].slice(2))) };
      if (key) geoCache.set(key, c);
    }
    this.bones = R.kn.map(([n, p, x, y, z]) => { const b = new T.Bone(); b.name = n; const q = p ? R.kn[map[p]] : [0, 0, 0, 0, 0]; b.position.set(x - q[2], y - q[3], z - q[4]); b.userData.p0 = b.position.clone(); return b; });
    R.kn.forEach(([, p], i) => p && this.bones[map[p]].add(this.bones[i]));
    this.g = new T.Group(); this.k = n => this.bones[map[n]];
    this.innen = new T.Group(); this.g.add(this.innen); this.innen.add(this.bones[0]); this.innen.scale.setScalar(R.gr);
    this.innen.updateMatrixWorld(true);
    const sk = new T.Skeleton(this.bones); this.mat = PB.toon({ vertexColors: true, figur: 1, rim: .26, malen: .05 });
    const m = new T.SkinnedMesh(c.geo, this.mat), k = new T.SkinnedMesh(c.geo, PB.kontur(R.dicke || .011, R.linie || '#2b1d2e', 0, 1));
    m.castShadow = m.receiveShadow = true;
    for (const q of [m, k]) { q.frustumCulled = false; this.innen.add(q); q.bind(sk, new T.Matrix4()); q.bindMode = 'attached'; }
    // Netz liegt im selben Raum wie das Skelett → Bindung über die Gruppenmatrix
    m.updateMatrixWorld(true); k.updateMatrixWorld(true); sk.calculateInverses(); m.bind(sk, m.matrixWorld); k.bind(sk, k.matrixWorld);
    this.augen = [];
    R.bilder.forEach((d, i) => {
      const map = d.art === 'auge' ? auge(d.f, '', d.lid || '#1a1020', d.stil || '') : d.art === 'rot' ? roete : d.art === 'zeichen' ? zeichen(d.f) : schnauze(d.f || '#d9848a', d.strich || '#2b1d2e', d.form || 'nase');
      const e = new T.Mesh(c.dec[i], new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide }));
      e.renderOrder = 2; this.k(d.b).add(e);
      if (d.art === 'auge') this.augen.push({ e, d });
    });
    for (const h of R.haare) { // Schnurrhaare
      const a = new T.Vector3(...h.a), b = new T.Vector3(...h.b), q = R.kn[map[h.k]], z = new T.Mesh(new T.CylinderGeometry(.0015, .0045, 1, 4), new T.MeshBasicMaterial({ color: h.c || '#fff8ee' }));
      z.position.copy(a).add(b).multiplyScalar(.5).sub(new T.Vector3(q[2], q[3], q[4])); z.scale.y = a.distanceTo(b); z.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); this.k(h.k).add(z);
    }
    for (const q of R.kugeln) { const p = R.kn[map[q.k]], o = PB.teil(new T.SphereGeometry(q.r, 16, 12), q.c, .007); o.position.set(q.p[0] - p[2], q.p[1] - p[3], q.p[2] - p[4]); this.k(q.k).add(o); const s = new T.Mesh(new T.SphereGeometry(q.r * .3, 8, 6), new T.MeshBasicMaterial({ color: '#4a2a2a' })); s.position.set(0, -q.r * .35, q.r * .85); o.add(s); }
    this.t = Math.random() * 9; this.zust = 'ruhe'; this.zt = 0; this.tempo = 0; this.blinz = 1 + Math.random() * 3; this.blitz = 0; this.auge('');
  }
  auge(z) { if (this.az === z) return; this.az = z; for (const { e, d } of this.augen) e.material.map = auge(d.f, z, z ? (d.lid || '#1a1020') : '#1a1020', d.stil || ''); }
  weg() { this.g.removeFromParent(); this.mat.dispose(); this.innen.children.forEach(m => m.material?.dispose()); }
  schiller(v) { (this.mat.userData.sch ||= { value: 0 }).value = v ? 1 : 0; return this; }
  setze(z) { if (this.zust !== z) { this.zust = z; this.zt = 0; } }
  dreh(n, x = 0, y = 0, z = 0) { const i = this.map[n]; if (i !== undefined) this.bones[i].rotation.set(x, y, z); }
  tick(dt) {
    const t = this.t += dt, zt = this.zt += dt, R = this.R, W = this.bones[0], s = Math.sin, z = this.zust, S = this.tempo;
    this.blinz -= dt; const zu = z === 'ko' ? 'ko' : z === 'sieg' ? 'froh' : z === 'schlaf' || this.blinz < .13 ? 'zu' : ''; if (this.blinz < 0) this.blinz = 1.6 + Math.random() * 3.4; this.auge(zu);
    this.blitz = Math.max(0, this.blitz - dt * 4); this.mat.emissive.setRGB(this.blitz, this.blitz, this.blitz);
    let y = 0, sq = 1 + s(t * 2.4) * .014, rx = 0, rz = 0, pz = 0, ry = 0; const f = Math.min(1, S / 2.2), g = t * (R.schritt || 10) * (1 + S * .05);
    if (R.gang === 'vier') {
      const a = f * .75; this.dreh('beinVL', s(g) * a); this.dreh('beinHR', s(g + .4) * a); this.dreh('beinVR', -s(g) * a); this.dreh('beinHL', -s(g + .4) * a);
      y = Math.abs(s(g)) * .05 * f; this.dreh('brust', s(g * 2) * .04 * f, 0, s(g) * .03 * f); this.dreh('kopf', s(t * 1.1) * .04 - f * .04, s(t * .6) * .16 * (1 - f), s(t * .9) * .05);
      const w = z === 'sieg' ? 7 : 2.1; this.dreh('schw1', s(t * 1.3) * .08, s(t * w) * .22, 0); this.dreh('schw2', 0, s(t * w - .8) * .28, 0); this.dreh('schw3', s(t * w * .7) * .12, s(t * w - 1.6) * .34, 0);
      const o = s(t * 1.9) > .97 ? .22 : 0; this.dreh('ohrL', 0, 0, -o); this.dreh('ohrR', 0, 0, o * .5);
    } else if (R.gang === 'zwei') {
      this.dreh('beinL', s(g) * f * .85); this.dreh('beinR', -s(g) * f * .85); this.dreh('armL', -s(g) * f * .8, 0, .1 + s(t * 2) * .03); this.dreh('armR', s(g) * f * .8, 0, -.1 - s(t * 2) * .03);
      y = Math.abs(s(g)) * .05 * f; this.dreh('brust', f * .12, s(g) * .1 * f, 0); this.dreh('kopf', s(t * 1.2) * .03 - f * .08, s(t * .5) * .12 * (1 - f), s(t * .8) * .03);
      this.dreh('schw1', 0, s(t * 2) * .2); this.dreh('schw2', 0, s(t * 2 - .8) * .3); const fl = s(t * (z === 'ruhe' ? 3 : 9)) * .3; this.dreh('flL', 0, fl, .1 + fl * .5); this.dreh('flR', 0, -fl, -.1 - fl * .5);
    } else if (R.gang === 'schweb') {
      y = (R.tief ? .02 : .22) + s(t * 1.8) * .09; sq = 1 + s(t * 3.6) * .045; rx = f * .2;
      for (let i = 0; i < 8; i++) this.dreh('ar' + i, s(t * 2.6 + i) * .22, 0, s(t * 2.2 + i * 1.7) * .22);
      const fl = s(t * 11) * .75; this.dreh('flL', 0, .2, fl * .8); this.dreh('flR', 0, -.2, -fl * .8);
    } else {
      const h = Math.abs(s(g * .5)); y = h * .24 * f; sq = 1 + s(t * 2.6) * .025 + (h - .4) * .16 * f; this.dreh('kopf', s(t * 1.3) * .05, 0, s(t * 1.7) * .06);
      this.dreh('beinL', s(g) * f * .5); this.dreh('beinR', -s(g) * f * .5); this.dreh('armL', 0, 0, s(t * 3) * .2); this.dreh('armR', 0, 0, -s(t * 3) * .2);
    }
    if (z === 'angriff') { const p = Math.min(1, zt / .5), a = s(p * Math.PI); y += a * .38; rx = p < .35 ? -.32 * p / .35 : .5 * a; this.dreh('beinVL', -1.3 * a); this.dreh('beinVR', -.8 * a); this.dreh('armR', -2.6 * a); this.dreh('armL', -1.6 * a); if (p >= 1) this.setze('ruhe'); }
    else if (z === 'zauber') { const p = Math.min(1, zt / .8), a = s(p * Math.PI); y += a * .16; sq += a * .09; this.dreh('kopf', -.42 * a); this.dreh('armL', -2.4 * a, 0, .5 * a); this.dreh('armR', -2.4 * a, 0, -.5 * a); if (p >= 1) this.setze('ruhe'); }
    else if (z === 'treffer') { const p = Math.min(1, zt / .4), a = 1 - p; pz = -.22 * s(p * Math.PI); rx = -.34 * a; rz = s(zt * 50) * .09 * a; if (p >= 1) this.setze('ruhe'); }
    else if (z === 'ko') { const p = Math.min(1, zt / .5); rz = 1.45 * p * p; y = .16 * p + s(p * Math.PI) * .2; if (R.gang === 'schweb') y = .25; }
    else if (z === 'schlaf') { this.dreh('kopf', .4, 0, .12); sq = .95 + s(t * 1.4) * .03; }
    else if (z === 'sitz') { y = this.sitzH ?? .07; this.dreh('beinL', -1.32, .16); this.dreh('beinR', -1.32, -.16); this.dreh('armL', -.55, 0, -.06); this.dreh('armR', -.55, 0, .06); this.dreh('brust', s(t * 1.3) * .03 + .04); }
    else if (z === 'reit') { y = this.sitzH ?? .5; this.dreh('beinL', -.95, 0, .62); this.dreh('beinR', -.95, 0, -.62); this.dreh('armL', -.8 - f * .15, 0, -.18); this.dreh('armR', -.8 - f * .15, 0, .18); this.dreh('brust', .06 + f * .14); rx = 0; }
    else if (z === 'friss') { const a = Math.min(1, zt * 2); this.dreh('kopf', (.55 + s(t * 9) * .1) * a, s(t * .8) * .2); rx = R.gang === 'vier' ? .06 * a : .14 * a; sq += s(t * 9) * .012; }
    else if (z === 'arbeit') { const p = zt / 1.05 % 1, a = p < .62 ? s(p / .62 * 1.5708) : 1 - s((p - .62) / .16 * 1.5708) * (p < .78) - (p >= .78); this.dreh('armR', -.75 - 1.7 * a, 0, -.1); this.dreh('armL', -.85 - .5 * a, 0, -.12); this.dreh('brust', .3 - .3 * a, -.18 * a); this.dreh('kopf', .16 - .1 * a); }
    else if (z === 'halt') { this.dreh('armR', -1.05 + s(t * 1.1) * .05, 0, .1); this.dreh('armL', -.95 + s(t * 1.1) * .05, 0, -.14); this.dreh('kopf', .1, s(t * .5) * .14); }
    else if (z === 'musik') { this.dreh('armL', -1.0, 0, -.42); this.dreh('armR', -.85 + s(t * 9) * .16, 0, .3); this.dreh('kopf', s(t * 4.2) * .07, s(t * 2.1) * .12, s(t * 2.1) * .1); rz = s(t * 2.1) * .05; y += Math.abs(s(t * 4.2)) * .025; }
    else if (z === 'tanz') { const h = Math.abs(s(zt * 4.6)); y += h * .17; ry = s(zt * 1.15) * 2.6; this.dreh('armL', -1.5 - s(zt * 4.6) * 1.2, 0, .35); this.dreh('armR', -1.5 + s(zt * 4.6) * 1.2, 0, -.35); this.dreh('beinL', s(zt * 4.6) * .5); this.dreh('beinR', -s(zt * 4.6) * .5); }
    else if (z === 'zeig') { this.dreh('armR', -1.55 + s(t * 2.3) * .22, 0, -.12 + s(t * 1.7) * .12); this.dreh('armL', -.2, 0, .14); }
    else if (z === 'sieg') { y += Math.abs(s(zt * 6.5)) * .24; ry = s(zt * 3.2) * .3; this.dreh('armL', -2.7, 0, .3); this.dreh('armR', -2.7, 0, -.3); }
    W.position.set(0, y, pz); W.rotation.set(rx, ry, rz); W.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  }
};
})();
