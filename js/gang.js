/* Pawbound – Gangart: Knie, Ellbogen und Knöchel für jedes Skelett, Schritte nach gelaufener Strecke, feste Füße am Boden, Gehen, Traben, Galoppieren, Hüpfen, Schweben, Sitzen, Liegen */
(() => {
'use strict';
const PB = window.PB, { sstep, lerp } = PB, G = PB.gang = {}, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, grenz = (x, a, b) => Math.max(a, Math.min(b, x)), rund = x => x - Math.floor(x);

/* ---------- Gelenke: Das Rezept kennt nur ganze Beine und Arme. Hier kommen Knie, Knöchel und Ellbogen dazu ---------- */
const spitzen = P => P.flatMap(p => p.t ? [[p.x, p.y, p.z], [p.x2, p.y2, p.z2]] : [[p.x, p.y, p.z]]);
const naechste = (S, y, weit) => { let b = null, d = weit; for (const q of S) { const e = Math.abs(q[1] - y); if (e < d) { d = e; b = q; } } return b; };
G.gelenke = R => {
  if (R.gelenke) return R.gelenke; const Q = R.gelenke = { bein: [], arm: [], L: 0 };
  for (const [n, , x, y, z] of [...R.kn]) {
    const P = R.prims.filter(p => p.bn === n); if (!P.length) continue;
    if (n.startsWith('bein')) {
      const boden = Math.min(...P.map(p => p.t ? Math.min(p.y - p.r, p.y2 - p.r2) : p.y - p.sy)), L = y - boden, b = { n, h: [y, z], boden, L, sohle: [Math.min(...P.map(p => p.t ? Math.min(p.z - p.r, p.z2 - p.r2) : p.z - p.sz)) - z, Math.max(...P.map(p => p.t ? Math.max(p.z + p.r, p.z2 + p.r2) : p.z + p.sz)) - z], hinten: n.startsWith('beinH'), rechts: n.endsWith('R'), x, a: [boden, z] };
      /* Krabben tragen mehrere Beine an einem Knochen. Die knicken nicht, sie krabbeln */
      { const F = spitzen(P).filter(q => q[1] < boden + L * .4).map(q => q[2]); if (F.length > 1 && Math.max(...F) - Math.min(...F) > L * .8) { Q.krabbe = 1; Q.bein.push(b); continue; } }
      if (L >= .17 && (R.gang === 'vier' || R.gang === 'zwei')) {
        const S = spitzen(P), zwei = R.gang === 'zwei', ay = boden + L * (zwei ? .145 : .2), ky = boden + L * (zwei ? .55 : b.hinten ? .47 : .52), a = naechste(S, ay, L * .2) || naechste(S, ay, 9), f = (y - ky) / (y - ay), k = naechste(S, ky, L * .06);
        const K = [k ? k[0] : lerp(x, a[0], f), ky, k ? k[2] : lerp(z, a[2], f)], A = [a[0], ay, a[2]], s = n.slice(4); b.kn = 'knie' + s; b.fu = 'fuss' + s;
        R.kn.push([b.kn, n, ...K], [b.fu, b.kn, ...A]); b.k = [K[1], K[2]]; b.a = [A[1], A[2]]; b.x = A[0]; b.wk = L * .13; b.wa = L * .07; b.dick = Math.min(L * .4, Math.max(L * .08, ...P.filter(p => p.t && Math.min(p.y - p.r, p.y2 - p.r2) < ky).map(p => p.y < p.y2 ? p.r : p.r2))); b.l1 = Math.hypot(y - K[1], z - K[2]); b.l2 = Math.hypot(K[1] - A[1], K[2] - A[2]); b.w1 = Math.atan2(K[2] - z, y - K[1]); b.w2 = Math.atan2(A[2] - K[2], K[1] - A[1]);
      }
      Q.bein.push(b); if (b.kn) Q.L = Math.max(Q.L, L - 0);
    } else if (/^arm[LR]$/.test(n) && R.gang === 'zwei') {
      let e = null, d = 0; for (const q of spitzen(P)) { const l = Math.hypot(q[0] - x, q[1] - y, q[2] - z); if (l > d) { d = l; e = q; } } if (d < .22) continue;
      const v = [e[0] - x, e[1] - y, e[2] - z].map(q => q / d), t = d * .43; let k = null, m = d * .12; for (const q of spitzen(P)) { const w = Math.abs((q[0] - x) * v[0] + (q[1] - y) * v[1] + (q[2] - z) * v[2] - t); if (w < m) { m = w; k = q; } } k ||= [x + v[0] * t, y + v[1] * t, z + v[2] * t];
      const m2 = 'ell' + n.slice(3); R.kn.push([m2, n, ...k]); Q.arm.push({ n, ell: m2, o: [x, y, z], v, t: (k[0] - x) * v[0] + (k[1] - y) * v[1] + (k[2] - z) * v[2], w: d * .1 });
    }
  }
  return Q;
};
/* Verteilt die Gewichte der Beine und Arme auf die neuen Gelenke. Die Form selbst bleibt gleich */
G.beuge = (geo, R, map) => {
  const Q = R.gelenke, A = geo.attributes, P = A.position.array, I = A.skinIndex.array, W = A.skinWeight.array, N = P.length / 3, B = {}; if (!Q) return;
  for (const b of Q.bein) if (b.kn) B[map[b.n]] = (x, y, z) => { /* Was vor oder hinter dem Schienbein herausragt, ist Fuß, auch der hohe Spann kurzer Stummelbeine */ const o = sstep(b.k[0] - b.wk, b.k[0] + b.wk, y), u = Math.max(o, sstep(b.a[0] - b.wa, b.a[0] + b.wa, y - Math.max(0, Math.abs(z - b.a[1]) - b.dick * .75) * 2.4)); return [[map[b.n], o], [map[b.kn], (1 - o) * u], [map[b.fu], (1 - o) * (1 - u)]]; };
  for (const a of Q.arm) B[map[a.n]] = (x, y, z) => { const o = 1 - sstep(a.t - a.w, a.t + a.w, (x - a.o[0]) * a.v[0] + (y - a.o[1]) * a.v[1] + (z - a.o[2]) * a.v[2]); return [[map[a.n], o], [map[a.ell], 1 - o]]; };
  if (!Object.keys(B).length) return;
  /* Hängt eine Hand neben Hüfte oder Rock, gehören die beiden trotzdem nicht zusammen: Arm und Rumpf teilen sich nur die Haut rund um die Schulter */
  const AM = Q.arm.map(a => ({ i: map[a.n], o: a.o, l: Math.hypot(...a.o.map((q, k) => (R.prims.filter(p => p.bn === a.n).flatMap(p => p.t ? [[p.x2, p.y2, p.z2]] : [[p.x, p.y, p.z]]).reduce((b, e) => { const d = Math.hypot(e[0] - a.o[0], e[1] - a.o[1], e[2] - a.o[2]); return d > b[3] ? [...e, d] : b; }, [...a.o, 0]))[k] - q)) }));
  for (let i = 0; i < N; i++) {
    for (const a of AM) { const e = i * 4; let s = 0, m = 0, eigen = false; for (let k = 0; k < 4; k++) { if (W[e + k] > m) { m = W[e + k]; eigen = I[e + k] === a.i; } if (I[e + k] === a.i) s += W[e + k]; } if (s <= 0 || s >= .9999) continue; const f = 1 - sstep(.2 * a.l, .42 * a.l, Math.hypot(P[i * 3] - a.o[0], P[i * 3 + 1] - a.o[1], P[i * 3 + 2] - a.o[2])); if (f >= 1) continue; let n = 0; for (let k = 0; k < 4; k++) { if ((I[e + k] === a.i) !== eigen) W[e + k] *= f; n += W[e + k]; } for (let k = 0; k < 4; k++) W[e + k] /= n; }
    let da = false; for (let k = 0; k < 4; k++) if (W[i * 4 + k] > 0 && B[I[i * 4 + k]]) da = true; if (!da) continue;
    const L = []; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k], j = I[i * 4 + k]; if (!(w > 0)) continue; if (B[j]) { for (const [m, q] of B[j](P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) if (q > .001) L.push([m, w * q]); } else L.push([j, w]); }
    L.sort((a, b) => b[1] - a[1]); let s = 0; for (let k = 0; k < 4; k++) s += L[k]?.[1] || 0; for (let k = 0; k < 4; k++) { I[i * 4 + k] = L[k]?.[0] || 0; W[i * 4 + k] = (L[k]?.[1] || 0) / s; }
  }
  A.skinIndex.needsUpdate = A.skinWeight.needsUpdate = true;
};
/* Feste Zierteile unterhalb eines Gelenks wandern mit → [Knochen, Versatz] */
G.halter = (R, map, n, geo) => {
  geo.computeBoundingBox(); const p = R.kn[map[n]], m = geo.boundingBox, c = [(m.min.x + m.max.x) / 2 + p[2], (m.min.y + m.max.y) / 2 + p[3], (m.min.z + m.max.z) / 2 + p[4]]; let z = n;
  const b = R.gelenke?.bein.find(q => q.n === n && q.kn), a = R.gelenke?.arm.find(q => q.n === n); if (b) z = c[1] < b.a[0] ? b.fu : c[1] < b.k[0] ? b.kn : n; if (a && (c[0] - a.o[0]) * a.v[0] + (c[1] - a.o[1]) * a.v[1] + (c[2] - a.o[2]) * a.v[2] > a.t) z = a.ell;
  const q = R.kn[map[z]]; return [z, p[2] - q[2], p[3] - q[3], p[4] - q[4]];
};

/* ---------- Schritte ---------- */
/* Gangart aus Tempo und Beinlänge. X: Weg eines Fußes am Boden, d: Anteil am Boden, f: Schrittfolgen je Sekunde, k: Gehen → Laufen, q: Laufen → Rennen */
G.art = (v, L, vier) => { const s = v / Math.sqrt(9.8 * L), k = sstep(.55, 1.45, s), q = vier ? sstep(1.9, 3, s) : sstep(1.7, 3, s), X = L * lerp(lerp(.42, vier ? .86 : .82, sstep(0, .75, s)), vier ? 1.4 : 1.12, Math.max(k * .5, q)), d = lerp(lerp(.63, vier ? .47 : .39, k), .28, q); return { s, k, q, X, d, f: v * d / X }; };
/* Fußbahn für eine Stelle p im Schritt → [z, Höhe, Neigung]. Am Boden wandert der Fuß genau so schnell zurück, wie der Körper vorwärtskommt */
G.bahn = (p, g, L, vier, vor = .5) => {
  const P = (vier ? .45 : lerp(.5, .8, g.k)), fl = L * (vier ? .1 : .15), H = L * (vier ? lerp(lerp(.16, .24, g.k), .34, g.q) : lerp(lerp(.09, .24, g.k), .36, g.q));
  if (p < g.d) { const s = p / g.d, n = P * sstep(.58, 1, s) - (vier ? 0 : .26 * (1 - sstep(0, .22, s))); return [g.X * (vor - s) + fl * (1 - cos(n)) * .6, fl * sin(Math.max(0, n)) + (n < 0 ? fl * .35 * -n : 0), n]; }
  const u = (p - g.d) / (1 - g.d), m = -g.X * (1 - g.d) / g.d * .32, u2 = u * u, u3 = u2 * u, a = g.X * (vor - 1) + fl * (1 - cos(P)) * .6, b = g.X * vor, n = P * (1 - sstep(.15, .75, u)) + (vier ? .5 * sin(PI * u) : 0) - (vier ? 0 : .26 * sstep(.6, 1, u));
  return [(2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * b + (u3 - u2) * m, H * sin(PI * Math.pow(u, .8)) + fl * sin(Math.max(0, P * (1 - sstep(.15, .75, u)))) + (n < 0 ? fl * .35 * -n : 0), n];
};
/* Zweigelenk: Oberteil l1, Unterteil l2, Ziel (y, z) relativ zur Hüfte, r = +1 Knie nach vorn, −1 nach hinten → Winkel beider Teile zur Senkrechten */
G.beugen = (l1, l2, y, z, r) => { const d = grenz(Math.hypot(y, z), Math.abs(l1 - l2) + .004, (l1 + l2) * .9995), w = Math.atan2(z, -y), a = Math.acos(grenz((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.acos(grenz((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1)); return [w + r * a, w - r * b]; };

/* Lage der Hüfte im Körper: läuft die Knochen vom Rumpf bis zum Bein ab */
function lage(f, b) {
  if (!b.weg) { b.weg = []; const N = Object.fromEntries(f.R.kn.map(k => [k[0], k])); for (let n = N[b.n]; n && n[1]; n = N[n[1]]) b.weg.unshift(n[0]); }
  const W = f.bones[0], sq = W.scale.y, sz = W.scale.z; let y = W.position.y, z = W.position.z, r = W.rotation.x;
  for (const n of b.weg) { const k = f.bones[f.map[n]], p = k.userData.p0, py = p.y * sq, pz = p.z * sz; y += py * cos(r) - pz * sin(r); z += py * sin(r) + pz * cos(r); if (n !== b.n) r += k.rotation.x; }
  return [y, z, r, sq];
}
/* Setzt einen Fuß auf (z, y) im Raum der Figur; n: Neigung des Fußes, r: Richtung des Knies */
function stelle(f, b, z, y, n, r, aus = 0) {
  const [hy, hz, w, sq] = lage(f, b), [t1, t2] = G.beugen(b.l1 * sq, b.l2 * sq, y - hy, z - hz, r), o = b.w1 - t1, u = b.w2 - t2;
  f.dreh(b.n, o - w, 0, aus); f.dreh(b.kn, u - o); f.dreh(b.fu, n - u);
}
const VERSATZ = (n, g) => n === 'beinHL' ? 0 : n === 'beinHR' ? lerp(.5, .1, g.q) : n === 'beinVL' ? lerp(lerp(.25, .5, g.k), .52, g.q) : n === 'beinVR' ? lerp(lerp(.75, 1, g.k), .63, g.q) : n === 'beinR' ? .5 : 0;

/* Gelände unter der Figur: Die Welt meldet hier ihre Höhe an */
G.boden = null; G.welt = null; G.steht = f => f.steht || G.welt && f.g.parent === G.welt;
const steigung = (f, dt, b) => {
  const p = f.g.position; if (!G.boden || !G.steht(f) || (b.sz -= dt) > 0) return; b.sz = .05 + Math.random() * .03; const r = f.g.rotation.y, h = .42 * f.R.gr * f.g.scale.x, x = sin(r) * h, z = cos(r) * h, s = (G.boden(p.x + x, p.z + z) - G.boden(p.x - x, p.z - z)) / (2 * h); b.ziel = Number.isFinite(s) && Math.abs(s) < .95 ? grenz(s, -.55, .55) : 0;
};

/* ---------- Der Takt jeder Figur ---------- */
PB.Figur.prototype.tick = function (dt) {
  const t = this.t += dt, zt = this.zt += dt, R = this.R, W = this.bones[0], z = this.zust, Q = R.gelenke || { bein: [], arm: [], L: 0 }, gang = R.gang, vier = gang === 'vier', zwei = gang === 'zwei';
  if (this.rein) { this.rein = 0; for (let i = 1; i < this.bones.length; i++) this.bones[i].rotation.set(0, 0, 0); }
  this.blinz -= dt; const zu = z === 'ko' ? 'ko' : z === 'sieg' ? 'froh' : z === 'schlaf' || this.blinz < .13 || this.gst && (this.gst.n === 'gaehnen' || this.gst.n === 'putzen') ? 'zu' : ''; if (this.blinz < 0) this.blinz = 1.6 + Math.random() * 3.4; this.auge(zu || (PB.miene && this.gst?.n === 'lachen' ? 'froh' : ''), PB.miene?.blick(this)); PB.miene?.tick(this, dt);
  this.blitz = Math.max(0, this.blitz - dt * 7.5); this.mat.emissive.setRGB(this.blitz, this.blitz, this.blitz);

  /* Wie schnell geht es wirklich voran, wie stark wird gedreht und beschleunigt? */
  const b = this.gg ||= { v: 0, p: Math.random(), w: 0, w2: 0, w3: 0, a: 0, r: this.g.rotation.y, x: null, z: 0, lauf: 0, lieg: 0, hock: 0, st: 0, ziel: 0, sz: 0, fl: Math.random() * 9 }, g = this.g, sk = g.scale.x || 1; let v = Math.max(0, this.tempo || 0);
  if (dt > 0) {
    if (b.x !== null) { const e = Math.hypot(g.position.x - b.x, g.position.z - b.z) / dt / sk; if (e < 18) { if (e > .05) b.lauf = 1; if (b.lauf) v = v > .06 ? Math.min(e, v * 1.5 + .4) : 0; } }
    b.x = g.position.x; b.z = g.position.z; v /= R.gr; let dr = g.rotation.y - b.r; dr -= Math.round(dr / TAU) * TAU; b.r = g.rotation.y; dr = grenz(dr / dt, -7, 7); const v0 = b.v; b.v += (v - b.v) * Math.min(1, dt * (v > b.v ? 11 : 14)); if (b.v < .02) b.v = 0; b.a += ((b.v - v0) / dt - b.a) * Math.min(1, dt * 7);
    b.w += (dr - b.w) * Math.min(1, dt * 7); b.w2 += (b.w - b.w2) * Math.min(1, dt * 6); b.w3 += (b.w2 - b.w3) * Math.min(1, dt * 5);
    b.lieg += ((z === 'schlaf' && vier && Q.L ? 1 : 0) - b.lieg) * Math.min(1, dt * 3.2); b.hock += (((z === 'hock' || this.hockZ) && vier && Q.L ? 1 : 0) - b.hock) * Math.min(1, dt * 5); steigung(this, dt, b); b.st += ((G.steht(this) ? b.ziel : 0) - b.st) * Math.min(1, dt * 9);
  }
  v = b.v; const f = Math.min(1, v / .7), kurve = grenz(-b.w * Math.min(v, 6) * .021, -.24, .24), an = grenz(b.a * .012, -.13, .13), sitzt = z === 'sitz' || z === 'reit';
  const du = this.duck || 0; /* geduckt schleichen, siehe schleichen.js */
  let y = 0, sq = 1 + sin(t * 2.4) * .014, rx = 0, rz = 0, pz = 0, ry = 0, L = Q.L, a = null;
  /* Bei jedem Aufsetzen eines Fußes melden: Geräusch, Staub, Abdruck */
  const schritt = (alt, neu, o, seite) => { if (this.auf && f > .5 && dt > 0 && rund(alt + o) > rund(neu + o) + .3) this.auf(seite, a); };

  if ((vier || zwei) && L) { a = G.art(v, L, vier); const alt = b.p; b.p = rund(b.p + Math.min(a.f, 4.6) * dt); for (const q of Q.bein) schritt(alt, b.p, VERSATZ(q.n, a), q); }
  const p = b.p, k = a?.k || 0, q = a?.q || 0, w = p * TAU, st = b.st;

  if (vier) {
    const ruhig = 1 - f, hp = b.hock, lg = b.lieg, tr = k * (1 - q);
    y = L * (-.05 * f - .05 * k + tr * .06 * -cos(2 * (w - (a?.d || .5) * PI)) + q * .15 * cos(w - 2.9)) - lg * L * .6 - du * L * .24;
    rx = q * -.13 * cos(w - 2.2) + an * .8 - Math.atan(st) - hp * this.hockt(); rz = kurve * 1.15 + sin(w) * .025 * f * (1 - q); pz = hp * .13;
    const e = -cos(w - 2.9) * q, wl = f * (1 - q), rk = -e * .15, bk = e * .3 + sin(2 * w) * .03 * wl;
    this.dreh('rumpf', rk, sin(w) * .06 * wl + b.w2 * .02, sin(w) * .04 * wl); this.dreh('brust', bk, -sin(w) * .1 * wl + b.w * .035, -sin(w) * .06 * wl);
    this.dreh('kopf', sin(t * 1.1) * .04 * ruhig - (rx + rk + bk) * .8 + q * .1 - hp * .05 + lg * .22 + du * .16, sin(t * .6) * .16 * ruhig + b.w * .05 + sin(w) * .035 * wl, sin(t * .9) * .05 * ruhig - rz * .6);
    /* Schwanz: schwingt nach, streckt sich im Galopp, liegt im Schlaf eng am Körper */
    const wd = z === 'sieg' ? 7 : 2.1, m = 1 - lg; this.dreh('schw1', sin(t * 1.3) * .08 - q * .28 + hp * .55 - lg * 1.02 /* im Schlaf liegt er am Boden und rollt sich um den Körper */, (sin(t * wd) * .22 + sin(w) * .12 * f) * m - b.w2 * .06, lg * .45); this.dreh('schw2', -q * .3 * (1 + .3 * sin(w * 2)) + hp * .1 - lg * .2, sin(t * wd - .8) * .28 * m - b.w2 * .07, lg * .85); this.dreh('schw3', sin(t * wd * .7) * .12 - q * .35 + sin(w * 2 - 1.2) * .1 * f, sin(t * wd - 1.6) * .34 * m - b.w3 * .09, lg * .9);
    const o = sin(t * 1.9) > .97 ? .22 : 0; this.dreh('ohrL', -q * .3 - k * .06, 0, -o); this.dreh('ohrR', -q * .3 - k * .06, 0, o * .5); const fl = sin(t * 2.2) * .1 + sin(w * 2) * .12 * f; this.dreh('flL', 0, 0, fl); this.dreh('flR', 0, 0, -fl);
    if (!L) for (const s of Q.bein) { const c = sin(t * (R.schritt || 10) + (s.rechts !== s.hinten ? 0 : PI)); this.dreh(s.n, c * f * .6); }
  } else if (zwei) {
    const lf = Math.max(k * .75, q), geh = 1 - k, ruhig = 1 - f, D = (a?.d || .5) * PI, wipp = cos(2 * (w - D)), vor = -Math.atan(st) * .3;
    if (L) y = L * (f * lerp(-.012, -.05, k) + f * wipp * lerp(.016, -.042, k)); if (L) y -= du * L * .17; rx = f * lerp(.03, .16, lf) + an + vor + du * .34; rz = kurve + sin(w) * .02 * f * geh; ry = -cos(w) * lerp(.07, .13, k) * f;
    const sy = cos(w) * lerp(.15, .3, k) * f; this.dreh('brust', f * lerp(.01, .07, k) + sin(t * 2.4) * .008, sy - ry * .4 + b.w * .02, -sin(w) * .03 * f); this.dreh('kopf', sin(t * 1.2) * .03 * ruhig - (rx + f * .05) * .75, sin(t * .5) * .12 * ruhig - (sy + ry) * .75 + b.w * .05, sin(t * .8) * .03 * ruhig - rz * .55);
    /* Arme schwingen gegen die Beine; im Lauf mit angewinkelten Ellbogen */
    const am = f * lerp(.42, .85, k), av = lerp(0, .18, k), c = cos(w), eb = lerp(.2, 1.45, lf) * f + .14 * ruhig;
    if (Q.arm.length) { const ad = 1 - du * .55; this.dreh('armL', c * am * ad + av * f - du * .5, 0, .1 + sin(t * 2) * .02 + k * .08 * f); this.dreh('armR', -c * am * ad + av * f - du * .5, 0, -.1 - sin(t * 2) * .02 - k * .08 * f); this.dreh('ellL', -eb - du * .85 - Math.max(0, -c) * am * .35, k * f * -.3, 0); this.dreh('ellR', -eb - du * .85 - Math.max(0, c) * am * .35, k * f * .3, 0); } else { this.dreh('armL', c * f * .8, 0, .1 + sin(t * 2) * .03); this.dreh('armR', -c * f * .8, 0, -.1 - sin(t * 2) * .03); }
    if (!L) { const kr = Q.krabbe; b.p = rund(b.p + v * dt * (kr ? 1.1 : .55)); y = Math.abs(sin(w)) * (kr ? .025 : .05) * f; rz = kurve + sin(w) * (kr ? .035 : .09) * f; if (kr) { ry = sin(w * .5) * .05 * f; this.dreh('armL', -.12 * f + sin(w * .5) * .1 * f, 0, .1 + sin(t * 2) * .03 + .12 * f); this.dreh('armR', -.12 * f - sin(w * .5) * .1 * f, 0, -.1 - sin(t * 2) * .03 - .12 * f); this.dreh('brust', 0); } for (const s of Q.bein) this.dreh(s.n, (s.rechts ? -1 : 1) * cos(w) * f * (kr ? .24 : .75), 0, kr ? (s.rechts ? -1 : 1) * Math.max(0, sin(w + (s.rechts ? PI : 0))) * .16 * f : 0); }
    /* Schal, Zopf und Umhang wehen im Fahrtwind und schwingen in Kurven nach */
    const wind = Math.min(1, v / 6), fl = t * (2 + wind * 9); this.dreh('schw1', wind * .75 + sin(fl) * (.02 + wind * .1), sin(t * 2) * .12 * ruhig - b.w2 * .05, -b.w2 * .05); this.dreh('schw2', wind * .35 + sin(fl - 1.1) * (.04 + wind * .24), sin(t * 2 - .8) * .2 * ruhig, -b.w3 * .08);
    this.dreh('umh1', .05 + wind * .62 + an + sin(fl * .8) * (.03 + wind * .05), 0, sin(t * 1.1) * .03 - b.w2 * .05); this.dreh('umh2', wind * .3 + sin(fl - .9) * (.05 + wind * .13), 0, -b.w3 * .06); this.dreh('dreh1', 0, 0, t * (1.2 + f * 3)); const fw = sin(t * (z === 'ruhe' ? 3 : 9)) * .3; this.dreh('flL', 0, fw, .1 + fw * .5); this.dreh('flR', 0, -fw, -.1 - fw * .5);
  } else if (gang === 'schweb') {
    const s = Math.min(1, v / 5); b.fl += dt * (10 + v * 1.7); y = (R.tief ? .02 : .22) + sin(t * 1.8) * .09 * (1 - s * .5); sq = 1 + sin(t * 3.6) * .045 * (1 - s * .6); rx = s * .36 + an * 1.4; rz = kurve * 1.7; this.dreh('kopf', -rx * .35, b.w * .04, 0);
    for (let i = 0; i < 8; i++) this.dreh('ar' + i, sin(t * 2.6 + i) * .22 + s * .5, 0, sin(t * 2.2 + i * 1.7) * .22 - b.w2 * .06);
    const fl = sin(b.fl) * .75; this.dreh('flL', 0, .2 + s * .2, fl * .8 + sin(b.fl - .9) * .1); this.dreh('flR', 0, -.2 - s * .2, -fl * .8 - sin(b.fl - .9) * .1);
  } else {
    /* Hüpfen: ducken, abspringen, strecken, landen. Am Boden bleibt der Körper stehen, statt zu rutschen */
    const C = lerp(.42, 1.5, Math.min(1, v / 6)), alt = b.p, K = .3; b.p = rund(b.p + Math.min(v / C, 4.2) * dt); schritt(alt, b.p, 0, null); const h = b.p, u = (h - K) / (1 - K);
    if (h < K) { const e = sin(h / K * PI); sq = 1 + sin(t * 2.6) * .025 * (1 - f) - .2 * e * f; pz = C * (K * .5 - h) * f; rx = .1 * e * f; this.dreh('beinL', -.1 * f); this.dreh('beinR', -.1 * f); }
    else { y = 4 * u * (1 - u) * (.1 + Math.min(.42, v * .075)) * f; sq = 1 + .13 * Math.abs(cos(u * PI)) * f; pz = C * (u + K * .5 - h) * f; rx = -.2 * cos(u * PI) * f; const c = lerp(.7, -.6, u) * f; this.dreh('beinL', c); this.dreh('beinR', c * .85); }
    rz = kurve; const hoch = y * 1.9; this.dreh('kopf', sin(t * 1.3) * .05 - rx * .5, b.w * .05, sin(t * 1.7) * .06); this.dreh('armL', 0, 0, sin(t * 3) * .2 * (1 - f) + hoch); this.dreh('armR', 0, 0, -sin(t * 3) * .2 * (1 - f) - hoch);
  }

  /* Handlungen überlagern den Gang */
  if (z === 'schlaf') { if (!vier) this.dreh('kopf', .4, 0, .12); sq = .98 + sin(t * 1.4) * .025; }
  else if (z === 'sitz') { /* sitz: Höhe der Sitzfläche über dem Boden in Metern */ y = (this.sitz ?? .5) / (this.innen.scale.y * this.g.scale.y) + .085 - (Q.bein[0]?.h[0] ?? .8); rx = rz = ry = 0; this.dreh('armL', -.42, 0, -.02); this.dreh('armR', -.42, 0, .02); this.dreh('ellL', -.75, -.25); this.dreh('ellR', -.75, .25); this.dreh('brust', sin(t * 1.3) * .03 + .04); }
  else if (z === 'reit') { y = this.sitzH ?? .5; const h = Math.min(1, this.tempo / 6); this.dreh('armL', -.5 - h * .2, 0, -.06); this.dreh('armR', -.5 - h * .2, 0, .06); this.dreh('ellL', -.75, -.2); this.dreh('ellR', -.75, .2); this.dreh('brust', .06 + h * .2 + sin(t * 9) * .02 * h, 0, 0); this.dreh('kopf', -h * .16, b.w * .06, 0); rx = ry = 0; rz = kurve * .8; }
  else if (z === 'friss') { const a = Math.min(1, zt * 2); this.dreh('kopf', (.55 + sin(t * 9) * .1) * a, sin(t * .8) * .2); if (vier) rx += .06 * a; else rx = .14 * a; sq += sin(t * 9) * .012; }
  else if (z === 'arbeit') { const p = zt / 1.05 % 1, a = p < .62 ? sin(p / .62 * 1.5708) : 1 - sin((p - .62) / .16 * 1.5708) * (p < .78) - (p >= .78); this.dreh('armR', -.5 - 1.15 * a, 0, -.1); this.dreh('armL', -.6 - .5 * a, 0, -.12); this.dreh('ellR', -.25 - .55 * a); this.dreh('ellL', -.5 - .3 * a, -.3); this.dreh('brust', .3 - .3 * a, -.18 * a); this.dreh('kopf', .16 - .1 * a); y -= L * .05 * (1 - a); }
  else if (z === 'halt') { this.dreh('armR', -.2 + sin(t * 1.1) * .05, 0, .06); this.dreh('armL', -.2 + sin(t * 1.1) * .05, 0, -.08); this.dreh('ellR', -.85, .12); this.dreh('ellL', -.95, -.12); this.dreh('kopf', .1, sin(t * .5) * .14); }
  else if (z === 'musik') { this.dreh('armL', -.45, 0, -.22); this.dreh('armR', -.12 + sin(t * 9) * .05, 0, .12); this.dreh('ellL', -1.0, -.4); this.dreh('ellR', -.73 + sin(t * 9) * .1, .25); this.dreh('kopf', sin(t * 4.2) * .07, sin(t * 2.1) * .12, sin(t * 2.1) * .1); rz = sin(t * 2.1) * .05; y += Math.abs(sin(t * 4.2)) * .025; }
  else if (z === 'tanz') { const h = Math.abs(sin(zt * 4.6)); y += h * .17; ry = sin(zt * 1.15) * 2.6; this.dreh('armL', -1.5 - sin(zt * 4.6) * 1.2, 0, .35); this.dreh('armR', -1.5 + sin(zt * 4.6) * 1.2, 0, -.35); this.dreh('ellL', -.7); this.dreh('ellR', -.7); }
  else if (z === 'zeig') { this.dreh('armR', -1.55 + sin(t * 2.3) * .16, 0, -.12 + sin(t * 1.7) * .1); this.dreh('ellR', -.12 - .12 * (1 + sin(t * 2.3))); this.dreh('armL', -.2, 0, .14); this.dreh('ellL', -.35); }
  /* Posen aus gebaerden.js: Angriff, Zauber, Treffer, Fall, Jubel, Kampfhaltung, Gesten */
  const GB = PB.gebaerden, PO = GB?.takt(this, z, zt, t, dt, v); let lu = 0, hub = 0, px = 0; if (PO) { GB.lege(this, PO, false); const o = GB.koerper(this, PO, { y, sq, rx, ry, rz, pz }); hub = o.y - y; ({ y, rx, ry, rz, pz, lu } = o); px = o.x; sq = Math.max(.35, o.sq); }
  W.position.set(px, y, pz); W.rotation.set(rx, ry, rz); W.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));

  /* Beine zuletzt: Sie gleichen jede Bewegung des Körpers aus und halten den Fuß am Boden */
  if (L && (vier || zwei)) {
    const luft = z === 'tanz';
    for (const s of Q.bein) {
      if (!s.kn) continue;
      if (sitzt) { const e = s.rechts ? -1 : 1; if (z === 'reit') { this.dreh(s.n, -1.22, 0, .5 * e); this.dreh(s.kn, 1.62); this.dreh(s.fu, -.3); continue; }
        /* Reichen die Füße auf den Boden, stehen sie dort. Kleine Leute lassen die Beine baumeln */
        const hy = s.h[0] + y, vor = s.h[1] + s.L * .5; if (hy - s.a[0] > s.L * .52) { this.dreh(s.n, -1.42, 0, .07 * e); this.dreh(s.kn, 1.3 + sin(t * 2.1 + e) * .22); this.dreh(s.fu, .12); } else stelle(this, s, vor + (s.rechts ? .03 : 0), s.a[0] - y, 0, 1, .05 * e); continue; }
      if (luft) { const h = Math.max(0, y), e = s.rechts ? -1 : 1, u = (vier && s.hinten ? -1 : 1) * Math.min(1.1, h * 2.2); this.dreh(s.n, (vier ? 0 : e * sin(zt * 4.6) * .5) - u * .4); this.dreh(s.kn, u); this.dreh(s.fu, .3 * Math.min(1, h * 4)); continue; }
      const [bz, by, bn] = G.bahn(rund(p + VERSATZ(s.n, a)), a, s.L, vier, vier ? .5 : lerp(.47, .4, k)), m = f; let zz = s.a[1] + bz * m, yy = s.a[0] + by * m * (1 + du * .7), n = bn * m, r = vier && s.hinten ? -1 : 1;
      if (vier && (b.lieg > .01 || b.hock > .01)) { const e = Math.max(b.lieg, b.hock); if (s.hinten) { zz += (b.lieg * .3 + b.hock * .34) * s.L; r = 1; } else if (b.lieg > .01) { zz += b.lieg * .75 * s.L; r = -1; n = 0; } n *= 1 - e; }
      if (lu) { zz += pz * lu; yy += hub * lu; }
      stelle(this, s, zz, yy + st * zz, n - Math.atan(st), r, zwei ? (s.rechts ? 1 : -1) * .035 * k * f - rz * .8 : -rz * .8);
    }
  }
  if (PO) { GB.lege(this, PO, true); GB.heb(this, PO, dt); } GB?.weich(this, dt); PB.haare?.schwung(this, dt);
};
/* Neigung beim Hinsetzen: so weit, dass der Hintern den Boden erreicht. Langbeinige Tiere bleiben stehen */
PB.Figur.prototype.hockt = function () { if (this.hw === undefined) { const h = this.R.gelenke?.bein.find(q => q.hinten); this.hw = h ? h.L * .5 / Math.max(.05, Math.abs(h.h[1])) : 0; if (this.hw > .8) this.hw = 0; } return this.hw; };
})();
