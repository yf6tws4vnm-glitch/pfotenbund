/* Pawbound – Haare: spitz zulaufende Strähnen als eigene Formen statt einer Masse, acht Frisuren, wandernder Glanz, Schwung beim Laufen und Drehen */
(() => {
'use strict';
const PB = window.PB, T = THREE, { F, lerp, sstep } = PB, HA = PB.haare = {}, sin = Math.sin, cos = Math.cos, PI = Math.PI, GR = PI / 180, klemm = (x, a, b) => Math.max(a, Math.min(b, x));
/* Kopfmaße wie in mensch.js; alle Punkte hier in Kopfeinheiten */
const KS = 1.3, HY = 1.3, ky = y => HY + (y - HY) * KS, MY = 1.505, MZ = -.026, RX = .119, RY = .108;
/* a: Richtung (0 vorn, + linke Seite der Figur), e: Höhe auf der Kuppel in Grad, d: Abstand von der Kopfhaut */
const kup = (a, e, d = 0) => [sin(a) * cos(e * GR) * (RX + d), MY + sin(e * GR) * (RY + d), MZ + cos(a) * cos(e * GR) * (RX + d)];
/* Unterhalb der Schläfe hängt das Haar senkrecht. Vorn liegt es vor der Stirn, deshalb mehr Abstand */
const vorn = a => .005 + .027 * Math.max(0, cos(a)) ** 2, hng = (a, y, d = 0) => { const r = RX + vorn(a) + d; return [sin(a) * r, y, MZ + cos(a) * r]; };
const zuf = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- Frisuren: S(Punkte, Breite, {f Farbe, st stumpf 0–1, d Dicke, n Teile, um: Wurzel breit}) ---------- */
const pony = (S, L, o = {}) => L.forEach(([a, y, zug = 0, w = .05], i) => S([kup(a * .3 - zug * .5, 76, .002), kup(a * .72 - zug * .3, 44, .016), hng(a * .94 + zug * .4, 1.545, .003), hng(a + zug, y, -.006)], w, { f: i % 2, n: 10, ...o }));
const seite = (S, L, o = {}) => { for (const s of [-1, 1]) L.forEach(([a, y, w = .052, d = 0], i) => S([kup(s * a * .9, 74, .001), kup(s * a, 34, .013), hng(s * a, 1.49, .008), hng(s * (a + .04), y, d)], w, { f: (i + (s > 0)) % 2, ...o })); };
const hinten = (S, y, o = {}) => { for (let i = 0; i < 7; i++) { const a = 2.12 + i * (2 * PI - 4.24) / 6; S([kup(a, 78, 0), kup(a, 30, .012), hng(a, 1.47, .006), hng(a + (i - 3) * -.05, y + (i % 2) * .016, -.03)], .066, { f: i % 2, ...o }); } };
const unten = (S, y) => { for (let i = 0; i < 9; i++) { const a = 1.75 + i * (2 * PI - 3.5) / 8; S([kup(a, 24, .001), hng(a, 1.48, -.002), hng(a, y + (i % 2 ? .012 : 0), -.028)], .06, { f: 2, n: 6 }); } };
const STIL = {
  kurz(S) { unten(S, 1.372); hinten(S, 1.396); seite(S, [[1.98, 1.405], [1.66, 1.425], [1.34, 1.442, .046]]); pony(S, [[-1.06, 1.462, .1, .044], [-.74, 1.482, .16], [-.4, 1.49, .2], [-.04, 1.486, .22, .054], [.32, 1.494, .2], [.68, 1.486, .16, .046], [1.0, 1.464, .08, .042]]);
    for (const [a, s] of [[-.5, 1], [.5, -1], [1.7, 1], [3.1, 1], [-1.9, -1]]) S([kup(a, 80, -.004), kup(a, 58, .016), kup(a + s * .25, 40, .03)], .04, { f: 1, n: 5 }); },
  wild(S) { unten(S, 1.372); hinten(S, 1.41); seite(S, [[1.9, 1.42], [1.52, 1.43], [1.22, 1.44, .044]]);
    /* Stacheln: Reihen von oben nach unten, nach hinten gekämmt */ let n = 0; for (const [e, Z, l, ab] of [[80, 4, .05, 0], [60, 7, .058, .55], [38, 8, .066, 1.0], [14, 9, .07, 1.15], [-6, 7, .058, 1.6]]) for (let i = 0; i < Z; i++) { const k = ab + (2 * PI - 2 * ab) * (ab ? i / (Z - 1) : i / Z), z = zuf(++n), a = k + (z - .5) * .16, P = kup(a, Math.min(88, e + 16), -.004), Q = kup(a, e, .02 + z * .008), D = kup(a + (a > PI ? -.12 : .12), e - 13, l * (.75 + z * .75)); D[1] += e > 30 ? .03 * z : -.018; D[2] -= .02 + .014 * z; S([P, Q, D], .06 + z * .014, { f: n % 2, n: 7, d: .46 }); }
    pony(S, [[-1.08, 1.45, .02, .046], [-.72, 1.478, .1, .054], [-.3, 1.466, .16, .056], [.14, 1.488, -.12, .05], [.5, 1.462, -.02, .056], [.92, 1.456, 0, .05]], { d: .5 }); S([kup(-.2, 66, 0), kup(.05, 52, .05), kup(.32, 36, .052)], .044, { f: 1, n: 6 }); S([kup(.3, 62, 0), kup(-.1, 50, .036), kup(-.42, 40, .046)], .04, { f: 0, n: 6 }); },
  scheitel(S) { unten(S, 1.36); hinten(S, 1.376); seite(S, [[2.0, 1.39], [1.7, 1.41], [1.4, 1.425, .046]]);
    /* schwerer Vorhang vom linken Scheitel quer übers rechte Auge */ [[.5, -.12, 1.478, .05], [.42, -.42, 1.462, .056], [.34, -.68, 1.436, .058], [.24, -.92, 1.4, .056], [.1, -1.16, 1.372, .052]].forEach(([r, a, y, w], i) => S([kup(r + .25, 66, 0), kup(r * .6 + a * .2, 50, .024), hng(a * .72, 1.545, .012), hng(a, y, .004)], w, { f: i % 2, n: 10 }));
    [[.72, 1.482, .05], [.98, 1.46, .046], [1.2, 1.436, .044]].forEach(([a, y, w], i) => S([kup(.62, 64, 0), kup(a * .95, 44, .014), hng(a, 1.54, .004), hng(a + .1, y, 0)], w, { f: i % 2 })); },
  bob(S) { for (let i = 0; i < 12; i++) { const a = 1.0 + i * (2 * PI - 2) / 11; S([kup(a, 40, 0), hng(a, 1.47, .004), hng(a, 1.37, .008)], .078, { f: 2, st: .5, n: 6 }); }
    for (let i = 0; i < 15; i++) { const a = .98 + i * (2 * PI - 1.96) / 14, h = cos(a) < 0 ? .012 : 0; S([kup(a, 80, 0), kup(a, 34, .014), hng(a, 1.46, .012), hng(a, 1.385, .014), hng(a, 1.336 + h + (i % 2) * .006, -.022)], .068, { f: i % 2, st: .55, n: 10 }); }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .23; S([kup(a * .35, 78, .002), kup(a * .85, 42, .017), hng(a, 1.54, .005), hng(a, 1.483 + Math.abs(i - 4) * -.003, -.002)], .046, { f: i % 2, st: .6 }); } },
  lang(S, o) { o.K = [1.4, -.075, 1.25, -.12]; for (let i = 0; i < 9; i++) { const a = 1.7 + i * (2 * PI - 3.4) / 8; S([kup(a, 40, 0), hng(a, 1.46, .002), [sin(a) * .112, 1.33, -.05 + cos(a) * .062], [sin(a) * .1, 1.2, -.082 + cos(a) * .05], [sin(a) * .098, 1.1 + (i % 2) * .03, -.09 + cos(a) * .05]], .07, { f: 2, n: 10 }); }
    for (let i = 0; i < 9; i++) { const a = 1.82 + i * (2 * PI - 3.64) / 8, t = 1.055 + zuf(i + 40) * .05 + Math.abs(i - 4) * .008; S([kup(a, 80, 0), kup(a, 26, .013), hng(a, 1.42, .002), [sin(a) * .118, 1.28, -.062 + cos(a) * .066], [sin(a) * .11 + (i % 2 ? .008 : -.008), 1.16, -.088 + cos(a) * .056], [sin(a) * .1, t, -.094 + cos(a) * .046]], .064, { f: i % 2, n: 13 }); }
    for (const s of [-1, 1]) { S([kup(s * 1.35, 74, 0), kup(s * 1.42, 32, .013), hng(s * 1.42, 1.45, .008), [s * .124, 1.33, .022], [s * .114, 1.22, .05], [s * .1, 1.125, .066]], .054, { f: 1, n: 12 }); S([kup(s * .95, 74, .001), kup(s * 1.1, 36, .016), hng(s * 1.16, 1.48, .01), [s * .118, 1.37, .062], [s * .108, 1.27, .084], [s * .092, 1.2, .098]], .04, { f: 0, n: 11 }); }
    pony(S, [[-.86, 1.462, -.04, .044], [-.56, 1.484, .02, .05], [-.22, 1.49, .06, .052], [.12, 1.482, .1, .052], [.48, 1.488, .06, .05], [.84, 1.464, .02, .044]]); },
  zopf(S, o) { o.K = [1.4, -.01, 1.27, .04]; for (const s of [-1, 1]) {
    /* vom Mittelscheitel nach hinten und zur Seite gestrichen */ for (let i = 0; i < 8; i++) { const a = .5 + i * .37; S([kup(s * a * .12 + (i > 4 ? s * .4 : 0), 84 - i, .001), kup(s * a * .85, 48, .014), i < 5 ? hng(s * (a * .5 + .8), 1.5, .007) : hng(s * Math.min(a, 2.9), 1.47, .004), [s * .112, 1.42, -.016]], .058, { f: i % 2, n: 9, st: .4 }); }
    for (let i = 0; i < 4; i++) { const a = 2.0 + i * .34; S([kup(s * a, 30, .002), hng(s * a, 1.47, .003), hng(s * (a - .12), 1.41, -.018), [s * .112, 1.408, -.02]], .05, { f: i % 2 ? 2 : 0, n: 8, st: .5 }); }
    /* Zopf: Blätter greifen abwechselnd ineinander */ const M = i => [s * (.117 - i * .0042), 1.415 - i * .031, -.008 + i * .0125]; for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const k = 1 - i * .055, A = M(i), B = M(i + .7), C = M(i + 1.5); S([[A[0] + e * .017 * k, A[1] + .006, A[2] - .002], [B[0] + e * .013 * k, B[1], B[2] + .008], [C[0] - e * .006 * k, C[1], C[2] + .004]], .03 * k, { f: i % 2, n: 5, d: .75, st: .35 }); }
    const E = M(9.4); S.band(E, .0155, .013); for (const e of [-1, 0, 1]) S([[E[0], E[1] + .004, E[2]], [E[0] + e * .012, E[1] - .03, E[2] + .012], [E[0] + e * .006, E[1] - .066, E[2] + .014]], .022, { f: e ? 0 : 1, n: 5 });
    S([kup(s * .8, 70, 0), kup(s * .98, 40, .016), hng(s * 1.04, 1.48, .008), hng(s * 1.0, 1.4, -.002)], .03, { f: 1 }); }
    pony(S, [[-.74, 1.468, -.12, .046], [-.42, 1.488, -.1, .05], [-.12, 1.496, -.06, .046], [.12, 1.494, .06, .046], [.42, 1.486, .1, .05], [.74, 1.468, .12, .046]]); },
  dutt(S) { hoch(S, [0, 1.594, -.088]); const c = [0, 1.622, -.1], r = .05; for (let i = 0; i < 11; i++) { const w = i / 11 * PI * 2, k = zuf(i + 7) * .5; const p = (u, h) => [c[0] + sin(w + u) * cos(h) * r * 1.06, c[1] + sin(h) * r * .92, c[2] + cos(w + u) * cos(h) * r * 1.06]; S([p(0, -.9), p(.55, -.1 + k * .3), p(1.2, .62), p(2, 1.25)], .042, { f: i % 2, n: 8, d: .5, st: .4, mitte: c }); } S.band([0, 1.592, -.084], .043, .013); fransen(S); },
  pferd(S, o) { o.K = [1.565, -.165, 1.38, -.215]; o.nur = 1; /* nur der Schweif schwingt */ const c = [0, 1.578, -.128]; hoch(S, c); S.band([0, 1.582, -.137], .024, .02, 1); for (let i = 0; i < 11; i++) { const e = (i - 5) / 5, k = zuf(i + 60), l = 1.17 + k * .06 + Math.abs(e) * .05, t = i % 2 ? .014 : 0; S([[e * .012, 1.584, -.136], [e * .034, 1.62 - Math.abs(e) * .02 + t, -.178 - t], [e * .052, 1.52, -.232 - t], [e * .056, 1.38, -.236 - t * .6], [e * .042 + (k - .5) * .03, l, -.2 - k * .02]], .046, { f: i % 3 ? i % 2 : 2, n: 12, d: .55, mitte: [0, 1.42, -.17], schw: 1 }); } fransen(S, 1); }
};
/* rundum nach oben gebunden */
function hoch(S, c) { for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI + .157, v = cos(a), y = v > .62 ? 1.55 : v > 0 ? lerp(1.446, 1.55, v / .62) : lerp(1.388, 1.446, v + 1), A = y > 1.53 ? kup(a, 27, .001) : hng(a, y, -.016 - vorn(a) * .5), m = kup(a, v > .5 ? 58 : 38, .013); S([A, v < -.2 ? hng(a, 1.5, .006) : kup(a, v > .5 ? 40 : 14, .011), m, [c[0] + sin(a) * .026, c[1] + .004, c[2] + cos(a) * .02]], .054, { f: i % 2, um: 1, st: .3 }); } }
/* lose Haare an Stirn und Schläfen */
function fransen(S, voll) { for (const s of [-1, 1]) { S([kup(s * .62, 62, .004), kup(s * .92, 36, .018), hng(s * 1.08, 1.49, .01), hng(s * 1.06, 1.392, -.004)], .026, { f: 1, n: 9 }); S([kup(s * .4, 60, .004), kup(s * .66, 38, .018), hng(s * .84, 1.53, .006), hng(s * .92, 1.462, 0)], .034, { f: 0 }); } pony(S, voll ? [[-.46, 1.484, .08, .046], [-.12, 1.488, .12, .05], [.24, 1.482, .12, .05], [.56, 1.488, .04, .042]] : [[-.3, 1.5, .12, .036], [.1, 1.494, .14, .038]]); }

/* Wie weit reicht der Hut herunter? Darüber fällt das Haar weg */
const KANTE = { zylinder: 1.585, hexe: 1.565, schlapp: 1.56, helm: 1.505, pelz: 1.5, nacht: 1.49, kerze: 1.5, kapuze: 1.55, topf: 1.49 };
HA.STIL = STIL; HA.auf = (R, a, hut) => {
  const L = R.straehnen = [], o = {}, kante = hut ? KANTE[a.kopf] ?? 1.53 : 9, zu = a.kopf === 'kapuze' || a.kopf === 'gasmaske' && 0;
  const S = (P, w, q = {}) => { if (zu && P.at(-1)[2] < -.02) return; L.push({ P, w, d: .42, n: 8, st: 0, f: 0, ...q, kante }); }; S.band = (p, r, h, quer) => { if (p[1] < kante) L.push({ band: p, r, h, quer }); };
  (STIL[a.frisur] || STIL.kurz)(S, o); if (o.K) { R.haarK = o.K; R.haarN = o.nur; R.K('haar1', 'kopf', 0, ky(o.K[0]), o.K[1] * KS).K('haar2', 'haar1', 0, ky(o.K[2]), o.K[3] * KS); }
  R.haarF = [a.haar, a.akzent];
};

/* ---------- Formen ---------- */
const kurve = (P, u) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, A = P[i], B = P[i + 1], Z = P[i - 1] || [0, 1, 2].map(k => 2 * A[k] - B[k]), C = P[i + 2] || [0, 1, 2].map(k => 2 * B[k] - A[k]); return [0, 1, 2].map(k => .5 * (2 * A[k] + (B[k] - Z[k]) * t + (2 * Z[k] - 5 * A[k] + 4 * B[k] - C[k]) * t * t + (3 * A[k] - Z[k] - 3 * B[k] + C[k]) * t * t * t)); };
const profil = (u, q) => q.um ? lerp(.12, 1, sstep(0, .2, u)) * lerp(1, .42, sstep(.35, 1, u)) : lerp(.42, 1, sstep(0, .34, u)) * (u < .45 ? 1 : lerp((1 - ((u - .45) / .55) ** 1.7), 1 - ((u - .45) / .55) ** 6, q.st));
HA.geo = (R, map) => {
  const pos = [], nor = [], col = [], tan = [], sd = [], si = [], sw = [], ind = [], fein = (PB.grob || 1) > 1 ? .7 : 1, K = R.haarK, k0 = map.kopf, h1 = map.haar1 ?? k0, h2 = map.haar2 ?? k0, haar = R.haarF[0];
  /* Tönung im Verhältnis zur Haarfarbe: ein fester Weißanteil macht aus schwarzem Haar Zebrastreifen */
  const mal = (h, k) => { const c = F(h); return { r: c.r * k, g: c.g * k, b: c.b * k }; }, g0 = F(haar), hl = Math.min(1, Math.sqrt(g0.r * .3 + g0.g * .5 + g0.b * .2)), TON = [mal(haar, 1), mal(haar, 1.13), mal(PB.mische(haar, '#120d12', .34), 1)], HELL = F(PB.mische(haar, '#fff0dc', .03 + .2 * hl)), BAND = F(R.haarF[1]), v = () => new T.Vector3(), p = v(), t = v(), n = v(), s = v(), c = v(), q_ = v();
  const punkt = (x, nn, C, k, seed, quer) => { pos.push(x.x * KS, ky(x.y), x.z * KS); nor.push(nn.x, nn.y, nn.z); col.push(C.r * k, C.g * k, C.b * k); tan.push(t.x, t.y, t.z); sd.push(seed, quer); const a = K && frei ? sstep(K[0] + .02, K[0] - .09, x.y) : 0, b = K && frei ? sstep(K[2] + .05, K[2] - .09, x.y) : 0; si.push(k0, h1, h2, 0); sw.push(1 - a, a * (1 - b), a * b, 0); return pos.length / 3 - 1; };
  let frei = true; R.straehnen.forEach((q, j) => {
    frei = !R.haarN || !!q.schw;
    if (q.band) { /* Haarband */ const m = 14, e = q.quer ? 1 : 0; t.set(0, 1, 0); const o = pos.length / 3; for (let i = 0; i < m; i++) for (const [dy, r] of [[-1, .9], [0, 1.12], [1, .9]]) { const w = i / m * 2 * PI; if (e) { n.set(sin(w), cos(w) * .9, -cos(w) * .3); p.set(q.band[0] + sin(w) * q.r * r, q.band[1] + cos(w) * q.r * r * .9, q.band[2] + dy * q.h); } else { n.set(sin(w), 0, cos(w)); p.set(q.band[0] + sin(w) * q.r * r, q.band[1] + dy * q.h, q.band[2] + cos(w) * q.r * r); } n.normalize(); punkt(p, n, BAND, dy ? .8 : 1, 2, 9); }
      for (let i = 0; i < m; i++) for (let k = 0; k < 2; k++) { const a = o + i * 3 + k, b = o + (i + 1) % m * 3 + k; e ? ind.push(a, a + 1, b, b, a + 1, b + 1) : ind.push(a, b, a + 1, b, b + 1, a + 1); } return; }
    /* Unter dem Hut beginnt die Strähne erst an der Kante */
    let u0 = 0; if (q.kante < 9) { const hoch_ = q.P[0][1] > q.kante, m = 40; let i = 0; if (hoch_) { while (i <= m && kurve(q.P, i / m)[1] > q.kante) i++; if (i > m - 5) return; u0 = i / m; } else if (q.um || q.P.some(P => P[1] > q.kante + .02)) return; }
    const N = Math.max(4, Math.round(q.n * 1.35 * fein * (1 - u0 * .5))), seed = zuf(j + 3), C = TON[q.f], hell = 1 + (seed - .5) * .1, R_ = []; const cc = v().set(C.r, C.g, C.b), F_ = { r: 0, g: 0, b: 0 };
    for (let i = 0; i <= N; i++) {
      const u = u0 + (1 - u0) * i / N, a = kurve(q.P, u), b = kurve(q.P, Math.min(1, u + .02)), z = kurve(q.P, Math.max(0, u - .02)); p.set(...a); t.set(b[0] - z[0], b[1] - z[1], b[2] - z[2]).normalize();
      if (q.mitte) c.set(...q.mitte); else c.set(0, Math.min(1.49, p.y), -.03); q_.copy(p).sub(c).normalize(); n.copy(q_).addScaledVector(t, -q_.dot(t)); if (n.lengthSq() < 1e-5) n.set(0, 0, 1); n.normalize(); s.crossVectors(t, n);
      const w = q.w * .5 * profil(u, q), h = w * q.d, l = lerp(.6, 1, sstep(0, .38, u)) * hell, sp = sstep(.62, 1, u) * (q.f === 2 ? 0 : 1); F_.r = lerp(cc.x, HELL.r, sp * .5); F_.g = lerp(cc.y, HELL.g, sp * .5); F_.b = lerp(cc.z, HELL.b, sp * .5);
      const kugel = (x, y) => v().copy(s).multiplyScalar(x).addScaledVector(n, y).normalize().lerp(q_, .62).normalize();
      if (i === N && !q.um) { R_.push([punkt(p, n, F_, l, seed, 0)]); continue; }
      R_.push([punkt(v().copy(p).addScaledVector(s, -w), kugel(-.8, .6), F_, l * .88, seed, -1), punkt(v().copy(p).addScaledVector(n, h), kugel(0, 1), F_, l, seed, 0), punkt(v().copy(p).addScaledVector(s, w), kugel(.8, .6), F_, l * .88, seed, 1), punkt(v().copy(p).addScaledVector(n, -h * .35), v().copy(n).negate(), F_, l * .5, seed, 0)]);
    }
    for (let i = 0; i < N; i++) { const A = R_[i], B = R_[i + 1]; for (let k = 0; k < 4; k++) { const a = A[k], b = A[(k + 1) % 4]; if (B.length === 1) ind.push(a, b, B[0]); else ind.push(a, b, B[k], b, B[(k + 1) % 4], B[k]); } }
  });
  const G = new T.BufferGeometry(), f32 = (x, k) => new T.Float32BufferAttribute(x, k); G.setAttribute('position', f32(pos, 3)); G.setAttribute('normal', f32(nor, 3)); G.setAttribute('color', f32(col, 3)); G.setAttribute('haarT', f32(tan, 3)); G.setAttribute('haarS', f32(sd, 2)); G.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', f32(sw, 4)); G.setIndex(ind); return G;
};
/* Glanz: Lichtkante quer zur Strähne, wandert mit Blick und Kopf */
HA.glsl = {
  v0: 'attribute vec3 haarT;attribute vec2 haarS;varying vec3 vHT;varying vec2 vHS;\n',
  v1: '\n{ vec3 hq=haarT;\n#ifdef USE_SKINNING\n hq=(skinMatrix*vec4(hq,0.)).xyz;\n#endif\n vHT=(modelMatrix*vec4(hq,0.)).xyz; vHS=haarS; }',
  f0: 'varying vec3 vHT;varying vec2 vHS;\n',
  f1: `{ if(vHS.x<1.5){ vec3 ht=normalize(vHT),hv=normalize(cameraPosition-vPW),hn=(vec4(normalize(normal),0.)*viewMatrix).xyz,hl=normalize(hv+vec3(0.,1.25,0.)); float hs=vHS.x-.5,qu=abs(vHS.y),d1=dot(normalize(ht+hn*(.1+hs*.2)),hl),d2=dot(normalize(ht+hn*(.42+hs*.24)),hl),s1=sqrt(max(0.,1.-d1*d1)),s2=sqrt(max(0.,1.-d2*d2)),oben=smoothstep(.25,.6,dot(hn,hl)),b1=smoothstep(.976,.988,s1-qu*.014)*oben,b2=smoothstep(.986,.994,s2-qu*.012)*oben*.35;
      float hh=clamp(dot(outgoingLight,vec3(.33))/max(.03,dot(diffuseColor.rgb,vec3(.33))),0.,1.3); outgoingLight+=mix(diffuseColor.rgb*1.7,vec3(1.,.93,.84)*(.25+.55*dot(diffuseColor.rgb,vec3(.33))),.55)*(b1+b2)*(.08+.62*hh); } }\n`
};

/* ---------- Schwung: das lange Haar hängt an einer Feder ---------- */
HA.schwung = (f, dt) => {
  const i = f.map.haar1; if (i === undefined || !(dt > 0)) return; const d = Math.min(dt, .034), p = f.g.position, ry = f.g.rotation.y, B = f.bones, H = B[f.map.kopf].rotation, W = B[0], s = f.hs ||= { x: 0, z: 0, vx: 0, vz: 0, px: p.x, pz: p.z, py: W.position.y, ry, r: H.y };
  const dx = p.x - s.px, dz = p.z - s.pz, weit = dx * dx + dz * dz > 4, v = weit ? 0 : (dx * sin(ry) + dz * cos(ry)) / dt, q = weit ? 0 : (dx * cos(ry) - dz * sin(ry)) / dt; let w = ry - s.ry; w = Math.atan2(sin(w), cos(w)) / dt + (H.y - s.r) / dt; const hub = (W.position.y - s.py) / dt; s.px = p.x; s.pz = p.z; s.ry = ry; s.r = H.y; s.py = W.position.y;
  const zx = klemm(v * .085, -.12, .62) - H.x * .75 + klemm(hub * .22, -.3, .3) + sin(f.t * 1.7) * .014, zz = klemm(-q * .07 + w * .05, -.5, .5) - H.z * .7 + sin(f.t * 1.2 + 1) * .012;
  s.vx += ((zx - s.x) * 74 - s.vx * 7) * d; s.vz += ((zz - s.z) * 74 - s.vz * 7) * d; s.x = klemm(s.x + s.vx * d, -.22, .95); s.z = klemm(s.z + s.vz * d, -.6, .6);
  B[i].rotation.set(s.x, 0, s.z); B[f.map.haar2].rotation.set(klemm(s.x * .45 - s.vx * .045, -.3, .7), 0, klemm(s.z * .5 - s.vz * .045, -.5, .5)); f.rein = 1;
};
})();
