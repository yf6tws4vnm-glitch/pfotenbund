/* Prüfhilfe: findet das Material, an dem der Zeichner scheitert. Vor „Welt betreten“ laden; Ergebnis in __lf */
(() => {
  const L = window.__lf = [], t0 = performance.now(); let zahl = 0;
  addEventListener('error', e => {
    if (++zahl > 3) return; const S = window.__spiel, R = S.R, T = []; const sieh = (s, wo) => s?.traverse(o => { for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { const p = R.properties.get(m); if (p.uniforms && p.needsLights && !p.uniforms.ambientLightColor) { let q = o, w = []; while (q && w.length < 5) { w.push(q.type + ':' + (q.name || '')); q = q.parent; } T.push([wo, m.type, !!m.isShaderMaterial, (m.customProgramCacheKey?.() || '').slice(0, 90), Object.keys(p.uniforms).slice(0, 12).join(), w.join(' < '), o.geometry?.attributes?.position?.count]); } } });
    sieh(S.W?.s, 'welt'); L.push({ ms: Math.round(performance.now() - t0), modus: S.modus, insel: S.W?.id, text: e.message.slice(0, 90), T: T.slice(0, 4), n: T.length, spur: (e.error?.stack || '').split('\n').slice(-3).map(z => z.trim().slice(0, 90)) });
  });
})();
