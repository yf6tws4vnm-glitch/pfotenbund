/* Pfotenbund – Optik: Malstruktur, Tageslauf, Leuchten und Farbstimmung */
(() => {
'use strict';
const T = THREE, PB = window.PB, { lerp, sstep } = PB, C = f => new T.Color(f);

/* ---------- Gemeinsame Werte für alle Schattierer ---------- */
const U = PB.U; // wird in form.js angelegt
/* kachelbares Rauschen: R = Wolken, G = Pinselstriche, B = Zellen */
{ const n = 256, d = new Uint8Array(n * n * 4); let s = 1234567; const z = () => (s = s * 16807 % 2147483647) / 2147483647;
  const lage = (fx, fy) => { const G = Float32Array.from({ length: fx * fy }, z); return (x, y) => { const a = x / n * fx, b = y / n * fy, i = Math.floor(a), j = Math.floor(b), u = sstep(0, 1, a - i), v = sstep(0, 1, b - j), g = (p, q) => G[(q % fy) * fx + p % fx]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; };
  const A = [lage(4, 4), lage(9, 9), lage(19, 19), lage(40, 40)], B = [lage(70, 9), lage(110, 16), lage(24, 6)], P = Array.from({ length: 64 }, (_, i) => [(i % 8 + z()) * 32, ((i >> 3) + z()) * 32]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = 255 * (A[0](x, y) * .5 + A[1](x, y) * .27 + A[2](x, y) * .15 + A[3](x, y) * .08); d[i + 1] = 255 * (B[0](x, y) * .45 + B[1](x, y) * .3 + B[2](x, y) * .25); let m = 1e9; for (const [a, b] of P) { const p = Math.abs(a - x), q = Math.abs(b - y), u = Math.min(p, n - p), v = Math.min(q, n - q); m = Math.min(m, u * u + v * v); } d[i + 2] = Math.min(255, Math.sqrt(m) * 9); d[i + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uRausch.value = t; }

/* ---------- Tageslauf: 15 Minuten, auf allen Geräten gleichzeitig ---------- */
const TAG = 900; PB.tagFest = null;
PB.tag = () => { const p = PB.tagFest ?? (Date.now() / 1000 % TAG) / TAG, abend = Math.max(sstep(.36, .48, p) * (1 - sstep(.54, .64, p)), sstep(.9, .95, p) * (1 - sstep(.96, 1, p)) * .8), nacht = sstep(.53, .64, p) * (1 - sstep(.89, .95, p)); return { p, abend, nacht, n: p < .5 ? 'Tag' : p < .68 ? 'Abend' : p < .92 ? 'Nacht' : 'Morgen' }; };
const AB = { h: ['#1e1630', '#7e2430', '#d8662e'], hemi: '#b48a98', bo: '#5a3a4a', so: '#ff9a62', w: '#7e3e46', b: '#a0605c' }, NA = { h: ['#050818', '#111a42', '#34406e'], hemi: '#5b6cae', bo: '#2c2f5c', so: '#93aae8', w: '#2f3a68', b: '#1e2a58' };
/* mischt die Farben einer Insel für die Tageszeit; feste Stimmungen (Nachtinsel, Wächterkampf) bleiben */
PB.stimmung = (c, fest) => { const t = fest ? { abend: 0, nacht: 0 } : PB.tag(), m = (f, a, b, k = .8) => C(f).lerp(C(a), t.abend * k).lerp(C(b), t.nacht * k), L = c.licht; return { t, himmel: c.himmel.map((f, i) => m(f, AB.h[i], NA.h[i], .88)), nebel: m(c.nebel[0], '#744048', '#161c38', .86), wolken: m(c.wolken, AB.w, NA.w, .85), berge: m('#ffffff', AB.b, NA.b, .85), hemi: m(L[0], AB.hemi, NA.hemi), boden: m(L[1], AB.bo, NA.bo), hk: lerp(lerp(L[2] * .93, 1.2, t.abend), fest ? 1.2 : .84, t.nacht), sonne: m(L[3], AB.so, NA.so, .9), sk: lerp(lerp(L[4] * .95, 1.7, t.abend), .74, t.nacht) }; };

/* ---------- Bildaufbau: Szene → Leuchten → Farbstimmung ---------- */
const O = PB.optik = { an: true, stufe: 1, ton: new T.Vector3(1, 1, 1), sonne: new T.Vector3(), strahl: 0, blende: 0, stim: new T.Vector3(1.02, .3, .36) };
const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;' + fs, uniforms: u, depthTest: false, depthWrite: false }), W = () => ({ value: null });
const hell = pass('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 k=min(texture2D(a,v+o*p).rgb,vec3(6.));float m=max(k.r,max(k.g,k.b));c+=k*smoothstep(1.02,1.7,m)*.25;}gl_FragColor=vec4(c,1.);}', { a: W(), p: { value: new T.Vector2() } });
const weich = pass('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+p*1.385).rgb+texture2D(a,v-p*1.385).rgb)*.316;c+=(texture2D(a,v+p*3.231).rgb+texture2D(a,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { a: W(), p: { value: new T.Vector2() } });
const ende = pass(`uniform sampler2D a,b,d;uniform vec3 ton,so,stim;uniform float strahl,seite,blitz;
  void main(){vec3 c=texture2D(a,v).rgb,w=texture2D(d,v).rgb;c+=texture2D(b,v).rgb*.5+w*.85;
    if(strahl>.01){vec2 r=(so.xy-v)*.07,q=v;vec3 g=vec3(0.);float k=1.;for(int i=0;i<12;i++){q+=r;g+=texture2D(d,q).rgb*k;k*=.88;}c+=g*strahl*.16;}
    c*=1.+blitz*vec3(.42,.5,.72);float m=max(c.r,max(c.g,c.b));c*=m>.8?(.8+(m-.8)/(1.+(m-.8)*1.35))/m:1.;c*=ton;
    float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,stim.x),0.);c=mix(c*12.92,1.055*pow(c,vec3(.41667))-.055,step(.0031308,c));c=min(c,1.);c=mix(c,c*c*(3.-2.*c),stim.y);
    vec2 q=(v-.5)*vec2(min(1.,seite),min(1.,1./seite));c*=1.-stim.z*smoothstep(.28,.82,length(q));
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { a: W(), b: W(), d: W(), ton: { value: O.ton }, stim: { value: O.stim }, so: { value: O.sonne }, strahl: { value: 0 }, seite: { value: 1 }, blitz: { value: 0 } });
const leinwand = new T.Mesh(new T.PlaneGeometry(2, 2), ende), buehne = new T.Scene(), auge = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), gr = new T.Vector2(), hilf = new T.Vector3(); leinwand.frustumCulled = false; buehne.add(leinwand);
let Z = null; const rt = (w, h, s = 0) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, samples: s, depthBuffer: !!s, resolveDepthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
function ziele(w, h) { if (Z && Z.w === w && Z.h === h) return; if (Z) for (const k of 'abcde') Z[k].dispose(); Z = { w, h, a: rt(w, h, 4), b: rt(w / 4, h / 4), c: rt(w / 4, h / 4), d: rt(w / 10, h / 10), e: rt(w / 10, h / 10) }; }
O.kann = R => O.k_ ??= R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float');
/* Sparmodus ohne Nachbearbeitung: Helligkeit weich begrenzen und Kontrast gleich im Material, der dunkle Rand ist ein Verlauf über dem Bild */
{ const C = T.ShaderChunk, a = 'vec3 CustomToneMapping( vec3 color ) { return color; }'; if (C.tonemapping_pars_fragment.includes(a)) C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(a, 'vec3 CustomToneMapping( vec3 c ) { float m = max( c.r, max( c.g, c.b ) ); c *= m > .8 ? ( .8 + ( m - .8 ) / ( 1. + ( m - .8 ) * 1.35 ) ) / m : 1.; vec3 q = sqrt( clamp( c, 0., 1. ) ); q = mix( q, q * q * ( 3. - 2. * q ), toneMappingExposure ); return q * q; }'); }
let rand = null, randW = -1; const schleier = v => { v = Math.round(v * 20) / 20; if (v === randW) return; randW = v; if (!rand) { rand = document.createElement('div'); rand.id = 'rand'; document.querySelector('#szene')?.after(rand); } rand.style.opacity = v; };
O.render = (R, s, cam) => {
  if (!O.an || !O.kann(R)) { R.setRenderTarget(null); R.toneMapping = T.CustomToneMapping; R.toneMappingExposure = O.stim.y * .85; R.render(s, cam); R.toneMapping = T.NoToneMapping; R.toneMappingExposure = 1; schleier(O.stim.z); return; } schleier(0); R.getDrawingBufferSize(gr); ziele(gr.x, gr.y);
  const zu = (m, q, a) => { leinwand.material = m; if (a) m.uniforms.a.value = a.texture; R.setRenderTarget(q); R.render(buehne, auge); }, wisch = (a, b, k = 1) => { weich.uniforms.p.value.set(k / a.width, 0); zu(weich, b, a); weich.uniforms.p.value.set(0, k / a.height); zu(weich, a, b); };
  R.setRenderTarget(Z.a); R.render(s, cam); O.info = { calls: R.info.render.calls, tris: R.info.render.triangles }; hell.uniforms.p.value.set(1 / Z.w, 1 / Z.h); zu(hell, Z.b, Z.a); wisch(Z.b, Z.c); weich.uniforms.p.value.set(1 / Z.b.width, 0); zu(weich, Z.d, Z.b); wisch(Z.d, Z.e); wisch(Z.d, Z.e, 1.6);
  hilf.copy(O.richtung || hilf.set(.4, .6, -.6)).multiplyScalar(300).add(cam.position).project(cam); O.sonne.set(hilf.x * .5 + .5, hilf.y * .5 + .5, 0); const vorn = hilf.z < 1 && Math.abs(hilf.x) < 1.4 && Math.abs(hilf.y) < 1.4 ? 1 : 0; O.blende += (vorn - O.blende) * .08;
  const u = ende.uniforms; u.b.value = Z.b.texture; u.d.value = Z.d.texture; u.strahl.value = O.strahl * O.blende; u.seite.value = gr.x / gr.y; u.blitz.value = O.blitz || 0; zu(ende, null, Z.a);
};
})();
