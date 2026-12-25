/* Pawbound – Der Abstieg: Ablauf allein und zu zweit. Die Regeln stehen in abstieg.js.
   Zu zweit führt der Wirt die Kämpfe. Alles dazwischen entscheiden beide Geräte selbst aus denselben zwei Stimmen */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, RG = PB.regeln, AS = PB.abstieg, N = PB.funk, KO = PB.koop, AU = RG.AUFLAGE, SC = PB.schacht = {}, esc = UI.esc;
const SP = () => PB.spiel, st = () => PB.stand, u = () => st().unten, aus = L => PB.aus(L), jetzt = () => performance.now(), JE = AS.JE;
const kopie = m => { const { foto, ...r } = m, q = JSON.parse(JSON.stringify(r)); q.kp = q.max.kp; q.mp = q.max.mp; return q; }, schnitt = T => T.reduce((a, m) => a + m.lv, 0) / Math.max(1, T.length);
const kerben = () => AS.kerben(st()), marke = k => `<span class="auflage">${PB.zeichen(AU[k].z)}<b>+${Math.round(AU[k].plus * 100)} %</b></span>`;

/* ---------- Der Mitspieler: Post, Stimmen, Abbruch ---------- */
let L = null, frueh = [];
const sende = d => { if (L?.id) N.sende('schacht', { l: L.id, ...d }); };
/* aus: '' läuft · 'ich' oder 'er' hat aufgehört · 'weg' Verbindung verloren */
const neuesPaar = id => { let schluss; const P = { id, raus: 'Aufhören, Topf nehmen', allein: 'Allein aufhören, Topf nehmen', host: N.host, name: KO.P?.name || 'Dein Mitspieler', post: {}, meine: {}, aus: '', wach: [], kampf: null }; P.ende = new Promise(r => { schluss = r; }); P.stopp = w => { if (!P.aus) { P.aus = w; schluss(); } P.weck(); }; P.weck = () => { const W = P.wach; P.wach = []; W.forEach(f => f()); }; P.schlaf = () => Promise.race([new Promise(r => P.wach.push(r)), UI.warte(400)]); return P; };
const nimm = d => { if (d.a === 'aus') return L.stopp('er'); if (d.a !== 'post' || typeof d.k !== 'string' || d.k.length > 9) return; if (L.post[d.k] === undefined) L.post[d.k] = d.w; /* Einer hört auf, dann ist für beide Schluss */ if (/^w\d+$/.test(d.k) && d.w === 0) return L.stopp('er'); L.weck(); };
N.auf('schacht', d => { if (!d || typeof d !== 'object') return; if (L && d.l === L.id) nimm(d); else if (KO.P) { frueh.push(d); if (frueh.length > 12) frueh.shift(); } });
N.auf('verbunden', () => { if (L?.id) for (const k in L.meine) sende({ a: 'post', k, w: L.meine[k] }); });
const gib = (k, w) => { L.meine[k] = w; sende({ a: 'post', k, w }); };
/* Wartet auf etwas vom anderen. Reißt die Verbindung ab, wartet es weiter, und man kann mit dem Topf aufhören. Hat der andere neu geladen und läuft oben frei herum, ist Schluss */
async function hole(da, titel, text, knopf = '') {
  if (da() || L.aus) return; const P = L; let w = null, ab = false, seit = jetzt(), frei = 0, alt = jetzt();
  const auf = () => { w?.zu(); const g = w = ab ? UI.warte('Verbindung unterbrochen', `${P.name} ist gerade weg. Ich versuche, euch wieder zu verbinden.`, P.allein) : UI.warte(titel, text, knopf); if (ab || knopf) g.p.then(() => { if (!P.aus && g === w) { sende({ a: 'aus' }); P.stopp(ab ? 'weg' : 'ich'); } }); }; auf();
  while (!da() && !P.aus) { await P.schlaf(); const n = jetzt(), dt = Math.min(1000, n - alt); alt = n; if (N.an) { seit = n; if (ab) { ab = false; auf(); } if (KO.P?.frei && n - KO.P.zeit < 700) { if ((frei += dt) > 5000) P.stopp('weg'); } else frei = 0; } else { if (!ab && n - seit > 4000) { ab = true; auf(); } if (n - seit > 300000 || !N.code) P.stopp('weg'); } } w.zu();
}
/* Ein eigenes Fenster, das zugeht, sobald der andere aufhört */
const mit = async p => { if (!L) return p; const e = await Promise.race([p.then(v => ({ v })), L.ende.then(() => null)]); if (e) return e.v; if (UI.offen()) UI.zu(); return null; };
/* Beide stimmen ab → [ich, er] oder null */
async function stimme(k, p) { const v = await mit(p); if (v === null || !L) return L ? null : [v, v]; gib(k, v); if (/^w/.test(k) && !v) { L.stopp('ich'); return null; } await hole(() => L.post[k] !== undefined, 'Kurz warten', `${L.name} überlegt noch …`, L.raus); return L.aus ? null : [v, L.post[k]]; }

/* ---------- Auflage wählen ---------- */
const frageAuflage = (t, A, text) => UI.wahl({ titel: t === 1 ? 'Willst du es schwerer?' : `Abschnitt ${(t - 1) / JE + 1}: Willst du es schwerer?`, breit: true, text: `<p>${text}</p>`, zurueck: 'Ohne Auflage', opt: A.map(k => ({ t: AU[k].n + (u().kerben[k] ? ' ✓' : ''), info: AU[k].i, rechts: marke(k) })) });
async function auflage(t, saat) {
  const A = AS.angebot(saat, t), wort = i => A[i] ? `„${AU[A[i]].n}“` : 'keine Auflage', basis = `Eine Auflage gilt bis zur nächsten Bank. Dafür kommt mehr in den Topf, und wer den Abschnitt schafft, findet dort noch <b>${AS.marken(t + JE - 1)} Totenmarken</b>.`;
  let v = await stimme(`a${t}`, frageAuflage(t, A, basis + (L ? ` Sie gilt nur, wenn ihr beide dieselbe nehmt.` : ''))); if (!v) return null;
  if (v[0] !== v[1]) { v = await stimme(`b${t}`, frageAuflage(t, A, `Ihr seid euch nicht einig. Du wolltest ${wort(v[0])}, ${esc(L.name)} wollte ${wort(v[1])}. Noch ein Versuch, sonst geht es ohne weiter.`)); if (!v) return null; if (v[0] !== v[1]) { UI.meld('Keine Einigung. Es geht ohne Auflage weiter.', 3200); return null; } }
  return A[v[0]] || null;
}

/* ---------- Ein Kampf ---------- */
let ansage = ''; SC.ansage = () => ansage || 'Der Abstieg';
/* Der Gast nimmt solche Kämpfe nur an, wenn er wirklich mit unten ist */
SC.erwartet = () => !!(L?.id && !L.host && !L.aus && !L.kampf); SC.kampf = p => { if (L) { L.kampf = p; L.weck(); } };
const gegner = (t, o) => { const G = SP().namen(AS.gegner(t, o.mittel, o.stern, { koop: !!L, auf: o.auf })); for (const m of G) if (m.zug) m.name += ` · ${PB.ZUG[m.zug].n}`; return G; };
/* Der Gast wartet, bis der Wirt den Kampf eröffnet */
async function gastkampf(titel, text) { await hole(() => L.kampf, titel, text); const p = L.kampf; if (!p) return null; const e = await p; L.kampf = null; return e; }
async function kampf(t, T, o) {
  ansage = `Der Abstieg: Tiefe ${t}${o.auf ? ' · ' + AU[o.auf].n : ''}`; const bau = { typ: 'cup', gruppen: T, gegner: L && !L.host ? null : gegner(t, o) };
  if (!L) return SP().kampf({ typ: 'cup', S: AS.auflegen(RG.neuerKampf(bau), o.auf), cup: 1, ansage }); if (L.host) return KO.starte('cup', { ...bau, auf: o.auf, ansage });
  return gastkampf(`Tiefe ${t}`, 'Kalle sucht den Schlüssel. Er hat viele Schlüssel und wenig Finger.');
}

/* ---------- Der Lauf ---------- */
const BANK = ['Auf der Bank sitzt schon jemand. Er rührt sich nicht. Du setzt dich dazu. Er ist ein guter Zuhörer.', 'Die nächste Bank. Jemand hat Striche hineingeritzt. Bei vierzig hören sie auf, mitten im Strich.', 'Diese Bank ist noch warm. Hier unten sollte nichts warm sein.', 'Auf dieser Bank liegt ein Mantel. In der Tasche steckt eine Rückfahrkarte. Ungestempelt.', 'Die Bank ist frisch gestrichen. Von wem? Womit? Du bleibst lieber stehen.', 'Keine Bank mehr. Nur ein Schild: Hier endet die Zuständigkeit der Friedhofsverwaltung.'];
const balken = (m, wer) => `<div class="${m.kp > 0 ? '' : 'tot'}"><b>${esc(m.name)}</b>${wer ? ` <small>von ${esc(wer)}</small>` : ''}${UI.bal(m.kp, m.max.kp)}${UI.bal(m.mp, m.max.mp, 'mp')}</div>`;
async function lauf() {
  const S = SP(), s = st(), P = L, ich = P && !P.host ? 1 : 0, meine = (P ? s.team.slice(0, 2) : s.team).map(kopie), o = { mittel: schnitt(meine), stern: S.sterne(), auf: null }; let T = [meine, []], saat = Math.random() * 1e6 | 0, bald = Math.max(u().tief, u().tief2) >= JE, topf = 0, marken = 0, t = 0;
  const ende = async () => {
    const w = P?.aus || 'ich', er = P?.name || ''; if (t && topf) { S.lohn({ taler: topf }); u().marken += marken; PB.ton.fx('taler'); S.sichere(); } const beute = `${topf} Taler${marken ? ` und ${marken} Totenmarken` : ''}`;
    if (w === 'er' || w === 'weg') await UI.hinweis(w === 'er' ? `${er} will nach oben` : 'Allein im Dunkeln', `<p>${w === 'er' ? 'Allein geht es hier nicht weiter. Kalle zahlt aus und zählt dabei zweimal.' : `${esc(er)} ist nicht mehr da. Kalle zuckt mit den Schultern. Das passiert hier öfter. Er zahlt trotzdem aus.`}</p>${topf ? `<p class="mitte"><b>Erhalten: ${beute}</b></p>` : ''}`);
    else if (topf) { UI.meld(`Du nimmst ${beute} mit nach oben.`, 3600); await UI.rede('Kalle', [aus(['Klug. Langweilig, aber klug. Kluge Leute sind hier unten selten.', 'Aufgehört? Freiwillig? Das trage ich ins Buch ein. In ein anderes.'])]); }
  };
  if (P) {
    gib('team', meine); await hole(() => P.post.team, 'Der Abstieg', `${P.name} zieht die Stiefel an …`, 'Doch nicht'); if (P.aus) return ende(); const ihre = RG.sauberTeam(P.post.team).slice(0, 2).map(kopie); if (!ihre.length) { sende({ a: 'aus' }); P.stopp('ich'); return ende(); } T = P.host ? [meine, ihre] : [ihre, meine];
    if (P.host) { const A = schnitt(meine), B = schnitt(ihre); o.mittel = Math.max(A, B) * .5 + (A + B) * .25; gib('start', { saat, mittel: o.mittel, stern: o.stern, bald: bald ? 1 : 0 }); }
    else { await hole(() => P.post.start, 'Der Abstieg', 'Kalle sucht eine Laterne, die noch brennt …', 'Doch nicht'); if (P.aus) return ende(); const d = P.post.start || {}; saat = Math.round(RG.zahl(d.saat, 0, 1e6, 1)); o.mittel = RG.zahl(d.mittel, 1, 50, 5); o.stern = Math.round(RG.zahl(d.stern, 0, 5, 0)); bald = !!d.bald; }
  }
  for (t = 1; ; t++) {
    if (t % JE === 1) { o.auf = t > 1 || bald ? await auflage(t, saat) : null; if (P?.aus) { t--; return ende(); } }
    const e = await kampf(t, T, o); if (!e) { t--; P?.stopp('weg'); return ende(); } const allein = P && !e.da;
    if (!e.gew) { if (allein) { t--; P.stopp('weg'); return ende(); } PB.ton.fx('zu'); await UI.rede('Kalle', [topf ? `Aus. Der Topf mit ${topf} Talern${marken ? ` und ${marken} Totenmarken` : ''} gehört mir. Danke für die Unterhaltung.` : 'Schon vorbei? Ich hatte mich gerade hingesetzt.', aus(P ? ['Zu zweit verloren. Das ist immerhin nicht einsam.', 'Wer von euch war schuld? Nicht sagen. Ich habe es gesehen.', 'Halbiertes Leid ist doppelt so lustig. Für mich.'] : ['Nicht traurig sein. Hier unten haben alle mal verloren. Einmal reicht ja.', 'Du blutest auf meinen Boden. Macht nichts. Der ist das gewohnt.', 'Komm wieder, wenn die Wunden zu sind. Oder vorher, ist lustiger.'])]); return; }
    for (const b of [0, 1]) for (const q of e.S.E.filter(q => q.bes === b)) { const m = T[b].find(k => k.id === q.m.id); if (m) { const z = RG.zurueck(q, m); m.kp = Math.max(0, Math.min(m.max.kp, z.kp)); m.mp = Math.max(0, Math.min(m.max.mp, z.mp)); } }
    topf += AS.topf(t, o.mittel, o.auf); const r = P ? 'tief2' : 'tief', M = (P ? AS.MARKE2 : AS.MARKE)[t]; if (t > u()[r]) { u()[r] = t; if (M) { PB.ton.fx('stern'); u().marken += t; const was = S.lohn(M); S.sichere(); await mit(UI.hinweis(`Tiefe ${t}!`, `<p>${P ? 'Kalle zählt eure Finger. Zusammen kommt er auf eine gute Zahl.' : 'Kalle pfeift durch die Zähne. Er hat noch die meisten.'}</p><p class="mitte"><b>Erhalten: ${was} und ${t} Totenmarken</b></p>`)); } S.sichere(); }
    if (t % JE === 0) {
      let dazu = ''; if (o.auf) { marken += AS.marken(t); const neu = !u().kerben[o.auf]; u().kerben[o.auf] = Math.min(999, (u().kerben[o.auf] || 0) + 1); dazu = `<p><b>${AU[o.auf].n}</b> überstanden. In den Topf kommen ${AS.marken(t)} Totenmarken.${neu ? ` Kalle ritzt dir dafür eine Kerbe ins Geländer, das sind jetzt ${kerben()} von ${AS.KEYS.length}.` : ''}</p>`; const K = neu && AS.KERBE[kerben()]; if (K) { PB.ton.fx('stern'); dazu += `<p class="mitte"><b>Für die Kerben: ${S.lohn(K)}</b></p>`; } S.sichere(); }
      T.forEach(q => AS.rast(q)); await mit(UI.hinweis('Die Bank', `<p>${BANK[Math.min(BANK.length - 1, t / JE - 1)]}</p>${dazu}<p class="mitte"><b>${P ? 'Eure Tiere erholen' : 'Dein Team erholt'} sich: 60 % KP und MP</b></p>`, 'Aufstehen')); o.auf = null;
    }
    if (P && !P.aus && (allein || !N.code)) P.stopp('weg'); if (P?.aus) return ende();
    const N1 = (P ? AS.MARKE2 : AS.MARKE)[t + 1] && t + 1 > u()[r], v = await stimme(`w${t}`, UI.wahl({ titel: `Tiefe ${t} geschafft`, text: `<p class="lohn">Im Topf: <b>${topf}</b> Taler${marken ? ` und <b>${marken}</b> Totenmarken` : ''}</p><div class="tiefe">${T[ich].map(m => balken(m)).join('')}${T[1 - ich].map(m => balken(m, P?.name)).join('')}</div><p>${o.auf ? `<b>${AU[o.auf].n}</b> gilt noch bis Tiefe ${Math.ceil(t / JE) * JE}. ` : ''}Nächste Runde: noch einmal <b>${AS.topf(t + 1, o.mittel, o.auf)}</b> Taler${N1 ? ' und ein besonderer Preis' : ''}. ${(t + 1) % JE === 0 ? '<b>Dort unten wartet etwas Großes.</b>' : ''}</p>${P ? '<p><small>Weiter geht es nur, wenn ihr beide wollt. Den Topf bekommt jeder ganz.</small></p>' : ''}`, zurueck: `Aufhören und ${topf} Taler nehmen`, opt: [{ t: 'Weiter hinunter', rot: true }] }).then(i => i === 0 ? 1 : 0));
    if (!v || !v[0] || !v[1]) return ende();
  }
}
const los = async (P, was = lauf) => { if (L) return; L = P; if (P) { const F = frueh.filter(d => d.l === P.id); frueh = []; F.forEach(nimm); } try { await was(P); } catch (x) { console.error('Abstieg', x); } finally { if (P && !P.aus) sende({ a: 'aus' }); L = null; ansage = ''; } };
SC.zwei = id => los(neuesPaar(id)); SC.paar = { los: (id, was, o) => los(id ? Object.assign(neuesPaar(id), o) : null, was), gib, hole, mit, gastkampf, sagAn: t => { ansage = t; } }; SC.an = () => !!L;

/* ---------- Kalle ---------- */
const zeigKerben = () => { const n = kerben(), naechste = Object.keys(AS.KERBE).map(Number).find(k => k > n); return UI.hinweis('Kalles Geländer', `<p>Für jede Auflage, mit der du einen ganzen Abschnitt schaffst, ritzt Kalle eine Kerbe. Allein oder zu zweit, das ist ihm gleich.</p><p class="mitte"><b>${n} von ${AS.KEYS.length} Kerben</b>${naechste ? ` · Bei ${naechste} gibt es etwas` : ''}</p><div class="kerben">${AS.KEYS.map(k => `<div class="${u().kerben[k] ? 'da' : ''}">${PB.zeichen(AU[k].z)}<div><b>${AU[k].n}</b><small>${AU[k].i}</small></div><span>${u().kerben[k] ? '✓' : ''}</span></div>`).join('')}</div>`, 'Zurück'); };
SC.kalle = async () => {
  for (;;) {
    const p = N.an && KO.P, gut = p && KO.P.ver === PB.VERSION, da = p && KO.zusammen(), i = await UI.wahl({ titel: 'Der Abstieg', breit: true, zurueck: 'Oben bleiben', text: `<p>Runde um Runde wird es schwerer. Dazwischen heilt niemand, nur nach jeder fünften Tiefe steht eine Bank. Nach jedem Sieg fragst du dich, ob du noch eine schaffst.</p><p>Hörst du auf, gehört dir der ganze Topf. Verlierst du, bekommt ihn Kalle. Deinen Tieren passiert nichts, und deinen Beutel darfst du benutzen.</p><p>Vor jedem Abschnitt kannst du dir das Leben mit einer <b>Auflage</b> schwerer machen. Dann kommt mehr in den Topf.</p><p class="mitte">Dein Rekord: <b>Tiefe ${u().tief}</b>${u().tief2 ? ` · zu zweit: <b>Tiefe ${u().tief2}</b>` : ''}</p>`, opt: [{ t: p ? 'Allein hinuntersteigen' : 'Hinuntersteigen', rot: !da, info: p ? 'Mit deinem ganzen Team' : '' }, ...(p ? [{ t: `Zusammen mit ${KO.P.name}`, rot: da && gut, aus: !da || !gut, info: !gut ? 'Dafür braucht ihr beide dieselbe Spielversion.' : da ? 'Jeder nimmt die ersten zwei Tiere aus seinem Team mit.' : `${esc(KO.P.name)} muss auch hier unten stehen und gerade nichts anderes tun.` }] : []), { t: 'Kalles Geländer', info: `${kerben()} von ${AS.KEYS.length} Auflagen geschafft` }] });
    if (i < 0) return; if (i === (p ? 2 : 1)) { await zeigKerben(); continue; } if (i === 0) return los(null); const id = await KO.fragAbstieg(); if (id) return SC.zwei(id); return;
  }
};

/* ---------- Spielstand ---------- */
const ganz = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0, alt = PB.unten.sauber; PB.unten.sauber = q => AS.sauber(q, alt(q), ganz);
})();
