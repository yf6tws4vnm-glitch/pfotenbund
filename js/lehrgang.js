/* Pawbound – Einführung: zehn kurze Schritte beim ersten Spiel, Hinweise im Kampf, Anleitung zum Nachlesen */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, $ = s => document.querySelector(s), SP = () => PB.spiel, st = () => PB.stand, LG = PB.lehrgang = {}, nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
const finger = () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches, pult = () => document.body.classList.contains('steuer'), wahl3 = (t, m, p) => pult() ? p : finger() ? t : m;
const naechstes = L => { const p = SP().held.g.position; return L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; }, besiegtF = s => Object.keys(s.trainer).some(k => k.endsWith('#'));
const nahesTier = () => { const w = naechstes(SP().wild.filter(w => w.da && (w.m?.lv || 1) < 3 && !PB.ARTEN[w.art].scheu).map(w => ({ x: w.f.g.position.x, z: w.f.g.position.z }))); return w && { ...w, t: 'Kleines Monster' }; };
/* Zu zweit: Der Mitspieler ist da und in derselben Gegend */
const KO = () => PB.koop, zuZweit = () => !!KO()?.P, neben = () => zuZweit() && KO().hier(), wer = () => KO().P.name, fern = s => s.insel !== 'hafen' && (zuZweit() || s.insel !== 'dorf');
const irgendeins = () => { const w = naechstes(SP().wild.filter(w => w.da).map(w => ({ x: w.f.g.position.x, z: w.f.g.position.z }))); return w && { ...w, t: 'Monster' }; }, hinaus = W => { const t = W.id === 'dorf' && PB.weltkarte.torZu(W, 'hafen'); return t ? { x: t.x, z: t.z, t: 'Hinaus', tor: 1 } : null; };
let weg = 0, dreh = 0, yawAlt = null;

/* Der allererste Kampf: Auf dem Weg vom Boot zum Brunnen sitzt ein kleines Tier. Es bleibt, bis jemand mitkommt */
const allein = () => { const s = st(); return !!s && s.team.length + s.lager.length < 2; }, vorDir = W => W.id === 'hafen' && SP().wild.length && allein();
LG.wild = id => id === 'hafen' && allein() ? [['Moosling', 1.4, 11.5, 1]] : null; LG.erst = o => o.typ === 'wild' && !o.S && allein(); LG.bleibt = () => allein();
const raus = W => { const t = W.id === 'hafen' && PB.weltkarte.torZu(W, 'wiese'); return t ? { x: t.x, z: t.z, t: 'Galgenwiese', tor: 1 } : null; }, beute = W => vorDir(W) ? nahesTier() : raus(W) || hinaus(W) || nahesTier() || neben() && irgendeins() || null;

/* ---------- Schritte: t Titel, h Text (höchstens zwölf Wörter), ort Ziel auf Karte und Wegweiser, da fertig, fort entfällt hier, zeig Fingerzeig ---------- */
const S = [
  { t: 'Laufen', h: () => wahl3('Leg den Daumen links auf den Bildschirm und zieh.', 'Lauf mit W, A, S, D oder den Pfeiltasten.', 'Lauf mit dem linken Stick.'), zeig: 'links', ort: W => vorDir(W) ? nahesTier() : null, da: () => weg > 6 },
  { t: 'Umsehen', h: () => wahl3('Wisch rechts. Schau, was hinter dir steht.', 'Zieh mit der Maus. Schau, was hinter dir steht.', 'Dreh den rechten Stick. Schau, was hinter dir steht.'), zeig: 'rechts', ort: W => vorDir(W) ? nahesTier() : null, da: () => dreh > 1 || st().siege > 0 },
  { t: 'Der erste Kampf', h: () => { const W = SP().W; return W && vorDir(W) ? 'Auf dem Weg sitzt etwas Kleines. Lauf hinein.' : W && (raus(W) || hinaus(W)) ? 'Hier kämpft niemand. Geh durch das Tor hinaus.' : neben() ? `Lauf mit ${wer()} in ein Monster hinein.` : 'Lauf in ein kleines Monster hinein.'; }, ort: beute, da: s => s.siege > 0 },
  { t: 'Anfreunden', h: () => 'Mach ein Monster müde. Dann wähl „Anfreunden“.', ort: beute, da: () => !allein() },
  { t: 'Reden', h: () => st().insel === 'hafen' ? `Nana Wolke wartet an der Lichtsäule. Drück dort ${wahl3('A', 'E', 'A')}.` : 'Nana Wolke wartet in Aschenhafen. Geh durch das Tor zurück.', fort: fern, da: s => !!s.npc.Nana },
  { t: 'Karte', h: () => `${wahl3('Tippe auf die runde Karte', 'Klick auf die runde Karte', 'Öffne im Menü die Karte')}. Der gelbe Stern ist dein Ziel.`, puls: '#mini', da: () => !!LG.karteAuf || !!stand().ka },
  { t: 'Das Tor', fort: fern, h: () => 'Folge dem Stern zur Galgenwiese. Der Name ist ernst gemeint.', ort: raus, da: s => s.insel !== 'hafen' && s.insel !== 'dorf' },
  { t: 'Heilen', h: () => 'Berühr den Schrein. Frag nicht, woher er das nimmt.', ort: W => ({ x: W.c.schrein[0], z: W.c.schrein[1], t: 'Schrein' }), da: () => LG.schrein },
  { t: 'Überfall', h: () => `Meide die rote Fläche. Schleich dich von hinten an: ${wahl3('Stick leicht drücken', 'C drücken', 'Stick leicht drücken')}.`, ort: () => { const F = PB.feinde?.L.find(F => F.da); return F ? { x: F.f.g.position.x, z: F.f.g.position.z, t: F.t.n } : null; }, da: s => besiegtF(s) },
  { t: 'Sternsplitter', h: () => 'Hol den Splitter an der Lichtsäule. Drei brechen das Siegel.', da: s => Object.values(s.splitter).some(L => (L || []).some(Boolean)) }
];
const stand = () => { const s = st(); if (!s) return null; if (!s.lehr || typeof s.lehr !== 'object') s.lehr = s.npc.Nana || s.siege > 0 ? { i: S.length, k: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 } } : { i: 0, k: {} }; s.lehr.k ||= {}; s.lehr.i = Math.min(S.length, Math.max(0, s.lehr.i | 0)); if (s.lehr.v !== 2) { /* Bis 2.22 kam erst das Gespräch, dann der Kampf */ if (s.lehr.i || s.npc.Nana || s.siege > 0) s.lehr.alles = 1; if (s.lehr.i > 3) s.lehr.ka = 1; if (s.lehr.i > 2 && s.lehr.i < 7) s.lehr.i = 2; s.lehr.v = 2; } return s.lehr; };
const an = () => { const l = stand(); return l && l.i < S.length ? S[l.i] : null; };
/* Wer noch nie gekämpft hat und mitten in der Einführung steckt */
LG.frisch = () => { const l = stand(); return !!l && l.i < S.length && !(st().siege > 0) && st().team.length + st().lager.length < 2; };
/* Ist das Gespräch mit Nana hier das Ziel? Zu zweit in der Ferne oder nach den ersten Kämpfen geht die Gegend vor */
LG.nana = id => !st().npc.Nana && (id === 'hafen' || !(zuZweit() || st().siege > 2));
/* Für die Zieltafel und den Wegweiser */
LG.ziel = () => { const q = an(); return q ? [`Einführung ${stand().i + 1} von ${S.length}: ${q.t}`, q.h()] : null; };
LG.ort = W => { const q = an(); return q?.ort?.(W) || null; };

/* ---------- Das Menü wächst mit: Ein Bereich erscheint, sobald es darin etwas zu tun gibt. Alte Spiele behalten alles ---------- */
const MENUE = { inventar: ['Inventar', s => s.siege > 0], buch: ['Pfotenbuch', s => s.siege > 0], kleider: ['Kleidung', s => !!s.npc.Nana], werkstatt: ['Werkstatt', s => !!s.npc.Nana], akte: ['Schurken', s => !!s.npc.Nana && s.insel !== 'hafen' && s.insel !== 'dorf'] };
LG.menue = k => { const l = stand(); return !MENUE[k] || !l || !!l.alles || l.i >= S.length || !!l.auf?.[k]; };
const wachse = () => { const l = stand(), s = st(); if (!l || l.alles || l.i >= S.length) return; const N = Object.keys(MENUE).filter(k => !l.auf?.[k] && MENUE[k][1](s)); if (!N.length) return; l.auf ||= {}; for (const k of N) l.auf[k] = 1; UI.meld(`Neu im Menü: ${N.map(k => MENUE[k][0]).join(' und ')}`, 3200); SP().sichere(); };

/* ---------- Fingerzeig und Überspringen ---------- */
const hand = UI.el('<div id="lehrhand" aria-hidden="true"><i></i></div>'), kein = UI.el('<button id="lehrweg" class="kn">Einführung überspringen</button>'); $('#ui').append(hand); $('#links').insertBefore(kein, $('#chip'));
kein.onclick = async () => { if (!SP().frei()) return; if (!await UI.ja('Einführung überspringen?', 'Du findest alles im Menü unter „Anleitung“ wieder.', 'Überspringen', 'Weitermachen')) return; stand().i = S.length; zeige(); SP().sichere(); };
let zuletzt = '', t = 0;
const zeige = () => { const q = SP().modus === 'welt' && !UI.offen() ? an() : null, z = q?.zeig && !pult() ? q.zeig : ''; hand.className = z ? 'an ' + z + (finger() ? '' : ' maus') : ''; kein.style.display = an() ? 'block' : 'none'; $('#mini').classList.toggle('puls', q?.puls === '#mini'); const h = LG.ziel()?.join() || ''; if (h !== zuletzt) { zuletzt = h; SP().ziel(); } };
nach('tick', (dt, p, v, stehen) => {
  const l = stand(); if (!l) return; if (l.i < S.length) { if (v) weg += v * dt; const y = SP().cam.rotation.y, w = SP().blickwinkel?.() ?? y; if (yawAlt !== null && !stehen) { let d = Math.abs(w - yawAlt) % 6.283; if (d > Math.PI) d = 6.283 - d; if (d < 1 && !v) dreh += d; else if (d < 1) dreh += d * .5; } yawAlt = w; }
  if ((t -= dt) > 0) return; t = .25; const s = st(); if (SP().modus === 'welt') while (l.i < S.length && S[l.i].fort?.(s) && !S[l.i].da(s)) l.i++; if (l.i < S.length && SP().modus === 'welt' && (!UI.offen() || S[l.i].t === 'Karte') && S[l.i].da(s)) { const q = S[l.i]; l.i++; if (q.t === 'Laufen') dreh = 0; if (q.t === 'Karte') l.ka = 1; LG.karteAuf = LG.schrein = 0; PB.ton.fx('splitter'); PB.haptik?.(20); if (l.i >= S.length) ende(); else { UI.meld(`Gelernt: ${q.t}`, 1800); SP().sichere(); } } zeige(); if (SP().modus === 'welt' && !UI.offen()) wachse();
});
const ende = async () => { const S_ = SP(); await new Promise(r => setTimeout(r, 900)); if (S_.frei()) await UI.hinweis('Das war die Einführung', `<p>Den Rest bringt dir die Welt bei. Nicht freundlich, aber gründlich.</p><p>Erhalten: ${S_.lohn({ beere: 3, keks: 2, taler: 50 })}</p><p>Alles zum Nachlesen steht im Menü unter <b>Anleitung</b>.</p>`, 'Weiter'); S_.sichere(); };
addEventListener('resize', () => zeige());

/* ---------- Hinweise im Kampf: je einer, beim ersten Mal ---------- */
const karte = UI.el('<div id="lehrkarte" class="tafel" role="status"><b></b><p></p><div class="reihe"><button class="kn">Verstanden</button><button class="kn mehr">Mehr dazu</button></div></div>'); document.body.append(karte); let kap = '', bis = 0; const weg_ = () => karte.classList.remove('an', 'welt'); karte.querySelector('button').onclick = weg_; karte.querySelector('.mehr').onclick = () => { weg_(); PB.erklaert.zeig(kap); };
/* Unterwegs: hochkant unter den Tierbildern, quer rechts neben der Zieltafel. So bleibt beides frei */
const ort = w => { const s = karte.style; if (!w) { s.left = s.top = ''; return; } const T = $('#team').getBoundingClientRect(), L = $('#links').getBoundingClientRect(), quer = innerHeight < 500; s.left = quer ? Math.round(Math.max(T.right, L.right) + 12) + 'px' : ''; s.top = quer ? Math.round(L.top + 46) + 'px' : Math.round(Math.max(T.bottom, L.bottom) + 10) + 'px'; };
/* z Zeichen, t Titel, h Text, k Kapitel zum Weiterlesen, ms Dauer (nur unterwegs, im Kampf bleibt die Karte stehen) */
LG.zeigKarte = (z, t, h, k, ms) => { kap = k; karte.querySelector('b').innerHTML = `${PB.zeichen(z)}<span>${t}</span>`; karte.querySelector('p').innerHTML = h; karte.classList.toggle('welt', !!ms); bis = ms ? Date.now() + ms : 0; ort(!!ms); karte.classList.add('an'); if (ms) PB.ton.fx('splitter'); }; LG.karteDa = () => karte.classList.contains('an');
const kette = (...L) => L.map(e => UI.elem(e)).join(' <i class="gegen">schlägt</i> ');
const KH = {
  a: ['schwerter', 'Kämpfen oder befehlen', '„Kämpfen“: Deine Tiere entscheiden. „Befehle“: Du entscheidest.'],
  b: ['herz', 'Anfreunden', 'Müde Monster kommen eher mit. Honigkekse helfen nach.'],
  c: ['Feuer', 'Elemente', kette('Feuer', 'Natur', 'Wasser', 'Feuer')],
  d: ['blitz', 'Reaktionen', 'Zwei verschiedene Elemente nacheinander lösen etwas aus. Meistens etwas Schlimmes.'],
  e: ['bund', 'Bundkraft', 'Die Leiste ist voll: angreifen, heilen oder Gegnern den Zug stehlen.'],
  h: ['ziel', 'Siegel', 'Triff den Wächter mit den gezeigten Elementen. Dann verpufft sein großer Schlag.'],
  i: ['sortieren', 'Abwechslung', 'Wechsle die Attacke, dann triffst du härter. Schützen sammelt Kraft.'],
  f: ['schild', 'Der Ort kämpft mit', 'Oben steht, was gleich passiert. „Schützen“ hilft fast immer.'],
  g: ['auge', 'Absicht und Deckung', 'Goldene Rauten sind Deckung. Triff seine Schwäche, dann setzt er aus.']
}, ERST = 'Es ist müde. Tipp auf „Anfreunden“. Dieses eine Mal klappt es sicher.';
const KAP = { a: 'kampf', b: 'freund', c: 'elemente', d: 'reaktionen', e: 'kampf', h: 'siegel', i: 'kampf', f: 'ort', g: 'deckung' };
let nr = 0, imKampf = false, zuletztK = '';
setInterval(() => {
  const s = st(), k = SP()?.modus === 'kampf'; if (karte.classList.contains('welt') && (!s || k || UI.offen() || SP().modus !== 'welt' || Date.now() > bis)) weg_(); if (!s || !k) { if (imKampf) { imKampf = false; weg_(); } return; } if (!imKampf) { imKampf = true; nr++; } const l = stand(), box = $('#befehle'), auf = box?.children.length && /Kämpfen/.test(box.textContent); if (!auf) { if (karte.classList.contains('an')) weg_(); return; } if (karte.classList.contains('an')) return;
  const txt = box.textContent, runde = +(/Runde (\d+)/.exec(txt)?.[1] || 1), voll = /Bundkraft\s*100/.test(txt), warn = !!PB.kampf.warnt, wild = /Anfreunden/.test(txt), x = !PB.kampf.S()?.erst && PB.erklaert.kampf(PB.kampf.S()); if (l.k.a && x && zuletztK !== nr + '_' + runde) { l.k[x[0]] = 1; zuletztK = nr + '_' + runde; LG.zeigKarte(...x.slice(1)); return; } const q = !l.k.a ? 'a' : PB.kampf.S()?.erst ? runde > 1 && !l.k.b ? 'b' : null : PB.kampf.S()?.siegel && !l.k.h ? 'h' : voll && !l.k.e ? 'e' : warn && !l.k.f ? 'f' : runde > 1 && wild && !l.k.b ? 'b' : runde > 1 && !l.k.g ? 'g' : l.k.b && runde === 1 && nr > 1 && !l.k.c ? 'c' : l.k.c && runde > 1 && nr > 2 && !l.k.d ? 'd' : l.k.d && runde > 1 && !l.k.i ? 'i' : null; if (!q || zuletztK === nr + '_' + runde) return;
  l.k[q] = 1; zuletztK = nr + '_' + runde; LG.zeigKarte(KH[q][0], KH[q][1], q === 'b' && PB.kampf.S()?.erst ? ERST : KH[q][2], KAP[q]);
}, 350);

/* ---------- Anleitung zum Nachlesen: Die Kapitel stehen in erklaert.js ---------- */
LG.wahl3 = wahl3; LG.buch = () => PB.erklaert.auf();
LG.neustart = () => { weg = dreh = 0; LG.karteAuf = LG.schrein = 0; const l = stand(); l.i = 0; l.k = {}; l.g = {}; SP().sichere(); };
LG.schritte = S.length; LG.S = S; LG.stand = stand;
})();
