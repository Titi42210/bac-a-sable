// Règles de la loyauté : uniquement du calcul, sans affichage.
(function (g) {
  const VERSIONS = {
    recente: { nom: '1.5.4 et après', revolte: 25, agitee: 35, neutre: 60, pire: 2.5 },
    ancienne: { nom: '1.5.3 et avant', revolte: 15, agitee: 25, neutre: 50, pire: 2 }
  };
  // « chateau » : le levier marche aussi dans un château. « v » : réservé à une version.
  const LEVIERS = [
    { id: 'fete', gain: 3, nom: 'Festival et jeux par défaut', aide: 'Seulement si aucun chantier n\'est en cours.', groupe: 'ville' },
    { id: 'tribunal', max: 3, gains: [0, .3, .6, 1], nom: 'Tribunal', aide: 'Niveau du bâtiment.', groupe: 'ville' },
    { id: 'notables', min: -5, max: 5, pas: .5, nom: 'Notables', aide: 'Ceux qui te soutiennent, moins ceux qui te sont hostiles.', groupe: 'ville' },
    { id: 'quetes', max: 6, pas: -.5, nom: 'Problèmes non réglés', aide: 'Compte 1 cran par petit souci, 2 pour un gros.', groupe: 'ville' },
    { id: 'faim', max: 2, gains: [0, -1, -2], nom: 'Famine', aide: 'Cran 2 après deux semaines sans nourriture.', groupe: 'ville', chateau: 1 },
    { id: 'chef', gain: 1, nom: 'Commandement 75', aide: 'Atout « Chef héroïque ».', groupe: 'gouverneur', chateau: 1 },
    { id: 'medecin', gain: 1, nom: 'Médecine 200', aide: 'Atout « Médecin du peuple ».', groupe: 'gouverneur', chateau: 1 },
    { id: 'athlete', gain: 1, nom: 'Athlétisme 175', aide: 'Atout « Résistant ».', groupe: 'gouverneur', chateau: 1 },
    { id: 'archer', gain: 1, nom: 'Arc 150', aide: 'Atout « Discipline ».', groupe: 'gouverneur', chateau: 1 },
    { id: 'cavalier', gain: .5, nom: 'Équitation 50', aide: 'Atout « Montures solides ».', groupe: 'gouverneur', chateau: 1 },
    { id: 'dettes', gain: 2, nom: 'Effacement des dettes', aide: 'Loi du royaume.', groupe: 'royaume', chateau: 1 },
    { id: 'tribuns', gain: 1, nom: 'Tribuns du peuple', aide: 'Loi du royaume, villes seulement.', groupe: 'royaume' },
    { id: 'paturage', gain: .5, nom: 'Droits de pâturages', aide: 'Loi du royaume.', groupe: 'royaume' },
    { id: 'jury', gain: .5, nom: 'Jugement par jury', aide: 'Loi du royaume.', groupe: 'royaume' },
    { id: 'monnaie', gain: -1, nom: 'Dévaluation de la monnaie', aide: 'Loi du royaume. À éviter.', groupe: 'royaume' },
    { id: 'parade', gain: 5, nom: 'Parade, toi sur place', aide: 'Charme 225. Compte seulement pendant que tu attends en ville.', groupe: 'toi' }
  ];
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));

  function securite(s, v) {
    return s >= v.neutre ? (s - v.neutre) / (100 - v.neutre) : -(v.neutre - s) / v.neutre * v.pire;
  }
  function gainDe(l, val) { return l.gains ? l.gains[val || 0] : l.pas ? (val || 0) * l.pas : val ? l.gain : 0; }
  function utilisable(l, e) { return e.lieu !== 'chateau' || !!l.chateau; }

  // e : { version, lieu, loyaute, securite, culture, gouverneur, leviers }
  function lignes(e) {
    const v = VERSIONS[e.version], r = [];
    if (e.culture === 'autre') r.push({ nom: 'Culture de ton clan différente', gain: -3 });
    if (e.version === 'ancienne' && e.gouverneur !== 'aucun') r.push({ nom: 'Culture du gouverneur', gain: e.gouverneur === 'meme' ? 1 : -1 });
    const s = securite(e.securite, v);
    if (Math.abs(s) > .004) r.push({ nom: 'Sécurité à ' + Math.round(e.securite), gain: s });
    for (const l of LEVIERS) { const g = utilisable(l, e) ? gainDe(l, e.leviers[l.id]) : 0; if (g) r.push({ nom: l.nom, gain: g }); }
    return r;
  }
  const somme = e => lignes(e).reduce((t, l) => t + l.gain, 0);
  // Chaque jour, le jeu ramène la loyauté vers 50 d'un dixième de l'écart.
  const repos = e => borne(50 + 10 * somme(e), 0, 100);
  function jours(e, n) {
    const s = somme(e), r = [e.loyaute];
    for (let i = 0; i < n; i++) { const l = r[i]; r.push(borne(l + s + (50 - l) * .1, 0, 100)); }
    return r;
  }
  // Le geste encore disponible qui rapporte le plus.
  function meilleur(e) {
    let m = null;
    for (const l of LEVIERS) {
      if (!utilisable(l, e) || l.groupe === 'toi' || (l.gain || 0) < 0) continue;
      const val = e.leviers[l.id] || 0;
      const cible = l.gains || l.pas < 0 ? (l.id === 'tribunal' ? 3 : 0) : l.pas ? 5 : 1;
      const g = gainDe(l, cible) - gainDe(l, val);
      if (g > .01 && (!m || g > m.gain)) m = { id: l.id, nom: l.nom, val: cible, gain: g };
    }
    const s = 1 - securite(e.securite, VERSIONS[e.version]);
    if (s > .4 && (!m || s > m.gain)) m = { id: 'securite', nom: 'Sécurité à 100', val: 100, gain: s };
    return m;
  }
  g.Regles = { VERSIONS, LEVIERS, securite, gainDe, utilisable, lignes, somme, repos, jours, meilleur };
})(typeof window === 'undefined' ? globalThis : window);
