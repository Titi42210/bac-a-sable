// Garde l'appli utilisable sans réseau (en route). Le réseau passe en premier pour rester à jour.
const CACHE = 'valises-3';
const FICHIERS = ['./', 'style.css', 'manifest.webmanifest', 'js/synchro.js', 'js/lieu.js', 'js/modeles.js', 'js/dessins.js', 'js/app.js', 'js/scene.js', 'lib/three.module.min.js', 'lib/SVGLoader.js', 'lib/RoomEnvironment.js', 'polices/gabarito-latin-wght-normal.woff2', 'polices/instrument-sans-latin-wght-normal.woff2', 'icones/192.png',
  ...'argent autre bague ballon biberon bonnet bottes carte casque casquette casserole ceinture chaise chargeur chaussettes chaussons chaussures chemise cheveux cles combi couche crayons culotte dents doudou duvet ecouteurs flacon flocon gamelle gants glaciere gourde impermeable jeu lampe lanterne levresrouge lit livre lunettes maillot manteau masque montre nuage ordinateur oreiller os outil palette pantalon papier parapluie parasol pharmacie photo pinceau plaid pluie poisson portefeuille poussette pull pyjama rando rasoir sac sacados seau sechoir serviette short ski skichaussettes soleil tablette tasse tente tenue thermique tongs tshirt tuba tube velo vernis voiture'.split(' ').map(f => `objets/${f}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('valises-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // « no-cache » : on demande toujours au site si le fichier a changé.
  const reseau = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; });
  const secours = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Réseau trop lent : au bout de 3 secondes, on sert la copie gardée.
  e.respondWith(Promise.race([reseau, new Promise(ok => setTimeout(ok, 3000)).then(secours).then(r => r || reseau)]).catch(() => secours().then(r => r || Response.error())));
});
