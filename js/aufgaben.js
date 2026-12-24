/* Pawbound – Aufgaben im Pfotenbuch: je Art fünf kleine Aufgaben, drei machen den Eintrag voll.
   Gezählt wird aus den Ereignissen des Kampfes. Die liegen zu zweit auf beiden Geräten vor, also zählt es für beide */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, INSELN, FAEH } = PB, AG = PB.aufgaben = {}, eigen = (o, k) => !!o && Object.hasOwn(o, k), obj = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, zahl = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0;
AG.NOETIG = 3; AG.HONIG = .25;
const SCHURKE = ['Klatschkoloss', 'Eisenstuhl', 'Dauergrinser'], WILD = new Set([...Object.values(INSELN).flatMap(i => (i.wild || []).map(w => w[0])), ...Object.values(PB.NACHTART || {}).flat()]);
/* Welche Sorte Eintrag: Vereinsbosse kämpfen nur einmal, deshalb gibt es dort nur eine Aufgabe */
AG.sorte = a => { const A = ARTEN[a]; return !A || A.tier ? '' : A.boss ? SCHURKE.includes(a) ? 'schurke' : 'waechter' : A.legende ? 'legende' : !A.von && WILD.has(a) ? 'wild' : 'wandel'; };
const attacken = a => [...new Set(Object.values(ARTEN[a].f))].filter(f => eigen(FAEH, f)), meister = a => { const F = ARTEN[a].f; return F[Math.max(...Object.keys(F).map(Number))]; };
AG.stufe = a => { const v = Object.values(PB.ENTWICKLUNG).find(e => e.zu === a); return ARTEN[a].legende ? 35 : Math.min(40, (v?.lv || 17) + 8); };
/* Alle Aufgaben einer Art mit Stand. s: Spielstand → [{ k, t, n, von, ok }] */
AG.liste = (a, s) => {
  const b = obj(obj(s.buch)[a]), so = AG.sorte(a), da = s.gefangen?.[a] ? 1 : 0, e = PB.ENTWICKLUNG[a], L = [], dazu = (k, t, n, von = 1) => L.push({ k, t, n: Math.min(von, n || 0), von, ok: (n || 0) >= von });
  const sieht = () => { const von = Math.min(3, attacken(a).length); dazu('attacken', von > 1 ? `${von} ihrer eigenen Attacken im Kampf sehen` : 'Eine eigene Attacke im Kampf sehen', (b.a || []).length, von); }, team = () => dazu('team', '5 Kämpfe im Team gewinnen', b.t, 5);
  if (so === 'schurke') dazu('sieg', 'Aus dem Amt jagen', da); if (so === 'waechter') { dazu('sieg', 'Besiegen', da); dazu('siegel', 'Alle Siegel vor dem großen Schlag brechen', b.g); dazu('bruch', 'Zweimal die Deckung brechen', b.b, 2); dazu('schwach', '5-mal an der Schwäche treffen', b.w, 5); dazu('heil', 'Gewinnen, ohne dass am Ende jemand am Boden liegt', b.o); }
  if (so === 'wild') { dazu('freund', 'Anfreunden', da); dazu('ruhe', 'Beim Schlafen oder Fressen beobachten', b.r); dazu('schwach', '3-mal an der Schwäche treffen', b.w, 3); sieht(); if (e) dazu('entwickeln', 'Die Verwandlung erleben', s.gefangen?.[e.zu] ? 1 : 0); else team(); }
  if (so === 'wandel' || so === 'legende') { dazu('freund', so === 'legende' ? 'Anfreunden' : 'Selbst eins haben', da); if (e) dazu('entwickeln', 'Die Verwandlung erleben', s.gefangen?.[e.zu] ? 1 : 0); else dazu('stufe', `Eins auf Stufe ${AG.stufe(a)} bringen`, b.s); team(); dazu('meister', `„${FAEH[meister(a)].n}“ lernen`, b.m); sieht(); }
  return L;
};
AG.noetig = a => AG.sorte(a) === 'schurke' ? 1 : AG.NOETIG;
AG.stand = (a, s) => { const L = AG.liste(a, s), n = L.filter(q => q.ok).length, von = AG.noetig(a); return { L, n, von, voll: L.length > 0 && n >= von }; };
AG.ARTEN = Object.keys(ARTEN).filter(a => AG.sorte(a));
AG.volle = s => AG.ARTEN.filter(a => AG.stand(a, s).voll);

/* ---------- Zählen ---------- */
const seite = (s, a) => (s.buch ||= {})[a] ||= {}, plus = (q, k, n = 1) => { q[k] = Math.min(99, (q[k] || 0) + n); };
/* ev: Ereignisse einer Runde, S: Kampf danach */
AG.zaehle = (s, S, ev) => {
  if (!s || !S || S.typ === 'duell' || !Array.isArray(ev)) return; const U = Object.fromEntries(S.E.map(u => [u.u, u])), art = id => { const a = U[id]?.m.art; return AG.sorte(a) ? a : null; };
  for (const e of ev) { if (!e || typeof e !== 'object') continue; const L = Array.isArray(e.L) ? e.L : [], von = U[e.u];
    if (e.t === 'aktion') { const a = art(e.u); if (a && e.f && attacken(a).includes(e.f)) { const q = seite(s, a), M = q.a ||= []; if (!M.includes(e.f) && M.length < 9) M.push(e.f); } if (von?.seite === 0) for (const l of L) if (l && U[l.u]?.seite === 1 && l.w > 1 && l.d > 0 && art(l.u)) plus(seite(s, art(l.u)), 'w'); }
    for (const l of L) if (l?.bruch && U[l.u]?.seite === 1 && AG.sorte(art(l.u)) === 'waechter') plus(seite(s, art(l.u)), 'b'); if (e.t === 'verpufft' && AG.sorte(art(e.u)) === 'waechter') seite(s, art(e.u)).g = 1; }
};
/* Nach einem Sieg. ich: eigene Nummer im Kampf */
AG.sieg = (s, S, ich = 0) => { if (!s || S.typ === 'duell') return; for (const a of new Set(S.E.filter(u => u.bes === ich).map(u => u.m.art))) if (AG.sorte(a)) plus(seite(s, a), 't'); if (S.E.every(u => u.seite || u.kp > 0)) for (const u of S.E) if (u.seite && AG.sorte(u.m.art) === 'waechter') seite(s, u.m.art).o = 1; };
/* Was am eigenen Tier hängt, wird festgehalten. Man darf es danach also ruhig verschmelzen */
AG.merke = s => { for (const m of [...s.team, ...s.lager]) { const so = AG.sorte(m.art); if (so !== 'wandel' && so !== 'legende') continue; const f = meister(m.art); if (m.lv >= AG.stufe(m.art)) seite(s, m.art).s = 1; if ((m.gelernt || []).includes(f) || m.faeh.includes(f)) seite(s, m.art).m = 1; } };
AG.ruhe = (s, a) => { if (AG.sorte(a) !== 'wild' || seite(s, a).r) return false; seite(s, a).r = 1; return true; };
/* Ein voller Eintrag macht das Anfreunden leichter. Zu zweit reicht es, wenn einer die Art kennt */
AG.vorteil = (S, voll) => { if (S.typ === 'wild') for (const u of S.E) if (u.seite === 1 && voll.includes(u.m.art)) { u.honig = (u.honig || 0) + AG.HONIG; } return S; };

/* ---------- Lohn: je Eintrag Taler, dazu Preise für viele Einträge ---------- */
AG.PREIS = { wild: 80, wandel: 150, waechter: 300, legende: 500, schurke: 150 };
AG.LOHN = [[3, { honig: 3 }], [8, { taler: 300, nektar: 3 }], [15, { gelee: 1, taler: 500 }], [25, { band: 'forscher' }], [40, { sternenherz: 1, taler: 2500 }], [60, { sternenherz: 2, taler: 6000 }], [80, { taler: 15000, torte: 5 }]];
PB.BAENDER.forscher = { n: 'Forscherband', f: '#c9b27a', s: [8, 18, 6, 6, 12, 18], nur: 1, info: 'MP und Weisheit +18 %, Tempo +12 %, KP +8 %, Angriff und Abwehr +6 %' };
/* Neu volle Einträge abrechnen → { neu: [Art], taler, preise: [[Zahl, Lohn]] } */
AG.rechne = s => { AG.merke(s); const neu = AG.volle(s).filter(a => !s.buchvoll[a]); let taler = 0; for (const a of neu) { s.buchvoll[a] = 1; taler += AG.PREIS[AG.sorte(a)]; } const n = Object.keys(s.buchvoll).length, preise = AG.LOHN.filter(([k]) => n >= k && !s.buchpreis[k]); for (const [k] of preise) s.buchpreis[k] = 1; return { neu, taler, preise }; };

/* ---------- Spielstand ---------- */
AG.sauber = q => { q = obj(q); const o = {}; for (const a of AG.ARTEN) { if (!eigen(q, a)) continue; const e = obj(q[a]), z = {}; for (const k of ['w', 't', 'b']) { const n = zahl(e[k], 99); if (n) z[k] = n; } for (const k of ['r', 'g', 'o', 's', 'm']) if (e[k]) z[k] = 1; const A = attacken(a), M = [...new Set(Array.isArray(e.a) ? e.a : [])].filter(f => A.includes(f)); if (M.length) z.a = M; if (Object.keys(z).length) o[a] = z; } return o; };
/* Wer schon lange spielt, fängt nicht bei null an */
AG.anfang = s => { const o = {}; for (const a of AG.ARTEN) { const da = eigen(s.gefangen, a), so = AG.sorte(a); if (!da && !eigen(s.gesehen, a) || so === 'schurke') continue; const z = o[a] = {}; if (so === 'waechter') { if (da) z.w = 2; continue; } z.a = attacken(a).slice(0, da ? 2 : 1); if (da) { z.t = 2; if (so === 'wild') z.w = 1; } } return o; };
AG.ganz = (o, s) => { o.buch = s.buch ? AG.sauber(s.buch) : AG.sauber(AG.anfang(o)); o.buchvoll = {}; for (const a of AG.ARTEN) if (eigen(obj(s.buchvoll), a)) o.buchvoll[a] = 1; o.buchpreis = {}; for (const [k] of AG.LOHN) if (eigen(obj(s.buchpreis), k)) o.buchpreis[k] = 1; return o; };
if (!PB.ui || !PB.abenteuer) return;

/* ---------- Im Spiel ---------- */
const UI = PB.ui, AB = PB.abenteuer, esc = UI.esc, SP = () => PB.spiel, st = () => PB.stand, neu0 = AB.neu, ganz0 = AB.ganz;
AB.neu = () => ({ ...neu0(), buch: {}, buchvoll: {}, buchpreis: {} }); AB.ganz = (o, s) => { ganz0(o, s); return AG.ganz(o, s); };
/* Vor und nach einem Kampf vergleichen: Was ist fertig geworden? */
let vorher = null; const bild = s => Object.fromEntries(AG.ARTEN.filter(a => s.gesehen[a] || s.gefangen[a]).map(a => [a, AG.liste(a, s).filter(q => q.ok).map(q => q.k)]));
AG.los = () => { vorher = bild(st()); };
/* Abrechnen und melden: höchstens zwei Zeilen, nie ein Fenster, außer bei einem Preis */
AG.pruefe = async (leise) => {
  const s = st(), r = AG.rechne(s), alt = vorher; vorher = null; let zeilen = [];
  if (r.neu.length) { s.taler += r.taler; PB.ton.fx('stern'); zeilen.push(`${r.neu.length === 1 ? `Eintrag voll: ${esc(ARTEN[r.neu[0]].n)}` : `${r.neu.length} Einträge im Pfotenbuch sind voll`}. Erhalten: ${r.taler} Taler`); }
  if (alt && !leise) { const F = []; for (const a in alt) if (!r.neu.includes(a) && !s.buchvoll[a]) for (const q of AG.liste(a, s)) if (q.ok && !alt[a].includes(q.k)) F.push([a, q]); if (F.length) { const [a, q] = F[0], z = AG.stand(a, s); zeilen.push(`Pfotenbuch, ${esc(ARTEN[a].n)}: ${q.t} ✓ (${z.n} von ${z.von})${F.length > 1 ? ` und ${F.length - 1} weitere` : ''}`); } }
  zeilen.slice(0, 2).forEach(t => UI.meld(t, 4200)); if (r.neu.length || r.preise.length) SP().sichere(); if (r.neu.length) PB.koop?.hallo(); if (r.preise.length) { const w = r.preise.map(([k, l]) => `${k} volle Einträge: <b>${SP().lohn(l)}</b>`); SP().sichere(); await UI.hinweis('Gründlich beobachtet!', `<p>Das Pfotenbuch nickt anerkennend. Bücher sollten das nicht können.</p><p class="mitte">${w.join('<br>')}</p>`); }
};
/* In der Welt: wer nah genug an einem schlafenden oder fressenden Monster steht, sieht zu */
let zeit = 0, bei = -1;
AG.tick = dt => { const S = SP(), s = st(); if (!s || S.modus !== 'welt' || !S.held || S.W?.innen) return; const p = S.held.g.position, i = S.wild.findIndex(w => w.da && (w.tat === 'schlaf' || w.tat === 'friss') && AG.sorte(w.art) === 'wild' && !s.buch[w.art]?.r && Math.hypot(w.f.g.position.x - p.x, w.f.g.position.z - p.z) < 7.5); if (i !== bei) { bei = i; zeit = 0; } if (i < 0 || (zeit += dt) < 1.1) return; const w = S.wild[i]; bei = -1; if (!AG.ruhe(s, w.art)) return; s.gesehen[w.art] = 1; const z = AG.stand(w.art, s); PB.ton.fx('klick'); if (z.voll) AG.pruefe(true); else UI.meld(`Pfotenbuch, ${esc(ARTEN[w.art].n)}: ${w.tat === 'schlaf' ? 'schläft' : 'frisst'}. Notiert ✓ (${z.n} von ${z.von})`, 3600); };
/* Abschnitt auf der Seite eines Monsters */
AG.seite = a => { const z = AG.stand(a, st()), so = AG.sorte(a); if (!z.L.length) return ''; return `<h3>Aufgaben <small>${z.voll ? 'Eintrag voll' : `${z.n} von ${z.von}`}</small></h3>${z.voll ? '<span class="agstempel">Erforscht</span>' : ''}<ul class="agliste">${z.L.map(q => `<li class="${q.ok ? 'ok' : ''}"><i>${q.ok ? '✓' : ''}</i><span>${esc(q.t)}</span>${q.von > 1 && !q.ok ? `<b>${q.n}/${q.von}</b>` : ''}</li>`).join('')}</ul><p class="agtext">${z.voll ? so === 'wild' ? 'Ihr kennt euch. Beim Anfreunden vertraut dir diese Art schneller.' : 'Mehr gibt es hier nicht zu wissen. Zum Glück.' : `${z.von === 1 ? 'Diese eine genügt' : z.L.length > z.von ? 'Drei genügen, egal welche' : 'Alle nötig'}. Lohn: ${AG.PREIS[so]} Taler${so === 'wild' ? ', und die Art lässt sich leichter anfreunden' : ''}.`}</p>`; };
})();
