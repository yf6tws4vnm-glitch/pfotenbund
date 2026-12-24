/* Pawbound – Weite: beleuchtete Wolken, Dunst und Bodennebel, Polarlicht, Bodenrelief, behauene Felsen, Schnee und Asche auf allem */
(() => {
'use strict';
const T = THREE, PB = window.PB, U = PB.U, { sstep, lerp, F } = PB;
const wuerfel = s => () => (s = s * 16807 % 2147483647) / 2147483647;

/* ---------- Luft: Dunst leuchtet zur Sonne hin, in Senken liegt Nebel. Gilt für jedes Material mit Nebel ----------
   Die Werte sind einfache Objekte, damit three.js sie nicht je Material kopiert, sondern alle dieselben lesen */
const LUFT = PB.luft = { st: { x: 0, y: 0, z: 1, w: 0 }, f: { x: 0, y: 0, z: 0 }, r: { x: 0, y: 1, z: 0 } };
{ const neu = { uDunst: { value: LUFT.st }, uDunstF: { value: LUFT.f }, uDunstR: { value: LUFT.r } }; Object.assign(T.UniformsLib.fog, neu); for (const k in T.ShaderLib) if (T.ShaderLib[k].uniforms?.fogColor) Object.assign(T.ShaderLib[k].uniforms, neu);
  const C = T.ShaderChunk, ein = (n, a, b) => { if (C[n].includes(a)) C[n] = C[n].replace(a, b); };
  ein('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogW;');
  ein('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z; vFogW = mvPosition.xyz * mat3( viewMatrix );');
  ein('fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogW;uniform vec4 uDunst;uniform vec3 uDunstF,uDunstR;');
  ein('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
    vec3 fgW = cameraPosition + vFogW; float fgS = max( dot( normalize( vFogW ), uDunstR ), 0. ), fgB = sin( fgW.x * .13 + uDunst.w * .23 ) * sin( fgW.z * .11 - uDunst.w * .17 );
    float fgN = uDunst.x * ( .78 + .5 * fgB ) * ( 1. - smoothstep( uDunst.y, uDunst.z + fgB * .5, fgW.y ) ) * smoothstep( 5., 34., vFogDepth );
    fogFactor = 1. - ( 1. - fogFactor ) * ( 1. - clamp( fgN, 0., .9 ) );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor + uDunstF * ( pow( fgS, 7. ) * .6 + fgS * fgS * .12 ), fogFactor );`); }

/* ---------- Bodenrelief: Steinchen, Schollen, Mulden. RG = Neigung, B = Stein, A = Vertiefung ---------- */
{ const n = 256, N = n * n, H = new Float32Array(N), M = new Float32Array(N), z = wuerfel(90210), d = new Uint8Array(N * 4), w = v => (v + n) % n;
  const lage = f => { const G = Float32Array.from({ length: f * f }, z); return (x, y) => { const a = x / n * f, b = y / n * f, i = a | 0, j = b | 0, u = sstep(0, 1, a - i), v = sstep(0, 1, b - j), g = (p, q) => G[(q % f) * f + p % f]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; }, A = [lage(9), lage(22), lage(52)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = A[0](x, y) * .5 + A[1](x, y) * .3 + A[2](x, y) * .16;
  for (let i = 0; i < 170; i++) { const cx = z() * n, cy = z() * n, r = 1.8 + z() ** 4 * 8, q = .62 + z() * .38, a = z() * 3.14, c = Math.cos(a), s = Math.sin(a), he = .5 + z() * .5, R = Math.ceil(r); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const p = (u * c + v * s) / r, k = (v * c - u * s) / (r * q), e = (p * p + k * k) * (1 + .22 * Math.sin(Math.atan2(k, p) * 3 + i) + .14 * Math.sin(Math.atan2(k, p) * 5 + i * 2)); if (e > 1) continue; const i2 = w((cy | 0) + v) * n + w((cx | 0) + u), h = .45 + Math.sqrt(1 - e) * r * .055; if (h > H[i2]) { H[i2] = h; M[i2] = he; } } }
  const B = new Float32Array(N), K = new Float32Array(N), r = 5; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -r; k <= r; k++) s += H[y * n + w(x + k)]; K[y * n + x] = s / (2 * r + 1); } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -r; k <= r; k++) s += K[w(y + k) * n + x]; B[y * n + x] = s / (2 * r + 1); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, sx = H[y * n + w(x + 1)] - H[y * n + w(x - 1)], sy = H[w(y + 1) * n + x] - H[w(y - 1) * n + x], c = v => Math.max(0, Math.min(255, v * 255)); d[i * 4] = c(.5 + sx * 2.1); d[i * 4 + 1] = c(.5 + sy * 2.1); d[i * 4 + 2] = c(M[i]); d[i * 4 + 3] = c(.5 + (H[i] - B[i]) * 2.6); }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; U.uRelief.value = t; }

/* ---------- Was auf allem liegt: Schnee, Asche, Ruß, Moos. [Farbe, Menge, Funkeln, Bodenrelief] ---------- */
const AUF = { frost: ['#e8f0fc', 1, 1, .55], ofen: ['#b4c0d2', .95, .7, .6], glut: ['#4a3834', .55, 0, 1.25], rost: ['#2a2422', .6, 0, 1.2], schlacke: ['#2e2624', .6, 0, 1.2], wiese: ['#4a5a28', .42, 0, 1], dorf: ['#566030', .34, 0, 1], hafen: ['#4a5634', .3, 0, 1], kielholm: ['#4c5a3c', .4, 0, 1], koralle: ['#a89a78', .3, .25, .8], unterlinden: ['#3a5a4a', .4, 0, 1], sterne: ['#6a5cae', .25, .6, .9], halle: ['#4a4650', .3, 0, 1] };
PB.auflage = id => { const [f, m, g, r] = AUF[id] || ['#000000', 0, 0, 1], c = F(f); U.uAuf.value.set(c.r, c.g, c.b, m); U.uGlitz.value = g; U.uRel.value = r; };

/* ---------- Wolkendecke: eine Kuppel, ihr Licht kommt aus der Richtung der Sonne oder des Mondes ---------- */
const DECKE = { hafen: .52, wiese: .6, dorf: .5, glut: .5, koralle: .56, frost: .56, sterne: .34, rost: .72, ofen: .7, kielholm: .62, schlacke: .66, unterlinden: .6, halle: .5 };
PB.wolkendecke = (id, boss) => {
  const u = { w: { value: F('#888') }, dk: { value: F('#333') }, sf: { value: F('#fff') }, mo: { value: 0 }, nf: { value: F('#888') }, so: { value: new T.Vector3(.4, .7, .5) }, de: { value: DECKE[id] ?? .5 }, bl: { value: 0 }, uZeit: PB.uZeit, uRausch: U.uRausch };
  const m = new T.Mesh(new T.SphereGeometry(392, 40, 14, 0, Math.PI * 2, 0, Math.PI * .505), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 w,dk,sf,nf,so;uniform float de,bl,mo,uZeit;uniform sampler2D uRausch;
      float D(vec2 p){float a=texture2D(uRausch,p*.043+uZeit*vec2(.0009,.0005)).r,b=texture2D(uRausch,p.yx*.113-uZeit*vec2(.0007,.0011)).r,z=texture2D(uRausch,p*.21+b*.12+uZeit*.001).b,f=texture2D(uRausch,p*.52+a*.3).r;return a*.72+b*.3+(.42-z)*.13+(f-.5)*.17;}
      void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec2 p=d.xz/(h+.17)*3.1;float n=D(p),t=mix(.72,.36,de),k=smoothstep(t,t+.085,n),al=k*smoothstep(.015,.15,h);if(al<.004)discard;
      vec2 e=so.xz/(max(so.y,.08)+.17)*3.1-p;e*=.85/(length(e)+.4);float n2=D(p+e),li=clamp(.5+(n-n2)*4.6,0.,1.),kern=smoothstep(t,t+.27,n),l=max(dot(d,normalize(so)),0.);li=mix(li,smoothstep(.4,.5,li)*.5+smoothstep(.6,.7,li)*.5,.5);
      vec3 c=mix(dk,w,clamp(li*.82+(1.-kern)*.3,0.,1.));c+=sf*((1.-kern)*pow(l,7.)*.85+li*pow(l,3.)*.2+li*.05);c+=vec3(.62,.74,1.15)*bl*(.25+.9*smoothstep(.45,.7,texture2D(uRausch,p*.05+.4).r));
      al*=1.-mo*.82*smoothstep(.974,.994,l); /* vor dem Mond werden Wolken zu Schleiern */ c=mix(nf,c,smoothstep(.02,.27,h));gl_FragColor=vec4(c,al*.97);\n#include <colorspace_fragment>\n}` }));
  m.renderOrder = -8.55; m.frustumCulled = false; const g = DECKE[id] ?? .5, a = new T.Color();
  m.userData.stimmung = (S, dir, nz, re) => { u.w.value.copy(S.wolken).multiplyScalar(1.45 - nz * .2); u.dk.value.copy(S.wolken).multiplyScalar(.36).lerp(a.copy(S.himmel[0]), .3); u.sf.value.copy(S.sonne).multiplyScalar(nz ? lerp(1, .5, nz) : 1); u.nf.value.copy(S.nebel).lerp(S.himmel[2], .45); u.so.value.copy(dir); u.mo.value = nz; u.de.value = lerp(g, .92, re || 0); if (boss) u.de.value = .74; };
  m.onBeforeRender = () => { u.bl.value = PB.optik?.blitz || 0; };
  return m;
};
/* Dunst je Tageszeit: Morgen und Abend dicht, mittags dünn, bei Regen zäh */
PB.dunst = (S, dir, nz, re, boss) => { const s = LUFT.st, ab = S.t.abend; s.x = boss ? .3 : Math.min(.85, .34 + ab * .2 + nz * .2 + (re || 0) * .22); s.y = -1; s.z = 3.4 + nz * .6; s.w = PB.uZeit.value % 1e4; const k = lerp(.42, .7, ab) * (1 - nz * .72) * (1 - (re || 0) * .5); LUFT.f.x = S.sonne.r * k; LUFT.f.y = S.sonne.g * k; LUFT.f.z = S.sonne.b * k; LUFT.r.x = dir.x; LUFT.r.y = dir.y; LUFT.r.z = dir.z; };

/* ---------- Polarlicht: gefaltete Vorhänge mit stehenden Strahlen, unten grün, oben violett ---------- */
PB.polarlicht = W => { for (const [i, w, h, b] of [[0, -.35, .62, 1], [1, .5, .8, .8], [2, -1.5, .7, .8], [3, 1.75, .66, .75], [4, 3, .72, .8]]) {
  const g = new T.PlaneGeometry(330, 120, 110, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.sin(x * .023 + i * 2) * 36 + Math.sin(x * .061 + i) * 11); }
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: PB.uZeit, n: U.uNacht, r: U.uRausch, i: { value: i }, b: { value: b } }, vertexShader: 'varying vec2 u;uniform float t,i;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.03+t*.2+i)*13.+sin(p.x*.09-t*.31)*3.5;p.y+=sin(p.x*.017-t*.15+i*2.)*10.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,n,i,b;uniform sampler2D r;void main(){float y=clamp(u.y,0.,1.),s=texture2D(r,vec2(u.x*1.6+t*.005+i*.3,t*.003+i*.17)).r,q=texture2D(r,vec2(u.x*7.-t*.011,.5+i*.2)).r,f=texture2D(r,vec2(u.x*21.+t*.017,.2)).r,ho=.32+.62*q;
      float a=smoothstep(.36,.66,s)*(.35+1.1*smoothstep(.36,.66,q)+.5*(f-.4))*smoothstep(0.,.07,y)*pow(max(1.-y/ho,0.),1.35)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);
      vec3 c=mix(vec3(.10,1.25,.55),vec3(.12,.75,.95),smoothstep(.08,.34,y));c=mix(c,vec3(.78,.22,1.1),smoothstep(.3,.62,y));c+=vec3(.35,.5,.3)*exp(-y*22.);gl_FragColor=vec4(c*max(a,0.)*(.2+n)*b*1.15,1.);}` }));
  const e = 285; m.position.set(Math.sin(w) * Math.cos(h) * e, Math.sin(h) * e, -Math.cos(w) * Math.cos(h) * e); m.rotation.set(0, -w, 0); m.renderOrder = -8.9; m.frustumCulled = false; W.himmel.add(m); } };

/* Ferne Kulisse ohne eigenen Nebel: der Fuß versinkt im Dunst, der Gipfel bleibt klar */
PB.ferne = (m, s, u, o) => { const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = (q, r) => { alt?.call(m, q, r); q.uniforms.nfF = { value: s.fog ? s.fog.color : F('#000') }; q.uniforms.nfH = { value: new T.Vector2(u, o) }; q.uniforms.nfS = { value: LUFT.f }; q.uniforms.nfR = { value: LUFT.r }; q.fragmentShader = 'uniform vec3 nfF,nfS,nfR;uniform vec2 nfH;\n' + q.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat nfs=max(dot(normalize(vPW-cameraPosition),nfR),0.); gl_FragColor.rgb=mix(gl_FragColor.rgb,nfF+nfS*(pow(nfs,7.)*.6+nfs*nfs*.12),mix(.97,.12,smoothstep(nfH.x,nfH.y,vPO.y)));'); }; m.customProgramCacheKey = () => key + '|ferne'; return m; };

/* ---------- Behauener Fels: Schnitt aus schrägen Ebenen, Kanten hell, Fuß dunkel, oben bewachsen ---------- */
const stueck = (saat, det, m, f, moos, o) => {
  const z = wuerfel(saat), E = [[0, -1, 0, .55, .7], [.12 * (z() - .5), 1, .12 * (z() - .5), .62 + z() * .12, 1.06]]; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 * 2.62 + z() * .7, y = -.15 + z() * .95, w = Math.sqrt(Math.max(0, 1 - y * y)); E.push([Math.sin(a) * w, y, Math.cos(a) * w, .7 + z() * .28, .84 + z() * .3]); }
  const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position, n = g.attributes.normal, C = new Float32Array(p.count * 3), [sx, sy, sz] = m.s, b = F(f), mo = moos, c = [0, 0, 0], ca = Math.cos(m.r || 0), sa = Math.sin(m.r || 0);
  for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)), dx = p.getX(i) / l, dy = p.getY(i) / l, dz = p.getZ(i) / l; let rm = 9; const R = E.map(e => { const q = dx * e[0] + dy * e[1] + dz * e[2], r = q > .06 ? e[3] / q : 9; rm = Math.min(rm, r); return r; });
    let W = 0, nx = 0, ny = 0, nz = 0, h = 0, w1 = 0, r = 0; R.forEach((q, j) => { const w = Math.exp((rm - q) * 34); W += w; nx += E[j][0] * w; ny += E[j][1] * w; nz += E[j][2] * w; h += E[j][4] * w; r += q * w; w1 = Math.max(w1, w); }); r /= W; h /= W; w1 /= W;
    const x = dx * r, y = dy * r, q = dz * r, ne = Math.sin(x * 7 + saat) * Math.sin(y * 9 + 1) * Math.sin(q * 8 + 2), k = 1 + ne * .035; let X = x * k * sx, Y = y * k * sy, Z = q * k * sz; nx /= sx; ny /= sy; nz /= sz; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const kante = 1 - sstep(.5, .86, w1), v = h * (1 + kante * .42) * lerp(.5, 1, sstep(-.35, .35, y)) * (1 + ne * .16 + .05 * Math.sin(y * 21 + x * 3)), gr = mo ? sstep(.5, .74, ny + ne * .5 + Math.sin(x * 11 + q * 6) * .1) * (o.moos ?? 1) : 0; c[0] = lerp(b.r * v, mo?.[0] * (.8 + .4 * h) || 0, gr); c[1] = lerp(b.g * v, mo?.[1] * (.8 + .4 * h) || 0, gr); c[2] = lerp(b.b * v, mo?.[2] * (.8 + .4 * h) || 0, gr);
    p.setXYZ(i, X * ca + Z * sa + m.p[0], Y + m.p[1], Z * ca - X * sa + m.p[2]); n.setXYZ(i, nx * ca + nz * sa, ny, nz * ca - nx * sa); C.set(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.ohneBild = 1; return g;
};
/* Gruppe aus großem Block, Brocken daneben und Bruchstücken davor */
PB.felsblock = (saat, f, moos, q = 1) => { const z = wuerfel(saat * 7 + 3), a = z() * 6.283, p = (w, r, y) => [Math.sin(a + w) * r, y, Math.cos(a + w) * r], d = q < .8 ? [4, 2, 1] : [7, 4, 2]; return PB.fuege([stueck(saat + 11, d[0], { p: [0, .3, 0], s: [.86 + z() * .2, .72 + z() * .4, .74 + z() * .16], r: a }, f, moos, {}), stueck(saat + 29, d[1], { p: p(.4, .82, .1), s: [.46, .4 + z() * .2, .4], r: z() * 6 }, f, moos, {}), stueck(saat + 53, d[2], { p: p(1.7, .84, .02), s: [.25, .2, .22], r: z() * 6 }, f, moos, { moos: .5 }), stueck(saat + 71, d[2], { p: p(-.6, 1.06, 0), s: [.17, .13, .19], r: z() * 6 }, f, moos, { moos: .3 })]); };
PB.kiesel = saat => stueck(saat, 1, { p: [0, .12, 0], s: [1, .62, .8] }, '#ffffff', null, {});
/* Lose Steine an Wegrändern und auf freien Flächen. Eigene Zufallsfolge, damit die Welt auf beiden Geräten gleich bleibt */
PB.streu = (s, W, c, o) => { const z = wuerfel(c.saat * 977 + 5), n = o.q < .8 ? 260 : 560, K = [[], []], T0 = F(c.fels), T1 = F(c.weg[1]); for (let i = 0, k = 0; i < n * 9 && k < n; i++) { const a = z() * 6.283, r = Math.sqrt(z()) * (c.grenze - 1.5), x = Math.sin(a) * r, y = Math.cos(a) * r, w = o.weg(x, y), g = z(), e = z(), h = z(); if (w < .9 || w > 2.6 && g > .16 || o.nass(x, y) || Math.hypot(x - c.schrein[0], y - c.schrein[1]) < 4.8) continue; K[k % 2].push({ x, z: y, y: o.H(x, y) - .02, r: e * 6.283, s: .05 + h * h * h * .2, f: '#' + T0.clone().lerp(T1, e * .7).multiplyScalar(.8 + g).getHexString() }); k++; } K.forEach((L, i) => L.length && PB.inst(s, PB.kiesel(i ? 17 : 5), '#fff', L, { rim: .1, schatten: o.q >= .8, mat: { malen: .1 } })); };
/* Weicher Schatten am Fuß von allem, was fest steht, und Laub unter den Kronen: einmal in das Bodenbild gemalt */
PB.fussschatten = (g, px, m, K, L = []) => { const z = wuerfel(4242); g.save(); for (const [x, y, r, nass] of K) { if (nass || r > 6) continue; const R = (r * 1.75 + .45) * m, v = g.createRadialGradient(px(x), px(y), r * .55 * m, px(x), px(y), R); v.addColorStop(0, 'rgba(14,10,18,.62)'); v.addColorStop(.45, 'rgba(14,10,18,.3)'); v.addColorStop(1, 'rgba(14,10,18,0)'); g.fillStyle = v; g.beginPath(); g.arc(px(x), px(y), R, 0, 7); g.fill(); }
  for (const q of L) { if (!q.f || !/rund|breit|fern|busch/.test(q.a)) continue; const c = F(q.f).multiplyScalar(1.5), n = q.a === 'busch' ? 6 : 26, R = q.a === 'busch' ? 1.2 : 2.7; for (let i = 0; i < n; i++) { const a = z() * 6.283, r = Math.sqrt(z()) * R * q.s; g.globalAlpha = .5 + z() * .4; g.fillStyle = '#' + c.clone().lerp(F('#7a4a22'), z() * .7).getHexString(); g.beginPath(); g.ellipse(px(q.x + Math.sin(a) * r), px(q.z + Math.cos(a) * r), .55 + z() * .5, .3 + z() * .25, z() * 3.1, 0, 7); g.fill(); } } g.restore(); };
})();
