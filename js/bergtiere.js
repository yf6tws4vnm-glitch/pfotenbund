/* Pfotenbund – Tiere von unter Tage: Grubling, Schachtwühler, Rußfink, Grubenvogt */
(() => {
'use strict';
const PB = window.PB, Z = PB.REZ, { Rezept, sstep, F } = PB, { kern, beine, gesicht, schwanz, mix, aus } = PB.rz;
/* Grubenhelm mit Lampe: Mitte unten, Radius */
const helm = (R, x, y, z, r, f = '#d8a83a', k = 'kopf') => R.E(k, f, x, y, z, r, r * .72, r * 1.05, .012).E(k, '#8a6420', x, y - r * .12, z + r * .1, r * 1.3, r * .1, r * 1.36, .008).E(k, '#5a5660', x, y + r * .26, z + r * .96, r * .3, r * .3, r * .16, .008).E(k, '#fff2b0', x, y + r * .26, z + r * 1.1, r * .2, r * .2, r * .1, .004);
Object.assign(Z, {
  Grubling() {
    const R = kern(new Rezept({ gang: 'vier', h: .027 }), .3, [0, .5, .3]), k = '#7a5c4c', d = '#4e3a34', b = '#d8b494'; schwanz(R, [0, .3, -.46], [0, .3, -.6], [0, .32, -.7]); beine(R, k, { x: .22, v: .2, h: -.28, y: .24, r: .085, f: d });
    R.E('rumpf', k, 0, .36, -.18, .31, .27, .36, .08).E('brust', k, 0, .38, .1, .3, .27, .28, .1).P(b, 0, .24, .3, .2, .16, .2, .2).E('kopf', k, 0, .54, .34, .27, .235, .26, .06).C('kopf', k, 0, .48, .5, .14, 0, .44, .68, .085, .08).E('kopf', '#ff9a94', 0, .455, .765, .07, .055, .05, .01).E2('kopf', d, .2, .7, .24, .07, .065, .045, .03);
    /* Schaufelpfoten mit Krallen */ R.E2('beinVL', '#e8a894', .25, .075, .3, .115, .05, .13, .02); for (let i = 0; i < 3; i++) R.C2('beinVL', '#f4ecd8', .18 + i * .07, .07, .4, .028, .17 + i * .085, .035, .54, .008, .008);
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) R.haare.push({ k: 'kopf', a: [s * .07, .46 - i * .015, .68], b: [s * .3, .5 - i * .06, .62] }); R.C('schw1', d, 0, .3, -.48, .06, 0, .34, -.72, .025, .04); helm(R, 0, .72, .3, .2);
    R.M((f, x, y, z, kn) => { if (kn === 'rumpf' || kn === 'brust') mix(f, F(d), sstep(.5, .62, y) * .7); if (kn === 'kopf' && z < .6 && y < .66) mix(f, F('#efe0cc'), sstep(.62, .82, Math.cos(x * 13)) * sstep(.44, .56, y) * .55); }); return gesicht(R, .12, .59, .075, .09, '#2a1c1c', { mund: null, yaw: .3, rx: .2, ry: .47 });
  },
  Schachtwuehler() {
    const R = aus('Grubling', 1.72, { '#7a5c4c': '#5a463e', '#4e3a34': '#33262a', '#d8b494': '#b8927a', '#d8a83a': '#b0442c' }, { schritt: 6 }), g = '#8f8a94', n = '#f4ecd8';
    /* Steinplatten auf dem Rücken, dazwischen glimmt es */ for (const [x, y, z, r] of [[0, .64, -.3, .16], [.17, .6, -.12, .14], [-.17, .6, -.14, .14], [0, .66, -.02, .13], [.14, .54, -.42, .12], [-.14, .54, -.42, .12]]) R.E('rumpf', g, x, y, z, r, r * .55, r * 1.05, .014).C('rumpf', '#a8a2ac', x, y + r * .2, z, r * .4, x * 1.15, y + r * 1.25, z - .05, .012, .02);
    R.C2('kopf', n, .1, .42, .62, .035, .17, .56, .78, .01, .012).C2('brust', '#33262a', .24, .42, .14, .13, .34, .3, .22, .1, .08); for (let i = 0; i < 3; i++) R.C2('beinVL', n, .17 + i * .08, .08, .42, .036, .15 + i * .1, .03, .66, .008, .01);
    R.M((f, x, y, z, kn) => { if (kn === 'rumpf' && y > .44 && y < .62) mix(f, F('#ff7a2a').multiplyScalar(1.4), sstep(.86, .97, Math.sin(x * 21 + z * 9) * Math.sin(z * 19 - x * 5)) * .9); }); return R;
  },
  Russfink() {
    const R = new Rezept({ gang: 'schweb', h: .025 }), g = '#f2c23a', r = '#4a3c3a', o = '#f08a2e'; R.K('kopf', 'wurzel', 0, .5, 0).K('flL', 'kopf', .28, .54, 0);
    R.E('kopf', g, 0, .48, 0, .3, .31, .3, .05).E('kopf', g, 0, .75, .06, .25, .23, .235, .07).C('kopf', r, 0, .46, -.22, .1, 0, .34, -.6, .035, .06, .5).C('kopf', r, 0, .5, -.24, .07, 0, .46, -.62, .02, .05, .5).C('kopf', o, 0, .73, .27, .06, 0, .71, .4, .012, .015).C2('kopf', o, .1, .2, .04, .025, .11, .08, .06, .02, .01).C2('kopf', o, .11, .08, .06, .022, .13, .06, .17, .01, .01);
    for (const [x, y, z, a] of [[0, .97, .02, -.06], [.05, .96, 0, .04], [-.05, .95, -.02, -.12]]) R.C('kopf', g, x, y, z, .035, x * 2.4, y + .15, z + a, .008, .02); R.C2('flL', r, .27, .56, -.02, .085, .56, .5, -.08, .08, .04, .4).C2('flL', '#6a5650', .36, .5, -.04, .08, .68, .36, -.1, .02, .04, .4).C2('flL', r, .32, .44, -.04, .08, .52, .24, -.1, .02, .04, .4);
    R.M((f, x, y, z, kn) => { if (kn !== 'kopf' || f[1] < .3) return; const q = Math.sin(x * 11 + 1) * Math.sin(y * 13 + z * 7); mix(f, F('#3a302e'), sstep(.42, .7, q) * .75 + sstep(.34, .2, y) * .6); }); return gesicht(R, .115, .785, .115, .13, '#3a2420', { mund: null, yaw: .22, rx: .19, ry: .69 });
  },
  Grubenvogt() {
    const R = aus('Russfink', 1.66, { '#f2c23a': '#e0a82c', '#4a3c3a': '#2c2226', '#6a5650': '#4a3634' }), d = '#2c2226', e = '#8a8494'; for (const s of [0, 1, 2]) R.C2('flL', s % 2 ? '#8a2c26' : d, .4 + s * .09, .56 - s * .07, -.05, .075, .84 - s * .05, .52 - s * .16, -.14, .012, .04, .4);
    /* Drei Helme übereinander, jeder von einem anderen */ helm(R, 0, .92, .04, .2, '#a89a8a'); helm(R, .025, 1.05, .02, .165, '#c86a3a'); helm(R, -.02, 1.165, 0, .135, '#d8a83a'); R.C2('kopf', e, .24, .5, .18, .02, .1, .4, .3, .02, .01).E('kopf', '#c8a83a', 0, .36, .315, .06, .075, .03, .008).E2('kopf', '#c8a83a', .1, .4, .3, .035, .045, .02, .006).C2('kopf', '#f08a2e', .13, .07, .17, .02, .16, .03, .28, .006, .008);
    R.E2('kopf', d, .12, .87, .27, .085, .025, .03, .015); return R;
  }
});
})();
