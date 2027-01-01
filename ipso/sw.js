// Garde l'appli utilisable sans réseau. Changer CACHE à chaque nouvelle version.
const CACHE = 'ipso-6';
const FICHIERS = ['./', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/ouvrier.js', 'js/regles.js', 'js/peerjs.min.js', 'js/qrcode.js', 'js/lecteur.js', 'js/modele.js', 'icones/ipso-192.png', 'polices/outfit-500.woff2', 'polices/outfit-700.woff2', 'polices/outfit-900.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ipso-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const reseau = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; });
  const secours = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Réseau trop lent : au bout de 3 secondes, on sert la copie gardée.
  e.respondWith(Promise.race([reseau, new Promise(ok => setTimeout(ok, 3000)).then(secours).then(r => r || reseau)]).catch(() => secours().then(r => r || Response.error())));
});
