// Tout le texte du guide. f : 2 = recoupé par plusieurs sources, 1 = une seule source.
window.CONTENU = {
  verifie: '27 décembre 2026',
  envies: [
    { id: 'loyaute', titre: 'Garder mes villes fidèles', teinte: 'garance', ouvert: 1, texte: 'La loyauté au maximum : trois plans à suivre, un calculateur et les pièges.' },
    { id: 'debut', titre: 'Bien lancer ma partie', teinte: 'guede', texte: 'Créer son personnage, réussir ses premières heures et éviter les erreurs qui coûtent cher.' },
    { id: 'or', titre: 'Devenir riche', teinte: 'ocre', texte: 'Commerce, ateliers, caravanes et forge : ce qui rapporte, et à quel moment de la partie.' },
    { id: 'armee', titre: 'Mener une armée redoutable', teinte: 'mousse', texte: 'Meilleures troupes, compagnons, moral, ordres de bataille et sièges.' },
    { id: 'fiefs', titre: 'Faire grandir mes fiefs', teinte: 'guede', texte: 'Nourriture, sécurité, bâtiments, garnison et choix du gouverneur.' },
    { id: 'royaume', titre: 'Fonder mon royaume', teinte: 'garance', texte: 'Influence, vassaux, politiques, mariage, héritiers et conquête de la carte.' },
    { id: 'heros', titre: 'Forger mon héros', teinte: 'ocre', texte: 'Quelles compétences monter, comment les monter vite, et où trouver le meilleur équipement.' },
    { id: 'mer', titre: 'Régner sur la mer', teinte: 'guede', texte: 'War Sails : navires, équipages, abordages et routes maritimes.' },
    { id: 'secrets', titre: 'Connaître les secrets', teinte: 'mousse', texte: 'Mécaniques cachées et combines, avec leur niveau de fiabilité.' }
  ],
  plans: [
    { id: 'conquise', nom: 'Je viens de la prendre', but: 'Passer les premiers jours sans révolte.', etapes: [
      { id: 'clemence', t: 'Choisis la clémence', gain: 'évite −15 ou −30', f: 1, d: 'Après le siège, laisse la population tranquille. Piller fait chuter la loyauté de 15 points, tout ravager de 30. Tu gagnes un peu d\'or, puis tu le paies pendant des semaines.' },
      { id: 'garde', t: 'Reste dans la ville, ou laisse une vraie garnison', gain: 'bloque la révolte', f: 1, d: 'Une ville ne se soulève pas tant que tu es à l\'intérieur. Si tu dois partir, vise une centaine de soldats de rang 3 : la révolte compare la force de la milice à celle de ta garnison.' },
      { id: 'vivres', t: 'Remplis les réserves de nourriture', gain: 'évite −1 à −2 par jour', f: 2, d: 'Vends ou dépose du grain, du poisson et de la viande dès le premier jour. Une ville qui a faim perd de la loyauté, et sa garnison fond en même temps.' },
      { id: 'fete', t: 'Arrête les chantiers et lance la fête', gain: '+3 par jour', f: 2, d: 'Dans la gestion de la ville, vide la file de construction, puis choisis « Fête et jeux » (Festival and Games) comme activité par défaut. Un seul chantier en cours suffit à annuler le bonus.' },
      { id: 'gouverneur', t: 'Envoie un gouverneur qui sait commander', gain: '+1 à +4,5 par jour', f: 2, d: 'Cherche un compagnon avec 75 en Commandement et l\'atout Heroic Leader. Il ne sert à rien pendant le trajet : le bonus commence quand il arrive.' },
      { id: 'lois', t: 'Fais voter deux lois', gain: '+3 par jour', f: 2, d: 'Propose la remise des dettes (Forgiveness of Debts, +2), puis les tribuns du peuple (Tribunes of the People, +1, villes seulement). Ce sont les deux meilleures lois pour la loyauté.' },
      { id: 'ordre', t: 'Fais remonter la sécurité', gain: 'jusqu\'à +3,5 par jour', f: 1, d: 'Une ville à 0 de sécurité perd 2,5 de loyauté par jour. À 100, elle en gagne 1. Nettoie les repaires de bandits autour, protège les villages et garnis les remparts.' }
    ] },
    { id: 'cent', nom: 'Je vise 100', but: 'Il faut +5 par jour, une fois tout additionné.', etapes: [
      { id: 'base', t: 'Vérifie que rien ne la tire vers le bas', gain: 'le point de départ', f: 2, d: 'Ouvre le détail de la loyauté et lis chaque ligne négative. Supprimer une perte vaut autant que gagner un bonus.' },
      { id: 'cinq', t: 'Trouve le gouverneur aux cinq atouts', gain: '+4,5 par jour', f: 2, d: 'Commandement 75, Médecine 200, Athlétisme 175, Arc 150 et Équitation 50. Personne n\'a tout au début : commence par Commandement et Équitation, les plus rapides à atteindre.' },
      { id: 'notables', t: 'Mets les notables de ton côté', gain: '+0,5 chacun', f: 2, d: 'Rends-leur service jusqu\'à 50 de relation. S\'ils soutiennent déjà un autre seigneur, il en faut 100. Avec cinq notables, tu gagnes 2,5 par jour, sans rien payer.' },
      { id: 'quetes', t: 'Règle les problèmes de la ville', gain: 'évite −0,1 à −1 chacun', f: 1, d: 'Chaque souci laissé en plan pèse un peu tous les jours. Un compagnon peut s\'en charger pendant que tu fais autre chose.' },
      { id: 'tribunal', t: 'Construis le tribunal jusqu\'au niveau 3', gain: '+1 par jour', f: 2, d: 'Attends d\'avoir une loyauté solide : pendant les travaux, la fête s\'arrête. En revanche, au-dessus de 75, les chantiers avancent plus vite.' },
      { id: 'relance', t: 'Relance la fête après chaque chantier', gain: '+3 par jour', f: 2, d: 'C\'est l\'oubli classique. Vérifie que l\'activité par défaut est toujours « Fête et jeux », et pas l\'entraînement de la milice.' },
      { id: 'culture', t: 'Confie les villes étrangères au bon clan', gain: 'supprime −3 par jour', f: 2, d: 'La perte vient de la culture du clan propriétaire, pas de celle du royaume. Si tu es roi, donne la ville à un vassal de la même culture qu\'elle, et garde celles de ta propre culture.' }
    ] },
    { id: 'chateau', nom: 'C\'est un château', but: 'Les règles y sont plus dures, mais le danger est moindre.', etapes: [
      { id: 'calme', t: 'Ne panique pas si elle est basse', gain: 'pas de révolte', f: 1, d: 'Seules les villes se soulèvent. Un château étranger se stabilise souvent autour de 20 : il rapporte et construit moins, mais tu le gardes.' },
      { id: 'dettes', t: 'Vote la remise des dettes', gain: '+2 par jour', f: 1, d: 'C\'est la loi utile ici. Les tribuns du peuple ne comptent que dans les villes.' },
      { id: 'gouv', t: 'Nomme un gouverneur avec des atouts de loyauté', gain: 'jusqu\'à +4,5 par jour', f: 2, d: 'C\'est ton meilleur levier, puisque la fête, le tribunal et les notables n\'existent pas dans un château.' },
      { id: 'bandits', t: 'Chasse les bandits du coin', gain: 'sécurité', f: 1, d: 'Un repaire proche retire 2 de sécurité par jour. Le détruire supprime cette perte.' }
    ] }
  ],
  paliers: [
    { min: 75, nom: 'Prospère', t: 'Jusqu\'à 20 % d\'impôts et de vitesse de chantier en plus. Avec assez de nourriture, la prospérité monte aussi.' },
    { min: 50, nom: 'Stable', t: 'Tout fonctionne normalement.' },
    { min: 'agitee', nom: 'Fragile', t: 'Tu perds jusqu\'à 30 % des impôts et de la vitesse des chantiers.' },
    { min: 'revolte', nom: 'Agitée', t: 'Les ateliers s\'arrêtent, et tu perds jusqu\'à la moitié des impôts.' },
    { min: 0, nom: 'Au bord de la révolte', t: 'Chaque jour, la ville peut se soulever si sa milice est plus forte que ta garnison.' }
  ],
  savoirs: [
    { t: 'La loyauté est un ressort', f: 2, d: 'Chaque jour, le jeu la ramène vers 50, d\'un dixième de l\'écart. C\'est pour ça qu\'elle finit toujours par se figer. Pour tenir à 75, il faut gagner 2,5 par jour au total. Pour tenir à 100, il faut 5.' },
    { t: 'Le gouverneur n\'a plus besoin d\'être du pays', f: 2, d: 'Beaucoup de guides disent encore le contraire. Depuis la version 1.5, sa culture ne change plus rien à la loyauté. Avant, elle comptait pour +1 ou −1. Choisis-le pour ses atouts.' },
    { t: 'Un gouverneur honnête accélère la montée', f: 2, d: 'Avec le trait Honnête ou Honorable, les jours où la loyauté monte comptent 10 ou 20 % de plus. Cela va plus vite, mais le plafond reste le même. Un gouverneur cruel, lui, réduit le risque de révolte.' },
    { t: 'La Parade, l\'arme secrète', f: 2, d: 'Avec Charme 225 et l\'atout Parade, tu apportes +5 par jour tant que tu attends dans ta propre ville. Parfait pour sauver une ville pendant une semaine. Attention, il faut le choisir à la place de Public Speaker.' },
    { t: 'War Sails : l\'œil du corbeau', f: 2, d: 'Un gouverneur avec 125 en Shipmaster et l\'atout Raven Eye donne +1 à chaque bateau de pêche qui rentre au port. À réserver aux villes qui ont des villages de pêcheurs.' },
    { t: 'Une ville révoltée repart à 100', f: 1, d: 'Après une révolte, les rebelles tiennent une ville à 100 de loyauté, et un siège ne remet pas ce chiffre à zéro. La reprendre peut donc régler le problème. C\'est risqué : essaie sur une sauvegarde à part.' }
  ],
  sources: [
    ['Gamer of Passion, guide 1.5.7', 'https://gamerofpassion.com/bannerlord-loyalty/'],
    ['Slyther Games, guide de décembre 2025', 'https://www.slythergames.com/2025/12/19/mount-blade-2-bannerlord-how-to-increase-loyalty/'],
    ['AccountShark, résumé de la mise à jour 1.5.7', 'https://accountshark.net/blog/mount-and-blade-2-bannerlord-v1-5-7-war-sails-v1-3-7-update-ferries-advanced-starting-options-mooring-blood-feuds'],
    ['Discussion de joueurs sur la 1.5.4', 'https://steamcommunity.com/app/261550/discussions/0/586188313445020009/']
  ]
};
