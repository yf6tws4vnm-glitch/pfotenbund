/* Pawbound – Sichtprüfung: Pflanzen, Steine und Gras nur dort zeichnen, wo die Kamera hinschaut.
   Vorher ging jeder Baum und jeder Halm durch die Grafikeinheit, auch hinter dem Rücken und noch einmal für den Schatten.
   Hochkant sieht man nur etwa ein Fünftel davon. Am Bild ändert sich nichts, das Handy bleibt kühler. */
(() => {
'use strict';
const T = THREE, PB = window.PB, SI = PB.sicht = { an: true, linie: 48, L: [] };
const F = new T.Frustum(), M = new T.Matrix4(), E = new Float64Array(24), rad = 10;
const merk = (m, d) => { m.userData.schau = d; SI.L.push(m); const g = m.geometry, weg = () => { SI.L = SI.L.filter(q => q !== m); g.removeEventListener('dispose', weg); }; g.addEventListener('dispose', weg); };

/* Grasteppich: Büschel nach Feldern sortiert. Er wandert mit der Figur und wiederholt sich alle L Meter */
SI.teppich = (m, d, n, L, mitte) => {
  const K = rad, Z = Array.from({ length: K * K }, () => []), q = new Float32Array(n * 4), ab = new Uint32Array(K * K + 1); for (let i = 0; i < n; i++) Z[Math.min(K - 1, d[i * 4 + 1] * K | 0) * K + Math.min(K - 1, d[i * 4] * K | 0)].push(i);
  /* gemischt, damit weniger Gras überall gleichmäßig dünner wird */ let o = 0; Z.forEach((z, j) => { ab[j] = o; z.sort((a, b) => a * .618034 % 1 - b * .618034 % 1); for (const i of z) { q.set(d.subarray(i * 4, i * 4 + 4), o * 4); o++; } }); ab[K * K] = o;
  const at = new T.InstancedBufferAttribute(new Float32Array(q), 4); at.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('gi', at); m.geometry.instanceCount = n; m.userData.teil = 1; merk(m, { q, ab, K, L, mitte, at, alt: new Uint8Array(K * K), neu: new Uint8Array(K * K), teil: -1 });
};
/* Quader um ein Feld gegen die sechs Ebenen der Kamera. Höhe großzügig, das Gelände ist hügelig */
const feld = (x, y, z, h) => { for (let k = 0; k < 24; k += 4) if (E[k] * x + E[k + 1] * y + E[k + 2] * z + E[k + 3] + h * (Math.abs(E[k]) + Math.abs(E[k + 2])) + 8 * Math.abs(E[k + 1]) < 0) return false; return true; };
function gras(m, S, alles) {
  const { K, L, mitte: c, neu, alt, ab, q, at } = S, h = L / K / 2, halb = L / 2, teil = m.userData.teil ?? 1; let gleich = teil === S.teil;
  for (let j = 0; j < K * K; j++) {
    let v = alles ? 1 : 0; if (!v) { const x0 = ((((j % K + .5) / K * L - c.x) % L) + L) % L - halb, z0 = ((((j / K | 0) + .5) / K * L - c.z) % L + L) % L - halb;
      for (let a = -1; a < 2 && !v; a++) { const x = x0 + a * L; if (Math.abs(x) > halb + h) continue; for (let b = -1; b < 2; b++) { const z = z0 + b * L; if (Math.abs(z) > halb + h) continue; const dx = Math.max(0, Math.abs(x) - h), dz = Math.max(0, Math.abs(z) - h); if (dx * dx + dz * dz < halb * halb && feld(c.x + x, c.y, c.z + z, h)) { v = 1; break; } } } }
    neu[j] = v; if (v !== alt[j]) gleich = false;
  }
  if (gleich) return; let n = 0; for (let j = 0; j < K * K; j++) if (neu[j]) { const a = ab[j], z = Math.round((ab[j + 1] - a) * teil); at.array.set(q.subarray(a * 4, (a + z) * 4), n * 4); n += z; }
  alt.set(neu); S.teil = teil; at.clearUpdateRanges(); if (n) at.addUpdateRange(0, n * 4); at.needsUpdate = true; m.geometry.instanceCount = n;
}

/* Bäume, Büsche, Felsen: je Stück eine Kugel. Reihenfolge: nah im Bild, fern im Bild, nur im Schattenlicht. Die Umrisslinie bekommt nur die erste Gruppe */
SI.menge = (m, k) => {
  const n = m.count, g = m.geometry; g.boundingBox || g.computeBoundingBox(); const cy = (g.boundingBox.min.y + g.boundingBox.max.y) / 2, p = g.attributes.position; let r = 0; for (let i = 0; i < p.count; i++) r = Math.max(r, Math.hypot(p.getX(i), p.getY(i) - cy, p.getZ(i)));
  const a = new Float32Array(m.instanceMatrix.array), f = m.instanceColor && new Float32Array(m.instanceColor.array), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const s = Math.hypot(a[i * 16], a[i * 16 + 1], a[i * 16 + 2]); B[i * 4] = a[i * 16 + 12]; B[i * 4 + 1] = a[i * 16 + 13] + cy * s; B[i * 4 + 2] = a[i * 16 + 14]; B[i * 4 + 3] = r * s + .4; }
  m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor?.setUsage(T.DynamicDrawUsage); merk(m, { a, f, B, n, k, alt: new Uint16Array(n), z: -1, nah: -1 });
};
const G1 = [], G2 = [], G3 = [];
function menge(m, S, cam, so, alles) {
  const { B, n } = S; G1.length = G2.length = G3.length = 0; const c = cam.position;
  for (let i = 0; i < n; i++) {
    const x = B[i * 4], y = B[i * 4 + 1], z = B[i * 4 + 2], r = B[i * 4 + 3]; let v = true; if (!alles) for (let k = 0; k < 24; k += 4) if (E[k] * x + E[k + 1] * y + E[k + 2] * z + E[k + 3] < -r) { v = false; break; }
    if (v) (alles || Math.hypot(x - c.x, y - c.y, z - c.z) - r < SI.linie ? G1 : G2).push(i); else if (so && Math.abs((x - so.x) * so.ax + (z - so.z) * so.az) < so.w + r && Math.abs((x - so.x) * so.bx + (y - so.y) * so.by + (z - so.z) * so.bz) < so.w + r) G3.push(i);
  }
  const z = G1.length + G2.length + G3.length, nah = G1.length; let gleich = z === S.z && nah === S.nah, o = 0; for (const G of [G1, G2, G3]) for (const i of G) { if (S.alt[o] !== i) { gleich = false; S.alt[o] = i; } o++; }
  if (gleich) return; S.z = z; S.nah = nah; const A = m.instanceMatrix, C = m.instanceColor; for (let j = 0; j < z; j++) { const i = S.alt[j]; A.array.set(S.a.subarray(i * 16, i * 16 + 16), j * 16); if (S.f) C.array.set(S.f.subarray(i * 3, i * 3 + 3), j * 3); }
  for (const [q, w] of [[A, 16], [C, 3]]) if (q) { q.clearUpdateRanges(); if (z) q.addUpdateRange(0, z * w); q.needsUpdate = true; } m.count = z; if (S.k) S.k.count = nah;
}

/* Schattenlicht der Szene: Mittelpunkt, Breite und die beiden Achsen quer zum Licht */
const d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), auf = new T.Vector3(0, 1, 0);
const licht = s => { let so = s.userData.schaulicht; if (!so || !so.parent) so = s.userData.schaulicht = s.children.find(o => o.isDirectionalLight && (o.castShadow || o.userData.schatten)); if (!so?.castShadow) return null; const t = so.target.position; d.copy(so.position).sub(t).normalize(); a.crossVectors(auf, d).normalize(); b.crossVectors(d, a); return { x: t.x, y: t.y, z: t.z, w: so.shadow.camera.right + 1, ax: a.x, az: a.z, bx: b.x, by: b.y, bz: b.z }; };
/* Vor jedem Bild, wenn die Kamera steht */
SI.pruefe = (s, cam) => {
  if (!SI.L.length || !s) return; cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); F.planes.forEach((p, i) => { E[i * 4] = p.normal.x; E[i * 4 + 1] = p.normal.y; E[i * 4 + 2] = p.normal.z; E[i * 4 + 3] = p.constant; }); const so = licht(s), alles = !SI.an;
  for (const m of SI.L) { let w = m, da = true; while (w.parent) { if (!w.visible) { da = false; break; } w = w.parent; } if (!da || w !== s) continue; const S = m.userData.schau; if (S.q) gras(m, S, alles); else menge(m, S, cam, so, alles); }
};
})();
