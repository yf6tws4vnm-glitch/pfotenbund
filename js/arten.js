/* Pfotenbund – Rezepte aller Figuren, Monsterarten, Fähigkeiten */
(() => {
'use strict';
const PB = window.PB, { F, Rezept, sstep, lerp } = PB;
const mix = (f, c, w) => { f[0] = lerp(f[0], c.r, w); f[1] = lerp(f[1], c.g, w); f[2] = lerp(f[2], c.b, w); };
const dunkel = h => { const c = F(h); return c.r * .3 + c.g * .6 + c.b * .1 < .09; };
const mische = PB.mische = (a, b, t) => '#' + F(a).lerp(F(b), t).getHexString();

/* ---------- Katzen nach den Fotos: runder Kopf, kleine Ohren, große weiche Halskrause, buschiger Schwanz ---------- */
function katzenleib(R, { G, A, N, bauch, lang, muster, maske, statur: t = 1, krause: kr = 1 }) {
  const g = lang ? 1 : .8, tx = g * t, ty = g * (.45 + .55 * t), v = Math.max(0, t - 1), kb = .62 + .38 * kr;
  R.E('rumpf', G, 0, .41 - v * .06, -.24, .255 * tx, .255 * ty, .285, .12).E('brust', G, 0, .45, .04, .235 * tx, .245 * ty, .25, .14).C('brust', G, 0, .52, .14, .165, 0, .74, .23, .165, .1);
  if (v) R.E('rumpf', mische(G, bauch, .45), 0, .3, -.12, .24 * t, .16, .3, .1);
  if (lang) {
    R.E('brust', bauch, 0, .55, .15, .345 * kb, .205 * kb, .25 * kb, .07).E('brust', bauch, 0, .43 - .02 * kr, .25, .245 * kb, .22 * kb, .175 * kb, .1).E2('brust', bauch, .19 * kb, .5, .15, .16 * kb, .19 * kb, .165 * kb, .09).E2('rumpf', G, .13 * t, .3, -.24, .145 * t, .13, .2, .08).E2('rumpf', G, .1 * t, .36, -.42, .14, .15, .12, .08);
    R.fell = (x, y, z, k, nx, ny) => {
      const X = Math.abs(x), s = Math.sign(x) || 1;
      if (k === 'kopf') { if (z > .28 && X < .3 && y < 1.06 || z > .42 || ny < -.6) return null; return y > 1.02 ? [.055, .3, s * .4, .3, -1, .35] : [(X > .2 ? .1 : .07) * (.7 + .3 * kr), .45, s * .9, -.7, -.5, .4]; }
      if (k.startsWith('ohr')) return y < 1.12 ? [.05, .3, -s * .3, 1, -.1, .4] : null;
      if (k.startsWith('schw')) return [.16, .5, x * 2, k === 'schw1' ? .25 : 1, k === 'schw1' ? -1 : -.25 - (z + .8) * -2, .5];
      if (k.startsWith('bein')) return y > .2 ? [.075, .4, s * .2, -1, -.25, .3] : null;
      if (k === 'brust') return z > -.08 ? [(y > .6 ? .115 : .16) * (.42 + .58 * kr), .6, x * 1.6, -1, .2, .2 + .16 * kr] : [.09, .45, s * .25, -.6, -1, .26];
      return ny > -.55 ? [.09, .42, s * .25, -.55, -1, .24] : [.08, .3, s * .3, -.4, -1, .3];
    };
  } else R.E('brust', bauch, 0, .45, .2, .13, .17, .1, .08);
  R.E('kopf', G, 0, .9, .25, .31, .25, .25, .04).E2('kopf', G, .16, .82, .3, .145 + v * .12, .12 + v * .05, .135, .07).E('kopf', G, 0, .86, .44, .06, .075, .055, .06).E2('kopf', G, .045, .782, .465, .062, .05, .052, .04).E('kopf', G, 0, .742, .435, .062, .045, .055, .04).E('kopf', N, 0, .826, .52, .03, .02, .02, .012);
  if (lang) R.E2('kopf', G, .23, .82, .22, .12, .12, .13, .06);
  R.C2('ohrL', G, .185, 1.02, .215, .118, .262, 1.225, .19, .034, .045, .5).P2(mische(N, muster === 'point' ? A : '#ffd9d0', muster === 'point' ? .55 : .25), .218, 1.115, .285, .04, .08, .06, .4, 'ohr');
  const bx = 1 + v * .5; R.C2('beinVL', G, .13 * bx, .36, .13, .105, .135 * bx, .1, .17, .078, .06).E2('beinVL', G, .135 * bx, .068, .205, .09, .067, .11, .04).C2('beinHL', G, .145 * bx, .32, -.27, .145, .15 * bx, .1, -.27, .082, .07).E2('beinHL', G, .15 * bx, .068, -.225, .092, .067, .115, .04);
  if (lang) R.C('schw1', G, 0, .46, -.43, .085, 0, .6, -.69, .145, .07).C('schw2', G, 0, .6, -.69, .145, 0, .9, -.81, .195, .09).C('schw3', G, 0, .9, -.81, .195, 0, 1.24, -.72, .06, .08).E('schw3', G, 0, .96, -.82, .17, .2, .17, .08);
  else R.C('schw1', G, 0, .44, -.42, .06, 0, .54, -.68, .055, .05).C('schw2', G, 0, .54, -.68, .055, 0, .84, -.78, .052, .05).C('schw3', G, 0, .84, -.78, .052, 0, 1.06, -.71, .045, .05);
  if (muster === 'point') {
    const a = F(A), mitte = F(mische(G, A, .55)), rue = F(mische(G, A, .32)), stirn = maske >= .95 ? .95 : .6, fleck = (u, v, i, o) => 1 - sstep(i, o, Math.hypot(u, v));
    R.M((f, x, y, z, k, ny) => {
      const X = Math.abs(x); let w = 0;
      if (k === 'rumpf') mix(f, rue, sstep(-.5, .7, ny) * .85); else if (k === 'brust') mix(f, rue, sstep(.02, -.14, z) * .8);
      else if (k.startsWith('schw')) w = sstep(-.45, -.6, z); else if (k.startsWith('bein')) w = 1 - sstep(.13, .34, y); else if (k.startsWith('ohr')) w = sstep(.97, 1.07, y);
      else if (k === 'kopf') w = Math.max(sstep(1.0, 1.1, y) * sstep(.12, .18, X) * .9, sstep(.22, .36, z) * Math.max(fleck(x / .235, (y - .8) / .135, .6, 1.25), fleck((X - .12) / .15, (y - .89) / .115, .7, 1.25), fleck(x / .105, (y - 1.01) / .2, .25, 1.15) * stirn));
      if (w > 0) { mix(f, mitte, sstep(0, .55, w)); mix(f, a, sstep(.35, .95, w)); }
    });
  }
  /* Die Nase hebt sich mit einem feuchten Glanz von der dunklen Maske ab */
  R.M((f, x, y, z, k, ny) => { if (k === 'kopf' && z > .49 && Math.abs(x) < .034 && y > .8 && y < .853) { mix(f, F(mische(N, '#6a5a5a', .3)), .9); if (ny > .25) mix(f, F('#c8bcb8'), .55); } });
  /* Fellsträhnen: feine helle und dunkle Bahnen in Wuchsrichtung */
  R.M((f, x, y, z, k) => { if (k.startsWith('bein') && y < .14) return; const b = k.startsWith('schw') ? z * 30 + x * 34 : Math.atan2(x, z - (k === 'rumpf' ? -.24 : .1)) * 11, v = 1 + (lang ? .07 : .035) * Math.sin(b + Math.sin(y * 13 + x * 5) * 1.6) * (.55 + .45 * Math.sin(y * 21 + b * .5)); f[0] *= v; f[1] *= v; f[2] *= v; });
}
/* ---------- Eigene Tiere: ein Baukasten für Katze, Hund, Hase ---------- */
function tier(p) {
  const R = new Rezept({ gang: 'vier', h: .024, dicke: .0095 }), { grund: G, abz: A, nase: N = '#c98a86', auge: O = '#5aa9ee' } = p;
  const hund = p.tier === 'Hund', hase = p.tier === 'Hase', lang = p.fell === 'lang', asp = p.aspekt, bauch = p.bauch || mische(G, '#ffffff', .55);
  const maskeDunkel = p.muster === 'point' ? dunkel(A) : dunkel(G), strich = maskeDunkel ? '#120a0c' : '#4a2f36', lid = maskeDunkel ? '#e8cdb2' : '#2b1d2e';
  R.K('rumpf', 'wurzel', 0, .4, -.24).K('brust', 'rumpf', 0, .44, .06).K('kopf', 'brust', 0, .7, .2)
    .K('ohrL', 'kopf', .17, 1.02, .24).K('beinVL', 'brust', .13, .34, .14).K('beinHL', 'rumpf', .14, .32, -.3)
    .K('schw1', 'rumpf', 0, .46, -.46).K('schw2', 'schw1', 0, .6, -.68).K('schw3', 'schw2', 0, .86, -.78);
  const katze = !hund && !hase; if (katze) { R.dicke = .0075; katzenleib(R, { G, A, N, bauch, lang, muster: p.muster, maske: p.maske ?? 1, statur: p.statur, krause: p.krause }); } else {
  const d = lang ? 1 : .88;
  R.E('rumpf', G, 0, .4, -.24, .235 * d, .235 * d, .26, .12).E('brust', G, 0, .43, .06, .225 * d, .24 * d, .24, .14).C('brust', G, 0, .5, .14, .17, 0, .72, .24, .17, .1);
  if (lang) { // Halskrause und Bauchfell
    R.E('brust', bauch, 0, .47, .22, .2, .2, .12, .07).C('brust', bauch, 0, .44, .27, .1, 0, .2, .36, .02, .05).C2('brust', bauch, .1, .47, .22, .09, .17, .24, .31, .02, .05)
      .C2('brust', G, .17, .52, .1, .1, .31, .34, .12, .02, .05).C2('rumpf', G, .15, .36, -.2, .13, .26, .16, -.26, .02, .06).C2('rumpf', G, .14, .4, -.36, .13, .25, .24, -.5, .02, .06);
  }
  // Kopf
  R.E('kopf', G, 0, .86, .24, .305, .262, .255, .06).E2('kopf', G, .13, .77, .32, .15, .13, .14, .07);
  const sl = hund ? .13 : hase ? .015 : .035;
  R.E('kopf', p.muster === 'zwei' ? bauch : G, 0, .765, .46 + sl * .5, .105, .075, .075 + sl, .05);
  if (lang && !hase) R.C2('kopf', G, .2, .8, .22, .11, .39, .69, .16, .02, .05).C2('kopf', G, .2, .74, .22, .09, .32, .58, .2, .01, .04).C('kopf', G, .02, 1.07, .28, .06, .09, 1.2, .3, .008, .04).C('kopf', G, -.04, 1.07, .28, .05, -.05, 1.16, .32, .008, .03);
  // Ohren
  if (hase) R.C2('ohrL', G, .11, 1.02, .22, .06, .2, 1.52, .12, .055, .05, .55).P2('#f2b3b0', .165, 1.32, .23, .03, .19, .07, .3, 'ohr');
  else if (hund && p.ohr !== 'spitz') R.C2('ohrL', p.muster === 'uni' ? mische(G, '#000000', .18) : A, .2, 1.02, .2, .075, .36, .74, .24, .085, .04, .6);
  else R.C2('ohrL', G, .165, .99, .22, .13, .24, 1.28, .2, .024, .045, .55).P2(mische(N, '#ffd9d0', .25), .195, 1.1, .3, .045, .1, .06, .25, 'ohr');
  // Beine
  R.C2('beinVL', G, .125, .36, .13, .1, .13, .1, .17, .072, .06).E2('beinVL', G, .13, .062, .205, .083, .062, .1, .04);
  R.C2('beinHL', G, .14, .32, -.27, .135, .145, .1, -.27, .076, .07).E2('beinHL', G, .145, .062, -.225, .085, .062, .11, .04);
  // Schwanz
  if (hase) R.E('schw1', bauch, 0, .46, -.5, .115, .115, .105, .04);
  else if (lang) R.C('schw1', G, 0, .44, -.42, .085, 0, .58, -.68, .13, .06).C('schw2', G, 0, .58, -.68, .135, 0, .86, -.79, .165, .08).C('schw3', G, 0, .86, -.79, .165, 0, 1.2, -.7, .02, .08).C2('schw2', G, .06, .74, -.76, .11, .2, .62, -.86, .02, .05).C2('schw3', G, .06, .92, -.78, .11, .19, 1.05, -.86, .02, .05);
  else if (hund) R.C('schw1', G, 0, .46, -.42, .07, 0, .62, -.6, .065, .05).C('schw2', G, 0, .62, -.6, .065, 0, .84, -.62, .05, .05).C('schw3', G, 0, .84, -.62, .05, 0, .98, -.52, .02, .05);
  else R.C('schw1', G, 0, .44, -.42, .06, 0, .54, -.68, .05, .05).C('schw2', G, 0, .54, -.68, .05, 0, .84, -.78, .046, .05).C('schw3', G, 0, .84, -.78, .046, 0, 1.08, -.7, .036, .05);
  }
  // Muster
  const a = F(A), b = F(bauch), hell = F(mische(G, '#ffffff', .35)), rue = F(mische(G, A, .34));
  if (p.muster === 'point' && katze) { /* schon gemalt */ } else if (p.muster === 'point') {
    R.M((f, x, y, z, k, ny) => { // Rücken leicht getönt, Abzeichen kräftig
      if (k === 'rumpf' || k === 'brust') mix(f, rue, sstep(.4, .95, ny) * sstep(.25, -.35, z) * .8);
      if (k.startsWith('schw')) mix(f, a, sstep(-.45, -.56, z) * .96);
      if (k.startsWith('bein')) mix(f, a, 1 - sstep(.1, .27, y + (z > 0 ? 0 : .02)));
      if (k.startsWith('ohr') || k === 'kopf') mix(f, a, sstep(1.0, 1.1, y) * sstep(.1, .16, Math.abs(x)) * (z > .27 && y < 1.2 && Math.abs(Math.abs(x) - .195) < .045 ? .55 : .97));
    });
    const m = p.maske ?? 1; // 1 = volle Maske, .8 = helle Stirn
    R.P(A, 0, .795, .5, .235 * (.72 + .28 * m), .165, .3, .28, 'kopf').P(A, 0, .885, .44, .325 * m, .145 * m, .26, .26, 'kopf');
    if (m < .95) R.P(mische(G, A, .4), 0, 1.0, .42, .075, .1, .12, .5, 'kopf'); else R.P(A, 0, 1.0, .4, .12, .09, .14, .5, 'kopf');
  } else if (p.muster === 'tabby') {
    R.M((f, x, y, z, k) => {
      const w = k === 'kopf' ? (y > .95 ? sstep(.1, .5, Math.cos(x * 48)) * sstep(.95, 1, y) * sstep(.2, .35, z) : sstep(.35, .7, Math.sin(y * 62)) * sstep(.2, .25, Math.abs(x)) * sstep(.95, .88, y)) :
        k.startsWith('ohr') ? 0 : k.startsWith('schw') ? sstep(-.1, .3, Math.sin((y - z) * 24)) : k.startsWith('bein') ? sstep(.1, .5, Math.sin(y * 46)) * sstep(.1, .14, y) : sstep(.05, .45, Math.sin(z * 30 + Math.sin(y * 14) * .7)) * sstep(.32, .42, y) * sstep(.26, .16, z);
      mix(f, a, w * .9);
    });
    R.P(bauch, 0, .76, .56, .12, .075, .16, .3, 'kopf').P(bauch, 0, .3, .32, .13, .2, .16, .3, 'brust');
  } else if (p.muster === 'zwei') {
    R.M((f, x, y, z, k, ny) => { if (k === 'rumpf' || k === 'brust') mix(f, a, sstep(.36, .42, y + z * -.12) * sstep(.25, .16, z)); if (k.startsWith('schw') || k.startsWith('ohr')) mix(f, a, 1); if (k === 'kopf') mix(f, a, sstep(.05, .085, Math.abs(x) + (.98 - y) * .16 - .0) * sstep(.8, .85, y)); });
  } else if (p.muster === 'fleck') {
    R.M((f, x, y, z, k) => { const n = Math.sin(x * 11 + z * 7 + 1) + Math.sin(y * 9 - z * 10 + 2) + Math.sin(z * 13 + x * 5); mix(f, a, sstep(.75, .85, n) * (k.startsWith('bein') && y < .2 ? 0 : 1)); });
    R.P2(A, .16, .9, .5, .1, .1, .2, .15, 'kopf');
  } else R.P(bauch, 0, .755, .56, .12, .075, .16, .3, 'kopf').P(bauch, 0, .32, .32, .13, .18, .14, .3, 'brust');
  // Gesicht
  if (katze) R.B2('kopf', 'auge', .115, .9, .16, .164, { yaw: .2, f: O, lid, stil: 'katze', dreh: -.05 }).B('kopf', 'schnauze', 0, .782, .15, .118, { f: N, strich, form: 'katze' });
  else R.B2('kopf', 'auge', .13, .88, .158, .17, { yaw: .2, f: O, lid, stil: 'tier', dreh: -.06 }).B('kopf', 'schnauze', 0, .762, .15, .12, { f: N, strich });
  if (!hund) for (const s of [1, -1]) for (let i = 0; i < 3; i++) R.haare.push({ k: 'kopf', a: [s * .1, .77 - i * .017, .5], b: [s * (.43 - i * .02), .82 - i * .062, .44], c: maskeDunkel || p.muster === 'point' ? '#fff6e6' : '#ffffff' });
  // Halsband nur, wenn das Tier wirklich eins trägt
  if (p.band) { if (katze && lang) R.E('brust', p.band, 0, .665, .19, .235, .032, .2, .008); else R.C2('brust', p.band, 0, .6, .37, .03, .15, .63, .22, .03, .01); }
  // Aspekte: Kraft eines Monsterfreundes wird sichtbar
  R.extra = true;
  if (asp === 'Natur') R.C('kopf', '#5aa83a', .02, 1.08, .24, .022, .02, 1.24, .22, .016, .02).C2('kopf', '#86d84e', .02, 1.24, .22, .02, .17, 1.35, .24, .062, .015, .4).C2('brust', '#6fc24a', .16, .6, .18, .05, .34, .52, .16, .012, .015, .5).C2('brust', '#8fdc5c', .1, .58, .3, .045, .24, .4, .4, .012, .015, .5).E('kopf', '#ff9ec4', .23, 1.05, .33, .05, .05, .035, .01).E('kopf', '#ffe27a', .235, 1.05, .37, .02, .02, .02, .004);
  if (asp === 'Feuer') { R.C('schw3', '#ff8a3a', 0, 1.0, -.74, .17, 0, 1.52, -.7, .02, .05).C2('schw3', '#ffb03a', .06, 1.0, -.76, .11, .19, 1.32, -.84, .01, .04).C('kopf', '#ff8a3a', 0, 1.08, .22, .075, 0, 1.36, .12, .01, .04).C2('kopf', '#ffb84a', .06, 1.07, .2, .055, .11, 1.26, .12, .008, .03); R.M((f, x, y, z, k) => { if (k === 'schw3') mix(f, F('#ff5a2a').multiplyScalar(1.2), sstep(.92, 1.05, y) * .8), mix(f, F('#ffe45a').multiplyScalar(1.3), sstep(1.2, 1.45, y)); if (k.startsWith('bein')) mix(f, F('#ff7a3a').multiplyScalar(1.2), 1 - sstep(.05, .1, y)); }); }
  if (asp === 'Wasser') R.C2('kopf', '#4fc0ff', .24, .92, .16, .06, .47, 1.03, .02, .012, .02, .4).C2('kopf', '#8fe0ff', .24, .86, .14, .05, .45, .88, .0, .01, .02, .4).C('brust', '#4fc0ff', 0, .62, -.02, .06, 0, .84, -.14, .012, .03).C('rumpf', '#4fc0ff', 0, .58, -.22, .06, 0, .78, -.34, .012, .03).E('kopf', '#bff0ff', 0, 1.06, .4, .04, .055, .025, .005);
  if (asp === 'Wind') R.K('flL', 'brust', .14, .6, .0).C2('flL', '#dffcf4', .12, .58, .0, .05, .5, .92, -.12, .05, .03, .4).C2('flL', '#f4fffb', .22, .66, -.02, .06, .6, .74, -.16, .014, .03, .35).C2('flL', '#a8f0e0', .2, .62, -.02, .05, .5, .58, -.16, .012, .03, .35).C2('flL', '#ffffff', .42, .84, -.1, .05, .62, 1.0, -.18, .012, .03, .35);
  if (asp === 'Schatten') { R.C2('kopf', '#6a4ab8', .08, 1.06, .32, .04, .16, 1.3, .3, .008, .02).C2('brust', '#5a3aa8', .16, .62, .06, .06, .34, .78, -.08, .01, .02); R.M((f, x, y, z, k) => { if (k === 'rumpf') mix(f, F('#b58aff').multiplyScalar(1.2), sstep(.7, .9, Math.sin(z * 34 + y * 20)) * .7); }); }
  if (asp === 'Eis') { R.C2('kopf', '#a8e8ff', .07, 1.07, .24, .05, .13, 1.33, .2, .008, .02).C('kopf', '#dff8ff', 0, 1.09, .26, .055, 0, 1.42, .2, .008, .02).C2('brust', '#a8e8ff', .17, .58, .04, .06, .33, .74, -.06, .01, .02).C('rumpf', '#c8f2ff', 0, .58, -.2, .07, 0, .82, -.3, .01, .03); R.M((f, x, y, z, k) => { if (k.startsWith('bein')) mix(f, F('#bff0ff'), 1 - sstep(.06, .12, y)); }); }
  if (asp === 'Erde') R.C2('kopf', '#b08c62', .1, 1.06, .26, .055, .24, 1.28, .3, .012, .02).E2('brust', '#a8916f', .2, .56, .06, .12, .09, .13, .02).E('rumpf', '#b89c74', 0, .6, -.16, .13, .08, .16, .02).E('rumpf', '#a08660', .02, .55, -.36, .1, .07, .1, .02);
  if (asp === 'Licht') R.C('kopf', '#ffe27a', 0, 1.1, .2, .045, 0, 1.36, .14, .012, .02).C2('kopf', '#ffe27a', .06, 1.08, .2, .04, .17, 1.3, .12, .01, .02).C2('brust', '#fff0b0', .14, .62, -.02, .055, .4, .86, -.18, .012, .03, .5).C2('brust', '#ffe27a', .14, .58, -.04, .05, .42, .66, -.2, .012, .03, .5);
  R.extra = false;
  if (asp) R.B('kopf', 'zeichen', 0, 1.0, .085, .085, { f: PB.ELEMENTE[asp].f });
  return R;
}
PB.tierRezept = tier;

/* ---------- Mensch: Bändigerin/Bändiger ---------- */
PB.menschRezept = (av = {}) => {
  const a = { ...PB.AVATAR, ...av }, haut = a.haut, haar = a.haar, haarH = mische(a.haar, '#ffffff', .07), ja = a.jacke, akz = a.akzent, ho = a.hose, fr = a.frisur;
  const R = new Rezept({ gang: 'zwei', h: .021, tau: .003, dicke: .009, gr: 1.06, schritt: 9 });
  R.K('brust', 'wurzel', 0, .48, 0).K('kopf', 'brust', 0, .82, 0).K('armL', 'brust', .15, .74, 0).K('beinL', 'wurzel', .08, .42, 0).K('schw1', 'brust', 0, .78, -.12).K('schw2', 'schw1', 0, .6, -.28);
  R.C2('beinL', ho, .075, .42, 0, .078, .085, .14, 0, .062, .03).E2('beinL', '#8a5a3c', .088, .06, .03, .07, .062, .11, .02);
  R.C('brust', ja, 0, .5, 0, .15, 0, .72, 0, .115, .04).C2('brust', ja, .09, .48, 0, .09, .13, .38, .0, .07, .03).E('brust', ho, 0, .44, 0, .145, .035, .12, .01);
  
  R.M((f, x, y, z, k) => { if (k === 'brust' && y < .42 && y > .385 && Math.abs(x) < .24 && f[2] > .5) mix(f, F(akz), 1); if (k === 'brust' && z > .08 && Math.abs(x) < .016 && y < .72 && f[2] > .5) mix(f, F('#c9bfae'), 1); });
  R.C2('armL', ja, .14, .72, 0, .062, .25, .52, .02, .058, .03).E2('armL', haut, .275, .47, .03, .046, .05, .046, .015);
  R.C2('brust', akz, 0, .77, .11, .05, .09, .79, .05, .06, .02).E('brust', akz, 0, .79, 0, .14, .055, .125, .02).C('schw1', akz, .04, .78, -.1, .05, .08, .6, -.28, .055, .03, .5).C('schw2', akz, .08, .6, -.28, .055, .12, .4, -.4, .012, .03, .5);
  R.E('kopf', haut, 0, 1.06, .01, .235, .225, .21, .02).E2('kopf', haut, .225, 1.03, -.01, .035, .05, .03, .02);
  R.E('kopf', haar, 0, 1.14, -.05, .27, .23, .245, .015);
  const s = (x, y, z, r, a, b, c, h = haar) => R.C('kopf', h, x, y, z, r, a, b, c, .01, .025);
  s(.05, 1.29, .1, .085, .13, 1.12, .245, haarH); s(-.05, 1.29, .1, .09, -.03, 1.11, .26); s(-.12, 1.27, .08, .085, -.19, 1.08, .21, haarH); s(.15, 1.25, .06, .08, .235, 1.05, .15);
  s(-.19, 1.2, .02, .08, -.27, .95, .09); s(.2, 1.18, -.02, .08, .285, .94, .06);
  if (fr === 'wild') { s(0, 1.3, -.05, .1, .12, 1.48, -.12, haarH); s(-.08, 1.28, -.08, .1, -.16, 1.44, -.2); s(.12, 1.24, -.12, .1, .31, 1.32, -.24); s(-.15, 1.18, -.14, .1, -.35, 1.2, -.24, haarH); s(.1, 1.1, -.18, .12, .24, 1.0, -.34); s(-.08, 1.06, -.18, .12, -.18, .92, -.33, haarH); s(0, 1.1, -.2, .12, .02, .86, -.33); }
  else if (fr === 'kurz') { R.E('kopf', haar, 0, 1.2, -.06, .275, .19, .25, .03); s(.02, 1.33, -.02, .07, .1, 1.42, -.06, haarH); s(0, 1.0, -.17, .1, .02, .9, -.23); }
  else if (fr === 'lang') { R.C2('kopf', haar, .15, 1.12, -.12, .13, .19, .66, -.17, .07, .05, .7).C('kopf', haar, 0, 1.12, -.16, .17, 0, .6, -.23, .11, .06, .6).C2('kopf', haarH, .24, 1.12, .02, .06, .25, .72, .02, .025, .03); }
  else if (fr === 'zopf') { R.C2('kopf', haar, .22, 1.16, -.08, .08, .4, 1.1, -.12, .1, .04).C2('kopf', haar, .4, 1.1, -.12, .1, .43, .7, -.12, .025, .05).E2('kopf', akz, .275, 1.15, -.09, .045, .06, .06, .01); s(0, 1.0, -.17, .11, 0, .92, -.24); }
  else { R.E('kopf', haar, 0, 1.45, -.1, .13, .12, .13, .02).E('kopf', akz, 0, 1.35, -.08, .1, .03, .1, .01); s(0, 1.0, -.17, .11, 0, .92, -.24); }
  R.B2('kopf', 'auge', .093, 1.03, .108, .135, { yaw: .12, f: a.auge }).B('kopf', 'schnauze', 0, .945, .1, .08, { form: 'strich', strich: '#8a4a42' }).B2('kopf', 'rot', .15, .97, .085, .05, { yaw: .25 });
  return R;
};

/* ---------- Wilde Monster ---------- */
const REZ = {
  Moosling() {
    const R = new Rezept({ gang: 'huepf', h: .026 }), k = '#f2e6bd', m = '#6cb645', m2 = '#8fd35a';
    R.K('kopf', 'wurzel', 0, .3, 0).K('armL', 'kopf', .36, .42, .08).K('beinL', 'wurzel', .17, .14, .02);
    R.E('kopf', k, 0, .42, 0, .42, .36, .37, .1).E2('beinL', '#8a6a44', .17, .08, .08, .11, .08, .15, .04).C2('armL', k, .36, .42, .08, .07, .5, .32, .14, .06, .04);
    R.E('kopf', m, 0, .62, -.05, .42, .25, .38, .03); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2; R.C('kopf', i % 2 ? m : m2, Math.sin(a) * .3, .6, Math.cos(a) * .25 - .05, .12, Math.sin(a) * .47, .47 + (Math.cos(a) > .5 ? .12 : 0), Math.cos(a) * .42 - .04, .02, .05); }
    R.C('kopf', '#4f8f35', 0, .82, 0, .035, .01, 1.05, 0, .028, .03).C('kopf', '#9be05f', .01, 1.05, 0, .03, .24, 1.2, .04, .09, .02, .4).C('kopf', '#7fcf4a', .01, 1.05, 0, .03, -.2, 1.17, .02, .075, .02, .4);
    R.B2('kopf', 'auge', .14, .42, .135, .165, { yaw: .15, f: '#7a4a1e' }).B('kopf', 'schnauze', 0, .335, .13, .1, { form: 'mund', strich: '#5a3a2a' }).B2('kopf', 'rot', .24, .35, .12, .08, { yaw: .3 }); return R;
  },
  Glutfuchs() {
    const p = { tier: 'Katze', grund: '#f0803a', abz: '#5a2a26', muster: 'uni', bauch: '#fff0d8', auge: '#ffb52a', nase: '#3a2024', fell: 'lang', aspekt: null };
    const R = tier(p); R.kugeln = []; R.C('schw3', '#ff8a3a', 0, 1.05, -.74, .17, 0, 1.6, -.66, .02, .05).C2('schw3', '#ffb03a', .06, 1.0, -.76, .12, .2, 1.36, -.86, .01, .04).C2('kopf', '#fff0d8', .22, .74, .24, .08, .4, .66, .2, .01, .04);
    R.M((f, x, y, z, k) => { if (k.startsWith('bein')) mix(f, F('#4a2426'), 1 - sstep(.14, .24, y)); if (k.startsWith('ohr')) mix(f, F('#4a2426'), sstep(1.14, 1.2, y)); if (k === 'schw2' || k === 'schw3') { mix(f, F('#ff5326').multiplyScalar(1.15), sstep(.7, 1, y)); mix(f, F('#ffe257').multiplyScalar(1.3), sstep(1.15, 1.45, y)); } });
    R.P2('#ffe9c8', .14, .99, .47, .035, .025, .1, .2, 'kopf'); return R;
  },
  Quallino() {
    const R = new Rezept({ gang: 'schweb', h: .026, linie: '#27406e' }), k = '#7fd0f5';
    R.K('kopf', 'wurzel', 0, .62, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; R.K('ar' + i, 'kopf', Math.sin(a) * .2, .48, Math.cos(a) * .2); }
    R.E('kopf', k, 0, .7, 0, .42, .37, .42, .06); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; R.E('kopf', '#c9f1ff', Math.sin(a) * .34, .48, Math.cos(a) * .34, .115, .09, .115, .04); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, x = Math.sin(a) * .2, z = Math.cos(a) * .2; R.C('ar' + i, i % 2 ? '#a9e2fb' : '#b7a6f5', x, .46, z, .07, x * 1.25, .02 + (i % 2) * .12, z * 1.25, .03, .04); }
    R.E('kopf', '#ffe27a', 0, 1.07, 0, .07, .07, .07, .03).P2('#dff7ff', .2, .93, .12, .1, .07, .1, .3).P('#b7a6f5', 0, 1.0, -.05, .28, .13, .28, .7);
    R.B2('kopf', 'auge', .14, .69, .14, .17, { yaw: .15, f: '#2f62d8' }).B('kopf', 'schnauze', 0, .6, .1, .08, { form: 'strich', strich: '#27406e' }).B2('kopf', 'rot', .24, .6, .12, .08, { yaw: .35 }); return R;
  },
  Eulalei() {
    const R = new Rezept({ gang: 'schweb', h: .026 }), k = '#8f86c9', h = '#f3ecff';
    R.K('kopf', 'wurzel', 0, .5, 0).K('flL', 'kopf', .32, .55, 0);
    R.E('kopf', k, 0, .5, 0, .37, .42, .34, .06).E('kopf', k, 0, .72, .03, .36, .28, .31, .08).C2('kopf', '#6d62ad', .19, .9, .06, .09, .36, 1.17, .02, .014, .04).C2('kopf', '#f2b24a', .11, .12, .08, .045, .13, .02, .16, .04, .03);
    R.C2('flL', '#6d62ad', .3, .58, -.02, .1, .66, .56, -.06, .1, .04, .4).C2('flL', '#a79fdf', .42, .52, -.04, .1, .78, .36, -.08, .03, .04, .4).C2('flL', '#8f86c9', .36, .46, -.04, .1, .6, .24, -.08, .03, .04, .4);
    R.C('kopf', '#f2b24a', 0, .67, .32, .05, 0, .59, .4, .012, .02).P2(h, .13, .74, .36, .17, .17, .2, .15).P(h, 0, .38, .32, .2, .22, .2, .15).M((f, x, y, z) => { if (z > .2 && y < .5 && Math.abs(x) < .2) mix(f, F('#b9b0e6'), sstep(.6, .8, Math.sin(y * 60 + Math.abs(Math.sin(x * 26)) * 2))); });
    R.B2('kopf', 'auge', .14, .745, .17, .19, { yaw: .12, f: '#f0a52a' }).B2('kopf', 'rot', .25, .62, .1, .06, { yaw: .3 }); return R;
  },
  Pilzwicht() {
    const R = new Rezept({ gang: 'huepf', h: .026 }), k = '#f5e3cf', h = '#a852c4';
    R.K('kopf', 'wurzel', 0, .3, 0).K('armL', 'kopf', .25, .34, .04).K('beinL', 'wurzel', .12, .1, 0);
    R.C('kopf', k, 0, .22, 0, .25, 0, .5, 0, .2, .06).E2('beinL', '#7a4a8a', .13, .07, .05, .1, .07, .13, .03).C2('armL', k, .22, .36, .03, .06, .37, .27, .09, .055, .03);
    R.E('kopf', h, 0, .72, -.02, .54, .15, .52, .03).E('kopf', h, 0, .82, -.02, .43, .27, .41, .08).E('kopf', '#e8c9e6', 0, .63, -.02, .43, .06, .41, .02);
    for (const [x, y, z, r] of [[0, .97, .28, .11], [.28, .87, .24, .09], [-.3, .88, .2, .1], [-.05, 1.09, -.04, .1], [.36, .8, -.12, .09], [-.34, .82, -.16, .09], [.1, .92, -.36, .1]]) R.P('#fff3dc', x, y, z, r, r, r, .12);
    R.B2('kopf', 'auge', .1, .4, .105, .135, { yaw: .15, f: '#c43f8a' }).B('kopf', 'schnauze', 0, .29, .1, .08, { form: 'mund', strich: '#5a3a4a' }).B2('kopf', 'rot', .17, .32, .09, .06, { yaw: .4 }); return R;
  },
  Jungdrache(m) {
    const k = m.f1 || '#6fcf8a', k2 = m.f2 || '#ffb24a', b = mische(k, '#fff6da', .75), d = mische(k, '#1c1430', .35);
    const R = new Rezept({ gang: 'zwei', h: .026, gr: 1.05 });
    R.K('brust', 'wurzel', 0, .34, 0).K('kopf', 'brust', 0, .66, .04).K('armL', 'brust', .2, .5, .1).K('beinL', 'wurzel', .15, .26, 0).K('schw1', 'wurzel', 0, .24, -.24).K('schw2', 'schw1', 0, .2, -.52).K('flL', 'brust', .12, .56, -.2);
    R.E('brust', k, 0, .38, -.02, .27, .29, .25, .08).C2('beinL', k, .16, .24, 0, .12, .19, .1, .02, .09, .05).E2('beinL', k, .19, .06, .08, .1, .06, .14, .04).C2('armL', k, .2, .5, .1, .07, .31, .38, .22, .058, .04);
    R.C('schw1', k, 0, .26, -.2, .16, 0, .18, -.54, .1, .08).C('schw2', k, 0, .18, -.54, .1, 0, .38, -.82, .04, .06).C('schw2', k2, 0, .38, -.82, .07, 0, .6, -.9, .012, .02, .6);
    R.E('kopf', k, 0, .85, .06, .29, .25, .26, .06).E('kopf', k, 0, .775, .29, .17, .11, .14, .07).C2('kopf', '#fff0cf', .13, 1.04, .0, .055, .24, 1.3, -.12, .01, .025).C2('kopf', k2, .25, .86, -.04, .06, .43, .95, -.16, .012, .025, .5);
    R.C('kopf', k2, 0, 1.08, .06, .055, 0, 1.24, -.04, .01, .02).C('kopf', k2, 0, 1.0, -.14, .06, 0, 1.12, -.28, .01, .02).C('brust', k2, 0, .6, -.2, .06, 0, .68, -.34, .01, .02).C('schw1', k2, 0, .36, -.34, .05, 0, .46, -.46, .01, .02);
    R.C2('flL', d, .12, .56, -.2, .045, .5, .98, -.34, .025, .02, .7).C2('flL', k2, .16, .6, -.21, .05, .52, .82, -.35, .05, .06, .3).C2('flL', k2, .16, .58, -.21, .05, .5, .62, -.33, .025, .06, .3).C2('flL', k2, .3, .76, -.26, .06, .62, .74, -.38, .015, .05, .3);
    R.P(b, 0, .34, .24, .18, .24, .16, .14).P(b, 0, .72, .36, .14, .06, .16, .2);
    R.B2('kopf', 'auge', .145, .87, .15, .175, { yaw: .22, f: k2, stil: 'schlitz' }).B('kopf', 'schnauze', 0, .755, .13, .1, { form: 'strich', strich: '#2b1d2e' }).B2('kopf', 'rot', .22, .77, .1, .06, { yaw: .4 }); return R;
  },
  Daemmerhirsch() {
    const R = new Rezept({ gang: 'vier', h: .036, dicke: .014, gr: 1.55, schritt: 6, linie: '#140c26' }), k = '#3a2f63', m = '#6a55b0', g = '#ffcf6a', h = '#241c42';
    R.K('rumpf', 'wurzel', 0, .95, -.35).K('brust', 'rumpf', 0, 1.0, .2).K('kopf', 'brust', 0, 1.5, .5).K('ohrL', 'kopf', .14, 1.72, .46).K('beinVL', 'brust', .17, .85, .25).K('beinHL', 'rumpf', .18, .85, -.42).K('schw1', 'rumpf', 0, 1.05, -.65).K('schw2', 'schw1', 0, 1.1, -.85).K('schw3', 'schw2', 0, 1.0, -1.05);
    R.E('rumpf', k, 0, .97, -.32, .27, .28, .38, .1).E('brust', k, 0, 1.0, .16, .28, .32, .32, .15).C('brust', k, 0, 1.1, .3, .22, 0, 1.52, .5, .15, .1);
    for (const [x, y, z, a, b, c] of [[0, 1.2, .5, 0, .8, .66], [.12, 1.2, .44, .22, .84, .56], [-.12, 1.2, .44, -.22, .84, .56], [.17, 1.36, .34, .36, 1.05, .32], [-.17, 1.36, .34, -.36, 1.05, .32], [0, 1.45, .3, 0, 1.4, .02], [.1, 1.3, .2, .18, 1.2, -.05], [-.1, 1.3, .2, -.18, 1.2, -.05]]) R.C('brust', m, x, y, z, .13, a, b, c, .014, .06);
    R.E('kopf', k, 0, 1.6, .56, .19, .19, .21, .05).C('kopf', k, 0, 1.55, .68, .125, 0, 1.46, .92, .085, .06).C2('ohrL', k, .14, 1.72, .46, .06, .37, 1.8, .4, .02, .03, .5);
    R.C2('beinVL', k, .17, .9, .22, .13, .17, .45, .27, .068, .06).C2('beinVL', k, .17, .45, .27, .068, .17, .1, .25, .055, .03).C2('beinVL', h, .17, .09, .26, .07, .17, .04, .28, .085, .02);
    R.C2('beinHL', k, .17, .92, -.4, .17, .19, .48, -.52, .075, .06).C2('beinHL', k, .19, .48, -.52, .072, .19, .1, -.44, .055, .03).C2('beinHL', h, .19, .09, -.43, .07, .19, .04, -.41, .085, .02);
    R.C('schw1', m, 0, 1.06, -.62, .1, 0, 1.12, -.86, .13, .05).C('schw2', m, 0, 1.12, -.86, .13, 0, .85, -1.12, .015, .05);
    const z = (a, b) => R.C2('kopf', g, ...a, ...b, .02); z([.08, 1.74, .5, .045], [.3, 2.0, .42, .038]); z([.3, 2.0, .42, .038], [.42, 2.38, .44, .03]); z([.42, 2.38, .44, .03], [.32, 2.66, .5, .01]); z([.3, 2.0, .42, .036], [.58, 2.12, .5, .01]); z([.4, 2.28, .43, .032], [.68, 2.46, .46, .01]); z([.2, 1.88, .45, .034], [.22, 2.12, .62, .01]);
    R.M((f, x, y, zz, kn, ny) => { if (kn === 'kopf' && y > 1.8) mix(f, F('#ffe28a').multiplyScalar(1.35), .8); if (kn.startsWith('bein')) mix(f, F('#241c42'), 1 - sstep(.35, .7, y)); if ((kn === 'rumpf' || kn === 'brust') && ny > -.2) { const n = Math.sin(x * 27 + 1) * Math.sin(zz * 23) * Math.sin(y * 21); mix(f, F('#ffd98a').multiplyScalar(1.25), sstep(.55, .68, n)); } });
    R.B2('kopf', 'auge', .125, 1.625, .13, .125, { yaw: .42, f: '#ff5a7a', stil: 'boese', dreh: .1 }).B('kopf', 'zeichen', 0, 1.73, .13, .13, { f: '#ffcf6a' });
    return R;
  }
};

/* ---------- Bausteine für neue Monster ---------- */
const H = h => F(h), glueh = (h, s = 1.25) => F(h).multiplyScalar(s);
const kern = (R, y, kx) => R.K('rumpf', 'wurzel', 0, y, -.2).K('brust', 'rumpf', 0, y, .08).K('kopf', 'brust', ...kx);
const beine = (R, k, { x = .16, v = .18, h = -.26, y = .3, r = .09, f = k } = {}) => R.K('beinVL', 'brust', x, y, v).K('beinHL', 'rumpf', x, y, h)
  .C2('beinVL', k, x, y, v, r * 1.15, x, .09, v + .02, r, .05).E2('beinVL', f, x, .062, v + .05, r * 1.12, .062, r * 1.3, .03).C2('beinHL', k, x, y, h, r * 1.3, x, .09, h, r, .05).E2('beinHL', f, x, .062, h + .04, r * 1.12, .062, r * 1.3, .03);
const gesicht = (R, x, y, w, h, f, o = {}) => { R.B2('kopf', 'auge', x, y, w, h, { yaw: o.yaw ?? .15, f, stil: o.stil || '', lid: o.lid, dreh: o.dreh || 0 }); if (o.mund !== null) R.B('kopf', 'schnauze', 0, o.my ?? y - .1, o.mw || .12, o.mh || .09, { form: o.mund || 'strich', strich: o.strich || '#3a2430', f: o.nase }); if (!o.blass) R.B2('kopf', 'rot', o.rx ?? x * 1.75, o.ry ?? y - .09, .11, .07, { yaw: o.ryaw ?? .35 }); return R; };
const schwanz = (R, a, b, c) => R.K('schw1', 'rumpf', ...a).K('schw2', 'schw1', ...b).K('schw3', 'schw2', ...c);

Object.assign(REZ, {
  Brummsel() {
    const R = new Rezept({ gang: 'schweb', h: .026 }), k = '#ffd24a', d = '#5a3a2e', w = '#fff6dc';
    R.K('kopf', 'wurzel', 0, .6, 0).K('flL', 'kopf', .12, .92, -.14);
    R.E('kopf', k, 0, .58, -.06, .37, .34, .4, .06).E('kopf', k, 0, .66, .14, .33, .3, .27, .08); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; R.E('kopf', w, Math.sin(a) * .3, .6 + Math.cos(a) * .27, .06, .1, .1, .1, .05); }
    R.C('kopf', d, 0, .5, -.4, .08, 0, .44, -.62, .02, .04).C2('kopf', d, .09, .92, .16, .028, .19, 1.14, .26, .026, .03).E2('kopf', d, .195, 1.16, .27, .058, .058, .058, .02).E2('kopf', d, .16, .27, .12, .06, .05, .08, .03);
    R.C2('flL', '#e2f7ff', .12, .9, -.14, .05, .5, 1.16, -.26, .17, .04, .55).C2('flL', '#c4ecff', .14, .82, -.18, .05, .46, .82, -.34, .11, .04, .55);
    R.M((f, x, y, z, kn) => { if (kn === 'kopf' && z < -.02 && f[0] > .5 && f[2] < .4) mix(f, H(d), sstep(.1, .4, Math.sin(z * 24 + 1.2))); });
    return gesicht(R, .13, .7, .135, .165, '#7a4a1e', { my: .6 });
  },
  Kieselkroet() {
    const R = kern(new Rezept({ gang: 'vier', h: .028 }), .34, [0, .5, .42]), k = '#d6c08c', s = '#9a9184'; schwanz(R, [0, .3, -.45], [0, .28, -.55], [0, .27, -.62]); beine(R, k, { x: .25, v: .22, h: -.28, y: .24, r: .11 });
    R.E('rumpf', k, 0, .32, -.04, .34, .18, .42, .05).E('rumpf', s, 0, .46, -.08, .43, .36, .48, .04); for (const [x, y, z, q] of [[0, .82, -.06, .15], [.24, .68, .1, .13], [-.24, .7, .06, .14], [.22, .7, -.26, .14], [-.2, .68, -.3, .13], [.04, .7, -.42, .12], [0, .7, .26, .12]]) R.E('rumpf', mische(s, '#ffffff', .12), x, y, z, q, q * .75, q, .03);
    R.C('kopf', k, 0, .36, .3, .12, 0, .52, .46, .15, .06).E('kopf', k, 0, .6, .5, .23, .21, .21, .05).C('schw1', k, 0, .3, -.42, .06, 0, .27, -.62, .02, .04);
    R.M((f, x, y, z, kn, ny) => { if (kn === 'rumpf' && y > .5) mix(f, H('#7cba52'), sstep(.72, .85, ny + Math.sin(x * 13 + z * 9) * .16)); }); return gesicht(R, .1, .63, .11, .135, '#4a7a3a', { my: .53 });
  },
  Kaktusel() {
    const R = new Rezept({ gang: 'huepf', h: .026 }), k = '#5cb46c', st = '#fff2c4'; R.K('kopf', 'wurzel', 0, .3, 0).K('armL', 'kopf', .3, .5, 0).K('beinL', 'wurzel', .14, .1, 0);
    R.C('kopf', k, 0, .32, 0, .3, 0, .78, 0, .27, .05).E2('beinL', '#c98a52', .14, .07, .05, .11, .07, .15, .03).C2('armL', k, .26, .46, 0, .09, .46, .5, .02, .1, .04).C2('armL', k, .46, .5, .02, .1, .5, .74, .02, .09, .04);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .24 + (i % 9) * .085, r = .27; if (Math.cos(a) > .55 && y > .35 && y < .85) continue; R.C('kopf', st, Math.sin(a) * r, y, Math.cos(a) * r, .03, Math.sin(a) * (r + .1), y + .03, Math.cos(a) * (r + .1), .018, .006); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; R.E('kopf', '#ff8ab4', Math.sin(a) * .1, 1.09, Math.cos(a) * .1, .08, .045, .08, .01); } R.E('kopf', '#ffe27a', 0, 1.11, 0, .055, .05, .055, .01);
    R.M((f, x, y, z, kn) => { if (f[1] > f[0] * 1.4) mix(f, H('#3f9a5a'), sstep(.55, .85, Math.cos(Math.atan2(x, z) * 9)) * .7); }); return gesicht(R, .115, .66, .125, .155, '#c4562f', { mund: 'mund', my: .53, mw: .11 });
  },
  Lavaschneck() {
    const R = new Rezept({ gang: 'huepf', h: .027 }), k = '#ffb488', s = '#6a4048'; R.K('kopf', 'wurzel', 0, .3, .1);
    R.C('kopf', k, 0, .13, -.5, .06, 0, .15, .28, .17, .06).C('kopf', k, 0, .2, .28, .18, 0, .56, .36, .19, .08).E('kopf', k, 0, .62, .38, .235, .21, .2, .05).C2('kopf', k, .1, .78, .36, .045, .17, 1.02, .4, .04, .03).E2('kopf', '#ffd76a', .175, 1.04, .4, .06, .06, .06, .02);
    R.E('kopf', s, 0, .55, -.18, .3, .4, .42, .03); R.M((f, x, y, z, kn) => { if (z < .2 && y > .2 && f[0] < .3) { const a = Math.atan2(y - .55, z + .18), r = Math.hypot(y - .55, z + .18); const q = Math.sin(a + r * 21); mix(f, glueh('#ff6a2a', 1.4), sstep(.62, .8, q)); mix(f, glueh('#ffd24a', 1.4), sstep(.88, .97, q)); } });
    R.C('kopf', '#8a5058', .0, .9, -.2, .13, 0, 1.06, -.22, .1, .03).E('kopf', '#ff7a35', 0, 1.13, -.22, .075, .05, .075, .01); return gesicht(R, .11, .64, .12, .145, '#e2502a', { my: .53 });
  },
  Krabbold() {
    const R = new Rezept({ gang: 'zwei', h: .027, schritt: 13 }), k = '#ee6a5c', b = '#ffe4cc'; R.K('kopf', 'wurzel', 0, .38, 0).K('armL', 'kopf', .36, .42, .14).K('beinL', 'wurzel', .26, .24, 0);
    R.E('kopf', k, 0, .42, 0, .44, .29, .33, .05).E('kopf', b, 0, .32, .06, .36, .2, .29, .04); for (const z of [-.16, 0, .16]) R.C2('beinL', k, .28, .28, z, .06, .5, .24, z * 1.3, .055, .03).C2('beinL', k, .5, .24, z * 1.3, .05, .56, .04, z * 1.5, .03, .02);
    R.C2('armL', k, .36, .44, .14, .07, .56, .5, .3, .07, .03).E2('armL', k, .62, .62, .34, .17, .16, .13, .03).C2('armL', k, .6, .7, .36, .09, .53, .9, .38, .03, .02).C2('armL', mische(k, '#ffffff', .2), .7, .68, .36, .08, .73, .88, .38, .03, .02);
    R.C2('kopf', k, .13, .64, .14, .05, .15, .76, .18, .05, .03).C2('kopf', '#c94a46', .24, .62, -.1, .05, .3, .78, -.16, .012, .02).P2('#ffd0a8', .22, .6, -.06, .07, .05, .07, .2); return gesicht(R, .14, .5, .135, .165, '#2f7fb8', { my: .37, mund: 'mund', yaw: .2 });
  },
  Perlotter() {
    const R = kern(new Rezept({ gang: 'vier', h: .026 }), .34, [0, .62, .26]), k = '#9a7050', b = '#f6e4c8'; schwanz(R, [0, .32, -.46], [0, .28, -.7], [0, .26, -.92]); beine(R, k, { x: .15, v: .16, h: -.28, y: .24, r: .08 });
    R.C('rumpf', k, 0, .33, -.36, .2, 0, .34, .1, .2, .08).C('brust', k, 0, .36, .12, .19, 0, .66, .24, .16, .08).E('kopf', k, 0, .78, .28, .28, .23, .235, .05).E2('kopf', b, .075, .7, .47, .1, .075, .07, .04).E2('kopf', k, .21, .93, .2, .075, .07, .05, .03);
    R.C('schw1', k, 0, .34, -.44, .14, 0, .28, -.72, .11, .06).C('schw2', k, 0, .28, -.72, .11, 0, .26, -.92, .08, .06).C('schw3', '#4fc7d8', 0, .26, -.92, .08, 0, .32, -1.1, .1, .04, .6).P(b, 0, .4, .3, .14, .26, .15, .2).E('kopf', '#eafcff', 0, .98, .37, .075, .075, .06, .01);
    for (const s of [1, -1]) for (let i = 0; i < 2; i++) R.haare.push({ k: 'kopf', a: [s * .12, .71 - i * .02, .52], b: [s * .36, .74 - i * .07, .46] }); return gesicht(R, .115, .81, .12, .14, '#3a5a9a', { mund: 'nase', nase: '#5a3a3a', my: .705 });
  },
  Seepony() {
    const R = new Rezept({ gang: 'schweb', h: .026, linie: '#1f3f5e' }), k = '#58cfc8', m = '#ff9ec4'; R.K('kopf', 'wurzel', 0, .72, .06).K('flL', 'wurzel', .16, .56, -.1);
    R.C('wurzel', k, 0, .56, 0, .24, 0, .3, -.12, .17, .08).C('wurzel', k, 0, .3, -.12, .16, 0, .1, .02, .1, .06).C('wurzel', k, 0, .1, .02, .1, 0, .2, .2, .05, .05).C('kopf', k, 0, .6, .04, .19, 0, .9, .12, .17, .08).E('kopf', k, 0, .98, .16, .25, .22, .22, .05).C('kopf', k, 0, .92, .32, .13, 0, .87, .48, .1, .05).C2('kopf', k, .16, 1.14, .08, .06, .22, 1.32, .02, .015, .03);
    for (const [y, z, a, b] of [[1.18, .1, 1.36, -.04], [1.08, -.06, 1.18, -.26], [.92, -.1, .96, -.32], [.74, -.16, .74, -.36]]) R.C('kopf', m, 0, y, z, .08, 0, a, b, .02, .05, .7); R.C2('flL', '#bff4ff', .18, .56, -.06, .05, .5, .74, -.2, .06, .04, .55).C2('flL', m, .18, .5, -.08, .05, .46, .5, -.22, .03, .04, .55);
    R.P('#fff2d8', 0, .46, .2, .14, .26, .16, .2).E('kopf', '#ffe27a', 0, 1.17, .28, .05, .05, .04, .01); return gesicht(R, .12, 1.0, .12, .15, '#5a4ad0', { yaw: .3, my: .87, rx: .2, ry: .9 });
  },
  Papagallo() {
    const R = new Rezept({ gang: 'schweb', h: .026 }), k = '#e8483f', b = '#2f7fd8', g = '#ffcb3a'; R.K('kopf', 'wurzel', 0, .54, 0).K('flL', 'kopf', .28, .62, 0);
    R.E('kopf', k, 0, .5, -.02, .29, .34, .27, .06).E('kopf', k, 0, .82, .06, .28, .25, .25, .08).E2('kopf', '#fff6ea', .13, .82, .2, .14, .14, .12, .03).C('kopf', '#3a2a36', 0, .82, .3, .085, 0, .68, .41, .03, .02).C('kopf', '#f2b24a', 0, .87, .31, .06, 0, .8, .42, .03, .02);
    for (const [x, y, z] of [[0, 1.3, -.04], [.09, 1.24, -.12], [-.09, 1.24, -.12]]) R.C('kopf', x ? g : k, x * .4, 1.02, .02, .06, x, y, z, .02, .03); R.C2('flL', k, .24, .64, 0, .1, .5, .62, -.06, .1, .04, .6).C2('flL', g, .42, .6, -.05, .09, .68, .5, -.12, .06, .04, .6).C2('flL', b, .5, .56, -.08, .09, .82, .34, -.18, .025, .04, .6).C2('flL', b, .36, .5, -.06, .09, .6, .24, -.16, .025, .04, .6);
    R.C2('kopf', b, .05, .3, -.2, .07, .1, .02, -.52, .03, .03).C('kopf', g, 0, .3, -.22, .07, 0, -.04, -.6, .025, .03).C2('kopf', '#8a6a5a', .1, .2, .06, .035, .11, .08, .12, .035, .02).P('#ffd9a0', 0, .44, .24, .17, .2, .14, .2); return gesicht(R, .125, .85, .12, .14, '#3a2a36', { mund: null, yaw: .25, ry: .72 });
  },
  Frostwelpe() {
    const R = tier({ tier: 'Hund', ohr: 'spitz', grund: '#8fc4ea', abz: '#4a78b8', muster: 'point', maske: .72, bauch: '#ffffff', auge: '#5ae0ff', nase: '#2f3f6a', fell: 'lang', band: '#dff6ff' }); R.kugeln = [];
    R.C('rumpf', '#dff8ff', 0, .6, -.1, .07, 0, .84, -.2, .012, .02).C('rumpf', '#c4f0ff', 0, .56, -.28, .06, 0, .76, -.4, .012, .02).C('brust', '#dff8ff', 0, .64, .04, .06, 0, .82, -.02, .012, .02).P('#ffffff', 0, .76, .55, .13, .09, .16, .3, 'kopf').P2('#ffffff', .13, .99, .47, .045, .035, .1, .2, 'kopf').E('kopf', '#dff8ff', 0, 1.06, .42, .04, .07, .03, .01); return R;
  },
  Pingulin() {
    const R = new Rezept({ gang: 'zwei', h: .026, schritt: 11 }), k = '#4a6fb0', w = '#ffffff', g = '#ffb23a'; R.K('kopf', 'wurzel', 0, .4, 0).K('armL', 'kopf', .3, .56, 0).K('beinL', 'wurzel', .13, .1, .02);
    R.E('kopf', k, 0, .42, 0, .33, .37, .3, .06).E('kopf', k, 0, .8, .02, .31, .27, .27, .08).C2('armL', k, .28, .58, 0, .08, .44, .28, .03, .05, .04, .6).E2('beinL', g, .13, .06, .08, .1, .055, .16, .02).C('kopf', g, 0, .74, .27, .065, 0, .7, .38, .025, .02).P2(w, .12, .8, .25, .15, .15, .16, .1).P(w, 0, .36, .26, .23, .28, .2, .1);
    R.C('kopf', '#e8f8ff', 0, 1.02, .02, .06, 0, 1.24, -.05, .012, .02).C2('kopf', '#bfeaff', .1, 1.0, .02, .055, .17, 1.18, -.05, .012, .02); return gesicht(R, .12, .82, .13, .155, '#3aa8e0', { mund: null, ry: .69 });
  },
  Schneehops() {
    const R = tier({ tier: 'Hase', grund: '#eef6ff', abz: '#a8cdf0', muster: 'uni', bauch: '#ffffff', auge: '#e2608a', nase: '#f09ab0', fell: 'lang' }); R.kugeln = []; R.C2('brust', '#8fdcff', .02, .62, .22, .06, .2, .52, .34, .05, .02).C('brust', '#58b8f0', .1, .56, .34, .05, .16, .34, .42, .05, .02).M((f, x, y, z, k) => { if (k.startsWith('ohr')) mix(f, H('#8fc4f0'), sstep(1.34, 1.42, y)); if (k.startsWith('bein')) mix(f, H('#c0def8'), 1 - sstep(.1, .16, y)); }); return R;
  },
  Mammulin() {
    const R = kern(new Rezept({ gang: 'vier', h: .029, schritt: 8 }), .46, [0, .68, .3]), k = '#a87a58', h = '#c89a6e'; schwanz(R, [0, .5, -.5], [0, .42, -.58], [0, .34, -.62]); beine(R, k, { x: .2, v: .16, h: -.28, y: .34, r: .125, f: '#8a6248' });
    R.E('rumpf', k, 0, .52, -.18, .36, .33, .38, .08).E('brust', k, 0, .54, .1, .34, .32, .28, .1); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R.C(Math.cos(a) > 0 ? 'brust' : 'rumpf', h, Math.sin(a) * .3, .46, Math.cos(a) * .36 - .06, .09, Math.sin(a) * .37, .2, Math.cos(a) * .42 - .06, .025, .05); }
    R.E('kopf', k, 0, .84, .34, .3, .29, .27, .06).E('kopf', h, 0, 1.08, .3, .2, .13, .19, .05).C('kopf', h, .04, 1.16, .34, .07, .12, 1.3, .4, .015, .04).C('kopf', h, -.05, 1.16, .32, .07, -.1, 1.27, .38, .015, .04); R.K('ohrL', 'kopf', .27, .92, .26).E2('ohrL', k, .37, .86, .24, .15, .17, .055, .04).P2('#e2a890', .38, .86, .3, .09, .11, .05, .2, 'ohr');
    R.C('kopf', k, 0, .76, .56, .11, 0, .52, .72, .085, .05).C('kopf', k, 0, .52, .72, .085, 0, .42, .92, .07, .04).C2('kopf', '#fff6e2', .12, .7, .54, .045, .17, .58, .76, .035, .02).C2('kopf', '#fff6e2', .17, .58, .76, .035, .15, .66, .92, .012, .02); return gesicht(R, .145, .9, .12, .145, '#4a7ac0', { mund: null, yaw: .22, rx: .22, ry: .8 });
  },
  Sternling() {
    const R = new Rezept({ gang: 'schweb', h: .026, linie: '#5a3f1a' }), k = '#ffe066', k2 = '#ffb84a'; R.K('kopf', 'wurzel', 0, .62, 0); R.E('kopf', k, 0, .62, 0, .28, .27, .21, .06);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, x = Math.sin(a), y = Math.cos(a); R.K('ar' + i, 'kopf', x * .22, .62 + y * .22, 0).C('ar' + i, k, x * .16, .62 + y * .16, 0, .19, x * .5, .62 + y * .5, 0, .05, .08, .8); }
    R.E('kopf', k2, .32, 1.12, -.1, .06, .06, .06, .01).E('kopf', '#ffffff', -.36, .98, -.14, .045, .045, .045, .01); R.M((f, x, y, z) => { const r = Math.hypot(x, y - .62); mix(f, glueh(k2, 1.1), sstep(.34, .52, r) * .8); }); return gesicht(R, .105, .65, .125, .155, '#7a4ad0', { my: .54, mund: 'mund', mw: .1, rx: .2 });
  },
  Nebelgeist() {
    const R = new Rezept({ gang: 'schweb', h: .027, linie: '#3a2f63' }), k = '#d8ccf6', d = '#8f7ad6'; R.K('kopf', 'wurzel', 0, .6, 0).K('flL', 'kopf', .3, .62, .06); R.E('kopf', k, 0, .74, 0, .34, .33, .31, .06).C('kopf', k, 0, .6, 0, .32, 0, .36, -.05, .27, .08);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3, x = Math.sin(a) * .22, z = Math.cos(a) * .2 - .04; R.K('ar' + i, 'kopf', x, .34, z).C('ar' + i, k, x, .36, z, .12, x * 1.2, .08 + (i % 2) * .08, z * 1.3, .03, .05); } R.C('kopf', k, 0, 1.02, -.02, .14, .1, 1.26, -.12, .025, .06).C2('flL', k, .28, .6, .08, .08, .46, .54, .22, .07, .04);
    R.M((f, x, y) => { mix(f, H(d), sstep(.42, .1, y) * .85); }); return gesicht(R, .125, .76, .15, .18, '#ff7ab8', { mund: 'mund', my: .58, mw: .13, mh: .11 });
  },
  Runengolem() {
    const R = new Rezept({ gang: 'zwei', h: .03, schritt: 7, gr: 1.05 }), k = '#7f8fae', h = '#9aaac8', d = '#5f6c8c'; R.K('brust', 'wurzel', 0, .46, 0).K('kopf', 'brust', 0, .86, .06).K('armL', 'brust', .4, .74, 0).K('beinL', 'wurzel', .18, .24, 0);
    R.E('brust', k, 0, .6, 0, .37, .31, .28, .03).E('brust', h, 0, .76, -.02, .4, .17, .27, .03).E2('brust', d, .18, .4, .02, .17, .13, .2, .03).C2('beinL', d, .18, .28, 0, .11, .2, .1, .02, .12, .02).E2('beinL', k, .2, .07, .05, .15, .07, .19, .02).E2('armL', h, .47, .74, 0, .17, .16, .17, .02).C2('armL', d, .5, .64, .02, .09, .54, .46, .06, .09, .02).E2('armL', k, .56, .34, .08, .17, .19, .17, .02);
    R.E('kopf', k, 0, 1.0, .08, .25, .21, .21, .03).E('kopf', h, 0, 1.13, .06, .24, .1, .2, .02).E('brust', '#6fd0ff', 0, .66, .26, .09, .1, .06, .01); R.M((f, x, y, z, kn, ny) => { const g = glueh('#7fe8ff', 1.3), q = kn.startsWith('arm') ? sstep(.75, .9, Math.sin(y * 34) * Math.cos(z * 8)) * sstep(.02, .06, z) : 0; mix(f, g, q); if (ny > .6 && y > .7) mix(f, H('#7cc06a'), sstep(.1, .5, Math.sin(x * 15 + 1) * Math.sin(z * 14)) * .9); }); return gesicht(R, .1, .99, .11, .13, '#7fe8ff', { mund: null, blass: 1 });
  },
  Mondmotte() {
    const R = new Rezept({ gang: 'schweb', h: .026, linie: '#241c42' }), k = '#c4b6f4', w = '#6f5cc8', g = '#ffe28a'; R.K('kopf', 'wurzel', 0, .62, .04).K('flL', 'kopf', .12, .68, -.1); R.E('kopf', k, 0, .8, .1, .26, .235, .235, .05).C('kopf', k, 0, .62, .04, .19, 0, .32, -.08, .1, .07); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; R.E('kopf', '#fff6ea', Math.sin(a) * .2, .6, Math.cos(a) * .18 + .04, .095, .085, .095, .04); }
    R.C2('kopf', w, .08, .98, .16, .03, .17, 1.2, .24, .03, .02).C2('kopf', w, .17, 1.2, .24, .03, .3, 1.28, .22, .028, .02).C2('kopf', w, .12, 1.1, .2, .028, .24, 1.12, .22, .026, .02); R.C2('flL', w, .12, .72, -.1, .07, .62, 1.1, -.24, .22, .06, .55).C2('flL', w, .12, .58, -.12, .07, .5, .36, -.24, .17, .06, .55);
    R.M((f, x, y, z, kn) => { if (kn.startsWith('fl')) { const a = Math.abs(x), r = Math.hypot(a - .6, y - 1.08), q = Math.hypot(a - .5, y - .38); mix(f, H('#a48cf0'), sstep(.2, .19, r) + sstep(.15, .14, q)); mix(f, glueh(g, 1.2), sstep(.115, .1, r) * (1 - sstep(.07, .08, Math.hypot(a - .64, y - 1.12))) + sstep(.08, .065, q)); } }); return gesicht(R, .11, .82, .14, .17, '#ff9a4a', { my: .7 });
  },
  Kristallkitz() { return hirschchen({ k: '#f2c9a0', b: '#fffaf0', geweih: '#a8f0ff', huf: '#8a7ad0', auge: '#58b8f0', art: 'kristall' }); },
  Bluetenhirsch() { return hirschchen({ k: '#c8dc8a', b: '#fffbe6', geweih: '#8a6a44', huf: '#7a5a3c', auge: '#e2608a', art: 'bluete', gr: 1.15 }); },
  Phoenixkueken() {
    const R = new Rezept({ gang: 'schweb', h: .026 }), k = '#ff9a3a', r = '#ff5a2a', g = '#ffe26a'; R.K('kopf', 'wurzel', 0, .54, 0).K('flL', 'kopf', .24, .56, 0); R.E('kopf', k, 0, .5, -.02, .31, .31, .29, .06).E('kopf', k, 0, .8, .06, .28, .25, .25, .08).C('kopf', '#f2b84a', 0, .76, .28, .055, 0, .72, .4, .02, .02);
    for (const [x, y, z, c] of [[0, 1.42, -.08, g], [.13, 1.3, -.12, r], [-.13, 1.3, -.12, r]]) R.C('kopf', c, x * .5, 1.0, .02, .075, x, y, z, .015, .03); R.C2('flL', r, .22, .6, 0, .1, .54, .78, -.1, .08, .05, .6).C2('flL', g, .4, .7, -.06, .08, .76, .92, -.2, .015, .04, .6).C2('flL', k, .34, .58, -.06, .08, .68, .56, -.2, .015, .04, .6);
    for (const [x, y, z, c] of [[0, .5, -.95, g], [.2, .34, -.86, r], [-.2, .34, -.86, r]]) R.C('kopf', c, x * .3, .4, -.24, .09, x, y, z, .015, .05); R.P('#fff0c0', 0, .44, .26, .2, .22, .15, .2).C2('kopf', '#c97a3a', .1, .2, .06, .035, .11, .06, .12, .035, .02); return gesicht(R, .12, .83, .13, .155, '#d03a2a', { mund: null, yaw: .2, ry: .7 });
  },
  Wellenschlange() {
    const R = new Rezept({ gang: 'schweb', h: .028, tief: 1, linie: '#1a3560', gr: 1.05 }), k = '#3fa6d8', b = '#e6f8ff', m = '#1f6fb8'; R.K('kopf', 'wurzel', 0, .7, .14).K('ar0', 'wurzel', 0, .22, -.5).K('flL', 'kopf', .18, 1.06, .1);
    const P = [[0, .16, -.9, .06], [.2, .16, -.62, .13], [.06, .18, -.32, .19], [-.18, .18, -.08, .2], [-.02, .24, .18, .2], [0, .6, .12, .18], [0, .92, .16, .18]]; for (let i = 0; i < 6; i++) R.C(i < 2 ? 'ar0' : i < 4 ? 'wurzel' : 'kopf', k, ...P[i], ...P[i + 1], .08); R.E('kopf', k, 0, 1.06, .2, .26, .22, .235, .05).E('kopf', k, 0, .99, .4, .15, .1, .12, .06);
    for (const [y, z, a, c] of [[1.24, .1, 1.46, -.04], [1.02, -.02, 1.12, -.22], [.76, -.04, .82, -.24], [.4, -.02, .42, -.02]]) R.C('kopf', m, 0, y, z, .07, 0, a, c, .015, .04, .6); R.C2('flL', '#8fe0ff', .2, 1.08, .1, .05, .5, 1.24, -.04, .03, .03, .55).C2('flL', m, .2, 1.02, .08, .05, .46, .98, -.08, .02, .03, .55).C('ar0', '#8fe0ff', 0, .16, -.88, .06, .16, .3, -1.08, .02, .03, .6).C('ar0', '#8fe0ff', 0, .16, -.88, .06, -.16, .3, -1.08, .02, .03, .6);
    R.P(b, 0, .56, .3, .11, .42, .12, .2).P(b, 0, .93, .46, .13, .07, .14, .2); return gesicht(R, .13, 1.08, .13, .15, '#ffcf4a', { yaw: .25, my: .975, stil: 'schlitz' });
  },
  Greifling() {
    const R = kern(new Rezept({ gang: 'vier', h: .026 }), .44, [0, .78, .22]), k = '#e6b86a', w = '#fff6e6', br = '#a8703a'; schwanz(R, [0, .46, -.44], [0, .58, -.66], [0, .82, -.74]); beine(R, k, { x: .15, v: .16, h: -.28, y: .34, r: .085, f: '#ffcb4a' }); R.K('flL', 'brust', .14, .6, -.02);
    R.E('rumpf', k, 0, .43, -.22, .22, .22, .26, .08).E('brust', w, 0, .48, .08, .24, .25, .23, .08).C('brust', w, 0, .54, .12, .18, 0, .8, .22, .16, .08).E('kopf', w, 0, .94, .24, .28, .25, .25, .05).C('kopf', '#ffb83a', 0, .88, .46, .08, 0, .76, .58, .025, .03).C2('kopf', br, .15, 1.1, .16, .08, .27, 1.34, .06, .015, .04).C2('kopf', w, .22, .84, .16, .08, .38, .7, .08, .015, .04);
    R.C('schw1', k, 0, .46, -.42, .06, 0, .58, -.68, .05, .04).C('schw2', k, 0, .58, -.68, .05, 0, .82, -.74, .045, .04).E('schw3', br, 0, .92, -.74, .09, .13, .09, .04); R.C2('flL', br, .14, .6, -.02, .07, .5, .94, -.16, .08, .05, .55).C2('flL', '#d89a4a', .3, .76, -.08, .08, .7, .84, -.24, .02, .04, .55).C2('flL', w, .24, .66, -.06, .08, .6, .62, -.24, .02, .04, .55); return gesicht(R, .13, .97, .14, .155, '#d98a1f', { mund: null, yaw: .22, stil: 'schlitz', ry: .86 });
  },
  Zwillingsfuchs(m) {
    const a = m?.f1 || '#8fc4ea', b = m?.f2 || '#ff9a5a', R = tier({ tier: 'Katze', grund: '#fff6e2', abz: a, muster: 'uni', bauch: '#ffffff', auge: '#ffb52a', nase: '#5a3a40', fell: 'lang' }); R.kugeln = [{ k: 'brust', p: [0, .55, .38], r: .05, c: '#ffd76a' }];
    R.prims = R.prims.filter(p => !p.bn.startsWith('schw')); for (const [s, c] of [[1, a], [-1, b]]) R.C('schw1', '#fff6e2', s * .04, .44, -.42, .08, s * .2, .6, -.66, .13, .05).C('schw2', c, s * .2, .6, -.66, .13, s * .36, .94, -.8, .17, .07).C('schw3', c, s * .36, .94, -.8, .17, s * .3, 1.4, -.74, .02, .07);
    R.M((f, x, y, z, k) => { const c = H(x > 0 ? a : b); if (k.startsWith('ohr')) mix(f, c, sstep(1.08, 1.16, y)); if (k.startsWith('bein')) mix(f, c, 1 - sstep(.12, .22, y)); if (k === 'schw3') mix(f, glueh('#ffffff', 1.1), sstep(1.12, 1.3, y)); }); R.B('kopf', 'zeichen', 0, 1.0, .1, .1, { f: '#ffcf4a' }); return R;
  },
  Glutpanzer() {
    const R = kern(new Rezept({ gang: 'vier', h: .036, dicke: .014, gr: 2.1, schritt: 6, linie: '#2a1018' }), .44, [0, .56, .56]), k = '#c4704a', s = '#5a3038'; schwanz(R, [0, .34, -.62], [0, .26, -.86], [0, .24, -1.08]); beine(R, k, { x: .36, v: .28, h: -.34, y: .32, r: .16, f: '#7a4038' });
    R.E('rumpf', k, 0, .4, -.05, .46, .26, .56, .05).E('rumpf', s, 0, .62, -.1, .56, .46, .62, .05); for (const [x, y, z, q] of [[0, 1.06, -.1, .2], [.3, .92, .1, .17], [-.3, .92, .1, .17], [.3, .92, -.34, .17], [-.3, .92, -.34, .17], [0, .92, .32, .16], [0, .9, -.54, .16]]) R.C('rumpf', '#7a4448', x, y - .1, z, q, x * 1.25, y + .22, z * 1.2, q * .28, .04);
    R.E('kopf', k, 0, .68, .66, .27, .24, .27, .06).C('kopf', '#ffe0b0', 0, .72, .9, .07, 0, .98, 1.02, .015, .02).C2('kopf', '#ffe0b0', .2, .84, .6, .06, .4, 1.02, .66, .015, .02).C('kopf', k, 0, .6, .8, .17, 0, .57, .9, .13, .05).C('schw1', k, 0, .34, -.6, .17, 0, .24, -1.08, .06, .06).E('schw3', s, 0, .26, -1.14, .15, .14, .15, .03);
    R.M((f, x, y, z, kn) => { if (kn === 'rumpf' && y > .45) { const n = Math.abs(Math.sin(x * 9 + Math.sin(z * 7)) * Math.cos(z * 8 + Math.sin(x * 6))); mix(f, glueh('#ff5a1f', 1.5), sstep(.13, .06, n)); mix(f, glueh('#ffd24a', 1.5), sstep(.05, .02, n)); } }); R.B2('kopf', 'auge', .13, .74, .14, .13, { yaw: .35, f: '#ffb52a', stil: 'boese', dreh: .1 }); return R;
  },
  Korallkrake() {
    const R = new Rezept({ gang: 'schweb', h: .037, dicke: .014, gr: 2.0, tief: 1, linie: '#2a1040' }), k = '#c44a8a', h = '#ff9ab0', ko = '#ffb06a'; R.K('kopf', 'wurzel', 0, .7, 0); R.E('kopf', k, 0, 1.0, -.08, .46, .48, .44, .08).E('kopf', k, 0, .62, .06, .38, .3, .36, .1);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, x = Math.sin(a), z = Math.cos(a); R.K('ar' + i, 'wurzel', x * .3, .42, z * .3).C('ar' + i, k, x * .26, .46, z * .26, .15, x * .62, .16, z * .62, .12, .06).C('ar' + i, k, x * .62, .16, z * .62, .12, x * .98, .1, z * .98, .08, .05).C('ar' + i, h, x * .98, .1, z * .98, .08, x * 1.12 + z * .1, .34, z * 1.12 - x * .1, .025, .04); }
    for (const [x, y, z, a, b, c] of [[.2, 1.38, 0, .4, 1.74, .04], [.32, 1.58, .02, .56, 1.66, .06], [-.2, 1.38, 0, -.36, 1.78, 0], [-.3, 1.6, 0, -.54, 1.62, .06], [0, 1.44, -.1, .04, 1.86, -.14]]) R.C('kopf', ko, x, y, z, .07, a, b, c, .035, .03); R.M((f, x, y, z, kn) => { if (kn === 'kopf' && f[1] < .2) mix(f, H(h), sstep(.8, .95, Math.sin(x * 12) * Math.sin(y * 13 + 1) * Math.sin(z * 11 + 1) + .3)); });
    R.B2('kopf', 'auge', .18, .86, .21, .2, { yaw: .22, f: '#ffe04a', stil: 'boese', dreh: .08 }).B('kopf', 'schnauze', 0, .62, .18, .13, { form: 'strich', strich: '#4a1030' }); return R;
  },
  Frostmaehne() {
    const R = kern(new Rezept({ gang: 'vier', h: .036, dicke: .014, gr: 1.75, schritt: 6, linie: '#1a2a4e' }), .66, [0, 1.06, .42]), k = '#c8dcf4', m = '#5a9ce0', e = '#dffaff'; schwanz(R, [0, .74, -.56], [0, .9, -.84], [0, 1.14, -.96]); beine(R, k, { x: .22, v: .26, h: -.36, y: .5, r: .125, f: '#8fb8e8' });
    R.E('rumpf', k, 0, .68, -.28, .3, .29, .36, .1).E('brust', k, 0, .74, .14, .33, .35, .32, .12).C('brust', k, 0, .84, .26, .24, 0, 1.1, .4, .2, .08); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, x = Math.sin(a), y = Math.cos(a); R.C('kopf', i % 2 ? m : '#8fc8f8', x * .26, 1.16 + y * .24, .3, .15, x * .6, 1.14 + y * .56, .1, .02, .05); } for (const [x, y, z, a, b, c] of [[0, .9, .42, 0, .5, .56], [.2, .94, .34, .3, .52, .42], [-.2, .94, .34, -.3, .52, .42]]) R.C('brust', m, x, y, z, .16, a, b, c, .02, .06);
    R.E('kopf', k, 0, 1.2, .5, .28, .26, .25, .05).E('kopf', '#ffffff', 0, 1.1, .7, .15, .11, .1, .05).C('kopf', e, 0, 1.4, .5, .08, 0, 1.86, .42, .012, .02).C2('kopf', e, .16, 1.38, .44, .07, .36, 1.7, .34, .012, .02).C2('rumpf', e, .16, .92, -.3, .08, .34, 1.3, -.46, .012, .03).C('schw1', k, 0, .74, -.54, .07, 0, .9, -.84, .06, .05).C('schw2', k, 0, .9, -.84, .06, 0, 1.14, -.96, .055, .05).E('schw3', m, 0, 1.28, -.96, .13, .19, .13, .04);
    R.B2('kopf', 'auge', .125, 1.24, .14, .13, { yaw: .25, f: '#6fe0ff', stil: 'boese', dreh: .1 }).B('kopf', 'schnauze', 0, 1.11, .17, .13, { f: '#3a5a9a', strich: '#1a2a4e' }); return R;
  },
  Umbraxis() {
    const R = REZ.Jungdrache({ f1: '#3a2a68', f2: '#c43a78' }); R.gr = 2.9; R.dicke = .013; R.h = .032; R.linie = '#0c0618'; R.bilder = []; R.schritt = 6;
    R.C2('kopf', '#ffcf6a', .1, 1.06, .08, .05, .34, 1.5, .02, .012, .02).C2('kopf', '#ffcf6a', .2, 1.24, .05, .035, .44, 1.28, .12, .01, .02).C2('brust', '#6a4ab8', .2, .6, .06, .1, .38, .78, -.02, .015, .04).C2('flL', '#c43a78', .3, .8, -.28, .05, .78, 1.2, -.46, .012, .04, .6).C2('flL', '#3a2a68', .3, .74, -.28, .06, .86, .9, -.5, .012, .04, .6).E('brust', '#ff6aa8', 0, .48, .2, .09, .1, .07, .01);
    R.M((f, x, y, z, k, ny) => { const n = Math.sin(x * 31 + 1) * Math.sin(z * 29) * Math.sin(y * 27); if (ny > -.3) mix(f, glueh('#ffd9f0', 1.4), sstep(.62, .74, n)); }); R.B2('kopf', 'auge', .145, .89, .16, .15, { yaw: .24, f: '#ff4a8a', stil: 'boese', dreh: .12 }).B('kopf', 'schnauze', 0, .755, .13, .1, { form: 'strich', strich: '#0c0618' }).B('kopf', 'zeichen', 0, 1.0, .12, .12, { f: '#ff9ad0' }); return R;
  }
});
function hirschchen({ k, b, geweih, huf, auge, art, gr = 1 }) {
  const R = kern(new Rezept({ gang: 'vier', h: .026, gr }), .56, [0, .84, .26]); schwanz(R, [0, .62, -.42], [0, .66, -.5], [0, .7, -.56]); beine(R, k, { x: .12, v: .14, h: -.28, y: .46, r: .062, f: huf }); R.K('ohrL', 'kopf', .2, 1.08, .2);
  R.E('rumpf', k, 0, .56, -.2, .2, .2, .27, .08).E('brust', k, 0, .58, .08, .2, .21, .2, .1).C('brust', k, 0, .64, .14, .13, 0, .9, .24, .13, .08).E('kopf', k, 0, 1.0, .28, .26, .235, .235, .05).E('kopf', b, 0, .9, .48, .1, .08, .09, .05).C2('ohrL', k, .2, 1.06, .2, .07, .42, 1.16, .12, .025, .04, .6).P(b, 0, .56, .26, .13, .2, .14, .2).E('schw1', b, 0, .68, -.46, .08, .1, .07, .04);
  const z = (p, q) => R.C2('kopf', geweih, ...p, ...q, .015); z([.09, 1.18, .24, .036], [.19, 1.42, .18, .03]); z([.19, 1.42, .18, .03], [.16, 1.68, .2, .016]); z([.17, 1.36, .19, .028], [.34, 1.52, .22, .016]);
  if (art === 'bluete') { for (const [x, y, q] of [[.17, 1.68, .075], [.35, 1.54, .07], [.2, 1.44, .06]]) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; R.E2('kopf', '#ff9ec4', x + Math.sin(a) * q * .7, y + Math.cos(a) * q * .7, .22, q * .55, q * .55, .035, .008); } R.E('kopf', '#8fdc5c', 0, 1.22, .26, .12, .045, .1, .02).C('brust', '#8fdc5c', 0, .74, .2, .1, 0, .58, .3, .06, .03); }
  R.M((f, x, y, zz, kn, ny) => { if ((kn === 'rumpf' || kn === 'brust') && ny > 0) mix(f, H(art === 'kristall' ? '#dff8ff' : '#fffbe0'), sstep(.55, .7, Math.sin(x * 24 + 1) * Math.sin(zz * 21 + .5))); if (y > 1.24 && f[2] > .7) mix(f, glueh('#d0fbff', 1.2), .5); }); return gesicht(R, .12, 1.02, .13, .16, auge, { mund: 'nase', nase: '#7a4a44', my: .9, yaw: .2 });
}
PB.figurVon = m => {
  const A = PB.ARTEN[m.art];
  const mit = f => { f.art = m.art; return f; }; if (A.tier) { const r = { ...m.rezept, aspekt: m.aspekt || null, ...(m.band && PB.BAENDER[m.band] ? { band: PB.BAENDER[m.band].f } : {}) }; return mit(new PB.Figur(tier(r), JSON.stringify(r))); }
  const R = REZ[m.art](m); return mit(new PB.Figur(PB.finster ? PB.finster(R, m.art) : R, m.art + (m.f1 || '') + (m.f2 || '')).schiller(m.glanz));
};
PB.mensch = av => { const f = new PB.Figur(PB.menschRezept(av), 'mensch' + JSON.stringify(av || {})); f.leute = 1; return f; };
PB.REZ = REZ; PB.rz = { H, glueh, kern, beine, gesicht, schwanz, hirschchen, tier, mix, mische };
})();
