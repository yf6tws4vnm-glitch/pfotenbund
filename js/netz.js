/* Pfotenbund – direkte Verbindung zwischen zwei Geräten (WebRTC).
   Der öffentliche PeerJS-Dienst vermittelt nur den Aufbau; Spieldaten laufen danach verschlüsselt direkt von Gerät zu Gerät.
   Der Dienst prüft das Format streng: Angebote, Antworten und Kandidaten müssen genau wie bei PeerJS aussehen, sonst trennt er.
   Ein Relais gibt es nicht (die PeerJS-Relais haben seit 2026 keine Adresse mehr); STUN nennt jedem Gerät seine eigene Internetadresse. */
(() => {
'use strict';
const PB = globalThis.PB, N = PB.funk = { an: false, host: false, code: null, status: 'aus', ping: 0 };
const DIENST = 'wss://0.peerjs.com/peerjs?key=peerjs', ICE = [{ urls: ['stun:stun.cloudflare.com:3478'] }];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', zz = n => { const a = crypto.getRandomValues(new Uint8Array(n)); return Array.from(a, v => ALPHABET[v % 32]).join(''); };
N.sauberCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); const raumId = c => 'pfotenbund-' + c; let geraet = zz(16);
const H = {}; N.auf = (t, f) => { (H[t] ||= []).push(f); }; const melde = (t, d) => { for (const f of H[t] || []) try { f(d); } catch (e) { console.error('Netz ' + t, e); } };
let ws = null, wsId = null, token = null, herz = null, pc = null, kS = null, kP = null, fern = null, cid = null, warteschl = [], zuletzt = 0, takt = null, wieder = null, gebunden = null, seit = 0, teile = new Map(), lfd = 0, ab = 0, abgelaufen = false, geduld = 0, wsDa = false, antwortDa = false, hakt = null, pulsAlt = 0, pulsNr = 0, versteckt = 0, wachAlt = -1e9, weg_ = '';
N.hakt = false; N.mit = ''; N.abrisse = 0;
/* Der Raum übersteht ein Neuladen: Code, Rolle und beide Kennungen bleiben eine Stunde auf dem Gerät. Ohne sie wäre man für den anderen ein Fremder */
const MERK = 'pfotenbund-raum', FRIST = 36e5, lies = () => { try { const q = JSON.parse(localStorage.getItem(MERK)), alt = Date.now() - q.z; return alt >= 0 && alt < FRIST && N.sauberCode(q.c).length === 6 && typeof q.t === 'string' && typeof q.g === 'string' ? { ...q, alt } : null; } catch { return null; } };
N.merke = () => { if (N.code && (N.host || seit)) try { localStorage.setItem(MERK, JSON.stringify({ c: N.code, h: N.host ? 1 : 0, t: token || '', g: geraet, b: gebunden || '', n: N.mit, z: Date.now() })); } catch {} };
N.vergiss = () => { try { localStorage.removeItem(MERK); } catch {} };
/* → { code, host, name, alt } oder null */
N.letzter = () => { const q = lies(); return q && { code: N.sauberCode(q.c), host: !!q.h, name: String(q.n || '').slice(0, 12), alt: q.alt }; };
const setze = s => { if (N.status !== s) { N.status = s; melde('status', s); } };

/* ---------- Vermittlung ---------- */
function dienst(id, offen, fehler) {
  schliesseWs(); wsId = id; const w = ws = new WebSocket(`${DIENST}&id=${encodeURIComponent(id)}&token=${token}&version=1.5.5`); let ok = false, z = null;
  /* Nach der Bildschirmsperre bleibt der Aufbau manchmal ewig stehen, ohne jede Meldung */ const spaet = setTimeout(() => { if (ok || ws !== w) return; schliesseWs(); fehler('netz'); }, 7000);
  const bereit = () => { if (ok || ws !== w) return; ok = wsDa = true; clearTimeout(z); clearTimeout(spaet); clearInterval(herz); herz = setInterval(() => { if (w.readyState === 1) w.send('{"type":"HEARTBEAT"}'); }, 5000); offen(); };
  w.onopen = () => { z = setTimeout(bereit, 900); }; // bei bekanntem Token meldet sich der Dienst nicht noch einmal
  w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'OPEN') bereit(); else if (m.type === 'ID-TAKEN' || m.type === 'ERROR') { clearTimeout(z); fehler(m.type === 'ID-TAKEN' ? 'belegt' : 'dienst'); } else post(m); };
  w.onclose = () => { clearTimeout(z); clearTimeout(spaet); if (ws !== w) return; ws = null; if (!ok) fehler('netz'); else if (N.host && N.code) setTimeout(hostDienst, 1500); };
}
const schliesseWs = () => { clearInterval(herz); const w = ws; ws = null; if (w) { w.onclose = null; w.close(); } }, schick = (type, payload, dst = fern) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ type, payload, dst })); };
async function post(m) {
  const p = m.payload || {}, c = p.connectionId;
  if (m.type === 'OFFER' && N.host) { // Gast klopft an
    const g = String(p.metadata?.g || ''); if (gebunden && gebunden !== g && N.an) { schick('LEAVE', undefined, m.src); return; }
    fern = m.src; if (!hakt && !N.an) hakt = setTimeout(() => { hakt = null; if (!N.an && N.code) { N.hakt = true; melde('status', N.status); } }, 20000); baue(c); const q = pc; try { await q.setRemoteDescription(p.sdp); await q.setLocalDescription(await q.createAnswer()); if (q !== pc) return; schick('ANSWER', { sdp: sdp(q), type: 'data', connectionId: cid }); gebunden = g; await leere(); } catch (e) { console.warn('Verbindungsaufbau', e.message); }
  } else if (m.type === 'ANSWER' && !N.host && c === cid) { antwortDa = true; try { await pc.setRemoteDescription(p.sdp); await leere(); } catch (e) { console.warn('Antwort', e.message); } }
  else if (m.type === 'CANDIDATE' && c === cid && pc && p.candidate) { if (pc.remoteDescription) pc.addIceCandidate(p.candidate).catch(() => {}); else warteschl.push(p.candidate); }
  else if (m.type === 'LEAVE' && !N.host && !N.an && m.src === fern) aus('voll');
  else if (m.type === 'EXPIRE' && !N.host && !N.an && m.src === fern && !abgelaufen) { abgelaufen = true; if (!seit && performance.now() - ab > (geduld || 24000)) return aus('kein-raum'); clearTimeout(wieder); wieder = setTimeout(klopfe, 2500); }
}
const sdp = q => ({ type: q.localDescription.type, sdp: q.localDescription.sdp });
const leere = async () => { for (const k of warteschl.splice(0)) await pc.addIceCandidate(k).catch(() => {}); };

/* ---------- Direktverbindung ---------- */
function weg() { clearInterval(takt); for (const k of [kS, kP]) if (k) { k.onopen = k.onclose = k.onmessage = null; try { k.close(); } catch {} } kS = kP = null; if (pc) { pc.onicecandidate = pc.onconnectionstatechange = null; pc.close(); pc = null; } teile.clear(); }
function baue(c) {
  weg(); warteschl = []; cid = c; const q = pc = new RTCPeerConnection({ iceServers: ICE }); q.onicecandidate = e => { if (e.candidate && q === pc) schick('CANDIDATE', { candidate: e.candidate.toJSON(), type: 'data', connectionId: cid }); };
  q.onconnectionstatechange = () => { if (q === pc && q.connectionState === 'failed') verloren(); };
  kS = q.createDataChannel('spiel', { negotiated: true, id: 0 }); kP = q.createDataChannel('ort', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
  kS.onmessage = kP.onmessage = e => empfang(e.data); kS.onopen = () => { const neu = !seit; seit = zuletzt = performance.now(); pulsAlt = 0; N.an = true; N.hakt = false; clearTimeout(hakt); hakt = null; clearTimeout(wieder); if (!N.host) schliesseWs(); setze('verbunden'); clearInterval(takt); takt = setInterval(puls, 1500); melde('verbunden', { neu }); N.merke(); setTimeout(() => { if (q === pc) weglaenge(q); }, 2500); }; kS.onclose = () => { if (q === pc) verloren(); };
}
/* Stand die Uhr des Browsers still (Sperre, andere App), bekommt die Leitung erst noch gut drei Sekunden für eine Antwort */
function puls() { const n = performance.now(); if (pulsAlt && n - pulsAlt > 5000) zuletzt = Math.max(zuletzt, n - 5500); pulsAlt = n; if (n - zuletzt > 9000) return verloren(); if (++pulsNr % 10 === 0) N.merke(); roh(kS, { t: '~', d: n }); }
/* Nur die Art des Weges, keine Adressen: für den Technik-Bericht */
async function weglaenge(q) { try { const L = [...(await q.getStats()).values()], p = L.find(s => s.type === 'candidate-pair' && s.nominated && s.state === 'succeeded'), a = p && L.find(s => s.id === p.localCandidateId), b = p && L.find(s => s.id === p.remoteCandidateId); if (a && b) weg_ = a.candidateType === 'host' && b.candidateType === 'host' ? 'im selben Netz' : 'direkt übers Internet'; } catch {} }
function empfang(s) {
  zuletzt = performance.now(); if (typeof s !== 'string' || s.length > 70000) return; let m; try { m = JSON.parse(s); } catch { return; }
  if (m.t === '~') return roh(kS, { t: '~~', d: m.d }); if (m.t === '~~') { N.ping = Math.round(performance.now() - m.d); return; }
  if (m.t === '#') { const [id, i, n] = m.i || []; if (!(n > 0 && n < 120 && i >= 0 && i < n)) return; let a = teile.get(id); if (!a) { if (teile.size > 6) teile.clear(); teile.set(id, a = { n: 0, L: [] }); } if (a.L[i] === undefined) { a.L[i] = String(m.d); a.n++; } if (a.n === n) { teile.delete(id); try { m = JSON.parse(a.L.join('')); } catch { return; } melde(m.t, m.d); } return; }
  if (typeof m.t === 'string') melde(m.t, m.d);
}
const roh = (k, o) => { if (k?.readyState === 'open') try { k.send(JSON.stringify(o)); return true; } catch {} return false; };
N.sende = (t, d) => { if (!N.an) return false; const s = JSON.stringify({ t, d }); if (s.length < 14000) { try { kS.send(s); return true; } catch { return false; } } const n = Math.ceil(s.length / 12000), id = ++lfd; for (let i = 0; i < n; i++) if (!roh(kS, { t: '#', i: [id, i, n], d: s.slice(i * 12000, (i + 1) * 12000) })) return false; return true; };
N.schnell = (t, d) => N.an && kP?.readyState === 'open' && kP.bufferedAmount < 20000 && roh(kP, { t, d });

/* ---------- Ablauf ---------- */

function verloren() { if (!N.code) return; const war = N.an; N.an = false; weg(); if (war) { ab = performance.now(); N.abrisse++; N.merke(); melde('getrennt'); } setze('wieder'); if (!N.host) { clearTimeout(wieder); wieder = setTimeout(klopfe, war ? 300 : 2500); } else hostDienst(); }
function aus(warum) { const c = N.code; if (c && !['verloren', 'zeit', 'netze', 'dienst', 'neu'].includes(warum)) N.vergiss(); clearTimeout(hakt); hakt = null; N.hakt = false; if (N.an && !warum) N.sende('tschuess', 1); N.an = false; N.code = null; clearTimeout(wieder); const q = () => { weg(); schliesseWs(); }; warum ? q() : setTimeout(q, 150); seit = 0; gebunden = null; setze('aus'); if (c) melde('ende', warum || 'ich'); }
N.trenne = () => aus();
function hostDienst() { const c = N.code; if (!c || !N.host) return; dienst(raumId(c), () => { N.merke(); if (!N.an && N.status !== 'wieder') setze('wartet'); }, f => { if (N.code !== c) return; if (f === 'belegt' && !seit) { N.code = zz(6); hostDienst(); } else setTimeout(() => N.code === c && !ws && hostDienst(), 2500); }); }
N.eroeffne = () => { aus('neu'); N.host = true; N.code = zz(6); geraet = zz(16); token = zz(12).toLowerCase(); N.mit = ''; setze('oeffnet'); hostDienst(); N.merke(); };
/* Nach dem Neuladen zurück in denselben Raum, in derselben Rolle */
N.zurueck = () => { const q = lies(); if (!q) return false; aus('neu'); N.host = !!q.h; N.code = N.sauberCode(q.c); geraet = q.g; N.mit = String(q.n || '').slice(0, 12); if (N.host) { token = q.t; gebunden = q.b || null; setze('oeffnet'); hostDienst(); N.merke(); } else { ab = performance.now(); geduld = 150000; wsDa = antwortDa = false; setze('suche'); klopfe(); } return true; };
/* Gast: Dienst öffnen, Angebot schicken, bei Bedarf wiederholen */
function klopfe() {
  const c = N.code; if (!c || N.host || N.an) return; if (seit && performance.now() - ab > 180000) return aus('verloren'); token = zz(12).toLowerCase(); fern = raumId(c); abgelaufen = false;
  dienst('pfotengast-' + zz(12), async () => { if (N.code !== c || N.an) return; baue('dc_' + zz(11).toLowerCase()); const q = pc; await q.setLocalDescription(await q.createOffer()); if (q === pc) schick('OFFER', { sdp: sdp(q), type: 'data', connectionId: cid, metadata: { g: geraet }, label: cid, reliable: true, serialization: 'json' }); }, () => { /* Vermittlung nicht erreicht: gleich noch einmal, beim ersten Mal nach gut zwölf Sekunden Bescheid sagen */ if (N.code !== c || N.an) return; clearTimeout(wieder); if (!seit && !wsDa && performance.now() - ab > 12000) return aus('dienst'); wieder = setTimeout(klopfe, 2500); });
  clearTimeout(wieder); wieder = setTimeout(() => { if (!N.an && N.code === c) { if (!seit && performance.now() - ab > (geduld || 40000)) aus(!wsDa ? 'dienst' : antwortDa ? 'netze' : 'zeit'); else klopfe(); } }, 13000);
}
N.beitritt = code => { aus('neu'); N.host = false; N.code = N.sauberCode(code); geraet = zz(16); N.mit = ''; geduld = 0; wsDa = antwortDa = false; ab = performance.now(); setze('suche'); klopfe(); };
N.auf('tschuess', () => aus('gegangen'));
/* Zurück aus der Sperre oder wieder im Netz: nicht hoffen, sondern nachsehen. Was vor der Pause offen war, ist oft tot, sagt es aber nicht */
function wach() {
  const n = performance.now(), lang = versteckt && Date.now() - versteckt > 4000; versteckt = 0; if (!N.code || n - wachAlt < 1200) return; wachAlt = n;
  if (N.host && (lang || !ws || ws.readyState > 1)) hostDienst(); if (N.an) { zuletzt = Math.max(zuletzt, n - 5500); pulsAlt = n; roh(kS, { t: '~', d: n }); } else if (!N.host) { ab = n; clearTimeout(wieder); klopfe(); }
}
if (globalThis.document) { document.addEventListener('visibilitychange', () => { if (document.hidden) { versteckt = Date.now(); N.merke(); } else wach(); }); addEventListener('pageshow', e => { if (e.persisted) wach(); }); addEventListener('online', () => { wachAlt = -1e9; versteckt = 1; wach(); }); addEventListener('pagehide', () => N.merke()); }

/* ---------- Prüfen und berichten ---------- */
/* → { dienst, ms, v4, v6 }: Ist die Vermittlung erreichbar, und kennt das Netz die eigene Internetadresse? */
N.pruefe = async () => {
  const e = { dienst: false, ms: 0, v4: false, v6: false }, t0 = performance.now(), frist = 7000;
  await Promise.all([new Promise(r => { let w; const z = setTimeout(() => fertig(), frist), fertig = () => { clearTimeout(z); try { w.close(); } catch {} r(); }; try { w = new WebSocket(`${DIENST}&id=pfotentest-${zz(12)}&token=${zz(12).toLowerCase()}&version=1.5.5`); w.onmessage = m => { if (/"OPEN"/.test(m.data)) { e.dienst = true; e.ms = Math.round(performance.now() - t0); fertig(); } }; w.onerror = fertig; } catch { fertig(); } }),
    new Promise(r => { let q; const z = setTimeout(() => fertig(), frist), fertig = () => { clearTimeout(z); try { q.close(); } catch {} r(); }; try { q = new RTCPeerConnection({ iceServers: ICE }); q.createDataChannel('p'); q.onicecandidate = c => { if (!c.candidate) return fertig(); const t = c.candidate.candidate; if (/ typ srflx/.test(t)) e[t.split(' ')[4].includes(':') ? 'v6' : 'v4'] = true; }; q.createOffer().then(o => q.setLocalDescription(o)).catch(fertig); } catch { fertig(); } })]);
  return e;
};
N.bericht = () => [`Koop: ${N.status}${N.an ? `, ${N.ping} ms, ${weg_ || 'Weg unbekannt'}` : ''}, Abrisse ${N.abrisse}`];
})();
