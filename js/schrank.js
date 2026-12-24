/* Pawbound – Kleiderschrank: Besitz, Fundorte, Wirkung, Anprobe und die Schneidereien */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, AB = PB.abenteuer, RG = PB.regeln, { INSELN, ARTEN, KLEIDUNG: K, KLEIDPLATZ: PLATZ, KLEIDGRUND: GRUND, KLEIDFARBE: FARBE, GARNITUR } = PB, esc = UI.esc, el = UI.el, SP = () => PB.spiel, st = () => PB.stand, KL = PB.kleider = {};
const nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; }, ALLE = Object.values(K).flatMap(l => Object.values(l)), key = d => d.p + ':' + d.id;
KL.ALLE = ALLE;

/* ---------- Besitz im Spielstand: { 'platz:stück': 1 gesehen, 2 neu } ---------- */
const sauber = q => { const o = {}; if (q && typeof q === 'object' && !Array.isArray(q)) for (const d of ALLE) if (!d.start && q[key(d)]) o[key(d)] = q[key(d)] === 2 ? 2 : 1; return o; };
const neu0 = AB.neu, ganz0 = AB.ganz; AB.neu = () => ({ ...neu0(), kleider: sauber() }); AB.ganz = (o, s) => { ganz0(o, s); o.kleider = sauber(s.kleider); return o; };
KL.sauber = sauber; KL.hat = (p, id, s = st()) => { const d = K[p]?.[id]; return !!d && (!!d.start || !!s?.kleider?.[p + ':' + id]); };
KL.zahl = (s = st()) => ALLE.filter(d => KL.hat(d.p, d.id, s)).length;

/* ---------- Funde und Trophäen ergeben sich aus dem, was schon geschafft ist. Alte Spielstände bekommen sie nachträglich ---------- */
const reif = (d, s) => d.fund ? !!s.truhen?.[d.fund[0]]?.[d.fund[1]] : d.troph ? !!s.besiegt?.[INSELN[d.troph].bossArt] : d.schurke ? PB.SCHURKENREIHE.filter(k => PB.schurken.lage(s, k) === 'aus').length >= d.schurke : false;
KL.reif = reif; let warten = [], uhr = 0;
KL.pruefe = () => { const s = st(); if (!s?.kleider) return []; const N = ALLE.filter(d => !d.start && !s.kleider[key(d)] && reif(d, s)); for (const d of N) s.kleider[key(d)] = 2; if (N.length) { warten.push(...N); clearTimeout(uhr); uhr = setTimeout(sagen, 5200); } return N; };
function sagen() { if (!st() || !SP()?.frei()) { uhr = setTimeout(sagen, 1500); return; } const N = warten; warten = []; if (!N.length) return; PB.ton.fx('truhe'); UI.meld(`Neu im Kleiderschrank: ${N.slice(0, 3).map(d => d.n).join(', ')}${N.length > 3 ? ` und ${N.length - 3} weitere` : ''}`, 5200); }

/* ---------- Wirkung: kleine Vorteile, zusammengezählt und gedeckelt ---------- */
const ART = { lauf: ['Tempo', '+', 15], leise: ['Unauffällig', '+', 40], taler: ['Taler', '+', 35], rabatt: ['Preise', '−', 15], fund: ['Fundglück', '+', 40], xp: ['Erfahrung', '+', 15], heil: ['Erholung', '+', 30] };
KL.ART = ART;
KL.garnitur = a => Object.values(GARNITUR).filter(g => Object.entries(g.teile).every(([p, id]) => (a[p] || GRUND[p]) === id));
KL.wirk = a => { const o = {}; const dazu = w => { for (const k in w || {}) o[k] = Math.min(ART[k][2], (o[k] || 0) + w[k]); }; for (const p in K) dazu(K[p][a[p] || GRUND[p]]?.wirk); for (const g of KL.garnitur(a)) dazu(g.wirk); return o; };
const merk = new WeakMap(); KL.w = k => { const a = st()?.avatar; if (!a) return 0; let w = merk.get(a); if (!w) merk.set(a, w = KL.wirk(a)); return (w[k] || 0) / 100; };
KL.text = w => Object.entries(w || {}).map(([k, v]) => `${ART[k][0]} ${ART[k][1]}${v} %`).join(' · ');
KL.preis = p => Math.max(1, Math.round(p * (1 - KL.w('rabatt'))));
/* Nach einem Sieg steckt manchmal noch etwas in der Tasche */
KL.tasche = () => Math.random() < KL.w('fund') ? { [['beere', 'beere', 'tau', 'honig', 'nektar'][Math.random() * 5 | 0]]: 1 } : null;

/* ---------- Schneidereien ---------- */
const SHOP = KL.SHOP = {
  hafen: { n: 'Fadenrich', laden: 'Zum letzten Faden', spruch: 'Ich nähe alles. Stoff, Leder, Leute. Leute kosten extra.', gruss: ['Du trägst das wirklich? Freiwillig?', 'Setz dich nicht. Da liegt eine Nadel. Irgendwo. Ich suche sie seit Jahren.'], ort: [-6, 26, 1.57], f: '#6a2430' },
  dorf: { n: 'Tante Filz', laden: 'Filzstube', spruch: 'Ich messe nur schnell. Für Kleid und Kiste. Das spart einen Weg.', gruss: ['Komm rein, Kind. Oder raus. Bei dem Loch in der Wand ist das egal.'], ort: [-6, 34, 1.57], f: '#4a5a3a' },
  unterlinden: { n: 'Herr Saum', laden: 'Nachlass Saum', spruch: 'Alles aus erster Hand. Die Hand war kalt.', gruss: ['Ware von gestern. Träger von vorgestern.', 'Falls du einen Namen im Kragen findest: Sprich ihn nicht laut aus.'], ort: [-6, 32, 1.57], f: '#2a2630' },
  kielholm: { n: 'Takel-Mette', laden: 'Treibgut und Tuch', spruch: 'Das Meer gibt alles zurück. Außer die Leute darin.', gruss: ['Ist noch feucht. Trocknet am Körper.'], ort: [6, 21, -2.98], f: '#2f4a5a' },
  schlacke: { n: 'Nadel Neun', laden: 'Kammer für Berufskleidung', spruch: 'Jedes Stück ist geprüft. Der Prüfer hat es nicht überlebt. Das Stück schon.', gruss: ['Größe? Egal. Hier gibt es nur eine.'], ort: [-5, 34, 1.57], f: '#6a5238' },
  rost: { n: 'Öse', laden: 'Blech und Futter', spruch: 'Rostet nicht. Doch. Rostet.', gruss: ['Beim Hinsetzen quietscht es. Dann weißt du, dass du noch lebst.'], ort: [-7, 38, 2.05], f: '#8a4a22' },
  ofen: { n: 'Frau Docht', laden: 'Wärmestube Docht', spruch: 'Hier friert jeder. In Eisen friert man wenigstens würdevoll.', gruss: ['Fass das nicht mit der Zunge an. Das muss ich dreimal am Tag sagen.'], ort: [6, 35, -1.33], f: '#7a2a1a' }
};
KL.ware = id => ALLE.filter(d => d.wo === id).sort((a, b) => a.preis - b.preis);
KL.wo = d => d.start ? 'Von Anfang an dabei' : d.wo ? `${(SHOP[d.wo] || PB.HAENDLER[d.wo]).laden}, ${INSELN[d.wo].n}` : d.fund ? `Aus einer Truhe, ${INSELN[d.fund[0]].n}` : d.troph ? `Geschenk von ${ARTEN[INSELN[d.troph].bossArt].n}` : d.schurke ? d.schurke === 1 ? 'Besiege einen der drei Vereine' : 'Besiege alle drei Vereine' : '';

/* ---------- Kleiderschrank und Anprobe in einem Fenster ---------- */
const TON = ['#17131a', '#2a2830', '#4a4440', '#8a8478', '#d8ceba', '#5a1420', '#8a1a26', '#a8583a', '#6a5238', '#a8803a', '#c8a02a', '#3f4a38', '#2f5a4a', '#2f3f52', '#3a6a8a', '#4a3a5a', '#8a4a7a'];
const BLICK = { kopf: [1.52, 1.5, 2.1], gesicht: [1.5, 1.47, 1.7], hals: [1.4, 1.3, 1.9], oben: [1.15, 1.06, 2.9], unten: [.85, .55, 3], schuh: [.62, .25, 2.3], hand: [1.0, .82, 2.3], ruecken: [1.1, 1, 3.7], satz: [1.0, .86, 4.1] };
KL.auf = (laden, name = '') => new Promise(ok => {
  const s = st(), a = RG.sauberAvatar(s.avatar), W = laden ? KL.ware(laden) : null, PL = laden ? Object.keys(K).filter(p => W.some(d => d.p === p)) : [...Object.keys(K), 'satz'], blick = { y: 1, z: .86, w: 4.1 };
  let p = PL.includes('oben') ? 'oben' : PL[0], gekauft = 0, fach = '';
  const d = UI.zeig(`<h2>${esc(laden ? name : 'Kleiderschrank')}</h2><div class="werk schrank ${laden ? 'laden' : ''}"><div class="puppe"><canvas class="dreh"></canvas><p class="traegt"></p></div><div class="faecher"><div class="reiter"></div><div class="stuecke"></div><div class="detail"></div><div class="tupfer"></div></div></div><div class="reihe"><button class="kn rot" data-ok data-weiter>Anziehen</button><button class="kn" data-zufall>Zufällig</button><button class="kn" data-zu>Zurück</button></div>`, true, laden ? '' : 'schrankfen'), $ = q => d.querySelector(q);
  const V = UI.vorschau($('.dreh'), () => PB.mensch(RG.sauberAvatar(a)), blick), ist = q => a[q] || GRUND[q], neues = q => ALLE.some(x => x.p === q && s.kleider[key(x)] === 2);
  const zieh = (q, id) => { if (id === GRUND[q]) delete a[q]; else a[q] = id; if (q === 'kopf') a.kopf = id; };
  const zeige = (frisch = 1) => {
    const rr = $('.reiter'), oben = $('.stuecke').scrollTop, links = rr.scrollLeft; [blick.y, blick.z, blick.w] = BLICK[p]; rr.innerHTML = ''; for (const q of PL) { const b = el(`<button class="kn ${q === p ? 'an' : ''}" data-p="${q}">${q === 'satz' ? 'Garnituren' : PLATZ[q]}${!laden && q !== 'satz' && neues(q) ? '<i></i>' : ''}</button>`); b.onclick = () => { if ((q === 'ruecken') !== (p === 'ruecken')) blick.wende = q === 'ruecken' ? 2.6 : .45; p = q; PB.ton.fx('klick'); zeige(0); }; $('.reiter').append(b); }
    const L = $('.stuecke'); L.innerHTML = '';
    if (p === 'satz') for (const g of Object.values(GARNITUR)) { const T_ = Object.entries(g.teile), n = T_.filter(([q, id]) => KL.hat(q, id)).length, da = n === T_.length, b = el(`<button class="kn satz ${KL.garnitur(a).includes(g) ? 'an' : ''}"><b>${esc(g.n)}</b><small>${n} von ${T_.length}: ${T_.map(([q, id]) => `<span class="${KL.hat(q, id) ? 'da' : ''}">${esc(K[q][id].n)}</span>`).join(', ')}</small><small class="wk">${KL.text(g.wirk)}</small></button>`); b.onclick = () => { for (const [q, id] of T_) zieh(q, id); PB.ton.fx('klick'); zeige(); $('.detail').innerHTML = `<b>${esc(g.n)}</b><p>${esc(g.info)}</p>${da ? '' : '<p class="fehlt">Nur zur Anprobe. Fehlende Stücke bleiben nicht an.</p>'}`; }; L.append(b); }
    else for (const x of laden ? W.filter(q => q.p === p) : Object.values(K[p])) { const hat = KL.hat(p, x.id), neu = s.kleider[key(x)] === 2, b = el(`<button class="kn ${ist(p) === x.id ? 'an' : ''} ${hat ? '' : 'zu'}" data-id="${x.id}"><b>${esc(x.n)}</b><small>${hat ? x.wirk ? KL.text(x.wirk) : 'Ohne Wirkung' : x.preis && laden ? x.ab > SP().sterne() ? `Ab ${x.ab} Sternen` : KL.preis(x.preis) + ' Taler' : esc(KL.wo(x))}</small>${neu ? '<i></i>' : ''}</button>`); b.onclick = () => { zieh(p, x.id); if (neu) s.kleider[key(x)] = 1; PB.ton.fx('klick'); zeige(); }; L.append(b); }
    /* Die Listen werden neu gefüllt. Ohne das hier spränge alles nach jedem Tippen an den Anfang */
    rr.scrollLeft = links; const R_ = rr.querySelector('.an'); if (R_) { if (R_.offsetLeft < rr.scrollLeft) rr.scrollLeft = R_.offsetLeft - 8; else if (R_.offsetLeft + R_.offsetWidth > rr.scrollLeft + rr.clientWidth) rr.scrollLeft = R_.offsetLeft + R_.offsetWidth - rr.clientWidth + 8; }
    if (fach === p) L.scrollTop = oben; else { fach = p; const g = L.querySelector('.an'); L.scrollTop = g ? Math.max(0, g.offsetTop - 6) : 0; }
    const x = p === 'satz' ? null : K[p][ist(p)], D = $('.detail');
    if (x) { const hat = KL.hat(p, x.id), pr = x.preis ? KL.preis(x.preis) : 0, hier = laden && x.wo === laden, zu = x.ab > SP().sterne(); D.innerHTML = `<b>${esc(x.n)}</b><p>${esc(x.info)}</p>${x.wirk ? `<p class="wk">${KL.text(x.wirk)}</p>` : ''}${hat ? '' : hier ? '' : `<p class="fehlt">Anprobe. Zu haben: ${esc(KL.wo(x))}</p>`}`; if (!hat && hier) { const b = el(`<button class="kn rot" data-kauf>${zu ? `Erst ab ${x.ab} Sternen` : `Kaufen für ${pr} Taler`}</button>`); b.disabled = zu || s.taler < pr; b.onclick = () => { if (KL.hat(p, x.id) || s.taler < pr) return; s.taler -= pr; s.kleider[key(x)] = 1; gekauft++; PB.ton.fx('taler'); SP().sichere(); zeige(0); }; D.append(b); } } else if (frisch !== 1 || !D.innerHTML) D.innerHTML = '<p>Wer eine ganze Garnitur trägt, bekommt noch etwas dazu.</p>';
    const f = $('.tupfer'); f.innerHTML = ''; if (x && (x.id !== 'ohne' || p === 'hals' && 0) && (p !== 'kopf' || !['brille', 'gasmaske', 'ohne'].includes(x.id))) { const k = FARBE[p], frei = !Object.hasOwn(PB.AVATAR, k); for (const c of [...(frei ? [''] : []), ...TON]) { const b = el(`<button style="background:${c || 'conic-gradient(#8a1a26,#a8803a,#3f4a38,#2f3f52,#8a1a26)'}" aria-label="${c || 'Ursprüngliche Farbe'}" class="${(a[k] || '') === c ? 'an' : ''}"></button>`); b.onclick = () => { if (c) a[k] = c; else delete a[k]; PB.ton.fx('klick'); zeige(); }; f.append(b); } if (['oben', 'schuh', 'unten'].includes(p) && zweit(x)) { f.append(el('<span class="zweit">Zweite Farbe</span>')); for (const c of TON) { const b = el(`<button style="background:${c}" aria-label="Zweite Farbe ${c}" class="${a.akzent === c ? 'an' : ''}"></button>`); b.onclick = () => { a.akzent = c; PB.ton.fx('klick'); zeige(); }; f.append(b); } } }
    const w = KL.wirk(a), G = KL.garnitur(a); $('.traegt').innerHTML = `${G.length ? `<b>${esc(G.map(g => g.n).join(', '))}</b><br>` : ''}${KL.text(w) || 'Keine besondere Wirkung'}${laden ? `<br><span class="lohn"><b>${s.taler}</b> Taler</span>` : ''}`; if (frisch) V.spaeter();
    const n = Object.keys(K).filter(q => !KL.hat(q, ist(q))).length; $('[data-ok]').textContent = n ? 'Anziehen, was dir gehört' : 'Anziehen';
  };
  zeige();
  const ende = v => { V.halt(); UI.zu(); PB.ton.fx(v ? 'wahl' : 'zu'); if (v) { for (const q in K) if (!KL.hat(q, ist(q))) { zieh(q, s.avatar[q] || GRUND[q]); if (!KL.hat(q, ist(q))) zieh(q, GRUND[q]); } SP().umziehen(RG.sauberAvatar(a)); } SP().sichere(); ok(gekauft); };
  $('[data-ok]').onclick = () => ende(1); $('[data-zu]').onclick = () => ende(0); if (laden) $('[data-zufall]').remove(); else $('[data-zufall]').onclick = () => { for (const q in K) { const M = Object.keys(K[q]).filter(id => KL.hat(q, id)); zieh(q, M[Math.random() * M.length | 0]); const k = FARBE[q]; if (Object.hasOwn(PB.AVATAR, k) || Math.random() < .5) a[k] = TON[Math.random() * TON.length | 0]; else delete a[k]; } PB.ton.fx('klick'); zeige(); };
});
/* Stücke, die auch die Akzentfarbe zeigen */
const zweit = x => ['pulli', 'hemd', 'gehrock', 'kleid', 'uniform', 'schlaf', 'mantel', 'ringel', 'rock', 'schlafhose'].includes(x.id);

/* ---------- Laden: Stand mit Stoffballen, Spiegel, Kleiderstange und einer Puppe, die das Angebot trägt ---------- */
async function schneider(id) {
  const H = SHOP[id], s = st(); if (!s.npc[H.n]) { s.npc[H.n] = 1; await UI.rede(H.n, [H.spruch, ...H.gruss]); SP().sichere(); }
  await KL.auf(id, H.laden);
}
PB.BAUTEN.schneiderei = (W, x, z, ry, o = {}) => {
  const b = new PB.Bau(), h = '#5a3e2c', d = '#3a2820', f = o.f || '#6a2430', S = Math.sin, C = Math.cos;
  b.box(d, 4.6, .12, 2.6, 0, .06, 0).box(h, 4.4, .06, .4, 0, .14, .9).box(h, 4.4, .06, .4, 0, .14, .2).box(h, 4.4, .06, .4, 0, .14, -.5);
  for (const e of [-1, 1]) b.stab(h, [e * 2.2, 0, -1.2], [e * 2.2, 3.0, -1.2], .08).stab(h, [e * 2.2, 0, 1.15], [e * 2.2, 2.5, 1.15], .07);
  for (let i = 0; i < 9; i++) { const u = -2.24 + i * .56; b.box(i % 2 ? '#c8b89a' : f, .56, .06, 2.75, u, 2.8 + (i % 2) * .01, 0, .21).t(new T.CircleGeometry(.28, 9, Math.PI, Math.PI), i % 2 ? '#c8b89a' : f, u, 2.5, 1.36); }
  /* Kleiderstange */ b.stab(d, [-2, .1, -.85], [-2, 1.9, -.85], .045).stab(d, [-.2, .1, -.85], [-.2, 1.9, -.85], .045).stab('#8a8d92', [-2.05, 1.88, -.85], [-.15, 1.88, -.85], .03);
  ['#3f4a5a', '#5a2028', '#8a8478', '#3f4a38', '#2a2830', '#6a5238'].forEach((c, i) => { const u = -1.82 + i * .29; b.ring('#8a8d92', .05, .012, u, 1.86, -.85, 0, Math.PI / 2, 0, { n: 10, m: 5, bogen: 4.4 }).stab(d, [u, 1.76, -1.08], [u, 1.76, -.62], .02).box(c, .13, .3, .5, u, 1.62, -.85).box(c, .15, .72, .42, u, 1.16, -.85).box(c, .11, .5, .12, u, 1.5, -1.13, .12).box(c, .11, .5, .12, u, 1.5, -.57, -.12); });
  /* Tisch mit Stoffballen, Schere und Maßband */ b.box(h, 1.7, .08, .8, 1.05, .92, .1).box(d, .1, .86, .1, .3, .5, .4).box(d, .1, .86, .1, 1.8, .5, .4).box(d, .1, .86, .1, .3, .5, -.2).box(d, .1, .86, .1, 1.8, .5, -.2);
  ['#8a1a26', '#a8803a', '#2f5a6a', '#d8ceba', '#4a3a5a'].forEach((c, i) => b.zyl(c, .1, .1, .74, .45 + i * .21 - (i > 2 ? .53 : 0), 1.07 + (i > 2 ? .17 : 0), .05, Math.PI / 2, 0, 0, { n: 12 }).zyl('#c8b89a', .035, .035, .78, .45 + i * .21 - (i > 2 ? .53 : 0), 1.07 + (i > 2 ? .17 : 0), .05, Math.PI / 2, 0, 0, { n: 8 }));
  b.box('#b8bcc4', .04, .015, .34, 1.42, .975, .25, 0, .5).box('#b8bcc4', .04, .015, .34, 1.42, .98, .25, 0, -.3).ring('#8a1a26', .05, .014, 1.35, .98, .43, Math.PI / 2, 0, 0, { n: 10, m: 5 }).ring('#8a1a26', .05, .014, 1.5, .98, .42, Math.PI / 2, 0, 0, { n: 10, m: 5 }).box('#e8c83a', .5, .01, .05, 1.62, .97, -.1, 0, .4);
  /* Hoher Spiegel, leicht gekippt, mit Sprung */ b.box(d, .78, 1.75, .08, 1.72, 1.02, -.9, -.09, -.35).box('#93a4b4', .62, 1.56, .03, 1.705, 1.03, -.845, -.09, -.35).box('#d8e4ec', .1, 1.2, .01, 1.6, 1.08, -.805, -.09, -.35, .22).box('#17131a', .014, .5, .012, 1.84, 1.4, -.8, -.09, -.35, .7).box('#17131a', .014, .34, .012, 1.76, 1.3, -.8, -.09, -.35, -.5);
  /* Schild: Nadel mit Faden */ b.stab('#c8ccd4', [-2.62, .6, 1.2], [-2.62, 3.5, 1.2], .035, .012, 8).ring('#c8ccd4', .07, .022, -2.62, .56, 1.2, 0, 0, 0, { n: 14, m: 6 }); for (let i = 0; i < 16; i++) { const t = i / 16, q = (i + 1) / 16, P = u => [-2.62 + S(u * 9) * .16 * (1 - u * .3), .6 + u * 1.9, 1.2 + C(u * 9) * .16 * (1 - u * .3)]; b.stab('#8a1a26', P(t), P(q), .016, .016, 5); }
  /* Laterne */ b.stab(d, [2.2, 2.42, 1.2], [2.2, 2.2, 1.2], .014).box('#2a2422', .2, .05, .2, 2.2, 2.2, 1.2).box('#ffc46a', .13, .2, .13, 2.2, 2.08, 1.2, 0, 0, 0, { licht: 1 }).box('#2a2422', .2, .04, .2, 2.2, 1.96, 1.2);
  const B = PB.bh; B.stell(W, b, x, z, ry, {}); B.stoss(W, x, z, ry, [[-1.1, -.85, 1], [1.05, .1, .95], [1.7, -.8, .7], [2.2, 1.1, .3], [-2.4, 1.2, .35]]); W.kronen?.push([x, W.hoehe(x, z) + 2.6, z, 2.4]);
};
/* Standorte: gesucht nach freiem, ebenem Boden nahe am Ankommen */
for (const [id, H] of Object.entries(SHOP)) if (H.ort) PB.PLAETZE[id].push(['schneiderei', H.ort[0], H.ort[1], H.ort[2], 2.7, { f: H.f }]);
let P = null;
const puppeWeg = () => { P?.f.weg(); P = null; }, seit = (H, a, b) => [H.ort[0] + a * Math.cos(H.ort[2]) + b * Math.sin(H.ort[2]), H.ort[1] - a * Math.sin(H.ort[2]) + b * Math.cos(H.ort[2])];
/* Die Puppe trägt je halbe Stunde etwas anderes aus dem Sortiment */
function puppe(id) { puppeWeg(); const S = SP(), H = SHOP[id], zeit = PB.fach(30), W_ = KL.ware(id), o = { ...PB.AVATAR, haut: '#b89a78', haar: '#b89a78', frisur: 'kurz', koerper: zeit % 2 ? 'm' : 'w', jacke: TON[Math.floor(PB.los(zeit * 7 + 3) * TON.length)], akzent: TON[Math.floor(PB.los(zeit * 5 + 1) * TON.length)], hose: '#3a3230' }; for (const p in K) { const L = W_.filter(d => d.p === p); if (L.length) o[p] = L[Math.floor(PB.los(zeit * 13 + p.length) * L.length)].id; } if (!W_.some(d => d.p === 'hals')) o.hals = 'ohne'; const R = PB.menschRezept(o); R.bilder = R.bilder.filter(q => q.b !== 'kopf'); const f = new PB.Figur(R, 'puppe' + JSON.stringify(o)), [x, z] = seit(H, -1.05, .75); f.g.position.set(x, S.W.hoehe(x, z) + .16, z); f.g.rotation.y = H.ort[2] + .25; f.dreh('armL', -.12, 0, .22); f.dreh('armR', -.12, 0, -.22); S.W.s.add(f.g); P = { id, f, zeit }; }
nach('baue', (W, id) => { const H = SHOP[id]; if (!H?.ort) return; const S = SP(), [x, z] = seit(H, .35, 1.75), l = S.mensch(H.n, x, z); l.f.g.rotation.y = H.ort[2]; l.t = () => H.laden; l.tu = () => schneider(id); puppe(id); });
nach('raeume', puppeWeg);
let tk = 0; nach('tick', (dt, p) => { if (!P || (tk -= dt) > 0) return; tk = .6; const q = P.f.g.position; P.f.g.visible = Math.hypot(p.x - q.x, p.z - q.z) < 42; if (P.zeit !== PB.fach(30) && !P.f.g.visible) puppe(P.id); });
/* Wandernde Händler haben auch ein paar Stücke dabei */
KL.haendler = id => SHOP[id] ? 0 : KL.ware(id).length;

/* ---------- Leute ---------- */
const B = (haut, haar, frisur, jacke, akzent, hose, auge, o) => ({ haut, haar, frisur, jacke, akzent, hose, auge, ...o });
Object.assign(PB.LEUTE, {
  Fadenrich: B('#e8d4c4', '#c8c4cc', 'kurz', '#3a2a3e', '#a8803a', '#1e1c22', '#7a5a3a', { koerper: 'm', oben: 'weste', gesicht: 'monokel', hals: 'fliege', schuh: 'halb' }),
  'Tante Filz': B('#f2c9a8', '#b8a898', 'dutt', '#5a6a4a', '#a8583a', '#4a3a3a', '#5a8a6a', { koerper: 'w', oben: 'pulli', unten: 'rock', gesicht: 'rund', schuh: 'hase' }),
  'Herr Saum': B('#e0d6d0', '#2a2630', 'lang', '#1e1a22', '#5a1420', '#17141a', '#8a9ab0', { koerper: 'm', oben: 'gehrock', kopf: 'zylinder', hals: 'krawatte' }),
  'Takel-Mette': B('#c98f68', '#8a4f28', 'wild', '#2f3f52', '#d8ceba', '#3a3230', '#4a8ad0', { koerper: 'w', oben: 'zwang', schuh: 'gummi', kopf: 'schlapp', unten: 'taschen' }),
  'Nadel Neun': B('#d8c8b8', '#17141a', 'bob', '#4a4440', '#c8a02a', '#2b2f3a', '#a8803a', { koerper: 'w', oben: 'uniform', kopf: 'kerze', hand: 'leder' }),
  'Öse': B('#b87c56', '#5a3a28', 'kurz', '#5a4a40', '#a8583a', '#3a3230', '#6a9a8a', { koerper: 'm', oben: 'ruestung', unten: 'blech', schuh: 'eisen', hals: 'marke' }),
  'Frau Docht': B('#ffe4d6', '#e8e4f0', 'zopf', '#6a5238', '#8a1a26', '#4a3a3a', '#d9713f', { koerper: 'w', oben: 'pelz', kopf: 'pelz', schuh: 'fell', hand: 'faust' })
});
PB.kleideLeute();
})();
