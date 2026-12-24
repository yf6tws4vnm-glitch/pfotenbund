/* Prüfhilfe: Bewegungsstreifen. gangschau([{ m: {art} | { avatar }, v: Tempo, zust }], { n: Bilder je Reihe, b: Breite, seite: Blickwinkel }) – Boden mit Strichen alle 0,5 Einheiten, damit rutschende Füße auffallen · rutscht(m, v) misst den Schlupf */
(() => {
const T = THREE; let R; const bau = q => q.m?.art ? PB.figurVon(q.m) : PB.mensch(q.m?.avatar || q.m);
window.gangschau = async (L, o = {}) => {
  const n = o.n || 8, B = o.b || 150, H = o.h || Math.round(B * 1.25); document.querySelector('#gangschau')?.remove(); const d = document.createElement('div'); d.id = 'gangschau'; d.style.cssText = `position:fixed;inset:0;z-index:999;background:#3a3840;display:grid;grid-template-columns:repeat(${n},${B}px);gap:2px;overflow:auto;color:#fff;font:11px sans-serif;align-content:start`; document.body.append(d);
  R ||= new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(B * 2, H * 2, false); const S = new T.Scene(); S.background = new T.Color('#6a6a74'); const h = new T.HemisphereLight('#c8d0e0', '#4a4050', 1.7), s = new T.DirectionalLight('#ffe8c8', 1.9); s.position.set(3, 5, 4); S.add(h, s);
  const st = o.steig || 0, boden = new T.Group(); for (let i = -20; i < 60; i++) { const q = new T.Mesh(new T.BoxGeometry(3, .02, .24), new T.MeshBasicMaterial({ color: i % 2 ? '#4a4a55' : '#8a8a96' })); q.position.set(0, i * .25 * st - .012, i * .25); q.rotation.x = -Math.atan(st); boden.add(q); } S.add(boden); const alt = PB.gang.boden; PB.gang.boden = (x, z) => z * st;
  for (const q of L) {
    const f = bau(q), z0 = f.innen.scale.y; S.add(f.g); f.blinz = 9; f.steht = 1; f.g.rotation.y = 0; if (q.ger) PB.geraet(f, q.ger); if (q.zust) f.setze(q.zust); if (q.sitzH !== undefined) f.sitzH = q.sitzH; const D = 1 / 60, v = q.v || 0; let z = 0; const vor = q.vor ?? 90; for (let i = 0; i < vor; i++) { z = (z + v * D) % 4; if (i && Math.abs(z - f.g.position.z) > 2) f.gg.x = null; f.g.position.z = z; f.tempo = v; f.g.position.y = z * st; f.tick(D); }
    const L_ = f.R.gelenke?.L || .4, a = v ? PB.gang.art(v / z0, L_, f.R.gang === 'vier') : null, T_ = q.dauer || (a && f.R.gelenke?.L ? 1 / Math.min(4.6, a.f) : v ? .7 : 1.4), N = 6; 
    f.g.updateMatrixWorld(true); const gm = f.innen.children.find(e => e.isSkinnedMesh).geometry; gm.computeBoundingBox(); const hoch = gm.boundingBox.max.y * z0, r = Math.max(hoch * 1.12, (gm.boundingBox.max.z - gm.boundingBox.min.z) * z0 * 1.05 * H / B), C = new T.PerspectiveCamera(22, B / H, .1, 60), w = o.seite ?? 1.35;
    for (let i = 0; i < n; i++) { R.render(S, (C.position.set(Math.sin(w) * r * 2.75, hoch * .5 + r * .25 + f.g.position.y, z + Math.cos(w) * r * 2.75), C.lookAt(0, hoch * .46 + f.g.position.y, z), C)); const c = document.createElement('canvas'); c.width = B; c.height = H; c.getContext('2d').drawImage(R.domElement, 0, 0, B, H); d.append(c); for (let j = 0; j < N; j++) { z += v * T_ / n / N; f.g.position.z = z; f.g.position.y = z * st; f.tempo = v; f.tick(T_ / n / N); } }
    f.weg();
  }
  PB.gang.boden = alt; return L.length;
};
window.gangschauZu = () => document.querySelector('#gangschau')?.remove();
/* Schlupf: Wie weit wandert ein Fuß in der Welt, während er am Boden stehen soll? In Anteilen der Beinlänge */
window.rutscht = (m, v) => {
  const f = bau({ m }), D = 1 / 120, S = new T.Scene(), p = new T.Vector3(); S.add(f.g); f.g.rotation.y = 0; let z = 0; const Q = f.R.gelenke, g = f.innen.scale.y; if (!Q?.L) { f.weg(); return null; } const M = {}; let schlimm = 0, tief = 0, luft = 0;
  for (let i = 0; i < 600; i++) { z += v * D; f.g.position.z = z; f.tempo = v; f.tick(D); if (i < 240) continue; f.g.updateMatrixWorld(true); for (const b of Q.bein) { if (!b.kn) continue; f.k(b.fu).getWorldPosition(p); const h = p.y / g - b.a[0], unten = h < b.L * .02, q = M[b.n]; tief = Math.min(tief, h / b.L); if (unten) { if (q !== undefined && q !== null) schlimm = Math.max(schlimm, Math.abs(p.z - q) / g / b.L); else M[b.n] = p.z; } else { M[b.n] = null; } } }
  f.weg(); return [+schlimm.toFixed(3), +tief.toFixed(3)];
};
})();
