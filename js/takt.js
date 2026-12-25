/* Pawbound – Bildtakt und Grafikautomatik, nur Regeln ohne Darstellung. spiel.js zeichnet, hier wird entschieden.
   Der Browser verrät nicht, wie lange die Grafik rechnet. Wir sehen nur den Abstand der Bilder. Deshalb zwei Fragen:
   Ist es wirklich zu viel, oder bremst das Handy selbst (Stromsparmodus am iPhone: 30 Bilder)? Und: Geht wieder mehr? */
(() => {
'use strict';
const PB = globalThis.PB, TK = PB.takt = {};
/* Bildgrenze: so viele ms müssen mindestens vergangen sein. 60: bei 120 Hz jedes zweite Bild, bei 90 Hz auch */
TK.GRENZE = { 60: 12.5, 30: 26.5, 0: 0 };
TK.faellig = (abstand, grenze) => abstand >= (TK.GRENZE[grenze] ?? 12.5);
/* Stufen von schön nach sparsam: erst Schärfe, dann Spiegelungen, dann Gras und Bildnachbearbeitung */
TK.leiter = (max, hand) => { const L = [{ dpr: max, matt: 0, spar: 0 }]; let d = max; while (d > 1.25) { d = Math.max(1.25, d - .25); L.push({ dpr: d, matt: 0, spar: 0 }); } L.push({ dpr: d, matt: 1, spar: 0 }); if (d > 1) { d = 1; L.push({ dpr: d, matt: 1, spar: 0 }); } if (hand) for (const s of [1, 2, 3]) L.push({ dpr: d, matt: 1, spar: s }); return L; };
const FENSTER = 90, PROBE = 9, VORLAUF = 4, mitte = L => { const q = [...L].sort((a, b) => a - b); return q[q.length >> 1]; };
/* n: Zahl der Stufen, i: Startstufe. bild(ms) nach jedem gezeichneten Bild → true, wenn sich die Stufe geändert hat.
   still: In diesem Bild nicht zeichnen, die Automatik misst gerade den Takt des Bildschirms */
TK.regler = ({ n, i = 0, hand = false, grenze = 60 }) => {
  const r = { i: Math.min(n - 1, Math.max(0, i | 0)), n, still: false, kappe: 0, fps: 0, lang: 0, proben: 0 }; let L = [], roh = 16.7, P = null, uhr = 0, letzteProbe = -1e9, ruhig = 0, geduld = 12, versuch = -1e9;
  const soll = () => { const g = r.kappe || roh, m = TK.GRENZE[grenze] ?? 12.5; return g * Math.max(1, Math.ceil((m - .5) / g)); }, zuviel = () => { const s = soll(); return s < 20 ? hand ? 24 : 27 : s * 1.3; };
  const runter = () => { if (r.i >= n - 1) return false; if (uhr - versuch < 15000) geduld = Math.min(480, geduld * 4); r.i++; ruhig = 0; return true; };
  /* Übersprungene Bilder verraten den echten Takt schneller Bildschirme */
  r.leer = ms => { if (ms > 3 && ms < 14) roh += (ms - roh) * .1; };
  r.grenze = g => { grenze = g; L = []; ruhig = 0; };
  r.bild = ms => {
    if (!(ms > 0) || ms >= 200) { P = null; r.still = false; return false; } uhr += ms;
    if (P) { P.push(ms); if (P.length < PROBE) return false; const q = P.slice(VORLAUF), m = mitte(q), eng = Math.max(...q) - Math.min(...q) < 5; P = null; r.still = false; L = []; if (m > 28 && eng) { r.kappe = m; return false; } r.kappe = 0; return runter(); }
    L.push(ms); if (L.length < FENSTER) return false; const d = L.reduce((a, b) => a + b, 0) / FENSTER; r.fps = Math.round(1000 / d); r.lang = Math.round([...L].sort((a, b) => a - b)[FENSTER * .95 | 0]); L = [];
    if (r.kappe && d < r.kappe * .8) r.kappe = 0; if (grenze !== 30 && d < 14 && roh > 14) roh = d;
    if (d > zuviel()) { ruhig = 0; if (r.i >= n - 1) return false; if (uhr - letzteProbe > 20000) { letzteProbe = uhr; r.proben++; P = []; r.still = true; return false; } return runter(); }
    if (r.i > 0 && d <= soll() * 1.12) { if (++ruhig >= geduld) { ruhig = 0; r.i--; versuch = uhr; return true; } } else ruhig = 0; return false;
  };
  return r;
};
/* Gemerkt wird je Gerät, nicht im Spielstand: die letzte Stufe und ob das Spiel gerade läuft.
   Lädt iOS die Seite aus Speichernot neu, gibt es keine Nachricht. Steht das Zeichen beim Start noch da, war es wohl so */
TK.start = (q, jetzt, n) => { q = q && typeof q === 'object' ? q : {}; const frisch = jetzt - (+q.z || 0) < 14 * 864e5, z = (v, b) => Number.isFinite(+v) ? Math.min(b, Math.max(0, Math.floor(+v))) : 0, sturz = !!q.lauf && jetzt - q.lauf < 9e5 && jetzt >= q.lauf; return { i: Math.min(n - 1, (frisch ? z(q.i, 20) : 0) + (sturz ? 2 : 0)), sturz, stuerze: Math.min(99, z(q.stuerze, 99) + (sturz ? 1 : 0)), ef: q.ef === 0 ? 0 : 1 }; };
})();
