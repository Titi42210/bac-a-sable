// Les huit autres chapitres. Même format que la loyauté : plans à cocher, puis choses à savoir.
// Une étape : [id, titre, gain, fiabilité, texte, gestes]. Les gestes, facultatifs, disent quoi faire menu par menu. Les id ne doivent jamais changer : ils gardent les sceaux.
(function () {
  const plan = (id, nom, but, etapes) => ({ id, nom, but, etapes: etapes.map(([i, t, gain, f, d, m]) => ({ id: i, t, gain, f, d, m })) });
  const su = (t, f, d) => ({ t, f, d });
  const GOP = 'https://gamerofpassion.com/bannerlord-';
  window.ECRIRE = { plan, su, GOP };
  window.CHAPITRES = [
    { id: 'debut', nom: 'Bien débuter', titre: 'Bien lancer ma partie', teinte: 'guede', image: 'debut', texte: 'Créer son personnage, réussir ses premières heures et éviter les erreurs qui coûtent cher.',
      plans: [
        plan('d-perso', 'Je crée mon personnage', 'Un héros utile dès le premier jour, et encore dans vingt ans.', [
          ['mode', 'Choisis Histoire ou Bac à sable', 'le cadre de la partie', 1, 'Le mode Histoire donne un peu plus de points au départ et une quête principale qui dure une vingtaine d\'années dans le jeu. Le Bac à sable te laisse libre tout de suite et te laisse choisir ton âge de départ.'],
          ['culture', 'Prends la culture qui sert ton plan', 'un bonus permanent', 1, 'Khuzaïts pour une armée à cheval, Aseraï pour les caravanes, Empire pour l\'influence et les garnisons, Vlandie pour les contrats de mercenaire, Battanie pour les forêts, Sturgie pour lever des armées, Nordiques pour les bateaux.'],
          ['ville', 'Pense déjà à ta première ville', 'évite −3 de loyauté par jour', 2, 'La culture choisie devient celle de ton clan. Tes futures villes de la même culture seront bien plus faciles à garder. Choisis donc aussi selon la région où tu veux régner.'],
          ['points', 'Ne disperse pas tes points', 'des atouts plus forts', 0, 'Choisis trois ou quatre compétences et mets-y tes points de concentration. Un point partout donne un héros moyen partout. Va voir le chapitre « Mon héros » pour le calcul.'],
          ['equipe', 'Laisse des rôles aux autres', 'des points économisés', 0, 'Un compagnon peut être ton chirurgien, ton éclaireur, ton intendant ou ton ingénieur. Garde tes propres points pour le combat, le commandement et le charme.']
        ]),
        plan('d-jours', 'Mes premiers jours', 'De 1 000 deniers à une vraie petite bande.', [
          ['recrues', 'Recrute une vingtaine d\'hommes', '20 deniers chacun au départ', 1, 'Fais le tour des villages. Chaque notable propose des recrues, et il en débloque davantage quand il t\'apprécie : 5 de relation ouvre déjà une place de plus.'],
          ['manger', 'Achète au moins trois aliments différents', 'moral stable', 1, 'Vingt hommes mangent une ration par jour. Avec un seul type de nourriture, le moral baisse. À trois, il ne bouge plus. Au-delà, il monte.'],
          ['pillards', 'Attaque les petits groupes de pillards', 'butin et expérience', 2, 'Vise des bandes plus petites que la tienne. Reste à cheval et laisse-les venir sur ta ligne. Le butin vendu paie tes premières améliorations.'],
          ['tournois', 'Gagne des tournois', '3 de renommée et un beau lot', 2, 'C\'est gratuit et tu ne risques rien. Une ville n\'en organise pas tout le temps : passe voir l\'arène à chaque visite. Mise sur toi, jusqu\'à 150 deniers par manche.'],
          ['soigneur', 'Trouve un compagnon chirurgien', 'des hommes sauvés à chaque combat', 1, 'Sans chirurgien, la grande majorité des recrues tombées au combat meurent. Avec 100 en Médecine, un peu plus de la moitié survit. Demande au tavernier où chercher.'],
          ['clan', 'Atteins le rang de clan 1', '50 de renommée', 1, 'Ta troupe passe de 20 à 45 hommes, tu peux engager quatre compagnons et devenir mercenaire. C\'est la première vraie marche.']
        ]),
        plan('d-erreurs', 'Les erreurs à éviter', 'Coche celles que tu as bien en tête.', [
          ['surcharge', 'Ne surcharge pas ta troupe', 'la vitesse', 1, 'Trop de sacs ou trop d\'animaux te ralentissent énormément. Achète des bêtes de bât, mais pas plus d\'un animal en trop par homme.'],
          ['faim', 'Ne tombe jamais à court de nourriture', 'évite −30 de moral', 1, 'La faim fait chuter le moral d\'un coup, puis un peu plus chaque jour. À 10 ou moins, tes hommes désertent.'],
          ['paliers', 'Améliore vite tes soldats', 'aucune expérience perdue', 1, 'L\'expérience qui dépasse une amélioration complète est perdue. Vérifie l\'écran de troupe après chaque combat.'],
          ['vassal', 'Ne jure pas fidélité trop tôt', 'ta liberté', 2, 'Commence comme mercenaire : tu es payé et tu peux partir. Un vassal suit toutes les guerres de son roi, et ses caravanes deviennent des cibles.'],
          ['atelier', 'N\'achète pas d\'atelier n\'importe où', 'évite de tout perdre', 1, 'Si ton camp entre en guerre avec le propriétaire de la ville, ton atelier est saisi sans rien te rendre. Vise un royaume que tu comptes rejoindre.']
        ])
      ],
      savoirs: [
        su('Des chevaux pour les fantassins', 1, 'Un cheval en réserve par homme à pied, et toute la troupe avance 15 % plus vite sur la carte. Une troupe entièrement montée gagne 30 %. La pluie et la neige réduisent ce bonus.'),
        su('La nuit et la forêt ralentissent', 1, 'Compte environ 25 % de vitesse en moins la nuit, 20 % en forêt et 30 % dans un gué. Pour échapper à une armée, contourne les bois. Pour rattraper des bandits, pousse-les dedans.'),
        su('L\'offre de mercenaire est rare', 1, 'Un messager ne vient te proposer un contrat qu\'au rang de clan 1, avec une petite chance chaque jour. Ensuite, c\'est à toi d\'aller parler à un seigneur.'),
        su('Ce que donne chaque rang de clan', 1, 'Rang 1 à 50 de renommée, rang 2 à 150, rang 3 à 350, rang 4 à 900, rang 5 à 2 350 et rang 6 à 6 150. Chaque rang ajoute 25 hommes, un compagnon et un atelier possible. Au rang 3, tu peux avoir une deuxième troupe.'),
        su('La campagne maritime rapporte', 1, 'Avec War Sails en mode Histoire, les quêtes en mer donnent de la renommée, un navire et vingt guerriers nordiques. C\'est un excellent départ.')
      ],
      sources: [['Gamer of Passion, guide du débutant 1.5.7', GOP + 'beginner-guide/'], ['Gamer of Passion, compagnons', GOP + 'companions/'], ['PC Gamer, gagner de l\'argent', 'https://www.pcgamer.com/mount-blade-2-bannerlord-money-make-guide']] },

    { id: 'or', nom: 'La richesse', titre: 'Devenir riche', teinte: 'ocre', image: 'or', outil: 'atelier', texte: 'Commerce, ateliers, caravanes et forge : ce qui rapporte, et à quel moment de la partie.',
      plans: [
        plan('o-debut', 'J\'ai moins de 10 000', 'Gagner sans rien investir.', [
          ['tournoi', 'Vis de tournois', 'un lot de 1 600 à 5 000', 2, 'Garde les objets que tu peux porter et vends le reste. Un cheval gagné se revend mieux qu\'une arme : un peu plus de 40 % de sa valeur, contre un quart à un tiers.'],
          ['repaire', 'Vide les repaires de bandits', 'jusqu\'à 3 000 avec une quête', 1, 'Un chef de village te paie parfois pour ça. En te glissant dedans la nuit, tu trouves en plus une réserve de marchandises.'],
          ['captifs', 'Vends tes prisonniers à la taverne', '5 à 275 par tête', 1, 'Un simple pillard ne vaut que 5 deniers, un cavalier d\'élite 275. Capture des soldats de seigneurs dès que tu en as la force.'],
          ['troc', 'Transporte des marchandises sur ton chemin', 'un petit plus régulier', 1, 'Achète quand le prix est bas, vends quand il est haut. Il faut environ 12 % d\'écart entre les deux villes pour commencer à gagner.'],
          ['solde', 'Surveille la solde', 'la première cause de ruine', 1, 'Un soldat de rang 6 coûte huit fois et demie un soldat de rang 1. Une petite troupe solide vaut mieux qu\'une foule que tu ne peux pas payer. L\'outil du chapitre « Mon armée » fait le compte.']
        ]),
        plan('o-milieu', 'J\'ai de quoi investir', 'Gagner pendant que tu joues.', [
          ['caravane', 'Lance une caravane', '15 000 deniers', 2, 'Il te faut un compagnon doué en Commerce pour la mener. Elle met du temps à rembourser et peut être attaquée, surtout quand ton royaume est en guerre.'],
          ['mercenaire', 'Signe un contrat de mercenaire', 'payé selon ton influence', 2, 'Chaque combat gagné te donne de l\'influence, transformée peu à peu en deniers. Le tarif change beaucoup d\'un royaume à l\'autre : compare avant de signer.'],
          ['atelier', 'Achète un atelier bien placé', 'un revenu chaque jour', 1, 'Choisis une ville entourée de villages qui produisent la matière première. Utilise l\'outil de ce chapitre pour comparer les types d\'ateliers.'],
          ['entrepot', 'Remplis l\'entrepôt de ton atelier', 'matières gratuites', 1, 'Tu peux y déposer du butin ou des matières achetées à bas prix. L\'atelier s\'en sert avant d\'acheter au marché.'],
          ['convoi', 'Avec War Sails, passe au convoi', '30 000 deniers', 1, 'Un convoi marchand part d\'un port et coûte le double d\'une caravane, mais il démarre avec une grosse bourse et n\'a pas de solde à payer en mer.']
        ]),
        plan('o-forge', 'Je veux vivre de la forge', 'Lent au début, puis très rentable.', [
          ['charbon', 'Commence par le charbon', 'expérience facile', 1, 'Transforme du bois dur en charbon. Le premier atout à prendre est celui qui économise le bois : tu en auras toujours besoin.'],
          ['fondre', 'Fonds les armes ramassées', 'des métaux', 2, 'Le butin des bandits contient des dagues et des couteaux qui donnent du fer. Regarde ce que tu récupères avant de valider.'],
          ['pieces', 'Forge plutôt que fondre pour débloquer', 'environ cinq fois plus vite', 1, 'Chaque arme fabriquée fait avancer les nouvelles pièces de ce type. Concentre-toi sur un seul type d\'arme : les progrès ne se partagent pas.'],
          ['curieux', 'Prends l\'atout « Forgeron curieux »', 'deux fois plus de pièces', 1, 'Il se débloque à 75 en Forge et double la découverte. Son équivalent pour la fonte, « Fourneau curieux », arrive à 50.'],
          ['commandes', 'Honore les commandes des villes', 'au moins cinq fois plus d\'expérience', 1, 'Respecte bien les valeurs demandées : une seule manquante, et la récompense est divisée par deux.'],
          ['repartir', 'Vends dans plusieurs villes', 'de meilleurs prix', 1, 'Une ville n\'a pas assez d\'argent pour tout acheter. Fais tourner tes armes, et confie aussi la forge à des compagnons : chacun a sa propre endurance.']
        ])
      ],
      savoirs: [
        su('Un atelier ne verse rien au début', 1, 'Il démarre avec 10 000 deniers en caisse et te verse chaque jour un cinquième de ce qui dépasse. S\'il reste à 10 000 ou moins, tu ne touches rien. Laisse-lui quelques semaines avant de juger.'),
        su('Le meilleur atelier dépend des villages', 1, 'La forge arrive en tête sur le papier, mais seulement près de mines de fer. Sans la bonne matière à côté, un atelier plus modeste gagnera davantage.'),
        su('Beaucoup de guides se trompent sur la forge', 1, 'Une mise à jour de 2026 a réduit ce que rend la fonte. Les vieilles astuces qui donnaient de l\'acier avec des dagues ne marchent plus.'),
        su('Garde un seigneur un peu plus longtemps', 1, 'La rançon proposée par sa famille monte avec le temps, jusqu\'à plus de trois fois l\'offre du négociant de rançons. Mais il peut s\'évader, et la paix le libère sans rien te donner.'),
        su('Ta famille travaille gratuitement', 1, 'Un compagnon coûte 2 deniers par jour, plus 2 par niveau. Ton conjoint et tes enfants ne coûtent rien.'),
        su('Les marchandises les plus chères', 1, 'Bijoux, velours, fourrures et ivoire de morse valent le plus. N\'en vends que quelques-unes par ville : le prix baisse à chaque vente.'),
        su('Une ville fidèle paie mieux', 2, 'Sous 25 de loyauté, une ville ne verse plus d\'impôts. Au-dessus de 75, elle en donne jusqu\'à 20 % de plus. Le chapitre « La loyauté » est donc aussi un chapitre sur l\'argent.')
      ],
      sources: [['Gamer of Passion, gagner de l\'argent', GOP + 'make-money/'], ['Gamer of Passion, ateliers', GOP + 'best-workshops/'], ['Gamer of Passion, forge', GOP + 'smithing-guide/'], ['Gamer of Passion, routes commerciales', GOP + 'trade-routes/'], ['PC Gamer, gagner de l\'argent', 'https://www.pcgamer.com/mount-blade-2-bannerlord-money-make-guide']] },

    { id: 'armee', nom: 'Mon armée', titre: 'Mener une armée redoutable', teinte: 'mousse', image: 'armee', outil: 'troupe', texte: 'Meilleures troupes, compagnons, moral, ordres de bataille et sièges.',
      plans: [
        plan('a-troupe', 'Je construis ma troupe', 'Moins d\'hommes, mais les bons.', [
          ['noyau', 'Commence par un mur de boucliers', 'une base solide', 1, 'La moitié de ta troupe en infanterie avec bouclier tient la ligne pendant que le reste fait les dégâts. Les Houscarls nordiques sont les meilleurs du jeu, et l\'infanterie vétérane aseraï arrive juste derrière.'],
          ['tir', 'Ajoute des tireurs', 'les gros dégâts', 1, 'Les Champions de Fian battaniens sont les meilleurs archers. À défaut, les arbalétriers vlandiens ou impériaux sont excellents et plus simples à recruter.'],
          ['cheval', 'Termine par la cavalerie', 'le coup décisif', 1, 'L\'Avant-garde Faris aseraï pour la charge, la Garde de Khan khuzaïte pour l\'arc à cheval. Beaucoup d\'améliorations de cavaliers demandent un cheval de guerre dans tes bagages.'],
          ['nobles', 'Recrute les nobles au bon endroit', 'les troupes de rang 6', 1, 'Ils viennent des propriétaires terriens, dans les villages rattachés à un château. Pas dans les villes. Atteins 40 de relation avec eux pour tout débloquer.'],
          ['roles', 'Donne un rôle à chaque compagnon', 'des bonus permanents', 2, 'Chirurgien, éclaireur, intendant, ingénieur. L\'intendant compte double : il ajoute un homme pour quatre points en Intendance.'],
          ['captifs', 'Recrute tes prisonniers', 'des soldats déjà formés', 1, 'Garde-les quelques jours : ils finissent par accepter de te rejoindre, plus vite si tu as du Commandement. Chaque recrue ainsi gagnée coûte un peu de moral.']
        ]),
        plan('a-bataille', 'Je gagne mes batailles', 'Un plan simple qui marche presque toujours.', [
          ['colline', 'Prends la hauteur', 'des tirs plus efficaces', 0, 'Arrête ta ligne sur une colline et laisse l\'ennemi monter. Tes archers voient tout, et il arrive ralenti et dispersé.'],
          ['ligne', 'Mur de boucliers devant, archers derrière', 'peu de pertes', 1, 'Mets les tireurs en ordre lâche, un peu plus haut que l\'infanterie. Ils continuent à tirer pendant tout le combat.'],
          ['attendre', 'Retiens ta cavalerie', 'une charge qui compte', 0, 'Lance-la seulement quand les deux infanteries sont au contact, par le côté ou sur les archers ennemis. Une charge de face contre des lances est perdue d\'avance.'],
          ['carre', 'Face à la cavalerie, forme le carré', 'la charge s\'écrase', 1, 'Lances et boucliers à l\'extérieur, archers au milieu. Face à des archers à cheval, préfère le cercle et laisse tes tireurs répondre.'],
          ['chef', 'Vise le chef ennemi', 'le moral s\'effondre', 1, 'Sa chute pèse double sur le moral de ses hommes. Reste vivant, toi aussi : l\'inverse est vrai.'],
          ['soins', 'Soigne et range après le combat', 'prêt pour la suite', 0, 'Améliore les soldats, libère ou vends les prisonniers en trop et passe par une ville. Trop de captifs te ralentit et les aide à s\'évader.']
        ]),
        plan('a-siege', 'J\'assiège une place forte', 'La patience coûte moins cher que les hommes.', [
          ['cible', 'Choisis une cible affaiblie', 'un siège plus court', 0, 'Compare la garnison et la milice à ton armée. Une place qui manque de nourriture ou qui vient de se battre est une proie facile.'],
          ['vivres', 'Emporte beaucoup de nourriture', 'une armée qui reste', 1, 'Une armée affamée perd sa cohésion. Elle baisse chaque jour, et plus vite s\'il y a beaucoup de seigneurs avec toi.'],
          ['engins', 'Construis des machines avant d\'attaquer', 'moins de pertes', 0, 'Un ingénieur doué accélère tout. Ouvre une brèche dans le mur plutôt que d\'envoyer tout le monde aux échelles.'],
          ['reserve', 'Garde des machines à l\'abri', 'une salve d\'un coup', 0, 'Mets les catapultes finies en réserve, puis sors-les ensemble. Seule, chacune serait détruite par les défenseurs.'],
          ['mer', 'Surveille le port', 'évite de tout perdre', 1, 'Avec War Sails, le siège d\'un port ouvre un blocus. Si ta flotte perd en mer, tout le siège s\'arrête.'],
          ['apres', 'Prépare l\'après', 'une ville qui reste', 2, 'Garde de quoi laisser une garnison, puis suis le plan « Je viens de la prendre » du chapitre « La loyauté ».']
        ])
      ],
      savoirs: [
        su('Un groupe qui recule peut fuir', 1, 'Chaque soldat qui tombe fait peur à ceux qui sont tout près. Quand la moitié d\'une armée est au sol, chaque perte compte double. Une attaque violente au bon endroit suffit souvent.'),
        su('Les bandits peuvent devenir nobles', 1, 'Avec l\'atout « Respect du vétéran », à 150 en Commandement, des bandits s\'améliorent en troupes d\'élite. Les bandits des forêts deviennent des Fians. C\'est la voie la plus discrète vers les meilleurs archers.'),
        su('Toutes les troupes d\'élite ne demandent pas de cheval', 1, 'Les nobles nordiques et battaniens s\'améliorent sans monture. Pratique quand les chevaux de guerre sont hors de prix.'),
        su('Tes propres troupes viennent gratuitement', 1, 'Dans une armée, appeler les troupes de ton clan ne coûte aucune influence. Celles des autres seigneurs coûtent cher s\'ils sont loin ou s\'ils ne t\'aiment pas.'),
        su('La limite de compagnons', 1, 'Ton rang de clan plus trois. Deux atouts peuvent en ajouter chacun un, donc onze au maximum.'),
        su('Avant de renvoyer un compagnon', 1, 'Récupère son équipement : il part définitivement, avec ses affaires de départ.')
      ],
      sources: [['Gamer of Passion, classement des troupes', GOP + 'troop-tier-list/'], ['Gamer of Passion, tactique', GOP + 'battle-tactics/'], ['Gamer of Passion, compagnons', GOP + 'companions/'], ['Gamer of Passion, prisonniers', GOP + 'prisoners/']] },

    { id: 'fiefs', nom: 'Mes fiefs', titre: 'Faire grandir mes fiefs', teinte: 'guede', image: 'fiefs', texte: 'Nourriture, sécurité, bâtiments, garnison et choix du gouverneur.',
      plans: [
        plan('f-ville', 'Je développe une ville', 'Dans le bon ordre, elle se paie toute seule.', [
          ['loyaute', 'Passe d\'abord les 50 de loyauté', 'des chantiers à pleine vitesse', 2, 'En dessous, les travaux ralentissent, et à 25 ils s\'arrêtent. Construire avant de régler la loyauté fait perdre du temps et de l\'argent.'],
          ['manger', 'Garde la nourriture dans le vert', 'la prospérité peut monter', 2, 'La population et la garnison mangent toutes les deux. Si le chiffre est négatif, allège la garnison ou protège les villages avant tout le reste.'],
          ['eau', 'Construis le système hydraulique', 'moins de nourriture consommée', 1, 'Il existe depuis la version 1.3. C\'est la réponse durable quand une grande ville commence à avoir faim.'],
          ['routes', 'Améliore les routes', 'des villages plus productifs', 1, 'Le bâtiment « Routes et chemins » fait produire davantage tes villages et les aide à grandir. Tout le reste en profite.'],
          ['tribunal', 'Ajoute le tribunal', '+1 de loyauté et d\'influence par jour', 1, 'Au niveau 3, le Tribunal aide à la fois la loyauté et ton influence. Un des meilleurs bâtiments pour un seigneur.'],
          ['reserve', 'Remplis la réserve de chantier', 'des travaux plus rapides', 2, 'L\'argent que tu y déposes accélère la construction. Verse-le quand un bâtiment important commence, pas en permanence.'],
          ['caserne', 'Termine par la garnison et les fortifications', 'une ville imprenable', 1, 'Le bâtiment « Garnison » accueille plus de soldats et réduit sa solde. Sur une frontière, fais passer les fortifications avant le reste.']
        ]),
        plan('f-chateau', 'Je développe un château', 'Un château rapporte peu : fais-en un bouclier.', [
          ['ferme', 'Commence par les terres agricoles', 'de la nourriture chaque jour', 1, 'Le bâtiment « Terres agricoles » n\'existe que dans les châteaux. On ne peut pas y vendre de nourriture à la main, donc ce bâtiment compte beaucoup.'],
          ['grenier', 'Ajoute le grenier à blé', 'tenir un long siège', 1, 'Il augmente la réserve de nourriture. Plus elle est grande, plus l\'ennemi devra attendre.'],
          ['intendance', 'Fais baisser la solde de la garnison', 'jusqu\'à −30 %', 1, 'Le « Bureau du châtelain » réduit la solde de 10 % par niveau. Au niveau 3, il recrute aussi quelques soldats tout seul.'],
          ['garde', 'Construis le poste de garde', '+1 à +3 de milice par jour', 1, 'Il renforce la milice, qui ne coûte rien, et agrandit la prison.'],
          ['elite', 'Remplace la quantité par la qualité', 'autant de rations, plus de force', 1, 'Un soldat de rang 5 mange autant qu\'un soldat de rang 2. Une garnison plus petite et meilleure défend mieux et ne vide pas les réserves.']
        ]),
        plan('f-faim', 'Ma ville a faim', 'Le problème le plus courant, et le plus réparable.', [
          ['vendre', 'Vends de la nourriture au marché', 'un répit immédiat', 1, 'Grain, poisson, viande : tout ce que tu déposes au marché de la ville l\'aide. Cela ne marche pas dans un château.'],
          ['alleger', 'Reprends une partie de la garnison', 'moins de bouches', 2, 'Emmène les soldats les plus faibles. Surveille quand même la révolte si la loyauté est basse.'],
          ['villages', 'Protège et repeuple les villages', 'la vraie source', 2, 'Un village pillé ne livre plus rien. Chasse les bandits, défends les villageois et arrête les pillards avant qu\'ils n\'arrivent.'],
          ['irrigue', 'Mets l\'irrigation par défaut', 'un coup de pouce chaque jour', 1, 'À choisir quand aucun chantier n\'est en cours. Repasse sur la fête si la loyauté baisse.'],
          ['chasse', 'Pense à la loi « Droits de chasse »', '+2 de nourriture par jour', 2, 'Elle aide la nourriture, contre une petite perte de loyauté de 0,2 par jour.']
        ])
      ],
      savoirs: [
        su('La prospérité est ta vraie richesse', 1, 'Les impôts d\'une ville suivent sa prospérité : compte à peu près 35 deniers par jour pour 100 de prospérité, avant les bonus. Un château rapporte bien moins.'),
        su('Une grande ville devient moins sûre', 2, 'La prospérité fait baisser la sécurité, jusqu\'à 5 points par jour dans les plus grandes villes. Prévois la garnison et la chasse aux bandits qui vont avec.'),
        su('Chaque repaire voisin coûte cher', 2, 'Un repaire de bandits retire 2 de sécurité par jour. Le nettoyer redonne aussi 6 points d\'un coup aux villes proches.'),
        su('Choisis le gouverneur pour ses atouts', 2, 'Depuis la 1.5, sa culture ne change plus la loyauté. Regarde plutôt Intendance et Commandement, et laisse-le sur place : un gouverneur en voyage ne donne rien.'),
        su('La famille fait de bons gouverneurs', 1, 'Un proche installé dans une ville peut aussi améliorer, de temps en temps, ta relation avec un notable ou un seigneur présent.'),
        su('Les villages grandissent lentement', 1, 'Plus un village a de foyers, plus il nourrit la ville et fournit de recrues. Un pillage efface des mois de progrès.'),
        su('Les anciens guides de construction sont faux', 2, 'La version 1.3 a refait toute la liste des bâtiments. Oublie ceux qui parlent encore de vergers ou de champ de foire : certains ont disparu ou changé d\'effet.')
      ],
      sources: [['Nexus, étude du système de nourriture et des bâtiments', 'https://www.nexusmods.com/mountandblade2bannerlord/articles/1527'], ['GameWatcher, gestion des villes', 'https://www.gamewatcher.com/mount-and-blade-ii-settlement-castle-management-guide'], ['Gamer of Passion, loyauté et sécurité', GOP + 'loyalty/'], ['Discussion de joueurs sur la nourriture', 'https://steamcommunity.com/app/261550/discussions/0/4509877188784177798']] },

    { id: 'royaume', nom: 'Mon royaume', titre: 'Fonder mon royaume', teinte: 'garance', image: 'royaume', texte: 'Influence, vassaux, politiques, mariage, héritiers et conquête de la carte.',
      plans: [
        plan("r-fonder", "Je fonde mon royaume", "De ton premier tournoi à la couronne, menu par menu.", [
          ["rang", "Atteins le rang de clan 4", "900 de renommée", 2, "C'est la condition la plus longue, alors commence tôt. Tournois, batailles et quêtes donnent de la renommée.", [
            "Sur la carte, ouvre l'écran <b>Clan</b> (son icône est dans la barre en bas).",
            "Ton rang est affiché en haut, avec une barre de renommée. Elle montre ce qu'il te manque.",
            "Pour la remplir vite : entre dans chaque ville, choisis <b>l'arène</b> et inscris-toi s'il y a un tournoi.",
            "Entre deux tournois, bats des troupes plus nombreuses que la tienne : plus le combat est difficile, plus il rapporte.",
            "Reviens voir l'écran Clan. Quand il affiche le rang 4, passe à l'étape suivante."]],
          ["amis", "Fais-toi des amis chez les seigneurs", "tes futurs vassaux", 1, "À 20 de relation, un clan t'écoute déjà bien mieux. Vise les chefs de clan : eux seuls peuvent décider de te rejoindre.", [
            "Après une bataille gagnée, le jeu te montre les seigneurs capturés un par un.",
            "Choisis de <b>le laisser partir</b> au lieu de le faire prisonnier. Votre relation monte.",
            "Pour vérifier, ouvre l'<b>encyclopédie</b> avec le bouton Affichage, puis cherche le seigneur dans les héros.",
            "Sa page montre votre relation et son clan. Note deux ou trois chefs de clan qui t'aiment bien."]],
          ["libre", "Sois un clan indépendant", "une condition obligatoire", 2, "Ni vassal, ni mercenaire. Si tu sers un roi, la phrase pour fonder un royaume n'apparaît même pas.", [
            "Ouvre l'écran <b>Royaume</b>. Si tu n'as pas de royaume, tu es déjà libre : passe à la suite.",
            "Sinon, sors d'abord de toute armée, puis touche <b>« Quitter le royaume »</b>, en haut à droite.",
            "Si tu es vassal avec des terres, le jeu te propose de les garder ou de les rendre.",
            "<b>Les garder :</b> ton ancien royaume te fait la guerre, et tu perds 40 de relation avec chacun de ses chefs de clan.",
            "<b>Les rendre :</b> tu pars en paix et tu perds 20 de relation, mais il te faudra une autre ville.",
            "Avant de partir, dépense ton influence : elle repart à zéro."]],
          ["place", "Prends une ville ou un château", "la base du royaume", 2, "Un village ne compte pas. Si tu es indépendant, la place prise est à toi, et tu n'es en guerre qu'avec son ancien propriétaire. Choisis une place de ta culture si tu peux.", [
            "Fais une sauvegarde avant de commencer.",
            "Approche-toi de plusieurs châteaux et pointe-les : le jeu affiche leur garnison. Choisis le plus faible.",
            "Si tu es en paix avec ce royaume, tu ne peux pas l'assiéger. Va voir un de ses seigneurs sur la carte, parle-lui et menace-le, puis bats-le : c'est la guerre.",
            "Va sur le château. Dans le menu qui s'ouvre, choisis de <b>l'assiéger</b>.",
            "Laisse passer le temps pour monter le camp, puis touche les emplacements autour des murs pour construire un bélier, une tour ou des catapultes.",
            "Quand les machines sont prêtes, choisis de <b>mener l'assaut</b>. Tu te bats avec tes hommes.",
            "Après la victoire, laisse des soldats dans la garnison tout de suite, sinon la place sera reprise."]],
          ["gouverneur", "Nomme un gouverneur", "la personne qui te fera roi", 2, "C'est l'étape que tout le monde oublie. Sans gouverneur, il n'y a aucun moyen de fonder le royaume.", [
            "Prends un <b>compagnon</b> qui est dans ta troupe. Un proche adulte marche aussi, mais un joueur a eu un blocage avec son frère : le compagnon est plus sûr.",
            "Il ne doit pas mener une troupe ou une caravane, ni être prisonnier ou en voyage.",
            "Ouvre l'écran <b>Clan</b>, puis la partie qui liste tes <b>fiefs</b>.",
            "Choisis ta ville ou ton château, puis touche l'emplacement du <b>gouverneur</b>.",
            "Choisis ton compagnon et valide. Son portrait apparaît sur la place.",
            "Autre chemin : entre dans ta ville, choisis de la <b>gérer</b>, puis touche la case du gouverneur."]],
          ["cent", "Réunis 100 hommes en bonne santé", "une condition obligatoire", 1, "Garnisons et troupes de ton clan comptent ensemble. Les blessés ne comptent pas.", [
            "Ouvre l'écran <b>Troupe</b> et compte tes soldats non blessés.",
            "Ajoute ceux de tes garnisons et des troupes menées par tes compagnons.",
            "S'il en manque, recrute dans les villages, ou attends quelques jours en ville pour que les blessés guérissent.",
            "En mode Histoire, le journal ne compte que ta propre troupe. Il peut donc afficher moins de 100 alors que tu as assez d'hommes."]],
          ["argent", "Mets de l'argent de côté", "tenir les premiers mois", 1, "Fonder ne coûte rien, mais les guerres qui suivent coûtent très cher. Un guide conseille plusieurs millions de deniers, et pas beaucoup moins d'un million.", [
            "Ouvre l'écran <b>Clan</b> et regarde ton revenu de chaque jour, en bas.",
            "S'il est négatif, règle cela d'abord avec le chapitre « Devenir riche ».",
            "Remplis aussi la nourriture et la garnison de ta place avant de continuer."]],
          ["paix", "Fais la paix avant de te déclarer roi", "une paix à acheter", 1, "Un clan indépendant peut payer pour obtenir la paix. Une fois roi, cela coûte 100 d'influence et l'ennemi peut refuser.", [
            "Trouve un <b>seigneur</b> du royaume ennemi, pas un mercenaire. L'encyclopédie dit où il a été vu.",
            "Approche-toi, choisis de <b>lui parler</b>, puis la phrase qui propose que vos royaumes fassent la paix.",
            "Un écran d'échange s'ouvre. Ajoute des deniers jusqu'à ce que la barre montre qu'il accepte, puis valide.",
            "Recommence avec chaque royaume en guerre contre toi."]],
          ["couronne", "Parle à ton gouverneur", "ton royaume existe", 2, "C'est le grand moment. Il faut être sur place : cela ne marche pas à distance.", [
            "<b>Sauvegarde ta partie.</b>",
            "Entre dans ta ville ou ton château, puis va dans la <b>salle seigneuriale</b>.",
            "Touche le portrait de ton gouverneur, ou marche jusqu'à lui et parle-lui.",
            "Choisis la phrase qui dit qu'il est temps de <b>proclamer un nouveau royaume</b>.",
            "Si elle est grisée, place le curseur dessus : le jeu écrit la condition qui manque. Si elle n'existe pas, tu sers encore un roi.",
            "Choisis une <b>culture</b>. Tu as celle de ton clan et celles de tes places. Une réponse permet de voir les suivantes.",
            "Le jeu montre les lois de départ de cette culture. Accepte-les, ou reviens en arrière pour comparer.",
            "Écris le <b>nom</b> de ton royaume : 50 caractères au plus, sans signes spéciaux. Tu pourras le changer plus tard.",
            "Confirme. Une petite scène se lance : tu es roi. Ta bannière de clan devient celle du royaume."]],
          ["lois", "Vote tes premières lois le jour même", "elles passent tout de suite", 1, "Tant que ton clan est seul dans le royaume, personne ne peut voter contre toi. Chaque loi coûte 100 d'influence.", [
            "Ouvre l'écran <b>Royaume</b>, puis la partie des <b>lois</b>.",
            "Choisis d'abord <b>« Majesté sacrée »</b>, puis propose-la et confirme.",
            "S'il te reste de l'influence, ajoute « Effacement des dettes » et « Tribuns du peuple » pour la loyauté.",
            "Passe ensuite au plan <b>« Je fais tenir mon royaume »</b>, en haut de cette page."]]
        ]),
        plan("r-boutons", "Je trouve les bons menus", "Les écrans et les boutons à connaître avant de commencer.", [
          ["barre", "Trouve la barre des écrans", "la porte de tous les menus", 0, "Sur la carte, des icônes ouvrent les grands écrans : personnage, inventaire, troupe, quêtes, clan et royaume.", [
            "Sur la carte, déplace le curseur avec le <b>stick gauche</b> jusqu'aux icônes du bas de l'écran.",
            "Si le curseur ne veut pas y aller, appuie sur <b>B</b> : ce bouton change le mode du curseur.",
            "Pointe une icône : son nom s'affiche. Appuie sur <b>A</b> pour ouvrir.",
            "Une fois dans un écran, regarde en bas : le jeu y écrit les boutons utiles."]],
          ["carte", "Apprends les boutons de la carte", "aller plus vite", 2, "Ce sont les réglages de base. Si tu les as changés, regarde dans les options.", [
            "<b>A</b> : choisir un endroit ou une troupe.",
            "<b>X</b> : arrêter le temps ou le relancer.",
            "<b>RB</b> : avancer plus vite.",
            "<b>LB</b> : afficher les indications sur les villes et les troupes.",
            "<b>RT</b> et <b>LT</b> : zoomer et dézoomer. <b>Stick droit</b> : tourner la vue.",
            "<b>Affichage</b> (les deux carrés) : l'encyclopédie. <b>Menu</b> (les trois traits) : pause et sauvegarde."]],
          ["clan", "Repère l'écran Clan", "rang, fiefs et gouverneurs", 1, "C'est l'écran que tu utiliseras le plus pour devenir roi.", [
            "En haut : ton rang et ta renommée.",
            "Dans ses onglets : les membres du clan, tes troupes, tes <b>fiefs</b> et tes autres revenus.",
            "Dans les fiefs : le <b>gouverneur</b> de chaque place."]],
          ["royaume", "Repère l'écran Royaume", "lois, guerres et votes", 1, "Il ne sert vraiment que si tu fais partie d'un royaume, ou quand tu as le tien.", [
            "Dans ses onglets : les clans, les fiefs, les <b>lois</b>, les armées et la <b>diplomatie</b>.",
            "Le bouton <b>« Quitter le royaume »</b> est en haut à droite.",
            "Dans la diplomatie : la liste des guerres et des paix, avec le coût en influence."]]
        ]),
        plan('r-tenir', 'Je fais tenir mon royaume', 'Les premières années sont les plus dangereuses.', [
          ['vassaux', 'Recrute des clans tout de suite', 'des armées en plus', 1, 'Vise ceux qui t\'apprécient et qui ont peu de terres. Le chef d\'un clan au pouvoir refusera toujours.', [
            "Dans l'encyclopédie, cherche un <b>chef de clan</b> qui t'aime bien et qui a peu ou pas de terres.",
            "Rejoins-le sur la carte et parle-lui. Demande-lui ce qu'il pense de son roi.",
            "Une discussion s'ouvre avec plusieurs arguments. Choisis ceux qui ont le plus de chances de réussir.",
            "Si tu le convaincs, un écran d'échange s'ouvre. Ajoute de l'argent jusqu'à ce qu'il accepte.",
            "Sauvegarde avant : après un échec, il faut attendre longtemps."]],
          ['donner', 'Donne des fiefs à tes vassaux', '+20 de relation pour une ville', 1, 'Un clan sans terre finit par partir. Donne les villes étrangères à des vassaux de la même culture : elles seront plus calmes et toi aussi.', [
            "Quand ton royaume prend une place, un vote s'ouvre pour choisir à qui elle revient.",
            "Regarde les clans proposés, puis soutiens celui qui n'a pas de terre.",
            "Comme roi, tu as le dernier mot. Aller contre le vote te coûte de l'influence."]],
          ['lois', 'Vote les bonnes lois dans l\'ordre', '100 d\'influence chacune', 1, 'Commence par « Majesté sacrée » pour ton influence, puis « Effacement des dettes » et « Tribuns du peuple » pour la loyauté. « Garde royal » ajoute 60 hommes à ta troupe.', [
            "Ouvre l'écran <b>Royaume</b>, puis la partie des <b>lois</b>.",
            "Choisis une loi : ses effets, bons et mauvais, s'affichent à côté.",
            "Propose-la, puis soutiens ton choix pendant le vote."]],
          ['front', 'Ne fais qu\'une guerre à la fois', 'survivre', 0, 'Un royaume jeune ne tient pas deux fronts. Une paix avec un petit tribut coûte souvent moins cher qu\'une ville perdue.', [
            "Ouvre l'écran <b>Royaume</b>, puis la <b>diplomatie</b>.",
            "Choisis le royaume ennemi, puis propose la paix. Cela coûte 100 d'influence.",
            "Si le bouton est grisé, pointe-le : le jeu dit pourquoi. Un ennemi qui gagne largement refuse de discuter."]],
          ['armee', 'Garde de l\'influence pour les armées', 'réagir vite', 2, 'Appeler des seigneurs et maintenir la cohésion coûte de l\'influence. Ne dépense jamais tout dans les votes.'],
          ['vaincre', 'Prends les châteaux qui touchent les tiens', 'un territoire facile à défendre', 1, 'Une ville isolée au milieu des ennemis change vite de mains. Avance de proche en proche.']
        ]),
        plan('r-famille', 'Je prépare ma famille', 'Ton héros vieillit, ton clan reste.', [
          ['mariage', 'Marie-toi assez tôt', '+50 de relation avec le clan', 1, 'Tu peux gagner le cœur de la personne en deux discussions, ou négocier avec son chef de clan. Il ne faut pas être en guerre contre son royaume, ni être mercenaire.'],
          ['choix', 'Regarde aussi le clan', 'un allié pour la vie', 1, 'Une bonne relation avec le chef de clan fait baisser le prix. Et les compétences de ton conjoint feront un gouverneur ou un chef de troupe gratuit.'],
          ['enfants', 'Prépare tes enfants à chaque âge', 'des héritiers doués', 1, 'Leurs compétences viennent des choix d\'éducation à 2, 5, 8, 11, 14 et 16 ans, pas des parents. Ne rate pas ces moments.'],
          ['temps', 'Compte dix-huit ans', 'environ 1 500 jours', 1, 'Une année dure 84 jours. Le mode rapide raccourcit l\'attente. Dans tous les cas, plus tu commences tôt, mieux c\'est.'],
          ['heritier', 'Choisis ton héritier à l\'avance', 'une succession sans surprise', 1, 'Forme-le comme un compagnon et donne-lui une troupe. Si ton héros disparaît, tu continues avec lui.']
        ])
      ],
      savoirs: [
        su('Les mots du guide et ceux du jeu', 0, 'Les noms entre guillemets, comme « Quitter le royaume », viennent du jeu en français. Pour les autres menus et les phrases des personnages, le guide donne le sens : les mots peuvent être un peu différents sur ton écran.'),
        su('L\'influence en trois gestes', 2, 'Gagne des batailles, donne tes prisonniers à un château d\'un autre clan de ton royaume, et fais des quêtes. Donner aux places de ton propre clan ne rapporte rien.'),
        su('Quitter un royaume remet ton influence à zéro', 1, 'Dépense-la avant de partir. En revanche, un clan indépendant qui fonde son royaume garde la sienne.'),
        su('Ne fais pas exécuter de seigneur', 1, 'Son clan tombe à −100 de relation et déclenche une vengeance de famille. En plus, tu perds un vassal possible. Relâcher un seigneur t\'en fait un ami.'),
        su('Attention à la loi « Jugement par jury »', 1, 'Elle aide un peu la loyauté mais retire 1 d\'influence par jour à chaque clan. À éviter dans un jeune royaume.'),
        su('La quête de la Bannière du Dragon', 1, 'Tu peux fonder ton royaume sans l\'annoncer. En mode Histoire, l\'annoncer déclenche une conspiration qui finit par plusieurs guerres d\'un coup. Attends d\'avoir un royaume solide et plusieurs clans avec toi.'),
        su('Soutenir le vote d\'un clan crée des amis', 1, 'Dépenser de l\'influence dans le même sens qu\'un seigneur améliore votre relation. Un bon moyen de préparer de futurs vassaux.'),
        su('Nommer un compagnon seigneur', 1, 'Un roi peut le faire contre 20 000 deniers, 500 d\'influence et une ville ou un château. Tu gagnes un vassal qui t\'aime déjà.')
      ],
      sources: [['Gamer of Passion, fonder un royaume', GOP + 'create-kingdom/'], ['BannerlordDB, création du royaume', 'https://bannerlorddb.com/fr/encyclopedia/concept/kingdom-creation'], ['Joueurs français, le rôle du gouverneur', 'https://steamcommunity.com/app/261550/discussions/9/3380536561725345877/'], ['BisectHosting, boutons Xbox', 'https://www.bisecthosting.com/blog/mount-blade-bannerlord-controls-pc-xbox-playstation-controller-keyboard-mouse'], ['Gamer of Passion, influence', GOP + 'influence/'], ['Gamer of Passion, relations', GOP + 'relations/'], ['Gamer of Passion, mariage et enfants', GOP + 'best-wife/'], ['Gamer Guides, influence', 'https://www.gamerguides.com/mount-and-blade-ii-bannerlord/guide/introduction/useful-gameplay-tips/how-to-gain-influence']] },

    { id: 'heros', nom: 'Mon héros', titre: 'Forger mon héros', teinte: 'ocre', image: 'heros', outil: 'apprentissage', texte: 'Quelles compétences monter, comment les monter vite, et où trouver le meilleur équipement.',
      plans: [
        plan('h-monter', 'Je monte mes compétences', 'On progresse en faisant, pas en attendant.', [
          ['trois', 'Choisis trois compétences principales', 'le maximum de progrès', 2, 'Par exemple une arme, Commandement et Charme. Mets jusqu\'à cinq points de concentration dans chacune : chaque point ajoute 30 à la limite d\'apprentissage.'],
          ['commander', 'Commandement : garde un moral élevé', 'une troupe plus grande', 1, 'Varie la nourriture, gagne des combats et mène des armées. Les atouts à 75 et 175 agrandissent ta troupe.'],
          ['intendance', 'Intendance : nourris bien une grande troupe', 'un homme pour 4 points', 1, 'Elle progresse avec la nourriture variée et la gestion de tes fiefs. Tu peux aussi la confier à un compagnon.'],
          ['medecine', 'Médecine : combats souvent, soigne beaucoup', 'des soldats sauvés', 1, 'Elle monte quand des blessés guérissent. Repose-toi dans une ville après un gros combat.'],
          ['charme', 'Charme : parle, aide, relâche', 'tout devient plus facile', 1, 'Quêtes, discussions, mariages et seigneurs relâchés. Il renforce ensuite chaque gain de relation.'],
          ['roublardise', 'Roublardise : glisse-toi dans les repaires', 'beaucoup d\'un coup', 1, 'Réussir une infiltration de nuit donne énormément d\'expérience, surtout si tu arrives au feu sans être vu.'],
          ['commerce', 'Commerce : fais de vrais bénéfices', 'de meilleurs prix', 1, 'Seul le bénéfice compte, sur des marchandises que tu as achetées toi-même. Revendre du butin ne t\'apprend rien.']
        ]),
        plan('h-equiper', 'Je trouve le meilleur équipement', 'Savoir où chercher évite des heures.', [
          ['culture', 'Cherche dans les villes de la bonne culture', 'le bon catalogue', 1, 'Chaque ville vend surtout l\'équipement de sa culture. Pour l\'armure lourde impériale, va dans l\'Empire. Pour les casques de Houscarl, va chez les Nordiques.'],
          ['tournois', 'Gagne des lots en tournoi', 'du haut de gamme gratuit', 1, 'Les plus beaux lots apparaissent quand au moins quatre héros participent. Regarde le prix avant de t\'inscrire.'],
          ['qualite', 'Surveille les objets de qualité', 'jusqu\'à +12 d\'armure', 1, 'Une pièce légendaire peut battre une pièce de rang supérieur. Achète-la quand tu la vois : elle aura souvent disparu à ta prochaine visite.'],
          ['corps', 'Commence par le corps et la tête', 'la meilleure protection', 1, 'Pour le corps, l\'armure d\'écailles lourde sur haubert de l\'Empire. Pour la tête, le casque fermé de Houscarl. Compte plusieurs centaines de milliers de deniers pour l\'ensemble.'],
          ['cheval', 'Protège aussi ta monture', 'tu restes en selle', 1, 'Les bardes de cataphractaire viennent des villes impériales. Le poids de ton armure ne ralentit pas ton cheval, seulement toi quand tu es à pied.'],
          ['forge', 'Ou forge ton arme toi-même', 'une arme unique', 2, 'C\'est souvent la seule façon d\'obtenir exactement la longueur et les dégâts que tu veux. Voir le plan « Je veux vivre de la forge ».']
        ]),
        plan('h-equipe', 'Je choisis mes compagnons', 'Un bon spécialiste vaut mieux que dix points à toi.', [
          ['medecin', 'Un chirurgien', 'Médecine vers 165', 1, 'Le meilleur départ possible pour ta troupe. Ouvre l\'encyclopédie du jeu, liste des héros, et cherche les compagnons les plus forts en Médecine. Les errants de l\'Empire sont souvent les meilleurs.'],
          ['eclaireur', 'Un éclaireur', 'Reconnaissance vers 155', 1, 'Il voit plus loin et accélère la troupe. Cherche plutôt dans l\'Empire, en Vlandie ou chez les Khuzaïts.'],
          ['intendant', 'Un intendant', 'Intendance vers 125', 1, 'Une trentaine d\'hommes en plus dès son arrivée.'],
          ['ingenieur', 'Un ingénieur', 'Ingénierie vers 160', 1, 'Cherche chez les Aseraï. Indispensable avant ton premier siège.'],
          ['marchand', 'Un caravanier', 'Commerce vers 155', 1, 'Cherche chez les Aseraï aussi. Donne-lui ta première caravane : le plan « Je veux une caravane » est dans « La richesse ».'],
          ['marin', 'Un navigateur', 'Commandant vers 135', 1, 'Avec War Sails. Il rend toute la flotte plus sûre et plus rapide. « Commandant » est le nom de la compétence, pas un grade.']
        ])
      ],
      savoirs: [
        su('Points de concentration et d\'attribut', 2, 'Tu gagnes un point de concentration par niveau. Les points d\'attribut sont plus rares : un tous les quatre niveaux dans les versions récentes, un tous les trois dans les vieux guides.'),
        su('Au-delà de la limite, tout ralentit', 2, 'Tu peux dépasser la limite d\'apprentissage, mais de plus en plus lentement, puis plus du tout. L\'outil de ce chapitre calcule cette limite.'),
        su('On peut refaire ses choix d\'atouts', 1, 'Parle au maître de l\'arène. Le prix est de 40 deniers par niveau de la compétence, à partir de 25. Tu gardes ton niveau et tes points.'),
        su('Des atouts donnent des attributs', 1, 'Trois paliers en Athlétisme et en Forge offrent un point d\'attribut en plus. C\'est la seule façon d\'en gagner hors des niveaux.'),
        su('Quel type de dégât choisir', 1, 'Contre des hommes sans armure, coupe. Contre du métal, préfère le perforant, et surtout le contondant, que l\'armure arrête le moins. Il sert aussi à faire des prisonniers.')
      ],
      sources: [['Gamer of Passion, meilleurs atouts', GOP + 'best-perks/'], ['Gamer of Passion, armures', GOP + 'best-armor/'], ['Gamer of Passion, compagnons', GOP + 'companions/'], ['GameWatcher, progression', 'https://www.gamewatcher.com/mount-and-blade-2-levelling-guide'], ['Windows Central, compétences', 'https://windowscentral.com/everything-you-need-know-about-skills-and-leveling-mount-blade-ii-bannerlord']] },

    { id: 'mer', nom: 'La mer', titre: 'Régner sur la mer', teinte: 'guede', image: 'mer', texte: 'War Sails : navires, équipages, abordages et routes maritimes.',
      plans: [
        plan('m-flotte', 'Je monte ma flotte', 'Trois bons navires valent mieux que six moyens.', [
          ['trois', 'Reste à trois navires', 'pas de ralentissement', 2, 'Chaque navire en plus freine toute la flotte : environ 5 % à quatre, 10 % à six. Certains atouts de la compétence Commandant réduisent cette perte.'],
          ['leger', 'Commence par des navires légers', 'environ 13 000 à 17 000', 1, 'Le Navire long léger nordique est peu cher, rapide et fait pour l\'abordage. Parfait pour chasser les pirates.'],
          ['equipage', 'Remplis les bancs', 'la pleine vitesse', 1, 'Sous l\'équipage minimum, un navire peut perdre jusqu\'à 40 % de sa vitesse. Emmène assez d\'hommes avant d\'acheter plus grand.'],
          ['marins', 'Embarque de vrais marins', 'évite −20 % de dégâts', 1, 'Les soldats qui ne sont pas marins frappent moins fort et bougent moins vite à bord. Tous les Nordiques le sont. Vérifie la fiche de tes troupes.'],
          ['officiers', 'Nomme un second et un navigateur', 'des bonus à toute la flotte', 1, 'Ce sont deux nouveaux rôles de compagnon. Donne aussi un capitaine à chaque navire.'],
          ['lourd', 'Vise un navire lourd', 'le cœur de la flotte', 2, 'Le Dromon impérial est le plus complet, autour de 120 000 deniers. Le Lodya de Sturgie est le navire lourd le moins cher.']
        ]),
        plan('m-combat', 'Je gagne en mer', 'Le vent d\'abord, l\'équipage ensuite.', [
          ['vent', 'Prends le vent dans le dos', 'la vitesse', 2, 'Vent de face, replie les voiles et rame. Vent arrière, ouvre tout. La vitesse décide de presque tout le reste.'],
          ['eperon', 'Éperonne au milieu de la coque', 'jusqu\'à cinq fois les dégâts', 1, 'Arrive vite et bien de côté. Seuls certains navires ont un éperon : Lodya, Qalguk, Dromakion, Gourabe, Liburne et Dromon.'],
          ['ralentir', 'Ralentis avant d\'aborder', 'la passerelle se pose', 1, 'Les grappins partent de loin, mais la passerelle n\'arrive que si les deux navires vont presque à la même vitesse.'],
          ['tenir', 'Défends ton pont, puis contre-attaque', 'moins de pertes', 1, 'Laisse l\'ennemi traverser et s\'épuiser contre tes boucliers. Envoie ensuite tes hommes de l\'autre côté.'],
          ['separer', 'Bats les navires un par un', 'l\'avantage du nombre', 1, 'Regroupe ta flotte sur un seul ennemi à la fois. Un navire vide ou presque vide est hors de combat.'],
          ['feu', 'Utilise le feu contre les voiles', 'un ennemi immobile', 2, 'Les balistes à feu brûlent les voiles et la coque. Un navire en flammes n\'avance plus et ne reçoit plus de renforts.']
        ]),
        plan('m-riche', 'Je gagne de l\'argent en mer', 'La mer paie mieux que la route.', [
          ['prises', 'Capture au lieu de couler', 'une chance sur deux', 1, 'Après une vraie victoire, chaque navire ennemi encore à flot peut te revenir. Abordage et combat sur le pont abîment moins la coque.'],
          ['vendre', 'Répare, puis vends tes prises', 'environ un tiers du prix neuf', 1, 'Le chantier retire les réparations du prix. Contrairement aux marchandises, le prix ne baisse pas à chaque vente.'],
          ['commerce', 'Charge un navire marchand', 'des soutes énormes', 1, 'Le Corbita est le meilleur transporteur. La Cogue de commerce et le Knarr sont de bons débuts.'],
          ['route', 'Descends l\'ivoire et l\'huile du nord', 'une route rentable au début', 1, 'De Hvalvik vers Ortysia et Lageta. Les prix changent pendant la partie : vérifie avant de remplir.'],
          ['convoi', 'Lance un convoi marchand', '30 000 deniers', 1, 'Il part seulement d\'un port. Protège tes routes en chassant les pirates du coin.']
        ])
      ],
      savoirs: [
        su('Quel navire pour quoi faire', 2, 'Drakkar : abordage et rapidité près des côtes. Dromon : le plus solide. Gourabe : rapide et puissante. Navire rond : une forteresse lente pour les tireurs. Qalguk : tir et fuite. Liburne : le meilleur navire moyen.'),
        su('Le bon port pour acheter', 1, 'Un port ne construit que les navires de sa culture, même après une conquête. Navire léger au chantier de niveau 1, moyen au niveau 2, lourd au niveau 3.'),
        su('« Indisponible » a toujours une raison', 1, 'Mauvaise culture, chantier trop petit, navire abîmé, pas d\'emplacement libre ou flotte ancrée ailleurs. Répare d\'abord : c\'est la cause la plus facile à oublier.'),
        su('Regarde la tenue en mer avant une tempête', 1, 'Un petit navire souffre beaucoup au large. Le Birlinn est le plus fragile. Avec lui, longe les côtes.'),
        su('Les bonus de terre s\'affaiblissent en mer', 1, 'Une bonne partie des atouts habituels est réduite ou coupée sur l\'eau. Marin, Maître d\'équipage et Commandant, les trois compétences navales, marchent à plein.'),
        su('Les figures de proue se gagnent au combat', 1, 'Bats des flottes menées par des seigneurs importants. Plus le chef est puissant, plus la chance est grande, avec quelques jours d\'attente entre deux.'),
        su('La mer coûte moins cher', 1, 'À bord, la troupe mange environ 20 % de moins et la solde baisse d\'autant.')
      ],
      sources: [['Gamer of Passion, navires', GOP + 'best-ships/'], ['Gamer of Passion, combat naval', GOP + 'naval-combat/'], ['GamerBlurb, taille de flotte', 'https://gamerblurb.com/articles/bannerlord-war-sails-fleet-size-guide'], ['GamerBlurb, meilleurs navires', 'https://gamerblurb.com/articles/bannerlord-war-sails-best-ships-guide-list-of-best-ships']] },

    { id: 'secrets', nom: 'Les secrets', titre: 'Connaître les secrets', teinte: 'mousse', image: 'secrets', texte: 'Mécaniques cachées et combines, avec leur niveau de fiabilité.',
      plans: [
        plan('s-essayer', 'À essayer au moins une fois', 'Des combines autorisées par le jeu, sans triche.', [
          ['duel', 'Défie le chef d\'un repaire en duel', 'le repaire se rend', 1, 'En attaquant de jour, le chef te propose un combat à deux. Si tu gagnes, tous ses hommes déposent les armes. Si tu tombes, tout est perdu.'],
          ['fantome', 'Traverse un repaire sans être vu', 'énormément de Roublardise', 1, 'Entre la nuit et atteins le feu de camp en silence. Si l\'alarme sonne plus de quinze secondes, le repaire se ferme pour dix jours.'],
          ['parade', 'Sauve une ville rien qu\'en restant', '+5 de loyauté par jour', 2, 'Avec Charme 225 et l\'atout Parade, ta présence calme la ville. Une semaine suffit souvent.'],
          ['fians', 'Transforme des bandits en Fians', 'les meilleurs archers', 1, 'Capture des bandits des forêts, recrute-les, puis améliore-les avec l\'atout « Respect du vétéran ».'],
          ['ballade', 'Paie la chanson de ta gloire', '+200 d\'influence', 1, 'Un événement au hasard propose parfois une ballade contre 1 000 deniers. Si tu sers un royaume, accepte sans hésiter.'],
          ['epave', 'Démonte des navires pour l\'influence', '100 à 600 par navire', 1, 'Avec War Sails et 225 en Maître d\'équipage, abandonner un navire réparé donne de l\'influence selon sa coque. La source la plus forte en fin de partie.'],
          ['evasion', 'Fais évader un seigneur', '+15 de relation', 1, 'Libérer un prisonnier d\'un donjon ennemi te fait un ami précieux. Le libérer d\'une troupe vaincue donne 10.']
        ])
      ],
      savoirs: [
        su('Relâcher rapporte plus que vendre', 1, 'Un seigneur relâché après une discussion, c\'est environ 4 points de relation avec tout son clan. Dix batailles plus tard, tu as des vassaux prêts à te suivre.'),
        su('Le premier trajet du convoi', 1, 'Un convoi de War Sails démarre avec plus d\'argent en caisse qu\'il n\'en coûte, et devrait t\'en reverser une part chaque jour, comme une caravane. Il se rembourserait donc plus vite qu\'il n\'y paraît, s\'il survit.'),
        su('Chasser les bandits te fait des amis', 1, 'Vider un repaire donne +2 avec un notable dans chaque village proche. C\'est le moyen le plus rapide d\'ouvrir des places de recrutement dans toute une région.'),
        su('Les repaires ne sont pas placés au hasard', 1, 'Il y a 99 emplacements fixes sur la carte. Un repaire vidé peut donc revenir exactement au même endroit. Note ceux qui sont près de tes villes.'),
        su('Suivre les bandits', 1, 'Tu ne trouves pas leur camp ? Suis une bande sans l\'attaquer, surtout le soir. Les nouvelles bandes apparaissent la nuit, près d\'un repaire actif.'),
        su('Un tournoi donne aussi de l\'influence', 1, 'Une victoire en tournoi donne aussi 1 d\'influence si tu sers un royaume sans en être le roi. C\'est peu, mais gratuit.'),
        su('L\'influence peut passer sous zéro', 1, 'Rien ne te l\'interdit, mais tu ne peux plus rien dépenser avant d\'être remonté. Garde une marge quand des lois t\'en retirent chaque jour.')
      ],
      sources: [['Gamer of Passion, repaires', GOP + 'hideouts/'], ['Gamer of Passion, influence', GOP + 'influence/'], ['Gamer of Passion, relations', GOP + 'relations/'], ['Gamer of Passion, prisonniers', GOP + 'prisoners/']] }
  ];

  // La loyauté, écrite en premier, rejoint les autres chapitres au même format.
  const C = window.CONTENU, l = C.envies[0];
  window.CHAPITRES.splice(4, 0, { id: 'loyaute', nom: 'La loyauté', titre: l.titre, teinte: 'garance', image: 'ville', outil: 'loyaute', paliers: 1, texte: 'La loyauté au maximum : trois plans à suivre, un calculateur et les pièges.', plans: C.plans, savoirs: C.savoirs, sources: C.sources });
})();
