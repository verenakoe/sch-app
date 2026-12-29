// Macht die App offline nutzbar: aus dem Speicher laden, im Hintergrund auf die neue Version prüfen.
const SPEICHER = 'schloss-2'   /* bei jeder neuen Version hochzählen */;
const DATEIEN = ['./', 'manifest.webmanifest', 'baloo2-500.woff2', 'baloo2-700.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN.map(d => new Request(d, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('schloss-') && x !== SPEICHER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SPEICHER).then(async c => {
    const da = await c.match(e.request, {ignoreSearch:true});
    const neu = fetch(e.request, {cache:'no-cache'}).then(a => { if (a.ok) c.put(e.request, a.clone()); return a; });
    if (!da) return neu;
    e.waitUntil(neu.catch(() => {}));
    return da;
  }));
});
