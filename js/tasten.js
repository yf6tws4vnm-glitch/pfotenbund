/* Pfotenbund – Tasten: A und B am Handy, Steuerkreuz in Menüs und Kämpfen, Spielecontroller */
(() => {
'use strict';
const PB = window.PB, UI = PB.ui, $ = s => document.querySelector(s), SP = () => PB.spiel, L = document.body.classList, TA = PB.tasten = { renn: false, x: 0, y: 0, steuer: false };
const pad = UI.el('<div id="pad"><div class="kreuz" aria-hidden="true"><i class="o"></i><i class="u"></i><i class="l"></i><i class="r"></i><i class="m"></i></div><button class="b" aria-label="B: Zurück oder rennen"><b>B</b><small></small></button><button class="a" aria-label="A: Bestätigen oder handeln"><b>A</b><small></small></button></div>'); document.body.append(pad);
const kA = pad.querySelector('.a'), kB = pad.querySelector('.b'), kreuz = pad.querySelector('.kreuz'), angel = () => $('#angeln').style.display === 'flex';
const kasten = () => PB.erklaert?.offen ? $('#erkl') : UI.offen() ? $('#fenster') : $('#befehle').children.length ? $('#befehle') : $('#titel').style.display === 'flex' ? $('#titel') : null;
const knoepfe = w => [...w.querySelectorAll('button:not(:disabled),label.kn,select')].filter(b => b.offsetParent);

/* ---------- Auswahlrahmen ---------- */
const fokus = b => { document.querySelectorAll('.fokus').forEach(q => q.classList.remove('fokus')); if (!b) return; b.classList.add('fokus'); if (b.tagName !== 'SELECT') b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
TA.fokus = fokus; /* Bei Fragen, die etwas endgültig wegnehmen, ist die harmlose Antwort vorgewählt */ const erster = w => { const q = w.querySelector('.liste .kn:not(:disabled)'), z = w.querySelector('[data-zu]'); return q && z && /^(Freilassen|Löschen|Endgültig|Zerlegen|Alles zerlegen|Überschreiben)/.test(q.textContent.trim()) ? z : erstes(w); }, erstes = w => w.querySelector('.liste .kn:not(:disabled)') || w.querySelector('.kn.rot:not(:disabled)') || knoepfe(w).find(b => !b.matches('.frag')) || knoepfe(w)[0];
const waehle = (dx, dy) => {
  const w = kasten(); if (!w) return; TA.steuer = true; L.add('steuer'); const B = knoepfe(w), a = w.querySelector('.fokus'); if (!a) return fokus(erster(w)); const m = b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r]; }, [x, y, ra] = m(a); let best = null, bw = 1e9;
  for (const b of B) { if (b === a) continue; const [p, q, r] = m(b), vor = (p - x) * dx + (q - y) * dy; if (vor < 6) continue; const quer = dx ? Math.max(0, Math.max(r.top - ra.bottom, ra.top - r.bottom)) + Math.abs(q - y) * .3 : Math.max(0, Math.max(r.left - ra.right, ra.left - r.right)) + Math.abs(p - x) * .3, k = vor + quer * 3; if (k < bw) { bw = k; best = b; } }
  if (best) { fokus(best); PB.ton.fx('klick'); } else { const r = w.querySelector('.fen,.lxraster') || w; r.scrollBy?.({ top: dy * 90, behavior: 'smooth' }); }
};
/* Neue Fenster: Bei Tastenbedienung ist sofort etwas ausgewählt */
new MutationObserver(() => { stand(); const w = kasten(); if (TA.steuer && w && !w.querySelector('.fokus') && !w.classList.contains('unten')) fokus(erster(w)); }).observe($('#fenster'), { childList: true, attributes: true, attributeFilter: ['style'] });
new MutationObserver(() => { const w = kasten(); if (TA.steuer && w?.id === 'befehle' && !w.querySelector('.fokus')) fokus(knoepfe(w)[0]); }).observe($('#befehle'), { childList: true });

/* ---------- A und B ---------- */
TA.a = () => {
  if (TA.sonder && !UI.offen()) return TA.sonder.a();   if (angel()) return $('#angeln').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); const w = kasten();
  if (w) { TA.steuer = true; L.add('steuer'); if (w.classList.contains('unten')) return w.querySelector('[data-zu],.kn')?.click(); const B = knoepfe(w), f = w.querySelector('.fokus'); if (f && B.includes(f)) return f.click(); if (B.length === 1) return B[0].click(); return fokus(erster(w)); }
  if (PB.kampf.eile()) return; const S = SP(); if (!S?.frei()) return; if (S.nahe) S.nahe.tu(); else S.huepf(5.4);
};
TA.b = () => { if (TA.sonder && !UI.offen()) { TA.sonder.b(); return true; } if (angel()) return dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', cancelable: true })); const w = kasten(); if (w) { const z = w.querySelector('[data-zu]'); if (z) z.click(); return true; } return false; };
kA.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); PB.ton.start(); kA.classList.add('an'); PB.haptik?.(8); TA.a(); });
/* B halten: rennen, solange gedrückt. Kurz tippen: Dauerlauf an oder aus. */
let bAb = 0, dauer = false; kB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); PB.ton.start(); kB.classList.add('an'); PB.haptik?.(8); if (TA.b() !== false) { bAb = 0; return; } bAb = performance.now(); TA.renn = true; try { kB.setPointerCapture(e.pointerId); } catch {} });
const bAuf = () => { kB.classList.remove('an'); if (!bAb) return; if (performance.now() - bAb < 230) dauer = !dauer; bAb = 0; TA.renn = dauer; kB.classList.toggle('dauer', dauer); }; for (const n of ['pointerup', 'pointercancel']) { kB.addEventListener(n, bAuf); kA.addEventListener(n, () => kA.classList.remove('an')); } kA.addEventListener('pointerleave', () => kA.classList.remove('an'));
for (const k of [kA, kB, kreuz]) k.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });

/* ---------- Steuerkreuz ---------- */
let kt = 0, kr = null; const kAus = () => { clearTimeout(kt); kr = null; kreuz.className = 'kreuz'; }, kTakt = ms => { kt = setTimeout(() => { if (!kr) return; waehle(...kr); kTakt(150); }, ms); };
const kLes = e => { const r = kreuz.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - .5, y = (e.clientY - r.y) / r.height - .5; if (Math.hypot(x, y) < .1) return null; return Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]; }, kSetz = q => { if (!q || kr && q[0] === kr[0] && q[1] === kr[1]) return; clearTimeout(kt); kr = q; kreuz.className = 'kreuz ' + (q[0] ? q[0] > 0 ? 'r' : 'l' : q[1] > 0 ? 'u' : 'o'); PB.haptik?.(6); waehle(...q); kTakt(380); };
kreuz.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { kreuz.setPointerCapture(e.pointerId); } catch {} kSetz(kLes(e)); }); kreuz.addEventListener('pointermove', e => { if (kr) kSetz(kLes(e)); }); kreuz.addEventListener('pointerup', kAus); kreuz.addEventListener('pointercancel', kAus);
/* Wer direkt auf den Bildschirm tippt, bekommt keinen Auswahlrahmen */
addEventListener('pointerdown', e => { if (pad.contains(e.target)) return; TA.steuer = false; L.remove('steuer'); fokus(null); }, true);

/* ---------- Sichtbarkeit ---------- */
const stand = () => { const f = $('#fenster'), eingabe = UI.offen() && f.querySelector('input[type=text],input:not([type]),.werk'); L.toggle('fenster', UI.offen()); const mitK = !!PB.stand?.einst?.kreuz, rede = f.classList.contains('unten'), wahl = $('#befehle').children.length; L.toggle('kreuzan', mitK);
  /* Ohne Steuerkreuz gehört der Bildschirm in Menüs und während der Angriffe ganz dem Spiel */
  L.toggle('pad', !eingabe && (UI.offen() ? mitK || rede : L.contains('welt') || angel() || L.contains('kampf') && (mitK || !!wahl))); beschrifte(rede); };
/* Unter A und B steht, was sie gerade tun */
const schild = (b, t) => { const s = b.lastChild; if (s.textContent !== t) s.textContent = t; }, beschrifte = rede => { const w = kasten(), S = SP(); if (TA.sonder && !UI.offen() || angel()) { schild(kA, ''); schild(kB, ''); return; } schild(kA, rede ? 'Weiter' : w ? 'Wählen' : S?.nahe ? 'Los' : 'Springen'); schild(kB, rede ? 'Ende' : w ? 'Zurück' : dauer ? 'Läuft' : 'Rennen'); };
let takt = 0; const GP0 = {};
TA.tick = dt => {
  if ((takt += dt) > .12) { takt = 0; stand(); kA.classList.toggle('da', !!SP()?.nahe); }
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null; TA.x = TA.y = 0; if (!g) return; const an = i => !!g.buttons[i]?.pressed, neu = (k, v) => { const alt = GP0[k]; GP0[k] = v; return v && !alt; }, tot = v => Math.abs(v) < .18 ? 0 : v; let x = tot(g.axes[0] || 0) + an(15) - an(14), y = tot(g.axes[1] || 0) + an(13) - an(12);
  if (neu('a', an(0))) TA.a(); if (neu('b', an(1))) TA.b(); { const s = !UI.offen() && TA.sonder, x2 = neu('x', an(2)), st_ = neu('st', an(9)), y2 = neu('y', an(3)), l = neu('l', an(4)), r = neu('r1', an(5)); if ((l || r) && PB.leiste.hier) PB.leiste.schritt(r ? 1 : -1); if (s) { if (x2) s.x(); if (st_ || y2) s.menue(); if (l || r) s.schulter(r ? 1 : -1); if (TA.sonder && !UI.offen()) s.stock(x, y, dt); return; } if (x2 && SP().frei()) PB.abenteuer.reiten(); if (st_ && SP().frei()) SP().menue(); } TA.renn = dauer || !!bAb || an(1) || an(5);
  if (kasten()) { const r = Math.abs(x) > .5 ? [Math.sign(x), 0] : Math.abs(y) > .5 ? [0, Math.sign(y)] : null, k = r + ''; if (!r) GP0.r = ''; else if (GP0.r !== k || (GP0.w -= dt) < 0) { GP0.w = GP0.r === k ? .15 : .38; GP0.r = k; waehle(...r); } } else { TA.x = x; TA.y = y; SP().umsehen(tot(g.axes[2] || 0) * dt * 2.6 * (PB.stand?.einst.kam || 100) / 100, tot(g.axes[3] || 0) * dt * 1.6); }
};
})();
