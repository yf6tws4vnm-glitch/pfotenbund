/* Pawbound – Koop: Raum, gemeinsame Insel, gemeinsame Kämpfe, Tausch, Verschmelzung, Duell */
(() => {
'use strict';
const T = THREE, PB = window.PB, N = PB.funk, UI = PB.ui, RG = PB.regeln, $ = s => document.querySelector(s), esc = UI.esc, KO = PB.koop = { P: null };
const SP = () => PB.spiel, st = () => PB.stand, jetzt = () => performance.now(), rund = v => Math.round(v * 100) / 100, Z = RG.zahl;
const GRUND = { 'kein-raum': 'Diesen Raum gibt es gerade nicht. Stimmt der Code, und ist das Spiel auf dem anderen Gerät offen?', voll: 'In diesem Raum sind schon zwei Spieler.', zeit: 'Der Raum hat nicht geantwortet. Ist das Spiel auf dem anderen Gerät gerade offen und der Bildschirm an?', dienst: 'Ich komme nicht zur Vermittlung durch. Prüf dein Internet und versuch es noch einmal.', netze: 'Ihr habt euch gefunden, aber eure beiden Netze lassen keine direkte Verbindung zu. Geht ins selbe WLAN. Oder einer macht am Handy einen Hotspot an, und der andere verbindet sich damit.', verloren: 'Die Verbindung ist abgerissen.', gegangen: 'hat den Raum verlassen.' };
const GESTEN = ['👋', '❤️', '😂', '❗', '👍', '😴'];
const name = () => KO.P?.name || 'Dein Mitspieler', raum = () => SP()?.W?.innen?.k || '', hier = () => KO.P && KO.P.insel === st()?.insel && (KO.P.h || '') === raum();
/* Beide auf derselben Insel, verbunden und gerade frei → gemeinsamer Kampf */
KO.zusammen = () => N.an && hier() && KO.P.frei && jetzt() - KO.P.zeit < 2500;
KO.hier = hier; KO.fern = () => N.an && !N.host && hier() && jetzt() - KO.wildZeit < 900; KO.wildZeit = -1e9;
const nackt = m => { const { foto, ...r } = m; return r; };

/* ---------- Kennenlernen ---------- */
const hallo = () => { const s = st(), o = SP().held?.g.position; if (!s) return; const fotos = {}; for (const m of [...s.team, ...s.lager]) if (m.foto) fotos[m.id] = m.foto; N.sende('hallo', { v: PB.VERSION, id: s.id, name: s.name, avatar: s.avatar, insel: s.insel, x: o?.x, z: o?.z, besiegt: Object.keys(s.besiegt), team: s.team.map(nackt), buch: Object.keys(s.buchvoll || {}), neu: PB.lehrgang.frisch() ? 1 : 0, fotos }); PB.kiel?.teile(); PB.wohnung.teile(); if (s.offen && s.offen.mit === KO.P?.id) N.sende('stand', { tid: s.offen.tid }); };
KO.hallo = () => N.an && hallo(); KO.team = () => { if (N.an && st()) N.sende('team', { team: st().team.map(nackt), besiegt: Object.keys(st().besiegt) }); };
const sauberFotos = f => { const o = {}; let n = 0; for (const k in f || {}) { if (n++ > 8 || !/^[a-z0-9]{1,12}$/.test(k)) continue; const s = f[k]?.src; if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]{20,200000}$/.test(s || '')) o[k] = { src: s }; else if (s === 'bilder/katzen.png') o[k] = { src: s, teil: f[k].teil ? 1 : 0 }; } return o; };
const sauberInsel = i => Object.hasOwn(PB.INSELN, i || '') ? i : 'hafen', sauberBesiegt = L => (Array.isArray(L) ? L : []).filter(a => Object.hasOwn(PB.ARTEN, a) && PB.ARTEN[a].boss);
N.auf('hallo', d => {
  if (!st() || !d) return; const neu = !KO.P, P = KO.P ||= { spur: [], folge: [], zeit: 0, frei: false, x: 0, z: 0, r: 0, v: 0 }; P.id = String(d.id || '').slice(0, 12); P.name = RG.text(d.name, 12) || 'Freund'; P.avatar = RG.sauberAvatar(d.avatar); P.team = RG.sauberTeam(d.team); P.fotos = sauberFotos(d.fotos); P.insel = sauberInsel(d.insel); P.ver = String(d.v || '').slice(0, 12); P.x = Z(d.x, -70, 70, P.x); P.z = Z(d.z, -70, 70, P.z); P.besiegt = sauberBesiegt(d.besiegt); P.buch = (Array.isArray(d.buch) ? d.buch : []).slice(0, 200).filter(a => typeof a === 'string' && Object.hasOwn(PB.ARTEN, a)); if (!P.team.length) P.team = [PB.neu('Moosling', 1)];
  if (String(d.v) !== PB.VERSION) UI.meld('Ihr habt verschiedene Spielversionen. Geht beide einmal zum Titelbild. Dort holt sich das Spiel die neueste von selbst.', 7000);
  if (neu) { UI.meld(`${P.name} ist da! Ihr spielt jetzt zusammen.`); PB.ton.fx('bund'); hallo(); if (P.insel !== st().insel) { if (N.host) { if (d.neu) bitte = { art: 'neuling' }; } else if (PB.lehrgang.frisch()) UI.meld(`${P.name} sagt gleich, wo ihr anfangt.`, 4200); else SP().folgeZu = P.insel; } } N.mit = P.name; N.merke(); KO.figuren(); chip(); if (st().offen && st().offen.mit === P.id) N.sende('stand', { tid: st().offen.tid });
});
N.auf('team', d => { const P = KO.P; if (!P) return; const t = RG.sauberTeam(d?.team); if (t.length) P.team = t; P.besiegt = sauberBesiegt(d?.besiegt); KO.figuren(); });
/* Atempause vor dem Endgegner: gilt für beide Teams, auch wenn nur einer die Leibgarde besiegt hat */
KO.luft = () => { if (KO.zusammen()) { KO.team(); N.sende('luft', 1); } };
N.auf('luft', () => { if (!st() || !hier() || SP().modus === 'kampf') return; PB.unten.rast(st().team); SP().sichere(); KO.team(); UI.meld(`${KO.P.name} hat die Leibgarde besiegt. Dein Team holt Luft: +60 % KP und MP.`, 4200); });
N.auf('verbunden', ({ neu }) => { hallo(); if (!neu) { UI.meld('Wieder verbunden.'); if (letzte) N.sende(...letzte); } chip(); raumBild?.(); });
N.auf('getrennt', () => { if (KO.P) { KO.P.frei = false; KO.P.zeit = 0; } UI.meld('Verbindung unterbrochen. Ich verbinde neu …'); chip(); });
N.auf('ende', w => { const war = KO.P; bitte = null; immer = false; tafelWeg(); KO.raeume(); KO.P = null; for (const k of offen) raus.add(k); letzte = null; antwort?.({ weg: 1 }); if (angebot) { angebot.w?.zu(); angebot = null; } const t = GRUND[w]; if (t && war) UI.meld(w === 'gegangen' ? `${war.name} ${t}` : t, 4200); raumBild?.(t && w !== 'gegangen' ? t : ''); chip(); });
N.auf('status', () => { chip(); raumBild?.(); });

/* ---------- Zusammen reisen: fragen statt mitzerren ---------- */
let bitte = null, immer = false, fragt = false;
const folge = () => { if (KO.P) SP().folgeZu = KO.P.insel; };
async function fragen() {
  const b = bitte; bitte = null; if (!b || !KO.P) return; fragt = true; const n = name(), wo = i => PB.INSELN[i].n;
  try {
    if (b.art === 'neuling') {
      if (hier()) return; const i = await UI.wahl({ titel: `${n} fängt gerade erst an`, text: `<p>${esc(n)} steht mit nassen Schuhen in ${wo(KO.P.insel)} und weiß noch von nichts. Beneidenswert.</p><p>Wo geht es los?</p>`, zurueck: 'Erst einmal jeder für sich', opt: [{ t: `Ich komme zu ${n}`, info: 'Ihr macht die Einführung zusammen', rot: true }, { t: `${n} soll zu mir kommen`, info: `Hierher: ${wo(st().insel)}. In gemeinsamen Kämpfen wächst das schwächere Team mit.` }] });
      if (!KO.P || !N.an) return; if (i === 0) folge(); if (i === 1) { N.sende('hol', { i: st().insel }); UI.meld(`${n} ist unterwegs zu dir.`); } return;
    }
    if (b.i === st().insel) return; const i = await UI.wahl({ titel: `${n} geht weiter`, text: `<p>Nächster Halt: <b>${wo(b.i)}</b></p>`, zurueck: 'Hierbleiben', opt: [{ t: 'Mitkommen', rot: true }, { t: 'Ab jetzt immer mitkommen', info: 'Gilt, bis ihr den Raum schließt' }] });
    if (!KO.P || i < 0) return; if (i === 1) immer = true; SP().folgeZu = KO.P.insel === st().insel ? b.i : KO.P.insel;
  } finally { fragt = false; }
}
N.auf('hol', d => { if (!KO.P || N.host || !d) return; SP().folgeZu = sauberInsel(d.i); UI.meld(`${name()} holt dich zu sich: ${PB.INSELN[sauberInsel(d.i)].n}`, 3600); });

/* ---------- Mitspieler in der Welt ---------- */
KO.raeume = () => { const P = KO.P; if (!P) return; P.fig?.weg(); P.schild?.removeFromParent(); P.folge.forEach(f => f.weg()); P.fig = P.schild = null; P.folge = []; P.spur = []; P.key = ''; };
KO.figuren = () => {
  const P = KO.P, S = SP(); if (!P || !S.W || S.modus === 'titel' || S.modus === 'laden') return; if (!hier()) { KO.raeume(); return; }
  const key = JSON.stringify([P.avatar, P.name, P.team.map(m => [m.art, m.rezept, m.aspekt, m.band, m.f1, m.f2]), S.W.id, raum()]); if (P.key === key && P.fig?.g.parent === S.W.s) return; const alt = P.fig ? P.fig.g.position.clone() : null; KO.raeume(); P.key = key; P.fig = PB.mensch(P.avatar); if (alt) P.fig.g.position.copy(alt); else P.fig.g.position.set(P.x, S.W.boden(P.x, P.z), P.z); S.W.s.add(P.fig.g); P.schild = PB.schild(P.name, '#ffcb45', .62); S.W.s.add(P.schild); P.folge = S.folgeBau(P.team, P.fig.g); S.W.innen?.passt(P.folge);
};
N.auf('ort', d => { const P = KO.P; if (!P || !d) return; const i = sauberInsel(d.i); P.x = Z(d.x, -70, 70, 0); P.z = Z(d.z, -70, 70, 0); P.r = Z(d.r, -99, 99, 0); P.v = Z(d.v, 0, 12, 0); P.y = Math.round(Z(d.y, -1, 2, -1)); P.frei = !!d.f; P.d = !!d.d; P.zeit = jetzt(); const h = typeof d.h === 'string' && Object.hasOwn(PB.zimmer.HAEUSER, d.h) ? PB.wohnung.tausch(d.h) : ''; if (h) { P.tx = Z(d.tx, -70, 70, 0); P.tz = Z(d.tz, -70, 70, 0); } if (i !== P.insel || h !== (P.h || '')) { P.insel = i; P.h = h; KO.figuren(); } });
let tO = 0, tW = 0; const TAT = ['', 'schlaf', 'friss', 'freu'];
KO.tick = dt => {
  const P = KO.P, S = SP(), s = st(); if (!P || !s) return; tO -= dt; tW -= dt; if (bitte && !fragt && S.frei()) fragen();
  if (N.an && tO <= 0 && S.held) { tO = .1; const p = S.held.g.position; N.schnell('ort', { i: s.insel, x: rund(p.x), z: rund(p.z), r: rund(S.held.g.rotation.y), v: rund(S.tempo), f: S.frei() ? 1 : 0, y: PB.abenteuer.reitet(), d: PB.schleichen.an ? 1 : 0, ...(raum() ? { h: raum(), tx: rund(s.pos?.[0] || 0), tz: rund(s.pos?.[1] || 0) } : {}) }); }
  if (N.an && N.host && tW <= 0 && hier() && (S.modus === 'welt' || S.modus === 'angeln')) { tW = .16; N.schnell('wild', { i: s.insel, L: S.wild.map(w => w.da ? [rund(w.f.g.position.x), rund(w.f.g.position.z), rund(w.f.g.rotation.y), rund(w.f.tempo), w.m.lv, w.m.glanz ? 1 : 0, w.art, TAT.indexOf(w.tat)] : 0) }); }
  if (!P.fig || !hier() || S.modus !== 'welt' && S.modus !== 'angeln') return; const g = P.fig.g, p = g.position, dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz), a = d > 9 ? 1 : Math.min(1, dt * 9); p.x += dx * a; p.z += dz * a; p.y = S.W.boden(p.x, p.z); S.dreh(g, P.r, dt * 10); P.fig.tempo = PB.lerp(P.fig.tempo, d > .06 ? Math.max(1.2, P.v) : 0, Math.min(1, dt * 8)); P.fig.tick(dt); P.schild.position.set(p.x, p.y + 2.25, p.z);
  const z = P.spur[0]; if (!z || Math.hypot(z.x - p.x, z.z - p.z) > .25) { P.spur.unshift({ x: p.x, z: p.z }); P.spur.length = Math.min(P.spur.length, 40); } S.folgeTick(P.folge, g, P.spur, dt); if (P.y >= 0 && P.folge[P.y]) PB.abenteuer.aufsitzen(P.fig, P.folge[P.y], dt); else if (P.fig.zust === 'reit') P.fig.setze('ruhe');
};
N.auf('wild', d => { const S = SP(); if (N.host || !d || d.i !== st()?.insel || !Array.isArray(d.L)) return; KO.wildZeit = jetzt(); S.wild.forEach((w, i) => { const q = d.L[i]; if (!Array.isArray(q)) { w.da = false; w.wieder = 1e9; return; } const neu = !w.da; w.da = true; w.ziel = [Z(q[0], -70, 70, 0), Z(q[1], -70, 70, 0), Z(q[2], -99, 99, 0), Z(q[3], 0, 9, 0)]; const art = String(q[6] || ''); if (Object.hasOwn(PB.ARTEN, art) && PB.zaehlbar(PB.ARTEN[art])) S.artSetzen(w, art); const tat = TAT[q[7] | 0] || ''; if (tat !== w.tat) S.tatSetzen(w, tat); const lv = Math.round(Z(q[4], 1, 50, 1)); const gl = q[5] === 1 ? 1 : 0; if (w.m.art !== w.art || lv !== w.m.lv || gl !== (w.m.glanz || 0)) { w.m = PB.neu(w.art, lv, gl ? { glanz: 1, bonus: .1 } : {}); w.f.schiller(gl); w.gesagt = 0; } if (neu) { w.f.g.position.x = w.ziel[0]; w.f.g.position.z = w.ziel[1]; } }); });
N.auf('weg', d => { if (N.host && d?.i === st()?.insel) SP().wildWeg(d.n | 0); }); KO.wildWeg = n => { if (N.an && !N.host) N.sende('weg', { i: st().insel, n }); };
N.auf('fund', d => { if (KO.P && d && Object.hasOwn(PB.INSELN, d.i || '')) SP().fund(d.i, d.a === 'truhe' ? 'truhe' : 'splitter', d.n | 0, KO.P.name); }); KO.fund = (i, a, n) => N.an && N.sende('fund', { i, a, n });
KO.weck = (k, n) => { if (N.an && hier()) N.sende('weck', { k, n }); }; N.auf('weck', d => { if (KO.P && d && hier()) PB.zimmer.weckruf(String(d.k || ''), String(d.n || '')); });
KO.spur = d => { if (N.an) N.sende('spur', d); }; N.auf('spur', d => { if (KO.P && d) PB.kiel?.mit(d, name()); });
KO.reise = i => { if (N.an) N.sende('reise', { i }); }; N.auf('reise', d => { if (!KO.P || !d) return; const i = sauberInsel(d.i); if (i === st().insel) { if (bitte?.art === 'reise') bitte = null; return; } const n = PB.INSELN[i].n; if (immer) { SP().folgeZu = i; UI.meld(`${name()} reist weiter: ${n}. Du kommst mit!`); } else if (KO.P.insel === st().insel) { bitte = { art: 'reise', i }; if (!SP().frei()) UI.meld(`${name()} reist weiter: ${n}`); } else { if (bitte?.art === 'reise') bitte = null; UI.meld(`${name()} reist weiter: ${n}`); } });
KO.offen = boss => !!(N.an && KO.P?.besiegt?.includes(boss));

/* Gesten */
KO.geste = i => { N.sende('geste', i); SP().blase(SP().held, GESTEN[i]); PB.ton.fx('geste'); }; N.auf('geste', i => { const g = GESTEN[i | 0]; if (!g || !KO.P) return; PB.ton.fx('geste'); if (KO.P.fig && SP().modus === 'welt') SP().blase(KO.P.fig, g); else UI.meld(`${name()}: ${g}`); });
const gl = $('#gesten'); GESTEN.forEach((g, i) => { const b = UI.el(`<button class="kn" aria-label="Geste ${i + 1}">${g}</button>`); b.onclick = () => { KO.geste(i); gl.classList.remove('an'); }; gl.append(b); });
$('#gestenknopf').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); /* immer neben dem Knopf, egal wie das Handy gehalten wird */ gl.style.top = `${r.top}px`; gl.style.right = `${innerWidth - r.left + 9}px`; gl.classList.toggle('an'); };
function chip() { const c = $('#chip'), s = N.status; document.body.classList.toggle('koop', !!(N.an && KO.P)); if (!N.code) { c.className = 'kn weg'; c.innerHTML = ''; return; } c.className = 'kn ' + (N.an ? 'gut' : 'offen'); c.innerHTML = N.an && KO.P ? `<i></i>${esc(KO.P.name)}` : s === 'wieder' ? '<i></i>Verbinde neu …' : `<i></i>Raum ${esc(N.code)}`; }
$('#chip').onclick = () => { if (SP().frei()) { PB.ton.fx('klick'); KO.menue(); } };

/* ---------- Gemeinsame Kämpfe ---------- */
const post = new Map(), raus = new Set(), offen = new Set(); let letzte = null, treffOk = null, tafel = null;
/* Ist der andere weg, wartet der Kampf. Wer nicht warten will, macht allein weiter */
const tafelWeg = () => { tafel?.remove(); tafel = null; }, abriss = (sek, f) => { if (!tafel) { tafel = UI.el('<div id="abriss" class="tafel" role="status"><p></p><button class="kn">Allein weiterkämpfen</button></div>'); tafel.querySelector('button').onclick = () => { PB.ton.fx('klick'); f(); }; document.body.append(tafel); } const t = `${name()} ist seit ${sek} Sekunden weg. Ich versuche weiter, euch zu verbinden.`, p = tafel.querySelector('p'); if (p.textContent !== t) p.textContent = t; };
const allein = k => { raus.add(k); letzte = ['kampfnein', { k }]; if (N.an) N.sende(...letzte); };
const zwei = t => { const L = t.filter(m => m.kp > 0); return (L.length ? L : t).slice(0, 2); };
const ablegen = (t, d) => { if (!d || typeof d.k !== 'string') return; if (post.size > 60) post.delete(post.keys().next().value); post.set(d.k + t + d.r, d); };
/* Kommt der andere zurück, während ich schon allein weitergemacht habe, erfährt er es sofort und wartet nicht umsonst */
const vorbei = d => { if (!d || !raus.has(d.k)) return false; N.sende('kampfnein', { k: d.k }); return true; };
N.auf('befehl', d => { if (!vorbei(d)) ablegen('befehl', d); }); N.auf('runde', d => { if (vorbei(d)) return; ablegen('runde', d); if (d && offen.has(d.k)) PB.kampf.abbruch(d.r); }); N.auf('kampfnein', d => d && raus.add(d.k));
N.auf('vorhaben', d => { if (KO.P && d && offen.has(d.k)) PB.kampf.vorhaben(d); });
function verbindung(k) {
  offen.add(k); return { host: N.host, zeige(r, B, f) { if (N.an) N.sende('vorhaben', { k, r, B: { art: B.art, w: B.w, b: B.b }, f: f ? 1 : 0 }); }, da: () => !raus.has(k), ende() { offen.delete(k); letzte = null; }, sende(t, d) { letzte = [t, { k, ...d }]; N.sende(...letzte); },
    async hole(t, r) { try { let wartet = 0, getrennt = 0, frei = 0, alt = jetzt(); for (;;) { const d = post.get(k + t + r); if (d) { if (t === 'befehl') return d.B && typeof d.B === 'object' ? d.B : null; const S = RG.sauberS(d.S); return S && Array.isArray(d.ev) ? { S, ev: d.ev.slice(0, 60) } : null; } if (raus.has(k)) return null; const n = jetzt(), dt = Math.min(1000, n - alt); alt = n; if (N.an) { getrennt = 0; wartet += dt; tafelWeg(); } else { getrennt += dt; if (getrennt > 300000 || !N.code) { allein(k); return null; } if (getrennt > 5000) abriss(Math.round(getrennt / 1000), () => allein(k)); } /* Läuft der andere längst wieder frei herum, kommt aus diesem Kampf nichts mehr: allein weiter statt endlos warten */ if (N.an && KO.P?.frei && n - KO.P.zeit < 700) { if ((frei += dt) > 3000) { raus.add(k); return null; } } else frei = 0; const rest = Math.ceil((60000 - wartet) / 1000); PB.kampf.sag(!N.an ? 'Verbindung unterbrochen. Kurz warten …' : N.host && rest < 21 ? `${name()} überlegt noch … ${rest}` : `${name()} überlegt noch …`); if (N.host && rest <= 0) return null; await new Promise(q => setTimeout(q, 90)); } } finally { tafelWeg(); } } };
}
const fotos = () => { const o = { ...(KO.P?.fotos || {}) }; for (const m of st().team) if (m.foto) o[m.id] = m.foto; return o; };
/* → Promise mit dem Ausgang. da: War der Mitspieler bis zum Schluss dabei? */
const ausgang = (p, k) => p.then(e => e && { ...e, da: !raus.has(k) });
function starte(typ, { w, gegner, boss, gruppen, ansage, auf, leih, haus }) { const k = PB.neueId(), S = RG.neuerKampf({ typ, gruppen: gruppen || [zwei(st().team), zwei(KO.P.team)], gegner, leih, haus }); if (auf) PB.abstieg.auflegen(S, auf); if (!leih) PB.aufgaben.vorteil(S, [...Object.keys(st().buchvoll), ...(KO.P.buch || [])]); S.ort = SP().platz(); N.sende('kampf', { k, S, n: w ? w.i : -1, i: st().insel, u: ansage ? 1 : 0 }); return ausgang(SP().kampf({ typ, S, ich: 0, ansage, fern: verbindung(k), w, boss, partner: name(), fotos: fotos() }), k); } KO.starte = starte;
/* → true, wenn der gemeinsame Kampf beginnt */
KO.begegnung = async (typ, o) => {
  if (!KO.zusammen()) return false; if (N.host) { starte(typ === 'schurke' ? 'boss' : typ, o); return true; }
  SP().modus = 'warte'; N.sende('treff', { typ, n: o.w ? o.w.i : -1, i: st().insel, ...(o.k ? { k: o.k } : {}), ...(o.leise ? { u: 1 } : {}) }); const ok = await new Promise(r => { treffOk = r; setTimeout(() => r(false), 2600); }); treffOk = null; if (!ok && SP().modus === 'warte') SP().modus = 'welt'; return ok;
};
N.auf('treff', d => { const S = SP(); if (!N.host || !d) return; const w = S.wild[d.n | 0], sk = d.typ === 'schurke' && PB.SCHURKENREIHE.includes(d.k) && d.k, boss = d.typ === 'boss' || !!sk; if (!S.frei() || d.i !== st().insel || !KO.P || !boss && !w?.da) { N.sende('treffnein', 1); return; } starte(boss ? 'boss' : 'wild', boss ? { boss: true, gegner: sk ? [PB.schurken.boss(sk, st())] : S.bossGegner() } : { w, gegner: d.u ? PB.schleichen.schwaeche(S.gruppe(w, true)) : S.gruppe(w, true), ansage: d.u ? PB.schleichen.text(w.tat === 'schlaf') : null }); });
N.auf('treffnein', () => treffOk?.(false));
N.auf('kampf', d => { const G = SP(), S = RG.sauberS(d?.S); if (!S || N.host || !KO.P) return; const tief = S.typ === 'cup'; if (!['welt', 'warte'].includes(G.modus) || tief !== PB.schacht.an() || tief && !PB.schacht.erwartet()) { N.sende('kampfnein', { k: d.k }); return; } if (UI.offen()) UI.zu(); treffOk?.(true); antwort = null; G.modus = 'uebergang'; const p = ausgang(G.kampf({ typ: S.typ, S, ich: 1, fern: verbindung(d.k), w: G.wild[d.n] || null, boss: S.typ === 'boss', ansage: tief ? PB.schacht.ansage() : d.u ? PB.schleichen.text() : null, partner: name(), fotos: fotos() }), d.k); if (tief) PB.schacht.kampf(p); });

/* ---------- Fragen: Duell, Tausch, Verschmelzung ---------- */
let antwort = null, angebot = null; const frage = async (d, titel, text) => { const id = PB.neueId(), w = UI.warte(titel, text); N.sende('frage', { ...d, id }); const e = await Promise.race([w.p, new Promise(r => { antwort = q => { if (q.weg || q.id === id) r(q); }; setTimeout(() => r({ zeit: 1 }), 90000); })]); antwort = null; w.zu(); if (e === 'ab' || e.zeit) { N.sende('ab', { id }); if (e.zeit) UI.meld('Keine Antwort.'); return null; } if (e.weg) return null; if (!e.ok) { UI.meld(e.voll ? `${name()} ist gerade beschäftigt.` : `${name()} möchte gerade nicht.`); return null; } return { ...e, id }; };
N.auf('antwort', d => d && antwort?.(d)); N.auf('ab', d => { if (angebot && angebot.id === d?.id) { angebot.w?.zu(); angebot = null; if (UI.offen()) UI.zu(); UI.meld(`${name()} hat abgebrochen.`); } });
const karte = m => `<div class="karteg"><img src="${UI.portraet(m)}" alt=""><b>${esc(m.name)}</b><span>St. ${m.lv} · ${esc(PB.artName(m.art))}</span>${UI.elem(m.el)}</div>`;
const gebbar = () => { const s = st(), A = [...s.team, ...s.lager]; return A.filter(m => PB.tauschbar(m) && s.offen?.gib !== m.id && (A.length > 1) && !(s.team.length === 1 && s.team[0] === m && !s.lager.length)); };
const waehle = async (titel, text) => { const L = gebbar(); if (!L.length) { await UI.hinweis(titel, 'Du hast noch kein Monster, das du dafür geben kannst. Eigene Tiere bleiben immer bei dir.'); return null; } const i = await UI.wahl({ titel, text, raster: true, opt: L.map(UI.kurz) }); return i < 0 ? null : L[i]; };
/* ---------- Handel: jeder packt ein Paket aus Monster, Dingen, Halsbändern und Talern ---------- */
const paketListe = p => [...Object.entries(p.d).map(([k, n]) => `${n}× ${esc(PB.DINGE[k].n)}`), ...Object.entries(p.b).map(([k, n]) => `${n}× ${esc(PB.BAENDER[k].n)}`), ...(p.taler ? [`<b>${p.taler} Taler</b>`] : [])];
const paketBild = (p, leer = 'Nichts. Gar nichts.') => `<div class="paket">${p.m ? karte(p.m) : ''}${paketListe(p).map(t => `<span>${t}</span>`).join('')}${RG.paketLeer(p) ? `<em>${leer}</em>` : ''}</div>`;
const paketNackt = p => ({ m: p.m ? nackt(p.m) : null, taler: p.taler, d: p.d, b: p.b });
/* gueltig(): Der Mitspieler kann abbrechen, während man noch packt */
const packen = async (titel, kopf, ok, darfLeer, gueltig = () => true) => {
  const p = RG.leeresPaket(), menge = async (t, L, z, frei) => { for (;;) { const K = Object.keys(L).filter(k => frei(k) > 0); if (!K.length) { await UI.hinweis(t, 'Da ist nichts, was du hergeben könntest.'); return; } const i = await UI.wahl({ titel: t, text: 'Jedes Antippen legt eins dazu. Ist alles drin, fängst du wieder bei null an.', breit: true, zurueck: 'Fertig', opt: K.map(k => ({ t: L[k].n, info: L[k].info, rechts: `<b>${z[k] || 0}</b> / ${frei(k)}`, rot: !!z[k] })) }); if (i < 0 || !gueltig()) return; const k = K[i], n = (z[k] || 0) + 1; if (n > Math.min(999, frei(k))) delete z[k]; else z[k] = n; } };
  for (;;) {
    const s = st(), A = [...s.team, ...s.lager], bFrei = k => (s.baender[k] || 0) - A.filter(m => m.band === k).length, i = await UI.wahl({ titel, text: `${kopf}<p><b>Dein Paket</b></p>${paketBild(p, 'Noch leer.')}`, breit: true, zurueck: 'Abbrechen', opt: [{ t: p.m ? `${p.m.name} wieder herausnehmen` : 'Monster', info: p.m ? '' : 'Eigene Tiere und Legenden gibst du nicht her. Niemals.', aus: !p.m && !gebbar().length }, { t: 'Dinge aus dem Beutel', info: `${Object.keys(p.d).length || 'Keine'} im Paket`, aus: !Object.values(s.beutel).some(n => n > 0) }, { t: 'Halsbänder', info: `${Object.keys(p.b).length || 'Keine'} im Paket`, aus: !Object.keys(PB.BAENDER).some(k => bFrei(k) > 0) }, { t: 'Taler', info: `${p.taler} von ${s.taler} im Paket`, aus: !s.taler }, { t: ok(p), rot: true, aus: !darfLeer && RG.paketLeer(p) }] }); if (i < 0 || !gueltig()) return null;
    if (i === 0) { if (p.m) p.m = null; else p.m = await waehle('Wen gibst du her?', 'Schau ihm dabei ruhig in die Augen.'); }
    if (i === 1) await menge('Dinge aus dem Beutel', PB.DINGE, p.d, k => s.beutel[k] || 0); if (i === 2) await menge('Halsbänder', PB.BAENDER, p.b, bFrei);
    if (i === 3) for (;;) { const S = [10, 50, 100, 500, 1000].filter(n => p.taler + n <= s.taler), j = await UI.wahl({ titel: 'Taler', text: `<p class="lohn"><b>${p.taler}</b> von ${s.taler} Talern im Paket</p>`, zurueck: 'Fertig', opt: [...S.map(n => ({ t: `+ ${n}` })), { t: 'Alles, was ich habe', aus: p.taler === s.taler }, { t: 'Zurück auf null', aus: !p.taler }] }); if (j < 0 || !gueltig()) break; p.taler = j < S.length ? p.taler + S[j] : j === S.length ? Math.min(999999, s.taler) : 0; }
    if (!gueltig()) return null; if (i === 4 && RG.paketDa(s, p)) return p;
  }
};
/* Paket weggeben und das andere annehmen, in einem Zug. Waren des Fragenden liegen schon seit „los“ beiseite (waren = false). */
const umpacken = (meins, hin, waren) => {
  const S = SP(), s = st(), alt = meins.m ? S.finde(meins.m.id) : null; if (meins.m && !alt) return null; if (waren) RG.paketWaren(s, meins, -1); RG.paketWaren(s, hin, 1); let neu = null; if (alt) alt.band = alt.anh = null;
  if (hin.m) { neu = { ...hin.m, id: PB.neueId(), xp: 0 }; delete neu.band; delete neu.anh; delete neu.ausr; PB.werte(neu); neu.kp = neu.max.kp; neu.mp = neu.max.mp; if (alt) S.ersetze(alt, neu); else S.fuege(neu); s.gefangen[neu.art] = s.gesehen[neu.art] = 1; } else if (alt) S.entferne(alt); S.sichere(); return { neu };
};
const paketFeier = async (hin, neu) => { PB.ton.fx('bund'); SP().figurenNeu(); if (neu) { await UI.vorstellung(neu, `${neu.name} gehört jetzt zu dir!`, `<p class="mitte">Von ${esc(name())}. Umtausch ausgeschlossen.</p>${paketListe(hin).length ? paketBild({ ...hin, m: null }) : ''}`); await PB.abenteuer.tauschWandel(neu); } else await UI.hinweis('Geschäft besiegelt', RG.paketLeer(hin) ? `${esc(name())} hat dein Paket. Du hast ein gutes Gefühl. Das muss reichen.` : `<p>Das hast du bekommen:</p>${paketBild(hin)}`); };
async function handeln() {
  const p = await packen(`Handel mit ${name()}`, '<p>Pack ein, was du loswerden willst. Oder schenk es her, du weiches Herz.</p>', () => 'Anbieten', false); if (!p || !KO.P) return;
  const e = await frage({ art: 'handel', p: paketNackt(p) }, 'Angebot gesendet', `${name()} prüft die Ware …`); if (!e) return; const hin = RG.sauberPaket(e.p), s = st(); if (!hin) { N.sende('ab', { id: e.id }); UI.meld('Mit dem Gegenangebot stimmt etwas nicht. Finger weg.'); return; }
  const ja = await UI.ja(RG.paketLeer(hin) ? 'Verschenken?' : 'Handel abschließen?', `<div class="paarung pakete"><div><b>Du gibst</b>${paketBild(p)}</div><span>⇄</span><div><b>Du bekommst</b>${paketBild(hin)}</div></div>`, RG.paketLeer(hin) ? 'Verschenken' : 'Einschlagen', 'Doch nicht'); if (!ja || !N.an || !KO.P || s.offen || !RG.paketDa(s, p)) { N.sende('ab', { id: e.id }); return; }
  s.offen = { tid: e.id, mit: KO.P.id, art: 'handel', gib: p.m?.id || null, p: { ...paketNackt(p), m: p.m ? { id: p.m.id } : null }, hin }; RG.paketWaren(s, p, -1); SP().sichere(); N.sende('los', { tid: e.id }); const w = UI.warte('Handschlag …', '', 'Im Hintergrund beenden'); fertigW = w; setTimeout(() => { if (fertigW === w) { w.zu(); fertigW = null; if (st().offen) UI.meld('Das wird abgeschlossen, sobald ihr wieder verbunden seid.', 4500); } }, 12000);
}
N.auf('frage', async d => {
  if (!KO.P || !d || !['duell', 'handel', 'fusion', 'abstieg', 'leihe'].includes(d.art)) return; const id = String(d.id), nein = x => N.sende('antwort', { id, ok: 0, ...x }); if (!SP().frei() || angebot) return nein({ voll: 1 });
  if (d.art === 'duell') { angebot = { id }; const ja = await UI.ja(`${name()} fordert dich heraus!`, 'Freundschaftsduell: Eure Teams kämpfen auf gleicher Stufe. Niemand verliert etwas.', 'Annehmen', 'Lieber nicht'); if (!angebot) return; angebot = null; return ja ? N.sende('antwort', { id, ok: 1 }) : nein(); }
  if (d.art === 'abstieg') { if (!hier()) return nein(); angebot = { id }; const ja = await UI.ja(`${name()} will hinunter`, '<p>Kalle hält die Klappe auf. Zu zweit geht es in den Abstieg: Jeder nimmt die ersten zwei Tiere aus seinem Team mit. Weiter hinunter geht es nur, wenn ihr beide wollt.</p><p>Verliert ihr, behält Kalle den Topf. Euren Tieren passiert nichts.</p>', 'Mitgehen', 'Oben bleiben'); if (!angebot) return; angebot = null; if (!ja) return nein(); N.sende('antwort', { id, ok: 1 }); return PB.schacht.zwei(id); }
  if (d.art === 'leihe') { if (!hier()) return nein(); angebot = { id }; const ja = await UI.ja(`${name()} steht im Leihhaus`, '<p>Agathe Pfand verleiht tote Tiere. Jeder nimmt zwei, alle sind gleich stark, dann folgen drei Kämpfe nach Hausregeln.</p><p>Eure eigenen Tiere bleiben draußen und dürfen lachen.</p>', 'Mitmachen', 'Lieber nicht'); if (!angebot) return; angebot = null; if (!ja) return nein(); N.sende('antwort', { id, ok: 1 }); return PB.leih.zwei(id); }
  if (d.art === 'handel') {
    const hin = RG.sauberPaket(d.p); if (!hin || RG.paketLeer(hin)) return nein(); const ich = angebot = { id }, p = await packen(`${name()} will handeln`, `<p><b>Das bekommst du</b></p>${paketBild(hin)}<p>Was ist dir das wert? Ein leeres Paket nimmt es als Geschenk an.</p>`, q => RG.paketLeer(q) ? 'Als Geschenk annehmen' : 'Dieses Paket dagegen bieten', true, () => angebot === ich); if (angebot !== ich) return; if (!p) { angebot = null; return nein(); }
    const me = angebot = { id, art: 'handel', p, hin }; N.sende('antwort', { id, ok: 1, p: paketNackt(p) }); me.w = UI.warte('Fast geschafft', `${name()} muss noch einschlagen.`); me.w.p.then(() => { if (angebot === me) { N.sende('ab', { id }); angebot = null; } }); return;
  }
  const m = RG.sauberMonster(d.m); if (!m || !PB.tauschbar(m)) return nein(); angebot = { id }; const g = await waehle(`${name()} möchte verschmelzen`, `${karte(m)}<p>Dieses Monster gibt dein Mitspieler. Was gibst du dazu? Beide Monster verschwinden, und ihr bekommt beide einen Zwillingsfuchs.</p>`);
  if (!angebot) return; if (!g) { angebot = null; return nein(); } angebot = { id, art: d.art, gib: g.id, m }; N.sende('antwort', { id, ok: 1, m: nackt(g) }); angebot.w = UI.warte('Fast geschafft', `${name()} muss noch bestätigen.`); const me = angebot; angebot.w.p.then(() => { if (angebot === me) { N.sende('ab', { id }); angebot = null; } });
});
/* Vorgang: Der Fragende merkt sich ihn, bevor er „los“ schickt. Erst nach „fertig“ gibt er selbst ab. So geht bei Abbrüchen nichts verloren. */
async function verschmelzung() {
  const m = await waehle('Gemeinsame Verschmelzung', 'Ihr gebt je ein Monster und bekommt beide einen Zwillingsfuchs, das stärkste Monster im Spiel.'); if (!m) return;
  const e = await frage({ art: 'fusion', m: nackt(m) }, 'Angebot gesendet', `${name()} sucht gerade etwas aus …`); if (!e) return; const g = RG.sauberMonster(e.m), s = st(); if (!g || !PB.tauschbar(g)) { N.sende('ab', { id: e.id }); return; } const fuchs = PB.verschmelze(m, g, [m.faeh[0], g.faeh[0]], true);
  const ja = await UI.ja('Verschmelzen?', `<div class="paarung">${karte(m)}<span>+</span>${karte(g)}<span>=</span>${karte(fuchs)}</div>`, 'Verschmelzen', 'Doch nicht'); if (!ja || !N.an || !KO.P || s.offen) { N.sende('ab', { id: e.id }); return; }
  s.offen = { tid: e.id, mit: KO.P.id, art: 'fusion', gib: m.id, m: fuchs }; SP().sichere(); N.sende('los', { tid: e.id, m: fuchs }); const w = UI.warte('Die Monster leuchten auf …', '', 'Im Hintergrund beenden'); fertigW = w; setTimeout(() => { if (fertigW === w) { w.zu(); fertigW = null; if (st().offen) UI.meld('Das wird abgeschlossen, sobald ihr wieder verbunden seid.', 4500); } }, 12000);
}
let fertigW = null; const vollzug = async (art, gib, m) => { const S = SP(), alt = S.finde(gib); if (!alt || !m) return false; alt.band = alt.anh = null; const neu = { ...m, id: PB.neueId(), xp: 0 }; delete neu.band; delete neu.anh; delete neu.ausr; PB.werte(neu); neu.kp = neu.max.kp; neu.mp = neu.max.mp; S.ersetze(alt, neu); st().gefangen[neu.art] = 1; st().gesehen[neu.art] = 1; S.sichere(); return neu; };
const feier = async (art, m) => { PB.ton.fx('bund'); SP().figurenNeu(); await UI.vorstellung(m, art === 'tausch' ? `${m.name} kommt zu dir!` : 'Ein Zwillingsfuchs!', `<p class="mitte">${art === 'tausch' ? `Von ${esc(name())} getauscht.` : 'Er trägt die Farben eurer beiden Monster. Ihr habt jetzt beide einen.'}</p>`); };
const merke = (s, tid) => { s.tausche[tid] = Date.now(); const K = Object.keys(s.tausche); if (K.length > 40) delete s.tausche[K[0]]; };
N.auf('los', async d => { const s = st(), a = angebot; if (!d || !s) return; const tid = String(d.tid); if (s.tausche[tid]) { N.sende('fertig', { tid, ok: 1 }); return; } if (a?.id === tid && a.art === 'handel') { const geht = RG.paketDa(s, a.p); angebot = null; a.w?.zu(); if (!geht) { N.sende('fertig', { tid, ok: 0 }); return; } merke(s, tid); const e = umpacken(a.p, a.hin, true); N.sende('fertig', { tid, ok: 1 }); if (e) paketFeier(a.hin, e.neu); return; } if (!a || a.id !== tid || !SP().finde(a.gib)) { N.sende('fertig', { tid, ok: 0 }); return; } const f = a.art === 'fusion' ? RG.sauberMonster(d.m) : a.m; if (!f || a.art === 'fusion' && f.art !== 'Zwillingsfuchs') { N.sende('fertig', { tid, ok: 0 }); return; } angebot = null; a.w?.zu(); merke(s, tid); const m = await vollzug(a.art, a.gib, f); N.sende('fertig', { tid, ok: 1 }); if (m) feier(a.art, m); });
N.auf('fertig', async d => { const s = st(), o = s?.offen; if (!o || o.tid !== d?.tid) return; s.offen = null; fertigW?.zu(); fertigW = null; if (!d.ok) { if (o.p) RG.paketWaren(s, o.p, 1); SP().sichere(); UI.meld('Daraus ist nichts geworden. Du behältst alles.'); return; } if (o.art === 'handel') { const e = umpacken(o.p, o.hin, false); if (e && SP().modus === 'welt') paketFeier(o.hin, e.neu); return; } const m = await vollzug(o.art, o.gib, o.m); if (m && SP().modus === 'welt') feier(o.art, m); });
N.auf('stand', d => { if (st() && d && angebot?.id === d.tid && !st().tausche[String(d.tid)]) { angebot.w?.zu(); angebot = null; } if (st() && d) N.sende('fertig', { tid: d.tid, ok: st().tausche[String(d.tid)] ? 1 : 0 }); });
/* → Kennung des gemeinsamen Abstiegs oder null */
KO.fragAbstieg = async () => (await frage({ art: 'abstieg' }, 'Der Abstieg', `${name()} schaut erst einmal in das Loch …`))?.id || null;
KO.fragLeihe = async () => (await frage({ art: 'leihe' }, 'Leihhaus', `${name()} liest noch das Kleingedruckte …`))?.id || null;
async function duell() {
  const e = await frage({ art: 'duell' }, 'Herausforderung gesendet', `${name()} überlegt …`); if (!e) return; if (N.host) startDuell(); else N.sende('duell', 1);
}
/* gleiche Stufe für beide, volle Kraft, nur Kopien */
function startDuell() { const A = st().team, B = KO.P.team, lv = Math.max(...A.map(m => m.lv), ...B.map(m => m.lv)), f = L => L.slice(0, 3).map(m => { const c = JSON.parse(JSON.stringify(nackt(m))); c.lv = lv; PB.werte(c); c.kp = c.max.kp; c.mp = c.max.mp; return c; }); starte('duell', { gruppen: [f(A), f(B)] }); }
N.auf('duell', () => { if (N.host && KO.P && SP().modus === 'welt') startDuell(); });

/* ---------- Menüs ---------- */
KO.menue = async () => {
  if (!N.an || !KO.P) return KO.raum(); const s = st(), da = hier(), i = await UI.wahl({ titel: `Zusammen mit ${name()}`, text: `${da ? 'Ihr seid in derselben Gegend und kämpft gemeinsam.' : esc(name()) + ' ist hier: ' + PB.INSELN[KO.P.insel].n + '.'}${N.ping ? ` <small>Verbindung: ${N.ping} ms</small>` : ''}`, zurueck: 'Weiterspielen', opt: [{ t: da ? `Zu ${name()} springen` : `Zu ${name()} reisen`, rot: !da }, { t: 'Freundschaftsduell', info: 'Eure Teams gegeneinander, auf gleicher Stufe' }, { t: 'Handeln und schenken', info: 'Monster, Dinge, Halsbänder und Taler', aus: !!s.offen }, { t: 'Gemeinsame Verschmelzung', info: 'Aus zwei Monstern wird für jeden ein Zwillingsfuchs', aus: !!s.offen }, { t: immer ? 'Nicht mehr automatisch mitreisen' : 'Immer automatisch mitreisen', info: immer ? 'Du wirst wieder gefragt' : 'Reist einer weiter, kommst du ohne Frage mit' }, { t: 'Koop beenden' }] });
  if (i === 0) { if (da) SP().spring(KO.P.x, KO.P.z + 1.6); else SP().reise(KO.P.insel, { still: true, pos: [KO.P.x, KO.P.z + 1.6] }); } if (i === 1) duell(); if (i === 2) handeln(); if (i === 3) verschmelzung(); if (i === 4) { immer = !immer; UI.meld(immer ? 'Du reist ab jetzt automatisch mit.' : 'Du wirst wieder gefragt.'); } if (i === 5 && await UI.ja('Koop beenden?', 'Dein Spielstand bleibt erhalten. Ihr könnt euch jederzeit neu verbinden.', 'Beenden')) N.trenne();
};
let raumBild = null; const link = () => location.origin + location.pathname + '#raum=' + N.code;
KO.raum = async () => {
  if (!N.code) {
    const q = N.letzter(), i = await UI.wahl({ titel: 'Zusammen spielen', text: 'Einer eröffnet einen Raum, der andere gibt den Code ein. Das klappt auch zwischen iPhone und Android.<br><small>Der Dienst PeerJS vermittelt die Verbindung. Er sieht dabei Raumcode und Internetadressen, aber nicht euren Spielstand.</small>', zurueck: 'Zurück', opt: [...(q ? [{ t: `Zurück in Raum ${q.code}`, info: q.name ? `Zuletzt mit ${esc(q.name)}` : 'Dein letzter Raum', rot: true }] : []), { t: 'Raum eröffnen', info: 'Du bekommst einen Code zum Weitergeben', rot: !q }, { t: 'Raum beitreten', info: 'Mit dem Code vom anderen Gerät' }, { t: 'Verbindung prüfen', info: 'Dauert ein paar Sekunden' }] }); if (i < 0) return; const w = i - (q ? 1 : 0);
    if (w === -1) { if (!N.zurueck()) return KO.raum(); } else if (w === 0) N.eroeffne(); else if (w === 2) { await pruefung(); return KO.raum(); }
    else { const c = await UI.eingabe({ titel: 'Raum beitreten', text: 'Gib die sechs Zeichen ein, die dein Mitspieler sieht.', max: 6, platz: 'ABC234', gross: 1, ok: 'Verbinden' }); if (!c) return; if (N.sauberCode(c).length !== 6) { UI.meld('Der Code hat sechs Zeichen.'); return; } N.beitritt(c); }
  }
  zeigRaum();
};
async function pruefung() {
  const w = UI.warte('Verbindung prüfen', 'Ich klopfe an der Vermittlung und frage nach deiner Adresse im Netz …', ''), e = await N.pruefe(), netz = e.v4 || e.v6, zeile = (gut, t) => `<li class="${gut ? 'ja' : 'nein'}">${gut ? '✓' : '✗'} ${t}</li>`; w.zu();
  await UI.hinweis('Verbindung prüfen', `<ul class="pruef">${zeile(e.dienst, e.dienst ? `Die Vermittlung antwortet (${e.ms} ms)` : 'Die Vermittlung antwortet nicht')}${zeile(netz, netz ? `Dein Netz ist von außen erreichbar${e.v4 && e.v6 ? ' (alte und neue Adressen)' : e.v6 ? ' (neue Adressen)' : ''}` : 'Dein Netz verrät keine Adresse nach außen')}</ul><p>${!e.dienst ? 'Ohne Vermittlung findet ihr euch nicht. Prüf dein Internet. In Firmen- und Hotelnetzen ist sie manchmal gesperrt.' : !netz ? 'So klappt es nur, wenn ihr beide im selben WLAN seid.' : 'Bei dir ist alles bereit. Ob eure beiden Netze zusammenpassen, zeigt erst der Versuch zu zweit. Klappt er nicht, helfen ein gemeinsames WLAN oder ein Hotspot.'}</p>`, 'Zurück');
}
/* Nach einem Neuladen: Der Raum von eben ist noch bekannt */
KO.wiederDa = async () => { const q = N.letzter(); if (!q || N.code || q.alt > 20 * 6e4) return; if (await UI.ja(q.name ? `Zurück zu ${q.name}?` : 'Raum wieder öffnen?', q.name ? 'Ihr wart eben noch verbunden. Soll ich euch wieder zusammenbringen?' : `Dein Raum ${q.code} war noch offen. Derselbe Code gilt weiter.`, q.name ? 'Verbinden' : 'Wieder öffnen', 'Allein spielen')) { if (N.zurueck()) zeigRaum(); } else N.vergiss(); };
KO.beitreten = c => { N.beitritt(c); zeigRaum(); };
function zeigRaum() {
  const d = UI.zeig('<h2></h2><div class="text"></div><div class="raumcode"></div><div class="punkte"><i></i><i></i><i></i></div><div class="reihe"></div>'), r = d.querySelector('.reihe'), kn = (t, f, rot, z) => { const b = UI.el(`<button class="kn ${rot ? 'rot' : ''}" ${z ? 'data-zu' : ''}>${t}</button>`); b.onclick = () => { PB.ton.fx(z ? 'zu' : 'klick'); f(b); }; r.append(b); }; let alt = '';
  const schluss = () => { raumBild = null; if (d.isConnected) UI.zu(); }; raumBild = fehler => {
    if (!d.isConnected) { raumBild = null; return; } if (N.an) { schluss(); return; } const k = [N.status, N.code, fehler, N.hakt].join(); if (k === alt) return; alt = k; r.innerHTML = ''; const c = d.querySelector('.raumcode'), tx = d.querySelector('.text'), h = d.querySelector('h2'), pu = d.querySelector('.punkte');
    if (!N.code) { h.textContent = fehler ? 'Hat nicht geklappt' : 'Verbindung beendet'; tx.textContent = fehler || ''; c.textContent = ''; pu.style.display = 'none'; kn('Noch einmal', () => { schluss(); KO.raum(); }, true); kn('Zurück', schluss, false, true); return; }
    pu.style.display = ''; c.textContent = N.code; if (N.host) { h.textContent = 'Dein Raum'; tx.textContent = N.hakt ? 'Jemand klopft an, aber eure Netze finden keinen direkten Weg. Geht ins selbe WLAN, oder einer macht am Handy einen Hotspot an.' : N.status === 'wartet' ? N.mit ? `Der Raum ist wieder offen. Ich warte auf ${N.mit}.` : 'Gib diesen Code weiter. Ich warte auf deinen Mitspieler.' : 'Der Raum wird geöffnet …'; if (navigator.share) kn('Link teilen', () => navigator.share({ title: 'Pawbound', text: `Spiel mit mir Pawbound! Raumcode: ${N.code}`, url: link() }).catch(() => {}), true); kn('Link kopieren', async b => { try { await navigator.clipboard.writeText(link()); b.textContent = 'Kopiert ✓'; } catch { UI.meld('Kopieren geht hier nicht. Sag den Code einfach an.'); } }, !navigator.share); } else { h.textContent = 'Verbinde …'; tx.textContent = 'Ich suche den Raum. Das dauert meist nur ein paar Sekunden.'; }
    kn(N.host ? 'Weiterspielen, Raum bleibt offen' : 'Im Hintergrund weitersuchen', schluss, false, true); kn('Abbrechen', () => { schluss(); N.trenne(); });
  }; raumBild();
}
chip();
})();
