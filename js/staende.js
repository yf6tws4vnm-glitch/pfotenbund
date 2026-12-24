/* Pfotenbund – Mehrere Charaktere: der aktive Stand liegt unter ORT, alle anderen unter ORT-c-<id>. Es wird nie etwas überschrieben, bevor es woanders sicher liegt. */
(() => {
'use strict';
const PB = window.PB, ORT = 'pfotenbund-2', C = ORT + '-c-', WEG = ORT + '-weg', MAX = 6;
const lager = () => localStorage, hol = k => { try { return lager().getItem(k); } catch { return null; } }, lies = k => { try { const o = JSON.parse(hol(k)); return o && Array.isArray(o.team) && o.team.length && typeof o.id === 'string' ? o : null; } catch { return null; } };
/* Schreiben mit Gegenprobe. Ist der Speicher voll, weicht nur die Sicherungskopie desselben Charakters. */
const setz = (k, t) => { const eins = () => { try { lager().setItem(k, t); return hol(k) === t; } catch { return false; } }; if (eins()) return true; lager().removeItem(ORT + '-sicher'); return eins(); };
const schluessel = () => { const L = []; try { for (let i = 0; i < lager().length; i++) { const k = lager().key(i); if (k?.startsWith(C)) L.push(k); } } catch {} return L; };
const S = PB.staende = { ORT, MAX,
  /* Aus Version 1.x: „Vorheriges Spiel“ wird ein eigener Charakter */
  umzug() { const a = lies(ORT) || lies(ORT + '-sicher'), d = lies(ORT + '-davor'); if (!d) return; if (d.id !== a?.id && !lies(C + d.id) && !setz(C + d.id, hol(ORT + '-davor'))) return; lager().removeItem(ORT + '-davor'); },
  aktiv() { return lies(ORT) || lies(ORT + '-sicher'); },
  alle() { const a = S.aktiv(), L = a ? [{ s: a, aktiv: true }] : []; for (const k of schluessel()) { const s = lies(k); if (s && s.id !== a?.id) L.push({ s, k }); } return L.sort((x, y) => (y.s.zuletzt || 0) - (x.s.zuletzt || 0) || (y.aktiv ? 1 : 0) - (x.aktiv ? 1 : 0)); },
  /* Vor dem Wechsel: bisherigen Charakter in sein eigenes Fach legen. false = nicht genug Platz, dann darf nicht gewechselt werden */
  platzFuer(id) { const t = hol(ORT), a = lies(ORT); if (!a) { const q = lies(ORT + '-sicher'); if (q && q.id !== id) { if (!setz(C + q.id, hol(ORT + '-sicher'))) return false; lager().removeItem(ORT + '-sicher'); } return true; }
    if (a.id === id) { try { lager().setItem(ORT + '-sicher', t); } catch {} return true; } if (!setz(C + a.id, t)) return false; lager().removeItem(ORT + '-sicher'); return true; },
  /* Nach dem Wechsel: das Fach des nun aktiven Charakters wird erst frei, wenn er sicher unter ORT liegt */
  fertig(id) { if (lies(ORT)?.id === id) lager().removeItem(C + id); },
  weg(id) { const a = lies(ORT), sich = lies(ORT + '-sicher'), k = a?.id === id ? ORT : lies(C + id) ? C + id : sich?.id === id ? ORT + '-sicher' : null; if (!k) return false; const t = hol(k); try { lager().removeItem(WEG); } catch {} if (!setz(WEG, t)) return false; lager().removeItem(k); if (lies(ORT + '-sicher')?.id === id) lager().removeItem(ORT + '-sicher'); return true; },
  geloescht() { return lies(WEG); },
  zurueck() { const s = lies(WEG); if (!s || S.alle().some(q => q.s.id === s.id) || S.alle().length >= MAX || !setz(C + s.id, hol(WEG))) return false; lager().removeItem(WEG); return true; }
};
})();
