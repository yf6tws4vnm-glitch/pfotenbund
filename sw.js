/* Pawbound offline: eigene Dateien zuerst aus dem Netz (damit beide Geräte dieselbe Version haben), sonst aus dem Speicher */
const LAGER = 'pfotenbund-18', DATEIEN = ['./', 'index.html', 'stil.css', 'manifest.webmanifest', 'vendor/three-r186.global.js', ...'daten sammlung legenden stollen reaktion regeln form optik arten formen bergtiere schrecken neuland kleintiere schurken attacken beute mensch natur weite bauten arenen rostmark letzteglut grenzen gelaende welt leben ton ui dorf unterwegs netz reakschau spektakel kampf koop abenteuer feinde markt lexikon geschichte duester unterlinden mordfall kielholm schlacke schlackenheim leichenschau stimmung licht glanz kopfgeld inventar karte lehrgang umsturz ausguck tasten einstellungen staende halle spiel'.split(' ').map(n => `js/${n}.js`), 'bilder/katzen.png', 'bilder/symbol-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(LAGER).then(c => Promise.all(DATEIEN.map(d => c.add(new Request(d, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k !== LAGER && k.startsWith('pfotenbund-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const ausLager = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  if (/vendor\/|bilder\//.test(u.pathname)) { e.respondWith(ausLager().then(r => r || fetch(e.request))); return; }
  e.respondWith(Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 5000))]).then(r => { if (r.ok) { const k = r.clone(); caches.open(LAGER).then(c => c.put(u.origin + u.pathname, k)); } return r; }).catch(() => ausLager().then(r => r || Response.error())));
});
