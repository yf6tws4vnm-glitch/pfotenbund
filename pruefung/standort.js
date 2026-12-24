/* Prüfhilfe: await standort('hafen', 2.7) sucht freie, ebene Plätze nahe am Ankommen; liefert [x, z, Blick zum Weg, Abstand] */
window.standort = async (id, r = 2.7, von = 6, bis = 26) => {
  const G = __spiel; if (G.W.id !== id) await G.reise(id); const W = G.W, c = W.c, E = [], [sx, sz] = c.start, w_ = []; for (const w of c.wege) for (let i = 0; i < w.length - 1; i++) { const n = Math.ceil(Math.hypot(w[i + 1][0] - w[i][0], w[i + 1][1] - w[i][1])); for (let k = 0; k <= n; k++) w_.push([w[i][0] + (w[i + 1][0] - w[i][0]) * k / n, w[i][1] + (w[i + 1][1] - w[i][1]) * k / n]); }
  for (let x = -34; x <= 34; x += 1) for (let z = -34; z <= 40; z += 1) {
    const d = Math.hypot(x - sx, z - sz); if (d < von || d > bis) continue; let nah = [99]; for (const p of w_) { const e = Math.hypot(p[0] - x, p[1] - z); if (e < nah[0]) nah = [e, ...p]; } if (nah[0] < r + .8 || nah[0] > r + 5.5) continue;
    if (Math.hypot(x, z) > (c.grenze || c.R) - r - 1.5) continue; if (W.kreise.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2] + r + .35)) continue; if (G.leute.some(l => Math.hypot(l.x - x, l.z - z) < r + 2)) continue; if (G.orte.some(l => Math.hypot(l.x - x, l.z - z) < r + Math.min(3, l.r))) continue; if ((PB.PLAETZE[id] || []).some(p => p[4] && Math.hypot(p[1] - x, p[2] - z) < p[4] + r + .2)) continue; if ((c.fluessig || []).some(f => Math.hypot(f[1] - x, f[2] - z) < f[3] + r + 1)) continue;
    const H = []; for (let i = 0; i < 12; i++) for (const q of [.5, 1]) H.push(W.hoehe(x + Math.sin(i * .5236) * r * q, z + Math.cos(i * .5236) * r * q)); const st = Math.max(...H) - Math.min(...H); if (st > .55) continue;
    E.push([x, z, +Math.atan2(nah[1] - x, nah[2] - z).toFixed(2), +d.toFixed(1), +st.toFixed(2), +nah[0].toFixed(1)]);
  }
  return E.sort((a, b) => a[3] + a[4] * 14 - b[3] - b[4] * 14).slice(0, 6);
};
