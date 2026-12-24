/* Pawbound – Gebärden: Angriffe, Zauber, Treffer, Fall und Jubel je Körperbau, eigene Auftritte der drei Bosse, Kampfhaltung, Launen der Tiere,
   Gesten der Leute und die Kamera im Gespräch. Posen sind Daten: Körper in Körperhöhen, Knochen in Bogenmaß. gang.js legt sie über den Gang. */
(() => {
'use strict';
const PB = window.PB, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2, R = Math.random, klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, aus = L => L[R() * L.length | 0];
const GB = PB.gebaerden = {};

/* ---------- Posen ----------
   Zahlen bewegen den ganzen Körper: y hoch, z vor, x seitlich, rx nicken, ry drehen, rz kippen, sq strecken, lu Füße gehen mit, still Eigenbewegung aus.
   Listen setzen Knochen; „+“ davor addiert, „*“ am Ende meint links und rechts gespiegelt */
const bau = d => {
  if (d.B) return d; const o = { K: {}, B: {}, P: {} };
  for (const n in d) { const v = d[n]; if (typeof v === 'number') { o.K[n] = v; continue; } const p = n[0] === '+', q = p ? n.slice(1) : n, Z = p ? o.P : o.B, w = [v[0] || 0, v[1] || 0, v[2] || 0]; if (q.endsWith('*')) { const s = q.slice(0, -1); Z[s + 'L'] = w; Z[s + 'R'] = [w[0], -w[1], -w[2]]; } else Z[q] = w; }
  return o;
};
const seitig = n => n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n;
const spiegel = o => o.sp ||= (() => { const s = { K: { ...o.K }, B: {}, P: {} }; for (const n of ['x', 'ry', 'rz']) if (s.K[n]) s.K[n] = -s.K[n]; for (const Z of ['B', 'P']) for (const n in o[Z]) { const v = o[Z][n]; s[Z][seitig(n)] = [v[0], -v[1], -v[2]]; } return s; })();
const NULL = [0, 0, 0], LEER = bau({});
const misch = (a, b, k) => {
  if (k <= 0) return a; if (k >= 1) return b; const o = { K: {}, B: {}, P: {} };
  for (const n in a.K) o.K[n] = lerp(a.K[n], b.K[n] || 0, k); for (const n in b.K) if (!(n in a.K)) o.K[n] = b.K[n] * k;
  for (const n in a.B) { const p = a.B[n], q = b.B[n], w = p[3] ?? 1; o.B[n] = q ? [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k), lerp(w, q[3] ?? 1, k)] : [p[0], p[1], p[2], w * (1 - k)]; }
  for (const n in b.B) if (!a.B[n]) { const q = b.B[n]; o.B[n] = [q[0], q[1], q[2], (q[3] ?? 1) * k]; }
  for (const n in { ...a.P, ...b.P }) { const p = a.P[n] || NULL, q = b.P[n] || NULL; o.P[n] = [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)]; }
  return o;
};
const KURVE = { r: k => 1 - (1 - k) ** 3, b: k => k * k * k, l: k => k, w: k => k * k * (3 - 2 * k), f: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
/* Ablauf: [[Zeit, Pose, Kurve], …] */
const spiele = (L, t) => { let i = 0; while (i < L.length && L[i][0] <= t) i++; if (!i) return L[0][1]; if (i >= L.length) return L[L.length - 1][1]; const a = L[i - 1], b = L[i]; return misch(a[1], b[1], (KURVE[b[2]] || KURVE.w)((t - a[0]) / (b[0] - a[0]))); };

/* ---------- Angriffe und Zauber je Körperbau ----------
   A ausholen, M unterwegs, T treffen, N nachschwingen · h: vom Ausholen zum Treffer · halt: Pose halten · e: Rückweg */
const vor = (a, b = a) => ({ beinVL: a, beinVR: b });
const HIEBE = {
  vier: {
    biss: { h: .08, A: { y: -.22, z: -.4, rx: .1, kopf: [-.05, 0, 0], brust: [.06], schw1: [-.6, 0, 0], '+ohr*': [-.7] }, T: { y: .1, z: .7, rx: -.2, kopf: [-.3, 0, .35], brust: [-.16], 'beinV*': [-.8, 0, .15], 'knieV*': [.4], schw1: [.4] }, N: { y: -.06, z: .54, rx: .14, kopf: [.5, .6, -.4], brust: [.1, .18, 0], schw1: [.1, -.5] }, e: .32, zerr: 1 },
    /* Katzenhieb: auf die Hinterbeine, Pranke hoch, dann fällt das ganze Gewicht in den Schlag */
    pranke: { h: .09, A: { y: .04, z: -.3, rx: -.82, ry: -.42, rz: .1, brust: [-.12, -.12], kopf: [.62, .12, -.1], beinVR: [-2.35, 0, -.85], knieVR: [.7], fussVR: [-.5], beinVL: [-1.1, 0, .15], knieVL: [1.2], schw1: [.55, .3], schw2: [.3, .3], '+ohr*': [-.6] }, T: { y: .06, z: .62, rx: -.1, ry: .22, rz: -.14, brust: [.08, .12], kopf: [-.05, -.28, .12], beinVR: [-1.35, 0, .7], knieVR: [.02], fussVR: [.3], beinVL: [-.35], knieVL: [.7], schw1: [-.3, -.5], schw2: [0, -.5] }, N: { y: -.1, z: .5, rx: .2, ry: .42, rz: -.08, brust: [.12, .12], kopf: [-.25, -.4, 0], beinVR: [.25, 0, .75], knieVR: [.3], schw1: [-.2, -.7], schw2: [0, -.6] }, e: .34 },
    stampf: { h: .1, A: { y: .02, z: -.16, rx: -.8, kopf: [.55], 'beinV*': [-1.5, 0, .2], 'knieV*': [1.3], schw1: [.5] }, T: { y: -.16, z: .26, rx: .12, sq: -.1, kopf: [.25] }, N: { y: -.1, z: .22, rx: .05, sq: -.04, kopf: [-.1] }, e: .34 },
    kopf: { h: .08, A: { y: -.16, z: -.44, rx: .16, kopf: [.7], brust: [.14], schw1: [-.5], '+ohr*': [-.6] }, T: { y: .12, z: .68, rx: -.26, kopf: [-.6], brust: [-.18], schw1: [.5] }, N: { y: -.05, z: .5, kopf: [.1], rx: .08 }, e: .32 },
    sprung: { h: .2, A: { y: -.22, z: -.26, sq: -.08, kopf: [-.12], schw1: [.4], '+ohr*': [-.5] }, M: { y: .62, z: .2, rx: -.34, lu: 1, 'beinV*': [-1.2, 0, .1], 'knieV*': [.7], 'beinH*': [.8], 'knieH*': [-.3], schw1: [-.5] }, T: { y: .22, z: .5, rx: .3, lu: 1, 'beinV*': [-.85], 'knieV*': [.1], 'beinH*': [.5], kopf: [.2] }, N: { y: -.16, z: .3, sq: -.08 } },
    schweif: { h: .22, dreh: 1, A: { y: -.1, ry: -.6, rx: .04, schw1: [0, .7], schw2: [0, .5], kopf: [0, .5] }, T: { y: .05, z: .22, ry: 3.6, schw1: [-.15, -.7], schw2: [0, -.6], schw3: [0, -.5], kopf: [0, -.3] }, N: { z: .16, ry: 5.9, schw1: [0, -.3] } },
    speien: { h: .1, halt: .2, A: { y: -.1, z: -.2, rx: -.12, brust: [-.14], kopf: [-.55], sq: .04 }, T: { y: -.06, z: .16, rx: .1, brust: [.1], kopf: [.12], sq: -.04, '+ohr*': [-.4] }, N: { y: -.05, z: .06, rx: .05, kopf: [.05] } },
    ruf: { h: .16, halt: .3, A: { y: -.14, rx: .08, kopf: [.45], schw1: [-.3] }, T: { y: .1, rx: -.2, kopf: [-.7], brust: [-.1], sq: .07, schw1: [.5] }, N: { y: .05, rx: -.12, kopf: [-.4], sq: .02 } },
    sturz: { h: .22, luft: 1, A: { y: -.24, sq: -.12, kopf: [-.3] }, M: { rx: -.7, lu: 1, sq: .1, 'beinV*': [-1.6, 0, .1], 'beinH*': [.9], kopf: [-.1], schw1: [.3] }, T: { rx: .75, lu: 1, sq: .06, 'beinV*': [-1.5, 0, .1], 'knieV*': [.1], 'beinH*': [.9], kopf: [-.5], schw1: [-.7] }, N: { y: -.2, sq: -.14, rx: .1 } }
  },
  zwei: {
    hieb: { h: .08, A: { z: -.1, rx: -.06, ry: -.4, brust: [-.12, -.45], kopf: [0, .6], armR: [-2.5, 0, -.5], ellR: [-1.2], armL: [-.8, 0, .3], ellL: [-.9] }, T: { z: .28, rx: .18, ry: .3, brust: [.18, .4], kopf: [-.12, -.35], armR: [-1.25, 0, .5], ellR: [-.1], armL: [.5, 0, .4], ellL: [-.5] }, N: { z: .22, rx: .2, ry: .42, brust: [.22, .5], kopf: [-.1, -.3], armR: [-.25, 0, .7], ellR: [-.25], armL: [.4, 0, .35] } },
    doppel: { h: .1, A: { y: .05, rx: -.2, brust: [-.15], kopf: [-.25], 'arm*': [-2.9, 0, -.1], 'ell*': [-.7] }, T: { y: -.18, z: .24, rx: .3, brust: [.3], kopf: [-.1], 'arm*': [-.95, 0, -.2], 'ell*': [-.08] }, N: { y: -.14, z: .2, rx: .26, brust: [.26], 'arm*': [-.7, 0, -.15], 'ell*': [-.15] }, e: .34 },
    stoss: { h: .07, A: { z: -.16, ry: -.45, brust: [0, -.25], kopf: [0, .6], armR: [.7, 0, -.15], ellR: [-2], armL: [-1.25], ellL: [-.4] }, T: { z: .36, rx: .16, ry: .3, brust: [.08, .3], kopf: [-.1, -.45], armR: [-1.6, 0, .1], ellR: [0], armL: [.45, 0, .2], ellL: [-1.4] }, N: { z: .26, rx: .1, ry: .2, armR: [-1.4, 0, .05], ellR: [-.3], armL: [.3, 0, .2], ellL: [-1.2] } },
    tritt: { h: .08, A: { z: -.08, y: -.05, rx: .1, beinR: [.5], knieR: [1.3], 'arm*': [-.5, 0, .5], 'ell*': [-1.2] }, T: { z: .16, rx: -.3, kopf: [.3], beinR: [-1.5], knieR: [.08], fussR: [-.3], 'arm*': [.5, 0, .7], 'ell*': [-.6] }, N: { z: .12, rx: -.12, beinR: [-.8], knieR: [.9], 'arm*': [.2, 0, .4] } },
    krall: { h: .08, A: { y: .04, rx: -.16, brust: [-.2], kopf: [-.2], 'arm*': [-2.3, 0, 1], 'ell*': [-.9] }, T: { z: .32, rx: .24, brust: [.2], 'arm*': [-1.3, 0, -.45], 'ell*': [-.3] }, N: { z: .26, rx: .28, brust: [.25], 'arm*': [-.5, 0, -.35], 'ell*': [-.4] } },
    biss: { h: .08, A: { z: -.2, rx: -.14, kopf: [-.45], 'arm*': [.4, 0, .5], 'ell*': [-1] }, T: { z: .38, rx: .34, kopf: [.05, 0, .3], 'arm*': [-1.2, 0, .3], 'ell*': [-.9] }, N: { z: .3, rx: .3, kopf: [.3, .4, -.2], 'arm*': [-1, 0, .2], 'ell*': [-1.1] }, zerr: 1 },
    wirbel: { h: .22, dreh: 1, A: { y: -.08, ry: -.7, 'arm*': [-.4, 0, .3], 'ell*': [-1] }, T: { z: .2, y: .04, ry: 3.6, 'arm*': [0, 0, 1.45], 'ell*': [-.1] }, N: { z: .14, ry: 5.9, 'arm*': [0, 0, 1] } },
    wurf: { h: .09, halt: .12, A: { z: -.1, rx: -.16, ry: -.5, brust: [-.1, -.3], kopf: [0, .6], armR: [-2.9, 0, -.4], ellR: [-1.5], armL: [-1.4], ellL: [-.2] }, T: { z: .18, rx: .22, ry: .3, brust: [.15, .3], kopf: [-.15, -.4], armR: [-1.3, 0, .15], ellR: [-.05], armL: [.3, 0, .3] }, N: { z: .14, rx: .24, ry: .35, armR: [-.6, 0, .4], ellR: [-.2] } },
    speien: { h: .1, halt: .2, A: { z: -.12, rx: -.18, kopf: [-.5], 'arm*': [.3, 0, .4], 'ell*': [-.8] }, T: { z: .14, rx: .22, kopf: [0], 'arm*': [.5, 0, .6], 'ell*': [-.3] }, N: { z: .08, rx: .12 } },
    strahl: { h: .1, halt: .4, A: { y: -.06, z: -.1, ry: -.25, 'arm*': [-.5, 0, -.1], 'ell*': [-1.8] }, T: { y: -.08, z: -.04, rx: .1, 'arm*': [-1.5, 0, -.2], 'ell*': [-.12] }, N: { y: -.05, z: -.08, rx: .04, 'arm*': [-1.5, 0, -.15], 'ell*': [-.3] } },
    ruf: { h: .16, halt: .3, A: { y: -.1, rx: .14, brust: [.12], kopf: [.3], 'arm*': [-.6, 0, -.2], 'ell*': [-1.6] }, T: { y: .08, rx: -.12, brust: [-.14], kopf: [-.45], sq: .04, 'arm*': [-2.7, 0, .5], 'ell*': [-.15] }, N: { rx: -.06, kopf: [-.25], 'arm*': [-2.2, 0, .6], 'ell*': [-.3] } },
    segen: { h: .18, halt: .4, A: { y: -.04, rx: .08, kopf: [.3], 'arm*': [-.8, 0, -.3], 'ell*': [-1.7] }, T: { y: .04, rx: -.08, kopf: [-.3], 'arm*': [-1.2, 0, 1], 'ell*': [-.3] }, N: { kopf: [-.15], 'arm*': [-1, 0, .8], 'ell*': [-.4] } },
    sturz: { h: .22, luft: 1, A: { y: -.24, sq: -.12, 'arm*': [.6, 0, .4], 'ell*': [-.6] }, M: { rx: -.2, lu: 1, sq: .1, 'arm*': [-2.9, 0, .1], 'bein*': [.2], 'knie*': [.8] }, T: { rx: .5, lu: 1, 'arm*': [-2.6, 0, .1], 'ell*': [0], 'bein*': [-.4], 'knie*': [1.1] }, N: { y: -.24, sq: -.12, rx: .24, 'arm*': [-.6, 0, .4] } }
  },
  schweb: {
    stoss: { h: .09, A: { z: -.36, y: .16, rx: -.5, kopf: [.35], 'fl*': [0, .3, .9], 'arm*': [.3, .5, .3] }, T: { z: .56, y: .06, rx: .7, kopf: [-.45], 'fl*': [0, .9, -.4], 'arm*': [-.4, -.5, 0] }, N: { z: .38, y: .03, rx: .22 }, tent: 1 },
    kreisel: { h: .22, roll: 1, A: { z: -.2, rx: -.25, rz: -.5, y: .08 }, T: { z: .42, rx: .55, rz: 3.6, y: .05, 'fl*': [0, .8, 0] }, N: { z: .28, rx: .2, rz: 5.9 }, tent: 1 },
    speien: { h: .1, halt: .25, A: { z: -.24, y: .08, rx: -.4, kopf: [-.3], sq: .08 }, T: { z: .2, rx: .24, kopf: [-.1], sq: -.1 }, N: { z: .05, rx: .08, sq: .03 }, tent: .6 },
    ruf: { h: .16, halt: .3, A: { y: -.1, sq: -.1, rx: .2, 'fl*': [0, .7, -.7] }, T: { y: .26, sq: .12, rx: -.25, kopf: [-.3], 'fl*': [0, 0, 1], 'arm*': [-.6, .4, .6] }, N: { y: .14, sq: .02, rx: -.1 }, tent: -1 },
    sturz: { h: .22, luft: 1, A: { y: -.14, sq: -.14, 'fl*': [0, 0, 1] }, M: { rx: -.8, sq: .1, 'fl*': [0, .3, -.7] }, T: { rx: 1.1, sq: .08, 'fl*': [0, 1.1, .1], kopf: [-.6] }, N: { y: -.05, rx: .1, sq: -.14, 'fl*': [0, 0, .8] } }
  },
  huepf: {
    ramm: { h: .2, A: { sq: -.26, z: -.16, rx: -.12, 'arm*': [0, 0, .7] }, M: { sq: .2, y: .42, z: .24, rx: .34, 'arm*': [0, 0, 1.4], 'bein*': [.6] }, T: { sq: -.16, y: .08, z: .52, rx: .24, 'bein*': [-.5] }, N: { sq: .1, z: .36, rx: -.06 } },
    plumps: { h: .3, A: { sq: -.34, z: -.1 }, M: { sq: .26, y: 1.3, z: .2, 'arm*': [0, 0, 1.8] }, T: { sq: -.42, y: 0, z: .4, 'arm*': [0, 0, .9] }, N: { sq: .14, y: .08, z: .34 }, e: .36 },
    kreisel: { h: .22, dreh: 1, A: { sq: -.2, ry: -.7 }, T: { sq: .1, y: .3, z: .36, ry: 3.6, 'arm*': [0, 0, 1.5] }, N: { sq: -.12, z: .24, ry: 5.9, 'arm*': [0, 0, 1] } },
    speien: { h: .1, halt: .2, A: { sq: .16, rx: -.3, kopf: [-.3], z: -.1 }, T: { sq: -.16, rx: .26, z: .14, kopf: [-.1] }, N: { sq: .06, rx: .05 } },
    ruf: { h: .16, halt: .3, A: { sq: -.24 }, T: { sq: .2, y: .1, rx: -.16, kopf: [-.3], 'arm*': [0, 0, 1.9] }, N: { sq: -.04, 'arm*': [0, 0, 1.2] } },
    sturz: { h: .22, luft: 1, A: { sq: -.34 }, M: { sq: .24, 'arm*': [0, 0, 1.8] }, T: { sq: .14, rx: .3, 'arm*': [0, 0, 1.4] }, N: { sq: -.42 } }
  }
};
/* Die Bosse schlagen nicht wie Tiere: einer klatscht, einer stempelt, einer umarmt */
const BOSS = {
  Klatschkoloss: {
    klatsch: { h: .09, A: { y: .06, z: -.12, rx: -.2, kopf: [-.2], 'arm*': [-.15, .75, .45], 'fl*': [-.1, 0, -.35] }, T: { y: -.06, z: .34, rx: .26, kopf: [.05], 'arm*': [-.15, -1.32, 0], 'fl*': [.5, 0, .1] }, N: { z: .26, rx: .2, 'arm*': [-.12, -1.1, 0], 'fl*': [.3, 0, 0] }, e: .36 },
    zugabe: { h: .2, halt: .5, A: { y: -.06, rx: .5, brust: [.3], kopf: [.3], 'arm*': [.4, .3, .2] }, T: { y: .08, rx: -.16, kopf: [-.35], 'arm*': [-1.3, .4, .5], 'fl*': [-.2, 0, -.45] }, N: { rx: -.1, kopf: [-.2], 'arm*': [-1, .3, .4], 'fl*': [-.1, 0, -.2] } }
  },
  Eisenstuhl: {
    stempel: { h: .1, A: { y: .01, z: -.16, rx: -.62, kopf: [-.12], 'arm*': [-1.5, 0, .25], 'beinV*': [-1, 0, .1] }, T: { y: -.12, z: .24, rx: .14, sq: -.07, kopf: [.2], 'arm*': [.5, 0, -.05] }, N: { y: -.07, z: .2, rx: .05, sq: -.02, kopf: [-.05], 'arm*': [.25] }, e: .4 },
    greif: { h: .16, halt: .35, A: { z: -.12, rx: -.2, kopf: [-.15], 'arm*': [-.5, .5, .5] }, T: { z: .16, rx: .16, kopf: [.16], 'arm*': [-.2, -.45, -.2] }, N: { z: .1, rx: .06, 'arm*': [-.1, -.3, -.1] } }
  },
  Dauergrinser: {
    umarmung: { h: .14, A: { z: -.2, y: .1, rx: -.24, kopf: [-.15, 0, .5], 'arm*': [-.3, .5, .75], 'fl*': [-.2, .5, .6] }, T: { z: .46, y: -.03, rx: .34, kopf: [-.1, 0, -.55], 'arm*': [-.5, -.95, -.2], 'fl*': [-.4, -.85, -.2] }, N: { z: .36, rx: .26, kopf: [0, 0, -.7], 'arm*': [-.4, -1.1, -.25], 'fl*': [-.3, -1, -.25] }, e: .42 },
    lachen: { h: .16, halt: .6, A: { y: -.06, rx: .26, kopf: [.3, 0, 0] }, T: { y: .12, rx: -.24, kopf: [-.5, 0, .3], 'arm*': [-.6, .3, .8], 'fl*': [-.4, .3, .7] }, N: { y: .06, rx: -.14, kopf: [-.35, 0, -.4], 'arm*': [-.4, .2, .6] }, beb: 1 }
  }
};
const BOSSART = { Klatschkoloss: ['klatsch', 'zugabe'], Eisenstuhl: ['stempel', 'greif'], Dauergrinser: ['umarmung', 'lachen'] };
/* Welches Bild einer Attacke welche Bewegung braucht */
const WAHL = {
  vier: { klaue: 'pranke', biss: 'biss', stich: 'kopf', klinge: 'schweif', wucht: ['kopf', 'sprung'], hagel: 'pranke', sturz: 'sturz', fels: 'stampf', lava: 'stampf', saeule: 'stampf', ranken: 'stampf', welle: 'stampf', kristall: 'stampf', geister: 'ruf', wirbel: 'schweif', blaetter: 'schweif', nova: 'ruf', blitz: 'ruf', aura: 'ruf', '': 'speien' },
  zwei: { klaue: 'krall', biss: 'biss', stich: 'stoss', klinge: 'hieb', wucht: ['doppel', 'tritt', 'hieb'], hagel: 'stoss', sturz: 'sturz', fels: 'doppel', lava: 'doppel', saeule: 'doppel', ranken: 'doppel', welle: 'doppel', kristall: 'doppel', kugel: 'wurf', strahl: 'strahl', wirbel: 'wirbel', blaetter: 'wirbel', nova: 'ruf', blitz: 'ruf', geister: 'ruf', aura: 'segen', '': 'speien' },
  schweb: { klaue: 'stoss', biss: 'stoss', stich: 'stoss', wucht: 'stoss', hagel: 'stoss', sturz: 'sturz', klinge: 'kreisel', wirbel: 'kreisel', blaetter: 'kreisel', kugel: 'speien', strahl: 'speien', wolke: 'speien', ring: 'speien', welle: 'speien', '': 'ruf' },
  huepf: { klaue: 'ramm', biss: 'ramm', stich: 'ramm', wucht: ['ramm', 'plumps'], hagel: 'ramm', sturz: 'sturz', fels: 'plumps', lava: 'plumps', saeule: 'plumps', welle: 'plumps', kristall: 'plumps', ranken: 'plumps', klinge: 'kreisel', wirbel: 'kreisel', blaetter: 'kreisel', aura: 'ruf', nova: 'ruf', blitz: 'ruf', geister: 'ruf', '': 'speien' }
};
const gangart = f => HIEBE[f.R.gang] ? f.R.gang : 'huepf', knie = f => f.R.gelenke?.bein.some(b => b.kn);
GB.stil = (f, bild, nah) => {
  const B = BOSSART[f.art]; if (B) return B[nah ? 0 : 1]; const g = gangart(f), W = WAHL[g][bild] ?? WAHL[g]['']; let s = Array.isArray(W) ? aus(W) : W;
  if (g === 'vier' && !knie(f) && (s === 'pranke' || s === 'sprung')) s = 'kopf'; if (g === 'zwei' && !knie(f) && s === 'tritt') s = 'doppel'; return s;
};
const hieb = (f, s) => BOSS[f.art]?.[s] || HIEBE[gangart(f)][s] || HIEBE[gangart(f)].ruf;
/* Ablauf aus Ausholzeit und Schlag bauen */
const ablauf = (q, V, d = 1) => {
  if (!q.fertig) { for (const n of 'AMTN') if (q[n]) q[n] = bau(q[n]); q.Z = q.dreh ? bau({ ry: TAU }) : q.roll ? bau({ rz: TAU }) : LEER; q.fertig = 1; }
  const L = [[0, LEER], [V, q.A, 'r']]; let t = V; if (q.luft) { L.push([t += .16 * d, q.M, 'r'], [t += .34 * d, q.M, 'l'], [t += .1 * d, q.T, 'b'], [t += .05 * d, q.T, 'l'], [t += .06, q.N, 'r']); } else { if (q.M) { L.push([t + q.h * .55, q.M, 'r']); } L.push([t += q.h, q.T, 'b']); if (q.halt) L.push([t += q.halt, q.T, 'l']); L.push([t += .13, q.N, 'r']); }
  L.push([t += q.e || .26, q.Z, 'w']); return L;
};

/* ---------- Getroffen, gefallen, gewonnen ---------- */
const TREFFER = {
  vier: [{ z: -.26, y: .05, rx: -.34, rz: .16, brust: [-.16, .22], kopf: [-.5, .65, .4], 'beinV*': [-.7, 0, .15], 'knieV*': [.6], '+ohr*': [-.7], schw1: [-.6], schw2: [-.3] }, { z: -.14, y: -.12, rx: .14, sq: -.05, kopf: [.45, -.25, -.12], '+ohr*': [-.4] }],
  zwei: [{ z: -.28, rx: -.32, ry: .32, brust: [-.26, .26], kopf: [-.48, .5, .14], 'arm*': [.5, 0, 1.1], 'ell*': [-.6] }, { z: -.12, rx: .14, y: -.05, brust: [.14], kopf: [.3], 'arm*': [-.5, 0, .3], 'ell*': [-.8] }],
  schweb: [{ z: -.4, y: -.05, rx: -.5, rz: .4, 'fl*': [0, -.4, .9], 'arm*': [.5, .4, .4] }, { z: -.2, y: -.1, rx: .2, rz: -.15 }],
  huepf: [{ z: -.32, sq: -.28, rx: -.36, rz: .2, 'arm*': [0, 0, 1.4] }, { z: -.12, sq: .16, rx: .1, y: .06 }]
};
for (const g in TREFFER) TREFFER[g] = TREFFER[g].map(bau);
const mal = (p, k) => misch(LEER, p, k);
/* Wie breit und wie hoch ist diese Figur? */
const mass = f => f.mass_ ||= (() => { const g = f.innen.children[1].geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position.array, X = [], Z = []; for (let i = 0; i < P.length; i += 21) { X.push(abs(P[i])); Z.push(abs(P[i + 2])); } X.sort((a, b) => a - b); Z.sort((a, b) => a - b); const q = A => A[A.length * .82 | 0] || .1; return { h: klemm(b.max.y, .4, 2.2), U: klemm(b.max.y * .8, .4, 1.1), w: klemm(q(X), .06, .42), t: klemm(q(Z), .06, .3), hoch: b.max.y > (b.max.x - b.min.x) * 1.15 }; })();
const FALL = {
  vier: f => { const { U, w } = mass(f), y = w / U, L = f.R.gelenke?.L || .2; return [[0, LEER], [.16, bau({ y: -L * .35 / U, rx: .12, kopf: [.5], '+ohr*': [-.5] }), 'r'], [.46, bau({ still: 1, y: y * .9, rz: 1.5, lu: 1, kopf: [.2, 0, .2], 'beinV*': [-.5], 'knieV*': [.7], 'beinH*': [.45], 'knieH*': [-.6], schw1: [.1, .3] }), 'b'], [.56, bau({ still: 1, y: y * 1.25, rz: 1.34, lu: 1, kopf: [-.1, 0, -.1], 'beinV*': [-.7], 'knieV*': [.6], 'beinH*': [.6], 'knieH*': [-.5] }), 'r'], [.7, bau({ still: 1, y, rz: 1.5, lu: 1, kopf: [.1, 0, .25], 'beinV*': [-.35], 'knieV*': [.5], 'beinH*': [.3], 'knieH*': [-.45], schw1: [.1, .3] }), 'b']]; },
  zwei: f => { const { U, t } = mass(f), L = f.R.gelenke?.L || .2, v = f.seite > 0 ? 1 : -1, l = { still: 1, lu: 1, y: t / U, rx: 1.5 * v, 'bein*': [.05, 0, .1], 'knie*': [.2], 'fuss*': [.5] }; return [[0, LEER], [.14, bau({ rx: -.12 * v, kopf: [-.3 * v], 'arm*': [.2, 0, .5] }), 'r'], [.36, bau({ y: -L * .5 / U, rx: .12 * v, lu: 1, 'bein*': [-.1, 0, .06], 'knie*': [1.6], 'fuss*': [.7], kopf: [.4], brust: [.2], 'arm*': [.1, 0, .2], 'ell*': [-.3] }), 'b'], [.5, bau({ y: -L * .5 / U, rx: .16 * v, lu: 1, 'bein*': [-.1, 0, .06], 'knie*': [1.6], 'fuss*': [.7], kopf: [.5], brust: [.24], 'arm*': [.1, 0, .2] }), 'l'], [.78, bau({ ...l, 'arm*': [-1.7 * (v > 0), 0, .7], 'ell*': [-.5] }), 'b'], [.86, bau({ ...l, y: t * 1.5 / U, rx: 1.42 * v, 'arm*': [-1.5 * (v > 0), 0, .8], 'ell*': [-.4] }), 'r'], [.98, bau({ ...l, 'arm*': [-1.8 * (v > 0), 0, .8], 'ell*': [-.5] }), 'b']]; },
  schweb: f => { const { U, w } = mass(f), y = w / U; return [[0, LEER], [.18, bau({ y: .16, rx: -.4, rz: -.3, 'fl*': [0, 0, .9] }), 'r'], [.55, bau({ still: 1, y: y * .8, rx: .3, rz: 1.35, 'fl*': [0, .3, -.6], 'arm*': [.3, 0, .5] }), 'b'], [.66, bau({ still: 1, y: y * 1.5, rx: .2, rz: 1.2, 'fl*': [0, .2, -.2] }), 'r'], [.82, bau({ still: 1, y, rx: .2, rz: 1.42, 'fl*': [0, .2, -.8], 'arm*': [.4, 0, .6] }), 'b']]; },
  huepf: f => { const { U, w, hoch } = mass(f), y = w / U; return hoch ? [[0, LEER], [.14, bau({ sq: .14, rx: -.2, y: .05 }), 'r'], [.3, bau({ sq: -.24, rz: .2 }), 'b'], [.6, bau({ still: 1, y, rz: 1.5, sq: -.02, 'arm*': [0, 0, .5], 'bein*': [-.4] }), 'b'], [.7, bau({ still: 1, y: y * 1.3, rz: 1.36, 'arm*': [0, 0, .8] }), 'r'], [.84, bau({ still: 1, y, rz: 1.5, sq: -.05, 'arm*': [0, 0, .4], 'bein*': [-.2] }), 'b']] : [[0, LEER], [.14, bau({ sq: .22, rx: -.25, y: .1 }), 'r'], [.34, bau({ still: 1, sq: -.46, rx: .05 }), 'b'], [.46, bau({ still: 1, sq: -.28, rz: .1 }), 'r'], [.62, bau({ still: 1, sq: -.46, rz: .05 }), 'w'], [1.6, bau({ still: 1, sq: -.52, rz: .08, 'arm*': [0, 0, -.2] }), 'w']]; }
};
const katze = f => /pfote$/i.test(f.art || '');
const putzen = (t, k = 1) => ({ '+rumpf': [0, 0, 0], brust: [.1, -.1, 0], beinVR: [-2.05 + sin(t * 7) * .08, 0, .3], knieVR: [1.1 + sin(t * 7) * .15], fussVR: [.6 + sin(t * 7) * .2], kopf: [.34 + sin(t * 7) * .13 * k, -.34, .22] });
const JUBEL = {
  vier: (f, t) => { if (katze(f) && t > 1.1) { f.hockZ = 1; return putzen(t); } const h = abs(sin(t * 6)), s = sin(t * 3); return { y: h * .26, rx: -.16 * h, ry: s * .16, lu: 1, kopf: [-.35 - .1 * h, 0, s * .12], 'beinV*': [-.5 * h], 'knieV*': [.7 * h], 'beinH*': [.35 * h], 'knieH*': [-.4 * h], '+schw1': [.3, sin(t * 12) * .4], '+schw2': [0, sin(t * 12 - .8) * .4] }; },
  zwei: (f, t) => { const h = abs(sin(t * 5.4)), l = sin(t * 5.4) > 0; return { y: h * .2, lu: 1, ry: sin(t * 2.7) * .25, kopf: [-.25], brust: [-.08], armR: [l ? -2.8 : -2.1, 0, -.35], ellR: [l ? -.2 : -1.5], armL: [l ? -2.1 : -2.8, 0, .35], ellL: [l ? -1.5 : -.2], 'bein*': [-.3 * h], 'knie*': [.8 * h] }; },
  schweb: (f, t) => { const u = t % 2.6, k = klemm(u / 1), e = k * k * (3 - 2 * k); return { y: sin(k * PI) * .5 + sin(t * 4) * .05, z: sin(k * TAU) * .25, rx: -TAU * e, 'fl*': [0, .2, sin(t * 16) * .8] }; },
  huepf: (f, t) => { const p = t * 2.1 % 1, l = p < .28, u = (p - .28) / .72; return l ? { sq: -.28 * sin(p / .28 * PI), 'arm*': [0, 0, .5] } : { y: 4 * u * (1 - u) * .5, sq: .16 * (1 - u), ry: sin(t * 3.3) * .3, 'arm*': [0, 0, 1.9 - u] }; }
};
const BOSSJUBEL = {
  Klatschkoloss: (f, t) => { const k = abs(sin(t * 7)), v = klemm(sin(t * 1.4) * 1.6); return { rx: .1 + v * .5, brust: [v * .3], kopf: [.1 - v * .2], 'arm*': [-.15, -1.32 + k * .9, 0], '+fl*': [0, 0, sin(t * 7) * .2] }; },
  Eisenstuhl: (f, t) => { const p = t * 1.3 % 1, h = p < .6 ? sin(p / .6 * PI / 2) : 1 - klemm((p - .6) / .12); return { rx: -.26 * h, y: h * .06, 'arm*': [-1.1 * h], kopf: [-.1 * h], sq: p > .7 && p < .85 ? -.05 : 0 }; },
  Dauergrinser: (f, t) => ({ rx: -.15, y: sin(t * 2) * .04, kopf: [-.3 + sin(t * 26) * .05, 0, sin(t * 1.3) * .6], 'arm*': [-.4, .3 + sin(t * 26) * .04, .7], 'fl*': [-.3, .3 - sin(t * 26) * .04, .6] })
};

/* ---------- Haltung im Kampf ---------- */
const LADEN = { vier: { y: -.14, rx: .07, kopf: [.4], schw1: [-.6], '+ohr*': [-.5] }, zwei: { y: -.08, rx: .14, brust: [.12], kopf: [.28], 'arm*': [-.75, 0, -.25], 'ell*': [-1.75] }, schweb: { y: .1, rx: .16, sq: -.1, 'fl*': [0, .8, -.5], 'arm*': [-.3, -.4, 0] }, huepf: { sq: -.24, 'arm*': [0, 0, .7] } };
for (const g in LADEN) LADEN[g] = bau(LADEN[g]);
const stehtImKampf = {
  vier: (f, t, m) => ({ y: -.05 - m * .04 + sin(t * 2.4) * .008, rx: .02 + m * .05, z: sin(t * .9) * .025 * (1 - m), rz: sin(t * .7) * .012, '+kopf': [-.05 + m * (.42 + sin(t * 5.5) * .07), sin(t * .9) * .06, 0], '+brust': [m * sin(t * 5.5) * .05], '+ohr*': [-.12 - m * .4], '+schw1': [-m * .5] }),
  zwei: (f, t, m) => m > .5 ? { y: -.06, rx: .22, '+brust': [.14 + sin(t * 5.5) * .05], '+kopf': [.1 + sin(t * 5.5) * .05], armR: [-.55, 0, .1], ellR: [-.35], armL: [-.1, 0, .12], ellL: [-.2], rz: sin(t * 1.6) * .03 } : { y: -.04 + sin(t * 3.1) * .01, rx: .06, ry: -.14, '+brust': [.04, 0, sin(t * 1.55) * .03], '+kopf': [-.08, .12], armR: [-.55 + sin(t * 3.1) * .05, 0, -.12], ellR: [-1.35], armL: [-.85 + sin(t * 3.1 + 1) * .05, 0, .08], ellL: [-1.15] },
  schweb: (f, t, m) => { const q = mass(f).hoch ? 1 : .25; return { y: -m * .05 * q, rx: (.05 + m * .1) * q, rz: (sin(t * 1.1) * .04 + m * sin(t * 3) * .05) * q, z: sin(t * .8) * .04, '+kopf': [m * .42 * q, 0, m * sin(t * 1.4) * .1] }; },
  huepf: (f, t, m) => ({ sq: sin(t * (m ? 6 : 3.4)) * (.03 + m * .03) - m * .1, rx: .03 + m * .03, rz: sin(t * 1.3) * .03, '+kopf': [m * .14] })
};
const BOSSHALT = {
  /* applaudiert sich selbst, sobald gerade niemand hinsieht */
  Klatschkoloss: (f, t) => { const p = t % 4.2, k = p < 1.5 ? abs(sin(p / 1.5 * PI * 3)) : 1, e = klemm(p / .2) * klemm((1.75 - p) / .25); return { rx: .03, '+kopf': [-.08 - .1 * e, sin(t * .7) * .12, 0], '+fl*': [sin(t * 1.9) * .05, 0, sin(t * 2.6) * .1 - e * k * .16], armL: [-.12, -1.3 + k * .85, 0, e], armR: [-.12, 1.3 - k * .85, 0, e] }; },
  /* trommelt mit einer Pranke, die Lehne wippt */
  Eisenstuhl: (f, t) => { const p = t % 3.4, h = p < 1.2 ? Math.max(0, sin(p / 1.2 * PI * 4)) : 0; return { y: -.02, rx: sin(t * .9) * .02, '+kopf': [sin(t * .9 - .6) * .05], '+arm*': [sin(t * 1.3) * .08, 0, 0], beinVR: [-.45 * h, 0, 0, h], knieVR: [.5 * h, 0, 0, h] }; },
  /* der Kopf springt ohne Übergang in eine neue Schräglage */
  Dauergrinser: (f, t) => { const n = Math.floor(t / 1.3), z = x => { const s = sin(x * 91.7) * 43758.5; return s - Math.floor(s); }, k = klemm((t / 1.3 - n) * 14); const w = i => (z(i) - .5) * 1.25; return { kopf: [-.05 + (z(n + 9) - .5) * .3, (z(n + 4) - .5) * .5, lerp(w(n - 1), w(n), k)], '+arm*': [sin(t * 1.1) * .08, sin(t * .8) * .22, sin(t * 1.1) * .1], '+fl*': [sin(t * 1.1 + 1) * .08, sin(t * .8 + 1) * .2, sin(t * 1.1 + 2) * .1], rz: sin(t * .6) * .04 }; }
};
const DECKUNG = { vier: { y: -.2, z: -.06, rx: .04, kopf: [.45], '+ohr*': [-.7] }, zwei: { y: -.12, rx: .16, kopf: [.25], 'arm*': [-1.35, 0, -.35], 'ell*': [-1.7] }, schweb: { y: -.08, sq: -.12, rx: .2, 'fl*': [0, 1.2, -.2], 'arm*': [-.5, -.8, 0] }, huepf: { sq: -.3, rx: .06, 'arm*': [0, 0, 1.2] } };
for (const g in DECKUNG) DECKUNG[g] = bau(DECKUNG[g]);

/* ---------- Gesten: laufen über allem anderen, wenn jemand ruhig steht ---------- */
const G_ = {}, geste = (n, ...L) => { G_[n] = L.map(([t, p, k]) => [t, typeof p === 'function' ? p : bau(p), k]); };
/* Leute */
geste('nicken', [0, {}], [.18, { '+kopf': [.28] }], [.34, { '+kopf': [-.04] }], [.52, { '+kopf': [.22] }], [.8, {}]);
geste('nein', [0, {}], [.16, { '+kopf': [.06, .42] }], [.4, { '+kopf': [.06, -.42] }], [.64, { '+kopf': [.06, .34] }], [.86, { '+kopf': [.04, -.2] }], [1.1, {}]);
geste('achsel', [0, {}], [.28, { 'arm*': [-.3, 0, .32], 'ell*': [-1.15, 0, .75], '+kopf': [.02, 0, .22], y: .015 }, 'f'], [1, { 'arm*': [-.3, 0, .34], 'ell*': [-1.1, 0, .8], '+kopf': [0, 0, .24], y: .015 }], [1.4, {}]);
geste('zeigen', [0, {}], [.26, { armR: [-1.5, 0, -.05], ellR: [-.08], '+brust': [.04, .16], '+kopf': [0, -.1] }, 'f'], [.5, { armR: [-1.3, 0, -.05], ellR: [-.35], '+brust': [.02, .12] }], [.68, { armR: [-1.52, 0, -.02], ellR: [-.04], '+brust': [.06, .18] }, 'b'], [1.25, { armR: [-1.48, 0, -.03], ellR: [-.1], '+brust': [.04, .16] }], [1.6, {}]);
geste('faust', [0, {}], [.22, { armR: [-1.1, 0, -.1], ellR: [-1.85], '+brust': [-.06, -.1] }, 'r'], [.36, { armR: [-.85, 0, 0], ellR: [-1.2], '+brust': [.1, .05], '+kopf': [.08] }, 'b'], [.56, { armR: [-1.15, 0, -.1], ellR: [-1.9], '+brust': [-.04, -.08] }, 'r'], [.7, { armR: [-.85, 0, 0], ellR: [-1.15], '+brust': [.12, .05], '+kopf': [.1] }, 'b'], [1.2, {}]);
geste('offen', [0, {}], [.32, { 'arm*': [-.75, 0, .3], 'ell*': [-.75, 0, .3], '+brust': [-.04] }, 'f'], [.8, { 'arm*': [-.85, 0, .5], 'ell*': [-.55, 0, .35], '+brust': [-.05], '+kopf': [-.05] }], [1.3, {}]);
geste('wort', [0, {}], [.26, { armR: [-.55, 0, -.12], ellR: [-1.25, 0, -.2], '+kopf': [.06, .05] }, 'r'], [.5, { armR: [-.7, 0, -.25], ellR: [-.85, 0, -.4], '+kopf': [-.03, .05] }], [.76, { armR: [-.5, 0, -.1], ellR: [-1.3, 0, -.15], '+kopf': [.06] }], [1.2, {}]);
geste('kinn', [0, {}], [.4, { armR: [-.7, 0, .28], ellR: [-2.15, 0, .3], armL: [-.4, 0, .05], ellL: [-1.15, 0, -1], '+kopf': [.1, .1, .08] }], [1.7, { armR: [-.72, 0, .28], ellR: [-2.2, 0, .3], armL: [-.4, 0, .05], ellL: [-1.15, 0, -1], '+kopf': [.03, -.12, -.05] }], [2.2, {}]);
geste('stirn', [0, {}], [.24, { armR: [-1.45, 0, .32], ellR: [-2.2, 0, .35], '+kopf': [.3], '+brust': [.08] }, 'b'], [1.2, { armR: [-1.45, 0, .32], ellR: [-2.2, 0, .35], '+kopf': [.34, .08], '+brust': [.1] }], [1.7, {}]);
geste('seufz', [0, {}], [.4, { '+brust': [-.08], '+kopf': [-.16], y: .012 }], [1, { '+brust': [.16], '+kopf': [.34], 'arm*': [-.1, 0, .02], y: -.02 }], [1.5, { '+brust': [.12], '+kopf': [.26, .1] }], [2, {}]);
geste('gruss', [0, {}], [.24, { armR: [-2.6, 0, -.45], ellR: [-.2, 0, .3], '+kopf': [-.04, 0, .1] }, 'f'], [.42, { armR: [-2.6, 0, -.45], ellR: [-.2, 0, -.45], '+kopf': [-.04, 0, .1] }], [.6, { armR: [-2.6, 0, -.45], ellR: [-.2, 0, .3], '+kopf': [-.04, 0, .1] }], [.78, { armR: [-2.6, 0, -.45], ellR: [-.2, 0, -.45] }], [1.2, {}]);
geste('verbeug', [0, {}], [.45, { rx: .1, brust: [.7], kopf: [.4], armR: [-.55, 0, .4], ellR: [-1.1, 0, 1.1], armL: [.5, 0, .55], ellL: [-.1] }], [1.05, { rx: .12, brust: [.78], kopf: [.45], armR: [-.6, 0, .4], ellR: [-1.1, 0, 1.1], armL: [.6, 0, .6] }], [1.6, {}]);
geste('klatsch', [0, {}], [.2, { 'arm*': [-.85, 0, .22], 'ell*': [-1.05, 0, -.1], '+kopf': [-.08] }], ...[.3, .42, .54, .66, .78, .9, 1.02, 1.14].map((t, i) => [t, i % 2 ? { 'arm*': [-.85, 0, .22], 'ell*': [-1.05, 0, -.1], '+kopf': [-.08] } : { 'arm*': [-.85, 0, .04], 'ell*': [-1.05, 0, -.72], '+kopf': [-.04] }, i % 2 ? 'r' : 'b']), [1.5, {}]);
geste('lachen', [0, {}], [.2, { brust: [-.16], kopf: [-.35], armL: [-.3, 0, .05], ellL: [-1.2, 0, -1] }], ...[.32, .44, .56, .68, .8, .92].map((t, i) => [t, { brust: [i % 2 ? -.18 : -.06], kopf: [i % 2 ? -.4 : -.22], y: i % 2 ? .015 : -.01, armL: [-.3, 0, .05], ellL: [-1.2, 0, -1] }]), [1.4, {}]);
geste('arme', [0, {}], [.45, { armL: [-.62, 0, .12], ellL: [-1.2, 0, -1.15], armR: [-.5, 0, -.12], ellR: [-1.1, 0, 1.15], '+brust': [-.03] }], [4.2, { armL: [-.62, 0, .12], ellL: [-1.2, 0, -1.15], armR: [-.5, 0, -.12], ellR: [-1.1, 0, 1.15], '+brust': [-.03], '+kopf': [0, .16], rz: .02 }], [4.8, {}]);
geste('huefte', [0, {}], [.45, { 'arm*': [.3, 0, .72], 'ell*': [-.35, 0, -1.7], '+brust': [-.04] }], [3.4, { 'arm*': [.3, 0, .72], 'ell*': [-.35, 0, -1.7], '+brust': [-.04, .06], '+kopf': [0, -.22], rz: -.02 }], [4, {}]);
geste('kratz', [0, {}], [.32, { armR: [-2.55, 0, -.3], ellR: [-1.75, 0, .75], '+kopf': [.08, 0, -.14] }], ...[.48, .62, .76, .9, 1.04].map((t, i) => [t, { armR: [-2.55, 0, -.3], ellR: [-1.75 + (i % 2 ? .16 : -.1), 0, .75], '+kopf': [.08, 0, -.14] }]), [1.5, {}]);
geste('umsehen', [0, {}], [.5, { '+kopf': [-.04, .62], '+brust': [0, .16] }], [1.4, { '+kopf': [.02, .55], '+brust': [0, .14] }], [2.1, { '+kopf': [-.04, -.6], '+brust': [0, -.16] }], [2.9, { '+kopf': [0, -.52], '+brust': [0, -.14] }], [3.5, {}]);
geste('recken', [0, {}], [.7, { 'arm*': [-2.95, 0, .18], 'ell*': [-.25], brust: [-.2], kopf: [-.3], y: .02 }], [1.5, { 'arm*': [-3, 0, .3], 'ell*': [-.1], brust: [-.24, 0, .08], kopf: [-.34], y: .03 }], [2.1, {}]);
geste('schulter', [0, {}], [.3, { '+brust': [0, .3], '+kopf': [.06, .85], armR: [.1, 0, -.12] }, 'r'], [1.1, { '+brust': [0, .3], '+kopf': [.02, .9] }], [1.5, {}]);
/* Tiere */
geste('strecken', [0, {}], [.5, { y: -.1, z: -.12, rx: .3, kopf: [-.6], 'beinV*': [-1.25, 0, .06], 'knieV*': [.1], 'fussV*': [-.3], schw1: [-.7], schw2: [-.4] }], [1.5, { y: -.12, z: -.16, rx: .34, kopf: [-.75], 'beinV*': [-1.35, 0, .08], 'knieV*': [.05], 'fussV*': [-.3], schw1: [-.8], schw2: [-.5] }], [2.1, {}]);
geste('schuetteln', [0, {}], ...Array.from({ length: 11 }, (_, i) => [.1 + i * .065, { rz: (i % 2 ? .13 : -.13) * (1 - i / 14), '+kopf': [.1, 0, (i % 2 ? -.4 : .4) * (1 - i / 16)], '+ohr*': [0, 0, i % 2 ? .4 : -.4], '+schw1': [0, i % 2 ? .4 : -.4] }]), [1, {}]);
geste('gaehnen', [0, {}], [.6, { kopf: [-.55, 0, .12], brust: [-.08], '+ohr*': [-.5], sq: .02 }], [1.3, { kopf: [-.6, 0, -.1], brust: [-.1], '+ohr*': [-.6], sq: .03 }], [1.6, { kopf: [.1] }], [2, {}]);
geste('schnuppern', [0, {}], [.4, { kopf: [.6, .15], y: -.03 }], ...[.55, .7, .85, 1, 1.15, 1.3].map((t, i) => [t, { kopf: [.6 + (i % 2 ? .08 : -.04), .15 - i * .08], y: -.03 }]), [1.8, {}]);
geste('scharren', [0, {}], ...[0, 1, 2].flatMap(i => [[.18 + i * .34, { y: -.05, rx: .05, kopf: [.3], beinVR: [-.75], knieVR: [.9] }, 'r'], [.34 + i * .34, { y: -.06, rx: .06, kopf: [.34], beinVR: [.4], knieVR: [.5] }, 'b']]), [1.4, {}]);
geste('horchen', [0, {}], [.14, { kopf: [-.25, .5, .16], '+ohr*': [.25] }, 'r'], [1, { kopf: [-.25, .5, .2], '+ohr*': [.25] }], [1.16, { kopf: [-.2, -.45, -.12], '+ohr*': [.25] }, 'r'], [1.9, { kopf: [-.2, -.45, -.16] }], [2.3, {}]);
geste('dehnen', [0, {}], [.3, { 'arm*': [-.4, 0, 1.2], 'ell*': [-1.6], brust: [-.14], kopf: [0, .4] }], [.7, { 'arm*': [-.4, 0, 1.2], 'ell*': [-1.6], brust: [-.14], kopf: [0, -.4] }], [1.2, {}]);
geste('kurbel', [0, {}], [.25, { y: .06, rz: .35 }], [.6, { y: .14, rz: -.35 }], [.95, {}]);
geste('hops', [0, {}], [.1, { sq: -.18 }], [.26, { sq: .12, y: .24, lu: 1 }, 'r'], [.42, { sq: -.16 }, 'b'], [.58, { sq: .08, y: .14, lu: 1 }, 'r'], [.72, { sq: -.1 }, 'b'], [.95, {}]);
const LAUNE = { leute: ['umsehen', 'huefte', 'arme', 'kratz', 'recken', 'kinn', 'schulter', 'seufz', 'umsehen'], vier: ['schuetteln', 'gaehnen', 'schnuppern', 'horchen', 'strecken'], hock: ['putzen', 'putzen', 'gaehnen', 'horchen'], zwei: ['umsehen', 'dehnen', 'hops'], schweb: ['kurbel'], huepf: ['hops', 'umsehen'] }, KAMPFLAUNE = { vier: ['scharren', 'schuetteln', 'horchen'], zwei: ['dehnen', 'hops'], schweb: ['kurbel'], huepf: ['hops'] };
GB.GESTEN = G_; GB.BOSSART = BOSSART; GB.HIEBE = HIEBE; GB.WAHL = WAHL; GB.LAUNE = LAUNE; GB.KAMPFLAUNE = KAMPFLAUNE; GB.ablauf = (f, stil) => ablauf(hieb(f, stil), .1); GB.FALL = FALL; GB.JUBEL = JUBEL;

/* ---------- Aufträge an eine Figur ---------- */
const F = PB.Figur.prototype, tq = new THREE.Quaternion(), tv = new THREE.Vector3(), tw = new THREE.Vector3();
/* Übergang: Beim Wechsel der Haltung wird aus der alten Lage weich übergeblendet */
F.schnapp = function (d = .13) { if (!this.lebte) return; const s = this.sn ||= { q: this.bones.map(() => new THREE.Quaternion()), p: new THREE.Vector3(), s: new THREE.Vector3(), t: 0, d }; this.bones.forEach((b, i) => s.q[i].copy(b.quaternion)); s.p.copy(this.bones[0].position); s.s.copy(this.bones[0].scale); s.t = 0; s.d = d; s.an = 1; };
/* stil: Name aus HIEBE oder BOSS · vor: Ausholzeit in Sekunden · seite: 1 oder −1 */
F.schlag = function (stil, { vor = .1, seite, d = 1 } = {}) { this.schnapp(.07); this.zust = 'angriff'; this.zt = 0; this.hb = { q: hieb(this, stil), L: null, s: seite || (R() < .5 ? 1 : -1) }; this.hb.L = ablauf(this.hb.q, Math.max(.05, vor), d); this.gst = null; };
F.wehtun = function (hart = 0) { this.hart = klemm(hart); this.seite = R() < .5 ? 1 : -1; this.setze('treffer'); };
F.geste = function (n) { if (n !== 'putzen' && !G_[n]) return; if (this.gst?.n === n) return; this.gst = { n, t: 0, L: G_[n], s: R() < .5 ? 1 : -1 }; };

/* ---------- Der Takt: liefert die Posen dieses Augenblicks ---------- */
const eins = [];
GB.takt = function (f, z, zt, t, dt, v) {
  eins.length = 0; const g = gangart(f), schwer = f.gross ? .5 : 1; f.hockZ = 0; if (z === 'ko' || z === 'schlaf') f.gst = null;
  if (z === 'angriff' || z === 'zauber') {
    let h = f.hb; if (!h || h.z && h.z !== z || !h.L) { const q = hieb(f, z === 'zauber' ? BOSSART[f.art]?.[1] || (g === 'zwei' && f.leute ? 'segen' : 'ruf') : BOSSART[f.art]?.[0] || { vier: knie(f) ? 'sprung' : 'kopf', zwei: 'hieb', schweb: 'stoss', huepf: 'ramm' }[g]); h = f.hb = { q, z, L: ablauf(q, .1), s: R() < .5 ? 1 : -1 }; }
    let p = spiele(h.L, zt); if (h.s < 0 && !BOSSART[f.art]) p = spiegel(p); eins.push(p); const e = h.L[h.L.length - 1][0];
    if (h.q.zerr && zt > h.L[2][0] && zt < e - .2) eins.push(bau({ '+kopf': [0, sin(zt * 52) * .3, sin(zt * 47) * .15], '+brust': [0, sin(zt * 52 - .6) * .08] }));
    if (h.q.beb && zt > h.L[2][0] && zt < e - .2) eins.push(bau({ '+kopf': [sin(zt * 34) * .09], y: sin(zt * 34) * .012, '+arm*': [sin(zt * 34) * .05] }));
    if (h.q.tent) { const k = sin(klemm(zt / e) * PI) * h.q.tent, B = {}; for (let i = 0; i < 8; i++) B['+ar' + i] = [-1.1 * k + .15 * sin(zt * 16 + i), 0, 0]; eins.push(bau(B)); }
    if (zt >= e) { f.hb = null; f.setze('ruhe'); }
  } else if (z === 'laden') { eins.push(misch(LEER, LADEN[g], KURVE.r(klemm(zt / .2)))); const k = klemm(zt / .7); eins.push(bau({ x: sin(t * 61) * .012 * k, sq: sin(t * 23) * .014 * k, rz: sin(t * 53) * .012 * k })); if (zt > 2.4) f.setze('ruhe'); }
  else if (z === 'treffer') { const h = f.hart || 0, [A, N] = TREFFER[g], s = (f.seite || 1) < 0 ? spiegel : p => p, k = (.75 + h * .7) * schwer, e = .4 + h * .24; eins.push(spiele([[0, LEER], [.06, mal(s(A), k), 'r'], [.12 + h * .08, mal(s(A), k), 'l'], [e * .62, mal(s(N), k), 'w'], [e, LEER, 'w']], zt)); if (h > .5) eins.push(bau({ rz: sin(zt * 46) * .05 * (1 - klemm(zt / e)) })); if (zt >= e) { f.hart = 0; f.setze('ruhe'); } }
  else if (z === 'ko') { f.seite ||= R() < .5 ? 1 : -1; const L = f.fall ||= FALL[g](f); let p = spiele(L, zt / (schwer < 1 ? 1.7 : 1)); if (f.seite < 0 && g !== 'zwei') p = spiegel(p); eins.push(p); }
  else if (z === 'sieg') { let p = bau((BOSSJUBEL[f.art] || JUBEL[g])(f, zt)); eins.push(misch(LEER, p, klemm(zt / .16))); }
  else if (f.kampf && (z === 'ruhe' || z === 'eis')) { f.mattK = lerp(f.mattK || 0, f.matt ? 1 : 0, Math.min(1, dt * 3)); f.deckK = lerp(f.deckK || 0, f.deckt ? 1 : 0, Math.min(1, dt * 7)); const ruhig = 1 - klemm(v / 1.2); eins.push(misch(LEER, bau((BOSSHALT[f.art] || stehtImKampf[g])(f, t, f.mattK)), ruhig * (1 - f.deckK))); if (f.deckK > .01) eins.push(misch(LEER, DECKUNG[g], f.deckK)); if (f.taumelt) eins.push(bau({ rz: sin(t * 2.3) * .1, rx: sin(t * 1.7) * .06, '+kopf': [.15, sin(t * 2.3) * .3, sin(t * 2.9) * .25] })); }
  if (z !== 'ko') f.fall = null; if (z !== 'angriff' && z !== 'zauber') f.hb = null;
  /* Launen: kleine Eigenheiten, wenn gerade nichts los ist */
  const still = v < .05 && dt > 0, sitzt = z === 'hock';
  if (still && !f.gst && (z === 'ruhe' || sitzt) && (f.kampf ? !f.matt && !f.deckt && !f.taumelt && !BOSSART[f.art] : PB.gang.steht(f))) { f.launeT = (f.launeT ?? 2 + R() * 7) - dt; if (f.launeT < 0) { f.launeT = (f.kampf ? 4 : 5) + R() * (f.kampf ? 6 : 9); const L = f.kampf ? KAMPFLAUNE[g] : f.leute ? LAUNE.leute : sitzt ? LAUNE.hock : LAUNE[g]; let n = aus(L); if (n === 'putzen' && !knie(f)) n = 'gaehnen'; f.geste(n); } }
  const q = f.gst; if (q) {
    q.t += dt; const weg = v > .3 && !f.redet || z !== 'ruhe' && z !== 'hock' && z !== 'sitz' && z !== 'halt'; if (weg) q.aus = (q.aus || 0) + dt * 6; const m = 1 - klemm(q.aus || 0);
    if (q.n === 'putzen') { if (sitzt || m < 1) eins.push(misch(LEER, bau(putzen(q.t)), klemm(q.t / .4) * klemm((3.6 - q.t) / .4) * m)); if (q.t > 3.6 || m <= 0 || !sitzt) f.gst = null; }
    else { let p = spiele(q.L, q.t); if (q.s < 0) p = spiegel(p); eins.push(m < 1 ? misch(LEER, p, m) : p); if (q.t >= q.L[q.L.length - 1][0] || m <= 0) f.gst = null; }
  }
  return eins.length ? eins : null;
};
/* Knochen setzen: bein = nur die Beine, sonst alles andere */
GB.lege = (f, L, bein) => { for (const p of L) { for (const n in p.B) { if (/^(bein|knie|fuss)/.test(n) !== bein) continue; const i = f.map[n]; if (i === undefined) continue; const r = f.bones[i].rotation, q = p.B[n], w = q[3] ?? 1; r.set(lerp(r.x, q[0], w), lerp(r.y, q[1], w), lerp(r.z, q[2], w)); f.rein = 1; } for (const n in p.P) { if (/^(bein|knie|fuss)/.test(n) !== bein) continue; const i = f.map[n]; if (i === undefined) continue; const r = f.bones[i].rotation, q = p.P[n]; r.set(r.x + q[0], r.y + q[1], r.z + q[2]); f.rein = 1; } } };
/* Wer sich duckt, sinkt höchstens so weit, wie die Beine nachgeben. Wer sich aufbäumt oder verneigt, dreht sich um die Füße und nicht um die Körpermitte */
const stand = f => f.stand_ ||= (() => { const B = f.R.gelenke?.bein || [], m = mass(f), Z = B.map(b => b.h[1]), l = B.length ? Math.min(...B.map(b => b.L)) : 0; return { tief: B.length ? Math.max(.03, l * (knie(f) ? .42 : .07)) : m.U * .3, h: f.R.gang === 'vier' && Z.length ? Math.max(0, -Math.min(...Z)) : 0, v: f.R.gang === 'vier' && Z.length ? Math.max(0, ...Z) : 0 }; })();
GB.koerper = (f, L, o) => { const U = mass(f).U, st = stand(f), y0 = o.y, r0 = o.rx; let fest = 0; o.lu = o.x = 0; for (const p of L) { const K = p.K; if (K.still) { fest = Math.max(fest, K.still); const s = 1 - K.still; o.y *= s; o.rx *= s; o.ry *= s; o.rz *= s; o.pz *= s; } if (K.y) o.y += K.y < 0 && !K.still ? Math.max(K.y * U, K.y * st.tief * 4) : K.y * U; if (K.z) o.pz += K.z * U; if (K.x) o.x += K.x * U; if (K.rx) o.rx += K.rx; if (K.ry) o.ry += K.ry; if (K.rz) o.rz += K.rz; if (K.sq) o.sq += K.sq; if (K.lu) o.lu = Math.max(o.lu, K.lu); } if (!fest) { if (o.y < y0 - st.tief) { /* ohne Knie staucht sich der Körper, statt in den Boden zu sinken */ if (!knie(f)) o.sq += Math.min(.2, (y0 - st.tief - o.y) / U * .7); o.y = y0 - st.tief; } const r = o.rx - r0; o.y += Math.sin(Math.min(1.2, abs(r))) * (r < 0 ? st.h : st.v) * .86; } return o; };
/* Auflage: misst an Stichproben der verformten Haut, wie tief der Körper wirklich reicht (Körperraum, 5-%-Punkt) */
const probe = f => f.probe_ ||= (() => { const m = f.innen.children[1], P = m.geometry.attributes.position, n = Math.max(1, Math.floor(P.count / 220)), I = [], Y = []; for (let i = 0; i < P.count; i += n) { I.push(i); Y.push(P.getY(i)); } Y.sort((a, b) => a - b); return { m, P, I, Y: new Float32Array(I.length), r: Math.min(0, Y[Y.length * .05 | 0]) }; })();
const auflage = f => { const q = probe(f), W = f.bones[0], s = f.innen.scale.y * f.g.scale.y || 1; f.g.updateMatrixWorld(true); f.g.getWorldPosition(tw); q.I.forEach((i, k) => { tv.fromBufferAttribute(q.P, i); q.m.applyBoneTransform(i, tv); q.Y[k] = tv.applyMatrix4(q.m.matrixWorld).y; }); q.Y.sort(); return (q.Y[q.Y.length * .05 | 0] - tw.y) / s; };
/* Nichts taucht in den Boden: Steife Beine heben den ganzen Körper an, Gefallene kommen genau auf ihrer Seite zu liegen */
GB.heb = (f, L, dt) => {
  const W = f.bones[0], ko = f.zust === 'ko', Q = f.R.gelenke?.bein || [];
  if (ko || f.zust === 'angriff' && !Q.some(b => b.kn)) {
    W.position.y += f.hebK || 0; const q = auflage(f), ziel = ko ? -.012 : probe(f).r - .03, d = ziel - q;
    if (d > 0) { f.hebK = (f.hebK || 0) + d; W.position.y += d; } else if (ko && f.zt > 1.05 / (f.gross ? .59 : 1)) f.hebK = (f.hebK || 0) + d * Math.min(1, dt * 9); else if (!ko) f.hebK = Math.max(0, (f.hebK || 0) + d); return;
  }
  f.hebK = 0; if (!Q.length || f.R.gelenke.krabbe || L.some(p => p.K.still)) return; let tief = 0;
  for (const b of Q) { if (b.kn) continue; const k = f.bones[f.map[b.n]]; if (k.parent !== W) continue; for (const z of b.sohle) { tv.set(0, b.boden - b.h[0], z * .8).applyQuaternion(k.quaternion).add(k.position).multiply(W.scale).applyQuaternion(W.quaternion); tief = Math.min(tief, tv.y + W.position.y - Math.min(0, b.boden)); } }
  if (tief < -.004) W.position.y -= tief;
};
GB.weich = (f, dt) => { const s = f.sn; f.lebte = 1; if (!s?.an) return; s.t += dt; const k = klemm(s.t / s.d), e = k * k * (3 - 2 * k); if (k >= 1) { s.an = 0; return; } f.bones.forEach((b, i) => { tq.copy(b.quaternion); b.quaternion.slerpQuaternions(s.q[i], tq, e); }); const W = f.bones[0]; tv.copy(W.position); W.position.lerpVectors(s.p, tv, e); tv.copy(W.scale); W.scale.lerpVectors(s.s, tv, e); f.rein = 1; };

/* ---------- Gespräche ---------- */
/* Welche Geste passt zu diesem Satz? */
const EIGENE = { 'Balduin Applaus': ['klatsch', 'verbeug', 'offen', 'klatsch'] };
GB.zuSatz = (name, s, i) => { const E = EIGENE[name]; if (E && R() < .75) return E[i % E.length]; const a = s.trim(); if (/^(Nein|Nie|Niemals|Kein|Falsch)\b/i.test(a)) return 'nein'; if (/^(Ja|Gut|Genau|Danke|Einverstanden|Prost)\b/i.test(a)) return 'nicken'; if (/^(Hallo|Hi|Ahoi|Willkommen|Moin|Tschüss|Bis bald)/i.test(a)) return 'gruss'; if (/(ha ?ha|hihi|gelacht|Witz)/i.test(a)) return 'lachen'; if (/\?\s*[“"]?$/.test(a)) return aus(['achsel', 'kinn', 'offen']); if (/!\s*[“"]?$/.test(a)) return aus(['faust', 'zeigen', 'offen']); if (/…/.test(a)) return aus(['seufz', 'kinn', 'nein']); if (/(tot|gestorben|begraben|Grab|leider|vermiss|allein)/i.test(a)) return aus(['seufz', 'stirn', 'wort']); return aus(['wort', 'offen', 'wort', 'nicken', 'achsel']); };
/* Kamera im Gespräch: Halbtotale über die Schulter, Gesicht oberhalb des Textfelds */
const GS = PB.gespraech = { f: null, k: 0, p: new THREE.Vector3(), b: new THREE.Vector3() };
GS.an = (name) => { const S = PB.spiel; if (!S || S.modus !== 'welt' || !S.held) return; const l = S.leute.find(q => q.name === name && q.f?.g.visible), h = S.held.g.position; if (!l || l.f.g.position.distanceTo(h) > 6.5) return; GS.f = l.f; GS.s = 0; l.f.redet = 1; };
GS.satz = (name, s, i) => { const f = GS.f; if (!f) return; const gn = GB.zuSatz(name, s, i); PB.miene?.sprich(f, s, PB.miene.zuGeste(gn)); if (f.zust === 'ruhe' || f.zust === 'halt') { f.gst = null; f.geste(gn); if (f.gst) f.gst.s = 1; } if (i && R() < .4) { const h = PB.spiel.held; if (h.zust === 'ruhe') h.geste(/\?/.test(s) ? 'achsel' : 'nicken'); } };
GS.aus = () => { if (GS.f) { GS.f.redet = 0; PB.miene?.still(GS.f); } GS.f = null; };
/* p Ort der Spielfigur, z übliche Kameralage, blick übliches Ziel: beide werden verschoben */
GS.sicht = (W, h, cam, z, blick, dt) => {
  GS.k += ((GS.f ? 1 : 0) - GS.k) * Math.min(1, dt * (GS.f ? 3.4 : 5)); if (GS.f && !GS.f.g.parent) GS.aus(); if (GS.k < .004) { GS.k = 0; return; }
  if (GS.f) {
    const a = GS.f.g.position, p = h.g.position, dx = p.x - a.x, dz = p.z - a.z, d = Math.max(.6, Math.hypot(dx, dz)), ux = dx / d, uz = dz / d, H = mass(GS.f).h * GS.f.innen.scale.y * GS.f.g.scale.y, eng = cam.aspect < .8;
    if (!GS.s) { const q = s => { const x = a.x + ux * 2.6 - uz * s * 2, y = a.z + uz * 2.6 + ux * s * 2; return Math.hypot(x - cam.position.x, y - cam.position.z) + Math.max(0, W.hoehe(x, y) - a.y) * 4; }; GS.s = q(1) < q(-1) ? 1 : -1; }
    const s = GS.s, w = eng ? 2.75 : 2.3, q = eng ? 1.05 : 1.45; GS.p.set(a.x + ux * w - uz * s * q, a.y + H * .92, a.z + uz * w + ux * s * q); GS.p.y = Math.max(GS.p.y, W.hoehe(GS.p.x, GS.p.z) + .7); if (W.innen) { GS.p.x = lerp(a.x, GS.p.x, .92); GS.p.z = lerp(a.z, GS.p.z, .92); } GS.b.set(a.x + ux * .3, a.y + H * (eng ? .58 : .7), a.z + uz * .3);
  }
  const e = GS.k * GS.k * (3 - 2 * GS.k); z.lerp(GS.p, e); blick.lerp(GS.b, e); return e;
};
})();
