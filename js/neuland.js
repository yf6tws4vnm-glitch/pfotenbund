/* Pawbound – Rostmark und Letzte Glut: Karten, Gegner, Leute, Texte. Nur Daten, läuft auch in den Regeltests. Bauwerke: rostmark.js, letzteglut.js */
(() => {
'use strict';
const PB = globalThis.PB, B = (haut, haar, frisur, jacke, akzent, hose, auge, o) => ({ haut, haar, frisur, jacke, akzent, hose, auge, ...o });

Object.assign(PB.INSELN, {
  /* ---------- Steampunk: eine Fabrik, die niemand mehr abstellen kann ---------- */
  rost: {
    n: 'Rostmark', nr: 0, weiter: 'ofen', fisch: 'glut', musik: 'rost', rand: 'klippen', randbaum: ['schlot', 'rohr'], R: 56, grenze: 54, amp: .75, start: [0, 46], schrein: [-30, 13], boss: [0, -44], bossArt: 'Direktor', fluessig: [['oel', -23, -6, 8]], saat: 187,
    info: 'Die Fabrik läuft seit sechzig Jahren. Was sie herstellt, weiß niemand. Fragen kosten einen Tageslohn.', warum: 'Der Posten lässt nur durch, wer arbeitsfähig aussieht. Komm mit einem Team ab Stufe 5 wieder.', offen: s => !!(s.npc.irost || s.besiegt.Daemmerhirsch || Math.max(0, ...s.team.map(m => m.lv)) >= 5),
    zaun: 'eisen', zaunwort: ['„Betreten verboten. Verlassen auch.“', 'Am Gitter hängt eine Hand. Sie hält noch die Stechkarte.', 'Hinter dem Gitter pfeift es. Schichtwechsel. Niemand kommt heraus.'],
    grad: [.86, .42, .6, 1.07, 1, .92], lf: [.95, .88, .76], daemmer: .5, himmel: ['#1a1412', '#4e3626', '#b8743a'], nebel: ['#5a4230', 20, 104], wolken: '#4a382c', berge: ['#5a4434', '#443226', '#30231c'], licht: ['#e0b48c', '#3e2c28', 1.62, '#ffc083', 1.8], bossH: ['#0c0605', '#33140c', '#8a3214', '#ffa23a'],
    boden: ['#4c4238', '#5a4c3e', '#3a322c', '#6e5c48'], weg: ['#35302e', '#5e5650', '#7c7066'], fels: '#54463e', gras: ['#3e3a22', '#7a6a38'], grasN: 5200, moos: [.44, .26, .14],
    wege: [[[0, 52], [2, 40], [-5, 27], [0, 12], [0, -2], [5, -16], [-2, -30], [0, -53]], [[-5, 27], [-17, 20], [-30, 13]], [[0, 12], [13, 12], [24, 6], [32, -3]], [[5, -16], [-9, -20], [-27, -23]], [[2, 40], [14, 37], [24, 33]], [[5, -16], [19, -20], [31, -27]]],
    baum: { rohr: ['#8a5a34', '#5f7a68', '#6a4a3a'], schlot: ['#4e342e', '#443230', '#5a3c32'], tot: ['#3a2e2c', '#443632'] }, baumN: 40, busch: ['#5a5230', '#4a4030'], buschN: 14, teilchen: ['#c8a890', .3, -.55], blumen: 0, feste: [],
    npc: ['Ada Niet', 6.6, 35.6], truhen: [[-34, 36, { taler: 90 }], [46, -20, { nektar: 2 }], [-16, -44, { eisen: 2, beere: 3 }], [13, 47, { honig: 2 }], [-46, 17, { taler: 140 }]], splitter: [[41, 23], [-42, -15], [32, -39]],
    wild: [['Zahnratte', -14, 35, 5], ['Zahnratte', 12, 21, 5], ['Schlotkraehe', 21, 14, 6], ['Stopfpuppe', -21, 28, 6], ['Zahnratte', -38, 22, 7], ['Kesselwanst', 20, -4, 7], ['Uhrwerkspinne', 27, 14, 8], ['Schlotkraehe', -40, -3, 8], ['Stopfpuppe', -16, -26, 9], ['Kesselwanst', 30, -18, 9], ['Uhrwerkspinne', 10, -34, 10], ['Kesselwanst', -12, -37, 10]]
  },
  /* ---------- Frostpunk: die letzte Stadt steht um ein Feuer herum ---------- */
  ofen: {
    n: 'Letzte Glut', nr: 0, weiter: 'frost', fisch: 'frost', musik: 'ofen', rand: 'berge', R: 52, grenze: 50, amp: .7, start: [0, 42], schrein: [-32, 10], boss: [0, -40], bossArt: 'MutterWinter', fluessig: [['eis', 29, 25, 9]], saat: 211,
    info: 'Die letzte Stadt vor dem Nichts. Solange der Ofen brennt, wird gestritten, wer als Nächstes hineinkommt.', warum: 'Der Zug fährt erst, wenn der Direktor von Rostmark gefallen ist. Zu Fuß geht es nur über die Frostgipfel.', offen: s => !!(s.npc.iofen || s.besiegt.Direktor || s.besiegt.Frostmaehne),
    zaun: 'beton', zaunwort: ['Hinter der Mauer sind minus siebzig Grad. Davor nur minus dreißig.', 'Jemand hat von außen angeklopft. Die Knöchel kleben noch am Stein.', '„Wer geht, nimmt seine Kohleration nicht mit.“ Gesetz 9.'],
    grad: [.7, .44, .62, .95, 1.01, 1.12], lf: [.82, .9, 1.04], daemmer: .62, himmel: ['#0c1420', '#2c3a50', '#66708a'], nebel: ['#465670', 14, 82], wolken: '#3c4a60', berge: ['#54647e', '#42526c', '#303e56'], licht: ['#a8bcdc', '#3c4460', 1.55, '#c8d4ec', 1.25], bossH: ['#05080f', '#16243c', '#46648c', '#a8dcff'],
    boden: ['#8492aa', '#98a6bc', '#6a788e', '#aab8ca'], weg: ['#3a3c44', '#5a5c66', '#747884'], fels: '#465268', gras: ['#4e6070', '#8ea2b4'], grasN: 1900,
    wege: [[[0, 48], [2, 36], [0, 25], [0, 13]], [[0, 13], [6.5, 11.3], [11.3, 6.5], [13, 0], [11.3, -6.5], [6.5, -11.3], [0, -13], [-6.5, -11.3], [-11.3, -6.5], [-13, 0], [-11.3, 6.5], [-6.5, 11.3], [0, 13]], [[0, -13], [-3, -25], [0, -36], [0, -49]], [[-13, 0], [-21, 6], [-32, 10]], [[13, 0], [24, -3], [35, -12]]],
    baum: { tot: ['#34383f', '#2c3038'], schneetanne: ['#2a4448', '#243c44', '#30484a'], kristall: ['#6a9cc4', '#5a7ca8'] }, baumN: 44, busch: ['#7e8ea2', '#6a7a90'], buschN: 8, teilchen: ['#eef4ff', .9, -1.3], blumen: 0, feste: [],
    npc: ['Heizerin Grete', 5.4, 30], truhen: [[-35, 29, { taler: 220 }], [44, -14, { nektar: 3 }], [-22, -39, { feder: 2 }], [28, 39, { band: 'stein' }], [-45, 5, { silber: 2, tau: 2 }]], splitter: [[43, 7], [-40, -11], [23, -38]],
    wild: [['Frostleiche', 13, 35, 13], ['Rippenwolf', -31, 26, 13], ['Heizerling', 10.4, 13.6, 14], ['Frostleiche', -22, 18.6, 14], ['Schneeblind', 41, 15, 15], ['Rippenwolf', 27, -8, 15], ['Heizerling', -12.6, -16.6, 16], ['Eisengel', 28.4, -28, 16], ['Schneeblind', -37, -3, 17], ['Rippenwolf', -26, -30, 17], ['Eisengel', 13, -25, 18], ['Frostleiche', -10, -33, 18]]
  }
});
PB.NEULAND = ['rost', 'ofen'];

/* ---------- Leute ---------- */
Object.assign(PB.LEUTE, { 'Ada Niet': B('#d8a888', '#8a3a24', 'bob', '#4a3a2e', '#c8843a', '#2a2426', '#5a8a6a', { kopf: 'brille', mal: 'russ' }), 'Heizerin Grete': B('#e8cdbc', '#b8bcc8', 'dutt', '#33383f', '#d8602a', '#23262c', '#7ab0d0', { kopf: 'pelz', mal: 'russ' }) });
Object.assign(PB.TEXTE.insel, {
  rost: { hallo: ['Leise. Die Rohre hören mit. Ich bin Ada, ich halte hier alles zusammen. Mit Draht, meistens.', 'Der Generaldirektor hat das Tor nach Norden versiegelt. Drei Splitter brechen es auf. Eine Ratte mit Zahnrädern hat meine linke Hand. Die Hand brauche ich nicht wieder. Den Ring schon.', 'Bring mir so eine Zahnratte. Als Freund, nicht als Brei.'], wunsch: 'Zahnratte', lohn: { taler: 130, tau: 2 }, dank: ['Da ist er ja. Der Ring. Und der Finger noch drin. Du hast ein gutes Herz und einen starken Magen.'], nach: { e: ['Seit der Direktor weg ist, arbeiten alle freiwillig weiter. Niemand weiß, wie man aufhört.'], b: ['Seit der Direktor weg ist, arbeiten alle freiwillig weiter. Niemand weiß, wie man aufhört.'] } },
  ofen: { hallo: ['Mach die Klappe zu! Die vom Ofen, meine ich. Die andere auch. Ich bin Grete, ich halte das Feuer am Leben. Das Feuer hält uns am Leben. Meistens die Hälfte.', 'Draußen singt Mutter Winter. Wer mitsummt, geht hinaus und kommt nicht wieder. Drei Splitter liegen im Schnee, dann öffnet sich der Weg zu ihr.', 'Mein bester Heizer ist verkohlt und läuft noch herum. Freunde dich mit so einem Heizerling an. Er fehlt mir. Und der Schicht.'], wunsch: 'Heizerling', lohn: { taler: 300, feder: 2 }, dank: ['Ernst! Du siehst furchtbar aus. Also wie immer. Komm, setz dich in den Ofen, da ist es warm.'], nach: { e: ['Es ist still draußen. Zum ersten Mal schlafen die Kinder ein und wachen auch wieder auf.'], b: ['Es ist still draußen. Zum ersten Mal schlafen die Kinder ein und wachen auch wieder auf.'] } }
});
Object.assign(PB.TEXTE.sieg, {
  Direktor: 'Der Direktor sieht auf die Uhr in seiner Brust. Sie steht. „Feierabend“, sagt er, als wäre es ein fremdes Wort. Dann geht das Licht in ihm aus.',
  MutterWinter: 'Mutter Winter öffnet den Mantel. Darunter liegen sie alle, sauber zugedeckt, in einer Reihe. „Sie waren so müde“, sagt sie. Dann schmilzt sie, bis nur noch die Decken übrig sind.'
});

/* ---------- Kämpfe mit Menschen ---------- */
const t = (n, x, z, look, team, ruf, sieg, nach, lohn) => ({ n, x, z, look, team, ruf, sieg, nach, lohn });
Object.assign(PB.TRAINER, {
  rost: [
    t('Vorarbeiter Knack', -7.6, 19, B('#c89a7c', '#3a3436', 'kurz', '#5a4630', '#d8a83a', '#2c2628', '#8a6a3a', { kopf: 'helm', mal: 'narbe' }), [['Zahnratte', 6], ['Kesselwanst', 6]], 'Du stehst herum! Herumstehen ist Diebstahl an der Schicht! Meine Tiere bringen dir das Laufen bei.', 'Ich … darf mich hinsetzen? Einfach so? Mir wird schwindlig.', 'Ich sitze. Seit einer Stunde. Es ist das Schönste, was ich je getan habe.', { taler: 80, beere: 2 }),
    t('Doktor Schlot', 17.4, 9.2, B('#e0d0c4', '#201c22', 'kurz', '#241f26', '#a8783a', '#1c181c', '#c84a2a', { kopf: 'gasmaske' }), [['Schlotkraehe', 6], ['Schlotkraehe', 7], ['Stopfpuppe', 8]], 'Tief einatmen. Und? Nichts mehr? Dann sind Sie gesund. Oder fertig. Machen wir den Belastungstest.', 'Erstaunlich. Sie leben. Das ruiniert mir die Statistik.', 'Husten Sie bitte woanders. Husten ist Betriebseigentum.', { taler: 120, nektar: 1 }),
    t('Prokurist Rädlein', 2.8, -24.6, B('#f0dcd0', '#8a8078', 'kurz', '#1e1a20', '#c8a04a', '#141216', '#9a8a4a', { kopf: 'zylinder' }), [['Uhrwerkspinne', 9], ['Kesselwanst', 9], ['Uhrwerkspinne', 10]], 'Ihr Leben wurde geprüft und als unwirtschaftlich eingestuft. Unterschreiben Sie hier. Mit irgendetwas Rotem.', 'Das … muss ich ablegen. Unter „Verluste“.', 'Ich rechne noch. Bitte sterben Sie nicht vor Ende des Quartals.', { taler: 170, eisen: 2 })
  ],
  ofen: [
    t('Kohlenvogt Asch', -15.6, 6.6, B('#b88a70', '#2a2628', 'wild', '#2c2e34', '#c8602a', '#1e2026', '#d8844a', { kopf: 'kapuze', mal: 'russ' }), [['Heizerling', 14], ['Heizerling', 14], ['Frostleiche', 15]], 'Du hast warme Hände. Warme Hände heißt: gestohlene Kohle. Her damit. Mit der Kohle. Oder den Händen.', 'Nimm die Kohle. Nimm sie. Ich wollte sowieso nicht mehr bis morgen.', 'Geh in die Hütte. Heute Nacht erfrieren nur noch vier.', { taler: 260, nektar: 2 }),
    t('Schwester Harsch', -20.6, -4, B('#f0e4e0', '#d8dce4', 'dutt', '#c8ccd4', '#8a1a26', '#5a606c', '#8ab4cc', { mal: 'blut' }), [['Eisengel', 14], ['Schneeblind', 15], ['Eisengel', 16]], 'Zehen, Finger, Nase. Eins davon nehme ich heute noch ab. Suchen Sie sich etwas aus, dann haben wir beide etwas davon.', 'Alles noch dran. Schade. Das Regal war fast voll.', 'Wackeln Sie mit den Zehen. Alle? Gut. Dann bis morgen.', { taler: 300, feder: 1 }),
    t('Hauptmann Reif', 2.6, -28, B('#d8c0b4', '#6a6e78', 'kurz', '#3a4454', '#a8b8c8', '#262c38', '#5a8ab0', { kopf: 'helm', mal: 'narbe' }), [['Rippenwolf', 17], ['Frostleiche', 17], ['Rippenwolf', 18]], 'Niemand geht zu ihr hinaus. Ich habe vierzig Leute hinausgelassen. Vierzig. Sie stehen alle noch da und winken.', 'Dann geh. Und wenn sie dich zudeckt: Schlaf nicht ein.', 'Ich zähle die Lichter in den Hütten. Es werden nicht mehr. Aber heute auch nicht weniger.', { taler: 360, torte: 1 })
  ]
});
Object.assign(PB.NACHTART, { rost: ['Stopfpuppe', 'Schlotkraehe'], ofen: ['Schneeblind', 'Eisengel'] }); Object.assign(PB.ALPHA, { rost: ['Kesselwanst', 13], ofen: ['Rippenwolf', 21] }); Object.assign(PB.ANGELTIER, { rost: ['Lavaschneck'], ofen: ['Pingulin'] });
})();
