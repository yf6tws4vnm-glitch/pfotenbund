/* Pawbound – Beute: Ausrüstung mit Seltenheit, Zusätzen, Sets und Wirkungen, dazu Material und Lehrseiten.
   Nur Daten und reine Regeln, läuft auch ohne Browser. Muss nach attacken.js geladen werden. */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, DINGE, FAEH } = PB, BE = PB.beute = {}, EL = Object.keys(PB.ELEMENTE), hat = (o, k) => Object.hasOwn(o, String(k));
BE.WERT = ['KP', 'MP', 'Angriff', 'Abwehr', 'Tempo', 'Weisheit'];
BE.PLATZ = { w: 'Waffe', r: 'Rüstung', t: 'Talisman' };
/* Seltenheit: Name, Farbe, Stärke, Zusätze, Gewicht */
BE.SELTEN = [['Gewöhnlich', '#a59c90', 1, 0, 58], ['Ordentlich', '#6fae5a', 1.22, 1, 27], ['Selten', '#4f9ae0', 1.5, 2, 11], ['Episch', '#a86ae0', 1.85, 3, 3.4], ['Legendär', '#ff9a2a', 2.2, 3, .6]].map(([n, f, k, z, g]) => ({ n, f, k, z, g }));
/* Grundstücke: Name, Platz, Anteil je Wert, Spruch */
BE.GRUND = {
  kralle: ['Schlachterkralle', 'w', { 2: 1 }, 'Der Schlachter vermisst sie. Der Schlachter vermisst auch die Hand.'], zahn: ['Fremder Eckzahn', 'w', { 2: .7, 4: .5 }, 'Passt niemandem. Beißt trotzdem.'], sichel: ['Erntesichel', 'w', { 2: .75, 0: .4 }, 'Die Ernte war gut. Fragt nicht, was gesät wurde.'],
  stab: ['Knochenstab', 'w', { 5: 1 }, 'Oberschenkel, geschätzt. Links, geschätzt.'], laterne: ['Seelenlaterne', 'w', { 5: .7, 1: .5 }, 'Flackert, wenn man lügt. Oder zieht es nur?'],
  rippen: ['Rippenpanzer', 'r', { 3: 1 }, 'Zwölf Paar. Eins davon ist nicht original.'], deckel: ['Sargdeckel', 'r', { 0: .7, 3: .5 }, 'Innen sind Kratzer. Von innen.'], mantel: ['Rabenmantel', 'r', { 3: .5, 4: .6 }, 'Ungefähr vierzig Raben waren dagegen.'], tuch: ['Leichentuch', 'r', { 0: .5, 5: .6 }, 'Einmal getragen. Sehr lange.'], blech: ['Kesselblech', 'r', { 3: .7, 2: .35 }, 'Klappert. Warnt alle. Auch dich.'],
  herz: ['Herz im Glas', 't', { 0: 1 }, 'Schlägt noch. Meistens nachts.'], pfote: ['Hasenpfote', 't', { 4: 1 }, 'Bringt Glück. Dem Hasen hat sie keins gebracht.'], auge: ['Auge im Glas', 't', { 5: .7, 4: .3 }, 'Es folgt dir. Es blinzelt nie zuerst.'], kette: ['Gebetskette', 't', { 1: 1.2 }, 'Neunundneunzig Perlen. Eine fehlt. Sie hat es genau gewusst.'], ohr: ['Ohr am Faden', 't', { 2: .6, 3: .4 }, 'Hört alles. Erzählt nichts. Der beste Freund.']
};
const NACH = ['des Nichtsterbenden', 'des Flüsterers', 'des Schlächters', 'des Totengräbers', 'des Davonlaufenden', 'des Wahnsinnigen'];
/* Wirkungen epischer Stücke */
BE.WIRKUNG = { zaehne: 'Heilt um 8 % des ausgeteilten Schadens', dorn: 'Wer den Träger direkt schlägt, nimmt 10 % davon selbst', scharf: '+10 % Chance auf Volltreffer', spar: 'Fähigkeiten kosten 15 % weniger MP', wach: 'Schlaf, Gift und Schwäche prallen in vier von zehn Fällen ab', elan: 'In der ersten Runde doppelt so schnell', schild: 'Der erste Treffer im Kampf tut nur halb so weh', glimm: 'Heilt nach jeder Runde 4 % der KP', gier: '+25 % Taler aus Kämpfen', ...Object.fromEntries(EL.map(e => ['el' + e, `Attacken mit ${e} treffen 14 % härter`])) };
/* Einzelstücke: Grundstück, Name, Wirkung, Spruch, Wächter */
BE.EINZEL = {
  geweih: ['sichel', 'Letztes Ende des Dämmerhirschs', 'Gegner unter 30 % KP nehmen 40 % mehr Schaden', 'Er senkt den Kopf. Er meint es höflich.', 'Daemmerhirsch'], schuppe: ['blech', 'Der letzte Nagel', 'Übersteht einmal je Kampf einen tödlichen Treffer mit 1 KP', 'Der Sarg war schon zu. Jemand hatte einen Nagel zu wenig.', 'Glutpanzer'],
  tinte: ['herz', 'Fremdes Herz', 'Heilt um 20 % des ausgeteilten Schadens', 'Es kennt deinen Namen. Du kennst seinen nicht.', 'Korallkrake'], maehne: ['stab', 'Frostige Grüße', 'Treffer frieren mit 15 % Chance fest', 'Steht auf der Karte. Darunter: „Bis gleich.“', 'Frostmaehne'], nacht: ['auge', 'Auge, das nachwächst', 'Volltreffer sind mehr als doppelt so stark', 'Es war schon dreimal weg.', 'Umbraxis'],
  kessel: ['laterne', 'Rede des Generaldirektors', 'Attacken gegen alle treffen 22 % härter', 'Vier Stunden. Ohne Pause. Mit Anwesenheitspflicht.', 'Direktor'], decke: ['tuch', 'Mutters Decke', 'Heilt nach jeder Runde 7 % der KP', 'Sie deckt dich zu. Ganz zu.', 'MutterWinter'],
  zwilling: ['zahn', 'Zwillingszahn', 'Der normale Angriff trifft 60 % härter und kommt fast immer zuerst', 'Wo ist der andere? Hinter dir.'], witwe: ['rippen', 'Witwenpanzer', 'Je gefallenem Freund 25 % mehr Schaden', 'Dreimal geerbt. Dreimal nicht überrascht.'], kraehe: ['mantel', 'Mantel der Krähen', 'Weicht 15 % aller Treffer aus', 'Darunter ist niemand. Manchmal nicht einmal du.'],
  hase: ['pfote', 'Pfote eines anderen Hasen', '+20 % Chance auf Volltreffer', 'Der Hase möchte sie zurück. Er wartet draußen.'], kasse: ['kette', 'Kassenbuch des Teufels', 'Fähigkeiten kosten 35 % weniger MP', 'Dein Name steht drin. Die Spalte daneben ist noch leer.'], fee: ['ohr', 'Zahnfee im Ruhestand', '+70 % Taler und mehr Beute aus Kämpfen', 'Sie nimmt jetzt auch Ohren.'], brand: ['kralle', 'Brandmal', 'Treffer setzen mit 25 % Chance in Brand', 'Es buchstabiert etwas. Es ist fast fertig.']
};
/* Sets: drei Teile, zwei Stufen. b2 = Prozent auf [KP, MP, ANG, ABW, TEM, WEI] */
BE.SET = {
  grab: ['Feierabend des Totengräbers', ['sichel', 'deckel', 'ohr'], [4, 0, 0, 10, 0, 0], 'Besiegt der Träger jemanden, heilt er sich um 18 %'], rudel: ['Das hungrige Rudel', ['zahn', 'blech', 'herz'], [0, 0, 10, 0, 4, 0], 'Beginnt jeden Kampf mit gestärktem Angriff'],
  raben: ['Die Rabenpost', ['kralle', 'mantel', 'pfote'], [0, 0, 4, 0, 12, 0], 'Handelt in der ersten Runde zuerst, +8 % Volltreffer'], kessel: ['Lohn des Kesselflickers', ['stab', 'blech', 'herz'], [12, 0, 0, 4, 0, 0], 'Beginnt jeden Kampf mit gestärkter Abwehr'], mond: ['Mondsucht', ['stab', 'tuch', 'auge'], [0, 4, 0, 0, 0, 10], 'Attacken gegen alle treffen 15 % härter'], see: ['Die Ersoffenen', ['laterne', 'tuch', 'kette'], [4, 18, 0, 0, 0, 0], 'Bekommt nach jeder Runde 7 % der MP zurück']
};

/* ---------- Rechnen ---------- */
const haupt = lv => 3.4 + lv * .13, neben = lv => 1.8 + lv * .075;
/* Prozent je Wert */
BE.werte = it => { const o = [0, 0, 0, 0, 0, 0], G = BE.GRUND[it.b][2], k = BE.SELTEN[it.s].k * (it.h / 100) * (1 + (it.p || 0) * .08); for (const i in G) o[i] += haupt(it.lv) * k * G[i]; for (const [i, v] of it.a) o[i] += v / 10; return o.map(v => Math.round(v * 10) / 10); };
BE.name = it => (it.u ? BE.EINZEL[it.u][1] : it.k ? `${BE.GRUND[it.b][0]} · ${BE.SET[it.k][0]}` : BE.GRUND[it.b][0] + (it.a.length ? ' ' + NACH[it.a[0][0]] : '')) + (it.p ? ` +${it.p}` : '');
BE.kraft = it => Math.round(BE.werte(it).reduce((a, v, i) => a + v * (i === 1 ? .6 : 1), 0) * 10 + (it.e ? 45 : 0) + (it.u ? 90 : 0) + (it.k ? 40 : 0));
BE.preis = it => Math.round((8 + it.lv * 2.4) * [1, 2.2, 5, 13, 34][it.s] * (1 + (it.p || 0) * .25));
BE.platz = it => BE.GRUND[it.b][1];
BE.wirkung = it => it.u ? BE.EINZEL[it.u][2] : it.e ? BE.WIRKUNG[it.e] : '';
const teile = m => Object.values(m.ausr || {}).filter(Boolean), sets = m => { const z = {}; for (const it of teile(m)) if (it.k) z[it.k] = (z[it.k] || 0) + 1; return z; };
BE.sets = sets;
PB.ausrWerte = m => { const o = [0, 0, 0, 0, 0, 0]; if (!m.ausr) return o; for (const it of teile(m)) BE.werte(it).forEach((v, i) => { o[i] += v; }); const Z = sets(m); for (const k in Z) if (Z[k] > 1) BE.SET[k][2].forEach((v, i) => { o[i] += v; }); return o; };
/* Kampfwirkungen als kurze Liste, wird mit in den Kampf genommen */
PB.ausrWirkung = m => { const L = []; for (const it of teile(m)) { if (it.u) L.push(it.u); else if (it.e) L.push(it.e); } const Z = sets(m); for (const k in Z) if (Z[k] > 2) L.push('set' + k); return L; };

/* ---------- Würfeln ---------- */
const nimm = (r, L, g = () => 1) => { let s = 0; for (const x of L) s += g(x); let v = r() * s; for (const x of L) if ((v -= g(x)) < 0) return x; return L[L.length - 1]; };
/* o: { lv, min, glueck (1 = normal), s, u, k, b, platz } */
BE.neu = (o = {}, r = Math.random) => {
  const lv = Math.max(1, Math.min(50, Math.round(o.lv || 1))), gl = o.glueck || 1; let s = o.u ? 4 : o.s ?? nimm(r, [0, 1, 2, 3, 4].filter(i => i >= (o.min || 0)), i => BE.SELTEN[i].g * (i > 1 ? gl : 1)), u = o.u, k = o.k;
  if (s === 4 && !u) u = nimm(r, Object.keys(BE.EINZEL).filter(q => !BE.EINZEL[q][4] && (!o.platz || BE.GRUND[BE.EINZEL[q][0]][1] === o.platz))); if (k && s < 2) s = 2; if (!k && !u && (s === 2 || s === 3) && r() < .24) { /* nur Sets, in denen das Gewünschte vorkommt */ const K = Object.keys(BE.SET).filter(q => BE.SET[q][1].some(g => (!o.b || g === o.b) && (!o.platz || BE.GRUND[g][1] === o.platz))); if (K.length) k = nimm(r, K); }
  const M = k && BE.SET[k][1], b = u ? BE.EINZEL[u][0] : k ? M.find(q => q === o.b) || M.find(q => BE.GRUND[q][1] === o.platz) || nimm(r, M) : o.b || nimm(r, Object.keys(BE.GRUND).filter(q => !o.platz || BE.GRUND[q][1] === o.platz)), it = { id: Math.floor(r() * 2821109907455).toString(36), b, s, lv, h: 90 + Math.floor(r() * 21), a: [] };
  const I = [0, 1, 2, 3, 4, 5]; for (let i = 0; i < BE.SELTEN[s].z; i++) { const q = I.splice(Math.floor(r() * I.length), 1)[0]; it.a.push([q, Math.round(neben(lv) * 10 * (.8 + r() * .4) * (s > 2 ? 1.25 : 1))]); }
  if (u) it.u = u; else if (s === 3 && !k) it.e = o.el && r() < .5 ? 'el' + o.el : nimm(r, Object.keys(BE.WIRKUNG)); if (k) it.k = k; return it;
};
/* Fremde oder alte Daten: nur, was es wirklich geben kann. Sonst null */
BE.sauber = it => {
  if (!it || typeof it !== 'object' || !hat(BE.GRUND, it.b)) return null; const g = (v, a, b, d) => Number.isFinite(+v) ? Math.round(Math.min(b, Math.max(a, +v))) : d, s = g(it.s, 0, 4, 0), lv = g(it.lv, 1, 50, 1), o = { id: /^[a-z0-9]{1,14}$/.test(it.id) ? it.id : PB.neueId(), b: it.b, s, lv, h: g(it.h, 90, 110, 100), a: [] }, da = new Set(), max = Math.round(neben(lv) * 10 * 1.2 * (s > 2 ? 1.25 : 1));
  for (const z of (Array.isArray(it.a) ? it.a : []).slice(0, BE.SELTEN[s].z)) if (Array.isArray(z) && [0, 1, 2, 3, 4, 5].includes(z[0]) && !da.has(z[0])) { da.add(z[0]); o.a.push([z[0], g(z[1], 1, max, 1)]); }
  if (s === 4) { if (!hat(BE.EINZEL, it.u) || BE.EINZEL[it.u][0] !== it.b) return null; o.u = it.u; } else if (hat(BE.SET, it.k) && s > 1 && BE.SET[it.k][1].includes(it.b)) o.k = it.k; else if (s === 3 && hat(BE.WIRKUNG, it.e)) o.e = it.e; const p = g(it.p, 0, 5, 0); if (p) o.p = p; if (it.z) o.z = 1; if (it.neu) o.neu = 1; return o;
};
BE.sauberAusr = a => { if (!a || typeof a !== 'object') return null; const o = {}; for (const p in BE.PLATZ) { const it = BE.sauber(a[p]); if (it && BE.platz(it) === p) { delete it.neu; o[p] = it; } } return Object.keys(o).length ? o : null; };

/* ---------- Material, Verbrauchsgüter, Lehrseiten ---------- */
const M = (n, wert, info) => ({ n, wert, info, mat: 1, nur: 1 });
Object.assign(DINGE, { schrott: M('Schrott', 3, 'War mal etwas. Kann wieder etwas werden'), essenz: M('Dunkle Essenz', 22, 'Bewegt sich, wenn man wegsieht'), seele: M('Seelensplitter', 120, 'Leise. Warm. Gehört jemandem') });
BE.TEIL = { Feuer: ['glutdruese', 'Glutdrüse', 'Noch warm. Bitte nicht drücken'], Natur: ['wurzelherz', 'Wurzelherz', 'Schlägt einmal im Jahr. Heute nicht'], Wasser: ['traenen', 'Tränenblase', 'Niemand weiß, wer geweint hat'], Eis: ['frostzahn', 'Frostzahn', 'Schmilzt nicht. Auch nicht im Mund'], Wind: ['sturmfeder', 'Sturmfeder', 'Fällt nach oben'], Erde: ['steinauge', 'Steinauge', 'Schaut immer nach unten'], Licht: ['lichtsplitter', 'Lichtsplitter', 'Zu hell für schöne Gedanken'], Schatten: ['schattenfaden', 'Schattenfaden', 'Ungefähr so lang wie du'] };
for (const e in BE.TEIL) { const [k, n, info] = BE.TEIL[e]; DINGE[k] = { ...M(n, 9, info), teil: e }; }
Object.assign(DINGE, {
  zorn: { n: 'Zorntrunk', info: 'Euer Team greift drei Runden stärker an', preis: 55, wert: 22, ab: 1, st: 'mut', alle: 1 }, salbe: { n: 'Eisensalbe', info: 'Euer Team hält drei Runden mehr aus', preis: 55, wert: 22, ab: 1, st: 'panzer', alle: 1 },
  gegengift: { n: 'Gegengift', info: 'Nimmt dem ganzen Team Gift, Brand, Schlaf und Schwäche', preis: 38, wert: 15, kur: 1, alle: 1 }, schwarznektar: { n: 'Schwarzer Nektar', info: 'Heilt einen Freund vollständig', preis: 130, wert: 52, ab: 2, heil: 1, min: 1 }
});
/* Lehrseiten: Attacken, die kein Tier von selbst lernt. Zwei je Element, vier für alle */
const SEITE = { Feuer: ['Fegefeuer|m3.b|saeule', 'Brennender Eid|p3.w|klinge'], Natur: ['Würgeranke|p2.v|ranken', 'Wald der Gehenkten|ma.o|ranken'], Wasser: ['Ertränken|m3.d|welle', 'Kielholen|p3.s|wirbel'], Eis: ['Todesstarre|m2.f|kristall', 'Eiserne Jungfrau|p3.k|kristall'], Wind: ['Kettenblitz|ma.x|blitz', 'Guillotine|p3.d|klinge'], Erde: ['Steinigung|p2.x|hagel', 'Lebendig begraben|m3.o|fels'], Licht: ['Jüngstes Gericht|m3.k|strahl', 'Blendwerk|ma.s|nova'], Schatten: ['Namenloser Griff|m2.v|geister', 'Mitternachtsmesse|ma.z|geister'], '': ['Trost der Verlorenen|ht|aura', 'Letztes Hemd|hf|aura', 'Blutschwur|tm|aura', 'Schwachstelle|eo|ring'] };
BE.SEITEN = []; for (const e in SEITE) SEITE[e].forEach((t, i) => { const [n, f, b] = t.split('|'), id = 'seite' + (e || 'Alle') + (i + 1); FAEH[id] = PB.baueAttacke(n, f, e || undefined, b, { seite: 1 }); DINGE['s_' + id] = { n: `Lehrseite: ${n}`, info: `${e ? `Für Tiere mit ${e}` : 'Für jedes Tier'}: ${FAEH[id].info}`, rolle: id, fuer: e || null, wert: 90, nur: 1 }; BE.SEITEN.push('s_' + id); });
BE.kannLernen = (m, k) => { const D = DINGE[k]; return !!D?.rolle && !(m.gelernt || []).includes(D.rolle) && !m.faeh.includes(D.rolle) && (!D.fuer || m.el === D.fuer || m.aspekt === D.fuer); };

/* ---------- Zerlegen, Aufwerten, Herstellen ---------- */
BE.zerlegt = it => { const o = { schrott: [1, 2, 4, 7, 12][it.s] + (it.p || 0) }; if (it.s > 1) o.essenz = [0, 0, 1, 3, 5][it.s]; if (it.s > 3) o.seele = 1; return o; };
BE.aufwert = it => { const p = it.p || 0; if (p > 4) return null; const o = { schrott: 3 + p * 3 + it.s * 2 }; if (p > 1 || it.s > 1) o.essenz = 1 + p; if (p > 3 || it.s > 3 && p > 2) o.seele = 1; return { d: o, taler: Math.round((14 + it.lv * 3) * (1 + p) * (1 + it.s * .4)) }; };
BE.WERK = [{ n: 'Grobe Arbeit', s: 1, teile: 4, d: { schrott: 5 }, taler: 40, info: 'Mindestens ordentlich' }, { n: 'Feine Arbeit', s: 2, teile: 8, d: { schrott: 12, essenz: 2 }, taler: 220, info: 'Mindestens selten' }, { n: 'Verbotene Arbeit', s: 3, teile: 14, d: { schrott: 25, essenz: 8, seele: 1 }, taler: 1200, info: 'Mindestens episch. Danach Hände waschen' }];
BE.genug = (s, d, taler = 0) => s.taler >= taler && Object.entries(d).every(([k, n]) => (s.beutel[k] || 0) >= n);
BE.zahle = (s, d, taler = 0) => { s.taler -= taler; for (const k in d) s.beutel[k] -= d[k]; };

/* ---------- Was ein Kampf abwirft ---------- → { d: { Ding: Zahl }, g: [Stücke] }
   o: { sterne, erst, pech, letzte }  pech = Stücke seit dem letzten epischen Fund. Nach 28 kommt sicher eins */
BE.wurf = (S, o = {}, r = Math.random) => {
  const d = {}, g = [], plus = (k, n = 1) => { d[k] = (d[k] || 0) + n; }; let pech = o.pech || 0; const wir = S.E.filter(u => u.seite === 0), fee = wir.some(u => u.m.eff?.includes('fee')) ? 1.6 : 1;
  const stueck = q => { if (g.length > 5) return; const it = BE.neu({ glueck: fee, ...q, ...(pech >= 28 && !q.u ? { min: 3 } : {}) }, r); pech = it.s > 2 ? 0 : pech + 1; it.neu = 1; g.push(it); };
  if (S.typ === 'duell') return { d, g, pech };
  if (S.typ === 'cup') { if (o.letzte) { stueck({ lv: Math.max(...S.E.map(u => u.m.lv)), min: 2 }); plus('essenz', 2); } return { d, g, pech }; }
  for (const u of S.E) { if (u.seite !== 1 || u.weg) continue; const lv = Math.min(50, u.m.lv + Math.floor(r() * 3) - 1), el = u.m.el, A = ARTEN[u.m.art], T = BE.TEIL[el];
    if (A.boss) { if (o.erst) { const e = Object.keys(BE.EINZEL).find(k => BE.EINZEL[k][4] === u.m.art); if (e) stueck({ lv: u.m.lv, u: e }); } stueck({ lv: u.m.lv, min: 2, el, glueck: 2 * fee }); stueck({ lv: u.m.lv, min: 1, el }); plus('essenz', 2 + (o.erst ? 2 : 0)); if (T) plus(T[0], 4); if (r() < .35) plus(nimm(r, BE.SEITEN)); continue; }
    const elite = !!(u.zug || u.dieb || u.leit), tr = S.typ === 'trainer'; if (T && r() < (elite ? 1 : .5)) plus(T[0], elite ? 3 : 1); if (r() < .3) plus('schrott', 1 + Math.floor(r() * 2)); if (r() < (elite ? 1 : tr ? .34 : .19) * fee) stueck({ lv, el, min: elite ? 2 : 0 }); if (r() < (elite ? .5 : .05)) plus('essenz'); if (r() < (elite ? .2 : .025)) plus(nimm(r, BE.SEITEN.filter(k => !DINGE[k].fuer || DINGE[k].fuer === el))); if (r() < .07) plus(nimm(r, ['zorn', 'salbe', 'gegengift', 'beere', 'tau']));
  }
  return { d, g, pech };
};
/* Unterm Ladentisch: wechselt alle 30 Minuten, für alle gleich */
BE.ware = (lv, z = PB.fach(30)) => { let n = z * 131 + 7; const r = () => PB.los(n++); return Array.from({ length: 6 }, (_, i) => { const it = BE.neu({ lv: lv + (i % 3) - 1, min: i < 2 ? 2 : i < 4 ? 1 : 0, glueck: 1.5 }, r); return { it, preis: Math.round(BE.preis(it) * 4.2 / 5) * 5 }; }); };
})();
