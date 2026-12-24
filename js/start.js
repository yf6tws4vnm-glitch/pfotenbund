/* Pawbound – läuft als Erstes: Ladebalken zählt die fertigen Dateien; fehlt eine, wird neu geladen statt ewig zu warten */
(() => {
  let da = 0, fehlt = false; const MERK = 'pfotenbund-neustart', lies = () => { try { return +sessionStorage.getItem(MERK) || 0; } catch { return 9; } }, merk = n => { try { n ? sessionStorage.setItem(MERK, n) : sessionStorage.removeItem(MERK); } catch { /* ohne Speicher kein Selbstversuch */ } };
  const zeig = () => { const b = document.querySelector('#laden i'), n = document.querySelectorAll('script[defer]').length; if (b && n && !window.__spiel) b.style.width = Math.min(70, da / n * 70) + '%'; };
  try { new PerformanceObserver(l => { da += l.getEntries().filter(e => /\.js(\?|$)/.test(e.name)).length; zeig(); }).observe({ type: 'resource', buffered: true }); } catch { /* ältere Browser: Balken springt am Ende */ }
  addEventListener('error', e => { if (e.target?.tagName === 'SCRIPT') fehlt = true; }, true);
  addEventListener('load', () => {
    if (!fehlt) { merk(0); return; } const n = lies(); if (n < 2) { merk(n + 1); setTimeout(() => location.reload(), 600 + n * 1500); return; }
    merk(0); const l = document.querySelector('#laden'), p = document.createElement('p'), k = document.createElement('button'); p.textContent = 'Eine Datei kam nicht an. Ist das Netz in Ordnung?'; p.style.cssText = 'margin:0;padding:0 24px;text-align:center'; k.className = 'kn rot'; k.textContent = 'Noch einmal versuchen'; k.onclick = () => location.reload(); l.append(p, k);
  });
})();
