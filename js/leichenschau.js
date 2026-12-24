/* Pfotenbund – Doktor Moder: Leichenschau am Aschenhafen, Sterbebuch der Reaktionen, Spurgläser und wechselnde Wünsche */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, { DINGE, REAKTION, ELEMENTE } = PB, Bau = PB.Bau, { stell } = PB.bh, esc = UI.esc, PI = Math.PI, SP = () => PB.spiel, st = () => PB.stand, aus = L => L[Math.random() * L.length | 0], WER = 'Doktor Moder', K = Object.keys(REAKTION), FACH = 30, LS = PB.leichenschau = {};
PB.LEUTE[WER] = { haut: '#d6cfc4', haar: '#b8b4c0', frisur: 'wild', jacke: '#4a5650', akzent: '#8a1426', hose: '#2c2a34', auge: '#7aa08a' };
const ORT = [-7.6, 19.4, .95]; PB.PLAETZE.hafen.push(['leichenzelt', ...ORT, 3]);
const zahl = () => K.filter(k => st().tode[k]).length, LOHN = [[3, { tinte: 3, wischwasser: 2, taler: 120 }], [7, { anh: 'messer' }], [11, { torte: 1, nektar: 3, taler: 400 }], [14, { band: 'trauer', taler: 900 }]];
const el = e => `<i class="tode" style="--e:${ELEMENTE[e].f}">${ELEMENTE[e].i}</i>`;

/* ---------- Zelt: Tisch mit Kundschaft, Regal mit acht Gläsern ---------- */
PB.BAUTEN.leichenzelt = (W, x, z, ry) => {
  const b = new Bau(), h = '#5e4636', t = '#8c8672', d = '#6e6a5a', blut = PB.stand?.einst?.blut === 0 ? '#4a4046' : '#6a0a14', c = Math.cos(ry), s = Math.sin(ry), ort = (a, q) => [x + a * c + q * s, z - a * s + q * c];
  for (const [a, q, H] of [[-2.1, -1.5, 2.3], [2.1, -1.5, 2.3], [-2.1, 1.4, 2.75], [2.1, 1.4, 2.75]]) b.stab(h, [a, -.1, q], [a, H, q], .08, .07); b.box(t, 4.6, .07, 1.7, 0, 2.78, -.62, .16).box(d, 4.6, .07, 1.6, 0, 2.86, .95, .1).box(t, 4.4, 2.2, .06, 0, 1.25, -1.55); for (let i = 0; i < 9; i++) b.keg(i % 2 ? t : d, .27, .42, -2.1 + i * .525, 2.62, 1.72, PI, 0, 0, { n: 4, s: [1, 1, .25] }); b.box('#7a5a50', .8, .6, .05, 1.2, 1.7, -1.5, 0, 0, .1);
  /* Tisch, Laken, Füße mit Zettel */
  for (const [a, q] of [[-1.35, -.35], [.55, -.35], [-1.35, .5], [.55, .5]]) b.stab(h, [a, 0, q], [a, .8, q], .07); b.box('#7a5c46', 2.3, .12, 1.15, -.4, .84, .08).box('#4a4a56', 2.36, .05, .1, -.4, .92, .66); const L = '#cfc8b8'; b.kug(L, .5, -.3, .98, .08, { s: [1.75, .5, .85], n: 16, m: 10 }).kug(L, .27, -1.22, 1.04, .08, { s: [1, .95, 1], n: 12, m: 9 }).box(L, 1.7, .34, .03, -.45, .76, .66, .06).kug(blut, .22, -.35, 1.2, .16, { s: [1.3, .18, .9], n: 12, m: 6 }).kug(blut, .13, -.02, 1.13, .32, { s: [1.2, .3, .9], n: 10, m: 6 }).box(blut, .07, .3, .02, -.1, .74, .685).box(blut, .05, .2, .02, .08, .8, .685);
  for (const e of [-1, 1]) { b.kug('#c4b8b0', .1, .72, 1.06, .08 + e * .15, { s: [.7, 1.5, .8], n: 9, m: 7 }); for (let i = 0; i < 4; i++) b.kug('#c4b8b0', .032, .76, 1.2 - i * .008, .08 + e * (.09 + i * .038), { n: 6, m: 5 }); } b.stab('#3a3034', [.78, 1.18, .19], [.86, .95, .22], .008).box('#e8dfb8', .02, .17, .12, .87, .87, .22, 0, .2, .1);
  /* Regal mit den Gläsern */
  b.box(h, 1.15, .07, .4, 1.5, .55, -1.1).box(h, 1.15, .07, .4, 1.5, 1.15, -1.1).box(h, .07, 1.5, .4, .95, .7, -1.1).box(h, .07, 1.5, .4, 2.05, .7, -1.1); PB.GLAESER.forEach((g, i) => { const a = 1.12 + (i % 4) * .255, y = i < 4 ? 1.2 : .6, f = ELEMENTE[DINGE[g].glas].f; b.zyl(f, .085, .095, .24, a, y + .12, -1.05, 0, 0, 0, { licht: 1, n: 10 }).zyl('#4a3a34', .06, .06, .07, a, y + .28, -1.05, 0, 0, 0, { n: 8 }); });
  /* Säge, Eimer mit Hand, Schild */
  b.box('#b8bec8', .7, .15, .02, 1.45, .95, .95, PI / 2 - .1, 0, .1).box('#6a4030', .2, .2, .05, 1.88, .96, .95, PI / 2 - .1, 0, .1).box(h, 1, .1, .7, 1.55, .87, .95).stab(h, [1.2, 0, .95], [1.2, .85, .95], .06).stab(h, [1.95, 0, .95], [1.95, .85, .95], .06).zyl('#6a7078', .27, .2, .42, -1.85, .2, 1.2, 0, 0, 0, { n: 14 }).kug('#c4b8b0', .08, -1.82, .47, 1.2, { s: [1, 1.2, .6], n: 8, m: 6 }); for (let i = 0; i < 4; i++) b.stab('#c4b8b0', [-1.88 + i * .042, .5, 1.2], [-1.92 + i * .07, .68 - Math.abs(i - 1.5) * .025, 1.23], .02, .016, 5);
  b.stab(h, [-2.5, 0, 1.9], [-2.5, 1.5, 1.9], .06).box('#8a6a50', 1.15, .46, .07, -2.5, 1.3, 1.96, 0, .1, -.05).box('#2c2028', .8, .05, .02, -2.5, 1.38, 2.005, 0, .1, -.05).box('#2c2028', .55, .05, .02, -2.5, 1.25, 2.005, 0, .1, -.05).kug('#3a3034', .1, 0, 2.2, .3, { n: 8, m: 6 }).stab('#3a3034', [0, 2.75, .3], [0, 2.2, .3], .015).kug('#ffcf7a', .15, 0, 2.08, .3, { licht: 1, n: 10, m: 8, s: [1, 1.2, 1] });
  stell(W, b, x, z, ry, { kontur: .02 }); PB.lampe?.(W, ...ort(0, .4), 6.5, '#ffb868', .8); for (const [a, q, r] of [[-.4, 0, 1], [.45, 0, .8], [1.5, -.9, .8], [1.6, .95, .55], [-1.85, 1.2, .35], [-2.1, -1.4, .3]]) W.kreise.push([...ort(a, q), r]); W.leichentisch = ort(-.4, 1.5);
};

/* ---------- Spielstand ---------- */
const ob = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, ganz = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0, neu0 = AB.neu, ganz0 = AB.ganz;
LS.sauber = q => { q = ob(q); const o = { kennt: q.kennt ? 1 : 0, lohn: {}, w: ganz(q.w, 1e9), da: q.da ? 1 : 0, weg: q.weg ? 1 : 0, n: ganz(q.n, 9999) }; for (const [n] of LOHN) if (ob(q.lohn)[n]) o.lohn[n] = 1; return o; }; LS.sauberT = q => { const o = {}; for (const k of K) { const n = ganz(ob(q)[k], 99999); if (n) o[k] = n; } return o; };
AB.neu = () => ({ ...neu0(), tode: {}, moder: LS.sauber() }); AB.ganz = (o, s) => { ganz0(o, s); o.tode = LS.sauberT(s.tode); o.moder = LS.sauber(s.moder); return o; };

/* Wunsch des Doktors: wechselt jede halbe Stunde */
LS.wunsch = () => { const m = st().moder, f = PB.fach(FACH); if (m.w !== f) { m.w = f; m.da = m.weg = 0; } return K[Math.floor(PB.los(f * 17 + 5) * K.length)]; };
LS.merke = k => { const s = st(); if (!s?.tode || !Object.hasOwn(REAKTION, k)) return false; const neu = !s.tode[k]; s.tode[k] = Math.min(99999, (s.tode[k] || 0) + 1); if (s.moder.kennt && LS.wunsch() === k && !s.moder.weg) s.moder.da = 1; return neu; };
LS.offen = () => LOHN.find(([n]) => zahl() >= n && !st().moder.lohn[n]);
LS.zahl = () => [zahl(), K.length];

/* ---------- Sterbebuch ---------- */
LS.buch = () => UI.hinweis('Sterbebuch', `<p>Ein Elementangriff hinterlässt eine Spur. Trifft danach ein <b>anderes</b> Element, passiert etwas. ${zahl()} von ${K.length} Todesursachen sind eingetragen.</p><div class="todbuch">${K.map(k => { const [a, b] = k.split('+'), D = REAKTION[k], n = st().tode[k]; return n ? `<div>${el(a)}${el(b)}<b>${D.n}</b><small>${n}×</small><p>${D.info}</p><em>„${esc(D.akte)}“</em></div>` : `<div class="leer">${el(a)}<i class="tode">?</i><b>Noch leer</b><p>Etwas mit ${a}</p></div>`; }).join('')}</div>`, 'Zuklappen');

/* ---------- Gespräch ---------- */
const ERST = ['Ah. Du bist noch warm. Schade. Ich meine: schön.', 'Moder, Leichenschau. Ich schreibe auf, woran hier gestorben wird. „Altersschwäche“ steht kein einziges Mal im Buch.', 'Meistens sind es zwei Dinge auf einmal. Erst nass, dann kalt. Erst hell, dann dunkel. Eins allein bringt kaum jemanden um. Zwei zusammen sind ein Kunstwerk.', 'Nimm die Gläser. Kipp im Kampf eins über einen Gegner und lass deine Katzen zuschlagen. Dann komm zurück und erzähl mir, wie es aussah. Bitte mit Einzelheiten.'],
  SPRUCH = ['Das Haus hinter mir? Stand leer. Also, seit Dienstag.', 'Der hier klagte über Rückenschmerzen. Die sind jetzt weg.', 'Ich rede gern mit meinen Patienten. Sie widersprechen nie. Gut, einer. Den haben wir noch mal beerdigt.', 'Mein Vorgänger liegt auf dem Tisch. Sehr praktisch, die Einarbeitung.', 'Nana sagt, die Wächter seien harmlos. Ich habe ein Regal, das anderer Meinung ist.', 'Riechst du das? Nein? Dann gewöhnst du dich schon. So fängt es an.', 'Lebende sind mir zu laut. Und zu unordentlich. Alles ist noch an seinem Platz.'];
async function moder() {
  const s = st(), S = SP(), m = s.moder; if (!m.kennt) { await UI.rede(WER, ERST); m.kennt = 1; UI.meld('Erhalten: ' + S.lohn({ tinte: 3, lampenoel: 1 }), 4200); PB.ton.fx('truhe'); S.ziel(); S.sichere(); return; }
  for (let L; (L = LS.offen());) { const [n, l] = L; m.lohn[n] = 1; await UI.rede(WER, [{ 3: 'Drei Stück! Und so schön beschrieben. Ich habe beim Lesen gelächelt. Es hat wehgetan.', 7: 'Sieben. Du hast Talent. Hier, mein zweitbestes Messer. Das beste steckt noch in Herrn Pohl.', 11: 'Elf. Meine Mutter wollte, dass ich Bäcker werde. Heute habe ich trotzdem Torte da. Frag nicht, von welcher Feier.', 14: 'Alle vierzehn. Das Buch ist voll. Ich könnte weinen, aber ich habe die Drüsen neulich verliehen. Nimm das. Es stand dem letzten Träger ausgezeichnet.' }[n]]); if (l.anh) { s.anhaenger[l.anh] = (s.anhaenger[l.anh] || 0) + 1; PB.ton.fx('stern'); await UI.hinweis(PB.ANHAENGER[l.anh].n, `<p>${PB.ANHAENGER[l.anh].info}.</p><p>Anhänger trägt ein Tier zusätzlich zum Halsband. Anlegen kannst du ihn unter „Team und Freunde“.</p>`); } else { UI.meld('Erhalten: ' + S.lohn(l), 4200); PB.ton.fx('stern'); } S.sichere(); }
  const w = LS.wunsch(); if (m.da && !m.weg) { m.weg = 1; m.n++; await UI.rede(WER, [aus(['Herrlich. Genau so habe ich es mir vorgestellt. Nachts. Oft.', 'Ja! Genau das! Hat es etwas gesagt, bevor es umfiel? Nein? Typisch.', 'Wunderbar. Ich hänge es mir übers Bett.'])]); UI.meld('Erhalten: ' + S.lohn({ taler: 70 + PB.spiel.sterne() * 45, [aus(PB.GLAESER.filter(g => (DINGE[g].ab || 0) <= S.sterne()))]: 2 }), 3800); PB.ton.fx('taler'); S.sichere(); }
  for (;;) {
    const D = REAKTION[w], [a, b] = w.split('+'), rest = Math.max(1, Math.ceil(FACH - Date.now() / 6e4 % FACH)), i = await UI.wahl({ titel: 'Leichenschau', text: `<p><i>„${aus(SPRUCH)}“</i></p><p>${m.weg ? 'Mein Wunsch ist erfüllt. Später habe ich bestimmt einen neuen.' : `Gerade wünsche ich mir <b>${D.n}</b> fürs Buch: ${el(a)} ${a} und ${el(b)} ${b}.`} <small>Wechselt in ${rest === 1 ? '1 Minute' : rest + ' Minuten'}.</small></p>`, zurueck: 'Lebend weitergehen', opt: [{ t: 'Sterbebuch', info: 'Alle Reaktionen, die du gesehen hast', rechts: `<span class="preis marke">${zahl()}/${K.length}</span>` }, { t: 'Spurgläser kaufen', info: 'Im Kampf auskippen, dann mit einem anderen Element zuschlagen' }, { t: 'Unter das Laken schauen', info: 'Nur kurz' }] }); if (i < 0) return;
    if (i === 0) await LS.buch(); if (i === 2) await UI.rede(WER, [aus(['Finger weg. Der ist noch nicht fertig. Also, er schon. Ich nicht.', 'Hübsch, nicht? Das Lächeln habe ich gemacht.', 'Auf dem Zettel am Zeh steht „Umtausch ausgeschlossen“.', 'Er hat gezwinkert? Das sind die Gase. Meistens sind das die Gase.', 'Das ist Herr Pohl. Er wollte nur nach dem Weg fragen.'])]);
    if (i === 1) await AB.theke('Moders Gläser', PB.GLAESER.filter(g => (DINGE[g].ab || 0) <= S.sterne()).map(k => ({ k, preis: DINGE[k].preis })), `<p>Frisch abgefüllt. Mit mehr Sternen kommen neue Sorten dazu.</p>`);
  }
}
const nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
nach('baue', (W, id) => { if (id !== 'hafen') return; const [x, z, ry] = ORT, l = SP().mensch(WER, x + 1.1 * Math.cos(ry) + 2.1 * Math.sin(ry), z - 1.1 * Math.sin(ry) + 2.1 * Math.cos(ry)); l.f.g.rotation.y = ry; l.t = () => LS.offen() || st().moder.da && !st().moder.weg ? 'Doktor Moder winkt dich heran' : 'Leichenschau'; l.tu = moder; });
/* Zielzeile: einmal gleich nach Nana */
LS.ziel = () => st().npc.Nana && !st().moder.kennt ? ['Leichenschau', 'Am Weg südlich vom Brunnen winkt jemand mit einer Säge.'] : null;
})();
