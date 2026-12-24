/* Pawbound – Gelände: Hügel, Kanzeln und Mulden zwischen den Wegen. Je Region immer dieselbe Lage, auf allen Geräten gleich */
(() => {
'use strict';
const PB = window.PB, { sstep } = PB, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;

/* Große Bauten und Plätze, die eben stehen müssen: [x, z, Radius] */
const BELEGT = {
  wiese: [[-31, 31, 5.8], [24, 39, 6.6], [-25, 34, 5.6], [-18, 6, 3], [-35, 2, 10], [-42, -31, 4.4], [24, -9, 2], [49, 0, 3.5], [-5, 40, 4.3], [12, 33, 3], [-18, -24, 3.7], [-23, -17, 4.5]],
  glut: [[25, 4, 10.4], [-24, -24, 8.8], [-14, 40, 5], [-23, 23, 6.9], [-1, -25, 3.8], [16, 7, 2.2], [27, -6, 2.4], [-33, -20, 2.8], [-45, 13, 3.5], [32, -17, 4.5], [-17, 28, 2.8], [31, 13, 4.4], [-24, 16, 4.5]],
  koralle: [[20, -4, 12], [-28, 34, 3.8], [13, 40, 2.3], [-12, 41, 2.3], [24, 39, 2.3], [-31, -34, 5.5], [12, -2, 2.8], [42, -6, 3.5], [-13, -22, 9], [-30, -14, 6.6], [-6, 46, 2.2]],
  frost: [[-24, 14, 12.5], [27, -20, 9.4], [21, 40, 6], [-23, 40, 5.1], [0, -2, 3.8], [-32, -34, 3.5], [-24, -3, 7], [30, -11, 2], [8, -28, 4.5]],
  sterne: [[24, 10, 10.4], [0, 12, 3.6], [1, -21, 3.9], [-17, 43, 6.1], [39, -21, 5.8], [-41, -4, 4.5], [39, 31, 3], [-31, 33, 3.5], [-22, -22, 3.5], [21, -2, 5.7]],
  rost: [[-23, -6, 8.3], [31, 15, 10.7], [38, -9, 6.5], [30, 32, 9], [20, 39, 4.6], [11, 26, 4.5], [-13, 6, 2.9], [13, 2, 2.7], [22, -28, 5.8], [-32, -27, 6.9], [-38, 5, 3.9], [13, -38, 3.5], [-22, 37, 3.3], [44, 2, 3.7], [37, 15, 4.9]],
  ofen: [[29, 25, 9.4], [0, 0, 24], [16, 15, 5], [-9, 32, 5.8], [13, -24, 6], [43, 9, 7], [39, -20, 7.3], [-32, -24, 8.6], [25, 16, 4.4]]
};
/* n: Anzahl, k: Höhe je Meter Radius, r: Radien, kanzel: Anteil mit flacher Kuppe und steiler Flanke */
const ART = {
  wiese: { n: 13, k: .36, r: [7, 14], kanzel: .3 }, glut: { n: 13, k: .4, r: [6, 13], kanzel: .75 }, koralle: { n: 10, k: .25, r: [6, 12], kanzel: .1 }, frost: { n: 13, k: .42, r: [7, 14], kanzel: .45 },
  sterne: { n: 9, k: .34, r: [6, 11], kanzel: .4 }, rost: { n: 12, k: .38, r: [6, 12], kanzel: .2 }, ofen: { n: 11, k: .34, r: [6, 12], kanzel: .3 }
};

PB.gelaende = (id, c, weg) => {
  const A = ART[id], L = []; if (!A) return { L, h: () => 0, nah: () => false };
  let s = c.saat * 7919 + 17; const z_ = () => (s = s * 16807 % 2147483647) / 2147483647;
  const fest = [...BELEGT[id], ...c.fluessig.map(([, a, b, r]) => [a, b, r * 1.02]), [c.start[0], c.start[1], 8], [c.schrein[0], c.schrein[1], 8.5], ...(c.boss ? [[c.boss[0], c.boss[1], 10], [c.boss[0], c.boss[1] - 8, 10]] : []), ...(c.npc ? [[c.npc[1], c.npc[2], 2.5]] : [])];
  for (let i = 0; i < 2600 && L.length < A.n; i++) {
    /* Erst die großen Kuppen setzen, dann die Lücken mit kleineren füllen */
    const q = 1 - i / 2600, a = z_() * 6.283, d = Math.sqrt(z_()) * (c.grenze - 3), x = sin(a) * d, z = cos(a) * d, r = A.r[0] + (A.r[1] - A.r[0]) * Math.min(1, q * (.55 + z_() * .6)), w = z_() * 3.14, e = .72 + z_() * .28, ph = z_() * 6.283, art = z_();
    if (d + r * .62 > c.grenze || weg(x, z) < r * .86 + 1.4 || fest.some(([p, o, m]) => hyp(x - p, z - o) < r * .84 + m) || L.some(k => hyp(x - k.x, z - k.z) < (r + k.r) * .62)) continue;
    L.push({ x, z, r, h: r * A.k * (.85 + z_() * .3), co: cos(w), si: sin(w), e, ph, kanzel: r > 7.5 && art < A.kanzel });
  }
  const h = (x, z) => {
    let y = 0; for (const k of L) { const dx = x - k.x, dz = z - k.z; if (dx > k.r * 1.1 || dx < -k.r * 1.1 || dz > k.r * 1.1 || dz < -k.r * 1.1) continue; const u = dx * k.co + dz * k.si, v = (dz * k.co - dx * k.si) / k.e, d = hyp(u, v) / k.r + .06 * sin(x * .62 + k.ph) * cos(z * .55 - k.ph); if (d < 1) y += k.h * (1 - sstep(k.kanzel ? .3 : 0, 1, d)); } return y;
  };
  return { L, h, nah: (x, z) => L.some(k => Math.abs(x - k.x) < k.r * 1.1 && Math.abs(z - k.z) < k.r * 1.1) };
};
})();
