/* Pawbound – Weltereignisse: Blutmond, Sternenregen, Aschesturm, Totenzug. Nach der Uhr gerechnet, also auf beiden Geräten gleichzeitig; jeder sammelt für sich */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, EV = PB.ereignis = {}, SP = () => PB.spiel, st = () => PB.stand, TAG = 900, R = Math.random;
const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), F = f => new T.Color(f), lerp = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ORTE = EV.ORTE = ['hafen', 'dorf', 'wiese', 'glut', 'koralle', 'frost', 'sterne', 'rost', 'ofen'];

/* ---------- Was es gibt ---------- */
/* von/bis: Anteil des Tages (15 Minuten) · soll: Ziel, danach gibt es den Lohn */
const ART = EV.ART = {
  blut: { n: 'Blutmond', z: 'mond', f: '#f0604e', von: .645, bis: .885, soll: 3, was: 'Kämpfe gewinnen', zaehlt: 'Siege', spruch: 'Der Mond hat sich geschnitten', vor: 'Die Hunde bellen den Mond an. Dann hören sie auf. Alle zugleich.', nach: 'Der Mond wird wieder blass. Du auch.', text: 'Alle Monster sind stärker, gereizt und wittern dich von weiter weg. Dafür bringt jeder Kampf die Hälfte mehr Erfahrung und Taler, und Elitemonster sind viel häufiger.', lohn: 'Seltene Ausrüstung, Essenz und Taler' },
  stern: { n: 'Sternenregen', z: 'stern', f: '#ffd76a', von: .645, bis: .885, soll: 5, was: 'Sternbrocken einsammeln', zaehlt: 'Brocken', spruch: 'Wünschen hilft. Ausweichen auch', vor: 'Am Himmel lockert sich etwas.', nach: 'Der Himmel hat nichts mehr zu werfen.', text: 'Lauf zu den Einschlägen und sammle die Brocken ein, solange sie glühen. Auf der kleinen Karte sind sie golden.', lohn: 'Ein Wunsch' },
  asche: { n: 'Aschesturm', z: 'Wind', f: '#e0a878', von: .1, bis: .3, soll: 3, was: 'Aschetruhen öffnen', zaehlt: 'Truhen', spruch: 'Atmen auf eigene Gefahr', vor: 'Es riecht nach verbranntem Papier. Wind kommt auf.', nach: 'Der Sturm legt sich. Auf alles.', text: 'Der Wind trägt ab, was andere vergraben haben. Meistens mit Absicht. Drei Truhen liegen jetzt frei. Danach deckt die Asche sie wieder zu.', lohn: 'Ein Seelensplitter obendrauf' },
  zug: { n: 'Totenzug', z: 'akte', f: '#9fe0cc', von: .44, bis: .62, soll: 25, was: 'Sekunden mitgehen', zaehlt: 'Sekunden', spruch: 'Bitte hinten anstellen', vor: 'Irgendwo läutet eine Glocke, die es nicht gibt.', nach: 'Die Toten sind angekommen. Mehr weiß man nicht.', text: 'Die Toten gehen spazieren. Sie beißen nicht, sie sind nur sehr gründlich. Bleib dicht bei ihnen und geh ein Stück mit.', lohn: 'Volle Kräfte und Geleit im nächsten Kampf' }
};
const KEYS = Object.keys(ART);
/* Höchstens ein Ereignis am Tag und eines in der Nacht. d = Nummer des Spieltags */
EV.plan = d => { const a = PB.los(d * 17 + 5), b = PB.los(d * 29 + 11); return { tag: a < .34 ? 'asche' : a < .7 ? 'zug' : null, nacht: b < .36 ? 'blut' : b < .72 ? 'stern' : null }; };
EV.fest = null; const heute = () => Math.floor(Date.now() / 1000 / TAG);
/* → { k, nr, s: Stärke 0–1, rest: Sekunden, …ART } oder null */
EV.jetzt = (id = st()?.insel) => {
  if (!ORTE.includes(id)) return null; const p = PB.tag().p, d = heute(); let k = EV.fest; if (!k) { const P = EV.plan(d); k = [P.tag, P.nacht].find(q => q && p >= ART[q].von && p < ART[q].bis); } if (!k) return null;
  const A = ART[k], s = EV.fest ? 1 : sstep(A.von, A.von + .014, p) * (1 - sstep(A.bis - .014, A.bis, p)), q = st()?.ereignis, nr = d * 10 + KEYS.indexOf(k), n = q?.nr === nr ? Math.floor(q.n) : 0; return { ...A, k, nr, s, rest: Math.max(0, Math.round((A.bis - p) * TAG)), stand: n, kurz: q?.nr === nr && q.fertig ? 'Geschafft' : `${A.zaehlt}: ${Math.min(n, A.soll)} von ${A.soll}` };
};

/* ---------- Spielstand ---------- */
const leer = () => ({ nr: 0, n: 0, weg: [], fertig: 0, geleit: 0, zahl: {} });
{ const n0 = AB.neu, g0 = AB.ganz; AB.neu = () => ({ ...n0(), ereignis: leer() }); AB.ganz = (o, s) => { g0(o, s); const q = s.ereignis && typeof s.ereignis === 'object' ? s.ereignis : {}, z = (v, m) => Number.isFinite(+v) ? Math.min(m, Math.max(0, +v)) : 0, e = leer(); e.nr = Math.floor(z(q.nr, 1e9)); e.n = z(q.n, 99); e.weg = Array.isArray(q.weg) ? q.weg.filter(i => Number.isInteger(i) && i >= 0 && i < 40).slice(0, 40) : []; e.fertig = q.fertig ? 1 : 0; e.geleit = q.geleit ? 1 : 0; for (const k of KEYS) { const v = Math.floor(z(q.zahl?.[k], 9999)); if (v) e.zahl[k] = v; } o.ereignis = e; return o; }; }
const buch = e => { const q = st().ereignis; if (q.nr !== e.nr) Object.assign(q, { nr: e.nr, n: 0, weg: [], fertig: 0 }); return q; };

/* ---------- Wirkung auf Kämpfe und Monster ---------- */
const blut = () => EV.jetzt()?.k === 'blut';
EV.wut = () => blut() ? 1.6 : 1; EV.stufe = () => blut() ? 2 : 0; EV.elite = () => { const k = EV.jetzt()?.k; return k === 'blut' ? .3 : k === 'asche' ? .15 : .075; };
/* Mehr Erfahrung und Taler. Freundschaftskämpfe und Turniere zählen nicht */
EV.plus = typ => blut() && typ !== 'duell' && typ !== 'cup' ? .5 : 0;
EV.sieg = typ => { const e = EV.jetzt(); if (e?.k === 'blut' && typ !== 'duell' && typ !== 'cup') buch(e).n++; };
/* Geleit der Toten: der nächste Kampf beginnt mit halber Bundkraft */
EV.geleit = () => { const q = st()?.ereignis; if (!q?.geleit) return 0; q.geleit = 0; setTimeout(() => UI.meld('Die Toten halten Wort. Bundkraft 50 %'), 900); return 50; };

/* ---------- Himmel und Licht ---------- */
const kennung = new Map(), von = c => { if (!kennung.has(c)) kennung.set(c, Object.keys(PB.INSELN).find(k => PB.INSELN[k] === c)); return kennung.get(c); };
const FARBE = { blut: { h: ['#12030a', '#48101a', '#9a2a22'], w: '#4a161c', n: '#380c14', b: '#4c2028', he: '#b06468', bo: '#401a22', so: '#ff6a58', k: .86 }, stern: { h: ['#050a24', '#1a2a62', '#5a4a9a'], w: '#3a4280', n: '#1c2450', b: '#2a3470', he: '#7a8ae0', bo: '#2c2f62', so: '#b8c4ff', k: .6 }, asche: { h: ['#3a2c28', '#6e5446', '#a87c58'], w: '#6a5448', n: '#7a604e', b: '#6a5446', he: '#c8a890', bo: '#5a463c', so: '#ffb888', k: .82 }, zug: { h: ['#0e1a20', '#2a4448', '#6a8478'], w: '#4a5e60', n: '#3c5450', b: '#465a5a', he: '#8ab0a8', bo: '#3a4a48', so: '#c8e8d4', k: .62 } };
EV.himmel = (S, c) => { const e = EV.jetzt(von(c)); if (!e || !e.s) return S; const f = FARBE[e.k], k = f.k * e.s; S.himmel.forEach((h, i) => h.lerp(F(f.h[i]), k)); S.wolken.lerp(F(f.w), k); S.nebel.lerp(F(f.n), k); S.berge?.lerp(F(f.b), k); S.hemi.lerp(F(f.he), k * .8); S.boden.lerp(F(f.bo), k * .8); S.sonne.lerp(F(f.so), k); if (e.k === 'blut') { S.mond = e.s; S.sk *= 1 + .3 * e.s; } if (e.k === 'asche') { S.sk *= 1 - .45 * e.s; S.hk *= 1 + .12 * e.s; } if (e.k === 'zug') S.sk *= 1 - .25 * e.s; return S; };
/* nach dem Wetter gerufen: Farbton von Gras und Bild, Sichtweite im Sturm */
EV.licht = (s, c, U, O, boss) => {
  const e = boss ? null : EV.jetzt(von(c)), n = c.nebel; if (s.fog && (e || s.userData.dicht)) { const k = e ? e.s * ({ asche: 1, zug: .55 }[e.k] || 0) : 0; s.fog.near = lerp(n[1], 5, k); s.fog.far = lerp(n[2], 46, k); s.userData.dicht = k > 0; } if (!e) return;
  const t = { blut: [1.5, .62, .6, 1.12, .9, .9], stern: [1.05, 1.08, 1.2, .98, .99, 1.07], asche: [1.12, .94, .8, 1.06, .99, .92], zug: [.92, 1.06, 1, .96, 1.03, 1] }[e.k], q = i => lerp(1, t[i], e.s); U.uLicht.value.x *= q(0); U.uLicht.value.y *= q(1); U.uLicht.value.z *= q(2); O.ton.x *= q(3); O.ton.y *= q(4); O.ton.z *= q(5);
};

/* ---------- In der Welt ---------- */
let B = null, gesagt = 0, gewarnt = 0, spruchT = 0;
const stelle = (W, x0, z0, m) => { for (let i = 0; i < 90; i++) { const a = i * 2.4, r = i * .18, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (Math.hypot(x, z) < W.c.grenze - 4 && !W.nass(x, z, 1.05) && !W.kreise.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2] + m)) return [x, z]; } return null; };
const ort = (W, nr, i, a0, a1, m) => { const c = (W.c.nr || 7) * 97, a = PB.los(nr * 31 + i * 7 + c) * 6.283, r = lerp(a0, a1, PB.los(nr * 13 + i * 11 + c)) * W.c.grenze; return stelle(W, Math.sin(a) * r, Math.cos(a) * r, m); };
const schein = () => PB.bild('evschein', 64, 64, g => { const v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.35, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); });
const glut = (f, gr) => { const s = new T.Sprite(new T.SpriteMaterial({ map: schein(), color: f, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.scale.setScalar(gr); return s; };
const strich = (f, br, la) => { const g = new T.CylinderGeometry(br, 0, la, 7, 1, true); g.translate(0, la / 2, 0); g.rotateX(Math.PI / 2); const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { f: { value: F(f) }, k: { value: 1 }, l: { value: la } }, vertexShader: 'uniform float l;varying float v;void main(){v=1.-position.z/l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 f;uniform float k;varying float v;void main(){gl_FragColor=vec4(f*(1.+v*v*2.),v*v*k);}' })); m.frustumCulled = false; return m; };
const leg = m => (B.G.add(m), m);
const BAUE = {
  blut() { },
  stern(e) {
    B.fall = leg(strich('#ffd98a', .5, 13)); B.fall.visible = false; B.kopf = leg(glut('#fff0c0', 4)); B.kopf.visible = false; B.nacht = Array.from({ length: PB.grob > 1 ? 4 : 7 }, () => { const m = leg(strich('#cfe0ff', .5, 46)); m.visible = false; return { m, t: -R() * 5 }; });
    B.L = Array.from({ length: 11 }, (_, i) => { const p = ort(B.W, e.nr, i, .12, .72, 1.1); return p && { i, x: p[0], z: p[1], t: (i * .92 + .7) * 17, da: false, weg: st().ereignis.nr === e.nr && st().ereignis.weg.includes(i) }; }).filter(Boolean);
  },
  asche(e) {
    /* Schlieren aus Asche und Glut, dazu ein paar große Staubschwaden; beides wandert mit der Kamera */
    const quader = (n, box, uni, vs, fs) => { const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), a = new Float32Array(n * 3), d = new Float32Array(n * 2); g.index = q.index; g.setAttribute('position', q.attributes.position); for (let i = 0; i < n; i++) { a.set([R(), R(), R()], i * 3); d.set([R(), R()], i * 2); } g.setAttribute('a', new T.InstancedBufferAttribute(a, 3)); g.setAttribute('d', new T.InstancedBufferAttribute(d, 2)); g.instanceCount = n; const m = leg(new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: PB.uZeit, m: { value: V(0, 0, 0) }, k: { value: 0 }, ...uni }, vertexShader: `attribute vec3 a;attribute vec2 d;uniform float t;uniform vec3 m;varying vec2 u,q;varying float w;const vec3 b=vec3(${box});\n` + vs, fragmentShader: 'uniform float k,t;varying vec2 u,q;varying float w;\n' + fs }))); m.frustumCulled = false; return m; };
    B.flug = [
      quader(PB.grob > 1 ? 600 : 1500, '26.,9.,26.', {}, 'void main(){vec3 v=vec3(13.+d.x*9.,-.7-d.x,4.5),c=mod(a*b+v*t+vec3(0.,sin(t*1.9+a.x*40.)*.35,0.)-m,b)-b*.5,r=normalize(v+vec3(0.,sin(t*3.+a.z*50.)*2.,0.));float gl=step(.93,d.y);vec3 p=c+m,h=normalize(cross(r,p-cameraPosition));u=position.xy*2.;q=vec2(d.x,d.y);p+=r*position.x*mix(.22+d.x*.75,.2,gl)+h*position.y*(.014+.022*d.x);vec4 e=viewMatrix*vec4(p,1.);w=smoothstep(13.,8.,length(c.xz))*smoothstep(.8,2.4,-e.z);gl_Position=projectionMatrix*e;}', 'void main(){float r=(1.-abs(u.x))*(1.-u.y*u.y);vec3 c=q.y>.93?vec3(3.2,1.,.22):q.y>.6?vec3(.05,.04,.035):vec3(.62,.47,.36);gl_FragColor=vec4(c,r*w*k*(q.y>.93?1.:.62));\n#include <colorspace_fragment>\n}'),
      quader(PB.grob > 1 ? 7 : 13, '58.,7.,58.', { ra: PB.U.uRausch }, 'void main(){vec3 v=vec3(6.+d.x*3.,0.,2.),c=mod(a*b+v*t-m,b)-b*.5;c.y=-1.2+a.y*3.4;vec3 p=c+m;vec4 e=viewMatrix*vec4(p,1.);u=position.xy*2.;q=vec2(d.x,d.y);w=smoothstep(29.,20.,length(c.xz))*smoothstep(5.,12.,-e.z);e.xy+=position.xy*vec2(17.+d.x*9.,5.5+d.y*3.);gl_Position=projectionMatrix*e;}', 'uniform sampler2D ra;void main(){float n=texture2D(ra,u*vec2(.16,.09)+q+vec2(-t*.018,0.)).r,f=texture2D(ra,u*vec2(.4,.25)-q+vec2(-t*.03,t*.004)).g,r=(1.-u.x*u.x)*(1.-u.y*u.y);gl_FragColor=vec4(mix(vec3(.17,.125,.1),vec3(.42,.31,.235),f),smoothstep(.3,.75,n*.6+f*.4+r*.22)*r*w*k*.62);\n#include <colorspace_fragment>\n}')];
    B.flug[1].renderOrder = 5; B.flug[0].renderOrder = 6;
    B.L = [0, 1, 2].map(i => { const p = ort(B.W, e.nr, i, .28, .74, 1.6); if (!p || st().ereignis.nr === e.nr && st().ereignis.weg.includes(i)) return null; const [x, z] = p, b = new PB.Bau(); b.kug('#5a4a42', 1.15, 0, -.18, 0, { s: [1.3, .42, 1] }).box('#4a2e22', 1, .5, .66, 0, .42, 0, 0, 0, .12).zyl('#5c3a2a', .33, .33, 1, 0, .68, 0, 0, 0, 1.69, { n: 14 }); for (const q of [-.34, 0, .34]) b.box('#8a7a6a', .09, .62, .72, q, .46, 0, 0, 0, .12); b.box('#e0a040', .17, .2, .08, 0, .56, .36, 0, 0, .12); const G = PB.bh.stell(B.W, b, x, z, PB.los(e.nr + i) * 6.28); G.removeFromParent(); leg(G); const l = leg(glut('#ffb060', 2.4)); l.position.set(x, B.W.hoehe(x, z) + 1, z); return { i, x, z, G, l, da: true }; }).filter(Boolean); SP().orteNeu();
  },
  zug() {
    B.geist = Array.from({ length: 7 }, (_, i) => {
      const b = new PB.Bau(), kl = '#6f9c94', la = i % 2 === 0; b.still = 1;
      b.t(new T.LatheGeometry([[.66, 0], [.6, .1], [.47, .42], [.36, .85], [.31, 1.12], [.25, 1.3], [.12, 1.42]].map(q => new T.Vector2(...q)), 26, 0), kl);
      b.kug(kl, .3, 0, 1.53, -.03, { s: [.98, 1.12, 1.08], n: 20, m: 14 }).keg(kl, .23, .5, 0, 1.72, -.24, -1.05, 0, 0, { n: 14 }).t(new T.TorusGeometry(.225, .055, 10, 22), kl, 0, 1.51, .21, -.12, 0, 0, { s: [.94, 1.2, 1] });
      b.kug('#0c1614', .235, 0, 1.5, .185, { s: [.92, 1.14, .62] }).kug('#ffffff', .03, -.075, 1.535, .325).kug('#ffffff', .03, .075, 1.535, .325);
      for (const q of [-1, 1]) b.t(new T.CylinderGeometry(.085, .17, .56, 12), kl, q * .27, 1.06, .23, 1.15, q * -.35, 0).kug('#a0b8ac', .055, q * .17, .96, .5, { s: [.8, .7, 1.3] });
      if (la) b.zyl('#2c3a38', .025, .03, 1.75, .19, 1.02, .52).box('#2c3a38', .03, .03, .34, .19, 1.86, .66).box('#2c3a38', .19, .035, .19, .19, 1.76, .8).box('#2c3a38', .19, .035, .19, .19, 1.5, .8).zyl('#ffffff', .055, .07, .2, .19, 1.63, .8);
      const g = PB.fuege(b.L), u = { ...T.UniformsUtils.clone(T.UniformsLib.fog), t: PB.uZeit, k: { value: 0 }, ph: { value: i * 1.7 } }, wehe = 'uniform float t,ph;varying vec3 vC,vP,vN,vE;\n#include <fog_pars_vertex>\nvoid main(){vC=color;vP=position;vec3 p=position;float s=smoothstep(1.15,0.,p.y);p.x+=sin(t*2.+p.y*3.4+ph)*.07*s;p.z+=cos(t*1.6+p.x*3.+ph)*.05*s-s*s*.3;vec4 mvPosition=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vE=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}';
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, vertexColors: true, fog: true, uniforms: u, vertexShader: wehe, fragmentShader: 'uniform float k,t,ph;varying vec3 vC,vP,vN,vE;\n#include <fog_pars_fragment>\nvoid main(){float fr=pow(1.-abs(dot(normalize(vN),normalize(vE))),1.5),w=atan(vP.x,vP.z),fa=.5+.5*sin(w*9.+sin(vP.y*5.+ph)*.8),st=smoothstep(1.35,.5,vP.y);vec3 c=mix(vec3(.05,.15,.145),vec3(.42,.95,.8),clamp(fr*.95+.1,0.,1.));c*=mix(1.,.55+.6*fa,st*.8);float so=.1+.16*sin(w*5.+ph)+.09*sin(w*13.-t),a=mix(.7,.97,fr)*smoothstep(so-.04,so+.5,vP.y);if(vC.g<.03){c=vec3(.004,.014,.014);a=.95;}if(vC.r>.6){c=vec3(1.7,2.7,2.3)*(.85+.15*sin(t*7.+ph));a=1.;}gl_FragColor=vec4(c,a*k);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }));
      const v = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, vertexColors: true, fog: true, colorWrite: false, uniforms: u, vertexShader: wehe, fragmentShader: 'varying vec3 vP;void main(){if(vP.y<.3)discard;gl_FragColor=vec4(0.);}' })); v.renderOrder = 3; m.renderOrder = 4; const G = new T.Group(); G.add(v, m); G.scale.setScalar(i === 0 ? 1.28 : i === 4 ? .68 : .95 + (i % 3) * .08); if (la) { const l = glut('#a8ffe0', .95); l.position.set(.19, 1.63, .8); l.renderOrder = 5; G.add(l); } leg(G); return { g: G, f: { g: G }, i, u };
    });
  }
};
const abbau = () => { if (!B) return; const asche = B.k === 'asche'; B.G.traverse(o => { o.geometry?.dispose?.(); if (!o.isSprite && o.material?.dispose) o.material.dispose(); }); B.G.removeFromParent(); const W = B.W; B = null; if (asche && SP().W === W) SP().orteNeu(); };
EV.weg = () => { B = null; };

/* Titelkarte am Anfang */
const karte = e => { const d = UI.el(`<div class="titelkarte ereig" style="--e:${e.f}"><small>${UI.esc(e.spruch)}</small><b>${UI.esc(e.n)}</b><span>${PB.zeichen(e.z)} ${UI.esc(e.soll + ' ' + e.was)}</span></div>`); document.body.append(d); PB.ton.fx('glocke'); setTimeout(() => d.classList.add('raus'), 3600); setTimeout(() => d.remove(), 4200); };
const chip = UI.el('<button id="lage" class="kn" aria-label="Ereignis erklären"></button>'); document.querySelector('#uhr').after(chip); chip.onclick = async () => { const e = EV.jetzt(); if (!e || !SP().frei()) return; PB.ton.fx('klick'); await UI.wahl({ titel: e.n, zurueck: 'Verstanden', opt: [], text: `<p>${UI.esc(e.text)}</p><p><b>Ziel:</b> ${e.soll} ${UI.esc(e.was)}. ${UI.esc(e.kurz)}.</p><p><b>Lohn:</b> ${UI.esc(e.lohn)}</p><p class="lxtext">Noch etwa ${Math.max(1, Math.round(e.rest / 60))} ${e.rest < 90 ? 'Minute' : 'Minuten'}.</p>` }); };
let chipH = ''; const zeigChip = e => { const q = e && buch(e), h = e ? PB.zeichen(q.fertig ? 'haken' : e.z) + `<span>${q.fertig ? 'Fertig' : `${Math.min(e.soll, Math.floor(q.n))}/${e.soll}`}</span>` : ''; if (h === chipH) return; chipH = h; chip.innerHTML = h; chip.style.display = e ? 'flex' : 'none'; if (e) chip.style.setProperty('--e', e.f); }; chip.style.display = 'none';

const stufeHier = W => Math.max(1, Math.round((((W.c.wild || []).reduce((a, w) => a + w[3], 0) / (W.c.wild?.length || 1) || st().team[0].lv) + st().team[0].lv) / 2));
/* Lohn, wenn das Ziel erreicht ist. Kommt erst, wenn gerade nichts anderes offen ist */
const lohn = async e => {
  const s = st(), q = buch(e), W = SP().W, lv = stufeHier(W); q.fertig = 1; q.zahl[e.k] = (q.zahl[e.k] || 0) + 1; PB.ton.fx('stern'); PB.haptik?.(40);
  if (e.k === 'blut') { const t = SP().lohn({ taler: 60 + lv * 6, essenz: 3 }); UI.meld(`Blutzoll bezahlt. Vom anderen. ${PB.inventar.fund(2, lv)}, ${t}`, 5600); }
  if (e.k === 'asche') UI.meld(`Alle drei Truhen geleert. Jemand wird das merken. ${SP().lohn({ seele: 1, taler: 40 + lv * 4 })}`, 5200);
  if (e.k === 'zug') { for (const m of s.team) { m.kp = m.max.kp; m.mp = m.max.mp; } q.geleit = 1; const l = B?.geist?.[0]; if (l) SP().blase(l.f, 'Danke. Bis bald.'); UI.meld(`Alle bei vollen Kräften. Der nächste Kampf beginnt mit halber Bundkraft. ${SP().lohn({ taler: 40 + lv * 4, essenz: 1 })}`, 5600); SP().figurenNeu(); }
  if (e.k === 'stern') { const t = 200 + lv * 14, xp = i => Math.round(PB.xpBis(i.lv) * .45); let i = -1; for (let n = 0; i < 0 && n < 4; n++) i = await UI.wahl({ titel: 'Ein Wunsch', zurueck: '', text: '<p>Die fünf Brocken rücken zusammen und räuspern sich. „Einen. Und bitte nicht wieder Weltfrieden. Das hatten wir, das hat keinem gefallen.“</p>', opt: [{ t: 'Reichtum', info: `${t} Taler. Sie fallen von oben. Kopf einziehen.` }, { t: 'Stärke', info: 'Viel Erfahrung für dein ganzes Team' }, { t: 'Etwas Schönes', info: 'Ausrüstung, mindestens selten' }] }); if (i < 0) i = 0; if (i === 0) UI.meld(`Es regnet ${SP().lohn({ taler: t })}.`, 3600); if (i === 1) { const L = []; for (const m of s.team) if (PB.gibXp(m, xp(m)).length) L.push(m.name); PB.ton.fx(L.length ? 'stufe' : 'heil'); UI.meld(L.length ? `Stufe gestiegen: ${L.join(', ')}` : 'Dein Team fühlt sich stärker.', 3800); } if (i === 2) UI.meld(`Vom Himmel gefallen: ${PB.inventar.fund(2, lv)}`, 4200); SP().figurenNeu(); }
  SP().sichere();
};

const REDEN = ['Weitergehen. Das haben wir früher auch immer gesagt.', 'Drängeln lohnt nicht. Wir kommen alle an.', 'Ich habe den Herd angelassen. Vor neunzig Jahren.', 'Pausen sind tariflich nicht vorgesehen.', 'Du bist noch warm. Wie unhöflich.', 'Du stehst nicht auf der Liste. Noch nicht. Moment. Nein.', 'Meine Frau geht ganz hinten. Mit Absicht.', 'Früher war mehr Weihrauch.', 'Sterben war halb so wild. Das Laufen danach!', 'Wer den Zug überholt, führt ihn an. Überleg es dir.'];
const holBrocken = (e, m) => { const q = buch(e), s = st(), lv = stufeHier(B.W); m.weg = true; m.da = false; m.g?.removeFromParent(); q.weg.push(m.i); q.n++; const d = { taler: 12 + lv * 2 }; if (R() < .4) d.essenz = 1; PB.ton.fx('splitter'); PB.haptik?.(15); PB.fx.stoss(B.W.s, V(m.x, B.W.hoehe(m.x, m.z) + .7, m.z), '#ffd76a', 'stern', 16, { hoch: 2 }); UI.meld(`Sternbrocken: ${SP().lohn(d)}`, 2400); SP().sichere(); };
const TICK = {
  blut(e, dt, p) { if (R() < dt * 5) { const L = SP().wild.filter(w => w.da && w.f.g.visible && Math.hypot(w.f.g.position.x - p.x, w.f.g.position.z - p.z) < 30), w = L[R() * L.length | 0]; if (w) PB.fx.stoss(B.W.s, w.f.g.position.clone().add(V(0, .5 + R() * .8, 0)), '#ff3a2a', 'flamme', 1, { kraft: .5, hoch: 1.3, schwer: -.4, dauer: 1, gr: .3 }); } },
  stern(e, dt, p) {
    const W = B.W, seit = EV.fest ? (B.seit = (B.seit || 0) + dt) : (PB.tag().p - e.von) * TAG; let faellt = null;
    for (const m of B.L) { const a = seit - m.t; if (m.weg) continue; if (a > -1.3 && a < 0) { faellt = m; const k = 1 + a / 1.3, h = W.hoehe(m.x, m.z), z = V(m.x - 26 * (1 - k), h + 44 * (1 - k), m.z - 14 * (1 - k)); B.fall.position.copy(z); B.fall.lookAt(z.x - 26, z.y + 44, z.z - 14); B.kopf.position.copy(z); if (R() < dt * 40) PB.fx.stoss(W.s, z, '#ffcf70', 'stern', 1, { kraft: .8, dauer: .7, gr: .5, schwer: .6 }); }
      if (a >= 0 && a < 60 && !m.da) { m.da = true; const h = W.hoehe(m.x, m.z), b = new PB.Bau(); b.kug('#1c1618', 1.05, 0, -.02, 0, { s: [1, .1, 1] }); for (let i = 0; i < 7; i++) { const w = i * .9; b.kug('#4a4048', .16 + PB.los(e.nr + i) * .14, Math.sin(w) * 1.02, .06, Math.cos(w) * 1.02); } b.t(new T.IcosahedronGeometry(.36, 0), '#ffd76a', 0, .42, 0, .4, .3, .2, { licht: 1 }).t(new T.IcosahedronGeometry(.2, 0), '#fff0b8', .32, .26, .16, 1, .3, 0, { licht: 1 }).t(new T.IcosahedronGeometry(.15, 0), '#ffc24a', -.28, .22, .2, .2, 1, 0, { licht: 1 }); m.g = b.fertig(); m.g.position.set(m.x, h, m.z); B.G.add(m.g); m.l = glut('#ffd070', 3.2); m.l.position.set(0, .6, 0); m.g.add(m.l); if (a < 1.5) { const d = Math.hypot(p.x - m.x, p.z - m.z); PB.fx.stoss(W.s, V(m.x, h + .5, m.z), '#ffd98a', 'stern', 26, { kraft: 5, hoch: 3, dauer: 1.1, gr: .5 }); PB.fx.welle(W.s, V(m.x, h + .1, m.z), '#ffe0a0', 6); if (d < 45) PB.ton.fx('einschlag'); if (d < 2.6) UI.meld('Der war persönlich gemeint.'); } }
      if (m.da) { const k = a > 52 ? Math.max(0, 1 - (a - 52) / 8) : 1; m.l.material.opacity = k * (.75 + .25 * Math.sin(PB.uZeit.value * 5 + m.i)); if (a >= 60) { m.da = false; m.weg = true; m.g.removeFromParent(); } else if (Math.hypot(p.x - m.x, p.z - m.z) < 1.7) holBrocken(e, m); } }
    B.fall.visible = B.kopf.visible = !!faellt;
    /* Sternschnuppen weit oben */
    for (const n of B.nacht) { n.t += dt; if (n.t > 1.1) { n.t = -R() * 4.5; n.m.visible = false; } else if (n.t >= 0) { if (!n.m.visible) { const a = R() * 6.283, h = 95 + R() * 90; n.a = V(Math.sin(a) * 230, h, Math.cos(a) * 230); n.v = V(Math.cos(a) * 60, -34 - R() * 20, -Math.sin(a) * 60).multiplyScalar(R() < .5 ? 1 : -1); n.v.y = -Math.abs(n.v.y); n.m.visible = true; } n.m.position.copy(n.a).addScaledVector(n.v, n.t).add(V(p.x, 0, p.z)); n.m.lookAt(n.m.position.clone().sub(n.v)); n.m.material.uniforms.k.value = Math.sin(Math.min(1, n.t / 1.1) * Math.PI) * e.s; } }
  },
  asche(e, dt, p) { for (const f of B.flug) { const u = f.material.uniforms; u.m.value.copy(PB.kamera.position).lerp(p, .6); u.k.value = e.s; } for (const q of B.L) if (q.da) q.l.material.opacity = .45 + .25 * Math.sin(PB.uZeit.value * 2.4 + q.i); },
  zug(e, dt, p) {
    const W = B.W, r0 = W.c.grenze * .4, w0 = 1.55 / r0, t = EV.fest ? (B.seit = (B.seit || 0) + dt) : (PB.tag().p - e.von) * TAG, a0 = PB.los(e.nr * 3 + (W.c.nr || 5)) * 6.283; let nah = 99, n = null;
    const wo = a => { const r = r0 + Math.sin(a * 3 + e.nr) * 3.6; return [Math.sin(a) * r, Math.cos(a) * r]; };
    for (const g of B.geist) { const a = a0 + w0 * t - g.i * 2.15 / r0, [x, z] = wo(a), [x2, z2] = wo(a + .02), h = W.hoehe(x, z), y = Math.max(h, W.wasser ?? -9) + .12 + Math.sin(PB.uZeit.value * 2.2 + g.i * 1.7) * .09; g.g.position.set(x, y, z); g.g.rotation.y = Math.atan2(x2 - x, z2 - z); g.g.rotation.z = Math.sin(PB.uZeit.value * 1.6 + g.i) * .06; g.u.k.value = e.s; const l = g.g.children[2]; if (l) l.material.opacity = e.s * (.5 + .12 * Math.sin(PB.uZeit.value * 6 + g.i)); const d = Math.hypot(p.x - x, p.z - z); if (d < nah) { nah = d; n = g; } }
    const q = buch(e); if (nah < 4.2 && !q.fertig) { q.n = Math.min(e.soll, q.n + dt); if ((spruchT -= dt) < 0) { spruchT = 5.5 + R() * 2; SP().blase(n.f, REDEN[R() * REDEN.length | 0]); } } B.nah = nah;
  }
};
const tick = (dt, p) => {
  const S = SP(), W = S.W; if (!W || S.modus !== 'welt') return; const id = W.id, e = EV.jetzt(id);
  if (!e || B && (B.k !== e.k || B.nr !== e.nr || B.W !== W)) { if (B && B.W === W && !e) { UI.meld(ART[B.k].nach, 3600); } abbau(); } zeigChip(e);
  if (!e) { if (ORTE.includes(id) && !EV.fest) { const d = heute(), P = EV.plan(d), q = PB.tag().p, k = [P.tag, P.nacht].find(k => k && q > ART[k].von - .022 && q < ART[k].von); if (k && gewarnt !== d * 10 + KEYS.indexOf(k) && S.frei()) { gewarnt = d * 10 + KEYS.indexOf(k); UI.meld(ART[k].vor, 4200); } } return; }
  if (!B) { buch(e); B = { W, k: e.k, nr: e.nr, G: new T.Group() }; W.s.add(B.G); BAUE[e.k](e); }
  if (gesagt !== e.nr && S.frei() && e.rest > 12) { gesagt = e.nr; karte(e); if (e.k === 'blut' && !PB.funk.an) for (const w of S.wild) if (w.da && Math.hypot(w.f.g.position.x - p.x, w.f.g.position.z - p.z) > 24) S.setzWild(w); }
  TICK[e.k](e, dt, p); const q = buch(e); if (q.n >= e.soll && !q.fertig && S.frei()) lohn(e);
};
let fehler = 0; { const t0 = AB.tick, o0 = AB.orte, r0 = AB.raeume; AB.tick = (dt, p, v, stehen) => { t0(dt, p, v, stehen); if (!st()?.ereignis || fehler > 3) return; try { tick(dt, p); } catch (x) { fehler = 9; console.error('Ereignis', x); B?.G.removeFromParent(); B = null; zeigChip(null); } }; AB.raeume = () => { EV.weg(); r0(); };
  AB.orte = (W, L) => { o0(W, L); if (B?.k === 'asche' && B.W === W) for (const q of B.L || []) L.push({ x: q.x, z: q.z, r: 2.3, t: () => q.da ? 'Aschetruhe öffnen' : null, tu: () => { const e = EV.jetzt(); if (!q.da || e?.k !== 'asche') return; const b = buch(e), lv = stufeHier(W); q.da = false; q.l.visible = false; b.weg.push(q.i); b.n++; PB.ton.fx('truhe'); PB.fx.stoss(W.s, V(q.x, W.hoehe(q.x, q.z) + .9, q.z), '#ffb060', 'stern', 18, { hoch: 2 }); UI.meld(`Aus der Asche: ${PB.inventar.fund(1, lv)}, ${SP().lohn({ taler: 15 + lv * 3, schrott: 2 })}`, 4600); SP().sichere(); } }); }; }
/* Auf der kleinen und der großen Karte */
{ const KA = PB.weltkarte, p0 = KA.punkte; KA.punkte = g => { const L = p0(g); if (B && B.W === SP().W) { if (B.k === 'stern') for (const m of B.L || []) { if (m.da) L.push({ x: m.x, z: m.z, art: 'splitter', n: 'Sternbrocken' }); } if (B.k === 'asche') for (const q of B.L || []) { if (q.da) L.push({ x: q.x, z: q.z, art: 'truhe', n: 'Aschetruhe' }); } if (B.k === 'zug' && B.geist?.[0]) L.push({ x: B.geist[0].g.position.x, z: B.geist[0].g.position.z, art: 'auftrag', n: 'Totenzug' }); } return L; }; }
EV.stand = () => B;
})();
