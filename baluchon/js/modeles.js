// Ce que l'appli sait mettre dans une valise, selon le séjour.
// Une ligne : [code, texte, quantité, condition]
//   code : unique dans une même liste ; il sert aussi à trouver le dessin (js/dessins.js)
//   quantité : 0, un nombre, ou une fonction du nombre de nuits
//   condition : absente (toujours) ou une fonction du séjour
(function () {
  const GEN = 2; // À augmenter quand les listes s'enrichissent : les séjours déjà créés proposent alors un complément.
  const TYPES = { mer: 'Mer', montagne: 'Montagne', neige: 'Neige', campagne: 'Campagne', ville: 'Ville', camping: 'Camping', weekend: 'Week-end', mesure: 'Sur mesure' };
  const ACTIVITES = { plage: 'Plage', piscine: 'Piscine', nautique: 'Snorkeling, kayak', rando: 'Randonnée', velo: 'Vélo', ski: 'Ski', visite: 'Visites', parc: 'Parc d’attractions', resto: 'Restaurant chic', fete: 'Mariage ou fête', sport: 'Sport', peche: 'Pêche', travail: 'Un peu de travail' };
  const TRAJETS = { voiture: 'Voiture', train: 'Train', avion: 'Avion' };
  const LOGEMENTS = { location: 'Location', hotel: 'Hôtel', proches: 'Chez des proches', camping: 'Camping' };
  const METEOS = { auto: 'Selon la saison', chaud: 'Chaud', doux: 'Doux', froid: 'Froid' };
  const PLUS = { plu: 'Pluie possible', etr: 'À l’étranger', loc: 'Draps et torchons à apporter', ani: 'On emmène un animal' };
  const PAR_DEFAUT = { mer: ['plage'], montagne: ['rando'], neige: ['ski'], campagne: ['rando'], ville: ['visite'] };

  // Au-delà de 7 nuits, on compte sur une lessive.
  const jours = n => Math.min(n + 1, 8), moitie = n => Math.max(1, Math.ceil(Math.min(n, 7) / 2)), tiers = n => Math.max(1, Math.ceil(Math.min(n, 7) / 3));
  const a = (...l) => s => l.some(x => s.act[x]), tr = x => s => s.tr === x, lo = (...l) => s => l.includes(s.lo), et = (...f) => s => f.every(g => g(s)), ou = (...f) => s => f.some(g => g(s)), non = f => s => !f(s);
  const chaud = s => !s.froid, froid = s => s.froid, tresChaud = s => s.chaud, pluie = s => s.plu, etr = s => s.etr, enf = s => s.enf, long = n => s => s.nb >= n, neige = s => s.m === 'neige' || s.act.ski, camp = s => s.m === 'camping' || s.lo === 'camping', eau = a('plage', 'piscine', 'nautique');

  // Commun aux adultes et aux enfants.
  const BASE = {
    'Vêtements': [
      ['culotte', 'Sous-vêtements', jours], ['chaussettes', 'Paires de chaussettes', jours], ['tshirt', 'T-shirts', jours, chaud], ['hautlong', 'Hauts à manches longues', jours, froid], ['hautlong', 'Haut à manches longues', 0, chaud],
      ['short', 'Shorts', moitie, chaud], ['pantalon', 'Pantalons', tiers], ['jogging', 'Tenue confortable', 0], ['pull', 'Pulls', n => tiers(n) + 1, froid], ['pull', 'Gilet ou pull', 0, chaud], ['pyjama', 'Pyjama', n => n > 5 ? 2 : 0],
      ['chaussures', 'Baskets', 0], ['chaussons', 'Chaussons', 0, ou(froid, lo('location', 'proches'))], ['manteau', 'Manteau chaud', 0, froid], ['impermeable', 'Veste de pluie', 0, ou(chaud, pluie)], ['bottespluie', 'Bottes de pluie', 0, et(pluie, non(neige))],
      ['tenue', 'Tenue de fête', 0, a('fete')], ['habillees', 'Chaussures habillées', 0, a('fete', 'resto')],
    ],
    'Soleil et eau': [
      ['maillot', 'Maillots de bain', 2, eau], ['maillot', 'Maillot de bain, au cas où', 0, et(chaud, non(eau))], ['serviette', 'Serviette de bain ou de plage', 0, eau], ['tongs', 'Tongs ou sandales', 0, ou(eau, tresChaud, camp)], ['casquette', 'Casquette ou chapeau', 0, ou(chaud, a('plage'))], ['lunettes', 'Lunettes de soleil', 0],
      ['bonnetbain', 'Bonnet de bain et lunettes', 0, a('piscine')], ['tuba', 'Masque, tuba et palmes', 0, a('nautique')], ['chausson-eau', 'Chaussures pour l’eau', 0, a('nautique')], ['lycra', 'T-shirt anti-UV', 0, a('nautique')],
    ],
    'Froid et neige': [
      ['bonnet', 'Bonnet et tour de cou', 0, froid], ['gants', 'Paires de gants', 2, neige], ['gants', 'Gants', 0, et(froid, non(neige))], ['bottes', 'Bottes de neige', 0, neige], ['combi', 'Veste et pantalon de ski', 0, neige], ['thermique', 'Sous-pulls chauds', tiers, neige],
      ['skichaussettes', 'Paires de chaussettes de ski', tiers, a('ski')], ['masque', 'Masque de ski', 0, a('ski')], ['casqueski', 'Casque de ski', 0, a('ski')], ['dorsale', 'Protections de ski', 0, a('ski')],
    ],
    'Activités': [
      ['rando', 'Chaussures de marche', 0, a('rando')], ['randochaussettes', 'Chaussettes de marche', tiers, a('rando')], ['gourde', 'Gourde', 0], ['casquevelo', 'Casque de vélo', 0, a('velo')], ['tenuevelo', 'Tenue et gants de vélo', 0, a('velo')], ['tenuesport', 'Tenues de sport', tiers, a('sport')], ['chaussuresport', 'Chaussures de sport', 0, a('sport')],
      ['duvet', 'Duvet et oreiller', 0, camp], ['lampe', 'Lampe frontale', 0, camp], ['servtoilette', 'Serviettes de toilette', 2, ou(camp, s => s.loc)],
    ],
  };
  const PROPRES = {
    a: {
      'Vêtements': [['veste', 'Veste légère', 0, chaud], ['ceinture', 'Ceinture', 0], ['chemise', 'Chemise ou tenue pour sortir', 0], ['chaussures2', 'Deuxième paire de chaussures', 0, long(4)], ['petitsac', 'Petit sac pour la journée', 0]],
      'Toilette': [['trousse', 'Trousse de toilette', 0], ['dents', 'Brosse à dents', 0], ['deo', 'Déodorant', 0], ['cheveux', 'Brosse et soin des cheveux', 0], ['elastiques', 'Élastiques et barrettes', 0], ['rasoir', 'Rasoir et mousse', 0], ['creme', 'Crème du visage', 0], ['demaquillant', 'Démaquillant et cotons', 0], ['maquillage', 'Maquillage', 0], ['parfum', 'Parfum', 0], ['ongles', 'Coupe-ongles et pince à épiler', 0], ['lentilles', 'Lunettes de vue ou lentilles', 0], ['periodiques', 'Protections périodiques', 0]],
      'À garder sur soi': [['identite', 'Carte d’identité', 0, non(etr)], ['identite', 'Passeport ou carte d’identité valide', 0, etr], ['permis', 'Permis de conduire', 0], ['portefeuille', 'Portefeuille et carte bancaire', 0], ['telephone', 'Téléphone', 0], ['traitement', 'Médicaments personnels', 0], ['ecouteurs', 'Écouteurs', 0], ['livre', 'Livre ou liseuse', 0], ['montre', 'Montre', 0], ['sommeil', 'Bouchons d’oreilles et masque de nuit', 0], ['cou', 'Coussin de voyage', 0, ou(tr('avion'), tr('train'))]],
      'Activités': [['ordinateur', 'Ordinateur et chargeur', 0, a('travail')], ['dossier', 'Dossiers et carnet', 0, a('travail')], ['peche', 'Canne et matériel de pêche', 0, a('peche')], ['permispeche', 'Carte de pêche', 0, a('peche')]],
    },
    e: {
      'Vêtements': [['veste', 'Petite veste', 0, chaud], ['rechange', 'Tenue de rechange pour la route', 0]],
      'Toilette': [['dents', 'Brosse à dents', 0], ['cheveux', 'Brosse à cheveux', 0], ['elastiques', 'Élastiques et barrettes', 0]],
      'Pour s’occuper': [['doudou', 'Doudou', 0], ['livre', 'Livre', 0], ['jeu', 'Petit jeu', 0], ['crayons', 'Cahier et crayons', 0], ['casque', 'Casque audio', 0], ['tablette', 'Tablette ou console et chargeur', 0], ['sacados', 'Petit sac à dos', 0], ['veilleuse', 'Veilleuse', 0], ['cou', 'Coussin de voyage', 0]],
    },
  };
  const BEBE = {
    'Vêtements': [['culotte', 'Bodys', n => jours(n) + 1], ['tshirt', 'Tenues', n => jours(n) + 1], ['pyjama', 'Pyjamas', moitie], ['chaussettes', 'Paires de chaussettes', jours], ['pull', 'Gilets', tiers], ['chaussures', 'Chaussons ou chaussures', 0], ['manteau', 'Combinaison chaude', 0, froid], ['casquette', 'Chapeau de soleil', 0, chaud], ['bonnet', 'Bonnet et moufles', 0, froid]],
    'Toilette': [['couches', 'Couches', n => jours(n) * 6], ['lingettes', 'Lingettes et liniment', 0], ['tapis', 'Tapis à langer', 0], ['bain', 'Produit de bain', 0], ['cape', 'Cape de bain', 0], ['serum', 'Sérum physiologique', 0], ['mouchebebe', 'Mouche-bébé', 0], ['solaire', 'Crème solaire bébé', 0, chaud]],
    'Dormir': [['turbulette', 'Turbulettes', n => n > 3 ? 2 : 0], ['doudou', 'Doudou et tétines', 0], ['lit', 'Lit parapluie et drap', 0], ['ecoute', 'Écoute-bébé', 0], ['veilleuse', 'Veilleuse', 0]],
    'Repas': [['biberon', 'Biberons et goupillon', 0], ['lait', 'Lait et petits pots', 0], ['cuillere', 'Assiette et cuillères', 0], ['bavoirs', 'Bavoirs', jours], ['chaise', 'Siège nomade pour manger', 0]],
    'Sorties': [['poussette', 'Poussette', 0], ['portebebe', 'Porte-bébé', 0, a('rando', 'visite')], ['sacados', 'Sac à langer', 0], ['jeu', 'Jouets et livres', 0], ['maillot', 'Maillot anti-UV et couches de bain', 0, eau], ['parasol', 'Tente ou parasol anti-UV', 0, a('plage')]],
  };
  const COMMUN = {
    'Papiers et argent': [['reservation', 'Réservations et adresse', 0], ['cartes', 'Cartes Vitale et mutuelle', 0], ['ceam', 'Carte européenne d’assurance maladie', 0, etr], ['assurance', 'Numéro d’assistance et d’assurance', 0], ['especes', 'Un peu d’argent liquide', 0], ['devises', 'Monnaie du pays', 0, etr], ['copies', 'Copies des papiers d’identité', 0, etr], ['carnet', 'Carnets de santé des enfants', 0, enf], ['cles', 'Clés de la maison', 0], ['clesloc', 'Consignes et clés du logement', 0, lo('location')]],
    'Pharmacie': [['pharmacie', 'Pansements et désinfectant', 0], ['douleur', 'Antidouleur et thermomètre', 0], ['ventre', 'Contre le mal de ventre et des transports', 0], ['solaire', 'Crème solaire', 0], ['apressoleil', 'Après-soleil', 0, ou(eau, tresChaud)], ['moustique', 'Antimoustique et crème apaisante', 0, chaud], ['levres', 'Baume à lèvres', 0, ou(froid, neige)], ['tiques', 'Tire-tique', 0, ou(a('rando'), camp)], ['ampoules', 'Pansements pour ampoules', 0, a('rando', 'visite', 'ski')], ['gel', 'Gel pour les mains', 0]],
    'Toilette': [['shampoing', 'Shampoing et gel douche', 0], ['dentifrice', 'Dentifrice', 0], ['mouchoirs', 'Mouchoirs et lingettes', 0], ['sechecheveux', 'Sèche-cheveux', 0, non(lo('hotel'))], ['liquides', 'Sachet de liquides de moins de 100 ml', 0, tr('avion')]],
    'Pratique': [['chargeurs', 'Chargeurs de téléphone', 0], ['multiprise', 'Multiprise', 0], ['batterie', 'Batterie externe', 0], ['adaptateur', 'Adaptateur de prise', 0, etr], ['photo', 'Appareil photo et chargeur', 0], ['enceinte', 'Petite enceinte', 0], ['parapluie', 'Parapluie', 0, ou(pluie, a('visite'))], ['sacpliable', 'Sac pliable pour les achats', 0], ['linge', 'Sac pour le linge sale', 0], ['lessive', 'Un peu de lessive', 0, long(6)], ['couture', 'Ciseaux, aiguille et fil', 0], ['jeux', 'Jeux de société ou de cartes', 0], ['couteau', 'Couteau de poche et ouvre-bouteille', 0, non(tr('avion'))], ['torche', 'Lampe de poche', 0]],
    'La route': [['route', 'Eau et goûter pour la route', 0], ['voiture', 'Papiers de la voiture', 0, tr('voiture')], ['securite', 'Gilets et triangle', 0, tr('voiture')], ['support', 'Chargeur et support de téléphone', 0, tr('voiture')], ['peage', 'Badge ou monnaie de péage', 0, tr('voiture')], ['siege', 'Sièges auto et pare-soleil', 0, et(tr('voiture'), enf)], ['malade', 'Sacs en cas de mal de route', 0, enf], ['jeuxroute', 'Jeux et musique pour le trajet', 0, enf], ['billets', 'Billets de train', 0, tr('train')], ['embarquement', 'Cartes d’embarquement', 0, tr('avion')], ['etiquettes', 'Étiquettes sur les bagages', 0, ou(tr('train'), tr('avion'))], ['pese', 'Peser les valises', 0, tr('avion')]],
    'Plage': [['parasol', 'Parasol', 0, a('plage')], ['sacplage', 'Sac de plage', 0, a('plage')], ['nattes', 'Nattes ou grande serviette', 0, a('plage')], ['sable', 'Pelles et seaux', 0, et(a('plage'), enf)], ['ballon', 'Ballon et raquettes', 0, a('plage')], ['bouee', 'Bouée et brassards', 0, et(eau, enf)], ['glaciere', 'Glacière et pains de glace', 0, a('plage')], ['etanche', 'Pochette étanche', 0, a('plage', 'nautique')]],
    'Balades': [['sacrando', 'Sac à dos de randonnée', 0, a('rando')], ['batons', 'Bâtons de marche', 0, a('rando')], ['itineraire', 'Carte ou itinéraires hors ligne', 0, a('rando', 'velo')], ['couverture', 'Couverture de survie et sifflet', 0, a('rando')], ['pique', 'Boîtes à pique-nique', 0, a('rando', 'velo', 'parc', 'plage')], ['plaid', 'Plaid', 0, a('rando', 'parc')], ['jumelles', 'Jumelles', 0, a('rando')], ['velos', 'Vélos et porte-vélos', 0, a('velo')], ['pompe', 'Pompe et kit de réparation', 0, a('velo')], ['antivol', 'Antivols', 0, a('velo')]],
    'Visites et sorties': [['guide', 'Guide et adresses repérées', 0, a('visite')], ['billetsparc', 'Billets du parc', 0, a('parc')], ['ponchos', 'Ponchos de pluie', 0, a('parc')], ['cadeau', 'Cadeau', 0, a('fete')], ['fer', 'De quoi défroisser les tenues', 0, a('fete', 'resto')], ['hote', 'Un petit cadeau pour vos hôtes', 0, lo('proches')]],
    'Neige': [['forfaits', 'Forfaits et location des skis', 0, a('ski')], ['luge', 'Luge', 0, neige], ['chaines', 'Chaînes ou chaussettes à neige', 0, et(neige, tr('voiture'))], ['grattoir', 'Grattoir et antigel', 0, et(neige, tr('voiture'))], ['chaufferettes', 'Chaufferettes', 0, neige]],
    'Campement': [['tente', 'Tente et sardines', 0, camp], ['maillet', 'Maillet et bâche', 0, camp], ['matelas', 'Matelas et gonfleur', 0, camp], ['table', 'Table et chaises', 0, camp], ['rechaud', 'Réchaud, gaz et allumettes', 0, camp], ['popote', 'Casseroles et poêle', 0, camp], ['couverts', 'Vaisselle et couverts', 0, camp], ['epicerie', 'Sel, huile, café, sucre', 0, camp], ['bassine', 'Bassine, éponge et torchons', 0, camp], ['lanterne', 'Lanterne et piles', 0, camp], ['rallonge', 'Rallonge électrique de camping', 0, camp], ['corde', 'Corde à linge et pinces', 0, camp], ['froid', 'Grande glacière', 0, camp], ['jetons', 'Pièces pour la laverie', 0, camp]],
    'Logement': [['draps', 'Draps et taies', 0, s => s.loc], ['torchons', 'Torchons et éponge', 0, s => s.loc], ['papier', 'Papier toilette', 0, lo('location')], ['produits', 'Liquide vaisselle et pastilles', 0, lo('location')], ['cafe', 'Café, sel, huile', 0, lo('location')], ['poubelle', 'Sacs-poubelle', 0, lo('location')], ['alu', 'Film, alu et boîtes pour les restes', 0, lo('location')]],
    'L’animal': [['croquettes', 'Croquettes et gamelles', 0, s => s.ani], ['laisse', 'Laisse, collier et médaille', 0, s => s.ani], ['panier', 'Panier ou caisse de transport', 0, s => s.ani], ['sante', 'Carnet de santé ou passeport de l’animal', 0, s => s.ani], ['sacsani', 'Sacs ou litière', 0, s => s.ani], ['jouetani', 'Jouet et couverture', 0, s => s.ani], ['serviani', 'Vieille serviette', 0, s => s.ani]],
  };
  const MAISON = {
    'Quelques jours avant': [['papiers', 'Vérifier les dates des papiers d’identité', 0, etr], ['banque', 'Prévenir la banque et vérifier le forfait téléphone', 0, etr], ['confirmer', 'Confirmer la réservation et l’heure d’arrivée', 0], ['voisin', 'Prévenir quelqu’un de confiance', 0, long(3)], ['double', 'Laisser un double des clés', 0, long(3)], ['courrier', 'Organiser la relève du courrier', 0, long(4)], ['tranquillite', 'S’inscrire à Opération Tranquillité Vacances', 0, long(4)], ['animaux', 'Faire garder les animaux', 0, non(s => s.ani)], ['veto', 'Vérifier les vaccins de l’animal', 0, s => s.ani], ['ordonnance', 'Passer à la pharmacie', 0], ['frigo', 'Finir les produits frais', 0], ['pneus', 'Vérifier pneus, huile et lave-glace', 0, tr('voiture')], ['telecharger', 'Télécharger films, musique et cartes', 0]],
    'La veille': [['lessive', 'Finir les lessives', 0], ['machine', 'Ne pas laisser de linge dans la machine', 0], ['vaisselle', 'Vider le lave-vaisselle', 0], ['draps', 'Changer les draps pour le retour', 0], ['plantes', 'Arroser les plantes', 0], ['plein', 'Faire le plein ou la recharge', 0, tr('voiture')], ['telephones', 'Charger téléphones et tablettes', 0], ['coffre', 'Charger la voiture', 0, tr('voiture')], ['trajet', 'Regarder le trajet et les horaires', 0], ['reveil', 'Mettre un réveil', 0], ['exterieur', 'Ranger ce qui traîne dehors', 0, long(3)]],
    'Juste avant de partir': [['frais', 'Jeter ce qui risque de se perdre', 0], ['poubelles', 'Sortir les poubelles', 0], ['congelateur', 'Vérifier que frigo et congélateur sont bien fermés', 0], ['chauffage', 'Baisser le chauffage, sans l’éteindre s’il gèle', 0, froid], ['chauffe', 'Couper le chauffe-eau', 0, et(long(4), chaud)], ['eau', 'Couper l’eau', 0, et(long(4), chaud)], ['gaz', 'Fermer le gaz et vérifier les plaques', 0], ['robinets', 'Vérifier les robinets', 0], ['prises', 'Débrancher télé, box et petits appareils', 0], ['fenetres', 'Fermer fenêtres et volets', 0], ['lumieres', 'Éteindre les lumières', 0], ['tour', 'Faire un dernier tour des chambres', 0], ['alarme', 'Mettre l’alarme, si on en a une', 0], ['porte', 'Fermer la porte à clé', 0]],
  };

  // Idées prêtes à verser dans une liste sur mesure.
  const IDEES = {
    'Pique-nique': ['Nappe ou plaid', 'Glacière et pains de glace', 'Sandwichs', 'Chips', 'Tomates cerises', 'Fruits', 'Gâteaux', 'Eau et jus', 'Gobelets', 'Assiettes et couverts', 'Serviettes en papier', 'Couteau', 'Décapsuleur', 'Sac-poubelle', 'Gel pour les mains'],
    'Journée plage': ['Maillots de bain', 'Serviettes de plage', 'Crème solaire', 'Casquettes', 'Lunettes de soleil', 'Parasol', 'Pelles et seaux', 'Ballon', 'Bouée', 'Eau', 'Goûter', 'Vêtements de rechange', 'Sac pour les affaires mouillées'],
    'Trousse de secours': ['Pansements', 'Désinfectant', 'Compresses', 'Bande et sparadrap', 'Antidouleur', 'Thermomètre', 'Pince à épiler', 'Tire-tique', 'Crème apaisante', 'Sérum physiologique', 'Couverture de survie', 'Numéros d’urgence'],
    'Animal': ['Croquettes', 'Gamelles', 'Laisse', 'Sacs ou litière', 'Panier', 'Jouet', 'Carnet de santé', 'Médicaments', 'Vieille serviette', 'Adresse d’un vétérinaire sur place'],
    'Nuit chez des amis': ['Pyjama', 'Sous-vêtements', 'T-shirt', 'Brosse à dents', 'Doudou', 'Duvet et oreiller', 'Chaussons', 'Lampe', 'Un petit cadeau pour vos hôtes'],
    'Colonie': ['Fiche sanitaire', 'Étiquettes au nom de l’enfant', 'Vêtements pour chaque jour', 'Sous-vêtements', 'Pyjamas', 'Baskets', 'Veste de pluie', 'Maillot de bain', 'Serviette de toilette', 'Trousse de toilette', 'Gourde', 'Casquette', 'Crème solaire', 'Duvet', 'Lampe de poche', 'Sac pour le linge sale', 'Enveloppes timbrées', 'Doudou'],
    'Sport': ['Tenue de sport', 'Chaussures de sport', 'Chaussettes', 'Protections', 'Gourde', 'Barre de céréales', 'Serviette', 'Gel douche', 'Vêtements de rechange', 'Licence', 'Élastiques', 'Sac pour le linge sale'],
    'Anniversaire': ['Gâteau', 'Bougies et allumettes', 'Cadeau', 'Carte', 'Ballons', 'Guirlande', 'Gobelets', 'Assiettes', 'Serviettes en papier', 'Boissons', 'Bonbons', 'Enceinte pour la musique', 'Couteau et pelle à gâteau'],
    'Retour à la maison': ['Vider les placards et la penderie', 'Regarder sous les lits', 'Vérifier la salle de bains', 'Reprendre les chargeurs', 'Vider le frigo', 'Récupérer les doudous', 'Reprendre le linge qui sèche', 'Sortir les poubelles', 'Rendre les clés', 'Reprendre les papiers'],
  };

  // ----- Fabrication -----
  const nuits = s => Math.max(1, Math.min(60, Math.round((Date.parse(s.d2) - Date.parse(s.d1)) / 864e5) || 1));
  const parDefaut = m => Object.fromEntries((PAR_DEFAUT[m] || []).map(x => [x, true]));
  // Complète un séjour ancien ou partiel avec les choix habituels.
  function complet(s) {
    const r = { ...s, act: s.gen ? s.act || {} : { ...parDefaut(s.m), ...s.act }, tr: s.tr || 'voiture', lo: s.lo || (s.m === 'camping' ? 'camping' : 'location'), met: s.met || 'auto', nb: nuits(s) }, mois = +s.d1.slice(5, 7);
    r.froid = r.met === 'auto' ? s.m === 'neige' || mois <= 4 || mois >= 10 : r.met === 'froid'; r.chaud = r.met === 'chaud' || (r.met === 'auto' && mois >= 6 && mois <= 8 && s.m !== 'neige'); return r;
  }
  const catalogue = sac => { if (sac === 'commun') return [COMMUN]; if (sac === 'maison') return [MAISON]; if (sac === 'b') return [BEBE]; return [BASE, PROPRES[sac]]; };
  // Prépare une liste : { code: { t, k, q, o } }
  function liste(sac, sejour) {
    const s = complet(sejour), r = {}, rayons = new Map(); let o = 0;
    for (const c of catalogue(sac)) for (const k in c) rayons.set(k, [...(rayons.get(k) || []), ...c[k]]);
    for (const [k, l] of rayons) for (const [code, t, q, si] of l) { o++; if (si && !si(s)) continue; const x = { t, k, o }, nb = typeof q === 'function' ? q(s.nb) : q; if (nb > 1) x.q = nb; r[code] = x; }
    return r;
  }

  // ----- Comprendre un texte dicté -----
  const simple = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/œ/g, 'oe');
  const INDICES = [
    ['m', 'mer', /\b(mer|ocean|plage|cote|littoral|ile)\b/], ['m', 'neige', /\b(ski\w*|neige|snow\w*|luge|station)\b/], ['m', 'camping', /\b(camping|camper|tente|bivouac)\b/], ['m', 'montagne', /\b(montagne|alpes|pyrenees|vosges|jura|massif)\b/], ['m', 'campagne', /\b(campagne|gite|ferme|foret)\b/], ['m', 'ville', /\b(ville|paris|londres|rome|barcelone|lyon|musees?|capitale|citytrip)\b/], ['m', 'weekend', /\b(week ?-?end|deux jours|2 jours)\b/],
    ['act', 'plage', /\b(plage|mer|sable)\b/], ['act', 'piscine', /\b(piscines?|spa|jacuzzi|aquatique|toboggans?)\b/], ['act', 'nautique', /\b(snorkel\w*|palmes?|tuba|plongee|kayak|canoe|paddle|voile|bateau|surf)\b/], ['act', 'rando', /\b(rando\w*|marche|marcher|balades?|promenades?|trek)\b/], ['act', 'velo', /\b(velos?|vtt|cyclable|bicyclette)\b/], ['act', 'ski', /\b(ski|skier|snow\w*|raquettes)\b/], ['act', 'visite', /\b(visit\w*|musees?|chateaux?|monuments?|tourisme)\b/], ['act', 'parc', /\b(parcs?|disney\w*|asterix|puy du fou|manege|futuroscope|europa)\b/], ['act', 'resto', /\b(restos?|restaurants?|gastronomique)\b/], ['act', 'fete', /\b(mariage|bapteme|fete|anniversaire|communion|soiree)\b/], ['act', 'sport', /\b(sport\w*|courir|footing|course a pied|tennis|foot|football|padel|fitness)\b/], ['act', 'peche', /\b(peche|pecher)\b/], ['act', 'travail', /\b(travail\w*|bosser|teletravail|ordinateur|reunion)\b/],
    ['tr', 'avion', /\b(avion|vol|aeroport)\b/], ['tr', 'train', /\b(train|tgv|gare)\b/], ['tr', 'voiture', /\b(voiture|route|auto)\b/], ['lo', 'camping', /\b(camping|tente)\b/], ['lo', 'hotel', /\b(hotel|club|chambres? d hotes?)\b/], ['lo', 'proches', /\b(chez (mes|nos|des|ma|mon|les|sa|son)|famille|amis|copains|parents|beaux parents)\b/], ['lo', 'location', /\b(location|airbnb|gite|appartement|maison|mobil ?-?home|chalet)\b/],
    ['met', 'chaud', /\b(chaud|chaleur|canicule|soleil|tropiques|antilles)\b/], ['met', 'froid', /\b(froid|gele|glacial|laponie)\b/], ['plu', true, /\b(pluie|pluvieux|pleuv\w*|bretagne|normandie|irlande|ecosse)\b/], ['etr', true, /\b(etranger|espagne|italie|portugal|grece|croatie|maroc|tunisie|londres|angleterre|irlande|ecosse|allemagne|belgique|suisse|rome|barcelone|lisbonne|amsterdam|laponie|passeport)\b/], ['ani', true, /\b(chiens?|chats?|animal|animaux)\b/], ['loc', true, /\b(draps|torchons|linge)\b/],
  ];
  // « La semaine à la mer avec les vélos et le chien » donne des choix cochés.
  function comprendre(texte) { const t = simple(texte), r = { act: {} }; for (const [k, v, re] of INDICES) if (re.test(t)) { if (k === 'act') r.act[v] = true; else r[k] ??= v; } return r; }
  // Une liste dictée ou collée : un objet par ligne, ou séparés par des virgules.
  function decouper(texte) {
    const vus = new Set(); return texte.split(/[\n,;•]+|\s+-\s+|\.\s+|\.$/).map(x => x.trim().replace(/^(?:[-*·]\s*|\d{1,3}[.)]\s*)+/, '').replace(/^(et|puis)\s+/i, '').trim()).filter(x => { const k = simple(x); return x && !vus.has(k) && vus.add(k); }).slice(0, 120)
      .map(x => { const q = x.match(/^(\d{1,2})\s+(.+)$/); const t = (q ? q[2] : x).slice(0, 80); return { t: t[0].toUpperCase() + t.slice(1), ...(q && +q[1] > 1 && { q: +q[1] }) }; });
  }
  // Trouve le dessin le plus proche d'un objet écrit à la main.
  const mots = t => simple(t).split(/[^a-z]+/).filter(x => x.length > 2 && !['des', 'les', 'une', 'pour', 'avec', 'sac', 'petit', 'petite', 'deux', 'paire', 'paires', 'sans', 'sur', 'aux'].includes(x)).map(x => x.replace(/[sx]$/, ''));
  let index = null; const AUTRES = { sandwich: 'pique', chip: 'pique', gateau: 'cadeau', bougie: 'lanterne', ballon: 'ballon', compresse: 'pharmacie', desinfectant: 'pharmacie', bande: 'pharmacie', jupe: 'tenue', robe: 'tenue', jean: 'pantalon', legging: 'pantalon', slip: 'culotte', calecon: 'culotte', culotte: 'culotte', basket: 'chaussures', peluche: 'doudou', biscuit: 'route', eau: 'gourde', jus: 'gourde', boisson: 'gourde', gobelet: 'cafe', tasse: 'cafe', carte: 'cartes', fiche: 'papier', enveloppe: 'papier', console: 'tablette', switch: 'tablette', manette: 'tablette', guitare: 'enceinte', nappe: 'plaid', oreiller: 'duvet', fruit: 'pique', sac: 'sacpliable' };
  function deviner(t) {
    if (!index) { index = new Map(); for (const s of ['a', 'e', 'b', 'commun']) for (const c of catalogue(s)) for (const k in c) for (const [code, x] of c[k]) mots(x).forEach((m, i) => { const d = index.get(m); if (!d || i < d[1]) index.set(m, [code, i]); }); for (const m in AUTRES) index.set(m, [AUTRES[m], -1]); }
    const l = mots(t); if (l.includes('foot')) return 'tshirt'; for (const m of l) { const d = index.get(m); if (d) return d[0]; } return null;
  }
  window.MODELES = { GEN, noms: TYPES, activites: ACTIVITES, trajets: TRAJETS, logements: LOGEMENTS, meteos: METEOS, plus: PLUS, idees: IDEES, liste, nuits, complet, parDefaut, comprendre, decouper, deviner, catalogue };
})();
