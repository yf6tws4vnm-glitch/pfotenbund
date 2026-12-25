/* Pawbound – Menüleiste: ein Rahmen für alle Bereiche, direkter Wechsel ohne Umweg, gleiche Fenstergröße */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, Z = PB.zeichen, LE = PB.leiste = { hier: null, sprung: null, deckt: false };
LE.B = [['start', 'Übersicht', 'menue'], ['team', 'Team', 'team'], ['inventar', 'Inventar', 'beutel'], ['karte', 'Karte', 'karte'], ['buch', 'Buch', 'buch']];
const NR = Object.fromEntries(LE.B.map(([k], i) => [k, i])), GROSS = /hmfen|teamfen|blfen|ivfen|kfenster|lexikon|pufen|schrankfen|aktefen|einstfen|zielfen/;
/* Schlüssel eines Menüziels → Bereich, zu dem er gehört */
LE.bereich = k => NR[k] !== undefined ? k : /^m:/.test(k || '') ? 'team' : 'start';
const leiste = LE.el = UI.el(`<nav id="mleiste" aria-label="Menübereiche"><i class="mz"></i>${LE.B.map(([k, t, z]) => `<button data-l="${k}">${Z(z)}<span>${t}</span></button>`).join('')}<button data-l="zu" class="mzu">${Z('kreuz')}<span>Schließen</span></button></nav>`), knopf = k => leiste.querySelector(`[data-l="${k}"]`), marke = leiste.querySelector('.mz');
/* In welchen Bereichen wartet etwas? */
LE.neues = L => { for (const [k] of LE.B) knopf(k).classList.toggle('neu', !!L[k] || k === 'start' && Object.keys(L).some(q => L[q] && LE.bereich(q) === 'start')); };

/* Bereiche, in denen es noch nichts zu tun gibt, fehlen am Anfang */
const zuK = k => !!PB.lehrgang && !PB.lehrgang.menue(k); LE.frei = () => { for (const [k] of LE.B) knopf(k).hidden = zuK(k); };
let vor = null, ort = null; const klein = matchMedia('(max-width:700px),(max-height:500px)');
const rueck = k => { const b = knopf(k); return b && { transform: `translate(${b.offsetLeft}px,${b.offsetTop}px)`, width: b.offsetWidth + 'px', height: b.offsetHeight + 'px' }; };
/* Ruft UI.zeig für jedes neue Fenster auf */
LE.fenster = (d, f, k) => {
  LE.deckt = false; if (!LE.hier) { vor = null; return; }
  /* Auf dem Weg in einen anderen Bereich: Zwischenfenster gar nicht erst zeigen */
  if (LE.sprung) { f.classList.add('still'); setTimeout(() => d.isConnected && (d.querySelector('[data-zu]') || d.querySelector('.kn'))?.click()); return; }
  if (!GROSS.test(k)) return;
  const wurzel = /hmfen|teamfen|ivfen|kfenster/.test(k) || /lexikon/.test(k) && !d.querySelector('.lxseite'), a = NR[vor], b = NR[LE.hier]; f.classList.add('haupt'); if (/hmfen/.test(k)) LE.nochmal = 3; /* einmal ohne die eigenen Figuren zeichnen, die stehen vorn */
   d.classList.toggle('wurzel', wurzel); if (vor === null) f.classList.add('neuauf'); else d.classList.add(a === b ? 'gleich' : b > a ? 'vonrechts' : 'vonlinks');
  f.append(leiste); leiste.querySelectorAll('button').forEach(q => { const an = q.dataset.l === LE.hier; q.classList.toggle('an', an); q.setAttribute('aria-current', an ? 'page' : 'false'); });
  /* Der Zeiger gleitet vom alten zum neuen Bereich */
  marke.style.transition = 'none'; Object.assign(marke.style, rueck(vor || LE.hier)); marke.offsetWidth; marke.style.transition = ''; Object.assign(marke.style, rueck(LE.hier)); vor = ort = LE.hier; LE.deckt = klein.matches;
};
LE.zu = () => { LE.deckt = false; };
/* Direkt in einen anderen Bereich, 'zu' schließt alles */
LE.wechsel = k => { const f = document.querySelector('#fenster'), d = f.querySelector('.fen'); if (!LE.hier || !d || LE.sprung || k === LE.hier && d.classList.contains('wurzel')) return false; PB.ton.fx(k === 'zu' ? 'zu' : 'klick'); LE.sprung = k; (d.querySelector('[data-weiter]') || d.querySelector('[data-zu]')).click(); return true; };
LE.schritt = r => { const K = LE.B.map(q => q[0]).filter(k => !zuK(k)); return LE.wechsel(K[(Math.max(0, K.indexOf(LE.hier)) + r + K.length) % K.length]); };
leiste.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) LE.wechsel(b.dataset.l); });
/* Tippen neben das Fenster schließt es. Nur wo der Knopf wirklich „Zurück“ heißt, nie bei Entscheidungen; kurz nach dem Öffnen zählt es nicht */
let offenSeit = 0; new MutationObserver(() => { offenSeit = performance.now(); }).observe(document.querySelector('#fenster'), { childList: true });
document.querySelector('#fenster').addEventListener('click', e => { const f = e.currentTarget; if (e.target !== f || performance.now() - offenSeit < 400 || f.querySelector('input[type=text],.werk')) return; const z = f.classList.contains('haupt') ? leiste.querySelector('.mzu') : [...f.querySelectorAll('[data-zu]')].find(b => /^(Zurück|Schließen|Tschüss)/.test(b.textContent.trim())); z?.click(); });
/* Hinter dem Menü steht das letzte Bild der Welt. Nach Drehen oder Rückkehr wird es einmal neu gezeichnet */
document.addEventListener('visibilitychange', () => { if (!document.hidden) LE.nochmal = 3; }); addEventListener('resize', () => { LE.nochmal = 3; if (leiste.isConnected && ort) Object.assign(marke.style, rueck(ort)); LE.deckt = LE.deckt && klein.matches; });
addEventListener('keydown', e => { if (!LE.hier || !leiste.isConnected || /INPUT|SELECT/.test(e.target.tagName)) return; const r = e.code === 'KeyQ' ? -1 : e.code === 'KeyE' ? 1 : 0; if (r) { e.preventDefault(); e.stopPropagation(); LE.schritt(r); } });
})();
