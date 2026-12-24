/* Pfotenbund – Menschen: erwachsene Körper, männlich oder weiblich, Kopfbedeckungen, Male. Dazu der düstere Blick aller wilden Monster */
(() => {
'use strict';
const PB = window.PB, { F, sstep, lerp } = PB, mix = (f, c, w) => { f[0] = lerp(f[0], c.r, w); f[1] = lerp(f[1], c.g, w); f[2] = lerp(f[2], c.b, w); }, mische_ = (a, b, k) => PB.mische(a, b, k), dkl = (f, k = .5) => PB.mische(f, '#120d12', k);
PB.KOERPER = { w: 'Weiblich', m: 'Männlich' };
PB.KOPFTRACHT = { ohne: 'Nichts', kapuze: 'Kapuze', brille: 'Schweißerbrille', gasmaske: 'Gasmaske', zylinder: 'Zylinder', helm: 'Stahlhelm', pelz: 'Pelzmütze' };
PB.BLICKE = { klar: 'Klar', sanft: 'Sanft', scharf: 'Scharf', muede: 'Müde', gross: 'Groß', schmal: 'Schmal' };
PB.MUENDER = { ruhig: 'Ruhig', laecheln: 'Lächeln', schief: 'Schief', streng: 'Streng', zahn: 'Zahnlücke' };
PB.ZUEGE = { ohne: 'Keine', sommer: 'Sommersprossen', stoppel: 'Bartstoppeln', falten: 'Falten', rouge: 'Rote Wangen' };
PB.MALE = { ohne: 'Keines', narbe: 'Narbe', russ: 'Ruß', blut: 'Blutspur', klappe: 'Augenklappe' };
const TRACHT = {
  kapuze(R, a) { const f = a.kopff || dkl(a.jacke, .35), g = dkl(f, .35); R.E('kopf', f, 0, 1.13, -.1, .3, .3, .25, .02).C('kopf', f, 0, 1.36, -.12, .12, .02, 1.42, -.3, .04, .05); for (let i = 0; i < 9; i++) { const p = -2.1 + i * .525, q = p + .525; R.C('kopf', g, Math.sin(p) * .285, 1.07 + Math.cos(p) * .29, .1, .05, Math.sin(q) * .285, 1.07 + Math.cos(q) * .29, .1, .05, .03); } R.C2('brust', f, .06, .8, -.02, .13, .2, .68, -.04, .09, .05); },
  brille(R) { R.C('kopf', '#2a2224', -.24, 1.2, .1, .035, .24, 1.2, .1, .035, .02).C2('kopf', '#8a6a3a', .095, 1.215, .2, .075, .1, 1.225, .25, .07, .01).E2('kopf', '#5ac8b8', .1, 1.225, .3, .05, .05, .02, .005); },
  gasmaske(R) { const g = '#3c3c34', d = '#23231f'; R.E('kopf', g, 0, 1.0, .1, .2, .19, .15, .03).C('kopf', d, 0, .93, .22, .07, 0, .9, .3, .065, .02).C('kopf', '#6a6658', 0, .895, .3, .085, 0, .87, .37, .085, .008).E2('kopf', '#8a7a52', .092, 1.06, .2, .078, .078, .05, .008).E2('kopf', '#ffb84a', .094, 1.063, .235, .056, .056, .03, .004).C2('kopf', d, .17, 1.05, .1, .022, .24, 1.09, -.1, .022, .01).C('kopf', d, 0, 1.17, .16, .022, 0, 1.36, .02, .022, .01); R.bilder = []; },
  zylinder(R, a) { const s = a.kopff || '#1c181e'; R.E('kopf', s, 0, 1.3, -.02, .37, .028, .35, .008).C('kopf', s, 0, 1.33, -.02, .215, 0, 1.62, -.03, .235, .01).E('kopf', s, 0, 1.76, -.03, .25, .09, .25, .02).C('kopf', '#7a1420', 0, 1.355, -.02, .228, 0, 1.4, -.02, .228, .006); },
  helm(R, a) { const s = a.kopff || '#4c5048'; R.E('kopf', s, 0, 1.2, -.02, .315, .24, .3, .01).E('kopf', dkl(s, .3), 0, 1.13, 0, .36, .045, .355, .01).C2('kopf', '#2a2422', .23, 1.1, .04, .02, .13, .87, .1, .018, .01); },
  pelz(R, a) { const p = a.kopff || '#5a4636', q = PB.mische(p, '#e8d8b8', .18); R.E('kopf', p, 0, 1.25, -.03, .32, .17, .3, .04).E('kopf', q, 0, 1.17, .12, .28, .08, .16, .03).C2('kopf', p, .27, 1.12, .0, .09, .25, .86, .04, .075, .04); }
};
PB.TRACHT = TRACHT; /* weitere Kopfbedeckungen in kleidung.js */
/* ---------- Körper: gut sechs Köpfe hoch, Mantel, Stiefel, Hände, Gesicht mit Nase und Kiefer ---------- */
const KS = 1.3, HY = 1.3, ky = y => HY + (y - HY) * KS;
/* Wer kein Gesicht mitbringt, bekommt eins aus seinen übrigen Merkmalen: immer dasselbe, auf jedem Gerät */
const gesichtVon = a => { let h = 11; for (const c of `${a.haut}${a.haar}${a.auge}${a.jacke}${a.hose}${a.frisur}${a.koerper}`) h = (h * 33 + c.charCodeAt(0)) >>> 0; const z = n => (h >>> n * 4 & 255) / 256, c = F(a.haar), grau = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) < .1 && c.r > .22, w = z(0), v = z(1), u = z(2);
  return { blick: grau ? ['muede', 'schmal', 'sanft'][w * 3 | 0] : w < .3 ? 'klar' : w < .46 ? 'sanft' : w < .62 ? 'scharf' : w < .78 ? 'muede' : w < .9 ? 'schmal' : 'gross', mund: v < .36 ? 'ruhig' : v < .58 ? 'streng' : v < .76 ? 'schief' : v < .93 ? 'laecheln' : 'zahn', zug: grau ? 'falten' : a.koerper === 'm' && u < .42 ? 'stoppel' : u > .8 ? 'sommer' : u > .7 ? 'rouge' : 'ohne' }; };
PB.gesichtVon = gesichtVon;
for (const [n, d] of Object.entries({ 'Nana Wolke': { blick: 'sanft', mund: 'laecheln' }, 'Zündlerin Funke': { koerper: 'w', mund: 'schief' }, 'Kohlendiebin Frostzeh': { koerper: 'w', zug: 'sommer' } })) if (PB.LEUTE[n]) Object.assign(PB.LEUTE[n], d);
PB.menschRezept = (av = {}) => {
  const a = { ...PB.AVATAR, ...av }, fr = a.frisur, k = a.koerper || (['lang', 'zopf', 'dutt', 'bob'].includes(fr) ? 'w' : 'm'), m = k === 'm', { haut, haar, jacke: ja, akzent: ak, hose: ho } = a, leder = a.anzug ? '#15131a' : dkl(mische_('#5a3e2c', ja, .25), .15), jd = dkl(ja, .42), jh = PB.mische(ja, '#ffffff', .07);
  const R = new PB.Rezept({ gang: 'zwei', h: .0185, tau: .0016, fein: 1, dicke: .0055, linie: '#140e10', schritt: 7.4, gr: m ? 1 : .955 }), b = m ? 1 : .88;
  R.spreiz = .4; /* Arme beim Formen abgespreizt, siehe form.js */
  R.K('brust', 'wurzel', 0, .84, 0).K('kopf', 'brust', 0, HY, 0).K('armL', 'brust', .165 * b, 1.2, 0).K('beinL', 'wurzel', .08, .8, 0).K('schw1', 'brust', .05, 1.24, -.09).K('schw2', 'schw1', .07, 1.04, -.17);
  /* Kleidungsstücke aus kleidung.js ersetzen einzelne Teile; ohne Angabe gilt die Grundkleidung */
  const Q = { R, a, m, b, k: KS, ja, ak, ho, haut, haar, leder, jd, jh, dkl, mix, misch: PB.mische, KS, ky }, teil = (platz, sonst) => { const t = a.anzug && ['oben', 'unten', 'schuh', 'hals'].includes(platz) ? null : PB.KLEIDUNG?.[platz]?.[a[platz]]; if (t?.bau) t.bau(Q); else sonst?.(); };
  /* Beine und Stiefel */
  teil('unten', () => { R.C2('beinL', ho, .082, .78, 0, .078, .09, .44, .004, .058, .03).C2('beinL', ho, .09, .44, .004, .058, .094, .2, -.008, .046, .02); });
  teil('schuh', () => { R.C2('beinL', a.anzug ? ho : leder, .093, .37, -.006, a.anzug ? .056 : .062, .095, .11, -.012, .05, .015).C2('beinL', leder, .095, .055, -.022, .05, .102, .043, .1, .041, .02).E2('beinL', '#14100f', .1, .013, .038, .052, .02, .112, .004).E2('beinL', a.anzug ? ho : dkl(leder, .3), .093, a.anzug ? .115 : .375, -.004, a.anzug ? .056 : .071, .02, a.anzug ? .062 : .07, .005); });
  R.E('brust', ho, 0, .82, 0, .125, .085, .095, .04);
  /* Rumpf und Mantel: vorn offen, die Schöße gehen mit den Beinen mit */
  const A = (x, y) => (x + (m ? 0 : -.022)); Q.A = A; teil('oben', () => {
  if (m) R.C('brust', ja, 0, .9, 0, .11, 0, 1.08, 0, .13, .05).E('brust', ja, 0, 1.12, .012, .152, .12, .105, .05).C('brust', ja, -.132, 1.205, -.008, .058, .132, 1.205, -.008, .058, .05);
  else R.C('brust', ja, 0, .92, 0, .083, 0, 1.08, 0, .108, .05).E('brust', ja, 0, 1.11, .016, .122, .1, .098, .05).C('brust', ja, -.105, 1.195, -.008, .05, .105, 1.195, -.008, .05, .05).E('brust', ja, 0, .84, 0, .132, .08, .105, .05);
  R.C2('beinL', ja, .078, .86, -.012, m ? .088 : .09, m ? .116 : .128, a.anzug ? .7 : .53, -.03, a.anzug ? .088 : .082, .035).C('brust', ja, 0, .88, -.045, .085, 0, a.anzug ? .69 : .52, a.anzug ? -.07 : -.1, .082, .045);
  if (a.anzug) R.M((f, x, y, z, kn, ny) => { if (f[0] + f[1] + f[2] > 0 && (kn === 'brust' || kn.startsWith('bein')) && y > .46 && y < .5 && Math.abs(f[0] - F(ja).r) < .02) mix(f, F(jd), .8); });
  /* Der Mantel steht unten offen: klare Kante mit dunklem Saum, dazwischen die Hose */
  if (!a.anzug) {
    const hf = F(ho), jf = F(ja), sf = F(jd), U = .478, BR = .0105, setz = (f, c) => { f[0] = c.r; f[1] = c.g; f[2] = c.b; }, q = (x, y, z) => z < .012 || y > .9 || y < .44 ? NaN : Math.abs(x) - (.012 + Math.max(0, .88 - y) * .27), u = y => y > .56 || y < .4 ? NaN : y - U;
    R.kanten = [q, (x, y, z) => q(x, y, z) - BR, (x, y) => u(y), (x, y) => u(y) - BR];
    R.M((f, x, y, z, kn) => { if (y > .9 || y < .4 || kn !== 'brust' && !kn.startsWith('bein')) return; const jacke = Math.abs(f[0] - jf.r) + Math.abs(f[1] - jf.g) + Math.abs(f[2] - jf.b) < .05 || Math.abs(f[0] - sf.r) + Math.abs(f[1] - sf.g) + Math.abs(f[2] - sf.b) < .03, w = q(x, y, z); if (y < U) { if (jacke) setz(f, z < -.07 ? sf : hf); } else if (w < 0) setz(f, hf); else if (w < BR || y < U + BR) setz(f, sf); else if (w >= BR) setz(f, jf); });
  }
  if (!a.anzug) R.E('brust', '#241a16', 0, .93, 0, m ? .128 : .1, .021, m ? .118 : .1, .004).T('brust', (b, o) => { const y = .868; for (const e of [-1, 1]) { const w = e * .95, r = o.r(w, y) + .012, x = Math.sin(w) * r, z = Math.cos(w) * r; b.box(leder, .062, .064, .036, x, y, z, 0, w).box(dkl(leder, .25), .067, .03, .041, x, y + .02, z, 0, w).kug('#c8a050', .0075, x + Math.sin(w) * .021, y + .01, z + Math.cos(w) * .021, { n: 7, m: 5 }); } }, ['brust', 'beinL', 'beinR']);
  R.B('brust', 'mantel', 0, 1.067, m ? .235 : .205, .34, { f: ja, hemd: dkl(PB.mische(ak, '#b8a890', .55), .35), metall: '#b8975a', off: .005, n: 16, ...(a.anzug ? { schlips: ak, nadel: PB.mische(ak, '#ffe9a0', .5), orden: a.orden } : {}) });
  /* Arme */
  R.C2('armL', ja, A(.172), 1.195, -.008, m ? .057 : .047, A(.212), 1.0, -.014, m ? .047 : .038, .03).C2('armL', ja, A(.212), 1.0, -.014, m ? .047 : .038, A(.232), .835, .022, m ? .042 : .036, .02).E2('armL', jd, A(.233), .828, .024, m ? .05 : .043, .026, m ? .05 : .043, .005);
  /* Kragen, beim Anzug ein weißer Hemdkragen */
  if (a.anzug) R.C2('brust', jd, .04, 1.25, .078, .022, .1, 1.255, -.005, .028, .012).C('brust', jd, -.085, 1.262, -.045, .03, .085, 1.262, -.045, .03, .02).E('brust', '#ece9e4', 0, 1.276, .008, .068, .026, .066, .006);
  else R.C2('brust', jd, .035, 1.262, .082, .024, .1, 1.262, -.005, .03, .012).C('brust', jd, -.09, 1.275, -.045, .032, .09, 1.275, -.045, .032, .02);
  });
  /* Hände */
  const hand = a.kopf === 'gasmaske' || a.kopf === 'pelz' ? leder : haut; Q.hand = f => R.E2('armL', f, A(.236), .77, .036, .026, .042, .035, .012).C2('armL', f, A(.238), .755, .052, .017, A(.234), .7, .062, .013, .012).C2('armL', f, A(.24), .755, .03, .017, A(.236), .695, .038, .013, .012).C2('armL', f, A(.222), .782, .062, .014, A(.206), .742, .08, .012, .01); teil('hand', () => Q.hand(hand));
  /* Schal */
  if (!a.anzug) teil('hals', () => R.E('brust', ak, 0, 1.268, .012, .083, .03, .08, .008).C('schw1', ak, .045, 1.25, -.085, .026, .07, 1.05, -.17, .032, .015, .5).C('schw2', ak, .07, 1.05, -.17, .032, .095, .84, -.2, .018, .015, .5));
  /* Kopf */
  const GV = gesichtVon({ ...a, koerper: k }), zug = a.zug || (a.bart && GV.zug === 'stoppel' ? 'ohne' : GV.zug);
  const E = (f, x, y, z, u, v, w, q = .02) => R.E('kopf', f, x * KS, ky(y), z * KS, u * KS, v * KS, w * KS, q), E2 = (f, x, y, z, u, v, w, q = .02) => E(f, x, y, z, u, v, w, q) && E(f, -x, y, z, u, v, w, q), C = (f, x, y, z, r, x2, y2, z2, r2, q = .015, fl = 1) => R.C('kopf', f, x * KS, ky(y), z * KS, r * KS, x2 * KS, ky(y2), z2 * KS, r2 * KS, q, fl), C2 = (f, x, y, z, r, x2, ...q) => C(f, x, y, z, r, x2, ...q) && C(f, -x, y, z, r, -x2, ...q);
  R.C('kopf', haut, 0, 1.268, -.008, m ? .052 : .042, 0, 1.35, -.006, m ? .05 : .04, .03);
  E(haut, 0, 1.465, -.004, .105, .12, .116, .03); E(haut, 0, 1.392, .026, m ? .083 : .073, .068, .079, .04); E(haut, 0, 1.35, .062, m ? .038 : .026, .022, .028, .03); E2(haut, .062, 1.42, .062, .028, .024, .03, .03);
  C(haut, 0, 1.462, .106, .012, 0, 1.422, .128, m ? .0165 : .014, .016); E2(haut, .0125, 1.417, .117, .0125, .01, .013, .01); if (m) C2(haut, .015, 1.487, .1, .014, .062, 1.488, .082, .013, .02); E2(haut, .106, 1.44, -.012, .013, .031, .02, .01);
  E(haut, 0, 1.377, .094, .021, .013, .013, .01);
  const hf = F(haut); R.nor = (x, y, z, kn, r, g, b) => { if (kn !== 'kopf' || Math.abs(r - hf.r) + Math.abs(g - hf.g) + Math.abs(b - hf.b) > .3) return null; const Y = HY + (y - HY) / KS, w = z / KS; return w > .015 && Y > 1.335 && Y < 1.56 ? [x / KS, (Y - 1.44) * .55, w + .05, .88] : null; };
  if (a.kopf !== 'gasmaske') R.B('kopf', 'schnauze', 0, ky(1.4), .1 * KS, .085 * KS, { f: PB.mische(haut, '#8a2a34', m ? .5 : .75), strich: PB.mische(haut, '#6a2f2c', .5), form: a.grins ? 'grins' : (m ? 'mensch:' : 'frau:') + (a.mund || GV.mund), off: .0075, n: 14 });
  if (zug !== 'ohne' && a.kopf !== 'gasmaske') R.B('kopf', 'schnauze', 0, ky(1.432), .2 * KS, .156 * KS, { strich: zug === 'rouge' ? '#c8424a' : zug === 'stoppel' ? PB.mische(haar, '#2a2026', .5) : PB.mische(haut, '#5a2a1c', zug === 'sommer' ? .62 : .7), form: 'zug:' + zug, off: .005, n: 16 });
  if (a.bart) { E2(haar, .088, 1.42, .036, .022, .05, .035, .02); E(haar, 0, 1.352, .058, .062, .034, .05, .02); C(haar, 0, 1.345, .078, .046, 0, 1.225, .098, .014, .02); C2(PB.mische(haar, '#ffffff', .08), .028, 1.35, .074, .03, .03, 1.25, .09, .01, .01); }
  const X = KS, by = ky(1.45); R.B2('kopf', 'auge', .046 * X, by, .076 * X, .076 * X, { yaw: .2, f: a.auge, stil: `ernst:${a.blick || GV.blick}:${PB.mische(haar, '#1a1012', .5)}:${m ? 'm' : ''}`, off: .003 });
  /* Haar: Grundform und lange Strähnen in Wuchsrichtung */
  const hh = PB.mische(haar, '#ffffff', .018), hd = dkl(haar, .25), hut = a.kopf && a.kopf !== 'ohne' && a.kopf !== 'gasmaske' && a.kopf !== 'brille' && !PB.KLEIDUNG?.kopf?.[a.kopf]?.frei_; E(haar, 0, 1.505, -.026, .119, .108, .119, .012); E(haar, 0, 1.45, -.055, .112, .085, .085, .02); C2(haar, .088, 1.52, .06, .036, .108, 1.42, .022, .013, .015, .6);
  const st = (x, y, z, r, u, v, w, f = haar) => C(f, x, y, z, r, u, v, w, .008, .012);
  /* Bob: kinnlang, nach innen gerundet, gerader Pony */
  if (fr === 'bob') {
    E(haar, 0, 1.445, -.034, .126, .098, .112, .03); E(haar, 0, 1.51, -.02, .124, .122, .124, .02);
    for (let i = 0; i < 13; i++) { const w = .86 + i / 12 * (6.283 - 1.72), s = Math.sin(w), c = Math.cos(w), l = 1.345 + Math.max(0, c) * -.012 + Math.max(0, -c) * .012, f = i % 2 ? hh : haar; C(f, s * .064, 1.53, c * .06 - .025, .056, s * .1, 1.44, c * .1 - .022, .042, .014); C(f, s * .1, 1.44, c * .1 - .022, .042, s * .086, l, c * .086 - .014, .024, .012); }
    if (!hut) for (let i = 0; i < 7; i++) { const x = (i - 3) * .028; C(i % 2 ? hh : haar, x * .7, 1.6, .035, .034, x * 1.12, 1.492 - Math.abs(i - 3) * .004, .13 - x * x * 5.2, .0165, .01); }
  } else if (!hut) { st(.045, 1.6, .045, .04, .062, 1.475, .124, hh); st(0, 1.605, .05, .04, -.008, 1.488, .134); st(-.045, 1.6, .045, .04, -.068, 1.468, .12, hh); st(-.082, 1.58, .02, .038, -.112, 1.44, .08); st(.082, 1.58, .02, .038, .114, 1.44, .076); st(.02, 1.61, .0, .042, .03, 1.5, .13); }
  if (fr === 'wild' && !hut) { for (const [x, y, z, u, v, w, i] of [[.01, 1.6, -.02, .045, 1.69, -.045, 1], [-.05, 1.6, -.03, -.095, 1.675, -.06, 0], [.065, 1.585, -.04, .125, 1.65, -.075, 0], [-.085, 1.555, -.05, -.16, 1.59, -.1, 1], [.095, 1.54, -.06, .165, 1.56, -.12, 1], [-.085, 1.5, -.07, -.155, 1.49, -.13, 0], [.085, 1.48, -.08, .145, 1.45, -.145, 0], [0, 1.53, -.1, .02, 1.53, -.2, 1], [-.045, 1.47, -.1, -.085, 1.415, -.175, 1], [.04, 1.46, -.1, .06, 1.395, -.175, 0]]) st(x, y, z, .047, u, v, w, i ? hh : haar); }
  if (fr === 'wild' || fr === 'kurz') { for (const [x, i] of [[-.075, 0], [-.035, 1], [.005, 0], [.045, 1], [.08, 0]]) st(x, 1.45, -.09, .042, x * 1.12, 1.35 + Math.abs(x) * .3, -.112, i ? hd : haar); }
  if (fr === 'lang') { for (const [x, z, i, l] of [[0, -.1, 0, 1.06], [-.05, -.095, 1, 1.09], [.05, -.095, 1, 1.09], [-.09, -.06, 0, 1.1], [.09, -.06, 0, 1.1]]) C(i ? hh : haar, x, 1.5, z, .056, x * 1.2, l, z - .02, .014, .012); C2(haar, .1, 1.5, .0, .034, .104, 1.13, .03, .01, .012); C2(hh, .096, 1.53, .045, .024, .094, 1.25, .088, .01, .01); }
  if (fr === 'zopf') { C(haar, 0, 1.45, -.08, .07, 0, 1.38, -.09, .05, .02); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) C(i % 2 ? hh : haar, e * (.108 - i * .006), 1.41 - i * .042, -.005 + i * .021, .027 - i * .0016, e * (.105 - i * .006), 1.382 - i * .042, .008 + i * .021, .022 - i * .0016, .008); E2(ak, .074, 1.158, .118, .019, .012, .019, .004); }
  if (fr === 'dutt') { E(haar, 0, 1.6, -.085, .056, .052, .056, .01); E(ak, 0, 1.565, -.07, .042, .013, .042, .004); }
  /* Haar: Glanzstreifen oben, dunkle Spitzen */
  const hr = F(haar), glanz = PB.mische(haar, '#fff2e0', .34), tief = dkl(haar, .5); R.M((f, x, y, z, kn) => { if (kn !== 'kopf' || Math.abs(f[0] - hr.r) + Math.abs(f[1] - hr.g) + Math.abs(f[2] - hr.b) > .14) return; const Y = HY + (y - HY) / KS, w = Math.atan2(x, z + .03); mix(f, F(tief), .6 * (1 - sstep(1.3, 1.46, Y))); mix(f, F(glanz), .75 * (1 - sstep(.004, .017, Math.abs(Y - 1.553 - .008 * Math.sin(w * 11))))); });
  /* Male */
  const mal = a.mal, H = fn => R.M((f, x, y, z, kn) => { if (kn === 'kopf') fn(f, x / KS, HY + (y - HY) / KS, z / KS); });
  if (mal === 'narbe') H((f, x, y, z) => { if (z > .04 && Math.abs(x - .05 - (y - 1.44) * .35) < .0085 && y > 1.37 && y < 1.52) mix(f, F('#8a2a2a'), .8); }); if (mal === 'russ') H((f, x, y, z) => { if (z > .01 && y < 1.53) mix(f, F('#1c1618'), .72 * sstep(.25, .7, Math.sin(x * 38 + 2) * Math.sin(y * 46 + x * 18))); });
  if (mal === 'blut') H((f, x, y, z) => { if (z > .03 && (Math.abs(x + .056) < .012 + .006 * Math.sin(y * 80) && y > 1.38 && y < 1.54 || Math.abs(x + .03) < .008 && y > 1.43 && y < 1.54)) mix(f, F('#7a0c16'), .92); });
  if (mal === 'klappe') { R.bilder = R.bilder.filter(d => !(d.art === 'auge' && d.x > 0)); E('#17110f', .044, 1.453, .094, .033, .028, .017, .004); C('#17110f', .07, 1.475, .085, .007, -.08, 1.55, .055, .007, .004); }
  /* Kopfbedeckungen sind auf einen Kopf mit Radius .235 um y = 1.06 gezeichnet und werden hier angepasst */
  if (a.kopf && Object.hasOwn(TRACHT, a.kopf)) { const q = new PB.Rezept({ h: .03 }), B0 = R.bilder; TRACHT[a.kopf](q, a); if (a.kopf === 'gasmaske') R.bilder = B0.filter(d => d.b !== 'kopf'); else R.bilder = B0; const g = .535 * KS, Y = y => ky(1.462) + (y - 1.06) * g; for (const p of q.prims) { if (p.bn !== 'kopf') continue; p.x *= g; p.y = Y(p.y); p.z *= g; p.k *= g; if (p.t) { p.x2 *= g; p.y2 = Y(p.y2); p.z2 *= g; p.r *= g; p.r2 *= g; } else { p.sx *= g; p.sy *= g; p.sz *= g; } R.prims.push(p); } }
  Object.assign(Q, { E, E2, C, C2 }); teil('kopf'); if (a.kopf !== 'gasmaske') teil('gesicht'); teil('ruecken');
  return R;
};
/* Beruf und Tracht für vorhandene Leute */
const trag = (n, o) => { if (PB.LEUTE[n]) Object.assign(PB.LEUTE[n], o); }; trag('Ronja', { mal: 'narbe' }); trag('Kapitän Lio', { mal: 'klappe' }); trag('Skadi', { kopf: 'pelz' }); trag('Tara', { kopf: 'brille' }); trag('Zando', { kopf: 'kapuze' }); trag('Echo', { kopf: 'kapuze' }); trag('Kai', { mal: 'narbe' }); trag('Pip', { kopf: 'brille' });

/* ---------- Wilde Monster: kein Puppenblick, keine Bäckchen, schmutzige Farben, Zähne ---------- */
PB.finster = (R, art) => {
  if (R.finster) return R; R.finster = 1; const lieb = R.nett; R.bilder = R.bilder.filter(d => d.art !== 'rot').map((d, i) => d.art === 'auge' ? { ...d, stil: ['hohl', 'knopf', 'boese'].includes(d.stil) ? d.stil : 'finster', w: d.w * .96, h: d.h * .86, dreh: (d.dreh || 0) } : d.art === 'schnauze' && d.form === 'mund' && !lieb ? { ...d, form: 'zaehne', w: d.w * 1.5, h: d.h * 1.25 } : d);
  let n = 0; for (const c of art) n = (n * 31 + c.charCodeAt(0)) % 997; const p = n / 97, D = F('#2a1c1e'), G = F('#6a6458');
  R.M((f, x, y, z, k, ny) => { if (Math.max(f[0], f[1], f[2]) > 1.05) return; const g = f[0] * .3 + f[1] * .55 + f[2] * .15; for (let i = 0; i < 3; i++) f[i] = lerp(g, f[i], .7) * .8; const s = Math.sin(x * 13 + p) * Math.sin(y * 17 + p * 2) * Math.sin(z * 15 - p); mix(f, D, .5 * sstep(.22, .6, s) + .34 * sstep(.22, .02, y)); if (Math.abs(Math.sin(x * 9 + y * 21 + p * 3)) < .055 && Math.sin(z * 9 + y * 5 + p) > .35) mix(f, F('#6a1018'), .75); else mix(f, G, .1 * sstep(.1, .5, -s)); });
  return R;
};
})();
