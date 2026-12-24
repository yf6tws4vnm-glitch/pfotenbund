/* Pawbound – Spuren: Fuß- und Pfotenabdrücke, Schrittgeräusche je Untergrund und Laufstaub, ausgelöst vom Aufsetzen der Füße (gang.js) */
(() => {
'use strict';
const PB = window.PB, T = window.THREE, SU = PB.tritte = {}, SP = () => PB.spiel, N = 260, V = (x, y, z) => new T.Vector3(x, y, z);
const SCHNEE = ['frost', 'ofen'];
/* Eine einzige Fläche je Abdruck, alle zusammen in einem Zeichenaufruf. Die Form malt der Shader: Stiefel (0), Pfote (1), Huf (2) */
let M = null, O, D, E, nr = 0; const uhr = { value: 0 }, farbe = { value: new T.Color('#0c0808') }, kraft = { value: .3 }, lang = { value: 18 };
function bau(s) {
  if (M) { M.removeFromParent(); M.geometry.dispose(); } const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
  O = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); D = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); E = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2); for (let i = 0; i < N; i++) D.setXYZW(i, 0, 1, -999, 0); g.setAttribute('o', O); g.setAttribute('d', D); g.setAttribute('e', E); g.instanceCount = N;
  M = new T.Mesh(g, SU.mat ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uT: uhr, uF: farbe, uK: kraft, uL: lang },
    vertexShader: 'attribute vec4 o,d;attribute vec2 e;varying vec2 q;varying float a,k;uniform float uT,uL;void main(){q=uv*2.-1.;k=d.w;float t=uT-d.z,w=length((viewMatrix*vec4(o.xyz,1.)).xyz);a=smoothstep(uL,uL*.45,t)*smoothstep(0.,.06,t)*smoothstep(26.,17.,w);vec3 p=position*vec3(d.x,1.,d.y);float c=cos(o.w),s=sin(o.w);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);p.y=p.x*e.x+p.z*e.y;if(a<=0.)p=vec3(0.);gl_Position=projectionMatrix*viewMatrix*vec4(o.xyz+p,1.);}',
    fragmentShader: 'varying vec2 q;varying float a,k;uniform vec3 uF;uniform float uK;float e(vec2 p,vec2 r){return smoothstep(1.,.62,length(p/r));}void main(){float m;vec2 p=vec2(q.x,-q.y);if(k<.5){m=max(e(p-vec2(0.,-.36),vec2(.74,.58)),e(p-vec2(0.,.62),vec2(.6,.36)));m*=.72+.28*step(.35,fract(p.y*3.6));}else if(k<1.5){m=e(p-vec2(0.,.34),vec2(.62,.5));m=max(m,e(p-vec2(-.68,-.2),vec2(.24,.32)));m=max(m,e(p-vec2(-.25,-.62),vec2(.24,.34)));m=max(m,e(p-vec2(.25,-.62),vec2(.24,.34)));m=max(m,e(p-vec2(.68,-.2),vec2(.24,.32)));}else{m=max(e(p-vec2(-.4,0.),vec2(.36,.85)),e(p-vec2(.4,0.),vec2(.36,.85)));}float g=m*a*uK;if(g<.012)discard;gl_FragColor=vec4(uF,g);}' }));
  M.frustumCulled = false; M.renderOrder = 1; s.add(M);
}
const setz = (W, x, z, r, b, l, art) => { const h = .16, y = W.boden(x, z), i = nr = (nr + 1) % N; O.setXYZW(i, x, y + .022, z, r); D.setXYZW(i, b, l, uhr.value, art); E.setXY(i, (W.boden(x + h, z) - y) / h, (W.boden(x, z + h) - y) / h); O.needsUpdate = D.needsUpdate = E.needsUpdate = true; };
/* Untergrund an einer Stelle: holz, nass, schnee, weg oder gras */
SU.grund = (W, x, z) => W.aufSteg?.(x, z) ? 'holz' : W.nass(x, z, .98) ? 'nass' : SCHNEE.includes(W.id) ? 'schnee' : PB.U.uNass?.value > .3 ? 'nass' : W.weg(x, z) < 1.5 ? 'weg' : 'gras';
const TON = { holz: 'trittHolz', nass: 'trittNass', schnee: 'trittSchnee', weg: 'trittWeg', gras: 'trittGras' };
/* f: Figur, q: Bein, a: Gangart, laut: 1 = hörbar mit Staub, 0 = nur Abdruck */
const tritt = (f, q, a, laut) => {
  const S = SP(), W = S?.W; if (!W || S.modus !== 'welt' || f.zust === 'reit' || !f.g.visible) return; const k = f.innen.scale.y * f.g.scale.y, p = f.g.position, r = f.g.rotation.y, s = Math.sin(r), c = Math.cos(r), vier = f.R.gang === 'vier', l = q ? q.x * k : 0, v = q ? (q.a[1] + (a?.X || 0) * .45) * k + (vier ? .03 : .06) : 0, x = p.x + c * l + s * v, z = p.z - s * l + c * v;
  const g = SU.grund(W, x, z), tempo = f.gg.v, gross = q ? q.L * k : .3; if (M && q && g !== 'holz' && g !== 'nass') { const b = vier ? Math.min(.62, .1 + gross * .28) : .125 * k; setz(W, x, z, r, b, vier ? b * 1.06 : .3 * k, vier ? f.huf ? 2 : 1 : 0); }
  if (!laut) return; if (f.duck > .5) return PB.ton.fx(g === 'nass' ? 'trittNass' : 'trittLeis'); PB.ton.fx(TON[g]); const o = V(x, W.boden(x, z) + .06, z), viel = tempo * k > 5.2;
  if (g === 'nass') PB.fx.stoss(W.s, o, '#b8d8f0', 'tropfen', viel ? 5 : 2, { kraft: viel ? 1.7 : .9, hoch: viel ? 1.8 : 1.1, dauer: .45, gr: .13 });
  else if (g === 'schnee') PB.fx.stoss(W.s, o, '#ffffff', 'rund', viel ? 3 : 1, { kraft: .7, hoch: .9, schwer: 1.5, dauer: .5, gr: .24 });
  else if (viel && g !== 'holz') { const gras = g === 'gras' && W.c.grasN > 6000; PB.fx.stoss(W.s, o, g === 'weg' ? W.c.weg[1] : W.c.gras[1], gras ? 'blatt' : 'rund', gras ? 2 : 3, { kraft: .8, hoch: gras ? 1.8 : .8, schwer: gras ? 3 : -.4, dauer: .6, gr: gras ? .2 : .36 }); }
};
/* Einmal je Bild aus der Weltschleife: meldet Held, Begleiter und Mitspieler an */
SU.tick = (W, dt, held, folge, P) => {
  uhr.value += dt; if (SU.W !== W) { SU.W = W; nr = 0; bau(W.s); const s = SCHNEE.includes(W.id); farbe.value.set(s ? '#3a4a70' : '#0c0808'); kraft.value = s ? .5 : .3; lang.value = s ? 45 : 18; }
  const reit = held.zust === 'reit'; held.auf ||= (q, a) => tritt(held, q, a, 1); folge.forEach((f, i) => { f.laut = reit && PB.abenteuer.reitet() === i ? 1 : 0; f.auf ||= (q, a) => tritt(f, q, a, f.laut); }); if (P?.fig) P.fig.auf ||= (q, a) => tritt(P.fig, q, a, 0);
};
})();
