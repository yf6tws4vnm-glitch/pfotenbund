/* Pfotenbund – Regeln ohne Darstellung. Läuft auch ohne Browser und liefert Ereignisse, die beide Geräte abspielen. */
(() => {
'use strict';
const PB = globalThis.PB ||= {}, { FAEH, ARTEN, DINGE, BAENDER } = PB, ANH = PB.ANHAENGER ||= {}, REAK = PB.REAKTION ||= {}, EL = Object.keys(PB.ELEMENTE), RG = PB.regeln = {};
let W = Math.random; RG.zufall = f => W = f || Math.random; const aus = L => L[Math.floor(W() * L.length)], zuf = (a, b) => a + W() * (b - a);
PB.wirkung = (a, z) => !a || !z ? 1 : PB.STARK[a] === z ? 1.5 : PB.STARK[z] === a && a !== 'Licht' && a !== 'Schatten' ? .7 : 1;

/* ---------- Monster ---------- */
const hat = (u, e) => !!u.m.eff && u.m.eff.includes(e);
const neueId = () => Math.random().toString(36).slice(2, 10);
PB.neueId = neueId;
PB.werte = m => {
  const A = ARTEN[m.art], b = m.band && BAENDER[m.band]?.s, g = m.ausr && PB.ausrWerte ? PB.ausrWerte(m) : null, q = i => { const v = (A.w[i] + A.z[i] * (m.lv - 1)) * (1 + (m.bonus || 0)); return Math.round(v * (1 + (b ? b[i] / 100 : 0) + (g ? g[i] / 100 : 0))) + (m.pk && PB.punkte ? PB.punkte.plus(m, i, v) : 0); };
  if (g || m.ta) m.eff = [...(g ? PB.ausrWirkung(m) : []), ...(m.ta || [])]; else delete m.eff; m.max = { kp: q(0), mp: q(1) }; m.ang = q(2); m.abw = q(3); m.tem = q(4); m.wei = q(5); if (m.kp > m.max.kp) m.kp = m.max.kp; if (m.mp > m.max.mp) m.mp = m.max.mp; return m;
};
PB.lerne = m => { const A = ARTEN[m.art], neu = []; m.gelernt ||= []; for (const l in A.f) if (m.lv >= +l && !m.gelernt.includes(A.f[l])) { m.gelernt.push(A.f[l]); if (!m.faeh.includes(A.f[l])) { if (m.faeh.length >= 6) m.faeh.splice(PB.schwaechste(m), 1); m.faeh.push(A.f[l]); neu.push(A.f[l]); } } return neu; };
/* Sind alle sechs Plätze voll, weicht der schwächste Einzelangriff. Heilung bleibt */
/* Die einzige Attacke mit fremdem Element bleibt: Sie bricht Siegel und löst Reaktionen aus */
PB.schwaechste = m => { let b = 0, v = 9; const fremd = m.faeh.filter(f => FAEH[f].el && FAEH[f].el !== m.el && FAEH[f].el !== 'eigen' && ['phys', 'mag'].includes(FAEH[f].art)); m.faeh.forEach((f, i) => { const F = FAEH[f], w = fremd.length === 1 && fremd[0] === f ? 7 : F.art === 'phys' || F.art === 'mag' ? F.mal * (F.ziel === 'alle' ? 1.6 : 1) : F.art === 'status' ? 1.62 : 8; if (w < v) { v = w; b = i; } }); return b; };
PB.neu = (art, lv, o = {}) => { const A = ARTEN[art], m = { id: neueId(), art, name: A.n, lv, xp: 0, el: A.el, faeh: [], ...o }; PB.lerne(m); PB.werte(m); m.kp = m.max.kp; m.mp = m.max.mp; return m; };
/* Einzelner starker Gegner: viel mehr KP, dafür schwächere Schläge – so dauert der Kampf mehrere Runden */
PB.brocken = (m, zug, kp = 3 + m.lv * .04, kraft = .66) => { m.max.kp = m.kp = Math.round(m.max.kp * kp); m.max.mp = m.mp = m.max.mp * 2; m.ang = Math.round(m.ang * kraft); m.wei = Math.round(m.wei * kraft * .76); m.abw = Math.round(m.abw * .72); if (zug) m.zug = zug; return m; };
PB.xpBis = lv => Math.round(lv * lv * 4.2 + 14);
/* gibt Liste der Stufenaufstiege zurück */
PB.gibXp = (m, xp) => { const L = []; m.xp += xp; while (m.xp >= PB.xpBis(m.lv) && m.lv < 50) { m.xp -= PB.xpBis(m.lv); m.lv++; const v = m.max.kp, w = m.max.mp, n = PB.lerne(m); PB.werte(m); if (m.kp > 0) { m.kp += m.max.kp - v; m.mp += m.max.mp - w; } L.push({ lv: m.lv, neu: n }); } return L; };
PB.fusionArt = (a, b) => { const g = PB.wurzel || (q => q), p = g(a.art), q = g(b.art); for (const [x, y, z] of PB.FUSION) if (x.includes(p) && y.includes(q) || x.includes(q) && y.includes(p)) return z; return 'Jungdrache'; };
/* Herzbund: Es zählt, wie stark der Monsterfreund im Vergleich zu deinem Tier ist, so wie es heute dasteht. Ausrüstung, Halsband und Punkte zählen nicht.
   Halb so stark: 4 %. Ebenbürtig: 12 %. Ein Viertel stärker: 15 %. Bei 60 % ist Schluss */
PB.HERZ = { min: .04, gleich: .12, max: .15, grenze: .6 };
PB.kraft = m => { const { band, ausr, pk, ta, anh, ...q } = m, w = PB.werte({ ...q, kp: 1, mp: 1 }); return w.max.kp / 4 + w.max.mp / 6 + w.ang + w.abw + w.tem + w.wei; };
PB.herzbund = (t, m) => { const H = PB.HERZ, q = PB.kraft(m) / Math.max(1, PB.kraft(t)), v = q >= 1 ? Math.min(H.max, H.gleich + (q - 1) * (H.max - H.gleich) / .25) : Math.max(H.min, H.min + (q - .5) * (H.gleich - H.min) / .5), vor = t.bonus || 0, nach = Math.max(vor, Math.min(H.grenze, Math.round((vor + v) * 100) / 100)); return { q, plus: Math.round((nach - vor) * 100), nach }; };
PB.verschmelze = (a, b, erbe, koop) => {
  const art = koop ? 'Zwillingsfuchs' : PB.fusionArt(a, b), H = PB.HAUPTF, lv = Math.max(1, Math.round((a.lv + b.lv) / 2)), o = { bonus: Math.min(.5, Math.max(a.bonus || 0, b.bonus || 0) + .05), plus: Math.max(a.plus || 0, b.plus || 0) + 1 };
  if (art === 'Jungdrache' || koop) { o.f1 = H[a.art]; o.f2 = H[b.art] === H[a.art] ? '#ffcf6a' : H[b.art]; } if (art === 'Jungdrache') o.el = a.el;
  const m = PB.neu(art, lv, o); for (const f of erbe || []) if (!m.faeh.includes(f) && m.faeh.length < 6 && FAEH[f]) m.faeh.push(f); return m;
};

/* ---------- Kampfzustand ---------- */
const FELDER = ['id', 'art', 'name', 'lv', 'el', 'faeh', 'gelernt', 'bonus', 'plus', 'band', 'f1', 'f2', 'rezept', 'aspekt', 'anh', 'ausr', 'pk', 'ta', 'eff', 'max', 'ang', 'abw', 'tem', 'wei'];
RG.abbild = m => { const o = {}; for (const k of FELDER) if (m[k] !== undefined) o[k] = m[k]; return JSON.parse(JSON.stringify(o)); };
const einheit = RG.einheit = (m, seite, bes, i) => ({ u: seite + '-' + bes + '-' + i, seite, bes, m: RG.abbild(m), kp: m.kp, mp: m.mp, st: { ...(m.eff?.includes('setrudel') ? { mut: 3 } : {}), ...(m.eff?.includes('setkessel') ? { panzer: 3 } : {}) }, ...(m.zug ? { zug: m.zug } : {}) });
RG.ZAEH = .42; RG.HART = .2; /* Zuschlag auf KP und Schlagkraft bei Stufe 50 */ RG.DUELL = { legende: .8, wind: .68, stern: .8, schatten: .92, flut: .76, wucht: .8 };
/* gruppen: [[Monster von Spieler 0], [Monster von Spieler 1]] · gegner: Monsterliste */
/* leih, haus: Leihhaus der toten Tiere. Gleiche Bedingungen für beide Seiten, dazu eine Hausregel (leihhaus.js) */
RG.neuerKampf = ({ typ, gruppen, gegner, sterne = 0, leih, haus }) => {
  const S = { typ, runde: 1, E: [], bund: [0, 0], neu: [], erg: null, sterne, ...(leih ? { leih: 1 } : {}), ...(Object.hasOwn(RG.HAUS || {}, haus || '') ? { haus } : {}) }; const duell = typ === 'duell';
  gruppen.forEach((g, b) => g.forEach((m, i) => S.E.push(einheit(m, duell ? b : 0, b, i)))); if (gegner) gegner.forEach((m, i) => S.E.push(einheit(m, 1, 9, i))); S.koop = !duell && gruppen.filter(g => g.length).length > 1;
  /* Duell unter Freunden: Legenden halten sich zurück, und niemand fällt gleich in der ersten Runde */
  if (duell) for (const u of S.E) { const g = ARTEN[u.m.art].eigen, k = g ? RG.DUELL[g] || RG.DUELL.legende : 1; if (k < 1) { u.kp = Math.max(1, Math.round(u.kp * k)); u.m.max.kp = Math.max(1, Math.round(u.m.max.kp * k)); for (const q of ['ang', 'wei', 'abw', 'tem']) u.m[q] = Math.round(u.m[q] * k); } }
  /* Im Leihhaus halten alle doppelt so viel aus, damit die Hausregel Zeit hat zu wirken */
  if (leih) for (const u of S.E) { u.m.max.kp = Math.round(u.m.max.kp * RG.LEIHKP); u.kp = Math.min(u.m.max.kp, Math.round(u.kp * RG.LEIHKP)); }
  /* Seit man Punkte verteilt, halten auch Wächter und feindliche Menschen etwas mehr aus. Wilde Monster nicht */
  if (!leih && ['boss', 'trainer', 'cup'].includes(typ)) for (const u of S.E) if (u.seite === 1) { const k = Math.min(1, Math.max(0, (u.m.lv - 4) / 46)); u.m.max.kp = Math.round(u.m.max.kp * (1 + RG.ZAEH * k)); u.kp = Math.min(u.m.max.kp, Math.round(u.kp * (1 + RG.ZAEH * k))); u.m.ang = Math.round(u.m.ang * (1 + RG.HART * k)); u.m.wei = Math.round(u.m.wei * (1 + RG.HART * k)); }
  if (typ === 'boss' && S.koop) for (const u of S.E) if (u.seite === 1) { u.kp = u.m.max.kp = Math.round(u.m.max.kp * 1.45); u.m.ang = Math.round(u.m.ang * 1.08); u.m.wei = Math.round(u.m.wei * 1.08); }
  RG.angleichen?.(S); RG.haerten?.(S); if (!duell) for (const u of S.E) if (u.seite === 1) u.deck = u.dmax = RG.deckung(S, u); if (gegner?.lage) RG.lageAn?.(S, gegner.lage); return RG.planen(S);
};
const lebt = RG.lebt = (S, seite) => S.E.filter(u => u.seite === seite && u.kp > 0 && !u.weg); const finde = RG.finde = (S, id) => S.E.find(u => u.u === id);
const elVon = RG.elVon = (u, f) => FAEH[f]?.el === 'eigen' ? u.m.el : FAEH[f]?.el;

/* Spur: st.spur ist die Nummer des Elements (ab 1), st.spurz die Zahl der Runden, die sie noch hält */
RG.spurVon = u => EL[(u.st.spur || 0) - 1] || null;
RG.reaktion = (a, b) => { if (!a || !b || a === b) return null; const k = EL.indexOf(a) < EL.indexOf(b) ? a + '+' + b : b + '+' + a; return Object.hasOwn(REAK, k) ? k : null; };

/* Was eine Fähigkeit gerade kostet: Im Akkord ist alles frei, der Dampfkessel spart ein Viertel */
RG.kosten = (S, m, f) => S?.frei || S?.haus === 'frei' ? 0 : Math.ceil(FAEH[f].mp * (S?.auf === 'durst' ? RG.DURST : 1) * (m.anh === 'kessel' ? .75 : 1) * (m.eff?.includes('kasse') ? .65 : 1) * (m.eff?.includes('spar') ? .85 : 1) * (m.eff?.includes('s1') ? .9 : 1));
/* Was gelernte Skills am Schaden ändern. Dieselbe Rechnung nutzt die Automatik, sonst wählt sie an den Skills vorbei */
const geuebt = (u, z, f) => !u.m.ta ? 1 : (hat(u, 'k2') && z.kp < z.m.max.kp * .5 ? 1.15 : 1) * (hat(u, 'k5') && (z.bruch || z.st.schlaf || z.st.starr) ? 1.35 : 1) * (hat(u, 's2') && f && elVon(u, f) === u.m.el ? 1.22 : 1) * (hat(u, 's5') && f && FAEH[f] && u.kp > u.m.max.kp * .5 ? 1.15 : 1);
function schaden(u, z, f) {
  const F = f && FAEH[f], mag = F?.art === 'mag', w = PB.wirkung(elVon(u, f), z.m.el), abw = z.m.abw * (z.st.panzer ? 1.45 : 1) * (F?.spalt ? .5 : 1) * (hat(u, 'k4') ? .8 : 1); let d = mag ? u.m.wei * F.mal * 1.35 - abw * .42 : u.m.ang * (F?.mal || 1) - abw * .55;
  d = Math.max(d, (mag ? u.m.wei : u.m.ang) * .2) * (RG.schwung?.(u, f) || 1) * (u.daempf || 1); if (u.st.mut) d *= 1.3; if (u.eig?.includes('glut')) d *= 1.15; if (z.eig?.includes('fels')) d *= .82; if (u.st.schwach) d *= .72; if (u.zug === 'wut' && u.kp < u.m.max.kp * .5) d *= 1.45; if (z.zug === 'panzer' && z.runde <= 3) d *= .5; if (z.schutz) d *= .45; if (z.bruch) d *= RG.TAUMEL; else if (z.deck > 0 && ARTEN[z.m.art].boss) d *= RG.WALL; if (z.st.offen) d *= 1.25; if (u.m.anh === 'marke' && u.kp < u.m.max.kp * .5) d *= 1.25; if (u.m.anh === 'pulver' && F && !u.knall) d *= 1.3; if (z.m.anh === 'magnet') d *= .88; const k = !mag && W() < (u.eig?.includes('schatten') ? .21 : .07) + (u.m.anh === 'wetz' ? .16 : 0) + (F?.krit || 0) + (u.m.eff ? (hat(u, 'scharf') ? .1 : 0) + (hat(u, 'k1') ? .08 : 0) + (hat(u, 'hase') ? .2 : 0) + (hat(u, 'setraben') ? .08 : 0) : 0); if (u.m.eff) { const e = elVon(u, f); if (e && hat(u, 'el' + e)) d *= 1.14; if (hat(u, 'geweih') && z.kp < z.m.max.kp * .3) d *= 1.4; if (F?.ziel === 'alle') d *= (hat(u, 'kessel') ? 1.22 : 1) * (hat(u, 'setmond') ? 1.15 : 1); if (!F && hat(u, 'zwilling')) d *= 1.6; if (hat(u, 'witwe')) d *= 1 + .25 * (u.tote || 0); } d *= geuebt(u, z, f); if (hat(z, 'f1')) d *= .95; if (hat(z, 'schild') && !z.schlag) d *= .5; if (F?.rache && u.kp < u.m.max.kp * .5) d *= 1.5; const n = F?.mehr ? 2 + Math.floor(W() * 3) : 0; if (n) d *= n / 3; return { d: Math.max(1, Math.round(d * w * zuf(.9, 1.1) * (k ? hat(u, 'nacht') ? 2.3 : 1.7 : 1))), w, k, n };
}
RG.schaetze = (u, z, f) => { const F = f && FAEH[f], mag = F?.art === 'mag'; return Math.max(1, (mag ? u.m.wei * F.mal * 1.35 - z.m.abw * .42 : u.m.ang * (F?.mal || 1) - z.m.abw * .55) * PB.wirkung(elVon(u, f), z.m.el) * (RG.schwung?.(u, f) || 1) * geuebt(u, z, f)); };
/* Automatik: für eigene Tiere, abwesende Mitspieler und Gegner */
RG.auto = (S, u) => {
  const G = lebt(S, 1 - u.seite), T = lebt(S, u.seite), k = u.m.faeh.filter(f => FAEH[f] && RG.kosten(S, u.m, f) <= u.mp), hat = a => k.find(f => FAEH[f].art === a); if (!G.length) return { art: 'schutz' };
  const tot = S.E.find(q => q.seite === u.seite && q.kp <= 0 && !q.weg), w = hat('wieder'); if (tot && w && W() < .8) return { art: 'faeh', f: w, z: tot.u };
  const schwach = [...T].sort((a, b) => a.kp / a.m.max.kp - b.kp / b.m.max.kp)[0], h = S.haus === 'still' ? [] : k.filter(f => FAEH[f].art === 'heil'); if (h.length && schwach.kp < schwach.m.max.kp * .45) { const viele = T.filter(q => q.kp < q.m.max.kp * .6).length > 1; return { art: 'faeh', f: h.find(f => (FAEH[f].ziel === 'team') === viele) || h[0], z: schwach.u }; }
  if (W() < .22) { const s = k.filter(f => FAEH[f].art === 'status' && (['team'].includes(FAEH[f].ziel) ? T.length > 1 && !T.some(q => q.st[FAEH[f].st]) : !G.some(q => q.st[FAEH[f].st]))); if (s.length) return { art: 'faeh', f: aus(s), z: aus(G).u }; }
  let best = null; for (const z of G) for (const f of [null, ...k.filter(f => ['phys', 'mag'].includes(FAEH[f].art))]) { const ziele = f && FAEH[f].ziel === 'alle' ? G : [z]; let v = 0; for (const q of ziele) { const d = Math.min(q.kp, RG.schaetze(u, q, f)); v += d + (d >= q.kp ? q.m.max.kp * .15 : 0) + (f && d < q.kp && q.satt !== S.runde && RG.reaktion(RG.spurVon(q), elVon(u, f)) ? d * .45 : 0) + (f && u.seite === 0 && q.deck && !q.bruch && PB.wirkung(elVon(u, f), q.m.el) > 1 ? d * .2 : 0); } v *= zuf(.85, 1.15); if (f) v -= RG.kosten(S, u.m, f) * u.m.lv * .12; if (!best || v > best.v) best = { v, f, z }; } return best.f ? { art: 'faeh', f: best.f, z: best.z.u } : { art: 'angriff', z: best.z.u };
};
function gegnerWahl(S, u) {
  const A = ARTEN[u.m.art], G = lebt(S, 0); if (A.boss) { const f = A.plan[(S.runde - 1) % A.plan.length]; return f ? { art: 'faeh', f, z: aus(G).u } : { art: 'angriff', z: aus(G).u }; }
  if (S.typ === 'cup' || S.typ === 'trainer' || W() < .35) return RG.auto(S, u); return { art: 'angriff', z: aus(G).u };
}
/* ---------- Deckung und Absicht ----------
   Gegner planen ihren Zug vor der Runde. Man sieht ihn und kann ihn verhindern: Wer taumelt, setzt einmal aus */
RG.TAUMEL = 1.3; RG.WALL = .8; /* Solange die Deckung großer Gegner steht, kommt weniger durch */
RG.deckung = (S, u) => ARTEN[u.m.art].boss ? (ARTEN[u.m.art].deck || 3) + (S.koop ? 2 : 0) : ARTEN[u.m.art].legende ? 3 : u.zug || S.typ !== 'wild' ? 2 : 1;
RG.planen = S => { S.plan = {}; if (S.typ === 'duell' || S.erg) return S; for (const u of lebt(S, 1)) if (u.bes === 9) S.plan[u.u] = RG.lagePlan?.(S, u) || gegnerWahl(S, u); RG.lagePlanen?.(S); RG.siegeln?.(S); return S; };
/* art: hieb, zauber, heil, zustand, staerkung, schutz, aus · Z: Ziele · stark: trifft hart */
RG.absicht = (S, u) => {
  if (u.bruch || u.st.schlaf || u.st.starr) return { art: 'aus', Z: [] }; const a = S.plan?.[u.u]; if (!a || u.kp <= 0) return null; if (['schutz', 'ruf', 'weg'].includes(a.art)) return { art: a.art, Z: [] };
  const F = a.f && u.m.faeh.concat(ARTEN[u.m.art].plan || []).includes(a.f) && RG.kosten(S, u.m, a.f) <= u.mp ? FAEH[a.f] : null, G = lebt(S, 0); if (F && ['heil', 'wieder'].includes(F.art)) return { art: 'heil', Z: [], n: F.n }; if (F?.art === 'status' && F.ziel === 'team') return { art: 'staerkung', Z: [], n: F.n };
  const alle = F?.ziel === 'alle', z = finde(S, a.z), Z = alle ? G : z && z.kp > 0 ? [z] : []; if (F?.art === 'status') return { art: 'zustand', Z: Z.map(q => q.u), alle, n: F.n };
  const w = RG.warnung(S), stark = w?.u === u.u || Z.some(q => RG.schaetze(u, q, F ? a.f : null) > q.m.max.kp * .36); return { art: F?.art === 'mag' ? 'zauber' : 'hieb', Z: Z.map(q => q.u), alle, stark, n: F?.n };
};
RG.warnung = S => { const b = S.E.find(u => u.seite === 1 && u.kp > 0 && ARTEN[u.m.art].boss); if (!b) return null; const A = ARTEN[b.m.art]; return A.plan[(S.runde - 1) % A.plan.length] === A.plan[2] ? { u: b.u, text: `${b.m.name} ${A.warn}. Schützen hilft. Oder du brichst vorher die Deckung.` } : null; };
RG.freundPunkte = (u, z) => 13.5 * Math.min(1.9, u.m.ang / Math.max(1, z.m.abw)) * (1 + (1 - z.kp / z.m.max.kp) * 1.2 + (z.st.schlaf || z.st.starr ? .25 : 0) + (z.honig || 0)) * ARTEN[z.m.art].rate;

/* ---------- Der Platz kämpft mit: in Runde 2, 5, 8 … greift der Ort selbst ein. Er kennt keine Freunde ----------
   Niemand stirbt daran: Es bleibt immer mindestens ein KP. Das Finale gehört den Kämpfenden. */
RG.PLATZ = {
  wiese: { n: 'Blütezeit', vor: 'Es riecht süß. Gleich blüht die Wiese.', tut: 'Die Wiese blüht. Was hier vergossen wird, düngt.', info: 'Heilt alle auf dem Platz, auch die Gegner, und vertreibt Gift.' },
  glut: { n: 'Lavaspritzer', vor: 'Der Boden knackt. Gleich spritzt Lava.', tut: 'Der Boden reißt auf!', info: 'Trifft auf jeder Seite ein Tier. Schützen hilft. Feuer-Tiere erholen sich.' },
  koralle: { n: 'Flutwelle', vor: 'Das Meer zieht sich zurück. Kein gutes Zeichen.', tut: 'Die Flut nimmt alles mit. Auch das Gute.', info: 'Beendet Gift, Schlaf und jede Stärkung oder Schwächung. Wasser-Tiere erholen sich.' },
  frost: { n: 'Der Hunger unter dem Eis', vor: 'Unter dem Eis dreht etwas um. Es hat Hunger.', tut: 'Es kommt hoch!', info: 'Beißt das schwächste Tier, egal auf welcher Seite. Schützen hilft.' },
  sterne: { n: 'Sternenfall', vor: 'Die Zeichen leuchten. Gleich fallen Sterne.', tut: 'Sterne fallen. Jemand hat sich etwas gewünscht.', info: 'Alle bekommen MP. Auf jeder Seite wird ein Tier stärker.' },
  dorf: { n: 'Das Publikum', vor: 'Das Publikum greift in die Taschen.', tut: 'Das Publikum mischt sich ein!', info: 'Die unterlegene Seite bekommt Wurst, die überlegene einen Kohlkopf.' },
  unterlinden: { n: 'Kalte Hände', vor: 'Zwischen den Steinen kratzt es.', tut: 'Die Liegenden wollen auch mal gewinnen.', info: 'Hände halten auf jeder Seite das stärkste Tier fest: Angriff −.' },
  kielholm: { n: 'Schlagseite', vor: 'Das Deck knarrt. Gleich kippt es.', tut: 'Schlagseite! Alles rutscht!', info: 'In der nächsten Runde handeln die Langsamsten zuerst.' },
  schlacke: { n: 'Akkord', vor: 'Die Werkssirene holt Luft. Gleich wird im Akkord gearbeitet.', tut: 'Akkord! Wer jetzt trödelt, zahlt drauf.', info: 'In der nächsten Runde kosten Fähigkeiten keine MP.' },
  rost: { n: 'Überdruck', vor: 'Der Kessel pfeift. Der Zeiger steht auf Rot.', tut: 'Die Ventile fliegen!', info: 'Verbrüht auf jeder Seite das Tier mit den meisten KP. Schützen hilft. Feuer-Tiere erholen sich.' },
  ofen: { n: 'Die Kälte', vor: 'Das Feuer im großen Ofen wird kleiner.', tut: 'Die Kälte kommt herein.', info: 'Alle verlieren KP und MP, nur Eis- und Feuer-Tiere nicht. Schützen hilft.' }
};
RG.platzDran = S => !S.erg && !S.erst && Object.hasOwn(RG.PLATZ, S.ort || '') && S.runde % 3 === 2 && !S.E.some(u => u.m.art === 'Umbraxis') ? RG.PLATZ[S.ort] : null;
const platzWirkt = (S, stand) => {
  const L = [], alle = S.E.filter(u => u.kp > 0 && !u.weg), je = f => [0, 1].map(s => f(lebt(S, s))).filter(Boolean), mass = u => Math.min(u.m.max.kp, 30 + 9 * u.m.lv), weh = (u, p) => { const d = Math.min(u.kp - 1, Math.max(1, Math.round(mass(u) * p * (u.schutz ? .4 : 1) * zuf(.9, 1.1)))); if (d > 0) { u.kp -= d; L.push({ ...stand(u), d }); } }, gut = (u, p) => { const h = Math.min(u.m.max.kp - u.kp, Math.max(1, Math.round(mass(u) * p))); if (h > 0) u.kp += h; L.push({ ...stand(u), h: Math.max(0, h) }); }, anteil = u => u.kp / u.m.max.kp;
  switch (S.ort) {
    case 'wiese': for (const u of alle) { delete u.st.gift; gut(u, .1); } break;
    case 'glut': for (const u of je(aus)) u.m.el === 'Feuer' ? gut(u, .12) : weh(u, .15); break;
    case 'koralle': for (const u of alle) { const n = Object.keys(u.st).length; u.st = {}; if (u.m.el === 'Wasser') gut(u, .1); else if (n) L.push({ ...stand(u), wort: 'Fortgespült' }); else L.push(stand(u)); } break;
    case 'frost': weh(alle.sort((a, b) => anteil(a) - anteil(b))[0], .2); break;
    case 'sterne': { const M = je(aus); for (const u of alle) { const p = Math.min(u.m.max.mp - u.mp, 3 + Math.round(u.m.max.mp * .1)); u.mp += Math.max(0, p); const m = M.includes(u); if (m) u.st.mut = 3; L.push({ ...stand(u), wort: m ? PB.STATUS.mut : p > 0 ? `+${p} MP` : '' }); } break; }
    case 'dorf': { const [a, b] = [0, 1].map(s => { const T = lebt(S, s); return T.reduce((q, u) => q + anteil(u), 0) / Math.max(1, S.E.filter(u => u.seite === s && !u.weg).length); }), vorn = a >= b ? 0 : 1, T = q => lebt(S, q).sort((x, y) => anteil(x) - anteil(y)); gut(T(1 - vorn)[0], .16); weh(T(vorn).pop(), .1); break; }
    case 'unterlinden': for (const u of je(T => T.sort((x, y) => Math.max(y.m.ang, y.m.wei) - Math.max(x.m.ang, x.m.wei))[0])) { const ok = !u.eig?.includes('stern'); if (ok) u.st.schwach = 3; L.push({ ...stand(u), wort: ok ? PB.STATUS.schwach : 'Widersteht' }); } break;
    case 'kielholm': S.kipp = 1; for (const u of alle) L.push(stand(u)); break;
    case 'schlacke': S.frei = 1; for (const u of alle) L.push({ ...stand(u), wort: 'Akkord' }); break;
    case 'rost': for (const u of je(T => T.sort((x, y) => y.kp - x.kp)[0])) u.m.el === 'Feuer' ? gut(u, .12) : weh(u, .16); break;
    case 'ofen': for (const u of alle) { if (u.m.el === 'Eis' || u.m.el === 'Feuer') { L.push({ ...stand(u), wort: 'Spürt nichts' }); continue; } u.mp = Math.max(0, u.mp - 2 - Math.round(u.m.max.mp * .05)); weh(u, .06); } break;
  } return L;
};

/* Eine Runde. B = { 0: Befehl, 1: Befehl } je Spieler:
   { art: 'kampf', b: { einheit: {art, f, z} } } | { art: 'freund', z } | { art: 'bund' } | { art: 'flucht' }  · dazu optional item: { was, z } */
RG.runde = (S, B) => {
  const ev = [], sag = t => ev.push({ t: 'sag', text: t }), stand = u => ({ u: u.u, kp: u.kp, mp: u.mp, st: { ...u.st }, ...(u.dmax ? { dk: u.deck, dm: u.dmax, br: u.bruch ? 1 : 0 } : {}) }), P = [0, 1].filter(b => S.E.some(u => u.bes === b));
  for (const u of S.E) { u.schutz = 0; u.runde = S.runde; if (hat(u, 'witwe')) u.tote = S.E.filter(q => q.seite === u.seite && q.kp <= 0 && !q.weg).length; u.eig = lebt(S, u.seite).map(q => ARTEN[q.m.art].eigen).filter(Boolean); } const legenden = S.E.filter(u => u.kp > 0 && !u.weg && ARTEN[u.m.art].eigen); if (S.runde === 1) for (const u of legenden) ev.push({ t: 'eigen', u: u.u, e: ARTEN[u.m.art].eigen, L: [] }); const fertig = () => { if (!lebt(S, 1).length) S.erg = S.typ === 'duell' ? 'sieg0' : S.E.every(u => u.seite === 0 || u.flucht) ? 'flucht' : 'sieg'; else if (!lebt(S, 0).length) S.erg = S.typ === 'duell' ? 'sieg1' : 'niederlage'; return S.erg; };
  /* Auflagen aus dem Abstieg */ const wund = z => S.haus === 'still' ? 0 : S.auf === 'wunden' && z.bes < 2 ? RG.WUNDE : 1;
  const bund = (b, n) => { if (b < 2 && S.auf !== 'stumm') S.bund[b] = Math.min(100, S.bund[b] + n); };
  const erben = () => { if (S.haus === 'erbe') for (const u of S.E) if (u.kp <= 0 && !u.weg && !u.erbt) { u.erbt = 1; const L = lebt(S, u.seite).map(q => { const h = Math.min(q.m.max.kp - q.kp, Math.round(q.m.max.kp * RG.ERBE)); q.kp += h; q.st.mut = 3; return { ...stand(q), h }; }); if (L.length) ev.push({ t: 'erbe', u: u.u, L }); } };
  /* Deckung: Schwächen, Reaktionen und kritische Treffer schlagen Stücke heraus. Ist sie weg, taumelt der Gegner */
  const knacke = (z, n, b) => { if (!z.dmax || z.bruch || z.kp <= 0 || n <= 0) return 0; z.deck = Math.max(0, z.deck - n); if (z.deck) return 0; z.bruch = 1; bund(b, 10); return 1; };
  /* Am Boden? Untote stehen einmal auf, die Kanarienfeder rettet einmal */
  const sturz = z => { let auf = 0; if (z.kp <= 0 && z.zug === 'zaeh' && !z.auf) { z.auf = auf = 1; z.kp = Math.ceil(z.m.max.kp * .35); } if (z.kp <= 0 && (z.m.anh === 'kanari' || hat(z, 'schuppe') || hat(z, 'f5') && W() < .5) && !z.ret) { z.ret = auf = 1; z.kp = 1; } if (z.kp <= 0) z.st = {}; return auf; };
  const hau = (u, z, f) => { if (S.auf === 'dunkel' && u.bes < 2 && W() < RG.BLIND || hat(z, 'kraehe') && !z.st.starr && !z.st.schlaf && W() < .15) return { ...stand(z), d: 0, w: 1, k: false, aus: 1, ko: false }; const r = schaden(u, z, f); z.schlag = 1; if (S.typ === 'duell') r.d = Math.max(1, Math.round(r.d * RG.DUELL.wucht)); if (S.haus === 'glas') r.d = Math.round(r.d * RG.GLAS); /* Gewöhnliche wilde Monster werfen niemanden mit einem Treffer um */ if (S.typ === 'wild' && u.seite === 1 && !u.zug && !u.eig?.length) { const g = z.m.max.kp * .35; if (r.d > g) r.d = Math.round(g + (r.d - g) * .35); } if (S.erst && S.runde < 3 && z.seite === 1) r.d = Math.min(r.d, Math.max(0, z.kp - 1)); /* und überlebt, bis man es fragen kann */ z.kp = Math.max(0, z.kp - r.d); bund(u.bes, 5); bund(z.bes, 100 * r.d / z.m.max.kp * .35); const wach = z.st.schlaf && z.kp > 0 && W() < .6; if (wach) delete z.st.schlaf; const auf = sturz(z), br = knacke(z, Math.min(2, (r.w > 1) + (r.k ? 1 : 0)), u.bes); return { ...stand(z), d: r.d, w: r.w, k: r.k, ...(br ? { bruch: 1 } : {}), ...(r.n ? { n: r.n } : {}), ko: z.kp <= 0, ...(auf ? { wieder: 1 } : {}) }; };
  const gibStatus = (u, z, s, c = 1) => { if (z.kp <= 0) return null; if (['schlaf', 'gift', 'schwach'].includes(s) && (z.eig?.includes('stern') || hat(z, 'wach') && W() < .4 || hat(z, 'f2') && W() < .3) || s === 'schlaf' && z.m.anh === 'lampe' || s === 'gift' && z.m.anh === 'maske') return { ...stand(z), s, ok: false }; const boss = ARTEN[z.m.art].boss, fest = s === 'starr' && ((z.taut || 0) > S.runde || z.m.el === 'Eis') || s === 'brand' && z.m.el === 'Feuer', ok = !fest && W() < c * (boss ? (s === 'schlaf' || s === 'starr' ? .25 : .7) : 1); if (ok) { z.st[s] = s === 'schlaf' ? (boss ? 1 : 2) : s === 'starr' ? 1 : 3; if (s === 'starr') z.taut = S.runde + 3; } return { ...stand(z), s, ok }; };
  /* Spur legen oder Reaktion auslösen. T = [{ z, d, spur, von, ko }], je Ziel eine Reaktion pro Runde, gleiche Reaktionen zusammen */
  const lege = (u, z, el) => { z.st.spur = EL.indexOf(el) + 1; z.st.spurz = 2; z.von = u.bes; };
  const reagiere = (u, el, T) => {
    const J = {}; for (const t of T) { const z = t.z, k = z.satt === S.runde ? null : RG.reaktion(t.spur, el); if (z.kp > 0) { if (el === 'Wasser') delete z.st.brand; if (el === 'Feuer') delete z.st.starr; } if (k && (z.kp > 0 || REAK[k].flaeche)) (J[k] ||= []).push(t); else if (z.kp > 0) lege(u, z, el); }
    for (const k in J) {
      const D = REAK[k], H = J[k], L = [], zwei = S.koop && u.bes < 2 && H.some(t => t.von === 1 - u.bes), kraft = Math.max(...H.map(t => t.d)) * (zwei ? 1.25 : 1) * (u.m.anh === 'messer' ? 1.3 : 1) * (H.length > 1 ? .75 : 1) * (S.typ === 'duell' ? .8 : 1);
      const RB = []; for (const { z } of H) { z.satt = S.runde; delete z.st.spur; delete z.st.spurz; if (knacke(z, 1, u.bes)) RB.push(z); }
      for (const z of D.a === 'alle' || D.a === 'gift' ? lebt(S, 1 - u.seite) : H.map(t => t.z).filter(z => z.kp > 0)) {
        const d = Math.max(1, Math.round(kraft * (D.w + (D.a === 'ende' ? .75 * (1 - z.kp / z.m.max.kp) : 0)) * (z.schutz ? .6 : 1) * zuf(.94, 1.06))); z.kp = Math.max(0, z.kp - d); const auf = sturz(z), r = { ...stand(z), d, ko: z.kp <= 0, ...(RB.includes(z) && z.kp > 0 ? { bruch: 1 } : {}), ...(auf ? { wieder: 1 } : {}) }; L.push(r); if (z.kp <= 0) continue;
        if (['schwach', 'brand', 'offen', 'starr', 'gift'].includes(D.a)) { const s = gibStatus(u, z, D.a); if (s) { r.st = s.st; r.s = D.a; r.ok = s.ok; } }
        if (D.a === 'mp') { delete z.st.mut; delete z.st.panzer; z.mp = Math.max(0, z.mp - 6); r.st = { ...z.st }; r.mp = z.mp; r.wort = 'Ausgewrungen'; }
      }
      if (D.a === 'mp') for (const q of lebt(S, u.seite)) { const p = Math.min(q.m.max.mp - q.mp, 3 + Math.round(q.m.max.mp * .06)); if (p > 0) { q.mp += p; L.push({ ...stand(q), wort: `+${p} MP`, gut: 1 }); } }
      if (D.a === 'heil') { const q = lebt(S, u.seite).sort((x, y) => x.kp / x.m.max.kp - y.kp / y.m.max.kp)[0], h = q && Math.min(q.m.max.kp - q.kp, S.haus === 'still' ? 0 : Math.max(1, Math.round(kraft * .9))); if (h > 0) { q.kp += h; L.push({ ...stand(q), h, gut: 1 }); } }
      bund(u.bes, zwei ? 12 : 6); if (zwei) bund(1 - u.bes, 12); ev.push({ t: 'reak', k, u: u.u, z: H.map(t => t.z.u), L, ...(zwei ? { zwei: 1 } : {}) });
      for (const r of L) if (r.ko) { const q = finde(S, r.u); if (q.m.anh === 'glocke') for (const t of lebt(S, q.seite)) t.st.mut = 3; }
    }
  };
  if (P.some(b => B[b]?.art === 'prozess') && RG.leicht?.(S)) { const L = lebt(S, 1).map(z => { const d = z.kp; z.kp = 0; z.st = {}; return { ...stand(z), d, ko: true }; }); ev.push({ t: 'prozess', T: lebt(S, 0).map(u => u.u), L }); fertig(); ev.push({ t: 'ende', erg: S.erg }); return ev; }
  if (P.some(b => B[b]?.art === 'flucht') && !['boss', 'duell', 'cup', 'trainer'].includes(S.typ)) { if (W() < .88) { ev.push({ t: 'flucht' }); S.erg = 'flucht'; return ev; } sag('Kein Durchkommen!'); }
  for (const b of P) { const it = B[b]?.item, D = it && DINGE[it.was]; if (!D || S.auf === 'trocken' || S.leih) continue; const Z = D.alle ? lebt(S, S.typ === 'duell' ? b : 0) : [finde(S, it.z)].filter(Boolean), L = [];
    for (const z of Z) { if (D.heil && z.kp > 0) { const h = Math.min(z.m.max.kp - z.kp, Math.round(Math.max(D.min, z.m.max.kp * D.heil) * wund(z))); z.kp += h; L.push({ ...stand(z), h }); } if (D.mp) { z.mp = Math.min(z.m.max.mp, z.mp + D.mp); L.push({ ...stand(z), wort: '+' + D.mp + ' MP' }); } if (D.wieder && z.kp <= 0) { z.kp = Math.ceil(z.m.max.kp * D.wieder); L.push({ ...stand(z), h: z.kp, auf: 1 }); } if (D.st && z.kp > 0) { z.st[D.st] = 3; L.push({ ...stand(z), wort: PB.STATUS[D.st] }); } if (D.kur && z.kp > 0) { for (const s of ['gift', 'brand', 'schlaf', 'schwach', 'starr', 'offen']) delete z.st[s]; L.push({ ...stand(z), wort: 'Geheilt' }); } if (D.honig) { z.honig = (z.honig || 0) + D.honig; L.push({ ...stand(z), wort: 'Lecker!' }); } if (D.glas && z.kp > 0 && S.typ !== 'duell') { lege({ bes: b }, z, D.glas); L.push({ ...stand(z), wort: PB.SPUR[D.glas] }); } } ev.push({ t: 'item', b, was: it.was, L }); }
  /* Bundkraft: Jeder wählt, was der Bund tun soll. Wollen beide dasselbe, wirkt es gemeinsam stärker */
  const BU = P.filter(b => B[b]?.art === 'bund' && S.auf !== 'stumm' && S.bund[b] >= 100 && S.E.some(u => u.bes === b && u.kp > 0)), wahl = b => RG.bundWahl?.(B[b]) || 'hieb';
  if (BU.length) {
    const dop = BU.length > 1 && S.typ !== 'duell' && wahl(BU[0]) === wahl(BU[1]);
    for (const g of dop ? [BU] : BU.map(b => [b])) {
      const w = wahl(g[0]), wir = S.typ === 'duell' ? g[0] : 0, T = S.E.filter(u => g.includes(u.bes) && u.kp > 0), Z = lebt(S, 1 - wir); if (!T.length || !Z.length) continue; g.forEach(b => S.bund[b] = 0); let L;
      if (w === 'wall') L = S.E.filter(u => u.seite === wir && !u.weg).map(z => { const auf = z.kp <= 0; for (const s of ['gift', 'brand', 'schlaf', 'schwach', 'starr', 'offen']) delete z.st[s]; const h = auf ? Math.ceil(z.m.max.kp * (dop ? .5 : .3)) : Math.min(z.m.max.kp - z.kp, Math.round(z.m.max.kp * RG.BUNDHEIL * (dop ? 1.5 : 1) * (S.typ === 'duell' ? .6 : 1) * wund(z))); z.kp += h; z.st.panzer = 3; return { ...stand(z), h, ...(auf ? { auf: 1 } : {}) }; });
      else if (w === 'bann') L = Z.map(z => { if (S.typ === 'duell') z.st.schwach = 3; else if (!z.bruch) { z.bruch = 1; z.deck = 0; } z.st.offen = dop ? 4 : 3; return { ...stand(z), bruch: S.typ === 'duell' ? 0 : 1, wort: S.typ === 'duell' ? PB.STATUS.schwach : 'Starr vor Angst' }; });
      else { const kraft = T.reduce((q, u) => q + Math.max(u.m.ang, u.m.wei), 0) * (RG.BUNDHIEB || .92) * (dop ? 1.35 : 1); L = Z.map(z => { const d = Math.max(1, Math.round((kraft / Math.sqrt(Z.length) - z.m.abw * .3) * zuf(.94, 1.06) * (S.typ === 'duell' ? .42 : 1) * (z.bruch ? RG.TAUMEL : 1))); z.kp = Math.max(0, z.kp - d); if (z.kp <= 0) z.st = {}; const br = knacke(z, dop ? 2 : 1, g[0]); return { ...stand(z), d, w: 1, k: true, ko: z.kp <= 0, ...(br ? { bruch: 1 } : {}) }; }); }
      ev.push({ t: 'bund', g, T: T.map(u => u.u), L, doppel: dop, w }); if (fertig()) { ev.push({ t: 'ende', erg: S.erg }); return ev; }
    }
  }
  /* Anfreunden: beide Spieler können gemeinsam Eindruck machen */
  if (S.typ === 'wild') { const zi = {}; for (const b of P) if (B[b]?.art === 'freund') (zi[B[b].z] ||= []).push(b); for (const id in zi) { const z = finde(S, id); if (!z || z.kp <= 0) continue; let p = 0; const L = []; for (const u of S.E.filter(u => zi[id].includes(u.bes) && u.kp > 0 && !u.st.schlaf && !u.st.starr)) { p = Math.min(100, p + RG.freundPunkte(u, z) * (1 + (S.zunge || 0))); if (S.erst && (z.kp < z.m.max.kp || S.runde > 1)) p = 100; /* Das allererste Tier kommt sicher mit */ L.push({ u: u.u, p: Math.round(p) }); } const ok = W() * 100 < p; if (ok) { z.weg = 1; S.neu.push(z.m); } ev.push({ t: 'freund', z: id, L, ok }); if (fertig()) { ev.push({ t: 'ende', erg: S.erg }); return ev; } } }
  /* Reihenfolge nach Tempo */
  const eil = v => S.haus === 'umkehr' ? 500 - v : v, A = []; for (const u of S.E) { if (u.kp <= 0 || u.weg) continue; let a; if (u.bes === 9) a = S.plan?.[u.u] || gegnerWahl(S, u); else { const q = B[u.bes]; if (!q || q.art === 'kampf') a = q?.b?.[u.u] || RG.auto(S, u); else continue; } if (a.art === 'schutz' && !u.st.schlaf && !u.st.starr && !u.bruch) { u.schutz = 1; const w = RG.wacht?.(S, u) || {}; ev.push({ t: 'schutz', ...stand(u), ...w }); continue; } A.push({ u, a, t: eil(u.m.tem * zuf(.8, 1.2) * (u.eig?.includes('wind') ? 1.25 : 1)) + (S.runde === 1 && u.m.anh === 'klopf' ? 1e4 : 0) + (a.art === 'faeh' && FAEH[a.f]?.erst ? 5e3 : 0) + (S.runde === 1 && hat(u, 'setraben') ? 8e3 : 0) + (a.art === 'angriff' && hat(u, 'zwilling') ? 5e3 : 0) + (S.runde === 1 && hat(u, 'elan') ? u.m.tem : 0) + (RG.lageTempo?.(S, u, a) || 0) + (RG.grosserSchlag?.(S, u, a) ? S.kipp || S.sturm ? 1e6 : -1e6 : 0), gross: RG.grosserSchlag?.(S, u, a) ? 1 : 0 }); if (u.zug === 'doppel' && S.runde % 2 === 0) A.push({ u, a: gegnerWahl(S, u), t: u.m.tem * .5 }); }
  A.sort((x, y) => S.kipp || S.sturm ? x.t - y.t : y.t - x.t); if (S.kipp) { delete S.kipp; if (A.length > 1) sag('Das Deck hängt schief: Die Langsamen sind zuerst dran.'); }
  for (const { u, a, gross } of A) {
    if (u.kp <= 0 || u.weg) continue; if (u.bruch) { if (u.bruch === 1) { u.bruch = 2; delete u.st.starr; ev.push({ t: 'taumel', ...stand(u) }); } continue; } if (u.st.starr) { delete u.st.starr; ev.push({ t: 'starr', ...stand(u) }); continue; } if (u.st.schlaf) { u.st.schlaf--; const wach = u.st.schlaf <= 0; if (wach) delete u.st.schlaf; ev.push({ t: 'schlaf', ...stand(u), wach }); continue; }
    if (gross && S.siegel) { if (!S.siegel.L.length) { ev.push({ t: 'verpufft', ...stand(u) }); delete S.siegel; continue; } u.daempf = RG.siegelKraft(S, a.f); delete S.siegel; }
    if (a.art === 'ruf' || a.art === 'weg') { RG.lageZug(S, u, a, ev, stand); if (fertig()) break; continue; }
    const f = a.art === 'faeh' && u.m.faeh.concat(ARTEN[u.m.art].plan || []).includes(a.f) && RG.kosten(S, u.m, a.f) <= u.mp ? a.f : null, F = f && FAEH[f], G = lebt(S, 1 - u.seite), T = lebt(S, u.seite); let z = finde(S, a.z);
    if (F?.ziel === 'freund') { if (!z || z.seite !== u.seite || z.kp <= 0) z = T.sort((x, y) => x.kp / x.m.max.kp - y.kp / y.m.max.kp)[0]; } else if (F?.ziel === 'gefallen') { if (!z || z.kp > 0) z = S.E.find(q => q.seite === u.seite && q.kp <= 0 && !q.weg); } else if (!z || z.seite === u.seite || z.kp <= 0 || z.weg) z = aus(G);
    /* Der Magnetstein zieht einzelne Angriffe auf seinen Träger */
    if ((!F || F.art === 'phys' || F.art === 'mag') && F?.ziel !== 'alle' && z?.m.anh !== 'magnet') { const M = G.find(q => q.m.anh === 'magnet'); if (M && W() < .5) z = M; }
    if (F) u.mp -= RG.kosten(S, u.m, f); const e = { t: 'aktion', u: u.u, mp: u.mp, f, z: z?.u, L: [] }, el = F ? elVon(u, f) : null, TR = [];
    if (!F || F.art === 'phys' || F.art === 'mag') { for (const q of F?.ziel === 'alle' ? G : [z]) if (q) { const spur = RG.spurVon(q), von = q.von, r = hau(u, q, f); if (el && !r.aus) TR.push({ z: q, d: r.d, spur, von }); const sg0 = !r.aus && RG.siegelTreffer?.(S, u, q, el); if (sg0) e.siegel = sg0; if (q.schutz && u.dmax && !u.bruch && F?.ziel !== 'alle' && !r.aus) { const b = knacke(u, 1, q.bes); e.nach = stand(u); e.wort = b ? 'Aus dem Tritt!' : 'Abgeprallt'; if (b) e.nbruch = 1; } if (F?.st && !r.ko && !r.aus) { const s = gibStatus(u, q, F.st, F.chance); if (s?.ok) { r.st = s.st; r.s = F.st; } } e.L.push(r); if (r.wieder) { e.nach = stand(q); e.wort = 'Stirbt nicht!'; }
      if (q.zug === 'dornen' && (!F || F.art === 'phys')) { const t = Math.min(u.kp - 1, Math.max(1, Math.round(r.d * .22))); if (t > 0) { u.kp -= t; e.nach = stand(u); e.wort = `Dornen −${t}`; } } if (u.zug === 'blut') { const h = Math.min(u.m.max.kp - u.kp, Math.round(r.d * .4)); if (h > 0) { u.kp += h; e.nach = stand(u); e.wort = `Blutdurst +${h}`; } } if (u.m.eff && !r.ko && !r.aus) for (const [k, s, c] of [['maehne', 'starr', .15], ['brand', 'brand', .25]]) if (hat(u, k) && W() < c) { const q2 = gibStatus(u, q, s); if (q2?.ok) { r.st = q2.st; r.s = s; } } if (r.ko && hat(u, 'setgrab')) { const h = Math.min(u.m.max.kp - u.kp, Math.round(u.m.max.kp * .18)); if (h > 0) { u.kp += h; e.nach = stand(u); e.wort = `Feierabend +${h}`; } } if ((hat(q, 'dorn') || hat(q, 'f4')) && r.d && (!F || F.art === 'phys')) { const t = Math.min(u.kp - 1, Math.max(1, Math.round(r.d * ((hat(q, 'dorn') ? .1 : 0) + (hat(q, 'f4') ? .08 : 0))))); if (t > 0) { u.kp -= t; e.nach = stand(u); e.wort = `Dornen −${t}`; } } const sg = (F?.saug || 0) + (hat(u, 'zaehne') ? .08 : 0) + (hat(u, 'k3') ? .08 : 0) + (hat(u, 'tinte') ? .2 : 0); if (sg) { const h = Math.min(u.m.max.kp - u.kp, Math.round(r.d * sg)); if (h > 0) { u.kp += h; e.nach = stand(u); e.wort = `Ausgesaugt +${h}`; } } if (F?.rueck) { const t = Math.min(u.kp - 1, Math.max(1, Math.round(r.d * F.rueck))); if (t > 0) { u.kp -= t; e.nach = stand(u); e.wort = `Rückstoß −${t}`; } } if (u.m.anh === 'blutstein') { const h = Math.min(u.m.max.kp - u.kp, Math.round(r.d * .12)); if (h > 0) { u.kp += h; e.nach = stand(u); e.wort = `Blutstein +${h}`; } } if (q.m.anh === 'stachel' && (!F || F.art === 'phys')) { const t = Math.min(u.kp - 1, Math.max(1, Math.round(r.d * .16))); if (t > 0) { u.kp -= t; e.nach = stand(u); e.wort = `Stacheln −${t}`; } } if (r.ko && q.m.anh === 'glocke') { const T2 = lebt(S, q.seite); for (const t of T2) t.st.mut = 3; if (T2[0]) { e.nach = stand(T2[0]); e.wort = 'Die Glocke läutet'; } }
      if (u.zug === 'gift' && !r.ko && W() < .4) { const s = gibStatus(u, q, 'gift'); if (s?.ok) { r.st = s.st; r.s = 'gift'; } }
      if ((!F || F.art === 'phys') && !r.ko && ARTEN[q.m.art].eigen === 'frost' && !u.st.schwach && !u.eig?.includes('stern') && W() < .35) { u.st.schwach = 3; e.nach = stand(u); } } }
    else if (F.art === 'heil') for (const q of F.ziel === 'team' ? T : [z]) { const h = Math.min(q.m.max.kp - q.kp, Math.round(u.m.wei * F.mal * (hat(u, 's4') ? 1.2 : 1) * zuf(.92, 1.08) * wund(q))); q.kp += h; e.L.push({ ...stand(q), h }); }
    else if (F.art === 'wieder') { if (z) { z.kp = Math.ceil(z.m.max.kp * F.mal); e.L.push({ ...stand(z), h: z.kp, auf: 1 }); } }
    else if (F.art === 'status') for (const q of F.ziel === 'team' ? T : F.ziel === 'alle' ? G : [z]) { const s = gibStatus(u, q, F.st, F.chance ?? 1); if (s) e.L.push(s); }
    if (F && u.m.anh === 'pulver' && (F.art === 'phys' || F.art === 'mag') && !u.knall) { u.knall = 1; e.nach ||= stand(u); e.wort ||= 'Schwarzpulver!'; }
    /* Fängt mindestens das halbe Team den großen Schlag geschützt ab, kostet er den Wächter ein Stück Deckung */
    if (gross && F?.ziel === 'alle' && u.dmax && !u.bruch && u.kp > 0 && G.filter(q => q.schutz).length * 2 >= G.length) { const b = knacke(u, 1, G[0].bes); e.nach = stand(u); e.wort = b ? 'Aus dem Tritt!' : 'Abgewehrt'; if (b) e.nbruch = 1; }
    delete u.daempf; RG.gezogen?.(u, f, F); ev.push(e); if (S.lage === 'fluch') for (const r of e.L) if (r.ko) RG.lageTod(S, u, finde(S, r.u), el, ev, stand); if (TR.length) reagiere(u, el, TR); if (S.lage) RG.lageNach(S, ev, stand); erben(); if (fertig()) break;
  }
  if (!S.erg) { const L = []; for (const u of S.E) { if (u.kp <= 0 || u.weg || !u.m.eff) continue; const h = Math.min(u.m.max.kp - u.kp, Math.round(u.m.max.kp * ((hat(u, 'glimm') ? .04 : 0) + (hat(u, 'decke') ? .07 : 0) + (hat(u, 'f3') ? .02 : 0)))), pz = (hat(u, 'setsee') ? .07 : 0) + (hat(u, 's3') ? .04 : 0), p = pz ? Math.min(u.m.max.mp - u.mp, Math.ceil(u.m.max.mp * pz)) : 0; if (h > 0) u.kp += h; if (p > 0) u.mp += p; if (h > 0) L.push({ ...stand(u), h }); else if (p > 0) L.push({ ...stand(u), wort: `+${p} MP` }); } if (L.length) ev.push({ t: 'pflege', L }); }
  if (!S.erg) for (const u of legenden) { const g = ARTEN[u.m.art].eigen; if (u.kp <= 0 || u.weg || g !== 'wald' && g !== 'flut') continue; const L = []; for (const q of lebt(S, u.seite)) { if (g === 'wald') { const h = Math.min(q.m.max.kp - q.kp, Math.max(1, Math.round(q.m.max.kp * (u.bes === 9 ? .02 : .06)))); if (h > 0) { q.kp += h; L.push({ ...stand(q), h }); } } else { const p = Math.min(q.m.max.mp - q.mp, 3 + Math.round(q.m.max.mp * .04)); if (p > 0) { q.mp += p; L.push({ ...stand(q), wort: `+${p} MP` }); } } } if (L.length) ev.push({ t: 'eigen', u: u.u, e: g, L }); }
  if (!S.erg) { for (const u of S.E) { if (u.kp <= 0 || u.weg) continue; if (u.st.gift) { const d = Math.max(1, Math.round(u.m.max.kp * (ARTEN[u.m.art].boss ? .025 : .08))); u.kp = Math.max(0, u.kp - d); if (u.kp <= 0) u.st = {}; ev.push({ t: 'gift', ...stand(u), d, ko: u.kp <= 0 }); } if (u.st.brand) { const d = Math.max(1, Math.round(u.m.max.kp * (ARTEN[u.m.art].boss ? .02 : .07))); u.kp = Math.max(0, u.kp - d); if (u.kp <= 0) u.st = {}; ev.push({ t: 'brand', ...stand(u), d, ko: u.kp <= 0 }); } for (const s of ['gift', 'mut', 'panzer', 'schwach', 'brand', 'offen', 'spurz']) if (u.st[s] && --u.st[s] <= 0) { delete u.st[s]; if (s === 'spurz') delete u.st.spur; } } fertig(); }
  /* Hausregeln im Leihhaus: Zinsen für alle, und was unterwegs starb, wird beerbt */
  if (!S.erg && S.haus === 'zinsen') { const L = S.E.filter(u => u.kp > 1 && !u.weg).map(u => { const d = Math.min(u.kp - 1, Math.max(1, Math.round(u.m.max.kp * RG.ZINS))); u.kp -= d; return { ...stand(u), d }; }); if (L.length) ev.push({ t: 'sand', zins: 1, L }); }
  if (!S.erg) erben();
  /* Kalles Sanduhr: Wer trödelt, blutet. Umbringen darf sie niemanden */
  if (!S.erg && S.auf === 'eile' && S.runde >= RG.SANDAB) { const L = lebt(S, 0).map(u => { const d = Math.min(u.kp - 1, Math.round(u.m.max.kp * RG.SAND)); u.kp -= Math.max(0, d); return { ...stand(u), d: Math.max(0, d) }; }).filter(l => l.d); if (L.length) ev.push({ t: 'sand', L }); }
  if (!S.erg) { if (S.lage) RG.lageNach(S, ev, stand); if (S.typ === 'boss') RG.phase?.(S, ev, stand); }
  delete S.frei; if (RG.platzDran(S)) ev.push({ t: 'platz', ort: S.ort, L: platzWirkt(S, stand) });
  /* Wer ausgesetzt hat, fängt sich wieder. Große Gegner stehen danach fester */
  for (const u of S.E) if (u.bruch === 2) { delete u.bruch; if (ARTEN[u.m.art].boss) u.dmax = Math.min(10, u.dmax + 1); u.deck = u.dmax; }
  S.runde++; RG.planen(S); for (const u of S.E) ev.push({ t: 'stand', ...stand(u) }); if (S.erg) ev.push({ t: 'ende', erg: S.erg }); return ev;
};
RG.lohn = S => { let xp = 0, taler = 0; for (const u of S.E) if (u.seite === 1 && !u.flucht) { const b = ARTEN[u.m.art].boss; xp += b ? u.m.lv * 34 : (u.m.lv * 7 + 9) * (u.weg ? .7 : 1); if (!u.weg) taler += (u.m.glanz ? 60 + u.m.lv * 6 : 0) + (b ? u.m.lv * 20 : Math.round(u.m.lv * 2.2 + 5)); } const l = RG.lageLohn?.(S) || { xp: 1, taler: 0 }; return { xp: Math.round(xp * l.xp), taler: taler + l.taler }; };

/* ---------- Prüfung fremder Daten (vom Mitspieler) ---------- */
const farbe = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d, zahl = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, text = (t, n) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
RG.text = text; RG.zahl = zahl;
RG.sauberAvatar = a => { const D = PB.AVATAR, o = {}; for (const k of ['haut', 'haar', 'jacke', 'akzent', 'hose', 'auge']) o[k] = farbe(a?.[k], D[k]); o.frisur = Object.hasOwn(PB.FRISUREN, String(a?.frisur)) ? a.frisur : D.frisur; o.koerper = a?.koerper === 'm' || a?.koerper === 'w' ? a.koerper : ['lang', 'zopf', 'dutt', 'bob'].includes(o.frisur) ? 'w' : 'm'; o.kopf = ['kapuze', 'brille', 'gasmaske', 'zylinder', 'helm', 'pelz'].includes(a?.kopf) ? a.kopf : 'ohne'; o.mal = ['narbe', 'russ', 'blut', 'klappe'].includes(a?.mal) ? a.mal : 'ohne';
  /* Gesicht: alte Figuren behalten ihren klaren Blick */ for (const [k, L, d] of [['blick', PB.BLICKE, 'klar'], ['mund', PB.MUENDER, 'ruhig'], ['zug', PB.ZUEGE, 'ohne']]) o[k] = Object.hasOwn(L || {}, String(a?.[k])) ? a[k] : d;
  /* Kleidung: nur bekannte Stücke. Was der Grundkleidung entspricht, bleibt weg, damit alte Figuren genau gleich bleiben */
  for (const [p, L] of Object.entries(PB.KLEIDUNG || {})) { const w = String(a?.[p]); if (p === 'kopf') { if (Object.hasOwn(L, w)) o.kopf = w; } else if (Object.hasOwn(L, w) && w !== PB.KLEIDGRUND[p]) o[p] = w; const q = PB.KLEIDFARBE[p]; if (!Object.hasOwn(D, q)) { const f = farbe(a?.[q], ''); if (f) o[q] = f; } }
  return o; };
/* ---------- Handelspaket: { m: Monster oder null, taler, d: { Ding: Anzahl }, b: { Halsband: Anzahl } } ---------- */
RG.leeresPaket = () => ({ m: null, taler: 0, d: {}, b: {} });
RG.paketLeer = p => !p.m && !p.taler && !Object.keys(p.d).length && !Object.keys(p.b).length;
/* Was vom anderen Gerät kommt, wird nie einfach geglaubt: nur bekannte Dinge, ganze Zahlen, feste Grenzen. null = ungültig */
RG.sauberPaket = p => {
  if (!p || typeof p !== 'object') return null; const o = RG.leeresPaket(), zahl = (v, max) => Number.isInteger(v) && v > 0 && v <= max ? v : 0;
  if (p.m) { const m = RG.sauberMonster(p.m); if (!m || !PB.tauschbar(m)) return null; o.m = m; }
  if (p.taler) { if (!(o.taler = zahl(p.taler, 999999))) return null; }
  for (const [q, z, L] of [[p.d, o.d, PB.DINGE], [p.b, o.b, PB.BAENDER]]) if (q) { if (typeof q !== 'object' || Object.keys(q).length > 60) return null; for (const k of Object.keys(q)) { if (!Object.hasOwn(L, k) || !(z[k] = zahl(q[k], 999))) return null; } }
  return o;
};
/* Hat dieser Spielstand alles, was im Paket liegt? Getragene Halsbänder zählen nicht, das letzte Monster bleibt. */
RG.paketDa = (s, p) => {
  const A = [...s.team, ...s.lager]; if ((s.taler || 0) < p.taler) return false; for (const k in p.d) if ((s.beutel[k] || 0) < p.d[k]) return false;
  for (const k in p.b) if ((s.baender[k] || 0) - A.filter(m => m.band === k && m.id !== p.m?.id).length < p.b[k]) return false;
  return !p.m || A.length > 1 && A.some(m => m.id === p.m.id && PB.tauschbar(m));
};
/* Waren und Taler abziehen oder gutschreiben. Das Monster tauscht der Aufrufer selbst aus. */
RG.paketWaren = (s, p, v) => { s.taler = Math.max(0, (s.taler || 0) + v * p.taler); for (const [q, z] of [[p.d, s.beutel], [p.b, s.baender]]) for (const k in q) z[k] = Math.max(0, (z[k] || 0) + v * q[k]); };
RG.sauberMonster = m => {
  if (!m || !Object.hasOwn(ARTEN, m.art) || ARTEN[m.art].boss) return null; const A = ARTEN[m.art], o = { id: /^[a-z0-9]{1,12}$/.test(m.id) ? m.id : neueId(), art: m.art, name: text(m.name, 14) || A.n, lv: Math.round(zahl(m.lv, 1, 50, 1)), xp: 0, el: Object.hasOwn(PB.ELEMENTE, m.el) ? m.el : A.el, bonus: zahl(m.bonus, 0, .6, 0), plus: Math.round(zahl(m.plus, 0, 99, 0)) };
  o.faeh = [...new Set(Array.isArray(m.faeh) ? m.faeh : [])].filter(f => Object.hasOwn(FAEH, f) && !(FAEH[f].mp === 0)).slice(0, 6); o.gelernt = (Array.isArray(m.gelernt) ? m.gelernt : []).filter(f => Object.hasOwn(FAEH, f)).slice(0, 60); if (Object.hasOwn(BAENDER, m.band || '')) o.band = m.band; if (Object.hasOwn(ANH, m.anh || '')) o.anh = m.anh; { const a = PB.beute?.sauberAusr(m.ausr); if (a) o.ausr = a; } if (m.f1) o.f1 = farbe(m.f1, '#6fcf8a'); if (m.f2) o.f2 = farbe(m.f2, '#ffb24a'); if (Object.hasOwn(PB.ELEMENTE, m.aspekt || '')) o.aspekt = m.aspekt;
  if (A.tier) { const r = m.rezept || {}, D = PB.KATZE1; o.rezept = { tier: ['Katze', 'Hund', 'Hase'].includes(r.tier) ? r.tier : 'Katze', fell: r.fell === 'kurz' ? 'kurz' : 'lang', muster: ['point', 'tabby', 'zwei', 'fleck', 'uni'].includes(r.muster) ? r.muster : 'uni', maske: zahl(r.maske, .7, 1, 1), statur: zahl(r.statur, .8, 1.25, 1), krause: zahl(r.krause, .5, 1.25, 1) }; /* Farben von vor 1.8 auf die neuen heben */ const neu = r.grund === '#f3e6d0' && r.abz === '#46302c' ? D : r.grund === '#f6ead6' && r.abz === '#5a4036' ? PB.KATZE2 : null; if (neu) Object.assign(o.rezept, neu); else for (const k of ['grund', 'abz', 'bauch', 'nase', 'auge']) o.rezept[k] = farbe(r[k], D[k]); /* Mochi (1) und Sora (2) gibt es je einmal, auch wenn man sie umfärbt */ { const K = [PB.KATZE1, PB.KATZE2], kz = [1, 2].includes(m.kz) ? m.kz : K.findIndex(q => q.grund === o.rezept.grund && q.abz === o.rezept.abz) + 1 || (m.foto?.src === 'bilder/katzen.png' ? (m.foto.teil ? 2 : 1) : 0); if (kz) o.kz = kz; } if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]{20,90000}$/.test(m.foto?.src || '')) o.foto = { src: m.foto.src }; else if (m.foto?.src === 'bilder/katzen.png') o.foto = { src: 'bilder/katzen.png', teil: m.foto.teil ? 1 : 0 }; }
  if (m.glanz && !A.tier) o.glanz = 1; PB.punkte?.sauber(m, o); PB.lerne(o); PB.werte(o); o.kp = Math.round(zahl(m.kp, 0, o.max.kp, o.max.kp)); o.mp = Math.round(zahl(m.mp, 0, o.max.mp, o.max.mp)); return o;
};
/* Kampfzustand vom Mitspieler */
RG.sauberS = S => {
  if (!S || !Array.isArray(S.E) || S.E.length > 9) return null; const E = [];
  for (const u of S.E) { const A = u?.m && Object.hasOwn(ARTEN, u.m.art) ? ARTEN[u.m.art] : null; if (!A || !/^[019]-[019]-\d$/.test(u.u)) return null; const q = A.boss ? { id: 'w', art: u.m.art, el: A.el, faeh: Object.values(A.f), lv: Math.round(zahl(u.m.lv, 1, 60, 1)) } : RG.sauberMonster({ ...u.m, kp: 0, mp: 0 }); if (!q) return null; q.name = text(u.m.name, 30) || A.n; q.max = { kp: zahl(u.m.max?.kp, 1, 9999, 1), mp: zahl(u.m.max?.mp, 0, 999, 0) }; for (const k of ['ang', 'abw', 'tem', 'wei']) q[k] = zahl(u.m[k], 0, 999, 1); const st = {}; for (const k in PB.STATUS) if (u.st?.[k]) st[k] = zahl(u.st[k], 0, 9, 1); if (u.st?.spur) { st.spur = Math.round(zahl(u.st.spur, 1, EL.length, 1)); st.spurz = Math.round(zahl(u.st.spurz, 1, 9, 1)); } E.push({ u: u.u, seite: u.seite ? 1 : 0, bes: [0, 1, 9].includes(u.bes) ? u.bes : 9, m: q, kp: zahl(u.kp, 0, 9999, 0), mp: zahl(u.mp, 0, 999, 0), st, honig: zahl(u.honig, 0, 9, 0), schutz: 0, ...(RG.sauberZug?.(u) || {}), ...(u.weg ? { weg: 1 } : {}), ...(u.ret ? { ret: 1 } : {}), ...(u.schlag ? { schlag: 1 } : {}), ...(['dornen', 'blut', 'wut', 'panzer', 'gift', 'doppel', 'zaeh'].includes(u.zug) ? { zug: u.zug } : {}), ...(u.auf ? { auf: 1 } : {}), ...(u.erbt ? { erbt: 1 } : {}), ...(['leit', 'dieb', 'fluch', 'los', 'panik', 'flucht', 'neu'].reduce((o, k) => (u[k] ? { ...o, [k]: 1 } : o), {})), ...(u.ph ? { ph: Math.round(zahl(u.ph, 1, 9, 1)) } : {}), ...(u.knall ? { knall: 1 } : {}), ...(u.von === 0 || u.von === 1 ? { von: u.von } : {}), ...(u.satt ? { satt: Math.round(zahl(u.satt, 0, 999, 0)) } : {}), ...(u.taut ? { taut: Math.round(zahl(u.taut, 0, 999, 0)) } : {}), ...(u.dmax ? { dmax: Math.round(zahl(u.dmax, 1, 12, 2)), deck: Math.round(zahl(u.deck, 0, 12, 0)), ...(u.bruch ? { bruch: u.bruch === 2 ? 2 : 1 } : {}) } : {}) }); }
  const plan = {}; if (S.plan && typeof S.plan === 'object') for (const u of E) { const a = Object.hasOwn(S.plan, u.u) ? S.plan[u.u] : null; if (!a || typeof a !== 'object' || !['angriff', 'faeh', 'schutz', 'ruf', 'weg'].includes(a.art)) continue; plan[u.u] = { art: a.art, ...(typeof a.f === 'string' && Object.hasOwn(FAEH, a.f) ? { f: a.f } : {}), ...(E.some(q => q.u === a.z) ? { z: a.z } : {}) }; }
  return { plan, typ: ['wild', 'boss', 'cup', 'duell', 'trainer'].includes(S.typ) ? S.typ : 'wild', runde: Math.round(zahl(S.runde, 1, 999, 1)), E, bund: [zahl(S.bund?.[0], 0, 100, 0), zahl(S.bund?.[1], 0, 100, 0)], neu: (Array.isArray(S.neu) ? S.neu : []).slice(0, 4).map(RG.sauberMonster).filter(Boolean), erg: ['sieg', 'niederlage', 'flucht', 'sieg0', 'sieg1'].includes(S.erg) ? S.erg : null, koop: !!S.koop, ...(Object.hasOwn(RG.PLATZ, S.ort || '') ? { ort: S.ort } : {}), ...(RG.sauberTaktik?.(S, E) || {}), ...(S.kipp ? { kipp: 1 } : {}), ...(S.sturm ? { sturm: 1 } : {}), ...(Object.hasOwn(RG.LAGE || {}, S.lage || '') ? { lage: S.lage } : {}), ...(S.gerufen ? { gerufen: 1 } : {}), ...(S.frei ? { frei: 1 } : {}), ...(Object.hasOwn(RG.AUFLAGE || {}, S.auf || '') ? { auf: S.auf } : {}), ...(S.leih ? { leih: 1 } : {}), ...(Object.hasOwn(RG.HAUS || {}, S.haus || '') ? { haus: S.haus } : {}) };
};
RG.sauberTeam = T => (Array.isArray(T) ? T : []).slice(0, 3).map(RG.sauberMonster).filter(Boolean);
})();
