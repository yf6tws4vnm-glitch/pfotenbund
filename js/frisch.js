/* Pawbound – frisch: Beim Öffnen holt sich das Spiel von selbst die neueste Version.
   Auch dann, wenn das Handy die App nur aus dem Hintergrund weckt. Gewechselt wird nie im Kampf, in einem Fenster oder zu zweit. */
(() => {
'use strict';
const SW = navigator.serviceWorker, FR = window.__frisch = { bereit: async () => false, pruefe: async () => false, weiter: () => null, stand: '' };
const MERK = 'pfotenbund-wechsel', WEITER = 'pfotenbund-weiter', lies = k => { try { return sessionStorage.getItem(k); } catch { return null; } }, merk = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* gesperrt */ } }, warte = ms => new Promise(r => setTimeout(r, ms));
FR.weiter = () => { const id = lies(WEITER); merk(WEITER, null); return id; };
/* sw im Link: nur zum Prüfen auf dem eigenen Rechner */
if (!SW || !(location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) return;
const kannte = !!SW.controller, RUHE = 20000; let reg = null, wechselt = false, zuletzt = 0, geweckt = -1e9, gesagt = false, da = 0, von = 0;
const versuche = () => +lies(MERK) || 0, liegtBereit = () => !!reg?.waiting && !!SW.controller && versuche() < 2;
SW.addEventListener('controllerchange', () => { if (wechselt) location.reload(); });
SW.addEventListener('message', e => { if (e.data?.t === 'laedt') { da = +e.data.da || 0; von = +e.data.von || 0; } });
FR.pruefe = async (sofort = false) => { if (!reg || !sofort && Date.now() - zuletzt < 30000) return false; zuletzt = Date.now(); try { await reg.update(); } catch { /* ohne Netz bleibt alles, wie es ist */ } return !!(reg.installing || reg.waiting); };
const wechsle = () => { if (wechselt || !reg?.waiting) return; wechselt = true; merk(MERK, versuche() + 1); window.PB?.ui?.laden(1, 'Neue Version'); reg.waiting.postMessage('wechsle'); setTimeout(() => location.reload(), 5000); };
const los = SW.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; if (!r.waiting) merk(MERK, null); return FR.pruefe(true); }).catch(() => false);
/* Beim Start: Der Ladebalken wartet kurz auf die Antwort. Gibt es Neues, wird es geladen und sofort benutzt */
FR.bereit = async zeig => {
  if (!kannte) return false; const t = performance.now(); await Promise.race([reg ? FR.pruefe() : los, warte(2500)]);
  while (reg?.installing && performance.now() - t < 45000) { FR.stand = 'laedt'; zeig(von ? da / von : 0); await warte(120); } FR.stand = '';
  if (liegtBereit()) { wechsle(); await warte(7000); } return false;
};
/* Danach: Wird die App geweckt, prüft sie wieder. Gewechselt wird am Titelbild oder gleich nach dem Wecken */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { geweckt = performance.now(); FR.pruefe(); } });
setInterval(() => {
  const S = window.__spiel, PB = window.PB; if (!S || wechselt || !liegtBereit() || document.visibilityState !== 'visible') return; if (S.modus === 'titel') { if (!PB.ui.offen()) wechsle(); return; }
  if (!S.frei() || PB.funk?.code) return; if (performance.now() - geweckt < RUHE) { S.sichere(); merk(WEITER, S.st.id); wechsle(); return; } if (!gesagt) { gesagt = true; PB.ui.meld('Eine neue Version liegt bereit. Sie kommt beim nächsten Öffnen von selbst.', 5000); }
}, 600);
})();
