/* Pawbound – Oberfläche: Hauptmenü, Team und Lager, Tierblatt, Symbole im Spielbild */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, $ = s => document.querySelector(s), esc = UI.esc, Z = PB.zeichen, el = UI.el, OB = PB.oberflaeche = {};
const EL = PB.ELEMENTE, tastatur = () => !document.body.classList.contains('touch');

/* Etiketten: dunkle Schrift auf der Elementfarbe, dazu das eigene Zeichen. Überall lesbar */
UI.elem = e => EL[e] ? `<span class="elem" style="--e:${EL[e].f}">${Z(e)}${e}</span>` : '';
const punkt = e => `<i class="epunkt" style="--e:${EL[e]?.f || '#a8988a'}">${Z(e) || ''}</i>`; OB.punkt = punkt;

/* ---------- Hauptmenü ---------- */
/* kacheln: [{k, t, z, info, neu}] · klein: ebenso, als Zeile unten. → Schlüssel, 'm:'+id eines Teamtiers oder null */
/* Lange Wörter nie zerhacken: Die Schrift wird kleiner, bis das längste Wort passt */
PB.passend = L => { for (const e of L) { e.style.fontSize = ''; if (e.scrollWidth <= e.clientWidth + 1) continue; let g = parseFloat(getComputedStyle(e).fontSize); while (g > 11 && e.scrollWidth > e.clientWidth + 1) e.style.fontSize = (g -= .5) + 'px'; } };
/* Du und dein Team, gemeinsam in einem Bild: Wer sitzen kann, sitzt */
const runde = (s, eng) => {
  const g = new THREE.Group(), L = [[PB.mensch(PB.regeln.sauberAvatar(s.avatar)), 0, -.25, 0]], P = eng ? [[-1.02, .35, .42], [1.02, .35, -.42], [.1, 1.15, .1]] : [[-1.22, .3, .45], [1.22, .3, -.45], [-2.2, -.55, .55]];
  s.team.slice(0, 3).forEach((m, i) => { const f = PB.figurVon(m); if (m.kp <= 0) f.setze('ko'); else if (f.R.gang === 'vier' && f.hockt?.()) f.setze('hock'); const n = Math.min(1, 1.05 / Math.max(.6, f.R.gr)) * (eng && i === 2 ? .62 : 1); f.g.scale.setScalar(n); L.push([f, ...P[i]]); });
  for (const [f, x, z, w] of L) { f.t = Math.random() * 9; f.g.position.set(x, 0, z); f.g.rotation.y = w; g.add(f.g); } return { g, tick(dt) { for (const [f] of L) f.tick(dt); }, weg() { for (const [f] of L) f.weg(); } };
};
/* kacheln: alle Ziele [{k, t, z, info, neu}]. Bereiche mit eigener Leiste erscheinen nur, wenn dort etwas wartet. → Schlüssel, 'm:'+id eines Teamtiers oder null */
OB.menue = ({ s, wer, ort, ziel, sterne, kacheln, klein }) => new Promise(ok => {
  document.querySelectorAll('#meldungen .meld').forEach(e => e.remove());
  const nacht = PB.tag().nacht > .5, er = PB.ereignis?.jetzt(s.insel), B = PB.leiste.bereich, offen = kacheln.filter(q => q.neu && B(q.k) !== 'start'), rest = [...kacheln.filter(q => B(q.k) === 'start'), ...klein.filter(q => q.k !== 'titel')], titel = klein.find(q => q.k === 'titel'), kachel = q => `<button class="kn hk ${q.neu ? 'neu' : ''}" data-k="${q.k}">${Z(q.z)}<b>${esc(q.t)}</b>${q.info ? `<small>${esc(q.info)}</small>` : ''}</button>`;
  const d = UI.zeig(`<div class="hm"><div class="hmfig"><canvas class="dreh" aria-hidden="true"></canvas><div class="hmkopf"><h2>${esc(wer)}</h2><p class="hmort">${esc(ort)}</p></div><div class="hmwerte"><span>${Z(nacht ? 'mond' : 'sonne')}${PB.uhrzeit()}</span><span>${Z('taler')}${s.taler}</span><span>${Z('stern')}${sterne} / 5</span></div></div>
<div class="hmteam">${s.team.map(m => `<button class="kn hmt ${m.kp <= 0 ? 'ko' : ''}" data-k="m:${esc(m.id)}" style="--e:${EL[m.el].f}"><img src="${UI.portraet(m)}" alt=""><span><b>${esc(m.name)}</b><small>Stufe ${m.lv}</small>${UI.bal(m.kp, m.max.kp)}${UI.bal(m.mp, m.max.mp, 'mp')}</span></button>`).join('')}${s.team.length < 3 ? `<button class="kn hmt leer" data-k="team"><i>+</i><span><b>Platz frei</b><small>${s.lager.length ? 'Jemanden holen' : 'Freunde finden'}</small></span></button>` : ''}</div>
<div class="hmtext"><button class="kn hmziel" data-k="karte">${Z('ziel')}<span><small>${esc(ziel[0])}</small>${esc(ziel[1])}</span><em>${Z('karte')}</em></button>${er ? `<p class="hmer" style="--e:${er.f}">${Z(er.z)}<span><b>${esc(er.n)}</b> ${esc(er.kurz)}</span></p>` : ''}${offen.length ? `<div class="hmneu">${offen.map(q => `<button class="kn" data-k="${q.k}">${Z(q.z)}<span><b>${esc(q.t)}</b><small>${esc(q.info || 'Neu')}</small></span></button>`).join('')}</div>` : ''}</div>
<div class="liste hmk">${rest.map(kachel).join('')}</div>
<div class="hmfuss"><button class="kn rot" data-zu>Weiterspielen</button>${titel ? `<button class="kn hms" data-k="titel">${Z(titel.z)}<span>${esc(titel.t)}</span></button>` : ''}</div></div>`, true, 'hmfen');
  const F = d.querySelector('.hmfig'), eng = F.clientWidth < F.clientHeight * 1.5, V = UI.vorschau(d.querySelector('.dreh'), () => runde(s, eng), { schwenk: .22, voll: q => { const w = Math.max(5.7, (eng ? 7.5 : 11.5) / q); F.style.setProperty('--fuss', (51 + 212 / w).toFixed(1) + '%'); return { y: 1.45, z: .98, w }; } }), ende = k => { V.halt(); PB.ton.fx(k ? 'wahl' : 'zu'); UI.zu(); ok(k); };
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => ende(b.dataset.k)); d.querySelector('[data-zu]').onclick = () => ende(null); if (tastatur()) d.querySelector('.hmziel')?.focus({ preventScroll: true });
});

/* ---------- Team und Lager ---------- */
const SORT = { neu: ['Neueste', () => 0], stufe: ['Stufe', (a, b) => b.lv - a.lv], name: ['Name', (a, b) => a.name.localeCompare(b.name, 'de')], element: ['Element', (a, b) => Object.keys(EL).indexOf(a.el) - Object.keys(EL).indexOf(b.el) || b.lv - a.lv], kraft: ['Kraft', (a, b) => kraft(b) - kraft(a)] };
const kraft = OB.kraft = m => Math.round(m.max.kp * .5 + m.ang + m.abw + m.tem * .7 + m.wei); let filter = 'alle', sort = 'neu', rolle = 0;
const marken = m => (m.kz ? `<i class="tm gold" title="Einmalig">${Z('stern')}</i>` : PB.ARTEN[m.art].legende ? `<i class="tm gold" title="Legende">${Z('krone')}</i>` : '') + (Object.keys(m.ausr || {}).length ? `<i class="tm" title="Trägt Ausrüstung">${Z('schild')}</i>` : '') + (PB.punkte.offen(m) ? `<i class="tm rot" title="Punkte zu verteilen">${PB.punkte.offen(m)}</i>` : '');
/* → {id} Blatt öffnen · {hol:id} direkt ins Team · null zurück */
OB.sammlung = s => new Promise(ok => {
  const L = s.lager, da = Object.keys(EL).filter(e => L.some(m => m.el === e)); if (filter !== 'alle' && !da.includes(filter)) filter = 'alle'; let holen = false, lauf = 0;
  const d = UI.zeig(`<div class="lxkopf"><h2>Team und Lager</h2><div class="lxzahl"><b>${s.team.length + L.length}</b> ${s.team.length + L.length === 1 ? 'Freund' : 'Freunde'}</div></div><div class="tplatz"></div><p class="tsag"></p><div class="tleiste"><div class="lxfilter"></div><button class="kn tsort">${Z('sortieren')}<span></span></button></div><div class="liste tliste"></div><div class="reihe"><button class="kn" data-zu>Zurück</button></div>`, true, 'lexikon teamfen'), q = x => d.querySelector(x), l = q('.tliste'), sag = q('.tsag');
  const ende = x => { rolle = l.scrollTop; lauf = -1; PB.ton.fx(x ? 'wahl' : 'zu'); UI.zu(); ok(x); }, text = () => sag.textContent = holen ? 'Wen möchtest du holen? Tippe auf ein Tier im Lager.' : s.team.length > 2 && L.length ? 'Tippe auf ein Tier, um es anzusehen oder zu tauschen.' : 'Bis zu drei kämpfen mit, im Koop die ersten zwei.';
  for (let i = 0; i < 3; i++) { const m = s.team[i], b = el(m ? `<button class="kn tp" style="--e:${EL[m.el].f}"><em>${i + 1}</em><img src="${UI.portraet(m)}" alt=""><b>${esc(m.name)}</b><small>Stufe ${m.lv}</small>${UI.bal(m.kp, m.max.kp)}${punkt(m.el)}<span class="tms">${marken(m)}</span></button>` : `<button class="kn tp leer"><em>${i + 1}</em><span>+</span><b>Frei</b></button>`); b.onclick = () => { if (m) return ende({ id: m.id }); if (!L.length) { UI.meld('Dein Lager ist leer. Freunde dich mit Monstern an.'); return; } holen = !holen; b.classList.toggle('an', holen); PB.ton.fx('klick'); text(); }; if (!m && i > s.team.length) b.disabled = true; q('.tplatz').append(b); }
  const fuell = async () => { const n = ++lauf, K = L.map((m, i) => [m, i]).filter(([m]) => filter === 'alle' || m.el === filter); if (sort === 'neu') K.reverse(); else K.sort((a, b) => SORT[sort][1](a[0], b[0])); l.innerHTML = K.length ? '' : `<p class="lxtext">${L.length ? 'Hier ist gerade niemand.' : 'Das Lager ist leer. Alle deine Freunde sind im Team.'}</p>`; const offen = [];
    for (const [m] of K) { const b = el(`<button class="kn tk ${m.kp <= 0 ? 'ko' : ''}" style="--e:${EL[m.el].f}"><span class="tb"></span><b>${esc(m.name)}</b><small>Stufe ${m.lv}${sort === 'kraft' ? ` · ${kraft(m)}` : ''}</small>${m.kp < m.max.kp ? UI.bal(m.kp, m.max.kp) : ''}${punkt(m.el)}<span class="tms">${marken(m)}</span></button>`); b.onclick = () => ende(holen ? { hol: m.id } : { id: m.id }); l.append(b); offen.push([b, m]); } l.scrollTop = rolle;
    /* Bilder nach und nach, damit auch ein volles Lager sofort aufgeht */
    await new Promise(r => setTimeout(r, n > 1 ? 0 : 240)); for (const [b, m] of offen) { if (n !== lauf || !d.isConnected) return; b.firstChild.innerHTML = `<img src="${UI.portraet(m)}" alt="">`; await new Promise(r => requestAnimationFrame(() => setTimeout(r))); } };
  const F = q('.lxfilter'); if (da.length > 1) for (const e of ['alle', ...da]) { const b = el(`<button class="lxchip ${e === filter ? 'an' : ''}" ${e === 'alle' ? '' : `style="--e:${EL[e].f}" aria-label="${e}"`}>${e === 'alle' ? 'Alle' : Z(e) + `<span>${L.filter(m => m.el === e).length}</span>`}</button>`); b.onclick = () => { filter = e; rolle = 0; l.scrollTop = 0; F.querySelectorAll('.lxchip').forEach(x => x.classList.toggle('an', x === b)); PB.ton.fx('wahl'); fuell(); }; F.append(b); }
  const so = q('.tsort'), zeigS = () => so.lastChild.textContent = SORT[sort][0]; so.onclick = () => { const K = Object.keys(SORT); sort = K[(K.indexOf(sort) + 1) % K.length]; rolle = 0; l.scrollTop = 0; zeigS(); PB.ton.fx('klick'); fuell(); }; zeigS(); if (L.length < 2) q('.tleiste').style.display = 'none'; q('[data-zu]').onclick = () => ende(null); text(); fuell(); if (tastatur()) q('.tp').focus({ preventScroll: true });
});

/* ---------- Tierblatt ---------- */
/* opt: [{k, t, z, info, rot, aus}] · mehr: blättern möglich. → Schlüssel, 'vor', 'nach' oder null */
OB.blatt = (m, opt, { platz = '', mehr } = {}) => new Promise(ok => {
  const A = PB.ARTEN[m.art], B = m.band && PB.BAENDER[m.band], H = m.anh && PB.ANHAENGER[m.anh], W = [['Angriff', m.ang, 'faust'], ['Abwehr', m.abw, 'schild'], ['Tempo', m.tem, 'blitz'], ['Weisheit', m.wei, 'auge']], hoch = Math.max(...W.map(w => w[1]), 1);
  const teil = (z, t, n, info, f) => `<div class="bt ${n ? '' : 'leer'}" ${f ? `style="--s:${f}"` : ''}>${Z(z)}<span><small>${t}</small><b>${esc(n || 'leer')}</b>${info ? `<em>${esc(info)}</em>` : ''}</span></div>`, aus = p => { const it = m.ausr?.[p]; return teil({ w: 'schwerter', r: 'schild', t: 'auge' }[p], PB.beute.PLATZ[p], it && PB.beute.name(it), '', it && PB.beute.SELTEN[it.s]?.[1]); };
  const d = UI.zeig(`<div class="blatt" style="--e:${EL[m.el].f}"><div class="blkopf">${mehr ? `<button class="lxpf" data-b="vor" aria-label="Voriges Tier">‹</button>` : ''}<div><h2>${esc(m.name)}${m.plus ? ` <small>+${m.plus}</small>` : ''}</h2><p>${esc(PB.artName(m.art))} · Stufe ${m.lv}${platz ? ` · ${esc(platz)}` : ''}</p></div>${mehr ? `<button class="lxpf" data-b="nach" aria-label="Nächstes Tier">›</button>` : ''}</div>
<div class="blbild"><canvas width="420" height="420"></canvas><div class="blpose"><button class="kn" data-pose="angriff" aria-label="Angriff zeigen">${Z('schwerter')}</button><button class="kn" data-pose="sieg" aria-label="Freude zeigen">${Z('herz')}</button></div></div>
<div class="blwerte"><p class="blel">${UI.elem(m.el)}${m.aspekt ? ` <small>Aspekt</small> ${UI.elem(m.aspekt)}` : ''}</p>${m.kz ? `<p class="einmalig">${Z('stern')} Einmalig. Dieses Tier gibt es auf der ganzen Welt nur einmal.</p>` : ''}
<div class="blb"><span>KP</span>${UI.bal(m.kp, m.max.kp)}<b>${m.kp} / ${m.max.kp}</b></div><div class="blb"><span>MP</span>${UI.bal(m.mp, m.max.mp, 'mp')}<b>${m.mp} / ${m.max.mp}</b></div><div class="blb"><span>Erfahrung</span>${UI.bal(m.xp, PB.xpBis(m.lv), 'xp')}<b>${m.xp} / ${PB.xpBis(m.lv)}</b></div>
<div class="blw">${W.map(([t, w, z]) => `<div>${Z(z)}<span>${t}</span><b>${w}</b><i style="width:${Math.round(w / hoch * 100)}%"></i></div>`).join('')}</div></div>
<div class="liste bltun">${opt.filter(o => !o.unten).map(o => `<button class="kn blk ${o.rot ? 'rot' : ''}" data-b="${o.k}" ${o.aus ? 'disabled' : ''}>${Z(o.z)}<b>${esc(o.t)}</b>${o.info ? `<small>${esc(o.info)}</small>` : ''}</button>`).join('')}</div>
<div class="blunten"><h3>Attacken im Kampf</h3><div class="blat">${m.faeh.map(f => { const F = PB.FAEH[f], e = F.el === 'eigen' ? m.el : F.el; return `<span style="--e:${EL[e]?.f || '#a8988a'}">${Z(EL[e] ? e : F.art === 'heil' ? 'herz' : 'stern')}<b>${esc(F.n)}</b><small>${F.mp ? F.mp + ' MP' : 'frei'}</small></span>`; }).join('')}</div>
${m.ta?.length ? `<h3>Skills</h3><div class="blat">${m.ta.map(k => `<span style="--e:${PB.punkte.BAUM[k[0]].f}">${Z(PB.punkte.BAUM[k[0]].z)}<b>${esc(PB.punkte.skill(k)[0])}</b></span>`).join('')}</div>` : ''}<h3>Trägt bei sich</h3><div class="blteile">${aus('w')}${aus('r')}${aus('t')}${teil('band', 'Halsband', B?.n, B?.info, B?.f)}${H ? teil('ring', 'Anhänger', H.n, H.info, H.f) : ''}</div><p class="blinfo">${esc(A.info)}</p></div></div><div class="reihe"><button class="kn" data-zu>Zurück</button>${opt.filter(o => o.unten).map(o => `<button class="kn blweg" data-b="${o.k}" ${o.aus ? 'disabled' : ''}>${Z(o.z)} ${esc(o.t)}</button>`).join('')}</div>`, true, 'blfen');
  const halt = UI.buehne(d.querySelector('canvas'), m, d), ende = k => { halt(); PB.ton.fx(k ? k === 'vor' || k === 'nach' ? 'klick' : 'wahl' : 'zu'); UI.zu(); ok(k); }; d.querySelectorAll('[data-b]').forEach(b => b.onclick = () => ende(b.dataset.b)); d.querySelector('[data-zu]').onclick = () => ende(null); if (tastatur()) d.querySelector('.blk:not(:disabled)')?.focus({ preventScroll: true });
});

/* ---------- Spielbild ---------- */
const setz = (q, z, t) => { const b = $(q); if (b) { b.innerHTML = Z(z) + (t ? `<span>${t}</span>` : ''); b.classList.add('rund'); } }; setz('#menueknopf', 'menue'); $('#menueknopf').setAttribute('aria-label', 'Menü öffnen'); setz('#gestenknopf', 'hand'); setz('#reitknopf', 'reiten');
/* Punkt am Menüknopf, wenn dort etwas wartet */
OB.wartet = an => { const k = $('#menueknopf'); if (k.classList.contains('neu') !== !!an) k.classList.toggle('neu', !!an); };
/* Bild einer Teamkarte antippen öffnet das Blatt */
$('#team').addEventListener('click', e => { const S = PB.spiel, i = [...$('#team').children].indexOf(e.target.closest('.karte')); if (S.modus === 'welt' && S.frei() && e.target.tagName === 'IMG' && S.st.team[i]) { PB.ton.fx('klick'); S.menue('m:' + S.st.team[i].id); } });
/* Platz, den die Tafeln oben links und rechts belegen. Sprechblasen weichen nach unten aus */
let ecken = null, wann = 0; OB.oben = (x, h) => { const t = performance.now(); if (!ecken || t - wann > 600) { wann = t; ecken = ['#links', '#rechts'].map(q => { const r = $(q).getBoundingClientRect(); return r.width ? [r.left - 6, r.right + 6, r.bottom + 6] : null; }); } let o = 8; for (const e of ecken) if (e && x + h > e[0] && x - h < e[1]) o = Math.max(o, e[2]); return Math.min(o, innerHeight * .45); };
})();
