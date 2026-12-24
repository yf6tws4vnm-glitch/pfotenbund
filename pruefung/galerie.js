/* Prüfhilfe: zeigt Figuren nebeneinander. galerie([{art}|{avatar}, …], {b:220, dreh:.5}) · galerieZu() */
(() => {
const T = THREE; let R;
window.galerie = async (L, o = {}) => {
  const B = o.b || 220; document.querySelector('#galerie')?.remove(); const d = document.createElement('div'); d.id = 'galerie'; d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#3a3840;display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px;overflow:auto;color:#fff;font:12px sans-serif'; document.body.append(d);
  R ||= new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(B * 2, B * 2, false); const S = new T.Scene(); S.background = new T.Color(o.grund || '#6a6a74'); const h = new T.HemisphereLight('#c8d0e0', '#4a4050', 1.6), s = new T.DirectionalLight('#ffe8c8', 1.9); s.position.set(3, 5, 6); S.add(h, s);
  for (const m of L) { const f = m.avatar ? PB.mensch(m.avatar) : PB.figurVon(m); f.tick(.01); if (m.zust) { f.setze(m.zust); for (let i = 0; i < 12; i++) f.tick(.03); } S.add(f.g); f.g.rotation.y = o.dreh ?? .45; f.g.updateMatrixWorld(true); const g = f.innen.children.find(q => q.isSkinnedMesh).geometry; g.computeBoundingBox(); const k = f.R.gr, bb = g.boundingBox, H = bb.max.y * k, W_ = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * k, r = Math.max(H, W_ * .9), C = new T.PerspectiveCamera(26, 1, .1, 60); C.position.set(0, H * .55 + r * .28, r * 2.75); C.lookAt(0, H * .48, 0); R.render(S, C); const c = document.createElement('canvas'); c.width = c.height = B; c.getContext('2d').drawImage(R.domElement, 0, 0, B, B); const e = document.createElement('div'); e.append(c, document.createElement('br'), (m.t || m.art || (m.avatar.koerper + ' ' + (m.avatar.kopf || '') + ' ' + (m.avatar.mal || ''))) + ' ' + g.attributes.position.count); d.append(e); f.weg(); await new Promise(q => setTimeout(q)); }
  return L.length;
};
window.galerieZu = () => document.querySelector('#galerie')?.remove();
})();
