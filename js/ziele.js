/* Pawbound – Zieltafel: alles, was noch offen ist, das Naheliegende zuerst. Keine Fristen, keine Tagesaufgaben */
(() => {
'use strict';
const PB = globalThis.PB, { INSELN, ARTEN, REIHE } = PB, ZT = PB.ziele = {}, len = o => Object.keys(o || {}).length;
/* t: Name · n von von · wo: Region oder null · i: ein Satz dazu · g: Zeichen */
ZT.liste = s => {
  const L = [], da = (g, t, n, von, wo, i) => von > 0 && L.push({ g, t, n: Math.min(von, Math.max(0, n | 0)), von, wo, i }), faellt = i => !!s.besiegt?.[INSELN[i].bossArt], erst = (R, d) => R.find(i => !faellt(i)) || d, mal = (L, f) => L.filter(f).length;
  da('stern', 'Sterne am Himmel', mal(REIHE, faellt), REIHE.length, erst(REIHE, 'sterne'), 'Fünf Wächter, fünf Sterne. Einer davon guckt schon.');
  da('schaedel', 'Wächter hinter den Toren', mal(PB.NEULAND, faellt), PB.NEULAND.length, erst(PB.NEULAND, 'rost'), 'Hinter dem letzten Tor war noch ein Tor. Typisch.');
  da('akte', 'Weltherrschaften beendet', mal(PB.SCHURKENREIHE, k => s.schurken?.[k]?.e), PB.SCHURKENREIHE.length, null, 'Drei wollen alles. Du willst nur, dass sie aufhören zu reden.');
  da('frage', 'Morde in Kielholm geklärt', s.kiel?.geloest, 3, 'kielholm', 'Der Täter ist meistens jemand, der noch lebt.');
  da('tuer', 'Schacht 9', s.schlacke?.ende ? 1 : 0, 1, 'schlacke', 'Unter Schlackenheim klopft etwas zurück.');
  da('akte', 'Die Lose von Lindental', s.dorf?.losende ? 1 : 0, 1, 'dorf', 'Acht Zettel, ein Fest. Niemand will gewinnen.');
  { const N = Object.values(ARTEN).filter(a => !a.boss); da('buch', 'Arten im Pfotenbuch', mal(N, a => s.gefangen?.[a.id]), PB.lexikon ? PB.lexikon.stand().von : N.length, null, 'Alle kennen, alle füttern, alle begraben.'); }
  da('haken', 'Volle Einträge', len(s.buchvoll), PB.lexikon ? PB.lexikon.liste.length : len(ARTEN), null, 'Für Leute, die auch Beipackzettel zu Ende lesen.');
  da('stern', 'Legenden gefunden', mal(Object.keys(PB.LEGENDEN), a => s.gefangen?.[a]), len(PB.LEGENDEN), null, 'Sie wurden lange nicht gesehen. Sie hatten Gründe.');
  da('schaedel', 'Todesursachen im Sterbebuch', len(s.tode), len(PB.REAKTION), 'hafen', 'Doktor Moder wartet. Er wartet gern.');
  da('buch', 'Seiten aus Kasimirs Zählbuch', len(Object.fromEntries(Object.entries(s.seiten || {}).filter(([, v]) => v))), PB.SEITEN?.length || 0, null, 'Manche zeigen sich nur nachts. Wie Kasimir.');
  da('beutel', 'Fischarten geangelt', mal(Object.keys(PB.FISCHE), k => s.fische?.[k]), len(PB.FISCHE), 'dorf', 'Einer davon singt.');
  da('schwerter', 'Turniere gewonnen', len(s.cups), PB.CUPS.length, 'hafen', 'Ronja poliert die Pokale. Mit Spucke.');
  da('vor', 'Tiefe 15 im Abstieg', s.unten?.tief, 15, 'unterlinden', 'Kalle hält die Klappe auf. Und die Hand.');
  da('haken', 'Kerben in Kalles Geländer', len(s.unten?.kerben), PB.abstieg.KEYS.length, 'unterlinden', 'Es ging leichter. Du willst nicht.');
  if (PB.kopfgeld) da('akte', 'Kopfgelder kassiert', mal(PB.kopfgeld.LISTE, q => s.unten?.kopf?.[q.n]), PB.kopfgeld.LISTE.length, 'unterlinden', 'Lebend oder tot. Meistens beides nacheinander.');
  const z = PB.leih.zahl(s.leihe); da('taler', 'Stempel im Leihhaus', z.art, z.von, 'hafen', 'Jede Art einmal ausgeliehen und zum Sieg getragen.'); da('uhr', 'Hausregeln überstanden', z.haus, z.hausVon, 'hafen', 'Agathe hat sechs. Alle sind gemein.'); da('stern', 'Serie im Leihhaus', s.leihe?.best, 5, 'hafen', 'Fünf Durchgänge ohne Niederlage. Das Regal wettet dagegen.');
  da('koop', 'Zu zweit auf Tiefe 10', s.unten?.tief2, 10, 'unterlinden', 'Halbiertes Leid. Verdoppelte Schuldfrage.'); da('koop', 'Zu zweit im Leihhaus', s.leihe?.zwei, 3, 'hafen', 'Hier zählt nicht, wer die höhere Stufe hat.');
  if (PB.wohnung) { const T = Object.values(PB.wohnung.MOEBEL).filter(q => q.gr === 'trophae'); da('ziel', 'Andenken in der Wohnung', mal(T, q => q.da(s)), T.length, null, 'Staubfänger mit Geschichte.'); } if (PB.kleider) da('kleid', 'Kleidungsstücke', PB.kleider.zahl(s), PB.kleider.ALLE.length, null, 'Manche waren noch warm.');
  return L;
};
/* Offenes zuerst, das am weitesten Fortgeschrittene ganz oben. Erledigtes ans Ende */
ZT.ordne = L => [...L].sort((a, b) => (a.n >= a.von) - (b.n >= b.von) || b.n / b.von - a.n / a.von || a.von - b.von);
ZT.offen = s => ZT.liste(s).filter(q => q.n < q.von);
/* Nach dem fünften Stern steht das nächste Ziel in der Zielzeile */
ZT.zeile = s => { const O = ZT.ordne(ZT.offen(s)); return O.length ? [O.length === 1 ? 'Noch ein Ziel offen' : `Noch ${O.length} Ziele offen`, `${O[0].t}: ${O[0].n} von ${O[0].von}.`] : ['Alles erledigt', 'Wirklich alles. Geh schlafen.']; };
if (!PB.ui) return;
const UI = PB.ui, Z = PB.zeichen, esc = UI.esc, SP = () => PB.spiel;
/* → true, wenn man dabei verreist ist */
ZT.auf = () => new Promise(ok => {
  const s = PB.stand, L = ZT.ordne(ZT.liste(s)), O = L.filter(q => q.n < q.von), KA = PB.weltkarte, hin = q => q.wo && q.wo !== s.insel && !SP().W.innen && KA.war(q.wo) && KA.offen(q.wo);
  const d = UI.zeig(`<h2>Offene Ziele</h2><p class="lxtext">${O.length ? `<b>${L.length - O.length}</b> von ${L.length} erledigt. Was am nächsten dran ist, steht oben. Nichts davon läuft weg.` : 'Alles erledigt. Wirklich alles. Geh schlafen.'}</p><div class="ztliste">${L.map((q, i) => `<div class="zt ${q.n >= q.von ? 'fertig' : ''}">${Z(q.n >= q.von ? 'haken' : q.g)}<div><b>${esc(q.t)}</b><small>${q.wo && !(KA.war(q.wo)) && q.n < q.von ? 'Den Ort kennst du noch nicht.' : esc(q.i)}</small><span class="bal xp"><i style="width:${q.n / q.von * 100}%"></i></span></div><em>${q.n}/${q.von}</em>${q.n < q.von && hin(q) ? `<button class="kn" data-i="${i}" aria-label="Reise nach ${esc(INSELN[q.wo].n)}">${Z('vor')}</button>` : ''}</div>`).join('')}</div><div class="reihe"><button class="kn" data-zu>Zurück</button></div>`, true, 'zielfen');
  d.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { PB.ton.fx('wahl'); UI.zu(); ok(true); SP().reise(L[b.dataset.i].wo); }; }); d.querySelector('[data-zu]').onclick = () => { PB.ton.fx('zu'); UI.zu(); ok(false); };
});
})();
