/* Pawbound – Wiederkommen und Aufhören: Rückblick nach Pausen, Feierabend, „Letzte Runde?“ und Entscheidungen zu zweit */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, AB = PB.abenteuer, RG = PB.regeln, { ARTEN, INSELN } = PB, esc = UI.esc, SP = () => PB.spiel, st = () => PB.stand;
const RU = PB.rueck = { PAUSE: 3, zwei: false }, TAG = 864e5, hat = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

/* ---------- Was im Spielstand steht: die letzten Taten, der Stand am Morgen, die Entscheidungen des Mitspielers ---------- */
const ARTEN_ = { w: ARTEN, e: ARTEN, b: ARTEN, f: ARTEN, s: ARTEN, i: INSELN }, MASS = ['siege', 'arten', 'stufe', 'sterne', 'splitter', 'seiten'];
const zahl = v => Number.isFinite(+v) ? Math.max(0, Math.min(1e7, Math.floor(+v))) : 0;
RU.sauber = q => {
  q = q && typeof q === 'object' ? q : {}; const o = { taten: [], mit: {}, tag: zahl(q.tag), mass: {} };
  for (const t of (Array.isArray(q.taten) ? q.taten : []).slice(-6)) if (Array.isArray(t) && hat(ARTEN_, t[0]) && hat(ARTEN_[t[0]], t[1])) o.taten.push([t[0], t[1]]);
  for (const [a, m] of Object.entries(q.mit && typeof q.mit === 'object' ? q.mit : {})) if (hat(ARTEN, a) && ARTEN[a].boss && m && (m.w === 'e' || m.w === 'b')) o.mit[a] = { w: m.w, n: RG.text(m.n, 12) || 'Freund' };
  for (const k of MASS) o.mass[k] = zahl(q.mass?.[k]); return o;
};
{ const n0 = AB.neu, g0 = AB.ganz; AB.neu = () => ({ ...n0(), rueck: RU.sauber() }); AB.ganz = (o, s) => { const r = g0(o, s); o.rueck = RU.sauber(s?.rueck); return r; }; }
const R_ = () => st().rueck ||= RU.sauber();
RU.merk = (k, w) => { const L = R_().taten; if (hat(ARTEN_, k) && hat(ARTEN_[k], w)) { L.push([k, w]); if (L.length > 6) L.shift(); } };
RU.mass = s => ({ siege: s.siege || 0, arten: Object.keys(s.gefangen || {}).length, stufe: Math.max(0, ...s.team.map(m => m.lv)), sterne: PB.REIHE.filter(i => s.besiegt[INSELN[i].bossArt]).length, splitter: Object.values(s.splitter || {}).reduce((a, L) => a + (L || []).filter(Boolean).length, 0), seiten: Object.keys(s.seiten || {}).length });

/* ---------- Rückblick: nach mehr als drei Tagen schlägt Kasimir das Zählbuch auf ---------- */
const WORT = ['Null', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf']; let fort = 0;
RU.tage = n => `${WORT[n] || n} ${n === 1 ? 'Tag' : 'Tage'}`;
RU.gruss = n => PB.aus(n > 60 ? [`${RU.tage(n)} warst du fort. Ich hatte dich schon ausgetragen.`, `${RU.tage(n)} warst du fort. Dein Grabstein war halb bezahlt.`] : n > 13 ? [`${RU.tage(n)} warst du fort. Die Krähen haben schon gewettet.`, `${RU.tage(n)} warst du fort. Jemand hat in deinem Bett geschlafen, und er war kalt.`] : [`${RU.tage(n)} warst du fort. Das Land steht noch, frag nicht, wie.`, `${RU.tage(n)} warst du fort. Ich habe mitgezählt, ich zähle ja alles.`, `${RU.tage(n)} warst du fort. Vermisst hat dich nur, wer Hunger hatte.`]);
const TAT = { w: a => `${ARTEN[a].n} besiegt`, e: a => `${ARTEN[a].n} erlöst`, b: a => `${ARTEN[a].n} wieder angekettet`, s: a => `${ARTEN[a].n} gestürzt`, f: a => `${ARTEN[a].n} als Freund gewonnen`, i: i => `${INSELN[i].n} erreicht` };
/* Die jüngste große Tat zählt mehr als ein neuer Freund oder ein neuer Ort danach */
RU.zuletzt = s => { const L = [...(s.rueck?.taten || [])].reverse(), q = L.find(t => 'ebs'.includes(t[0])) || L.find(t => t[0] === 'w') || L[0]; return q ? { k: q[0], a: q[1], t: TAT[q[0]](q[1]) } : s.siege ? { t: `${s.siege} ${s.siege === 1 ? 'Kampf' : 'Kämpfe'} gewonnen` } : null; };
RU.start = (s, jetzt = Date.now()) => {
  fort = s.zuletzt && s.dauer > 120 ? Math.floor((jetzt - s.zuletzt) / TAG) : 0; const h = Math.floor((jetzt - new Date(jetzt).getTimezoneOffset() * 6e4) / TAG), r = s.rueck ||= RU.sauber(); if (r.tag !== h) { r.tag = h; r.mass = RU.mass(s); } RU.gezeigt = s.dauer || 0; return fort;
};
const zeile = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
RU.blatt = (s, n, offen) => { const z = RU.zuletzt(s), m = z && s.rueck.mit[z.a]; return `<p><i>„${RU.gruss(n)}“</i></p><dl class="rueck">${z ? zeile('Zuletzt', esc(z.t)) : ''}${m ? zeile(esc(m.n), m.w === z.k ? 'hat dasselbe getan' : m.w === 'e' ? 'hat ihn erlöst' : 'hat ihn wieder angekettet') : ''}${zeile('Offen', esc(offen))}</dl>`; };
/* Nächstes großes Ziel: erst die Einführung, dann der Wächter hier, dann die nächste offene Region. „Offen“ und „Dorthin“ meinen immer dasselbe */
const woanders = () => { const S = SP(), KA = PB.weltkarte, s = st(), hier = S.W?.c?.boss && !s.besiegt[S.W.c.bossArt]; if (!KA || hier || PB.lehrgang?.ziel()) return null; const i = KA.fern(); return i && i !== s.insel ? i : null; };
RU.offen = () => { const i = woanders(); return i ? `${ARTEN[INSELN[i].bossArt].n} wartet: ${INSELN[i].n}.` : SP().zielText()[1]; };
/* Wohin zeigt „Dorthin“? In eine Region, die man kennt, reist man. Sonst dreht sich der Blick zum Wegweiser */
const dorthin = async () => {
  const S = SP(), KA = PB.weltkarte, i = woanders(); if (i && KA.war(i) && KA.offen(i)) return S.reise(i); const z = KA.haupt(); S.ziel(); document.querySelector('#links').classList.remove('knapp');
  if (z) { const p = S.held.g.position; S.blick = [Math.atan2(p.x - z.x, p.z - z.z), .2]; UI.meld(`Dort entlang: ${z.t || 'zum Ziel'}`, 3600); }
};
RU.zeig = async () => { if (fort <= RU.PAUSE || !st() || !SP().frei()) return false; const n = fort; fort = 0; PB.ton.fx('fern'); const i = await UI.wahl({ titel: 'Kasimirs Zählbuch', text: RU.blatt(st(), n, RU.offen()), zurueck: 'Erst einmal umsehen', opt: [{ t: 'Dorthin', rot: true }] }); if (i === 0) await dorthin(); return true; };

/* ---------- Feierabend: was heute geschafft ist, was liegen bleiben darf, womit es weitergeht ---------- */
RU.getan = (s, m = s.rueck.mass) => { const j = RU.mass(s), d = k => j[k] - (m[k] || 0), L = [], z = (n, a, b) => n > 0 && L.push(`${n} ${n === 1 ? a : b}`); if (d('sterne') > 0) L.push(`Stern ${j.sterne} von 5`); z(d('arten'), 'neue Art', 'neue Arten'); if (d('stufe') > 0 && m.stufe) L.push(`Stufe ${m.stufe} → ${j.stufe}`); z(d('siege'), 'Sieg', 'Siege'); z(d('splitter'), 'Splitter', 'Splitter'); z(d('seiten'), 'Buchseite', 'Buchseiten'); return L.slice(0, 4); };
RU.liegt = s => { const L = []; if (s.team.some(PB.punkte.offen)) L.push('Punkte zum Verteilen'); if (s.eier?.length) L.push(s.eier.length === 1 ? 'ein Ei' : `${s.eier.length} Eier`); const b = s.npc.idorf && PB.dorf.bittenOffen(); if (b) L.push(b === 1 ? 'eine Bitte am Dorfbrett' : `${b} Bitten am Dorfbrett`); if (s.inv?.some(i => i.neu)) L.push('ungesehene Beute'); return L.slice(0, 2); };
const ABEND = { bett: ['Das Bett ist noch warm. Diesmal von dir.', 'Draußen ruft etwas deinen Namen. Es kann warten.'], stern: ['Der Himmel hält. Die Knie nicht mehr so.', 'Einer weniger, der nachts ruft.'], runde: ['Letzte Runde. Der Wirt stellt schon die Stühle hoch.', 'Ihr habt es abgemacht. Niemand schreibt mit, außer Kasimir.'] };
RU.feier = async (art = 'bett') => {
  const s = st(); if (!s) return; const G = RU.getan(s), L = RU.liegt(s); if (art === 'bett' && (!G.length || s.dauer - (RU.gezeigt || 0) < 480)) return; RU.gezeigt = s.dauer;
  const i = await UI.wahl({ titel: 'Feierabend?', text: `<p><i>${PB.aus(ABEND[art])}</i></p><dl class="rueck">${zeile('Heute', G.join(', ') || 'da gewesen, und das zählt')}${L.length ? zeile('Bleibt liegen', `${L.join(', ')}. Läuft nicht weg.`) : ''}${zeile('Nächstes Mal', esc(RU.offen()))}</dl>`, zurueck: 'Weiterspielen', opt: [{ t: 'Für heute Schluss', info: 'Alles ist gespeichert' }] });
  if (i === 0) await SP().heim();
};

/* ---------- Zu zweit: „Letzte Runde?“ ---------- */
const KO = PB.koop, N = PB.funk, name = () => KO.P?.name || 'Dein Mitspieler', FRISCH = 6e5; let rd = {};
const jung = t => t && Date.now() - t < FRISCH, einig = () => { if (!rd.fest && jung(rd.ich) && jung(rd.du)) { rd.fest = true; PB.ton.fx('bund'); UI.meld('Abgemacht: Nach dem nächsten Kampf ist Schluss.', 4600); return true; } return rd.fest; };
RU.frage = () => { if (!N.an || !KO.P || rd.fest) return; rd.ich = Date.now(); N.sende('letzte', 1); PB.ton.fx('geste'); if (!einig()) UI.meld(`Du fragst: Letzte Runde? ${name()} kann mit 👍 zustimmen.`, 4200); };
N.auf('letzte', () => { if (!KO.P || rd.fest) return; rd.du = Date.now(); PB.ton.fx('geste'); if (!einig()) UI.meld(`${name()} fragt: Letzte Runde? Zustimmen mit 👍 bei den Gesten.`, 6000); });
{ const g0 = KO.geste; KO.geste = i => { g0(i); if (i === 4 && jung(rd.du) && !jung(rd.ich)) RU.frage(); }; }
N.auf('ende', () => { rd = {}; warten = null; schau = null; });
/* Nach jedem Kampf: Ist die letzte Runde vorbei, kommt für beide die Karte */
RU.nachKampf = async () => { if (!rd.fest) return; rd = {}; await RU.feier('runde'); };
{ const L = document.querySelector('#gesten'), b = UI.el('<button class="kn letzte">Letzte Runde?</button>'); b.onclick = () => { RU.frage(); L.classList.remove('an'); }; L?.append(b); }

/* ---------- Zu zweit: Erlösen oder Anketten ----------
   Jeder entscheidet für seine eigene Geschichte. Erst wenn beide gewählt haben, sieht man, was der andere getan hat */
let warten = null, schau = null; const FERTIG = { e: 'Erlöst', b: 'Angekettet' };
const SATZ = {
  ee: n => [`Ihr lasst beide los. Es wird still, und keiner von euch will als Erster etwas sagen.`, `Zwei Paar Hände, ein Grab. ${n} hat sogar Blumen dabei. Die Hälfte ist Unkraut.`],
  bb: n => [`Zwei Ketten an einem Hals. Er sieht euch nacheinander an, als hätte er euch beide schon einmal geträumt.`, `${n} zieht fest, du auch. Ihr nickt euch zu wie Leute, die zusammen etwas vergraben haben.`],
  eb: n => [`Du lässt ihn gehen. ${n} hält das andere Ende der Kette. Einer von euch schläft heute gut.`, `Bei dir ist es jetzt still. Bei ${n} brennt noch Licht. Ihr einigt euch darauf, nicht darüber zu reden.`],
  be: n => [`${n} lässt ihn gehen. Du hältst das andere Ende der Kette. Einer von euch schläft heute gut.`, `${n} weint ein bisschen. Du zählst schon das Geld. Beides ist menschlich, eins davon ist wärmer.`]
};
RU.paar = (ich, du, n) => PB.aus(SATZ[ich + du](n));
RU.wahl = async (a, w) => {
  RU.merk(w, a); if (!N.an || !KO.P) return; N.sende('wahl', { a, w }); if (!RU.zwei) return;
  if (!warten || warten.a !== a) { const fenster = UI.warte(`${name()} überlegt noch`, 'Man hört es bis hierher.', 'Nicht warten'); await Promise.race([fenster.p, new Promise(ok => { schau = { a, ok }; setTimeout(ok, 45000); })]); schau = null; fenster.zu(); }
  if (warten?.a === a) await RU.szene(a, w, warten.w); warten = null;
};
N.auf('wahl', d => { const s = st(); if (!s || !KO.P || !d || !hat(ARTEN, d.a) || !ARTEN[d.a].boss || d.w !== 'e' && d.w !== 'b') return; R_().mit[d.a] = { w: d.w, n: name() }; SP().sichere(); warten = { a: d.a, w: d.w }; if (schau?.a === d.a) schau.ok(); else UI.meld(`${name()} hat über ${ARTEN[d.a].n} entschieden.`, 3400); });
/* Beide Figuren stehen sich gegenüber und nicken oder schütteln den Kopf, dann der Satz dazu */
RU.szene = async (a, ich, du) => {
  const S = SP(), n = name(), P = KO.P?.fig, h = S.held; PB.ton.fx(ich === du ? 'fern' : 'verweht');
  if (P && h && KO.hier() && S.frei()) { const p = h.g.position, q = P.g.position; h.g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); const alt = S.modus; S.modus = 'schau'; h.geste?.(ich === du ? 'nicken' : 'nein'); P.geste?.(ich === du ? 'nicken' : 'achsel'); await UI.warte(1300); if (S.modus === 'schau') S.modus = alt; }
  await UI.hinweis(ARTEN[a].n, `<div class="paarung wahlp"><div class="${ich}"><b>Du</b><span>${FERTIG[ich]}</span></div><div class="${du}"><b>${esc(n)}</b><span>${FERTIG[du]}</span></div></div><p>${esc(RU.paar(ich, du, n))}</p><p class="leise">Beides gilt. Jeder trägt seine eigene Geschichte weiter.</p>`);
};
/* Leute, die den Wächter kannten, sprechen beide an, solange beide dastehen */
RU.beide = a => {
  const m = st().rueck?.mit[a], w = st().wahl[a]; if (!m || !w || !KO.P || !KO.hier()) return []; const n = m.n; return [PB.aus(m.w === w ? w === 'e' ? [`Und du, ${n}, warst auch dabei. Danke. Oder wie man das nennt.`, `${n} hat ihn auch gehen lassen, höre ich. Dann war es wohl kein Versehen.`] : [`Und ${n} hat auch zugezogen. Doppelt hält besser. Fragt ihn lieber nicht.`, `Ihr zwei gebt euch wenigstens Mühe. Er hat jetzt zwei Ketten.`] : w === 'e' ? [`${n} erzählt es anders. Bei ${n} liegt er noch an der Kette.`, `Einer von euch hat geweint, der andere hat abgeschlossen. Ich sage nicht, wen ich lieber zum Essen einlade.`] : [`${n} hat ihn gehen lassen. Du nicht. Setzt euch bitte nicht nebeneinander.`, `Bei ${n} ist er frei. Komisch, wie verschieden zwei Leute dasselbe Tier ansehen.`])];
};
})();
