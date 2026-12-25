/* Pawbound – Punkte: Werte und Skills beim Stufenaufstieg selbst verteilen.
   Ab Stufe 5 gibt jede Stufe einen Wertpunkt, alle fünf Stufen kommt ein Skillpunkt dazu.
   Am Tier stehen nur zwei Felder: pk (sechs Zahlen) und ta (Liste gelernter Skills) */
(() => {
'use strict';
const PB = window.PB, PU = PB.punkte = {}, ganz = (v, b) => Number.isInteger(v) && v > 0 ? Math.min(v, b) : 0;
PU.AB = 5; PU.MAX = 10; PU.STUFEN = 5;
/* [Name, Symbol, mindestens je Punkt, Anteil je Punkt, wofür] */
PU.WERTE = [['KP', 'herz', 3, .025, 'Hält länger durch'], ['MP', 'stern', 2, .03, 'Mehr Fähigkeiten im Kampf'], ['Angriff', 'faust', 1, .02, 'Hiebe und Anfreunden'], ['Abwehr', 'schild', 1, .02, 'Weniger Schaden'], ['Tempo', 'blitz', 1, .02, 'Früher an der Reihe'], ['Weisheit', 'auge', 1, .02, 'Zauber und Heilung']];
/* Drei Wege mit je fünf Skills. Jeder Skill braucht den darüber */
PU.BAUM = {
  k: { n: 'Krallen', z: 'schwerter', f: '#d2573f', L: [['Wetzstein', '+8 % Chance auf Volltreffer'], ['Nachsetzen', '15 % mehr Schaden, wenn das Ziel unter halben KP ist'], ['Blutgeschmack', 'Heilt um 8 % des ausgeteilten Schadens'], ['Spalter', 'Übergeht 20 % der Abwehr'], ['Genickbiss', '35 % mehr Schaden gegen Taumelnde, Schlafende und Erstarrte']] },
  f: { n: 'Fell', z: 'schild', f: '#6f9a6a', L: [['Dickes Fell', '5 % weniger Schaden durch Angriffe'], ['Zäh wie Leder', 'Schlaf, Gift und Schwäche prallen in drei von zehn Fällen ab'], ['Wundenlecken', 'Heilt nach jeder Runde 2 % der KP'], ['Borsten', 'Wer direkt zuschlägt, nimmt 8 % davon selbst'], ['Neun Leben', 'Überlebt in jedem zweiten Fall mit 1 KP, einmal je Kampf']] },
  s: { n: 'Seele', z: 'mond', f: '#8a78d0', L: [['Klarer Kopf', 'Fähigkeiten kosten 10 % weniger MP'], ['Eigenes Element', 'Attacken im eigenen Element treffen 22 % härter'], ['Atemholen', 'Nach jeder Runde 4 % MP zurück'], ['Sanfte Pfote', 'Heilt andere 20 % stärker'], ['Überschwang', 'Fähigkeiten treffen 15 % härter, solange mehr als die Hälfte der KP da ist']] }
};
const WEGE = Object.keys(PU.BAUM), summe = m => (m.pk || []).reduce((a, n) => a + n, 0);
PU.hatWert = lv => Math.max(0, lv - PU.AB + 1); PU.hatSkill = lv => Math.floor(lv / PU.STUFEN);
PU.frei = m => ({ w: Math.max(0, PU.hatWert(m.lv) - summe(m)), s: Math.max(0, PU.hatSkill(m.lv) - (m.ta || []).length) });
/* Lohnt sich ein Blick? Volle Werte zählen nicht als offen */
PU.offen = m => { const f = PU.frei(m); return (summe(m) < 6 * PU.MAX ? f.w : 0) + ((m.ta || []).length < 15 ? f.s : 0); };
PU.wieviel = m => { const f = PU.frei(m), L = []; if (f.w && summe(m) < 60) L.push(`${f.w} ${f.w === 1 ? 'Wertpunkt' : 'Wertpunkte'}`); if (f.s) L.push(`${f.s} ${f.s === 1 ? 'Skillpunkt' : 'Skillpunkte'}`); return L.join(', '); };
PU.plus = (m, i, wert) => { const n = m.pk?.[i] || 0; return n ? Math.max(n * PU.WERTE[i][2], Math.round(wert * n * PU.WERTE[i][3])) : 0; };
const darf = PU.darf = (m, k) => { const w = k[0], n = +k[1], T = m.ta || []; return k.length === 2 && WEGE.includes(w) && n >= 1 && n <= 5 && !T.includes(k) && (n === 1 || T.includes(w + (n - 1))); };
PU.skill = k => PU.BAUM[k[0]].L[k[1] - 1];
/* Nur Gültiges übernehmen: nie mehr Punkte, als die Stufe hergibt, und kein Skill ohne den davor */
PU.sauber = (q, o) => {
  delete o.pk; delete o.ta; let rest = PU.hatWert(o.lv); if (Array.isArray(q.pk)) { const L = [0, 1, 2, 3, 4, 5].map(i => { const n = Math.min(rest, ganz(q.pk[i], PU.MAX)); rest -= n; return n; }); if (L.some(n => n)) o.pk = L; }
  if (Array.isArray(q.ta)) { const h = PU.hatSkill(o.lv), T = { ta: [] }; for (const k of q.ta.slice(0, 15)) if (typeof k === 'string' && T.ta.length < h && darf(T, k)) T.ta.push(k); if (T.ta.length) o.ta = T.ta; } return o;
};
/* Alles, was an KP und MP dazukommt, ist sofort da. Zurücknehmen nimmt es wieder weg, so heilt man sich nicht gesund */
const mitWerten = (m, f) => { const k = m.max.kp, p = m.max.mp, a = m.kp, b = m.mp; f(); PB.werte(m); m.kp = a > 0 ? Math.min(m.max.kp, Math.max(1, a + m.max.kp - k)) : a; m.mp = Math.min(m.max.mp, Math.max(0, b + m.max.mp - p)); };
PU.gib = (m, i, n = 1) => { const v = m.pk?.[i] || 0, z = v + n; if (z < 0 || z > PU.MAX || n > PU.frei(m).w) return false; mitWerten(m, () => { m.pk = [0, 1, 2, 3, 4, 5].map(j => j === i ? z : m.pk?.[j] || 0); if (!summe(m)) delete m.pk; }); return true; };
PU.lerne = (m, k) => { if (!PU.frei(m).s || !darf(m, k)) return false; mitWerten(m, () => { m.ta = [...(m.ta || []), k]; }); return true; };
/* Zurücknehmen geht nur beim letzten Skill eines Weges */
PU.vergiss = (m, k) => { if (!m.ta?.includes(k) || m.ta.includes(k[0] + (+k[1] + 1))) return false; mitWerten(m, () => { m.ta = m.ta.filter(q => q !== k); if (!m.ta.length) delete m.ta; }); return true; };
PU.leere = m => mitWerten(m, () => { delete m.pk; delete m.ta; }); PU.preis = m => m.lv * 8;
/* Sinnvoller Vorschlag: die stärkere Angriffsart zuerst, dazu Ausdauer und Tempo */
PU.vorschlag = (m, wie = 1) => {
  const mag = m.wei > m.ang, G = mag ? [2, 1.6, 0, 1.5, 1.4, 3] : [2.2, .7, 3, 1.6, 1.6, .2], ziel = Math.floor(PU.hatWert(m.lv) * wie); let n = summe(m); while (n < ziel) { let b = -1, v = 0; G.forEach((g, i) => { const p = m.pk?.[i] || 0, q = p < PU.MAX ? (g || .05) / (p + 1) : 0; if (q > v) { v = q; b = i; } }); if (b < 0 || !PU.gib(m, b)) break; n++; }
  const F = (mag ? 's1 s2 f1 s3 f2 f3 s4 s5 f4 f5' : 'k1 k2 f1 k3 k4 f2 k5 f3 f4 f5').split(' '), z2 = Math.floor(PU.hatSkill(m.lv) * wie); for (const k of [...F, ...WEGE.flatMap(w => [1, 2, 3, 4, 5].map(i => w + i))]) if ((m.ta || []).length < z2) PU.lerne(m, k); return m;
};

/* ---------- Fenster ---------- */
const UI = PB.ui; if (!UI) return; const Z = PB.zeichen, esc = UI.esc; let blattNr = 0;
const wertVon = m => [m.max.kp, m.max.mp, m.ang, m.abw, m.tem, m.wei];
PU.auf = m => new Promise(ok => {
  const alt = { pk: [...(m.pk || [0, 0, 0, 0, 0, 0])], ta: [...(m.ta || [])] }, S = PB.spiel; let sagt = '';
  const d = UI.zeig(`<div class="pukopf"><img src="${UI.portraet(m)}" alt=""><div><h2>${esc(m.name)}</h2><p>Stufe ${m.lv} ${UI.elem(m.el)}</p></div><div class="pufrei"></div></div><div class="reiter puwahl"><button class="kn" data-r="0">Werte</button><button class="kn" data-r="1">Skills</button></div><div class="puinhalt"></div><p class="pusag" aria-live="polite"></p><div class="reihe"><button class="kn rot" data-zu>Fertig</button><button class="kn" data-v>Vorschlag</button><button class="kn" data-leer>Umlernen</button></div>`, true, 'pufen'), q = x => d.querySelector(x), I = q('.puinhalt');
  const naechst = f => f.w ? '' : m.lv >= 50 ? 'Alles verteilt.' : m.lv < PU.AB ? `Den ersten Punkt gibt es auf Stufe ${PU.AB}.` : `Der nächste Wertpunkt kommt auf Stufe ${m.lv + 1}, der nächste Skillpunkt auf Stufe ${(Math.floor(m.lv / PU.STUFEN) + 1) * PU.STUFEN}.`;
  const mal = fokus => {
    const f = PU.frei(m), W = wertVon(m); q('.pufrei').innerHTML = `<span class="${f.w ? 'da' : ''}"><b>${f.w}</b>Wert${f.w === 1 ? 'punkt' : 'punkte'}</span><span class="${f.s ? 'da' : ''}"><b>${f.s}</b>Skill${f.s === 1 ? 'punkt' : 'punkte'}</span>`; d.querySelectorAll('[data-r]').forEach(b => { b.classList.toggle('an', +b.dataset.r === blattNr); b.setAttribute('aria-pressed', +b.dataset.r === blattNr); b.classList.toggle('neu', !!(+b.dataset.r ? f.s : f.w)); });
    if (!blattNr) I.innerHTML = `<div class="puwerte">${PU.WERTE.map(([n, z, , , info], i) => { const p = m.pk?.[i] || 0, ohne = { ...m, max: { ...m.max }, pk: undefined }; PB.werte(ohne); const mehr = W[i] - wertVon(ohne)[i]; return `<div class="puz">${Z(z)}<div class="pun"><b>${n}</b><small>${info}</small></div><div class="puw"><b>${W[i]}</b>${mehr ? `<em>+${mehr}</em>` : ''}</div><button class="kn" data-m="${i}" aria-label="${n}: Punkt zurücknehmen" ${p > alt.pk[i] ? '' : 'disabled'}>−</button><i class="pub" aria-label="${p} von ${PU.MAX}">${Array.from({ length: PU.MAX }, (_, j) => `<u class="${j < p ? j < alt.pk[i] ? 'an' : 'an frisch' : ''}"></u>`).join('')}</i><button class="kn" data-p="${i}" aria-label="${n}: Punkt vergeben" ${f.w && p < PU.MAX ? '' : 'disabled'}>+</button></div>`; }).join('')}</div>`;
    else I.innerHTML = `<div class="pubaum">${WEGE.map(w => { const B = PU.BAUM[w]; return `<div style="--w:${B.f}"><h3>${Z(B.z)}${B.n}</h3>${B.L.map(([n, info], i) => { const k = w + (i + 1), an = m.ta?.includes(k), geht = !an && f.s && darf(m, k); return `<button class="kn pusk ${an ? 'an' : geht ? 'geht' : 'zu'}" data-s="${k}" aria-pressed="${!!an}"><b>${an ? Z('haken') : geht ? '+' : i + 1}</b><span>${n}<small>${info}</small></span></button>`; }).join('')}</div>`; }).join('')}</div>`;
    q('.pusag').textContent = sagt || naechst(f); sagt = ''; const l = q('[data-leer]'); l.disabled = !m.pk && !m.ta; l.textContent = `Umlernen: ${PU.preis(m)}`; l.title = l.ariaLabel = `Alle Punkte zurück für ${PU.preis(m)} Taler`; q('[data-v]').disabled = !PU.offen(m); if (fokus) I.querySelector(fokus)?.focus({ preventScroll: true });
  };
  d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.r) { blattNr = +D.r; PB.ton.fx('klick'); return mal(`xx`); }
    if (D.p) { if (PU.gib(m, +D.p)) { PB.ton.fx('wahl'); PB.haptik?.(6); mal(`[data-p="${D.p}"]`); } return; } if (D.m) { if (PU.gib(m, +D.m, -1)) { PB.ton.fx('klick'); mal(`[data-m="${D.m}"]`); } return; }
    if (D.s) { const k = D.s, [n] = PU.skill(k); if (m.ta?.includes(k)) { if (alt.ta.includes(k)) sagt = `${n} sitzt. Zurück geht es nur mit „Umlernen“.`; else if (PU.vergiss(m, k)) { PB.ton.fx('klick'); sagt = `${n} wieder verlernt.`; } else sagt = 'Erst den Skill darunter zurücknehmen.'; } else if (PU.lerne(m, k)) { PB.ton.fx('stern'); PB.haptik?.(12); sagt = `${m.name} kann jetzt: ${n}.`; } else { PB.ton.fx('zu'); sagt = PU.frei(m).s ? 'Dafür fehlt noch der Skill darüber.' : `Kein Skillpunkt übrig. Den nächsten gibt es auf Stufe ${(Math.floor(m.lv / PU.STUFEN) + 1) * PU.STUFEN}.`; if (!PU.frei(m).s && m.lv >= 50) sagt = 'Kein Skillpunkt übrig. Mehr als zehn passen in keinen Kopf.'; } return mal(`[data-s="${k}"]`); }
    if ('v' in D) { PU.vorschlag(m); PB.ton.fx('stern'); sagt = 'Verteilt. Was dir nicht passt, nimmst du mit „−“ wieder zurück.'; return mal(); }
    if ('leer' in D) { const p = PU.preis(m), s = S.st; if (s.taler < p) { PB.ton.fx('zu'); sagt = `Dafür fehlen dir ${p - s.taler} Taler.`; return mal(); } if (!b.classList.contains('sicher')) { b.classList.add('sicher'); b.textContent = `Wirklich? ${p} Taler`; return; } b.classList.remove('sicher'); s.taler -= p; PU.leere(m); alt.pk = [0, 0, 0, 0, 0, 0]; alt.ta = []; PB.ton.fx('taler'); sagt = `${m.name} hat alles vergessen. Auch, dass du eben noch reicher warst.`; return mal(); }
    if ('zu' in D) { PB.ton.fx('zu'); UI.zu(); S.sichere(); UI.team(S.st.team); PB.koop.team(); ok(); }
  });
  if (!PU.frei(m).w && PU.frei(m).s) blattNr = 1; else if (PU.frei(m).w) blattNr = 0; mal();
});
})();
