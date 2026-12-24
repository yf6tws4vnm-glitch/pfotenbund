/* Pawbound – Taktik: was eine Runde zu einer Entscheidung macht. Wechseln, Sammeln, Siegel brechen, Bundkraft wählen,
   kurzen Prozess machen und im Koop auf Augenhöhe kämpfen. Nur Regeln, ohne Grafik. Eingehängt in regeln.js */
(() => {
'use strict';
const PB = globalThis.PB, RG = PB.regeln, { ARTEN, FAEH } = PB, W = () => Math.random(), schlaegt = F => F && (F.art === 'phys' || F.art === 'mag');
Object.assign(PB.STATUS, { sammel: 'gesammelt' });

/* ---------- Wechseln und Sammeln ----------
   Wer etwas anderes tut als im letzten Zug, trifft härter. Wer sich schützt, holt Luft und legt danach alles in einen Schlag */
RG.FRISCH = 1.2; RG.SAMMEL = 1.75; RG.LUFT = .12;
RG.frisch = (u, f) => u.bes < 2 && !!u.letzt && u.letzt !== (f || 'a');
RG.schwung = (u, f) => u.bes > 1 ? 1 : u.st.sammel ? RG.SAMMEL : RG.frisch(u, f) ? RG.FRISCH : 1;
RG.wacht = (S, u) => { u.letzt = 's'; if (u.bes > 1) return {}; const p = Math.max(0, Math.min(u.m.max.mp - u.mp, 2 + Math.round(u.m.max.mp * RG.LUFT))); u.mp += p; u.st.sammel = 1; return { luft: p }; };
RG.gezogen = (u, f, F) => { if (u.bes > 1) return; u.letzt = f || 'a'; if (!F || schlaegt(F)) delete u.st.sammel; };

/* ---------- Siegel ----------
   Holt ein Wächter zum großen Schlag aus, liegen Siegel darauf. Jedes verlangt ein Element oder einen einfachen Hieb.
   Es wird nur verlangt, was das Team auch kann. Jedes gebrochene Siegel schwächt den Schlag, alle zusammen verhindern ihn */
RG.WUT = 1.6; RG.WUTALLE = 1.25; RG.REST = .3; /* Kraft des großen Schlags mit allen Siegeln und mit nur noch einem Hauch davon */
RG.siegeln = S => {
  delete S.siegel; const w = S.typ === 'boss' && !S.erg && RG.warnung(S), b = w && RG.finde(S, w.u); if (!b || b.bruch) return;
  const T = RG.lebt(S, 0).sort(() => W() - .5), L = []; T.slice(0, S.koop ? 4 : 3).forEach((u, i, A) => {
    const E = [...new Set(u.m.faeh.filter(f => schlaegt(FAEH[f]) && RG.kosten(S, u.m, f) <= u.mp).map(f => RG.elVon(u, f)))].filter(e => e && !L.includes(e)); if (i === A.length - 1 || !E.length) { if (!L.includes('Hieb')) L.push('Hieb'); } else L.push(E[Math.floor(W() * E.length)]);
  }); if (L.length) S.siegel = { u: b.u, n: L.length, L };
};
/* Ein Treffer auf den Wächter. → gebrochenes Siegel oder null */
RG.siegelTreffer = (S, u, z, el) => { const s = S.siegel; if (!s || u.seite || z.u !== s.u) return null; const i = s.L.indexOf(el || 'Hieb'); if (i < 0) return null; const k = s.L.splice(i, 1)[0]; return { k, rest: s.L.length }; };
RG.grosserSchlag = (S, u, a) => !!S.siegel && S.siegel.u === u.u && a.art === 'faeh';
RG.siegelKraft = (S, f) => RG.REST + ((FAEH[f]?.ziel === 'alle' ? RG.WUTALLE : RG.WUT) - RG.REST) * S.siegel.L.length / S.siegel.n;
/* Wer mehr Möglichkeiten hat, braucht stärkere Gegner */
RG.WAECHTER = { kp: 1.16, kraft: 1.08 };
const EIGENE = { Umbraxis: null, Dauergrinser: null, Klatschkoloss: { kp: 1.08, kraft: 1.05 }, Eisenstuhl: { kp: 1.08, kraft: 1.05 } };
/* Umbraxis und das große Finale der drei Gruppen sind schon hart genug */
RG.haerten = S => { if (S.typ === 'boss') for (const u of S.E) if (u.seite === 1 && ARTEN[u.m.art].boss) { const K = Object.hasOwn(EIGENE, u.m.art) ? EIGENE[u.m.art] : RG.WAECHTER; if (!K) continue; u.kp = u.m.max.kp = Math.round(u.m.max.kp * K.kp); u.m.ang = Math.round(u.m.ang * K.kraft); u.m.wei = Math.round(u.m.wei * K.kraft); } };

/* ---------- Bundkraft nach Wahl ---------- */
RG.BUND = {
  hieb: { n: 'Rudelangriff', z: 'schwerter', i: 'Alle greifen zugleich an, sehr hart. Schlägt ein Stück aus jeder Deckung.' },
  wall: { n: 'Zusammenrücken', z: 'herz', i: 'Heilt alle, holt Gefallene zurück, nimmt jedes Leiden und stärkt die Abwehr.' },
  bann: { n: 'Totengeheul', z: 'mond', i: 'Alle Gegner erstarren vor Angst. Ihr Zug fällt aus, ihre Abwehr sinkt.' }
};
RG.BUNDHIEB = 2.1; RG.BUNDHEIL = .45;
RG.bundWahl = b => Object.hasOwn(RG.BUND, String(b?.w)) ? b.w : 'hieb';

/* ---------- Kurzer Prozess: Wer haushoch überlegen ist, muss nicht mehr würfeln ---------- */
RG.VORSPRUNG = 6;
RG.leicht = S => { if (S.typ !== 'wild' || S.runde > 1 || S.lage && S.lage !== 'rudel') return false; const G = RG.lebt(S, 1), T = RG.lebt(S, 0); return G.length > 0 && T.length > 0 && G.every(u => !u.zug && !u.m.glanz && !ARTEN[u.m.art].legende && !ARTEN[u.m.art].boss) && T.reduce((s, u) => s + (u.hub || u.m.lv), 0) / T.length >= Math.max(...G.map(u => u.m.lv)) + RG.VORSPRUNG; };

/* ---------- Augenhöhe: Im gemeinsamen Kampf zieht der Stärkere den Schwächeren mit ----------
   Gilt nur für diesen Kampf. u.hub ist die Stufe, auf der das Tier gerade kämpft */
RG.AUGENHOEHE = 2;
RG.angleichen = S => {
  if (!S.koop || S.typ === 'duell') return; const M = [0, 1].map(b => { const L = S.E.filter(u => u.bes === b); return L.reduce((s, u) => s + u.m.lv, 0) / Math.max(1, L.length); }), ziel = Math.min(50, Math.round(Math.max(...M)) - RG.AUGENHOEHE);
  for (const u of S.E) if (u.bes < 2 && u.m.lv < ziel && M[u.bes] < Math.max(...M)) { const v = { ...u.m.max }, h = { ...u.m, lv: ziel, max: undefined }; delete h.kp; delete h.mp; PB.werte(h); for (const k of ['ang', 'abw', 'tem', 'wei']) u.m[k] = h[k]; u.m.max = { ...h.max }; u.kp = u.kp > 0 ? Math.max(1, Math.round(u.kp / v.kp * h.max.kp)) : 0; u.mp = Math.round(u.mp / Math.max(1, v.mp) * h.max.mp); u.hub = ziel; }
};
/* Nach dem Kampf zurück auf die eigene Größe */
RG.zurueck = (u, m) => u.hub ? { kp: u.kp > 0 ? Math.max(1, Math.round(u.kp / u.m.max.kp * m.max.kp)) : 0, mp: Math.round(u.mp / Math.max(1, u.m.max.mp) * m.max.mp) } : { kp: Math.round(u.kp), mp: Math.round(u.mp) };

/* ---------- Daten vom Mitspieler ---------- */
RG.sauberTaktik = (S, E) => { const s = S.siegel, L = Array.isArray(s?.L) ? s.L.filter(k => k === 'Hieb' || Object.hasOwn(PB.ELEMENTE, String(k))).slice(0, 4) : null; return L && E.some(u => u.u === s.u) ? { siegel: { u: s.u, n: Math.max(L.length, 1, Math.round(RG.zahl(s.n, 1, 4, 1))), L } } : {}; };
RG.sauberZug = u => ({ ...(typeof u.letzt === 'string' && (u.letzt === 'a' || u.letzt === 's' || Object.hasOwn(FAEH, u.letzt)) ? { letzt: u.letzt } : {}), ...(u.hub ? { hub: Math.round(RG.zahl(u.hub, 1, 50, 1)) } : {}) });
})();
