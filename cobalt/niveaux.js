// Les 40 niveaux. Chaque lettre du « plan » est un moment du niveau, dans l'ordre :
//  p portes au choix      e échelle de +1 derrière une barrière (avec une horde à côté)
//  c caisse d'arme        m mur de trois portes, dont des pièges
//  h horde   r coureurs   k boucliers   b costauds   d drones   t lance-roquettes
//  v véhicule blindé      x horde avec barils explosifs     B boss (1 à 4)
// Pour modifier un niveau : change son plan. La difficulté s'ajuste toute seule.
export const MONDES = [
  { nom: 'La Digue', sous: 'Plein jour, mer calme' },
  { nom: 'Le Canyon', sous: 'Poussière et soleil bas' },
  { nom: 'La Ville éteinte', sous: 'Nuit, couvre-feu' },
  { nom: 'La Base polaire', sous: 'Froid extrême' },
];
export const NIVEAUX = [
  ['Premier contact', 'phph', 'Glisse ton doigt pour déplacer l’escouade. Elle tire toute seule.'],
  ['Forcer le passage', 'pehph', 'Détruis la barrière pour atteindre les renforts derrière.'],
  ['Au pas de course', 'prhepr', 'Les coureurs arrivent vite : vise-les en premier.'],
  ['Caisse de munitions', 'pcheph', 'Une caisse détruite donne une nouvelle arme.'],
  ['Le Mastodonte', 'pehcpB', 'Boss : évite les zones rouges au sol.', 1],
  ['Ligne de boucliers', 'pkephk', 'Les boucliers encaissent. Concentre le tir.'],
  ['Zone piégée', 'pmhxeh', 'Tire sur un baril pour tout faire sauter autour.'],
  ['Double assaut', 'phhepkh', 'Garde la frappe aérienne pour les moments chauds.'],
  ['Les gros bras', 'pcbhepb', 'Un costaud au contact coûte quatre soldats.'],
  ['Le Frelon', 'pehrcpB', 'Boss : l’hélicoptère balaie des couloirs entiers.', 2],

  ['Entrée du canyon', 'phepxh', 'Nouveau terrain, mêmes réflexes.'],
  ['Essaim', 'pdhepd', 'Les drones zigzaguent et foncent sur toi.'],
  ['Embuscade', 'rpehmrh', 'Les coureurs ouvrent le bal.'],
  ['Roquettes', 'pthcet', 'Un cercle rouge au sol ? Bouge !'],
  ['Mastodonte blindé', 'phecpkB', 'Boss : il appelle des renforts.', 1],
  ['Convoi', 'pvhepv', 'Un blindé au contact écrase tout.'],
  ['Mur de choc', 'pkkebmk', 'Cherche la bonne porte avant la mêlée.'],
  ['Poudrière', 'pxxehx', 'Les barils font le travail à ta place.'],
  ['Tempête de sable', 'prdhepdr', 'Rapides, et de tous les côtés.'],
  ['La Batterie', 'pehtcpB', 'Boss : des salves de roquettes en série.', 3],

  ['Couvre-feu', 'phepkh', 'La ville est à eux. Plus pour longtemps.'],
  ['Toits hostiles', 'ptdhept', 'Roquettes et drones ensemble.'],
  ['Marée rouge', 'pehhhxh', 'Très nombreux. Vraiment.'],
  ['Avenue bloquée', 'pvkecpv', 'Les blindés arrivent par l’avenue.'],
  ['Frelon de nuit', 'pedrcpB', 'Boss : les couloirs s’allument avant le tir.', 2],
  ['Choix difficiles', 'pmhmemh', 'Certaines portes montent quand tu tires dessus.'],
  ['Brigade lourde', 'pbkebvb', 'Il faut de la puissance, pas seulement du nombre.'],
  ['Essaim noir', 'pdddexd', 'Garde ta frappe pour la dernière vague.'],
  ['Dernier carrefour', 'phtvepkh', 'Un peu de tout, sans pause.'],
  ['La Batterie lourde', 'pektcmB', 'Boss : reste en mouvement.', 3],

  ['Cercle polaire', 'phekpdh', 'Le froid ne les ralentit pas.'],
  ['Motoneiges', 'prrehprr', 'Des vagues éclair.'],
  ['Hangar 7', 'pvbecvt', 'Ils défendent quelque chose.'],
  ['Blizzard', 'pdkhexdk', 'Tiens la ligne.'],
  ['Le Colosse', 'pehbcpB', 'Boss : la machine qu’ils cachaient.', 4],
  ['Champ de mines', 'pxmxexmh', 'Barils et pièges à volonté.'],
  ['Colonne blindée', 'pvvekvpv', 'Trois vagues de blindés.'],
  ['Assaut total', 'phrkbedph', 'Toutes leurs unités, à la suite.'],
  ['Avant-poste zéro', 'pbtvekdvh', 'La dernière porte avant le cœur de la base.'],
  ['Colosse, dernier acte', 'phkecvpmB', 'Boss final. Tout se joue ici.', 4],
].map(([nom, plan, conseil, boss], i) => ({ n: i + 1, nom, plan, conseil, boss: boss || 0, monde: Math.floor(i / 10) }));

export const ARMES = {
  fusil: { nom: 'Fusil d’assaut', cad: 1, deg: 1, perce: 0, zone: 0, vit: 32, disp: .012 },
  rafale: { nom: 'Mitrailleuse', cad: 2.1, deg: .8, perce: 0, zone: 0, vit: 36, disp: .035 },
  percant: { nom: 'Fusil perforant', cad: .9, deg: 1, perce: 2, zone: 0, vit: 46, disp: .004 },
  grenade: { nom: 'Lance-grenades', cad: .6, deg: .55, perce: 0, zone: 1.25, vit: 24, disp: .02 },
};
export const ENNEMIS = {
  fant: { pv: 1, v: 1.7, poids: .5, r: .4 },
  cour: { pv: .8, v: 4.4, poids: .5, r: .38 },
  cost: { pv: 15, v: 1.3, poids: 4, r: .8 },
  boucl: { pv: 5, v: 1.4, poids: 1, r: .5 },
  lanc: { pv: 5, v: 2.2, poids: 1, r: .45 },
  drone: { pv: 3, v: 3.4, poids: 1, r: .55 },
  blind: { pv: 90, v: .9, poids: 10, r: 1.5 },
};
export const BOSS = [null,
  { nom: 'Mastodonte', r: 2.2, z: -19, cycle: ['obus', 'obus', 'renfort'] },
  { nom: 'Frelon', r: 1.9, z: -17, cycle: ['couloir', 'obus', 'couloir', 'drones'] },
  { nom: 'La Batterie', r: 2.2, z: -21, cycle: ['salve', 'obus', 'salve', 'renfort'] },
  { nom: 'Le Colosse', r: 2.4, z: -19, cycle: ['couloir', 'salve', 'renfort', 'obus', 'drones'] },
];
export const AMELIOS = {
  effectif: { nom: 'Effectif', max: 10, txt: n => `Départ avec ${1 + n} soldat${n ? 's' : ''}` },
  degats: { nom: 'Munitions', max: 10, txt: n => `Dégâts +${n * 10} %` },
  cadence: { nom: 'Cadence', max: 10, txt: n => `Cadence de tir +${n * 6} %` },
  gilet: { nom: 'Gilets', max: 10, txt: n => `${n * 4} % de chances de survivre à un choc` },
  frappe: { nom: 'Frappe aérienne', max: 10, txt: n => `Recharge +${n * 12} %` },
  butin: { nom: 'Butin', max: 10, txt: n => `Pièces gagnées +${n * 10} %` },
};
export const prix = n => Math.round(50 * Math.pow(1.5, n) / 5) * 5;
export const BONUS = [
  { id: 'renfort', nom: 'Renforts', txt: n => `+${n} soldats tout de suite` },
  { id: 'cadence', nom: 'Chargeurs rapides', txt: () => 'Cadence de tir +20 %' },
  { id: 'degats', nom: 'Balles lourdes', txt: () => 'Dégâts +20 %' },
  { id: 'perce', nom: 'Pointes acier', txt: () => 'Les balles traversent un ennemi de plus' },
  { id: 'critique', nom: 'Tireurs d’élite', txt: () => '12 % de tirs à dégâts ×4' },
  { id: 'gilet', nom: 'Plaques', txt: () => '+10 % de chances de survivre à un choc' },
  { id: 'frappe', nom: 'Liaison radio', txt: () => 'Frappe aérienne : recharge +30 %' },
  { id: 'givre', nom: 'Barbelés', txt: () => 'Ennemis ralentis de 8 %' },
  { id: 'arme', nom: 'Caisse mystère', txt: () => 'Une nouvelle arme au hasard' },
];
// Dureté de chaque niveau, calculée en faisant jouer un robot (voir essais.mjs). Plus grand = plus dur.
export const REGLAGE = [1, 1.5, 1.2, 2.2, 2, 1.1, .95, .6, 1.6, 1.8, .95, 2.4, 1.3, .6, 2.2, 1.6, 1.45, 1.1, 1.6, .8, 1.45, 1.05, 1.85, 2.1, 2.7, 2.1, 1.9, 2.1, 1.65, 2.5, 2.5, 1.7, 1.45, 1.9, 2.8, 1.7, 2.5, 2.1, 2.1, 2.8];
