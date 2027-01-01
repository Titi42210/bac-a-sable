// Garde le guide utilisable sans réseau. Changer CACHE à chaque nouvelle version.
const CACHE = 'leonida-22', TUILES = 'leonida-tuiles-2';
const FICHIERS = ['./', 'style.css', 'manifest.webmanifest', 'js/icones.js', 'js/etat.js', 'js/carte.js', 'js/qrcode.js', 'js/app.js', 'data/guide.json', 'data/carte.json', 'data/lieux.json', 'data/blindes.json', 'data/secteurs.json', 'data/argent.json', 'data/rues.json', 'data/tenues.json', 'data/especes.json', '../data/gta6-secrets.json', 'polices/archivo.woff2', 'icones/leonida-222.png',
  ...['hero', 'secrets', 'vehicules', 'armes', 'animaux', 'collection', 'histoire', 'codes', 'coffres', 'activites'].map(n => `images/${n}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('leonida-') && x !== CACHE && x !== TUILES).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Les morceaux de carte ne changent pas : une fois vus, ils restent sur l'appareil.
  if (u.pathname.includes('/fond/')) {
    return e.respondWith(caches.open(TUILES).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
  }
  const reseau = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; });
  const secours = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Réseau trop lent : au bout de 3 secondes, on sert la copie gardée.
  e.respondWith(Promise.race([reseau, new Promise(ok => setTimeout(ok, 3000)).then(secours).then(r => r || reseau)]).catch(() => secours().then(r => r || Response.error())));
});
