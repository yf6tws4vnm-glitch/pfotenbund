/* Pfotenbund – Sammlung: Entwicklungen, Fische, Herausforderer, Handel, Belohnungen (nur Daten und reine Regeln) */
(() => {
'use strict';
const PB = globalThis.PB, { ARTEN, FAEH, DINGE } = PB, B = (haut, haar, frisur, jacke, akzent, hose, auge) => ({ haut, haar, frisur, jacke, akzent, hose, auge });

/* ---------- Meisterfähigkeiten: lernt nur, wer sich entwickelt ---------- */
const M = (n, art, el, info) => ({ n, mp: 10, art, mal: 2.35, el, ziel: 'einer', info });
Object.assign(FAEH, {
  lohenbrand: M('Lohenbrand', 'mag', 'Feuer', 'Meisterfähigkeit: eine Säule aus Feuer'), urwaldzorn: M('Urwaldzorn', 'phys', 'Natur', 'Meisterfähigkeit: der ganze Wald schlägt zu'),
  springflut: M('Springflut', 'mag', 'Wasser', 'Meisterfähigkeit: eine Wand aus Wasser'), gletscherspeer: M('Gletscherspeer', 'phys', 'Eis', 'Meisterfähigkeit: ein Speer aus ewigem Eis'),
  himmelsklinge: M('Himmelsklinge', 'mag', 'Wind', 'Meisterfähigkeit: der Wind wird zur Klinge'), bergsturz: M('Bergsturz', 'phys', 'Erde', 'Meisterfähigkeit: ein halber Berg fällt herab'),
  sonnenstrahl: M('Sonnenstrahl', 'mag', 'Licht', 'Meisterfähigkeit: gebündeltes Morgenlicht'), mondfinsternis: M('Mondfinsternis', 'mag', 'Schatten', 'Meisterfähigkeit: das Licht geht aus')
});
const MEISTER = { Feuer: 'lohenbrand', Natur: 'urwaldzorn', Wasser: 'springflut', Eis: 'gletscherspeer', Wind: 'himmelsklinge', Erde: 'bergsturz', Licht: 'sonnenstrahl', Schatten: 'mondfinsternis' };

/* ---------- Entwicklungen: wie = { lv } · { lv, nacht } · { tausch } · { ding } ---------- */
PB.ENTWICKLUNG = {};
const E = (von, id, n, wie, info, o = {}) => {
  const A = ARTEN[von], k = 1.16, f = { ...A.f }; let l = wie.lv || 18; while (f[l]) l++; f[l] = MEISTER[A.el];
  ARTEN[id] = { ...A, id, n, von, info, f, rang: A.rang * k, w: A.w.map(v => v * k), z: A.z.map(v => v * k), rate: .45, scheu: 0, ...o }; PB.ENTWICKLUNG[von] = { zu: id, ...wie }; PB.HAUPTF[id] = PB.HAUPTF[von];
};
E('Moosling', 'Moosgrimm', 'Moosgrimm', { lv: 14 }, 'Wer unter seinem Bart ein Nickerchen macht, wacht mit Blumen im Haar auf. Oder als Blumen.');
E('Eulalei', 'Sturmeule', 'Sturmeule', { lv: 16 }, 'Ein Flügelschlag, und alle Hüte fliegen davon. Manche mit Kopf.');
E('Pilzwicht', 'Pilzbaron', 'Pilzbaron', { lv: 15 }, 'Regiert ein Dorf auf seinem Hut. Letzte Wahl: hundert Prozent. Die Opposition düngt den Rand.');
E('Quallino', 'Mondqualle', 'Mondqualle', { lv: 15 }, 'Zieht bei Vollmond die Flut hinter sich her. Und alles, was die Flut so mitnimmt.');
E('Brummsel', 'Brummkoenigin', 'Brummkönigin', { ding: 'gelee' }, 'Ihr Summen ist ein Befehl. Meistens heißt er Kuchen. Einmal hieß er anders. Das Dorf steht nicht mehr.');
E('Glutfuchs', 'Lohenfuchs', 'Lohenfuchs', { lv: 18 }, 'Drei Flammenschweife, ein Dickkopf. Lässt nur Freunde aufsitzen. Von den anderen bleibt ein Schuh.', { reit: 1 });
E('Kieselkroet', 'Bergkroet', 'Bergkröt', { lv: 19 }, 'Auf Landkarten ist er als Hügel eingezeichnet. Der Gasthof darauf hatte eine sehr kurze Saison.', { reit: 1 });
E('Kaktusel', 'Kaktorero', 'Kaktorero', { lv: 18 }, 'Tanzt bei Sonnenuntergang. Sein letzter Tanzpartner wird noch zusammengesucht.');
E('Lavaschneck', 'Vulkanschneck', 'Vulkanschneck', { lv: 19 }, 'Heizt im Winter ganze Dörfer. Manchmal steht das Dorf danach sogar noch.');
E('Krabbold', 'Korallkrabb', 'Korallkrabb', { lv: 22 }, 'Ein wandelndes Riff mit Scheren. Sammelt Finger. Nur einzelne, er ist ja kein Unmensch.');
E('Perlotter', 'Flutotter', 'Flutotter', { lv: 22 }, 'Verschenkt jede Perle, die er findet. Frag nicht, wo er sie findet. Manche hängen noch an Ketten.');
E('Seepony', 'Wogenross', 'Wogenross', { lv: 23 }, 'Die schönste Welle am Horizont war gar keine Welle. Das haben sie auf dem Schiff leider erst spät bemerkt.', { reit: 1 });
E('Papagallo', 'Sturmgallo', 'Sturmgallo', { lv: 22 }, 'Beleidigt in sieben Sprachen und im Sturzflug. Trifft beides.');
E('Frostwelpe', 'Frostwolf', 'Frostwolf', { lv: 25 }, 'Sein Heulen malt Eisblumen an die Fenster. Von innen.', { reit: 1 });
E('Pingulin', 'Kaiserpingulin', 'Kaiserpingulin', { lv: 25 }, 'Verbeugt sich nur vor Fisch und vor offenen Gräbern.');
E('Schneehops', 'Blizzhops', 'Blizzhops', { lv: 25 }, 'Ist schon da, bevor er losgesprungen ist. Sein Schatten kommt nach. Meistens.', { reit: 1 });
E('Mammulin', 'Mammulord', 'Mammulord', { lv: 27 }, 'Besucht jedes Jahr die Knochen seiner Herde. Bringt Kekse mit. Isst sie dann doch selbst.', { reit: 1 });
E('Sternling', 'Novastern', 'Novastern', { ding: 'sternenherz' }, 'Leuchtet so hell, dass man sieht, was in den Ecken liegt. Danke auch.');
E('Nebelgeist', 'Nebelfuerst', 'Nebelfürst', { tausch: 1 }, 'Seine Laterne zeigt Verirrten den Weg. Er sagt nur nicht, wohin.');
E('Runengolem', 'Runenkoloss', 'Runenkoloss', { tausch: 1 }, 'Seine Runen bedeuten jetzt: Na gut. Einer nach dem anderen. Hinten anstellen.');
E('Mondmotte', 'Mondkaiserin', 'Mondkaiserin', { lv: 27, nacht: 1 }, 'Ihr Flügelstaub nimmt den Schmerz. Und danach den Rest.');
E('Kristallkitz', 'Kristallhirsch', 'Kristallhirsch', { lv: 30 }, 'Wo sein Geweih klingt, traut sich kein Schatten hin. Auch deiner nicht. Bitte nicht nach unten sehen.', { reit: 1 });
Object.assign(ARTEN.Bluetenhirsch, { reit: 1 }); Object.assign(ARTEN.Greifling, { reit: 1 }); Object.assign(ARTEN.Zwillingsfuchs, { reit: 1 });
for (const a of ['Schneehops', 'Kristallkitz', 'Sternling', 'Perlotter', 'Brummsel']) ARTEN[a].scheu = 1;
PB.wurzel = a => ARTEN[a]?.von || a;
/* Darf m sich gerade entwickeln? wodurch: 'stufe' | 'tausch' | Gegenstand */
PB.kannEntwickeln = (m, wodurch = 'stufe', nacht = false) => { const e = PB.ENTWICKLUNG[m.art]; if (!e) return null; if (e.lv) return wodurch === 'stufe' && m.lv >= e.lv && (!e.nacht || nacht) ? e.zu : null; if (e.tausch) return wodurch === 'tausch' ? e.zu : null; return e.ding === wodurch ? e.zu : null; };
PB.entwickle = (m, zu) => { const alt = ARTEN[m.art], neu = ARTEN[zu]; if (m.name === alt.n) m.name = neu.n; else if (m.name === 'Schiller-' + alt.n || m.name === ('Schiller-' + alt.n).slice(0, 14)) m.name = ('Schiller-' + neu.n).slice(0, 14); m.art = zu; const gel = PB.lerne(m); PB.werte(m); m.kp = m.max.kp; m.mp = m.max.mp; return gel; };
PB.entwicklungText = a => { const e = PB.ENTWICKLUNG[a]; return !e ? '' : e.lv ? `Entwickelt sich ab Stufe ${e.lv}${e.nacht ? ', aber nur nachts' : ''}.` : e.tausch ? 'Entwickelt sich, wenn man es tauscht.' : `Entwickelt sich mit: ${DINGE[e.ding].n}.`; };

/* ---------- Gegenstände zum Entwickeln, Fische, Fundstücke ---------- */
Object.assign(DINGE, {
  gelee: { n: 'Königsgelee', info: 'Macht aus einem Brummsel etwas Majestätisches', wert: 150, preis: 600, ab: 2, entw: 1 }, sternenherz: { n: 'Sternenherz', info: 'Bringt einen Sternling zum Strahlen', wert: 200, preis: 900, ab: 5, entw: 1 }
});
/* id: [Name, Insel, Seltenheit 1–3, Wert, cm von, cm bis, Farbe, nur nachts] */
const FI = { karpfen: ['Wolkenkarpfen', 'wiese', 1, 12, 18, 55, '#ff9a4a'], barsch: ['Moosbarsch', 'wiese', 1, 16, 14, 40, '#7cc850'], goldflosse: ['Goldflosse', 'wiese', 2, 38, 20, 46, '#ffd24a'], mondbarsch: ['Mondbarsch', 'wiese', 3, 95, 30, 80, '#c4d4ff', 1],
  grundel: ['Glutgrundel', 'glut', 1, 24, 10, 32, '#ff7a3a'], magmaaal: ['Magmaaal', 'glut', 2, 58, 50, 140, '#c43a2a'], funkenrochen: ['Funkenrochen', 'glut', 3, 150, 60, 170, '#ffb03a'],
  streif: ['Streifenfink', 'koralle', 1, 32, 12, 30, '#5ab4f0'], perlfisch: ['Perlfisch', 'koralle', 2, 78, 22, 60, '#ffe4f0'], segel: ['Segelkönig', 'koralle', 3, 190, 120, 320, '#3f6fd8'],
  eissardine: ['Eissardine', 'frost', 1, 40, 9, 24, '#bfe4ff'], forelle: ['Kristallforelle', 'frost', 2, 96, 30, 75, '#9ff0ff'], hecht: ['Gletscherhecht', 'frost', 3, 240, 70, 190, '#6f9ad8'],
  guppy: ['Sternguppy', 'sterne', 1, 52, 6, 15, '#ffe27a'], kometenaal: ['Kometenaal', 'sterne', 2, 130, 60, 150, '#c4a8ff'], traumrochen: ['Traumrochen', 'sterne', 3, 320, 90, 260, '#ff9ad8'] };
PB.FISCHE = {}; for (const k in FI) { const [n, insel, sel, wert, von, bis, f, nacht] = FI[k]; DINGE[k] = { n, info: `Fisch · bringt ${wert} Taler`, wert, fisch: insel }; PB.FISCHE[k] = { id: k, n, insel, sel, wert, von, bis, f, nacht }; }
DINGE.zimtbrot = { n: 'Zimtbrot', info: 'Heilt 70 % der KP eines Freundes', heil: .7, min: 60, wert: 11 };
DINGE.stiefel = { n: 'Alter Stiefel', info: 'Riecht nach Abenteuer', wert: 1, fisch: 'alle' };
DINGE.beere.wert = 5; DINGE.nektar.wert = 20; DINGE.tau.wert = 9; DINGE.feder.wert = 28; DINGE.honig.wert = 11; DINGE.torte.wert = 40;
/* Was beißt? rnd: Zufallsfunktion */
PB.biss = (insel, nacht, rnd = Math.random) => { const L = Object.values(PB.FISCHE).filter(f => f.insel === insel && (!f.nacht || nacht)), r = rnd(), sel = r < .1 ? 3 : r < .38 ? 2 : 1, Q = L.filter(f => f.sel === sel), P = Q.length ? Q : L.filter(f => f.sel === 1); const f = P[Math.floor(rnd() * P.length)], g = rnd(); return { f, cm: Math.round(f.von + (f.bis - f.von) * g * g ** .4) }; };
PB.ANGELTIER = { wiese: ['Quallino'], glut: ['Lavaschneck'], koralle: ['Seepony', 'Perlotter', 'Krabbold'], frost: ['Pingulin'], sterne: ['Quallino', 'Mondmotte'] };

/* ---------- Nachts sind andere unterwegs · Anführer: seltene entwickelte Monster ---------- */
PB.NACHTART = { wiese: ['Pilzwicht', 'Eulalei', 'Mondmotte'], glut: ['Lavaschneck', 'Nebelgeist'], koralle: ['Quallino', 'Mondmotte'], frost: ['Frostwelpe', 'Nebelgeist'], sterne: ['Mondmotte', 'Nebelgeist'] };
PB.ALPHA = { wiese: ['Moosgrimm', 9], glut: ['Lohenfuchs', 15], koralle: ['Korallkrabb', 20], frost: ['Frostwolf', 25], sterne: ['Kristallhirsch', 31] };
/* Schwarm: alle 20 Minuten wimmelt es irgendwo von einer Art. Beide Geräte rechnen dasselbe aus. */
const mix = s => { let x = (s * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
/* Aus einem Vorrat von Sätzen ziehen: Erst wenn alle dran waren, geht es von vorn los, und nie kommt derselbe zweimal hintereinander. Alles andere (Beute, Arten, Farben) bleibt reiner Zufall */
const VORRAT = new Map(), satz = q => Array.isArray(q) ? satz(q[0]) : typeof q === 'string' && /[ .!?…]/.test(q) ? q : null;
PB.aus = (L, W = Math.random) => {
  const n = L.length, a = n > 1 && satz(L[0]), b = a && satz(L[n - 1]); if (!a || !b) return L[W() * n | 0]; const k = n + a.slice(0, 26) + b.slice(-22); let v = VORRAT.get(k); if (!v) { if (VORRAT.size > 400) VORRAT.delete(VORRAT.keys().next().value); VORRAT.set(k, v = { rest: [], alt: -1 }); }
  if (!v.rest.length) v.rest = L.map((_, i) => i); let j = W() * v.rest.length | 0; if (v.rest[j] === v.alt) j = (j + 1) % v.rest.length; v.alt = v.rest.splice(j, 1)[0]; return L[v.alt];
};
PB.los = mix; PB.fach = min => Math.floor(Date.now() / (min * 6e4));
PB.schwarm = (z = PB.fach(20)) => { const insel = PB.REIHE[Math.floor(mix(z * 3 + 1) * 5)], L = [...new Set(PB.INSELN[insel].wild.map(w => w[0]))]; return { insel, art: L[Math.floor(mix(z * 3 + 2) * L.length)], bis: (z + 1) * 12e5 }; };

/* ---------- Leute ---------- */
Object.assign(PB.LEUTE, {
  Marlo: B('#c98f68', '#5a3a2a', 'dutt', '#38a8a0', '#ffd76a', '#4a3a5a', '#4a8a6a'), Mira: B('#ffe0c8', '#c86a8a', 'lang', '#ffd98a', '#8fcf6a', '#7a5a4a', '#8a5a9a'), Zando: B('#8f5c40', '#e8e4f0', 'zopf', '#6a4ab8', '#ffb03a', '#3a2f5a', '#e8a03a'), Kai: B('#ffd9bd', '#2f2430', 'wild', '#2b2f48', '#ff5a5a', '#4a4a5e', '#d8433a')
});
PB.HAFENLEUTE = [['Marlo', -7.2, 12]]; PB.KAIPLATZ = [3.4, -13.2];
const t = (n, x, z, look, team, ruf, sieg, nach, lohn) => ({ n, x, z, look, team, ruf, sieg, nach, lohn });
PB.TRAINER = {
  wiese: [t('Lotta', 5.6, 21, B('#ffd9bd', '#f0b050', 'zopf', '#e88ab0', '#ffffff', '#6a4a7a', '#4a8a5a'), [['Brummsel', 3], ['Moosling', 3]], 'Halt! Wer hier langgeht, muss gegen mich kämpfen. Neue Regel. Von mir. Der Letzte hat geweint.', 'Scheiße. Okay, neue Regel: Du darfst durch.', 'Ich übe jeden Tag. Sonst müsste ich über mein Leben nachdenken.', { taler: 40, honig: 1 }), t('Bruno', -3.8, -9.5, B('#c98f68', '#4a2a24', 'kurz', '#5a9a5a', '#ffcb45', '#4a3a2a', '#6a4a2a'), [['Pilzwicht', 5], ['Eulalei', 5]], 'Ich habe von den Pilzen gegessen. Du hast drei Köpfe. Der mittlere will Streit!', 'Der linke Kopf hat mich besiegt. Der war mir von Anfang an unsympathisch.', 'Meine Pilzwichte sprechen nicht mehr mit mir. Das ist vermutlich ein gutes Zeichen.', { taler: 65, beere: 2 })],
  glut: [t('Ignaz', 4, 31, B('#a8704c', '#d8553f', 'wild', '#5a3038', '#ff9a3a', '#3a2a30', '#ffb03a'), [['Glutfuchs', 8], ['Kaktusel', 8]], 'Augenbrauen werden überschätzt. Zeig mal deine!', 'Uff. Jetzt riecht es nach Grillfest. Das bin ich.', 'Man kann in der Lava angeln. Man kann nur nicht hineinfallen. Also, einmal schon.', { taler: 110, tau: 2 }), t('Petra', -2.6, -21, B('#ffe0c8', '#8a8478', 'dutt', '#a8744a', '#6fd0ff', '#4a4a5e', '#5a7a5a'), [['Kieselkroet', 11], ['Lavaschneck', 11]], 'Mein Mann liegt unter diesem Stein. Ich auch bald, wenn du so trödelst. Los!', 'Du hast mich weichgeklopft. Das hat er nie geschafft.', 'Ein Kieselkröt auf Stufe 19 wird riesig. Man kann darauf reiten. Oder sehr endgültig darunter liegen.', { taler: 160, feder: 1 })],
  koralle: [t('Nerina', 2.6, 25.2, B('#8f5c40', '#2f6fc8', 'lang', '#ffffff', '#5fe0d0', '#3a6a9a', '#3aa8c8'), [['Seepony', 14], ['Quallino', 14]], 'Die Flut bringt mir jeden Morgen etwas. Heute war es ein Bein. Kämpfen wir?', 'Ebbe. In jeder Hinsicht.', 'Der Segelkönig beißt nur bei sehr viel Geduld. Dann aber richtig. Frag das Bein.', { taler: 210, nektar: 1 }), t('Kuno', 3.4, -20, B('#f2c9a8', '#ffffff', 'kurz', '#e2506a', '#ffe066', '#2f3f6a', '#4a6ad0'), [['Krabbold', 16], ['Papagallo', 16], ['Perlotter', 15]], 'Mein Papagallo sagt, du siehst aus wie eine Wasserleiche. Ich finde das unhöflich. Er kennt aber viele.', 'Er nimmt es zurück. Er sagt jetzt: wie eine frische Wasserleiche.', 'Der Krake dort hinten hat meinen Hut. Und den Schwager, der darunter war. Um den Hut ist es schade.', { taler: 280, torte: 1 })],
  frost: [t('Lumi', 3.6, 29, B('#ffe4d6', '#dff0ff', 'zopf', '#8fc4ea', '#ffffff', '#4a5a8a', '#5ab4e8'), [['Schneehops', 19], ['Pingulin', 19]], 'Mir ist so kalt, dass ich kämpfen muss, sonst schlafe ich ein. Und wer hier einschläft, wird Dekoration.', 'Verloren. Aber ich spüre meine Zehen wieder! Alle sieben!', 'Schneehops laufen weg, wenn du rennst. Der Wolf nicht. Der findet das gut.', { taler: 340, tau: 3 }), t('Torvald', -4.4, -21.5, B('#ffd9bd', '#c86a3a', 'lang', '#4a4a6a', '#a8e4ff', '#3a3040', '#4a8ad0'), [['Mammulin', 21], ['Frostwelpe', 21]], 'Der Berg nimmt jedes Jahr drei. Dieses Jahr fehlt noch einer. Ich habe beschlossen, dass ich es nicht bin.', 'Der Berg sieht jetzt mich an. Verdammt.', 'Mein Frostwelpe wird bald ein richtiger Wolf. Er sieht mich schon so an, als hätte er nachgewogen.', { taler: 420, feder: 2 })],
  sterne: [t('Orion', 4, 28, B('#6a4a3a', '#ffd76a', 'kurz', '#3a2f6a', '#9cf0ff', '#1f1c40', '#ffcf6a'), [['Sternling', 24], ['Nebelgeist', 24]], 'Ich habe diesen Kampf in den Sternen gelesen. Am Ende war ein roter Fleck. Ich hatte gehofft, es sei Marmelade.', 'Ah. Keine Marmelade.', 'Manche Monster entwickeln sich nur beim Tauschen. Trennung verändert einen. Frag Marlo im Hafen. Oder meine Ex.', { taler: 520, nektar: 2 }), t('Selene', -3, -20.5, B('#d8c8f4', '#f4f0ff', 'lang', '#5a4a9c', '#ff9ad8', '#2a2450', '#c4a8ff'), [['Mondmotte', 26], ['Kristallkitz', 26], ['Runengolem', 26]], 'Hinter mir schläft der Drache. Ich passe seit Jahren auf ihn auf. Ich weiß nur nicht mehr, warum. Praktisch, so ein Drache.', 'Geh. Und sei freundlich zu ihm. Ich glaube, er hat mich einmal getröstet.', 'Im Mondlicht verwandelt sich so manche Motte. Und so mancher Freund.', { taler: 700, feder: 2, torte: 1 })]
};
/* Kai taucht nach jedem Stern wieder am Nordtor auf */
PB.KAI = [
  { team: [['Glutfuchs', 7], ['Eulalei', 7]], ruf: ['Du hast den Hirsch geweckt? Das wollte ICH machen. Ich bin Kai, und ich werde der größte Bändiger im ganzen Land!', 'Zeig mir, was deine Tiere können!'], nach: 'Hmpf. Das war nur zum Aufwärmen. Wir sehen uns nach dem nächsten Stern!', lohn: { taler: 90, honig: 2 } },
  { team: [['Glutfuchs', 13], ['Eulalei', 13], ['Krabbold', 13]], ruf: ['Zwei Sterne, nicht schlecht. Ich habe trainiert. Die ganze Nacht!'], nach: 'Mein Glutfuchs schaut deine Tiere so freundlich an … Verräter.', lohn: { taler: 180, nektar: 1 } },
  { team: [['Lohenfuchs', 18], ['Sturmeule', 18], ['Krabbold', 18]], ruf: ['Schau mal: Mein Glutfuchs ist jetzt ein Lohenfuchs! Das kommt davon, wenn man sich gut kümmert.', 'Also los. Diesmal wird es ernst.'], nach: 'Wie machst du das? Ehrlich gemeint. Erzähl mal.', lohn: { taler: 320, gelee: 1 } },
  { team: [['Lohenfuchs', 23], ['Sturmeule', 23], ['Korallkrabb', 23]], ruf: ['Vier Sterne. Ich glaube, ich bin gar nicht mehr sauer. Ich will es einfach wissen.'], nach: 'Falls du den Drachen besuchst … pass auf dich auf, ja?', lohn: { taler: 480, feder: 3 } },
  { team: [['Lohenfuchs', 30], ['Sturmeule', 30], ['Runenkoloss', 31]], ruf: ['Du hast den Bund gerettet. Und ich war dabei! Also … in der Nähe.', 'Ein letztes Mal, mit allem, was wir haben. Unter Freunden.'], nach: 'Verloren, und trotzdem grinse ich. Lass uns das bald wieder machen.', lohn: { taler: 900, sternenherz: 1 } }
];

/* ---------- Belohnungen im Monsterbuch: ab so vielen Arten ---------- */
PB.BUCHLOHN = [[5, { honig: 3 }], [10, { taler: 150, nektar: 2 }], [15, { band: 'gruen', taler: 100 }], [20, { gelee: 1 }], [26, { taler: 600, torte: 2 }], [32, { band: 'mond' }], [38, { sternenherz: 1 }], [45, { taler: 2500, torte: 3 }], [50, { band: 'stern', taler: 5000 }]];
PB.zaehlbar = a => !a.tier && !a.boss; /* Wächter sind keine Sammelmonster, zählen aber als Seite */

/* ---------- Tauschhof: drei Angebote je halbe Stunde, auf jedem Gerät gleich ---------- */
PB.angebote = (sterne, z = PB.fach(30)) => {
  const frei = PB.REIHE.slice(0, Math.min(5, sterne + 1)), arten = i => [...new Set(PB.INSELN[i].wild.map(w => w[0]))], alle = frei.flatMap(arten), ziel = [...arten(PB.REIHE[Math.min(4, sterne + 1)]), ...(sterne > 1 ? ['Sturmeule', 'Pilzbaron', 'Mondqualle'] : []), ...(sterne > 3 ? ['Phoenixkueken', 'Greifling', 'Wellenschlange'] : [])], w = (L, k) => L[Math.floor(mix(z * 17 + k) * L.length)];
  const will = w(alle, 1); let gibt = w(ziel, 2); if (gibt === will) gibt = ziel[(ziel.indexOf(gibt) + 1) % ziel.length]; const FL = Object.values(PB.FISCHE).filter(f => frei.includes(f.insel) && f.sel < 3), fi = w(FL, 3), n = 2 + Math.floor(mix(z * 17 + 4) * 2), DL = [['honig', 3], ['nektar', 2], ['feder', 2], ['torte', 1], ['tau', 4], ...(sterne > 1 ? [['gelee', 1]] : [])], di = w(DL, 5);
  return { z, monster: { will, gibt, lv: 4 + sterne * 5 }, fisch: { will: fi.id, n: di[0] === 'gelee' ? n + 3 : n, gibt: di[0], m: di[1] } };
};
/* Wanderhändler: vier wechselnde Waren mit Nachlass, dazu ein Rätsel-Ei */
PB.wanderware = (sterne, insel, z = PB.fach(20)) => { const L = Object.keys(DINGE).filter(k => DINGE[k].preis && (DINGE[k].ab || 0) <= sterne + 1), o = []; for (let i = 0; o.length < 4 && i < 40; i++) { const k = L[Math.floor(mix(z * 31 + i * 7 + PB.INSELN[insel].nr) * L.length)]; if (!o.some(q => q.k === k)) o.push({ k, preis: Math.max(1, Math.round(DINGE[k].preis * (.6 + mix(z * 13 + i) * .25))) }); } return o; };

/* ---------- Eier ---------- */
/* Eltern a und b behalten beide ihr Leben, das Junge ist die Grundform eines Elternteils */
PB.neuesEi = (a, b, rnd = Math.random) => { const p = rnd() < .5 ? a : b, q = p === a ? b : a, gl = rnd() < (a.glanz || b.glanz ? 1 / 5 : 1 / 12) ? 1 : 0, erb = q.faeh.filter(f => FAEH[f]?.mp > 0); return { art: PB.wurzel(p.art), glanz: gl, bonus: Math.min(.3, Math.round((Math.max(a.bonus || 0, b.bonus || 0) * .6 + .05) * 100) / 100), f: erb.length ? erb[Math.floor(rnd() * erb.length)] : null, ...(ARTEN[p.art].fusion ? { f1: p.f1, f2: p.f2, el: p.el } : {}), weg: 420, von: 420 }; };
PB.raetselEi = (sterne, rnd = Math.random) => { const L = PB.REIHE.slice(0, Math.min(5, sterne + 2)).flatMap(i => PB.INSELN[i].wild.map(w => w[0])); return { art: L[Math.floor(rnd() * L.length)], glanz: rnd() < 1 / 8 ? 1 : 0, bonus: .08, f: null, weg: 420, von: 420 }; };
PB.sauberEi = e => { if (!e || !Object.hasOwn(ARTEN, e.art) || ARTEN[e.art].tier || ARTEN[e.art].boss) return null; const z = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, o = { art: e.art, glanz: e.glanz ? 1 : 0, bonus: z(e.bonus, 0, .3, 0), f: Object.hasOwn(FAEH, e.f || '') ? e.f : null, von: z(e.von, 100, 900, 420) }; o.weg = z(e.weg, 0, o.von, o.von); for (const k of ['f1', 'f2']) if (/^#[0-9a-f]{6}$/i.test(e[k] || '')) o[k] = e[k]; if (Object.hasOwn(PB.ELEMENTE, e.el || '')) o.el = e.el; return o; };
PB.schluepfe = (e, lv) => { const m = PB.neu(e.art, lv, { bonus: e.bonus, ...(e.glanz ? { glanz: 1, name: ('Schiller-' + ARTEN[e.art].n).slice(0, 14) } : {}), ...(e.f1 ? { f1: e.f1, f2: e.f2 } : {}), ...(e.el ? { el: e.el } : {}) }); if (e.f && !m.faeh.includes(e.f)) { if (m.faeh.length >= 6) m.faeh.shift(); m.faeh.push(e.f); } return m; };
})();
