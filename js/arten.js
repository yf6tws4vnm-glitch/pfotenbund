/* Pfotenbund – Rezepte aller Figuren, Monsterarten, Fähigkeiten */
(() => {
'use strict';
const PB = window.PB, { F, Rezept, sstep, lerp } = PB;
const mix = (f, c, w) => { f[0] = lerp(f[0], c.r, w); f[1] = lerp(f[1], c.g, w); f[2] = lerp(f[2], c.b, w); };
const dunkel = h => { const c = F(h); return c.r * .3 + c.g * .6 + c.b * .1 < .09; };
const mische = PB.mische = (a, b, t) => '#' + F(a).lerp(F(b), t).getHexString();

PB.ELEMENTE = {
  Licht: { f: '#ffd76a', i: '✦' }, Schatten: { f: '#9a6cf0', i: '☾' }, Feuer: { f: '#ff7a45', i: '▲' },
  Natur: { f: '#6fcf5b', i: '❀' }, Wasser: { f: '#4fb4ff', i: '●' }, Wind: { f: '#7fe3cf', i: '≈' }
};
const STARK = { Feuer: ['Natur'], Natur: ['Wasser'], Wasser: ['Feuer'], Wind: ['Natur'], Licht: ['Schatten'], Schatten: ['Licht'] };
PB.wirkung = (a, z) => !a ? 1 : STARK[a]?.includes(z) ? 1.5 : STARK[z]?.includes(a) && z !== 'Schatten' && z !== 'Licht' ? .7 : 1;

/* ---------- Eigene Tiere: ein Baukasten für Katze, Hund, Hase ---------- */
function tier(p) {
  const R = new Rezept({ gang: 'vier', h: .024, dicke: .0095 }), { grund: G, abz: A, nase: N = '#c98a86', auge: O = '#5aa9ee' } = p;
  const hund = p.tier === 'Hund', hase = p.tier === 'Hase', lang = p.fell === 'lang', asp = p.aspekt, bauch = p.bauch || mische(G, '#ffffff', .55);
  const maskeDunkel = p.muster === 'point' ? dunkel(A) : dunkel(G), strich = maskeDunkel ? '#120a0c' : '#4a2f36', lid = maskeDunkel ? '#e8cdb2' : '#2b1d2e';
  R.K('rumpf', 'wurzel', 0, .4, -.24).K('brust', 'rumpf', 0, .44, .06).K('kopf', 'brust', 0, .7, .2)
    .K('ohrL', 'kopf', .17, 1.02, .24).K('beinVL', 'brust', .13, .34, .14).K('beinHL', 'rumpf', .14, .32, -.3)
    .K('schw1', 'rumpf', 0, .46, -.46).K('schw2', 'schw1', 0, .6, -.68).K('schw3', 'schw2', 0, .86, -.78);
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
  // Muster
  const a = F(A), b = F(bauch), hell = F(mische(G, '#ffffff', .35)), rue = F(mische(G, A, .34));
  if (p.muster === 'point') {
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
  R.B2('kopf', 'auge', .13, .88, .168, .182, { yaw: .2, f: O, lid, stil: p.tier === 'Katze' ? 'schlitz' : '', dreh: -.06 })
    .B('kopf', 'schnauze', 0, .762, .15, .12, { f: N, strich })
    .B2('kopf', 'rot', .2, .765, .11, .07, { yaw: .4 });
  if (!hund) for (const s of [1, -1]) for (let i = 0; i < 3; i++) R.haare.push({ k: 'kopf', a: [s * .1, .77 - i * .017, .5], b: [s * (.43 - i * .02), .82 - i * .062, .44], c: maskeDunkel || p.muster === 'point' ? '#fff6e6' : '#ffffff' });
  // Halsband – hält das Bund-Zeichen
  const band = asp ? PB.ELEMENTE[asp].f : (p.band || '#e2506a');
  if (!lang) R.C2('brust', band, 0, .6, .37, .03, .15, .63, .22, .03, .01);
  R.kugeln.push({ k: 'brust', p: [0, lang ? .545 : .56, lang ? .375 : .41], r: .042, c: '#ffd050' });
  // Aspekte: Kraft eines Monsterfreundes wird sichtbar
  R.extra = true;
  if (asp === 'Natur') R.C('kopf', '#5aa83a', .02, 1.08, .24, .022, .02, 1.24, .22, .016, .02).C2('kopf', '#86d84e', .02, 1.24, .22, .02, .17, 1.35, .24, .062, .015, .4).C2('brust', '#6fc24a', .16, .6, .18, .05, .34, .52, .16, .012, .015, .5).C2('brust', '#8fdc5c', .1, .58, .3, .045, .24, .4, .4, .012, .015, .5).E('kopf', '#ff9ec4', .23, 1.05, .33, .05, .05, .035, .01).E('kopf', '#ffe27a', .235, 1.05, .37, .02, .02, .02, .004);
  if (asp === 'Feuer') { R.C('schw3', '#ff8a3a', 0, 1.0, -.74, .17, 0, 1.52, -.7, .02, .05).C2('schw3', '#ffb03a', .06, 1.0, -.76, .11, .19, 1.32, -.84, .01, .04).C('kopf', '#ff8a3a', 0, 1.08, .22, .075, 0, 1.36, .12, .01, .04).C2('kopf', '#ffb84a', .06, 1.07, .2, .055, .11, 1.26, .12, .008, .03); R.M((f, x, y, z, k) => { if (k === 'schw3') mix(f, F('#ff5a2a').multiplyScalar(1.2), sstep(.92, 1.05, y) * .8), mix(f, F('#ffe45a').multiplyScalar(1.3), sstep(1.2, 1.45, y)); if (k.startsWith('bein')) mix(f, F('#ff7a3a').multiplyScalar(1.2), 1 - sstep(.05, .1, y)); }); }
  if (asp === 'Wasser') R.C2('kopf', '#4fc0ff', .24, .92, .16, .06, .47, 1.03, .02, .012, .02, .4).C2('kopf', '#8fe0ff', .24, .86, .14, .05, .45, .88, .0, .01, .02, .4).C('brust', '#4fc0ff', 0, .62, -.02, .06, 0, .84, -.14, .012, .03).C('rumpf', '#4fc0ff', 0, .58, -.22, .06, 0, .78, -.34, .012, .03).E('kopf', '#bff0ff', 0, 1.06, .4, .04, .055, .025, .005);
  if (asp === 'Wind') R.K('flL', 'brust', .14, .6, .0).C2('flL', '#dffcf4', .12, .58, .0, .05, .5, .92, -.12, .05, .03, .4).C2('flL', '#f4fffb', .22, .66, -.02, .06, .6, .74, -.16, .014, .03, .35).C2('flL', '#a8f0e0', .2, .62, -.02, .05, .5, .58, -.16, .012, .03, .35).C2('flL', '#ffffff', .42, .84, -.1, .05, .62, 1.0, -.18, .012, .03, .35);
  if (asp === 'Schatten') { R.C2('kopf', '#6a4ab8', .08, 1.06, .32, .04, .16, 1.3, .3, .008, .02).C2('brust', '#5a3aa8', .16, .62, .06, .06, .34, .78, -.08, .01, .02); R.M((f, x, y, z, k) => { if (k === 'rumpf') mix(f, F('#b58aff').multiplyScalar(1.2), sstep(.7, .9, Math.sin(z * 34 + y * 20)) * .7); }); }
  R.extra = false;
  if (asp) R.B('kopf', 'zeichen', 0, 1.0, .085, .085, { f: PB.ELEMENTE[asp].f });
  return R;
}
PB.tierRezept = tier;

/* ---------- Mensch: Bändigerin/Bändiger ---------- */
PB.heldRezept = () => {
  const haut = '#ffd9bd', haar = '#3f4f8f', haarH = '#5f78c4', ja = '#f4f0e6', akz = '#e2506a', ho = '#38405e';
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
  s(0, 1.3, -.05, .1, .12, 1.48, -.12, haarH); s(-.08, 1.28, -.08, .1, -.16, 1.44, -.2); s(.12, 1.24, -.12, .1, .31, 1.32, -.24); s(-.15, 1.18, -.14, .1, -.35, 1.2, -.24, haarH); s(.1, 1.1, -.18, .12, .24, 1.0, -.34); s(-.08, 1.06, -.18, .12, -.18, .92, -.33, haarH); s(0, 1.1, -.2, .12, .02, .86, -.33);
  R.B2('kopf', 'auge', .093, 1.03, .108, .135, { yaw: .12, f: '#d9713f' }).B('kopf', 'schnauze', 0, .945, .1, .08, { form: 'strich', strich: '#8a4a42' }).B2('kopf', 'rot', .15, .97, .085, .05, { yaw: .25 });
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

/* ---------- Fähigkeiten ---------- */
PB.FAEH = {
  mondkralle: { n: 'Mondkralle', mp: 4, art: 'phys', mal: 1.7, el: 'Licht', ziel: 'einer', info: 'Kräftiger Prankenhieb aus Mondlicht' },
  sternenschauer: { n: 'Sternenschauer', mp: 8, art: 'mag', mal: 1.15, el: 'Licht', ziel: 'alle', info: 'Sternschnuppen treffen alle Gegner' },
  schnurren: { n: 'Heilschnurren', mp: 5, art: 'heil', mal: 1.5, ziel: 'team', info: 'Heilt das ganze Team' },
  samtblick: { n: 'Samtblick', mp: 4, art: 'schlaf', chance: .7, ziel: 'einer', info: 'Hypnotischer Blick, Gegner schläft ein' },
  ansporn: { n: 'Ansporn', mp: 4, art: 'mut', ziel: 'team', info: 'Team greift 3 Runden stärker an' },
  blattwirbel: { n: 'Blattwirbel', mp: 6, art: 'mag', mal: 1.05, el: 'Natur', ziel: 'alle', info: 'Klingenblätter treffen alle' },
  glutbiss: { n: 'Glutbiss', mp: 4, art: 'phys', mal: 1.6, el: 'Feuer', ziel: 'einer', info: 'Biss mit glühenden Zähnen' },
  blasenbad: { n: 'Blasenbad', mp: 4, art: 'heil', mal: 2.4, ziel: 'freund', info: 'Heilt ein Teammitglied kräftig' },
  wasserstrahl: { n: 'Wasserstrahl', mp: 4, art: 'mag', mal: 1.6, el: 'Wasser', ziel: 'einer', info: 'Gebündelter Wasserstrahl' },
  windschnitt: { n: 'Windschnitt', mp: 4, art: 'mag', mal: 1.55, el: 'Wind', ziel: 'einer', info: 'Scharfe Windklinge' },
  sporen: { n: 'Schlafsporen', mp: 4, art: 'schlaf', chance: .6, ziel: 'einer', info: 'Lässt einen Gegner einschlafen' },
  schattentatze: { n: 'Schattentatze', mp: 4, art: 'phys', mal: 1.6, el: 'Schatten', ziel: 'einer', info: 'Hieb aus dem Dunkel' },
  drachenhauch: { n: 'Drachenhauch', mp: 7, art: 'mag', mal: 1.35, el: 'eigen', ziel: 'alle', info: 'Odem im eigenen Element' },
  geweihsturm: { n: 'Geweihsturm', mp: 0, art: 'phys', mal: 1.5, el: 'Schatten', ziel: 'einer' },
  daemmerung: { n: 'Dämmerfall', mp: 0, art: 'mag', mal: .95, el: 'Schatten', ziel: 'alle' }
};
PB.ASPEKT_F = { Natur: 'blattwirbel', Feuer: 'glutbiss', Wasser: 'blasenbad', Wind: 'windschnitt', Schatten: 'schattentatze', Licht: 'sternenschauer' };

/* w = Grundwerte [KP, MP, Angriff, Abwehr, Tempo, Weisheit], z = Zuwachs je Stufe */
PB.ARTEN = {
  Mondpfote: { tier: true, el: 'Licht', w: [34, 14, 13, 9, 13, 9], z: [6, 2, 2.5, 1.5, 2, 1.5], f: { 1: 'mondkralle', 3: 'samtblick', 5: 'sternenschauer' }, info: 'Schnell und mutig. Ein eigenes Tier mit Herzband.' },
  Sternpfote: { tier: true, el: 'Licht', w: [38, 18, 10, 11, 9, 13], z: [7, 3, 1.8, 2, 1.5, 2.4], f: { 1: 'schnurren', 3: 'ansporn', 5: 'sternenschauer' }, info: 'Ruhig und fürsorglich. Ein eigenes Tier mit Herzband.' },
  Moosling: { el: 'Natur', w: [26, 8, 9, 9, 6, 7], z: [5, 1.6, 1.8, 2, 1.1, 1.4], f: { 1: 'blattwirbel' }, info: 'Schläft gern auf warmen Steinen und wächst dort fest.', rate: 1.1 },
  Glutfuchs: { el: 'Feuer', w: [25, 9, 12, 7, 12, 8], z: [4.6, 1.6, 2.4, 1.3, 2, 1.4], f: { 1: 'glutbiss' }, info: 'Seine Schwanzflamme verrät, wie er sich fühlt.', rate: .85 },
  Quallino: { el: 'Wasser', w: [27, 14, 8, 8, 8, 12], z: [5, 2.4, 1.5, 1.6, 1.5, 2.2], f: { 1: 'wasserstrahl', 4: 'blasenbad' }, info: 'Schwebt über Teichen und sammelt Mondlicht.', rate: 1 },
  Eulalei: { el: 'Wind', w: [25, 12, 9, 7, 14, 11], z: [4.5, 2, 1.8, 1.4, 2.3, 2], f: { 1: 'windschnitt' }, info: 'Weiß alles, behält aber nur Quatsch für sich.', rate: .9 },
  Pilzwicht: { el: 'Schatten', w: [30, 10, 9, 10, 5, 9], z: [5.6, 1.8, 1.8, 2, 1, 1.7], f: { 1: 'sporen', 4: 'schattentatze' }, info: 'Unter dem Hut hat er immer einen Snack versteckt.', rate: 1 },
  Jungdrache: { el: 'Feuer', w: [36, 14, 13, 11, 11, 12], z: [6.4, 2.4, 2.6, 2.1, 1.9, 2.2], f: { 1: 'drachenhauch' }, info: 'Aus einer Verschmelzung geschlüpft. Trägt die Farben beider Eltern.', rate: 0 },
  Daemmerhirsch: { n: 'Dämmerhirsch', el: 'Schatten', w: [430, 99, 23, 14, 13, 17], z: [0, 0, 0, 0, 0, 0], f: { 1: 'geweihsturm', 2: 'daemmerung' }, info: 'Der Wächter des Tors hat den Abend vergessen.', rate: 0, boss: true }
};
PB.artName = a => PB.ARTEN[a].n || a;
/* Startrezepte: Fellfarben und Muster nach dem Foto der beiden Katzen */
PB.KATZE1 = { tier: 'Katze', fell: 'lang', muster: 'point', maske: 1, grund: '#f3e6d0', abz: '#46302c', bauch: '#fff8ec', nase: '#5e4644', auge: '#69b4f2' };
PB.KATZE2 = { tier: 'Katze', fell: 'lang', muster: 'point', maske: .84, grund: '#f6ead6', abz: '#5a4036', bauch: '#fffaf0', nase: '#6e5450', auge: '#86c6f7' };

let lfd = Date.now() % 1e6;
PB.neu = (art, lv, extra = {}) => {
  const A = PB.ARTEN[art], m = { id: ++lfd, art, name: extra.name || PB.artName(art), lv, xp: 0, el: extra.el || A.el, faeh: [], bonus: extra.bonus || 0, ...extra };
  PB.werte(m); m.kp = m.max.kp; m.mp = m.max.mp; return m;
};
PB.werte = m => {
  const A = PB.ARTEN[m.art], q = i => Math.round((A.w[i] + A.z[i] * (m.lv - 1)) * (1 + (m.bonus || 0)));
  m.max = { kp: q(0), mp: q(1) }; m.ang = q(2); m.abw = q(3); m.tem = q(4); m.wei = q(5);
  const neu = []; for (const l in A.f) if (m.lv >= +l && !m.faeh.includes(A.f[l])) { m.faeh.push(A.f[l]); neu.push(A.f[l]); }
  return neu;
};
PB.xpBis = lv => Math.round(lv * lv * 5 + 12);
PB.figurVon = m => {
  const A = PB.ARTEN[m.art];
  if (A.tier) { const r = { ...m.rezept, aspekt: m.aspekt || null }; return new PB.Figur(tier(r), JSON.stringify(r)); }
  return new PB.Figur(REZ[m.art](m), m.art + (m.f1 || '') + (m.f2 || ''));
};
PB.HAUPTF = { Moosling: '#7cc850', Glutfuchs: '#f0803a', Quallino: '#6cc6f2', Eulalei: '#9a90dc', Pilzwicht: '#b05ccc', Jungdrache: '#ffcf6a' };
})();
