// Suite du guide : le tour complet des mécanismes, quatre chapitres nouveaux et des ajouts aux anciens.
// Même format que chapitres.js. Les id ne doivent jamais changer : ils gardent les sceaux.
(function () {
  const { plan, su, GOP } = window.ECRIRE, CH = window.CHAPITRES, DB = 'https://bannerlorddb.com/fr/encyclopedia/';
  const trouver = id => CH.find(c => c.id === id);
  const notes = { p13: ['TaleWorlds, notes de la version 1.3', 'https://www.taleworlds.com/en/News/587'], p15: ['AccountShark, résumé de la version 1.5.7', 'https://accountshark.net/blog/mount-and-blade-2-bannerlord-v1-5-7-war-sails-v1-3-7-update-ferries-advanced-starting-options-mooring-blood-feuds'], db: ['BannerlordDB, noms français et encyclopédie du jeu', DB + 'concept'] };

  /* ---------- Nouveaux chapitres ---------- */
  const mecanismes = { id: 'mecanismes', nom: 'Tous les mécanismes', titre: 'Comprendre tout le jeu', teinte: 'mousse', image: 'mecanismes', texte: 'Le tour complet du jeu, du plus simple au plus compliqué. Coche ce que tu connais déjà.',
    plans: [
      plan('x-un', '1. Les bases', 'Ce que tu utilises dès la première heure.', [
        ['carte', 'La carte et le temps', 'le temps s\'arrête avec toi', 0, 'Quand tu ne bouges pas, le monde est en pause. Tu peux donc réfléchir sans risque. Le temps avance quand tu marches, ou quand tu choisis d\'attendre.'],
        ['encyclo', 'L\'encyclopédie', 'toutes les réponses du jeu', 1, 'Elle liste les héros, les clans, les villes, les troupes et les règles. Elle montre aussi où un seigneur a été vu pour la dernière fois. Touche « Affichage » sur la manette Xbox.'],
        ['troupe', 'Le groupe', 'ta petite armée', 2, 'Ton groupe a une limite de taille. Elle grandit avec ton rang de clan, ton Commandement et ton intendant. Au-dessus de la limite, tu avances moins vite et le moral baisse.'],
        ['recrue', 'Le recrutement', 'par les notables', 2, 'Dans les villes et les villages, chaque notable a quelques recrues. Plus il t\'apprécie, plus il t\'en propose, et de meilleures.'],
        ['grade', 'L\'amélioration des soldats', 'de la recrue à l\'élite', 2, 'Un soldat gagne de l\'expérience au combat, puis tu le fais monter en rang contre de l\'argent. Certains ont besoin d\'un cheval. Parfois, tu choisis entre deux spécialités.'],
        ['vivres', 'La nourriture', '1 ration pour 20 hommes par jour', 1, 'Achète-en dans les villages, c\'est moins cher. Plusieurs sortes différentes font monter le moral.'],
        ['moral', 'Le moral', 'l\'envie de rester', 2, 'Il monte avec les victoires et une nourriture variée. Il baisse avec la faim, les défaites et la solde impayée. Trop bas, tes hommes désertent.'],
        ['solde', 'La solde', 'chaque jour', 2, 'Tous tes soldats sont payés chaque jour. C\'est la plus grosse dépense du jeu. Regarde le total dans l\'écran du clan, partie finances.'],
        ['poids', 'Le poids et les animaux', 'la vitesse', 1, 'Trop de bagages te ralentit. Les bêtes de bât en portent plus, mais un troupeau trop grand ralentit aussi.'],
        ['blesses', 'Les blessés', 'ils guérissent seuls', 1, 'Un soldat blessé ne combat pas, mais il compte dans la limite et il mange. Il guérit plus vite dans une ville et avec un bon chirurgien.']
      ]),
      plan('x-deux', '2. Mon personnage', 'Comment ton héros progresse.', [
        ['attributs', 'Les six attributs', 'la base de tout', 2, 'Vigueur, Contrôle, Endurance, Ingéniosité, Sociabilité et Intelligence. Chacun aide trois compétences.'],
        ['competences', 'Les dix-huit compétences', '21 avec War Sails', 2, 'On les monte en les utilisant. Se battre à l\'arc monte l\'Arc, marchander monte le Commerce. War Sails ajoute Marin, Maître d\'équipage et Commandant.'],
        ['concentration', 'Les points de concentration', 'apprendre plus vite', 2, 'Tu en gagnes à chaque niveau, et tu peux en mettre cinq par compétence. Ils accélèrent les progrès et repoussent la limite.'],
        ['atouts', 'Les atouts', 'un choix tous les 25 niveaux', 2, 'Le plus souvent, tu choisis un atout sur deux. Lis bien pour qui il marche : pour toi, pour ton groupe, pour une formation ou pour un gouverneur.'],
        ['roles', 'Les quatre rôles du groupe', 'un héros par rôle', 2, 'Éclaireur, intendant, ingénieur et chirurgien. Les bonus d\'un rôle viennent seulement du héros qui l\'occupe. Sans personne, c\'est toi qui fais le travail.'],
        ['traits', 'Les traits de personnalité', 'ta réputation', 2, 'Bravoure, honneur, pitié, générosité et manipulation. Tes actes les font monter ou descendre, et les seigneurs réagissent. Le chapitre « Mon héros » explique comment.'],
        ['relation', 'Les relations', 'de −100 à +100', 2, 'Chaque seigneur et chaque notable a un avis sur toi. Aide-les, relâche-les, vote comme eux : tout devient plus facile, du recrutement au mariage.'],
        ['persuasion', 'La persuasion', 'convaincre en parlant', 2, 'Pour un mariage ou pour rallier un seigneur, tu réponds à plusieurs doutes. Chaque réponse montre ses chances de réussite. Choisis celle qui va avec son caractère.'],
        ['renommee', 'La renommée et le rang de clan', 'ce qui débloque le reste', 2, 'Batailles, tournois et quêtes te rendent célèbre. Chaque rang de clan donne plus de soldats, de compagnons, d\'ateliers et de possibilités.'],
        ['compagnons', 'Les compagnons', 'engagés à la taverne', 2, 'Ce sont des héros comme toi. Ils peuvent avoir un rôle, diriger une ville, mener un groupe, une caravane ou une ruelle, et résoudre des quêtes à ta place.']
      ]),
      plan('x-trois', '3. L\'argent et les terres', 'Ce qui travaille pour toi.', [
        ['marche', 'Les prix du marché', 'l\'offre et la demande', 2, 'Une ville paie cher ce qui lui manque. Chaque achat fait monter le prix, chaque vente le fait baisser. Vert, c\'est une bonne affaire pour acheter. Rouge, c\'est cher.'],
        ['ateliers', 'Les ateliers', 'un revenu en ville', 2, 'Tu achètes un atelier à un artisan ou à un marchand. Il transforme des matières premières en produits. L\'outil du chapitre « La richesse » t\'aide à choisir.'],
        ['caravanes', 'Les caravanes', 'un compagnon qui commerce', 2, 'Elles voyagent seules de ville en ville et te reversent leurs bénéfices. Le plan « Je veux une caravane » est dans « La richesse ».'],
        ['forge', 'La forge', 'fabriquer et vendre des armes', 2, 'Tu fonds des armes, tu raffines du métal, tu assembles des pièces. Chaque héros a sa propre endurance de forge, qui revient quand tu te reposes en ville.'],
        ['fief', 'Les fiefs', 'villes, châteaux et villages', 2, 'Une ville ou un château vient avec ses villages. Tu touches des impôts, mais il faut nourrir, défendre et calmer la population.'],
        ['gouverneur', 'Le gouverneur', 'un héros qui reste sur place', 2, 'Un compagnon ou un proche apporte ses atouts à la ville. Pendant ce temps, il ne voyage pas avec toi.'],
        ['chiffres', 'Les six chiffres d\'une ville', 'à regarder dans cet ordre', 1, 'Loyauté, nourriture, sécurité, prospérité, milice et garnison. Ouvre le détail de chaque chiffre : le jeu montre tout ce qui le fait monter ou descendre.'],
        ['notables', 'Les notables', 'les vrais chefs locaux', 2, 'Marchands, artisans, propriétaires terriens, chefs de village et chefs de bande. Ils donnent des quêtes et des recrues. Certains peuvent soutenir ton clan et te donner de l\'influence.'],
        ['prisonniers', 'Les prisonniers', 'vendre, recruter ou donner', 2, 'Vends-les au négociant de rançons à la taverne, mets-les dans un donjon, ou recrute-les quand ils acceptent. Un seigneur vaut bien plus qu\'un soldat.'],
        ['milice', 'La milice', 'des défenseurs gratuits', 2, 'Elle se forme toute seule dans tes villes, châteaux et villages. Elle défend, sans solde. Mais dans une ville à la loyauté trop basse, c\'est elle qui se révolte.']
      ]),
      plan('x-quatre', '4. Les royaumes et la guerre', 'Le grand jeu politique.', [
        ['mercenaire', 'Mercenaire', 'se battre pour de l\'argent', 2, 'À partir du rang de clan 1, tu loues ta troupe à un royaume. Tu es payé selon l\'influence gagnée, et tu peux arrêter.'],
        ['vassal', 'Vassal', 'servir un roi', 2, 'À partir du rang de clan 2, tu prêtes serment. Tu peux recevoir des terres et voter, mais tu suis les guerres du royaume.'],
        ['influence', 'L\'influence', 'la monnaie des nobles', 2, 'Tu la gagnes surtout au combat. Tu la dépenses pour voter, proposer une loi ou appeler une armée.'],
        ['armee', 'Les armées', 'plusieurs groupes ensemble', 2, 'Un vassal ou un roi peut réunir d\'autres seigneurs. La cohésion baisse chaque jour : à zéro, l\'armée se sépare. De l\'influence la fait remonter.'],
        ['siege', 'Les sièges', 'prendre une place forte', 2, 'Tu montes un camp, tu construis des machines, puis tu donnes l\'assaut. Tu peux aussi attendre que la nourriture manque.'],
        ['votes', 'Les lois et les votes', 'des règles pour tout le royaume', 2, 'Lois, guerres, paix, partage des terres : tout se vote avec de l\'influence. Le roi peut imposer son choix, mais cela lui coûte cher.'],
        ['alliances', 'Alliances et accords commerciaux', 'depuis la version 1.3', 1, 'Un royaume peut avoir deux alliances et deux accords commerciaux à la fois. Ils durent un an. Un allié peut être appelé à la guerre.'],
        ['tribut', 'La paix et le tribut', 'payer pour s\'arrêter', 2, 'Le camp qui perd paie souvent une somme chaque jour. Mieux vaut parfois un petit tribut qu\'une guerre sur deux fronts.'],
        ['famille', 'Le mariage et les enfants', 'ton clan te survit', 2, 'Tu peux te marier et avoir des enfants, qui deviennent des héros à 18 ans. Ton personnage vieillit, puis un héritier prend la suite.'],
        ['roi', 'Fonder un royaume', 'le sommet', 2, 'Il faut le rang de clan 4, une ville ou un château, cent hommes et ton indépendance. Tout est dans le chapitre « Mon royaume ».'],
        ['retraite', 'La retraite', 'une vraie fin', 1, 'Au mont Érithrys, dans le sud-ouest de l\'Empire, ton héros peut se retirer. Un héritier continue la partie. Sans héritier, elle se termine.']
      ])
    ],
    savoirs: [
      su('Les sept cultures', 2, 'Empire, Vlandie, Battanie, Sturgie, Aseraï et Khuzaïts, plus les Nordiques avec War Sails. L\'Empire est coupé en trois royaumes qui se font la guerre.'),
      su('Les factions mineures', 1, 'Ces groupes n\'ont pas de royaume. Ce sont des mercenaires, des confréries ou des nomades. Ils se louent aux rois, et certains ont des troupes uniques.'),
      su('Les jours et les saisons', 1, 'Une année compte 84 jours, soit quatre saisons de 21 jours. L\'hiver, la neige ralentit tout le monde.'),
      su('La difficulté se règle', 1, 'Dans les options de la partie, tu peux changer les dégâts reçus, la vitesse de recrutement ou le risque de mort des héros. Rien ne t\'oblige à tout mettre au plus dur.'),
      su('Des événements au hasard', 1, 'Depuis la version 1.3, une petite histoire apparaît parfois avec plusieurs choix. Tes réponses changent tes traits, ton argent ou ta troupe.'),
      su('Le mode rapide', 1, 'Quand ton jeu le propose, il raccourcit l\'année à 24 jours et fait monter les compétences trois fois plus vite. Il se choisit au début de la partie.')
    ],
    sources: [notes.db, notes.p13, notes.p15] };

  const combat = { id: 'combat', nom: 'Le combat', titre: 'Gagner mes combats', teinte: 'garance', image: 'combat', texte: 'Se battre à pied, à cheval et à distance, donner des ordres à la manette et choisir ses étendards.',
    plans: [
      plan('c-duel', 'Je me bats mieux', 'Entraîne-toi à l\'arène : on n\'y meurt jamais.', [
        ['sens', 'Attaque dans quatre directions', 'surprendre', 2, 'Haut, bas, gauche, droite. La direction dépend du mouvement du stick juste avant le coup. Change souvent, sinon l\'ennemi pare tout.'],
        ['parade', 'Pare dans le bon sens', 'aucun dégât', 2, 'Sans bouclier, il faut parer du même côté que l\'attaque. Avec un bouclier, c\'est plus simple, mais il finit par casser.'],
        ['feinte', 'Commence un coup, puis annule-le', 'ouvrir sa garde', 1, 'Prépare une attaque d\'un côté, bloque pour l\'annuler, puis frappe de l\'autre. Contre un seigneur, c\'est très efficace.'],
        ['pied', 'Donne un coup de pied ou de bouclier', 'casser une défense', 1, 'Si l\'ennemi reste caché derrière son bouclier, un coup de tout près le déséquilibre. Frappe juste après.'],
        ['vitesse', 'Avance en frappant', 'plus de dégâts', 2, 'Les dégâts dépendent de la vitesse. Avance au moment du coup, et recule quand l\'autre attaque.'],
        ['arme', 'Adapte ton arme à l\'armure', 'un coup qui compte', 1, 'Tranchant contre les hommes peu protégés, perforant ou contondant contre le métal. Une hache casse les boucliers plus vite.']
      ]),
      plan('c-cheval', 'Je me bats à cheval ou à l\'arc', 'La vitesse fait presque tout.', [
        ['lance', 'Cale ta lance pour charger', 'un seul coup suffit', 2, 'Avec une lance qui le permet, prends assez de vitesse et garde-la pointée. Vise la poitrine, pas le bouclier.'],
        ['passage', 'Frappe en passant, puis éloigne-toi', 'rester en vie', 2, 'Ne t\'arrête jamais au milieu des fantassins. Un cavalier immobile est vite encerclé.'],
        ['pique', 'Évite les lances', 'ton cheval', 2, 'Une lance de face arrête net ta monture. Passe par le côté ou par l\'arrière.'],
        ['viser', 'Tire dès que le viseur est serré', 'plus précis', 1, 'À l\'arc, si tu gardes la corde tendue trop longtemps, la visée s\'élargit de nouveau. L\'arbalète reste prête, mais elle est lente à recharger.'],
        ['tete', 'Vise la tête', 'beaucoup de dégâts', 2, 'C\'est vrai pour toutes les armes à distance. Sur une cible qui bouge, vise un peu devant elle.'],
        ['cheval', 'Choisis ta monture', 'selon ton style', 1, 'Une monture rapide et souple pour l\'archer, une monture lourde et solide pour la lance. Plus elle est bonne, plus elle demande d\'Équitation.']
      ]),
      plan('c-ordres', 'Je donne des ordres', 'Une armée commandée perd bien moins d\'hommes.', [
        ['place', 'Place tes troupes avant le combat', 'bien commencer', 2, 'Quand le jeu te laisse les déployer, mets l\'infanterie devant, les tireurs derrière ou sur une hauteur, et la cavalerie sur les côtés.'],
        ['menu', 'Garde LB appuyé pour ouvrir les ordres', 'le menu des ordres', 1, 'Avec LB appuyé, la croix directionnelle choisit la formation : infanterie, archers, cavalerie. Vérifie dans les options, car les touches peuvent changer.'],
        ['tenir', 'Apprends quatre ordres d\'abord', 'l\'essentiel', 0, 'Tenir la position, suivre, avancer et charger. Avec ces quatre-là, tu gagnes déjà la plupart des batailles.'],
        ['forme', 'Choisis la bonne formation', 'moins de pertes', 2, 'Mur de boucliers contre les flèches, ordre lâche pour les archers, carré ou cercle contre les cavaliers, pointe pour la cavalerie qui charge.'],
        ['feu', 'Garde les flèches pour le bon moment', 'des munitions', 1, 'Tu peux interdire de tirer, puis l\'autoriser quand l\'ennemi est proche. Les tireurs n\'ont pas de flèches à l\'infini.'],
        ['capitaine', 'Donne un capitaine à chaque formation', 'des bonus cachés', 2, 'Un compagnon capitaine apporte ses atouts à sa formation. Mets un bon archer avec les archers, et un cavalier avec la cavalerie.'],
        ['deleguer', 'Laisse un sergent commander', 'si tu préfères te battre', 1, 'Tu peux confier une formation, ou toute l\'armée, à l\'ordinateur. Il se débrouille bien, mais il prend plus de risques que toi.']
      ]),
      plan('c-etendards', 'J\'utilise les étendards', 'Un bonus que beaucoup de joueurs oublient.', [
        ['trouver', 'Récupère-en après les batailles', 'jusqu\'à une chance sur deux', 1, 'Les seigneurs battus en laissent souvent un. Les chefs de clan et les rois donnent les meilleurs, mais plus rarement.'],
        ['equiper', 'Équipe-le sur un compagnon', 'sous ses armes', 2, 'L\'étendard a son propre emplacement dans l\'inventaire, près des armes. Il y en a trois niveaux.'],
        ['nommer', 'Nomme ce compagnon capitaine', 'sinon il ne sert à rien', 2, 'Le bonus ne marche que si le héros est capitaine d\'une formation. Un soldat le porte alors au combat. S\'il tombe, un autre peut le ramasser.'],
        ['assortir', 'Donne le bon étendard à la bonne formation', 'de 5 à 30 %', 1, 'Dégâts au corps à corps pour l\'infanterie, dégâts à distance pour les archers, dégâts de charge pour la cavalerie. Pour un mur de boucliers, choisis la protection contre les flèches.']
      ])
    ],
    savoirs: [
      su('Se battre ou envoyer les troupes', 1, 'Tu peux laisser le jeu calculer le combat. C\'est rapide contre de petits groupes. Pour une vraie bataille, commande toi-même : tu perdras souvent moins d\'hommes.'),
      su('S\'échapper a un prix', 1, 'Si tu es rattrapé, tu peux parfois sacrifier des soldats pour fuir. Ta réputation de bravoure baisse. Une bonne Tactique réduit les pertes.'),
      su('Quand tu tombes', 1, 'Tes hommes continuent sans toi. Depuis la version 1.3, tu peux prendre la place d\'un de tes soldats et finir le combat.'),
      su('Se baisser aide', 1, 'Depuis la version 1.3, tu peux tirer et recharger accroupi avec un arc court, une arbalète légère ou une arme de lancer. Tu es alors plus difficile à toucher.'),
      su('Où les étendards ne servent pas', 1, 'Ils ne donnent rien dans les repaires, à l\'arène, en tournoi, ni en mer avec War Sails.'),
      su('Entraîne-toi sans risque', 1, 'Le maître de l\'arène propose un entraînement avec de petites récompenses si tu bats assez d\'adversaires. Parfait pour apprendre à parer.')
    ],
    sources: [['Gamer of Passion, étendards', GOP + 'banners/'], ['Gamer of Passion, montures', GOP + 'best-horses/'], ['Gamer of Passion, tactique', GOP + 'battle-tactics/'], ['Gamer Guides, étendards', 'https://gamerguides.com/mount-and-blade-ii-bannerlord/guide/introduction/useful-gameplay-tips/how-banners-work-in-bannerlord'], ['BisectHosting, commandes à la manette', 'https://www.bisecthosting.com/fr-fr/blog/mount-blade-bannerlord-controls-pc-xbox-playstation-controller-keyboard-mouse'], notes.p13] };

  const quetes = { id: 'quetes', nom: 'Les quêtes', titre: 'Réussir les quêtes', teinte: 'ocre', image: 'quetes', texte: 'La quête principale pas à pas, et les meilleures missions des villes, des villages et des seigneurs.',
    plans: [
      plan('q-histoire', 'Je fais la quête principale', 'Seulement en mode Histoire. Tu as vingt ans pour la première partie.', [
        ['dix', 'Parle à dix nobles de la folie de Néretzès', 'le début de l\'histoire', 1, 'Demande à n\'importe quel seigneur ce qu\'il sait. Le jeu te donne alors une liste. L\'encyclopédie montre où chacun a été vu.'],
        ['clan', 'Fais grandir ton clan', '25 de renommée', 1, 'Réunis en même temps 2 000 deniers, 25 hommes, 50 de renommée et un compagnon. Cela ouvre la suite avec ta famille.'],
        ['famille', 'Va sauver ta famille', 'sans limite de temps', 1, 'Radagos te mène au repaire où elle est retenue. Prépare une dizaine de bons combattants. À la fin, tu décides de son sort.'],
        ['mentors', 'Rencontre Istiana et Arzagos', 'deux morceaux de bannière', 1, 'Istiana veut réunir l\'Empire. Arzagos veut le détruire. Chacun t\'envoie vider un repaire. En cas d\'échec, tu peux réessayer après douze heures.'],
        ['banniere', 'Assemble la Bannière du Dragon', 'trois morceaux', 1, 'Elle se forme toute seule quand tu as les trois. Au combat, c\'est un étendard utile contre les cavaliers.'],
        ['camp', 'Choisis ton camp quand tu es prêt', 'le vrai tournant', 1, 'Tu peux soutenir un roi déjà en place, ou créer ton propre royaume. Pour le créer, il faut le rang de clan 4, une place forte et cent hommes.'],
        ['complot', 'Freine le complot', 'du temps gagné', 1, 'Un complot grandit pendant environ un an, puis une grande guerre éclate. Chaque petite mission réussie contre lui le ralentit.'],
        ['fin', 'Gagne la grande guerre', 'la fin de l\'histoire', 1, 'Avec Istiana, tu affrontes les trois plus forts royaumes hors de l\'Empire. Avec Arzagos, tous les royaumes impériaux qui restent. Ensuite, la partie continue librement.']
      ]),
      plan('q-petites', 'Je choisis de bonnes missions', 'Un point d\'exclamation bleu signale quelqu\'un qui a besoin d\'aide.', [
        ['repaire', '« Base de bandits »', 'or, relation et sécurité', 1, 'Vide un repaire près d\'un village. Tu gagnes la prime, le butin et l\'amitié des notables. Une des meilleures missions du début.'],
        ['deserteurs', '« Extorsion par des déserteurs »', 'or et relation', 1, 'Un village est menacé. Ces adversaires sont de vrais soldats : viens avec des hommes déjà entraînés.'],
        ['troupeau', '« Livrer le troupeau »', 'facile', 1, 'Tu conduis des bêtes jusqu\'à une ville. Le troupeau te ralentit, alors évite les bandits rapides.'],
        ['entrainer', '« Entraîner des troupes »', 'or', 1, 'On te prête des recrues à faire progresser. Envoie-les contre de petits groupes de pillards, et ne les perds pas.'],
        ['bras', '« Un propriétaire terrien a besoin de travailleurs »', 'mieux payé qu\'à la taverne', 1, 'Il achète tes prisonniers bandits. Garde donc quelques pillards au lieu de tout vendre.'],
        ['armes', '« Un chef de bande a besoin d\'armes »', 'or', 1, 'Regarde le type et le nombre demandés. Le butin des batailles ou la forge suffisent souvent.'],
        ['braconniers', '« Armée de braconniers »', 'or et combat', 1, 'Ils tirent bien à l\'arc. Avance avec des boucliers, ou essaie de les convaincre de partir.'],
        ['escorte', '« Escorter la caravane marchande »', 'long, mais bien payé', 1, 'Reste collé à la caravane de ville en ville. Prends-la seulement si tu n\'as rien de pressé.']
      ]),
      plan('q-methode', 'Je m\'y prends bien', 'Trois minutes de lecture évitent bien des échecs.', [
        ['delai', 'Lis le délai et la distance', 'aucune mission ratée', 0, 'Une mission ratée fait baisser ta relation et parfois ton honneur. Si c\'est trop loin, refuse simplement.'],
        ['envoyer', 'Envoie un compagnon à ta place', 'deux choses à la fois', 2, 'Beaucoup de missions proposent cette solution. Il faut lui prêter quelques soldats et attendre. Il gagne aussi de l\'expérience.'],
        ['regrouper', 'Prends plusieurs missions dans le même coin', 'moins de voyage', 0, 'Fais le tour de deux ou trois villages voisins, puis règle tout en une seule boucle.'],
        ['honneur', 'Méfie-toi des missions louches', 'ton honneur', 1, 'Les chefs de bande proposent parfois des choses illégales. Cela paie, mais ta criminalité peut monter dans ce royaume.'],
        ['fidele', 'Aide surtout chez toi', 'des villes plus calmes', 2, 'Dans tes propres villes, une mission réglée enlève un problème qui pèse sur la loyauté ou la sécurité.']
      ])
    ],
    savoirs: [
      su('Rien ne t\'oblige à faire l\'histoire', 1, 'Si les vingt ans passent, la quête échoue, mais la partie continue sans punition. Tu gardes la bannière si elle est déjà assemblée.'),
      su('Le Bac à sable n\'a pas de quête principale', 2, 'Les missions des notables et des seigneurs y sont quand même toutes présentes.'),
      su('Les seigneurs aussi ont besoin d\'aide', 1, 'Un noble peut te demander un tuteur, des provisions pour son armée ou d\'observer une garnison ennemie. Ces missions sont parfaites pour préparer une alliance ou un mariage.'),
      su('Un problème non réglé fait des dégâts', 1, 'Un village envahi de bandits produit moins, et une ville avec des soucis perd en loyauté ou en sécurité. Aider les autres t\'aide donc aussi.')
    ],
    sources: [['Gamer of Passion, quête principale', GOP + 'main-quest/'], ['Seven Swords, missions', 'https://sevenswords.uk/bannerlords-best-quests-rewards/'], ['BannerlordDB, noms français des quêtes', DB + 'quest'], ['Millenium, les dix nobles', 'https://www.millenium.org/guide/363348.html']] };

  const rues = { id: 'rues', nom: 'La vie en ville', titre: 'Profiter des villes', teinte: 'guede', image: 'rues', texte: 'Taverne, arène, ruelles, criminalité et infiltration : tout ce qu\'on peut faire derrière les murs.',
    plans: [
      plan('u-visite', 'Je fais le tour d\'une ville', 'Une bonne habitude à chaque arrêt.', [
        ['marche', 'Commence par le marché', 'vendre et acheter', 2, 'Vends le butin, puis remplis tes réserves de nourriture. Si la ville n\'a plus d\'argent, garde le reste pour la suivante.'],
        ['taverne', 'Passe à la taverne', 'compagnons et rançons', 2, 'Tu y trouves des compagnons à engager, des mercenaires, le négociant de rançons et des joueurs de jeux de plateau.'],
        ['arene', 'Regarde l\'arène', 'un tournoi ?', 2, 'Le maître de l\'arène dit où se trouvent les tournois. Tu peux aussi t\'y entraîner ou refaire tes choix d\'atouts.'],
        ['notables', 'Parle aux notables', 'recrues et missions', 2, 'Leurs portraits sont en haut de l\'écran. Tu peux leur parler sans marcher dans la ville.'],
        ['forge', 'Utilise la forge', 'si tu as de l\'endurance', 1, 'Fonds quelques armes ou honore une commande. Change de héros pour utiliser aussi l\'endurance de tes compagnons.'],
        ['donjon', 'Va au donjon du seigneur', 'des nobles à rencontrer', 1, 'Quand un seigneur est là, tu peux lui parler, chercher un mariage ou obtenir une mission. Si tu n\'es pas assez connu, le garde demande parfois un pot-de-vin.']
      ]),
      plan('u-ruelle', 'Je prends une ruelle', 'Un petit revenu, et de la Roublardise.', [
        ['homme', 'Choisis un compagnon rusé', '30 en Roublardise', 1, 'C\'est lui qui tiendra la ruelle. Il restera sur place et ne voyagera plus avec toi.'],
        ['entrer', 'Promène-toi dans la ville', 'trouver la bande', 1, 'Les ruelles tenues par des bandes apparaissent dans la ville. Approche-toi et provoque le chef. Tu te bats avec ta tenue de ville, alors choisis-la bien.'],
        ['garder', 'Garde la ruelle après la victoire', 'revenu chaque jour', 1, 'Tu peux la rendre à la ville, ce qui plaît aux habitants, ou la garder. Laisse alors 5 à 10 soldats.'],
        ['defendre', 'Reviens quand elle est attaquée', 'sinon tu la perds', 1, 'Une bande rivale peut attaquer. Un message te prévient et te laisse un délai pour venir te battre.'],
        ['compter', 'Compare avec un atelier', 'environ 35 à 110 par jour', 1, 'Le revenu suit la prospérité de la ville. C\'est peu, mais cela ne coûte rien au départ. Une seule ruelle par ville.']
      ]),
      plan('u-crime', 'J\'ai des ennuis avec un royaume', 'La criminalité va de 0 à 100, royaume par royaume.', [
        ['voir', 'Regarde ton niveau de criminalité', 'savoir où tu en es', 1, 'Il apparaît quand tu arrives dans une ville du royaume. Voler, forcer des villageois ou attaquer une caravane en paix le fait monter.'],
        ['trente', 'Reste sous 30', 'pouvoir entrer en ville', 1, 'À 30 ou plus, les villes d\'un royaume neutre te ferment leurs portes. Si tu es pris à l\'intérieur, tu risques l\'amende, les coups ou la prison.'],
        ['soixante', 'N\'atteins jamais 60', 'éviter la guerre', 1, 'Si tu es indépendant, le royaume te déclare hors-la-loi et te fait la guerre. Il faudra ensuite négocier une paix.'],
        ['payer', 'Paie ta dette ou attends', 'elle redescend', 1, 'Le chiffre baisse un peu chaque jour. Tu peux aussi te rendre aux autorités et payer une amende.'],
        ['vassal', 'Attention si tu es vassal', 'l\'influence', 1, 'Tu peux toujours entrer, mais tu perds chaque jour de l\'influence, jusqu\'à la moitié de ton niveau de criminalité.']
      ]),
      plan('u-cacher', 'J\'entre sans être vu', 'Pour visiter une ville ennemie. Refait dans la version 1.3.', [
        ['contact', 'Prépare un contact sur place', 'obligatoire depuis la 1.3', 1, 'Pour te déguiser dans une ville ennemie, il faut d\'abord trouver quelqu\'un qui t\'aide.'],
        ['tenue', 'Mets une tenue discrète et sombre', 'être moins visible', 1, 'Dans l\'inventaire, il existe une tenue faite pour l\'infiltration. Les pièces noircies cachent le mieux.'],
        ['nuit', 'Agis la nuit', 'loin des torches', 1, 'La lumière te trahit. Reste dans l\'ombre, baisse-toi et marche dans les hautes herbes.'],
        ['bruit', 'Lance un objet pour distraire un garde', 'un chemin libre', 1, 'Un caillou lancé attire son attention. Il passe de calme à prudent, puis te cherche, puis donne l\'alerte.'],
        ['liberer', 'Libère un prisonnier', '+15 de relation', 1, 'Tu peux tenter de faire évader un seigneur d\'un donjon. Prépare une bonne arme : la sortie est la partie la plus dure.']
      ])
    ],
    savoirs: [
      su('Les jeux de plateau', 1, 'Dans les tavernes et chez les seigneurs, on peut jouer à des jeux anciens, différents selon la culture. On gagne quelques deniers ou l\'estime d\'un noble.'),
      su('Le village n\'est pas qu\'un marché', 2, 'Tu peux y acheter de la nourriture et des bêtes, recruter et trouver des missions. Le piller rapporte sur le moment, mais détruit ta réputation et souvent la paix.'),
      su('Parler à distance', 1, 'Depuis la version 1.3, à partir du rang de clan 3, tu peux demander à parler à un noble enfermé dans une place ennemie que tu vois.'),
      su('Un petit coup de pouce au bon moment', 1, 'Les gardes acceptent un pot-de-vin pour te laisser entrer chez un seigneur. Cela fait aussi un peu progresser la Roublardise.')
    ],
    sources: [['Gamer of Passion, gagner de l\'argent', GOP + 'make-money/'], ['BannerlordDB, crimes', DB + 'concept/crime'], ['Guided.news, ruelles et retraite', 'https://guided.news/en/news/mount-blade-2-bannerlord-update-1-10-allyway-gangs-retirement/'], ['Gamepressure, criminalité', 'https://www.gamepressure.com/newsroom/bannerlord-criminal-rating-explained-how-to-get-rid-of-it/z24f71'], notes.p13] };

  /* ---------- Ajouts aux chapitres existants ---------- */
  const or = trouver('or');
  or.plans.splice(1, 0,
    plan('o-caravane', 'Je veux une caravane', 'De zéro jusqu\'aux premiers bénéfices.', [
      ['argent', 'Réunis 20 000 deniers', '15 000, plus une réserve', 2, 'La caravane simple coûte 15 000 deniers. Garde le reste pour payer tes soldats, car elle ne rapporte rien les premiers jours. Avec la culture aseraï, elle coûte 30 % de moins.'],
      ['chef', 'Prends un compagnon libre', 'obligatoire', 2, 'Il doit voyager avec toi à ce moment-là. Un proche adulte convient aussi. Choisis le meilleur en Commerce, puis en Reconnaissance, pour qu\'il évite les bandits.'],
      ['equiper', 'Donne-lui une bonne armure et un cheval', 'il survivra mieux', 0, 'Fais-le avant de partir : ensuite, il ne sera plus dans ton groupe. Reprends aussi les objets que tu veux garder.'],
      ['ville', 'Choisis une grande ville calme', 'des routes sûres', 1, 'Au centre de la carte, loin des guerres, avec d\'autres villes tout autour. La caravane trouve ainsi beaucoup d\'acheteurs.'],
      ['parler', 'Parle à un marchand ou à un artisan', 'le bon choix de dialogue', 2, 'Son portrait est en haut de l\'écran quand tu es en ville. Dis-lui que tu veux former une caravane dans cette ville. Un chef de bande ne le propose pas.'],
      ['gardes', 'Choisis l\'escorte', '15 000 ou 22 500', 1, 'La version chère a plus de gardes et de meilleurs soldats. Elle vaut le coup si la région est dangereuse. Sinon, prends la simple.'],
      ['nommer', 'Confirme le compagnon', 'elle part aussitôt', 2, 'Elle apparaît sur la carte et commerce toute seule. Tu n\'as plus rien à faire.'],
      ['suivre', 'Regarde tes gains dans l\'écran du clan', 'partie finances', 1, 'Chaque jour, elle te verse un dixième de ce qui dépasse 10 000 deniers dans sa caisse. La première semaine affiche souvent une perte. C\'est normal : elle achète ses marchandises.'],
      ['proteger', 'Garde la paix autour d\'elle', 'la vraie menace', 2, 'Des bandits seuls l\'attaquent rarement. Le danger, ce sont les seigneurs ennemis. Si tu rejoins un royaume en guerre, elle devient une cible.'],
      ['regler', 'Change sa ville ou ses routes', 'depuis la version 1.3', 1, 'Rattrape-la sur la carte et parle à son chef. Tu peux changer sa ville d\'attache et lui interdire certains royaumes.']
    ]));
  or.savoirs.unshift(
    su('Et si ma caravane est détruite ?', 1, 'Tu perds l\'argent investi. Son chef est souvent capturé ou s\'enfuit, puis tu peux le retrouver. L\'atout « Polices d\'assurance », à 175 en Commerce, te rembourse 5 000 deniers.'),
    su('Combien de caravanes ?', 1, 'Chacune occupe un compagnon. C\'est donc ton nombre de compagnons qui te limite. Commence par une, puis ajoute la deuxième quand la première est remboursée.'),
    su('Pourquoi ma caravane me coûte de l\'argent', 1, 'Si sa caisse descend sous 5 000 deniers, ton clan la remplit automatiquement. Si cela dure, la région est sans doute en guerre : change sa ville d\'attache.'),
    su('Une caravane ou un atelier ?', 0, 'La caravane rapporte souvent plus, mais elle peut disparaître et elle occupe un compagnon. L\'atelier est plus tranquille, mais il est saisi en cas de guerre avec la ville. Le mieux est d\'avoir un peu des deux.'));
  or.sources.push(['BannerlordDB, caravanes', DB + 'concept/caravans'], ['Gamer Guides, investir dans une caravane', 'https://gamerguides.com/mount-and-blade-ii-bannerlord/guide/economy/how-to-make-money/investing-in-a-caravan']);

  trouver('armee').savoirs.push(
    su('Plusieurs groupes dans ton clan', 1, 'Au rang de clan 3, un compagnon ou un proche peut mener son propre groupe. Il recrute seul, mais c\'est toi qui paies. Depuis la 1.5, tu peux lui interdire de piller ou l\'empêcher de rejoindre des armées.'),
    su('Les machines de siège', 1, 'Pour entrer : échelles, bélier et tours de siège. Pour casser les murs : trébuchet, catapulte et onagre. La baliste vise surtout les défenseurs et leurs machines. Les versions « de feu » font plus de dégâts.'),
    su('Les déserteurs', 1, 'Depuis la version 1.3, des soldats en fuite forment des bandes après les grandes batailles. Ils sont bien plus forts que des pillards, mais leur équipement se vend mieux.'),
    su('Attaquer un repaire', 1, 'Tu peux y entrer en secret, donner l\'assaut avec une petite équipe, ou envoyer tes troupes sans toi. La dernière solution prend quelques heures et n\'apprend rien à tes soldats.'),
    su('Rang et armure', 1, 'Un soldat ne change pas d\'équipement avec toi : il a toujours celui de son type. Seuls les héros, toi et tes compagnons, portent ce que tu leur donnes.'));
  trouver('armee').sources.push(notes.p13);
  trouver('fiefs').savoirs.push(
    su('La patrouille du poste de garde', 1, 'Depuis la version 1.3, un poste de garde crée une patrouille gratuite. Elle chasse les bandits et défend les villages. Plus il est haut, meilleurs sont ses soldats.'),
    su('Tous les bâtiments d\'une ville', 2, 'Fortifications, Garnison, Terrains de formation, Entrepôt, Atelier de siège, Bureau des taxes, Place du marché, Quartiers des artisans, Maçon, Système hydraulique, Routes et chemins, Poste de garde et Tribunal. Chacun a trois niveaux.'),
    su('Les activités quand rien ne se construit', 1, 'La ville suit une activité par défaut : « Festival et jeux » pour la loyauté, « Irrigation » pour la nourriture, « Logement » pour la prospérité, « Entraîner la milice » pour la défense. Change selon le problème du moment.'),
    su('Le partage d\'un fief conquis', 2, 'Si tu sers un royaume, une ville prise ne te revient pas toujours. Les clans votent. Avoir de l\'influence et peu de terres t\'aide à l\'obtenir.'),
    su('Obtenir le soutien d\'un notable', 1, 'Un notable qui t\'apprécie peut soutenir ton clan contre une somme payée une seule fois. Il te donne alors un peu d\'influence chaque jour.'));
  trouver('royaume').savoirs.push(
    su('Alliances', 1, 'Depuis la version 1.3, un royaume peut avoir deux alliés. L\'accord dure un an. Un allié appelé en guerre doit rester au moins deux saisons.'),
    su('Accords commerciaux', 1, 'Deux au maximum, pour un an. Ils aident le commerce entre les deux royaumes. Une guerre les annule aussitôt.'),
    su('Les querelles sanglantes', 1, 'Depuis la 1.5, exécuter un noble peut ouvrir une querelle entre deux clans. Chacun tue alors les prisonniers de l\'autre. Pour y mettre fin, passe par un négociant de rançons ou améliore la relation.'),
    su('Convaincre un seigneur de te rejoindre', 1, 'Seul le chef du clan peut décider. Il écoute mieux s\'il n\'aime pas son roi, s\'il a peu de terres ou si son royaume perd. Après un échec, il faut attendre avant de réessayer.'),
    su('Les lois utiles à connaître', 2, 'Pour tes villes : « Effacement des dettes », « Tribuns du peuple », « Magistrats » pour la sécurité. Pour toi, si tu es roi : « Majesté sacrée » et « Garde royal ». À éviter : « Dévaluation de la monnaie », qui fait perdre 1 de loyauté par jour partout.'),
    su('Un royaume peut disparaître', 1, 'S\'il perd sa dernière ville et son dernier château, il est détruit. Ses clans cherchent alors un nouveau roi : c\'est le bon moment pour leur parler.'));
  trouver('royaume').sources.push(['BannerlordDB, lois en français', DB + 'policy'], notes.p13, notes.p15);
  trouver('heros').plans.push(plan('h-caractere', 'Je choisis mon caractère', 'Tes actes te donnent une réputation. Chaque trait a deux avantages et un défaut depuis la 1.5.', [
    ['honneur', 'Honneur : tiens tes promesses', 'loyauté et relations', 2, 'Il monte quand tu termines tes missions sans trahir. Il chute si tu fais exécuter un seigneur. Un gouverneur honnête aide aussi la loyauté de sa ville.'],
    ['bravoure', 'Bravoure : gagne des combats difficiles', 'plus de renommée', 2, 'Attaque quand tu es un peu moins fort que l\'ennemi, et gagne. Sacrifier des soldats pour fuir la fait baisser.'],
    ['pitie', 'Pitié : protège les faibles', 'plus de prisonniers', 2, 'Défends les villageois et les caravanes, et ne pille pas. Le trait inverse rapporte plus de butin, mais tout le monde te déteste.'],
    ['generosite', 'Générosité : nourris bien tes hommes', 'plus de moral', 1, 'Une nourriture variée et des soldats heureux la font monter. En échange, ta troupe mange un peu plus.'],
    ['manipulation', 'Manipulation : réfléchis à long terme', 'des ateliers plus rentables', 1, 'Relâche des seigneurs et convaincs-les par la parole. Les ateliers rapportent jusqu\'à 20 % de plus, mais les nouveaux notables se méfient un peu.']
  ]));
  trouver('heros').savoirs.push(
    su('Des atouts qui agrandissent ta troupe', 1, '« Autorité » et « Esprit inspirant » en Commandement, « Chef de horde » en Tactique, « Stature imposante » en Athlétisme, « Joyeux compagnons » en Arc et « Éclaireurs montés » en Reconnaissance. Chacun ajoute 5 à 10 hommes.'),
    su('Des atouts qui font économiser', 1, '« Économe », à 25 en Intendance, rend les recrues 15 % moins chères. « Promesse de paiement », à 100, baisse d\'un quart le coût des compagnons.'),
    su('Un atout marche seulement au bon poste', 1, 'Un bonus de gouverneur ne t\'aide pas si tu n\'es pas gouverneur. Un bonus de capitaine ne marche que pour la formation dirigée. Regarde le petit titre au-dessus de chaque effet.'),
    su('Les plus beaux chevaux se gagnent', 1, 'Beaucoup de chevaux nobles ne s\'achètent pas : ce sont des lots de tournoi. Plus il y a de héros inscrits, meilleur est le lot. Viens donc avec tes compagnons.'));
  trouver('heros').sources.push(['Gamer of Passion, montures', GOP + 'best-horses/'], ['BannerlordDB, atouts en français', DB + 'perk'], notes.p15);
  trouver('mer').savoirs.push(
    su('Le bac entre deux villages', 1, 'Dans les dernières versions, certains villages côtiers proposent un bac. Il faut 50 hommes au maximum, ne pas être dans une armée et payer le passage. Pas besoin de navire.'),
    su('Laisser ses navires au port', 1, 'Tu peux les amarrer dans une ville neutre ou alliée. Si cette ville entre en guerre contre toi, ils y restent bloqués jusqu\'à la paix.'),
    su('Couper les cordes', 1, 'Depuis la 1.5, tu peux détruire les cordes d\'abordage. Fais-le vite, avant que l\'ennemi pose sa passerelle.'),
    su('Les trois compétences navales', 2, 'Marin pour se battre sur le pont, Maître d\'équipage pour l\'équipage et l\'entretien, Commandant pour la vitesse et la conduite de la flotte.'));
  trouver('mer').sources.push(['BannerlordDB, navires en français', DB + 'warsails/ship'], notes.p15);
  trouver('secrets').savoirs.push(
    su('Fouille les champs de bataille', 1, 'Depuis la 1.5, les lieux de bataille et les épaves restent un moment sur la carte. En les fouillant, tu trouves de l\'argent, des blessés à recruter et parfois la carte d\'un repaire.'),
    su('Deux joueurs, le même monde', 1, 'Depuis la 1.5, le Bac à sable avancé donne un code de départ. Si un ami utilise le même code et les mêmes options, vous commencez dans la même Calradia.'),
    su('Des débuts différents', 1, 'Toujours dans les options avancées, tu peux commencer roi, vassal, mercenaire, marchand, hors-la-loi ou mendiant. Certains débuts se débloquent en jouant.'));
  trouver('secrets').sources.push(notes.p15);

  const place = (apres, c) => CH.splice(CH.findIndex(x => x.id === apres) + 1, 0, c);
  place('debut', mecanismes); place('or', combat); place('royaume', quetes); place('fiefs', rues);
})();
