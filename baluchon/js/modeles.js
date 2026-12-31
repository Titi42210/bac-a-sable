// Ce que l'appli sait mettre dans une valise.
// [code, texte, rayon, quantité(n = nuits) ou 0, condition]
// Le code sert aussi à trouver le dessin des enfants (js/dessins.js).
(function () {
  // Au-delà de 7 nuits, on compte sur une lessive.
  const j = n => Math.min(n + 1, 8), moitie = n => Math.max(1, Math.ceil(Math.min(n, 7) / 2)), tiers = n => Math.max(1, Math.ceil(Math.min(n, 7) / 3));
  const est = (...m) => s => m.includes(s.m), chaud = s => !s.froid, froid = s => s.froid;
  const V = 'Vêtements', T = 'Toilette', D = 'Dehors', P = 'Pour s’occuper', A = 'À garder sur soi';

  const vetements = [
    ['culotte', 'Sous-vêtements', V, j], ['chaussettes', 'Paires de chaussettes', V, n => j(n)], ['tshirt', 'T-shirts', V, j, chaud],
    ['tshirt', 'Hauts à manches longues', V, j, froid], ['short', 'Shorts', V, moitie, chaud], ['pantalon', 'Pantalons', V, tiers],
    ['pull', 'Pulls', V, n => tiers(n) + 1, froid], ['pull', 'Gilet ou pull', V, 0, chaud], ['pyjama', 'Pyjama', V, n => n > 5 ? 2 : 0],
    ['chaussures', 'Baskets', V, 0], ['manteau', 'Manteau chaud', V, 0, froid], ['impermeable', 'Veste de pluie', V, 0, chaud],
    ['maillot', 'Maillots de bain', D, 2, est('mer')], ['maillot', 'Maillot de bain', D, 0, est('montagne', 'camping')],
    ['serviette', 'Serviette de plage', D, 0, est('mer')], ['serviette', 'Serviette de toilette', D, 0, est('camping')],
    ['tongs', 'Tongs ou sandales', D, 0, est('mer', 'camping')], ['casquette', 'Casquette ou chapeau', D, 0, s => chaud(s) || s.m === 'mer'],
    ['lunettes', 'Lunettes de soleil', D, 0], ['rando', 'Chaussures de marche', D, 0, est('montagne')], ['gourde', 'Gourde', D, 0, est('montagne', 'camping', 'mer')],
    ['duvet', 'Duvet et oreiller', D, 0, est('camping')], ['lampe', 'Lampe frontale', D, 0, est('camping')],
    ['combi', 'Combinaison ou veste et pantalon de ski', D, 0, est('neige')], ['gants', 'Paires de gants', D, 2, est('neige')], ['gants', 'Gants', D, 0, s => froid(s) && s.m !== 'neige'],
    ['bonnet', 'Bonnet et tour de cou', D, 0, froid], ['masque', 'Masque de ski', D, 0, est('neige')], ['bottes', 'Bottes de neige', D, 0, est('neige')],
    ['thermique', 'Sous-pulls chauds', D, tiers, est('neige')], ['skichaussettes', 'Paires de chaussettes de ski', D, tiers, est('neige')],
  ];
  const toilette = [['dents', 'Brosse à dents', T, 0]];
  const LISTES = {
    a: [...vetements, ...toilette, ['tenue', 'Tenue pour sortir', V, 0], ['deo', 'Déodorant', T, 0], ['cheveux', 'Brosse et soin des cheveux', T, 0], ['rasoir', 'Rasoir', T, 0], ['creme', 'Crème du visage', T, 0],
      ['traitement', 'Médicaments personnels', A, 0], ['identite', 'Carte d’identité', A, 0, s => !s.etr], ['identite', 'Passeport ou carte d’identité valide', A, 0, s => s.etr], ['portefeuille', 'Portefeuille', A, 0], ['ecouteurs', 'Écouteurs', A, 0], ['livre', 'Livre ou liseuse', A, 0]],
    e: [...vetements, ...toilette, ['cheveux', 'Brosse à cheveux', T, 0], ['doudou', 'Doudou', P, 0], ['livre', 'Livre', P, 0], ['jeu', 'Petit jeu', P, 0], ['crayons', 'Cahier et crayons', P, 0], ['casque', 'Casque audio', P, 0]],
    b: [['culotte', 'Bodys', V, n => j(n) + 1], ['tshirt', 'Tenues', V, n => j(n) + 1], ['pyjama', 'Pyjamas', V, moitie], ['chaussettes', 'Paires de chaussettes', V, j], ['pull', 'Gilets', V, tiers], ['manteau', 'Combinaison chaude', V, 0, froid],
      ['casquette', 'Chapeau de soleil', V, 0, chaud], ['bonnet', 'Bonnet et moufles', V, 0, froid], ['maillot', 'Maillot anti-UV et couches de bain', D, 0, est('mer')], ['couches', 'Couches', T, n => Math.min(n + 1, 8) * 6], ['lingettes', 'Lingettes et liniment', T, 0],
      ['bain', 'Produit de bain', T, 0], ['serum', 'Sérum physiologique', T, 0], ['turbulette', 'Turbulettes', 'Dormir', n => n > 3 ? 2 : 0], ['doudou', 'Doudou et tétine', 'Dormir', 0], ['lit', 'Lit parapluie et drap', 'Dormir', 0], ['ecoute', 'Écoute-bébé', 'Dormir', 0],
      ['biberon', 'Biberons ou vaisselle', 'Repas', 0], ['lait', 'Lait et petits pots', 'Repas', 0], ['bavoirs', 'Bavoirs', 'Repas', j], ['poussette', 'Poussette ou porte-bébé', 'Sorties', 0]],
  };
  const C = 'Papiers et argent', S = 'Pharmacie', M = 'Pratique', L = 'Logement';
  const COMMUN = [
    ['reservation', 'Réservations et adresse', C, 0], ['cartes', 'Cartes Vitale et mutuelle', C, 0], ['ceam', 'Carte européenne d’assurance maladie', C, 0, s => s.etr], ['voiture', 'Papiers de la voiture', C, 0], ['cles', 'Clés de la maison', C, 0],
    ['pharmacie', 'Pansements, désinfectant, antidouleur', S, 0], ['solaire', 'Crème solaire', S, 0], ['apressoleil', 'Après-soleil', S, 0, est('mer')], ['moustique', 'Antimoustique', S, 0, s => chaud(s)], ['levres', 'Baume à lèvres', S, 0, est('neige')],
    ['shampoing', 'Shampoing et gel douche', 'Toilette', 0], ['dentifrice', 'Dentifrice', 'Toilette', 0], ['mouchoirs', 'Mouchoirs', 'Toilette', 0],
    ['chargeurs', 'Chargeurs de téléphone', M, 0], ['batterie', 'Batterie externe', M, 0], ['adaptateur', 'Adaptateur de prise', M, 0, s => s.etr], ['linge', 'Sac pour le linge sale', M, 0], ['jeux', 'Jeu de société ou de cartes', M, 0], ['route', 'Eau et goûter pour la route', M, 0],
    ['parasol', 'Parasol et sac de plage', 'Plage', 0, est('mer')], ['sable', 'Jeux de plage', 'Plage', 0, est('mer')], ['glaciere', 'Glacière et pains de glace', 'Plage', 0, est('mer')],
    ['sacrando', 'Sac à dos de randonnée', 'Balades', 0, est('montagne')], ['itineraire', 'Carte ou itinéraires', 'Balades', 0, est('montagne')], ['pique', 'Boîtes à pique-nique', 'Balades', 0, est('montagne', 'neige')],
    ['forfaits', 'Forfaits et location des skis', 'Neige', 0, est('neige')], ['luge', 'Luge', 'Neige', 0, est('neige')], ['casques', 'Casques de ski', 'Neige', 0, est('neige')], ['chaines', 'Chaînes ou chaussettes à neige', 'Neige', 0, est('neige')],
    ['tente', 'Tente, sardines et maillet', 'Campement', 0, est('camping')], ['matelas', 'Matelas et gonfleur', 'Campement', 0, est('camping')], ['table', 'Table et chaises', 'Campement', 0, est('camping')], ['rechaud', 'Réchaud, gaz et allumettes', 'Campement', 0, est('camping')], ['popote', 'Casseroles, vaisselle et couverts', 'Campement', 0, est('camping')],
    ['vaisselle', 'Bassine, éponge et torchons', 'Campement', 0, est('camping')], ['lanterne', 'Lanterne et piles', 'Campement', 0, est('camping')], ['rallonge', 'Rallonge électrique de camping', 'Campement', 0, est('camping')], ['corde', 'Corde à linge et pinces', 'Campement', 0, est('camping')], ['froid', 'Glacière', 'Campement', 0, est('camping')],
    ['draps', 'Draps et taies', L, 0, s => s.loc], ['serviettes', 'Serviettes de toilette', L, 0, s => s.loc], ['torchons', 'Torchons et éponge', L, 0, s => s.loc], ['papier', 'Papier toilette', L, 0, s => s.loc], ['produits', 'Liquide vaisselle et pastilles', L, 0, s => s.loc], ['cafe', 'Café, sel, huile', L, 0, s => s.loc], ['poubelle', 'Sacs-poubelle', L, 0, s => s.loc],
  ];
  const Q = 'Quelques jours avant', H = 'La veille', X = 'Juste avant de partir', long = s => s.n >= 4;
  const MAISON = [
    ['voisin', 'Prévenir quelqu’un de confiance', Q, 0, long], ['courrier', 'Organiser la relève du courrier', Q, 0, long], ['animaux', 'Faire garder les animaux', Q, 0], ['plantes', 'Arroser les plantes', Q, 0, long], ['frigo', 'Finir les produits frais', Q, 0], ['pneus', 'Vérifier les pneus et le plein', Q, 0],
    ['vaisselle', 'Vider le lave-vaisselle', H, 0], ['machine', 'Ne pas laisser de linge dans la machine', H, 0], ['telephones', 'Charger les téléphones', H, 0], ['coffre', 'Charger la voiture', H, 0],
    ['frais', 'Jeter ce qui risque de se perdre', X, 0], ['poubelles', 'Sortir les poubelles', X, 0], ['chauffage', 'Baisser le chauffage, sans l’éteindre s’il gèle', X, 0, froid], ['chauffe', 'Couper le chauffe-eau', X, 0, s => long(s) && !s.froid], ['eau', 'Couper l’eau', X, 0, s => long(s) && !s.froid], ['gaz', 'Fermer le gaz et vérifier les plaques', X, 0],
    ['prises', 'Débrancher télé, box et petits appareils', X, 0], ['fenetres', 'Fermer fenêtres et volets', X, 0], ['lumieres', 'Éteindre les lumières', X, 0], ['alarme', 'Mettre l’alarme, si on en a une', X, 0], ['porte', 'Fermer la porte à clé', X, 0],
  ];
  const MODELES = { mer: 'Mer', montagne: 'Montagne', neige: 'Neige', camping: 'Camping', weekend: 'Week-end' };
  const nuits = s => Math.max(1, Math.min(60, Math.round((Date.parse(s.d2) - Date.parse(s.d1)) / 864e5) || 1));
  // Prépare une liste : { code: { t, k, q, o } }
  function liste(sac, sejour) {
    const s = { ...sejour, n: nuits(sejour) }, mois = +s.d1.slice(5, 7); s.froid = s.m === 'neige' || mois <= 4 || mois >= 10;
    const source = sac === 'commun' ? COMMUN : sac === 'maison' ? MAISON : LISTES[sac], r = {};
    source.forEach(([code, t, k, q, si], o) => {
      if (si && !si(s)) return; const x = { t, k, o }; const nb = typeof q === 'function' ? q(s.n) : q; if (nb > 1) x.q = nb; r[code] = x;
    });
    return r;
  }
  window.MODELES = { noms: MODELES, liste, nuits };
})();
