// Les 40 niveaux. Chaque lettre du « plan » est un moment du niveau, dans l'ordre :
//  p portes au choix      e échelle de +1 derrière une barrière (avec une horde à côté)
//  c caisse d'arme        m mur de trois portes, dont des pièges
//  h horde   r coureurs   k boucliers   b costauds   d drones   t lance-roquettes
//  g soldats captifs à délivrer     a drone d'appui à récupérer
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
  ['Ligne de boucliers', 'pkcephk', 'Les boucliers encaissent. Concentre le tir.'],
  ['Zone piégée', 'pmhgxeh', 'Ouvre la cage en tirant dessus : les soldats te rejoignent.'],
  ['Double assaut', 'pchheph', 'Les portes × multiplient toute ton escouade.'],
  ['Les gros bras', 'pcbhepgb', 'Un costaud au contact coûte quatre soldats.'],
  ['Le Frelon', 'pehrcpB', 'Boss : l’hélicoptère balaie des couloirs entiers.', 2],

  ['Entrée du canyon', 'phcepgh', 'Nouveau terrain, mêmes réflexes.'],
  ['Essaim', 'pdhcepd', 'Les drones zigzaguent et foncent sur toi.'],
  ['Embuscade', 'rpehmcrh', 'Les coureurs ouvrent le bal.'],
  ['Roquettes', 'pchtgept', 'Un cercle rouge au sol ? Bouge !'],
  ['Mastodonte blindé', 'phacpkB', 'Boss : il appelle des renforts.', 1],
  ['Convoi', 'pvhcepv', 'Un blindé au contact écrase tout.'],
  ['Mur de choc', 'pkcgebmk', 'Cherche la bonne porte avant la mêlée.'],
  ['Poudrière', 'pxacxeh', 'Les barils font le travail à ta place.'],
  ['Tempête de sable', 'prdhcgdr', 'Rapides, et de tous les côtés.'],
  ['La Batterie', 'pehtcpB', 'Boss : des salves de roquettes en série.', 3],

  ['Couvre-feu', 'pcheagkh', 'La ville est à eux. Plus pour longtemps.'],
  ['Toits hostiles', 'phcetdhct', 'Roquettes et drones ensemble.'],
  ['Marée rouge', 'pehghchxh', 'Très nombreux. Vraiment.'],
  ['Avenue bloquée', 'pvkacepv', 'Les blindés arrivent par l’avenue.'],
  ['Frelon de nuit', 'pcehdrpB', 'Boss : les couloirs s’allument avant le tir.', 2],
  ['Choix difficiles', 'pmhcmgmh', 'Certaines portes montent quand tu tires dessus.'],
  ['Brigade lourde', 'pbkcaebv', 'Il faut de la puissance, pas seulement du nombre.'],
  ['Essaim noir', 'pdgdcexd', 'Garde ta frappe pour la dernière vague.'],
  ['Dernier carrefour', 'phtcvepakh', 'Un peu de tout, sans pause.'],
  ['La Batterie lourde', 'pekgtcmB', 'Boss : reste en mouvement.', 3],

  ['Cercle polaire', 'pchegkpdh', 'Le froid ne les ralentit pas.'],
  ['Motoneiges', 'prrachprr', 'Des vagues éclair.'],
  ['Hangar 7', 'pvbgecvt', 'Ils défendent quelque chose.'],
  ['Blizzard', 'pdkchaxdk', 'Tiens la ligne.'],
  ['Le Colosse', 'pehbcpB', 'Boss : la machine qu’ils cachaient.', 4],
  ['Champ de mines', 'pxmcxgexmh', 'Barils et pièges à volonté.'],
  ['Colonne blindée', 'pvcvaekpv', 'Trois vagues de blindés.'],
  ['Assaut total', 'phrckgbedph', 'Toutes leurs unités, à la suite.'],
  ['Avant-poste zéro', 'pbtcvaekgvh', 'La dernière porte avant le cœur de la base.'],
  ['Colosse, dernier acte', 'phakecvpmB', 'Boss final. Tout se joue ici.', 4],
].map(([nom, plan, conseil, boss], i) => ({ n: i + 1, nom, plan, conseil, boss: boss || 0, monde: Math.floor(i / 10) }));

// niv : niveau où l'arme apparaît. cad cadence, deg dégâts, perce ennemis traversés, zone rayon d'explosion, portee en mètres,
// n projectiles par tir, rebond et arc : ennemis touchés en plus par ricochet ou par éclair. eff : puissance réelle mesurée.
export const ARMES = {
  fusil: { nom: 'Fusil d’assaut', mot: 'Fiable et précis', niv: 1, cad: 1, deg: 1, perce: 0, zone: 0, vit: 34, disp: .012, eff: 1, boss: 1 },
  rafale: { nom: 'Mitrailleuse', mot: 'Cadence doublée', niv: 4, cad: 2.1, deg: .8, perce: 0, zone: 0, vit: 38, disp: .035, eff: 1.65, boss: 1 },
  pompe: { nom: 'Fusil à pompe', mot: 'Dévastateur de près', niv: 6, cad: .55, deg: .85, perce: 1, zone: 0, vit: 34, disp: .13, n: 5, portee: 26, eff: 1.8, boss: .8 },
  percant: { nom: 'Fusil perforant', mot: 'Traverse trois ennemis', niv: 8, cad: .9, deg: 1, perce: 2, zone: 0, vit: 50, disp: .004, eff: 1.8, boss: 1.9 },
  ricochet: { nom: 'Ricochet', mot: 'Les balles rebondissent', niv: 11, cad: 1.05, deg: .85, perce: 0, zone: 0, vit: 36, disp: .015, rebond: 3, eff: 2, boss: 2 },
  grenade: { nom: 'Lance-grenades', mot: 'Explose en zone', niv: 14, cad: .6, deg: .6, perce: 0, zone: 1.25, vit: 26, disp: .02, eff: 1.9, boss: 5.5 },
  flammes: { nom: 'Lance-flammes', mot: 'Brûle tout devant toi', niv: 17, cad: 2.4, deg: .5, perce: 4, zone: 0, vit: 27, disp: .09, portee: 25, eff: 2.2, boss: 1.6 },
  minigun: { nom: 'Minigun', mot: 'Un mur de balles', niv: 20, cad: 3.6, deg: .75, perce: 0, zone: 0, vit: 42, disp: .05, eff: 2.4, boss: .9 },
  roquettes: { nom: 'Lance-roquettes', mot: 'Grosses explosions', niv: 24, cad: .38, deg: 1.1, perce: 0, zone: 2.1, vit: 28, disp: .01, eff: 2.5, boss: 6 },
  arc: { nom: 'Canon à arc', mot: 'L’éclair saute de cible en cible', niv: 28, cad: .85, deg: .95, perce: 0, zone: 0, vit: 44, disp: .01, arc: 4, eff: 2.7, boss: 3 },
  laser: { nom: 'Rail laser', mot: 'Traverse toute la colonne', niv: 32, cad: .7, deg: 1.15, perce: 12, zone: 0, vit: 90, disp: .002, eff: 2.9, boss: 3.2 },
};
export const debloque = n => Object.keys(ARMES).filter(a => ARMES[a].niv <= n);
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
// Difficulté choisie par le joueur : mult multiplie la force des vagues
export const DIFFICULTES = [
  { nom: 'Recrue', mult: .65, mot: 'Pour se détendre' },
  { nom: 'Soldat', mult: 1, mot: 'L’équilibre prévu' },
  { nom: 'Vétéran', mult: 1.3, mot: 'Peu d’erreurs permises' },
  { nom: 'Élite', mult: 1.65, mot: 'Arsenal renforcé conseillé' },
];
export const gainDiff = m => Math.max(.6, Math.min(2, .35 + .65 * m)); // plus c'est dur, plus ça rapporte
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
  { id: 'drone', nom: 'Drone d’appui', txt: () => 'Un drone tire à tes côtés' },
  { id: 'rebond', nom: 'Balles à rebond', txt: () => 'Chaque balle ricoche une fois de plus' },
  { id: 'arme', nom: 'Caisse mystère', txt: () => 'Une nouvelle arme, un rang plus haut' },
];
// Dureté de chaque niveau, calculée en faisant jouer un robot (voir essais.mjs). Plus grand = plus dur.
export const REGLAGE = [1.14, 1.41, 1.14, 2.4, 2.2, 2.4, 1.14, 1.14, 1.41, 2.2, 1.14, 2.4, 1.14, 2.2, 1.41, 2.4, 2.4, 1.76, 2.4, 1.76, 2.4, 0.65, 2.7, 2.2, 2.2, 2.7, 2.2, 2.7, 2.7, 2.2, 2.7, 2.7, 1.41, 2.7, 2.2, 2.7, 2.2, 2.7, 1.41, 2.2];
