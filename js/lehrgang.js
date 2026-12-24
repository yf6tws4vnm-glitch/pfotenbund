/* Pawbound – Einführung: zehn kurze Schritte beim ersten Spiel, Hinweise im Kampf, Anleitung zum Nachlesen */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, $ = s => document.querySelector(s), SP = () => PB.spiel, st = () => PB.stand, LG = PB.lehrgang = {}, nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
const finger = () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches, pult = () => document.body.classList.contains('steuer'), wahl3 = (t, m, p) => pult() ? p : finger() ? t : m;
const naechstes = L => { const p = SP().held.g.position; return L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; }, besiegtF = s => Object.keys(s.trainer).some(k => k.endsWith('#'));
const nahesTier = () => { const w = naechstes(SP().wild.filter(w => w.da && (w.m?.lv || 1) < 3 && !PB.ARTEN[w.art].scheu).map(w => ({ x: w.f.g.position.x, z: w.f.g.position.z }))); return w && { ...w, t: 'Kleines Monster' }; };
let weg = 0, dreh = 0, yawAlt = null;

/* ---------- Schritte: t Titel, h Text, ort Ziel auf Karte und Wegweiser, da fertig, zeig Fingerzeig ---------- */
const S = [
  { t: 'Laufen', h: () => wahl3('Leg den Daumen links auf den Bildschirm und zieh.', 'Lauf mit W, A, S, D oder den Pfeiltasten.', 'Lauf mit dem linken Stick.'), zeig: 'links', da: () => weg > 8 },
  { t: 'Umsehen', h: () => wahl3('Wisch rechts über den Bildschirm. Es ist besser, wenn du siehst, was hinter dir steht.', 'Zieh mit der Maus. Es ist besser, wenn du siehst, was hinter dir steht.', 'Dreh den rechten Stick. Es ist besser, wenn du siehst, was hinter dir steht.'), zeig: 'rechts', da: () => dreh > 1.3 },
  { t: 'Reden', h: () => `Geh zur Lichtsäule. Dort wartet Nana Wolke. Drück dann ${wahl3('den roten Knopf oder A', 'E oder den roten Knopf', 'A')}.`, da: s => !!s.npc.Nana },
  { t: 'Karte', h: () => `${wahl3('Tippe auf die runde Karte oben rechts', 'Klick auf die runde Karte oben rechts', 'Öffne im Menü die Karte')}. Der gelbe Stern ist dein Ziel. Rote Kreuze wollen dir wehtun.`, puls: '#mini', da: () => !!LG.karteAuf },
  { t: 'Das Tor', h: () => 'Folge dem Stern zum Grenztor der Galgenwiese. Der Name ist ernst gemeint.', ort: W => { const t = W.id === 'hafen' && PB.weltkarte.torZu(W, 'wiese'); return t ? { x: t.x, z: t.z, t: 'Galgenwiese', tor: 1 } : null; }, da: s => s.insel !== 'hafen' && s.insel !== 'dorf' },
  { t: 'Der erste Kampf', h: () => 'Lauf in ein Monster hinein. Nimm für den Anfang ein kleines.', ort: () => nahesTier(), da: s => s.siege > 0 },
  { t: 'Anfreunden', h: () => 'Allein stirbt es sich schnell. Mach ein Monster müde und wähl dann „Anfreunden“.', ort: () => nahesTier(), da: s => s.team.length + s.lager.length > 1 },
  { t: 'Heilen', h: () => 'Berühr den Schrein. Er macht alle gesund. Frag nicht, woher er das nimmt.', ort: W => ({ x: W.c.schrein[0], z: W.c.schrein[1], t: 'Schrein' }), da: () => LG.schrein },
  { t: 'Überfall', h: () => `Auf den Wegen lauern Menschen. Meide die rote Fläche: Dort sehen sie dich. ${wahl3('Drück den Stick nur leicht', 'Drück C', 'Drück den Stick nur leicht')}, dann schleichst du. Von hinten überrumpelt startet ihr Team geschwächt.`, ort: () => { const F = PB.feinde?.L.find(F => F.da); return F ? { x: F.f.g.position.x, z: F.f.g.position.z, t: F.t.n } : null; }, da: s => besiegtF(s) },
  { t: 'Sternsplitter', h: () => 'Sammle einen Splitter an der Lichtsäule. Drei Stück brechen das Siegel des Wächters.', da: s => Object.values(s.splitter).some(L => (L || []).some(Boolean)) }
];
const stand = () => { const s = st(); if (!s) return null; if (!s.lehr || typeof s.lehr !== 'object') s.lehr = s.npc.Nana || s.siege > 0 ? { i: S.length, k: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 } } : { i: 0, k: {} }; s.lehr.k ||= {}; s.lehr.i = Math.min(S.length, Math.max(0, s.lehr.i | 0)); return s.lehr; };
const an = () => { const l = stand(); return l && l.i < S.length ? S[l.i] : null; };
/* Für die Zieltafel und den Wegweiser */
LG.ziel = () => { const q = an(); return q ? [`Einführung ${stand().i + 1} von ${S.length}: ${q.t}`, q.h()] : null; };
LG.ort = W => { const q = an(); return q?.ort?.(W) || null; };

/* ---------- Fingerzeig und Überspringen ---------- */
const hand = UI.el('<div id="lehrhand" aria-hidden="true"><i></i></div>'), kein = UI.el('<button id="lehrweg" class="kn">Einführung überspringen</button>'); $('#ui').append(hand); $('#links').insertBefore(kein, $('#chip'));
kein.onclick = async () => { if (!SP().frei()) return; if (!await UI.ja('Einführung überspringen?', 'Du findest alles im Menü unter „Anleitung“ wieder.', 'Überspringen', 'Weitermachen')) return; stand().i = S.length; zeige(); SP().sichere(); };
let zuletzt = '', t = 0;
const zeige = () => { const q = SP().modus === 'welt' && !UI.offen() ? an() : null, z = q?.zeig && !pult() ? q.zeig : ''; hand.className = z ? 'an ' + z + (finger() ? '' : ' maus') : ''; kein.style.display = an() ? 'block' : 'none'; $('#mini').classList.toggle('puls', q?.puls === '#mini'); const h = LG.ziel()?.join() || ''; if (h !== zuletzt) { zuletzt = h; SP().ziel(); } };
nach('tick', (dt, p, v, stehen) => {
  const l = stand(); if (!l) return; if (l.i < S.length) { if (v) weg += v * dt; const y = SP().cam.rotation.y, w = SP().blickwinkel?.() ?? y; if (yawAlt !== null && !stehen) { let d = Math.abs(w - yawAlt) % 6.283; if (d > Math.PI) d = 6.283 - d; if (d < 1 && !v) dreh += d; else if (d < 1) dreh += d * .5; } yawAlt = w; }
  if ((t -= dt) > 0) return; t = .25; const s = st(); if (l.i < S.length && SP().modus === 'welt' && (!UI.offen() || S[l.i].t === 'Karte') && S[l.i].da(s)) { const q = S[l.i]; l.i++; if (q.t === 'Laufen') dreh = 0; LG.karteAuf = LG.schrein = 0; PB.ton.fx('splitter'); PB.haptik?.(20); if (l.i >= S.length) ende(); else { UI.meld(`Gelernt: ${q.t}`, 1800); SP().sichere(); } } zeige();
});
const ende = async () => { const S_ = SP(); await new Promise(r => setTimeout(r, 900)); if (S_.frei()) await UI.hinweis('Das war die Einführung', `<p>Den Rest bringt dir die Welt bei. Nicht freundlich, aber gründlich.</p><p>Erhalten: ${S_.lohn({ beere: 3, keks: 2, taler: 50 })}</p><p>Alles zum Nachlesen steht im Menü unter <b>Anleitung</b>.</p>`, 'Weiter'); S_.sichere(); };
addEventListener('resize', () => zeige());

/* ---------- Hinweise im Kampf: je einer, beim ersten Mal ---------- */
const karte = UI.el('<div id="lehrkarte" class="tafel" role="status"><b></b><p></p><button class="kn">Verstanden</button></div>'); document.body.append(karte); const weg_ = () => karte.classList.remove('an'); karte.querySelector('button').onclick = weg_;
const KH = {
  a: ['Kämpfen oder befehlen', '„Kämpfen“: Deine Tiere entscheiden selbst. „Befehle“: Du entscheidest für jedes Tier.'],
  b: ['Anfreunden', 'Je müder ein Monster ist, desto eher kommt es mit. Honigkekse aus dem Beutel helfen.'],
  c: ['Elemente', 'Feuer schlägt Natur, Natur schlägt Wasser, Wasser schlägt Feuer. Eis schlägt Wind, Wind schlägt Erde, Erde schlägt Eis. Licht und Schatten schlagen sich gegenseitig.'],
  d: ['Reaktionen', 'Ein Elementangriff hinterlässt eine Spur, zum Beispiel „nass“. Triffst du danach mit einem anderen Element, passiert etwas. Meistens etwas Schlimmes.'],
  e: ['Bundkraft', 'Die Leiste ist voll. „Bundkraft“ trifft alle Gegner auf einmal. Heb sie dir für jemand Großen auf.'],
  f: ['Der Ort kämpft mit', 'Oben steht, was gleich passiert. Meint es der Ort böse, wähl „Befehle“ und dann „Schützen“. Manchmal hilft er auch. Dann aber allen.'],
  g: ['Absicht und Deckung', 'Unter jedem Gegner steht, was er gleich tut. Die goldenen Rauten sind seine Deckung. Triff ihn mit einem Element, gegen das er schwach ist. Ist die letzte Raute weg, setzt er einmal aus.']
};
let nr = 0, imKampf = false, zuletztK = '';
setInterval(() => {
  const s = st(), k = SP()?.modus === 'kampf'; if (!s || !k) { if (imKampf) { imKampf = false; weg_(); } return; } if (!imKampf) { imKampf = true; nr++; } const l = stand(), box = $('#befehle'), auf = box?.children.length && /Kämpfen/.test(box.textContent); if (!auf) { if (karte.classList.contains('an')) weg_(); return; } if (karte.classList.contains('an')) return;
  const txt = box.textContent, runde = +(/Runde (\d+)/.exec(txt)?.[1] || 1), voll = /Bundkraft\s*100/.test(txt), warn = !!PB.kampf.warnt, wild = /Anfreunden/.test(txt); const q = !l.k.a ? 'a' : voll && !l.k.e ? 'e' : warn && !l.k.f ? 'f' : runde > 1 && wild && !l.k.b ? 'b' : runde > 1 && !l.k.g ? 'g' : l.k.b && runde === 1 && nr > 1 && !l.k.c ? 'c' : l.k.c && runde > 1 && nr > 2 && !l.k.d ? 'd' : null; if (!q || zuletztK === nr + '_' + runde) return;
  l.k[q] = 1; zuletztK = nr + '_' + runde; karte.querySelector('b').textContent = KH[q][0]; karte.querySelector('p').textContent = KH[q][1]; karte.classList.add('an');
}, 350);

/* ---------- Anleitung zum Nachlesen ---------- */
const el = e => UI.elem(e), B = () => [
  ['Laufen und umsehen', `<p>${wahl3('Links ziehen: laufen. Rechts wischen: umsehen. Zwei Finger: Abstand der Kamera.', 'W, A, S, D: laufen. Maus ziehen: umsehen. Umschalt: rennen. E: ansprechen.', 'Linker Stick: laufen. Rechter Stick: umsehen. A: ansprechen. B halten: rennen.')}</p><p>A und B gibt es auch auf dem Bildschirm. B gedrückt halten heißt rennen. Rennen weckt schlafende Monster.</p><p><b>Schleichen:</b> ${wahl3('Stick nur leicht drücken oder auf das durchgestrichene Ohr tippen', 'C drücken', 'Stick nur leicht drücken')}. Der Ring um ein Monster zeigt, wie weit es dich hört: vorn weit, hinten kaum. Gras dämpft, Pfützen und Holz verraten dich. Kommst du unbemerkt an, starten die Gegner mit einem Viertel weniger KP.</p>`],
  ['Karte und Ziele', '<p>Der <b>gelbe Stern</b> ist dein nächstes Ziel. Eine Lichtsäule zeigt ihn auch in der Welt.</p><p><b>Rote Kreuze</b> suchen Streit. Auf der großen Karte kannst du auf jeden Punkt tippen und ihn als eigenes Ziel setzen.</p><p>Auf der Weltkarte reist du sofort in jede Region, in der du schon warst.</p>'],
  ['Kämpfen', '<p>„Kämpfen“: Deine Tiere entscheiden selbst. „Befehle“: Du entscheidest für jedes Tier.</p><p>Fähigkeiten kosten MP. „Schützen“ halbiert fast den Schaden. „Bundkraft“ trifft alle, sobald die Leiste voll ist.</p><p>Verliert ihr, wacht ihr am Schrein wieder auf. Meistens vollständig.</p>'],
  ['Elemente', `<p>Stark gegen:</p><p>${Object.entries(PB.STARK).map(([a, b]) => `${el(a)} schlägt ${el(b)}`).join('<br>')}</p>`],
  ['Reaktionen', `<p>Ein Elementangriff hinterlässt eine Spur. Trifft danach ein anderes Element, löst es eine Reaktion aus.</p><p>${Object.entries(PB.REAKTION).slice(0, 28).map(([k, r]) => `<b>${UI.esc(r.n)}</b> (${k.replace('+', ' und ')}): ${UI.esc(r.info)}`).join('<br>')}</p>`],
  ['Absicht und Deckung', '<p>Gegner legen ihren Zug vor der Runde fest. Er steht unter ihrem Namen, mit dem Ziel. <b>Rot</b> heißt: Das tut weh. Die Zahl an deinen Tieren zeigt, wie viele es auf sie abgesehen haben.</p><p>Die goldenen Rauten sind die Deckung. Ein Element, gegen das der Gegner schwach ist, schlägt eine Raute weg, ebenso eine Reaktion oder ein kritischer Treffer. Bundkraft nimmt zwei.</p><p>Ohne Deckung <b>taumelt</b> er: Er verliert einen Zug und nimmt 30 % mehr Schaden. So verhinderst du auch die großen Angriffe der Wächter. Solange ihre Deckung steht, kommt weniger durch.</p><p><b>Schützen</b> lohnt sich doppelt: Greift jemand gezielt ein Tier an, das sich schützt, prallt er ab und verliert ebenfalls eine Raute.</p>'],
  ['Besondere Kämpfe', '<p>Nicht jeder wilde Kampf läuft gleich ab. Was los ist, steht am Anfang groß im Bild.</p><p><b>Hinterhalt:</b> Sie sind zuerst dran. <b>Rudel:</b> Fällt das Leittier, geraten die anderen in Panik. <b>Hilferuf:</b> Einer ruft Verstärkung, wenn du ihn lässt. <b>Grabräuber:</b> Er will mit der Beute weg. Halte ihn auf, bevor er verschwindet. <b>Fluch:</b> Er springt auf den über, der zuschlägt. Licht löst ihn.</p><p><b>Wächter in Not</b> ändern mitten im Kampf ihr Verhalten. Heb dir also etwas auf.</p>'],
  ['Anfreunden', '<p>Mach ein wildes Monster müde und wähl „Anfreunden“. Je weniger KP es hat, desto eher kommt es mit.</p><p>Honigkekse aus dem Beutel helfen. Drei Tiere kämpfen im Team, der Rest wartet im Lager am Schrein.</p><p>Monster von Menschen lassen sich nicht anfreunden.</p>'],
  ['Menschen auf den Wegen', '<p>Manche Leute überfallen dich. Die <b>rote Fläche</b> am Boden zeigt, was sie sehen.</p><p>Kommst du von hinten, kannst du sie überrumpeln. Dann starten ihre Tiere mit weniger KP.</p><p>Verlierst du, nehmen sie dir etwas Geld ab. Besiegst du sie später, bekommst du es zurück. Nach 20 Minuten stehen sie wieder da, etwas stärker.</p>'],
  ['Punkte', '<p>Ab Stufe 5 bringt <b>jede Stufe einen Wertpunkt</b>. Damit stärkst du KP, MP, Angriff, Abwehr, Tempo oder Weisheit, jeden Wert bis zu zehnmal.</p><p>Alle fünf Stufen kommt ein <b>Skillpunkt</b> dazu. Es gibt drei Wege: Krallen, Fell und Seele. Zehn Punkte, fünfzehn Skills: Du musst dich entscheiden.</p><p>Verteilt wird unter „Team“, Tier antippen, „Punkte“. „Vorschlag“ nimmt dir die Arbeit ab, „Umlernen“ kostet Taler.</p>'],
  ['Attacken', '<p>Jedes Tier hat <b>eigene Attacken</b>, passend zu Art und Element. Neue lernt es auf bestimmten Stufen, die stärkste nach der Entwicklung.</p><p>Sechs kommen mit in den Kampf. Tauschen kannst du unter „Team“, Tier antippen, „Attacken“.</p><p><b>Lehrseiten</b> bringen Tieren etwas bei, das sie sonst nie lernen würden. Aus gutem Grund.</p>'],
  ['Beute und Ausrüstung', `<p>Besiegte Gegner, Truhen und Bündel am Wegrand lassen Ausrüstung fallen. Jedes Tier trägt <b>Waffe, Rüstung und Talisman</b>.</p><p>${PB.beute.SELTEN.map((q, i) => `<b class="s${i}">${q.n}</b>`).join(' · ')}</p><p>Epische und legendäre Stücke haben eine eigene Wirkung. Zwei oder drei Teile mit demselben Zeichen ◆ geben einen Setbonus.</p><p>Im <b>Inventar</b> kannst du anlegen, vergleichen, aufwerten, zerlegen und verkaufen. An der Werkbank wird aus Resten etwas Neues.</p><p>Monster mit ☠ über dem Kopf sind stärker. Dafür haben sie immer etwas Seltenes dabei.</p>`],
  ['Kleidung', `<p>Im Menü unter <b>Kleidung</b> ziehst du deine Figur um: Kopf, Gesicht, Hals, Oberteil, Hose, Schuhe, Hände und Rücken. Fast alles lässt sich färben. Dein Mitspieler sieht es sofort.</p><p>Neue Stücke gibt es in den <b>Schneidereien</b> und bei den Händlern. Jede Gegend verkauft etwas anderes. Manches liegt in Truhen, manches lassen Wächter und Vereine zurück.</p><p>Viele Stücke helfen ein wenig: ${Object.values(PB.kleider.ART).map(q => q[0]).join(', ')}. Wer eine ganze <b>Garnitur</b> trägt, bekommt noch etwas dazu.</p>`],
  ['Weltereignisse', `<p>Manchmal kippt die Welt für ein paar Minuten. Es trifft euch beide gleichzeitig. Unter der Uhr erscheint dann ein Zeichen. Tippe darauf, es sagt dir, was zu tun ist.</p><p>${Object.values(PB.ereignis?.ART || {}).map(q => `<b>${q.n}:</b> ${q.text}`).join('</p><p>')}</p>`],
  ['Schrein, Splitter, Wächter', '<p>Der Schrein heilt alle. Dort verschmilzt du auch Monster und tauschst dein Team aus.</p><p>In jeder Region liegen <b>drei Sternsplitter</b>. Sie brechen das Siegel. Dahinter wartet der Wächter, dahinter der nächste Weg.</p>'],
  ['Der Ort kämpft mit', '<p>Jeder Kampfplatz hat eine eigene Gemeinheit. Oben steht eine Warnung, eine Runde bevor sie zuschlägt.</p><p>„Schützen“ hilft fast immer.</p>'],
  ['Zusammen spielen', '<p>Tippe auf „Zusammen spielen“ und eröffne einen Raum. Schick den Link oder nenn den Code.</p><p>Ihr lauft gemeinsam durch die Welt, kämpft zusammen, tauscht Monster und könnt sie gemeinsam verschmelzen. Beide brauchen dieselbe Version: einmal neu laden genügt.</p>']
];
LG.buch = async () => { for (;;) { const L = B(), i = await UI.wahl({ titel: 'Anleitung', text: '', raster: true, opt: [...L.map(([t]) => ({ t })), { t: 'Einführung neu starten', info: 'Alle zehn Schritte noch einmal' }] }); if (i < 0) return false; if (i === L.length) { weg = dreh = 0; LG.karteAuf = LG.schrein = 0; stand().i = 0; stand().k = {}; SP().sichere(); return true; } await UI.hinweis(L[i][0], L[i][1], 'Zurück'); } };
LG.schritte = S.length; LG.S = S; LG.stand = stand;
})();
