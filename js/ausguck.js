/* Pawbound – Ausgucke: auf den höchsten Kuppen steht ein Mast mit Fernrohr. Wer hinaufsteigt, sieht die Truhen der Umgebung */
(() => {
'use strict';
const T = THREE, PB = window.PB, UI = PB.ui, AB = PB.abenteuer, KA = PB.weltkarte, { Bau, INSELN } = PB, sin = Math.sin, cos = Math.cos, V = (x, y, z) => new T.Vector3(x, y, z), SP = () => PB.spiel, st = () => PB.stand, esc = UI.esc, warte = ms => new Promise(r => setTimeout(r, ms));
const AG = PB.ausguck = {};

/* Was man von oben sieht. Zwei Stellen je Region */
const TEXT = AG.TEXT = {
  wiese: ['Von hier oben sieht die Galgenwiese fast friedlich aus. Die Galgen stehen in einer sauberen Reihe. Jemand hat Blumenkästen darangehängt.', 'Im Mast stecken Kerben. Eine für jeden Tag, den der Wächter hier oben gewartet hat. Nach der letzten Kerbe kommt ein Kratzer. Dann nichts mehr.'],
  glut: ['Der Vulkan raucht. Unten winkt jemand. Nein. Unten brennt jemand.', 'Am Fernrohr hängt ein Zettel: „Nicht direkt in den Krater schauen. Er schaut zurück.“'],
  koralle: ['Draußen treibt ein Boot. Es treibt seit drei Jahren. Die Leute an Bord sitzen noch ordentlich auf ihren Plätzen.', 'Vom Strand her klingt Musik. Der Leuchtturmwärter sagt, dort sei niemand. Er sagt es sehr schnell.'],
  frost: ['Man sieht alle Fußspuren von heute. Sie führen zum See. Keine führt zurück.', 'Unter dem Schnee zeichnen sich Dächer ab. Ein ganzes Dorf. Aus einem Kamin kommt noch Rauch.'],
  sterne: ['Unter dem Rand der Insel ist nichts. Du hältst dich trotzdem am Mast fest. Der Mast hält sich an dir fest.', 'Durch das Fernrohr sieht man einen Stern. Auf dem Stern steht jemand mit einem Fernrohr.'],
  rost: ['Von oben erkennt man das Muster der Schlote. Es ist eine Unterschrift. Der Generaldirektor hat das ganze Tal unterschrieben.', 'Schichtwechsel. Tausend Leute gehen hinein, tausend kommen heraus. Du zählst nach. Neunhundertachtzig.'],
  ofen: ['Der letzte Ofen leuchtet im Schneetreiben. Rundherum ein Kreis aus kleinen Hügeln. Es sind keine Hügel.', 'Neben dem Fernrohr liegt ein Paar Kinderhandschuhe. Säuberlich gefaltet. Noch warm.']
};

/* Zwei möglichst hohe Kuppen, weit auseinander und nicht direkt an einer Truhe */
AG.stellen = (id, c, H, L) => {
  if (!TEXT[id]) return []; const P = [...c.truhen, ...c.splitter], K = L.filter(h => !P.some(p => Math.hypot(p[0] - h.x, p[1] - h.z) < 3.2)).map(h => ({ x: h.x, z: h.z, y: H(h.x, h.z), g: H(h.x, h.z) + (h.kanzel ? .8 : 0) })).sort((a, b) => b.g - a.g); if (!K.length) return [];
  const a = K[0], b = K.slice(1).sort((p, q) => q.g + Math.min(50, Math.hypot(q.x - a.x, q.z - a.z)) * .09 - p.g - Math.min(50, Math.hypot(p.x - a.x, p.z - a.z)) * .09)[0]; return b ? [a, b] : [a];
};

/* ---------- Spielstand ---------- */
const neu0 = AB.neu, ganz0 = AB.ganz, sauber = s => { const o = {}; for (const id in TEXT) o[id] = [0, 1].map(i => s && typeof s === 'object' && Array.isArray(s[id]) && s[id][i] ? 1 : 0); return o; };
AG.sauber = sauber; AB.neu = () => ({ ...neu0(), sicht: sauber() }); AB.ganz = (o, s) => { ganz0(o, s); o.sicht = sauber(s.sicht); return o; };
const war = (id, i) => !!st()?.sicht?.[id]?.[i];

/* ---------- Bau ---------- */
function mast(W, q, i) {
  const b = new Bau(), z_ = n => { const v = sin((q.x * 12.9 + q.z * 78.2 + n * 37.7)) * 43758.5; return v - Math.floor(v); }, holz = '#5a4234', hell = '#7a5c44', stein = '#8b8490';
  for (let n = 0; n < 11; n++) { const w = n * 2.4, r = .5 + z_(n) * .34; b.kug(n % 3 ? stein : '#6f6876', .24 + z_(n + 20) * .17, sin(w) * r, .05 + z_(n + 9) * .12, cos(w) * r, { n: 6, m: 4, s: [1.2, .72, 1] }); }
  b.stab(holz, [0, -.3, 0], [.05, 4.6, .03], .11, .07, 8); b.stab(hell, [-.75, 3.5, 0], [.85, 3.62, 0], .045, .04, 6); b.stab(holz, [.42, 0, .5], [.04, 2.2, .04], .05, .04, 6); b.stab(holz, [-.5, 0, .36], [.02, 1.9, .02], .05, .04, 6);
  for (let n = 0; n < 5; n++) b.box(hell, .5, .06, .07, 0, .9 + n * .46, .1, 0, 0, (z_(n + 40) - .5) * .22);
  b.kug('#e6dcc8', .13, .05, 4.72, .03, { n: 10, m: 8 }); b.box('#2c2430', .05, .04, .03, .01, 4.74, .15); b.box('#2c2430', .05, .04, .03, .1, 4.74, .15);
  /* Fernrohr auf Dreibein */
  const fx = 1.15, fz = .35; for (const w of [0, 2.1, 4.2]) b.stab(holz, [fx + sin(w) * .42, -.1, fz + cos(w) * .42], [fx, 1.12, fz], .035, .03, 6);
  b.zyl('#b98a3c', .085, .11, .56, fx, 1.24, fz + .12, 1.45, 0, 0, { n: 12 }); b.zyl('#d9ab52', .065, .075, .34, fx, 1.19, fz - .3, 1.45, 0, 0, { n: 12 }); b.ring('#e8c26a', .11, .02, fx, 1.27, fz + .4, .12, 0, 0, { n: 14, m: 6 });
  const G = b.fertig(.014); const H = W.hoehe; G.position.set(q.x, H(q.x, q.z), q.z); G.rotation.y = Math.atan2(-q.x, -q.z);
  /* Zerfetztes Tuch: grau, solange niemand oben war, danach rot */
  const gm = new T.PlaneGeometry(1.5, .95, 10, 5), p = gm.attributes.position, m0 = new T.Mesh(gm, PB.toon({ color: '#8d8790', side: T.DoubleSide, rim: .2, malen: .25 })), B = p.array.slice(); m0.position.set(.86, 3.12, 0); m0.castShadow = true; G.add(m0);
  for (let n = 0; n < p.count; n++) { const x = B[n * 3] + .75; if (B[n * 3 + 1] < -.3) B[n * 3 + 1] += .26 * Math.abs(sin(x * 7 + i)) + .1 * sin(x * 17); }
  const farbe = () => m0.material.color.set(war(W.id, i) ? '#a3262e' : '#8d8790'); farbe();
  W.ticks.push((dt, t) => { const h = SP().held?.g.position; if (h && (h.x - q.x) ** 2 + (h.z - q.z) ** 2 > 3600) return; for (let n = 0; n < p.count; n++) { const x = B[n * 3] + .75; p.setXYZ(n, B[n * 3] - x * x * .05, B[n * 3 + 1] - x * .12 + sin(t * 3.1 + x * 3) * .05 * x, sin(t * 4.3 + x * 3.4 + B[n * 3 + 1]) * .17 * x); } p.needsUpdate = true; gm.computeVertexNormals(); });
  W.s.add(G); W.kreise.push([q.x, q.z, .55]); return { ...q, G, farbe, i };
}

/* ---------- Ausschau halten ---------- */
const nahe = (A, x, z) => A.reduce((b, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(b.x - x, b.z - z) ? q : b);
async function schau(q) {
  const S = SP(), W = S.W, s = st(), id = W.id, c = INSELN[id], cam = S.cam, erst = !war(id, q.i); if (S.modus !== 'welt') return;
  PB.ton.fx('wind'); S.modus = 'schau'; const h = S.held.g.visible, F = S.folge.map(f => f.g.visible), a0 = S.blickwinkel() + Math.PI, y = W.hoehe(q.x, q.z) + 4.3, t0 = performance.now(), ms = erst ? 5200 : 3400; S.held.g.visible = false; S.folge.forEach(f => f.g.visible = false); q.G.visible = false;
  try { for (;;) { const f = Math.min(1, (performance.now() - t0) / ms), e = f * f * (3 - 2 * f), a = a0 + e * 5.2; cam.position.set(q.x - sin(a) * .6, y + sin(f * 3.14) * .7, q.z - cos(a) * .6); cam.lookAt(q.x + sin(a) * 30, y - 5.4 + e * 1.2, q.z + cos(a) * 30); if (f >= 1 || S.W !== W) break; await warte(16); } }
  finally { q.G.visible = true; S.held.g.visible = h; S.folge.forEach((f, i) => { f.g.visible = F[i] ?? true; }); if (S.modus === 'schau') S.modus = 'welt'; }
  const M = W.truhen.filter(t => !t.offen && nahe(W.ausgucke, t.x, t.z) === q), n = M.length; let lohn = '';
  if (erst) { (s.sicht ||= sauber())[id] ||= [0, 0]; s.sicht[id][q.i] = 1; q.farbe(); PB.ton.fx('splitter'); lohn = S.lohn({ taler: 25 + (c.nr || 1) * 12, ...(s.sicht[id].every(Boolean) ? { feder: 1 } : {}) }); PB.fx.stoss(W.s, V(q.x, W.hoehe(q.x, q.z) + 3, q.z), '#ffd76a', 'stern', 20, { hoch: 2 }); }
  await UI.hinweis(`Ausguck · ${c.n}`, `<p>${esc(TEXT[id][q.i])}</p>${lohn ? `<p class="lohn">${lohn}</p>` : ''}<p>${n ? `${n === 1 ? 'Eine Truhe' : n + ' Truhen'} in der Umgebung. Auf der Karte ${n === 1 ? 'ist sie' : 'sind sie'} jetzt eingezeichnet.` : 'Keine ungeöffnete Truhe mehr in der Umgebung.'}</p>`, 'Hinabsteigen'); S.sichere();
}
const nach = (n, f) => { const alt = AB[n]; AB[n] = (...a) => { const r = alt(...a); f(...a); return r; }; };
nach('baue', (W, id) => { W.ausgucke = AG.stellen(id, W.c, W.hoehe, W.gelaende?.L || []).map((q, i) => mast(W, q, i)); });
nach('orte', (W, L) => { for (const q of W.ausgucke || []) L.push({ x: q.x, z: q.z, r: 2.6, t: () => 'Ausschau halten', tu: () => schau(q) }); });
/* Karte: Ausgucke immer, Truhen erst nach dem Blick von oben */
const punkte0 = KA.punkte; KA.punkte = gross => { const L = punkte0(gross), W = SP().W, A = W.ausgucke || []; A.forEach((q, i) => L.push({ x: q.x, z: q.z, art: war(W.id, i) ? 'ausguckda' : 'ausguck', n: 'Ausguck' })); if (A.length) for (const t of W.truhen) if (!t.offen && war(W.id, nahe(A, t.x, t.z).i)) L.push({ x: t.x, z: t.z, art: 'truhe', n: 'Truhe' }); return L; };
})();
