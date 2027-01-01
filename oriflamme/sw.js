// Garde le guide utilisable sans réseau. Changer CACHE à chaque nouvelle version, et VERSION dans js/app.js.
const CACHE = 'oriflamme-6';
const FICHIERS = ['./', 'style.css', 'manifest.webmanifest', 'js/regles.js', 'js/contenu.js', 'js/chapitres.js', 'js/mecanismes.js', 'js/drapeau.js', 'js/outils.js', 'js/app.js',
  'images/cavalier.webp', 'images/ville.webp', 'images/velin.webp', ...['debut', 'or', 'armee', 'fiefs', 'royaume', 'heros', 'mer', 'secrets', 'mecanismes', 'combat', 'quetes', 'rues'].map(n => `images/${n}.webp`), 'icones/oriflamme-192.png',
  'polices/grenze-gotisch.woff2', 'polices/alegreya.woff2', 'polices/alegreya-sans-500.woff2', 'polices/alegreya-sans-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('oriflamme-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const reseau = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; });
  const secours = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Réseau trop lent : au bout de 3 secondes, on sert la copie gardée.
  e.respondWith(Promise.race([reseau, new Promise(ok => setTimeout(ok, 3000)).then(secours).then(r => r || reseau)]).catch(() => secours().then(r => r || Response.error())));
});
