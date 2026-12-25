/* Pawbound offline und immer frisch: Jede Version liegt vollständig in einem eigenen Lager.
   Erst wenn alle Dateien da sind und ihre Prüfsummen stimmen, darf js/frisch.js auf die neue Version wechseln.
   So mischen sich nie zwei Versionen, auch nicht bei schlechtem Netz. Die Liste schreibt pruefung/lager.py */
const LAGER = 'pfotenbund-2963138427', DATEIEN = {
  'index.html': '2fac0727836df362',
  'stil.css': 'bfc748f37364d3c9',
  'manifest.webmanifest': 'a4facede8d09070f',
  'js/start.js': '5f7c5ef147e24ec2',
  'js/frisch.js': '9c558e6932b9bf41',
  'vendor/three-r186.global.js': '2afcdd90a49f6be0',
  'js/daten.js': 'c02456f5cda86661',
  'js/takt.js': '2f59682369649cff',
  'js/sammlung.js': 'c9d465e02f6bfe31',
  'js/legenden.js': '610c08fe121f4e8f',
  'js/stollen.js': '55e975e7c427e2da',
  'js/reaktion.js': 'bd6526094ab3c6dd',
  'js/regeln.js': '0f552a458eb83a21',
  'js/taktik.js': '137c1825a8a940a3',
  'js/abstieg.js': '587d9d94b0260429',
  'js/leihhaus.js': '331edae101afca37',
  'js/lagen.js': '4605d34c7d71c419',
  'js/form.js': '798442b2933995fc',
  'js/sicht.js': '341064e627620a67',
  'js/gang.js': 'bc7ff00373ba4031',
  'js/gebaerden.js': 'bb4a90aef765d90b',
  'js/optik.js': '0c567f66f0bc0328',
  'js/arten.js': '868c6fc50ea60941',
  'js/formen.js': '52450e2da34f5bbd',
  'js/bergtiere.js': 'e62af3a3c36904e9',
  'js/schrecken.js': 'ab6b7fc97f72ed59',
  'js/neuland.js': '65d93ee2764785bf',
  'js/kleintiere.js': '514cc91b0ac1faad',
  'js/schauer.js': '2e1369c6223f29e8',
  'js/schurken.js': '781db297530d4416',
  'js/attacken.js': 'c955899561674687',
  'js/beute.js': '143ef5aa51a92fcc',
  'js/mensch.js': 'c4a6c2922126f613',
  'js/haar.js': '64d1cb0baba50599',
  'js/miene.js': '2af8626d5641a2e8',
  'js/kleidung.js': '6564738f077d22a9',
  'js/natur.js': '307d1d42a7d4add6',
  'js/unterholz.js': 'de96eb20eb30e445',
  'js/weite.js': '6f73e2b7ac7f7e98',
  'js/bauten.js': '3229aee49ba8fb58',
  'js/arenen.js': 'ec69e5c56a9caa5d',
  'js/rostmark.js': 'e5bec13249a377c7',
  'js/letzteglut.js': '207a31647b29e98a',
  'js/grenzen.js': '9452c4f5efa8f7b5',
  'js/gelaende.js': 'f124be9c1829b808',
  'js/welt.js': 'e6b746f7995b304e',
  'js/leben.js': 'bfbc08118c026071',
  'js/ton.js': '2a17a9d07d6ea41f',
  'js/zeichen.js': '85beb27f7b58c98b',
  'js/ui.js': 'fd46786dd2d1a52b',
  'js/leiste.js': 'fcf24b067a7c93f0',
  'js/oberflaeche.js': 'c8695431524ed416',
  'js/punkte.js': '8fb01e1ce43c610a',
  'js/einstellungen.js': 'e490509f62509655',
  'js/dorf.js': 'cd36b48aedf9720b',
  'js/unterwegs.js': '29325de256258e86',
  'js/netz.js': '64531d571e593dcf',
  'js/reakschau.js': '5a302fb42d3de06c',
  'js/spektakel.js': '56106bc19780167e',
  'js/kampf.js': 'c70b39fa8319f4bd',
  'js/koop.js': '36ed9ba5591b86e5',
  'js/abenteuer.js': '263124d615658131',
  'js/feinde.js': '962ebd71c4c965d7',
  'js/markt.js': '3934f67ac8cb391b',
  'js/lexikon.js': 'f8c6169348bba1c7',
  'js/geschichte.js': 'b4288a0183ad5c31',
  'js/duester.js': '71f233ee596da2d1',
  'js/unterlinden.js': '5b8d890241ce9aa0',
  'js/mordfall.js': '7c838e2abf31385c',
  'js/kielholm.js': 'b170f51fd4e9f227',
  'js/schlacke.js': '85f654e4012fcf68',
  'js/schlackenheim.js': '879b8ea1077a64f5',
  'js/leichenschau.js': '5df8a941de4eba3b',
  'js/stimmung.js': 'cb5151ec6e704981',
  'js/licht.js': 'ba3b2202336cc006',
  'js/glanz.js': 'cc2ea4a7dff549cd',
  'js/kopfgeld.js': 'fc1d3040e54960a3',
  'js/schacht.js': '68021a26256b96eb',
  'js/leihe.js': '97bede623915704a',
  'js/aufgaben.js': '595698043d636da9',
  'js/inventar.js': '2c83bd48bef4c6e6',
  'js/karte.js': '276becded549dcc2',
  'js/lehrgang.js': 'feefbb9a8e605db8',
  'js/umsturz.js': '7e5a5808bdb96720',
  'js/ausguck.js': 'c738da8b5159be65',
  'js/schrank.js': '83f2a79ce52bfe4f',
  'js/spuren.js': '9f9a8ea9668f2e27',
  'js/schleichen.js': 'acab59e7c6412cda',
  'js/zimmer.js': 'e08058360bc004e3',
  'js/moebel.js': '371834916aeb42e3',
  'js/moebelbau.js': 'e3db54652d13e1c5',
  'js/wohnung.js': 'f4a938be683bb852',
  'js/stuben.js': 'f87d472a5b637d7d',
  'js/stubenraum.js': '663a2f661313707d',
  'js/ereignis.js': '0d4b03e065ff84f3',
  'js/rueck.js': 'f14377e1ded53d8d',
  'js/ziele.js': '6b256e1bd14b50c5',
  'js/erklaert.js': '50de611f16436a8f',
  'js/tasten.js': '0577d872817e035a',
  'js/staende.js': '836b54ca44aa34bc',
  'js/halle.js': '9ee20afa39697068',
  'js/spiel.js': '4177baf9670fa384',
  'bilder/katzen.png': '95fceaa8f80f9cc6',
  'bilder/schatten.png': '122fbfe24dc0270e',
  'bilder/symbol-192.png': '77f9410c08982fd6'
};
const voll = d => new URL(d, self.registration.scope).href, meine = k => k.startsWith('pfotenbund-');
const summe = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
/* Unveränderte Dateien kommen aus dem alten Lager, nur der Rest wird geladen */
async function hole(d, soll, alt) {
  for (const c of alt) { const r = await c.match(voll(d)); if (r && await summe(r) === soll) return r; }
  for (const cache of ['no-cache', 'reload']) { const r = await fetch(new Request(voll(d), { cache })); if (r.ok && await summe(r) === soll) return r; }
  throw Error('Noch nicht überall angekommen: ' + d);
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(LAGER), alt = await Promise.all((await caches.keys()).filter(k => meine(k) && k !== LAGER).map(k => caches.open(k))), L = Object.entries(DATEIEN), von = L.length; let da = 0;
  const sag = async () => { for (const q of await self.clients.matchAll({ includeUncontrolled: true })) q.postMessage({ t: 'laedt', da, von }); };
  const arbeite = async () => { for (let q; q = L.shift();) { const [d, soll] = q, r = await hole(d, soll, [c, ...alt]); await c.put(voll(d), r.clone()); if (d === 'index.html') await c.put(voll('./'), r); da++; if (da % 6 === 0 || da === von) sag(); } };
  await Promise.all(Array.from({ length: 8 }, arbeite));
})()));
self.addEventListener('message', e => { if (e.data === 'wechsle') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (meine(k) && k !== LAGER) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(LAGER), r = await c.match(e.request, { ignoreSearch: true }); if (r) return r; try { return await fetch(e.request); } catch (x) { const h = e.request.mode === 'navigate' && await c.match(voll('index.html')); if (h) return h; throw x; } })());
});
