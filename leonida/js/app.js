(async function () {
  'use strict';
  const VERSION = 23;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const norme = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").toLowerCase();
  const nb = n => Number(n).toLocaleString('fr-FR');
  const plur = (n, un, des) => `${nb(n)} ${n > 1 ? des || un + 's' : un}`;
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[n] || ICONES['map-pin']}"/></svg>`;
  const large = matchMedia('(min-width:900px)');
  $$('[data-ic]').forEach(x => { x.innerHTML = ic(x.dataset.ic); });

  // ================= Données =================
  const charger = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
  let G, C, S, X, B, Z, A, R, T, E;
  try { [G, C, X, B, Z, A, R, T, E, S] = await Promise.all([charger('data/guide.json'), charger('data/carte.json'), charger('data/lieux.json'), charger('data/blindes.json'), charger('data/secteurs.json'), charger('data/argent.json'), charger('data/rues.json'), charger('data/tenues.json'), charger('data/especes.json'), charger('../data/gta6-secrets.json').catch(() => ({ elements: [], sources: {}, absent: true }))]); }
  catch { $('#page').innerHTML = '<div class="vide"><h1>Le guide ne se charge pas</h1><p>Vérifie ta connexion, puis recharge la page.</p><button class="bouton vif" onclick="location.reload()">Recharger</button></div>'; return; }

  const CAT = {}, LIEU = {};
  C.cats.forEach(c => { CAT[c.id] = c; c.lieux = []; });
  for (const [c, id, nom, x, y, z, note] of C.lieux) {
    const k = C.cats[c], l = { id, nom, x, y, zone: C.zones[z], note: note || '', cat: k, coul: k.co, icone: k.ic, tick: !!k.t };
    LIEU[id] = l; k.lieux.push(l);
  }
  const BLINDE = Object.fromEntries(B.voitures.flatMap(g => g.l).map(o => [o.p, o.id]));
  const SECRETS = S.elements.map(s => ({ ...s, sid: s.id, id: 'se-' + s.id }));

  // Retrouve un quartier ou un lieu connu dans une phrase, pour l'ouvrir sur la carte.
  const VAGUES = new Set(['mid', 'lot', '223', 'prison', 'leonida', 'landmark', 'goliath', 'airfield']);
  const NOMS = Object.entries(C.noms).map(([n, p]) => ({ n, c: norme(n), x: p[0], y: p[1] })).filter(o => o.c.length > 3 && !VAGUES.has(o.c) && !/^\W/.test(o.c));
  const COMTES = /county$|^vice city$|^vice beach$|^grassrivers$/;
  NOMS.sort((a, b) => COMTES.test(a.c) - COMTES.test(b.c) || b.c.length - a.c.length);
  const caches = new Map();
  function zoneDe(texte) {
    const t = ' ' + norme(texte).replace(/[^a-z0-9']+/g, ' ') + ' ';
    if (caches.has(t)) return caches.get(t);
    const r = NOMS.find(o => t.includes(' ' + o.c.replace(/[^a-z0-9']+/g, ' ') + ' ')) || null;
    caches.set(t, r); return r;
  }

  // ================= Progression =================
  const fait = id => !!ETAT.lit('f', id);
  const cle = o => o.p || o.id; // un véhicule repéré sur la carte partage la coche de son repère
  const cocher = (ids, v) => ETAT.modifier(Object.fromEntries(ids.map(i => ['f/' + i, v ? 1 : null])));
  const compte = ids => { let n = 0; for (const i of ids) if (fait(i)) n++; return [n, ids.length]; };
  const plat = (l, k) => l.flatMap(g => g[k]);
  const idsCat = c => CAT[c].lieux.map(l => l.id);
  const idsGroupes = gs => C.cats.filter(c => gs.includes(c.g) && c.t).flatMap(c => idsCat(c.id));
  const IDS = {
    histoire: plat(G.histoire, 'm').map(m => m.id), missions: plat(G.annexes, 'm').map(m => m.id), secrets: SECRETS.map(s => s.id),
    armes: [...G.armes, ...G.uniques, ...G.equipement].map(cle), vehicules: [...G.vehicules, ...G.standouts].map(cle),
    collections: idsGroupes(['coll', 'cartes']), activites: idsGroupes(['act', 'casc', 'crime']).filter(i => LIEU[i].cat.id !== 'safes'), coffres: G.coffres.map(c => c.id),
    animaux: plat(G.animaux, 'l').map(a => a.id), defis: plat(G.defis, 'l').map(d => d.id), trophees: G.trophees.map(t => t.id),
    lieux: [...plat(X.visiter, 'l'), ...plat(X.faire, 'l'), ...plat(X.epaves, 'l')].map(cle).concat(plat(X.wyman, 'l')),
    argent: [...plat(A.butins, 'l'), ...plat(A.autos, 'l')].filter(o => !o.rep).map(cle),
    blindes: [...plat(B.voitures, 'l'), ...plat(B.versions, 'l')].map(cle),
  };
  const SEC = {
    accueil: ['Accueil', 'house'], carte: ['Carte', 'map'], autour: ['Autour de moi', 'locate', 'hero'],
    histoire: ['Histoire', 'book-open', 'histoire'], missions: ['Missions annexes', 'users', 'histoire'], defis: ['Défis', 'medal', 'activites'], trophees: ['Trophées', 'trophy', 'collection'], cent: ['Objectif 100 %', 'percent', 'hero'],
    secrets: ['Secrets', 'sparkles', 'secrets'], lieux: ['Lieux insolites', 'camera', 'activites'], collections: ['Collections', 'gem', 'collection'], animaux: ['Animaux', 'paw-print', 'animaux'],
    armes: ['Armes', 'crosshair', 'armes'], vehicules: ['Véhicules', 'car-front', 'vehicules'], blindes: ['Véhicules blindés', 'shield-check', 'vehicules'],
    argent: ['Argent facile', 'banknote', 'coffres'], tenues: ['Tenues', 'shirt', 'collection'],
    rues: ['Rues', 'signpost', 'activites'],
    codes: ['Codes de triche', 'gamepad-2', 'codes'], coffres: ['Coffres et digicodes', 'vault', 'coffres'], activites: ['Activités', 'flag', 'activites'], radios: ['Radios', 'radio', 'vehicules'],
    notes: ['Mes notes', 'notebook-pen', 'hero'], reglages: ['Synchro et réglages', 'settings', 'hero'],
  };
  const MENU = [['', ['accueil', 'carte', 'autour', 'rues']], ['Progresser', ['histoire', 'missions', 'defis', 'trophees', 'cent']], ['Chercher', ['secrets', 'lieux', 'collections', 'animaux']], ['S\'équiper', ['argent', 'armes', 'vehicules', 'blindes', 'tenues']], ['Sous la main', ['codes', 'coffres', 'activites', 'radios', 'notes', 'reglages']]];
  const total = () => { const s = new Set(Object.values(IDS).flat()); return compte([...s]); };
  const pc = ([a, b]) => b ? (a === b ? 100 : Math.min(99, Math.floor(a / b * 100))) : 0;
  const barre = c => `<span class="barre"><i style="--p:${c[1] ? c[0] / c[1] : 0}"></i></span>`;

  // ================= Petits éléments =================
  const coche = (id, nom, attr = 'data-coche') => `<button class="coche" role="checkbox" aria-checked="${attr === 'data-coche' ? fait(id) : !!ETAT.lit('e', id)}" ${attr}="${e(id)}" aria-label="${e(nom)}">${ic('check')}</button>`;
  const DETAIL = {};
  // Animaux sans photo du jeu : photo réelle de l'espèce, avec son auteur et sa licence.
  const espece = i => { const x = E[i]; return x ? `<p class="note credit"><b>Photo réelle${x[0] ? ` de l'espèce (${e(x[0])})` : ' de la race'}, pas du jeu.</b>${x[4] ? ' Dans le jeu, sa couleur ou son allure est différente.' : ''} <a href="${e(x[3])}" target="_blank" rel="noopener">${e(x[1] || 'Auteur')}, ${e(x[2])}</a></p>` : ''; };
  function ligne(o) {
    const id = cle(o), im = vignette(o.id), plus = o.detail;
    if (im) o = { ...o, detail: () => `<img class="grande" src="${im}" alt="${e(o.nom)}, ${E[o.id] ? 'photo réelle' : 'photo prise dans le jeu'}">${espece(o.id)}${plus ? plus() : ''}` };
    if (o.detail) DETAIL[o.id] = o.detail;
    const tete = `${im ? `<img class="vignette" src="${im}" alt="" loading="lazy" decoding="async">` : ''}<span class="noms"><strong>${o.titre}</strong>${o.sous ? `<small>${o.sous}</small>` : ''}</span>${o.droite || ''}`;
    return `<article class="ligne${o.tick !== false && fait(id) ? ' fait' : ''}" data-ligne="${e(o.id)}">
      ${o.tick === false ? '' : coche(id, o.nom)}
      ${o.detail ? `<button class="corps" aria-expanded="false" data-ouvre="${e(o.id)}">${tete}${ic('chevron-down', 'fleche')}</button>` : `<div class="corps">${tete}</div>`}
      ${o.carte || ''}${o.detail ? '<div class="detail"><div></div></div>' : ''}</article>`;
  }
  const bCarte = (ids, titre, court) => ids.length ? `<button class="${court ? 'voir' : 'bouton'}" data-act="voir" data-ids="${ids.join(',')}" data-titre="${e(titre)}" ${court ? 'aria-label="Voir sur la carte"' : ''}>${ic('map-pin')}${court ? '' : ids.length > 1 ? `Voir les ${ids.length} points sur la carte` : 'Voir sur la carte'}</button>` : '';
  const bZone = (texte, titre) => { const z = texte && zoneDe(texte); return z ? `<button class="bouton" data-act="zone" data-x="${z.x}" data-y="${z.y}" data-titre="${e(titre)}" data-nom="${e(z.n)}">${ic('map')}Zone sur la carte : ${e(z.n)}</button>` : ''; };
  const banniere = (k, texte, ids) => {
    const c = ids && compte(ids);
    return `<header class="banniere" style="--img:url(images/${SEC[k][2]}.webp)"><div><h1>${SEC[k][0]}</h1>${texte ? `<p>${texte}</p>` : ''}${c ? `<div class="avance" data-avance="${k}">${barre(c)}<span>${nb(c[0])} sur ${nb(c[1])}</span></div>` : ''}</div></header>`;
  };
  const puces = (l, actif, act = 'filtre') => `<div class="puces" role="group" aria-label="Filtres">${l.map(([v, n]) => `<button data-act="${act}" data-v="${e(v)}" aria-pressed="${v === actif}">${e(n)}</button>`).join('')}</div>`;
  const outils = (F, ph, plus = '', masque = true) => `<div class="outils"><label class="champ">${ic('search')}<input type="search" data-cherche placeholder="${e(ph)}" aria-label="${e(ph)}" value="${e(F.q)}" autocomplete="off"></label>${plus}${masque ? `<button class="bouton bascule" data-act="masquer" aria-pressed="${!!F.m}">${ic(F.m ? 'eye-off' : 'eye')}<span>Reste à faire</span></button>` : ''}</div>`;
  const rien = t => `<div class="vide"><p>${t || 'Rien ne correspond à ta recherche.'}</p><button class="bouton" data-act="raz">Effacer les filtres</button></div>`;
  const bloc = (titre, lignes, ids, extra = '') => lignes ? `<section class="bloc"><div class="tete"><h2>${titre}</h2>${ids ? `<span class="nb">${compte(ids).map(nb).join(' / ')}</span>${tout(ids)}` : ''}</div>${extra}${lignes}</section>` : '';
  const LOTS = []; const tout = ids => { LOTS.push(ids); return `<button class="lien" data-act="lot" data-v="${LOTS.length - 1}">${compte(ids)[0] === ids.length ? 'Tout décocher' : 'Tout cocher'}</button>`; };
  const info = l => { const x = l.filter(a => a[1]); return x.length ? `<dl class="infos">${x.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''; };
  const jauge = (n, v, max = 10) => v == null || v === '' ? '' : `<div class="jauge"><span>${n}</span><b>${String(v).replace('.', ',')}</b><span class="barre"><i style="--p:${v / max}"></i></span></div>`;
  const prix = p => p ? nb(String(p).replace(/\s/g, '')) + ' $' : '';

  // ================= Rubriques =================
  const FILTRES = {}; const filtre = k => FILTRES[k] || (FILTRES[k] = { q: '', f: '', m: false, t: '' });
  const garde = (F, id, ...textes) => (!F.m || !fait(id)) && (!F.q || norme(F.q).split(/\s+/).every(m => norme(textes.join(' ')).includes(m)));
  const VUES = {};

  VUES.accueil = () => {
    const t = total(), tuile = (k, cl = '') => { const c = compte(IDS[k]); return `<a class="tuile ${cl}" href="#/${k}" style="--img:url(images/${SEC[k][2]}.webp)"><span><strong>${SEC[k][0]}</strong><small>${nb(c[0])} sur ${nb(c[1])}</small>${barre(c)}</span></a>`; };
    const lien = (k, s) => `<a class="raccourci" href="#/${k}">${ic(SEC[k][1])}<span><strong>${SEC[k][0]}</strong><small>${s}</small></span>${ic('chevron-right', 'fleche')}</a>`;
    return `<header class="heros"><div class="heros-img"></div><div class="heros-txt"><h1>Leonida</h1><p>Tout GTA 6 dans ta poche, du premier flamant au dernier coffre.</p>
      <div class="avance grande">${barre(t)}<span><b>${pc(t)} %</b> ${nb(t[0])} éléments cochés sur ${nb(t[1])}</span></div></div></header>
      <div class="cadre"><div class="recherche"><label class="champ grand">${ic('search')}<input id="partout" type="search" placeholder="Une arme, un lieu, un code…" aria-label="Chercher dans tout le guide" autocomplete="off"></label><div id="resultats"></div></div>
      <div id="sommaire"><a class="tuile carte" href="#/carte"><span><strong>Ouvrir la carte</strong><small>${nb(C.lieux.length)} lieux placés avec leurs coordonnées dans le jeu</small></span>${ic('map', 'geant')}</a>
      <a class="tuile carte autour" href="#/autour"><span><strong>Autour de moi</strong><small>Choisis ton secteur, fais cinq choses, passe au suivant</small></span>${ic('locate', 'geant')}</a>
      <div class="tuiles">${['secrets', 'lieux', 'collections', 'argent', 'vehicules', 'blindes', 'armes', 'histoire', 'animaux', 'activites', 'coffres'].map(k => tuile(k)).join('')}</div>
      <div class="raccourcis">${lien('tenues', plur(T.tenues.length, 'look') + ' et leurs boutiques')}${lien('codes', plur(plat(G.codes, 'l').length, 'combinaison'))}${lien('missions', compte(IDS.missions).join(' sur '))}${lien('defis', compte(IDS.defis).join(' sur '))}${lien('trophees', compte(IDS.trophees).join(' sur '))}${lien('cent', 'Les compteurs du 100 %')}${lien('radios', plur(G.radios.length, 'station'))}${lien('notes', plur(Object.keys(ETAT.tout.m || {}).length, 'note'))}${lien('reglages', dire()[0])}</div></div></div>`;
  };

  VUES.histoire = () => {
    const F = filtre('histoire'); LOTS.length = 0;
    const ch = G.histoire.map(c => bloc(`${c.n}. ${e(c.titre)}`, c.m.filter(m => garde(F, m.id, m.nom, m.qui, m.res)).map(m => ligne({ ...m, titre: e(m.nom), sous: `${e(m.qui)}. ${m.sp ? '<i>Contient une révélation, touche pour lire.</i>' : e(m.res)}`, detail: m.sp ? () => `<p>${e(m.res)}</p>` : null })).join(''), c.m.map(m => m.id), `<p class="intro">${e(c.res)}</p>`)).join('');
    const fins = F.q ? '' : `<section class="bloc"><div class="tete"><h2>Les ${G.fins.length} fins</h2></div><p class="intro">Elles dépendent de ton épargne, de ta relation et de ton profil criminel. Touche une fin pour la révéler.</p>${G.fins.map(f => ligne({ ...f, tick: false, titre: e(f.nom), detail: () => info([['Comment l\'obtenir', e(f.com)], ['Ce qui se passe', e(f.res)]]) })).join('')}</section>`;
    return [banniere('histoire', 'Les missions dans l\'ordre, chapitre par chapitre.', IDS.histoire) + `<div class="cadre">${outils(F, 'Chercher une mission')}`, ch + fins];
  };
  VUES.missions = () => {
    const F = filtre('missions'); LOTS.length = 0;
    const l = G.annexes.map(a => bloc(e(a.qui), a.m.filter(m => garde(F, m.id, m.nom, a.qui)).map(m => ligne({ ...m, titre: e(m.nom), sous: [e(m.note), m.manq ? '<em>Peut se rater</em>' : ''].filter(Boolean).join('. ') })).join(''), a.m.map(m => m.id), `<p class="intro">${a.ch ? 'À partir du chapitre ' + a.ch : 'Tout au long du jeu'}</p>`)).join('');
    return [banniere('missions', 'Classées par personnage. Celles qu\'on peut rater sont signalées.', IDS.missions) + `<div class="cadre">${outils(F, 'Chercher une mission ou un personnage')}`, l || rien()];
  };

  const FIAB = { confirme: ['Confirmé', 'ok'], a_verifier: ['À vérifier', 'doute'], rumeur: ['Rumeur', 'rumeur'] };
  const lienSur = u => /^https?:\/\//.test(u || '') ? e(u) : '#';
  function ficheSecret(s) {
    const pts = (C.secrets[s.sid] || []).filter(i => LIEU[i]), p = s.prerequis || {};
    const li = (t, l) => l?.length ? `<h3>${t}</h3><ul>${l.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : '';
    return `${info([['Où', e(s.lieu)], ['Chapitre', e(p.chapitre)], ['Quand', e(p.moment)], ['Seul', p.seul === true ? 'Oui, sans partenaire' : '']])}
      <div class="boutons">${pts.length ? bCarte(pts, s.nom) : bZone(s.lieu + ' ' + s.region, s.nom)}</div>
      ${s.etapes?.length ? `<h3>Pas à pas</h3><ol class="etapes">${s.etapes.map((t, i) => `<li>${coche(`${s.id}-${i}`, 'Étape ' + (i + 1), 'data-etape')}<span>${e(t)}</span></li>`).join('')}</ol>` : ''}
      ${s.codes?.length ? `<h3>Codes</h3><ul class="codes">${s.codes.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}${li('Récompenses', s.recompenses)}${li('Astuces', s.astuces)}${s.notes ? `<p class="note">${e(s.notes)}</p>` : ''}
      ${s.sources?.length ? `<p class="sources">Sources : ${s.sources.map(k => S.sources[k]).filter(Boolean).map(x => `<a href="${lienSur(x.url)}" target="_blank" rel="noopener">${e(x.titre.split(' : ')[0])}</a>`).join(', ')}</p>` : ''}`;
  }
  VUES.secrets = () => {
    const F = filtre('secrets'), cats = [...new Set(SECRETS.map(s => s.categorie))].sort();
    const l = SECRETS.filter(s => (!F.f || s.categorie === F.f) && garde(F, s.id, s.nom, s.lieu, s.region, s.categorie, ...s.etapes, ...s.recompenses));
    return [banniere('secrets', 'Quêtes cachées, mystères et clins d\'œil, pas à pas.', IDS.secrets) + `<div class="cadre">${outils(F, 'Chercher un secret, un lieu')}${puces([['', 'Tous'], ...cats.map(c => [c, c])], F.f)}`,
      S.absent ? rien('Les secrets n\'ont pas pu être chargés. Réessaie avec du réseau.') : l.length ? `<section class="bloc">${l.map(s => ligne({ ...s, titre: e(s.nom), sous: `${e(s.region)}. ${e(s.categorie)}`, droite: `<span class="etiq ${FIAB[s.fiabilite]?.[1] || ''}">${FIAB[s.fiabilite]?.[0] || ''}</span>`, detail: () => ficheSecret(s) })).join('')}</section>` : rien()];
  };

  // ---- Lieux insolites : à visiter, à faire, véhicules à remettre en état
  const ptsDe = o => [o.p || o.v, ...(o.vs || [])].filter(i => LIEU[i]);
  function boutonsLieu(o) {
    const pts = ptsDe(o), xy = o.xy, z = !pts.length && !xy && o.z;
    const b = pts.length ? bCarte(pts, o.nom) : xy ? `<button class="bouton" data-act="zone" data-x="${xy[0]}" data-y="${xy[1]}" data-titre="${e(o.nom)}" data-nom="position approximative">${ic('map-pin')}Voir sur la carte</button>` : z ? bZone(o.z, o.nom) : '';
    return `${o.ap ? '<p class="note">Le point de la carte est tout près, pas exactement dessus.</p>' : ''}${pts.length || xy || z ? '' : '<p class="note">Aucune position fiable publiée pour l\'instant.</p>'}<div class="boutons">${b}${o.s ? `<a class="bouton" href="#/secrets//se-${o.s}">${ic('sparkles')}Lire le secret lié</a>` : ''}</div>`;
  }
  const zoneL = o => o.zone || LIEU[ptsDe(o)[0]]?.zone || o.z || '';
  const detailLieu = o => `${info([['Nom dans le jeu', e(o.en)]])}${o.et ? `<h3>Comment faire</h3><ol class="etapes">${o.et.map((t, i) => `<li>${coche(`${o.id}-${i}`, 'Étape ' + (i + 1), 'data-etape')}<span>${e(t)}</span></li>`).join('')}</ol>` : ''}${o.gain ? `<h3>Ce que tu y gagnes</h3><p>${e(o.gain)}</p>` : ''}${boutonsLieu(o)}`;
  VUES.lieux = () => {
    const F = filtre('lieux'), f = F.f || 'visiter'; LOTS.length = 0;
    const doute = o => o.dv ? '<span class="etiq doute">À vérifier</span>' : '', G3 = { visiter: X.visiter, faire: X.faire };
    const un = o => ligne({ ...o, titre: e(o.nom), sous: [zoneL(o) && !(o.t || '').includes(zoneL(o)) && e(zoneL(o)), e(o.t)].filter(Boolean).join('. '), droite: doute(o), detail: () => detailLieu(o) });
    const liste = (gs, plus = '') => gs.map(g => bloc(e(g.nom), g.l.filter(o => garde(F, cle(o), o.nom, o.en, o.t, zoneL(o), ...(o.et || []))).map(un).join(''), g.l.map(cle), g.intro ? `<p class="intro">${e(g.intro)}</p>` : '')).join('') + plus;
    let l = '', haut = '';
    if (f !== 'vehicules') { l = liste(G3[f]); haut = bCarte([...new Set(plat(G3[f], 'l').flatMap(ptsDe))], f === 'visiter' ? 'À visiter' : 'À faire'); }
    else {
      const epave = i => { const p = LIEU[i], n = p.nom.split(' : ')[1]; return ligne({ id: i, nom: p.nom, titre: `${n[0].toUpperCase()}${e(n.slice(1))}, ${e(p.zone)}`, sous: e(p.note), carte: bCarte([i], p.nom, true) }); };
      const w = X.wyman.map(p => bloc(e(p.nom), p.l.filter(i => garde(F, i, LIEU[i].nom, LIEU[i].note, LIEU[i].zone, 'Wyman')).map(epave).join(''), p.l)).join('');
      haut = bCarte([...plat(X.wyman, 'l'), ...new Set(plat(X.epaves, 'l').flatMap(ptsDe))], 'Véhicules à remettre en état');
      l = (F.q ? '' : `<section class="bloc"><div class="tete"><h2>Remettre une épave en état</h2></div><ol class="guide">${X.guide.map(t => `<li>${e(t)}</li>`).join('')}</ol></section>`) + liste(X.epaves)
        + (w ? `<section class="bloc"><div class="tete"><h2>La collection de Wyman</h2></div><p class="intro">Réservée à l'édition Ultimate. Après la mission Thrillbillies (chapitre 2), récupère le Dominator Buggy au Paradise RV Park, puis attends le message de Wyman.</p><ol class="guide"><li>Scanne chaque épave avec WAiNK. Pas besoin de la remorquer, et chaque scan rapporte 50 $.</li><li>Quand toutes les épaves d'un modèle sont scannées, paie la restauration, environ 1 500 $.</li><li>Récupère la voiture finie à la casse de Wyman.</li><li>Une fois les quatre modèles terminés, Wyman propose une cinquième voiture, la '72 Schyster Deviant.</li></ol><div class="boutons">${bCarte(['c398195f'].filter(i => LIEU[i]), 'La casse de Wyman').replace('Voir sur la carte', 'La casse de Wyman')}</div></section>${w}` : '');
    }
    const n = k => k === 'vehicules' ? plat(X.epaves, 'l').length + plat(X.wyman, 'l').length : plat(X[k], 'l').length;
    return [banniere('lieux', 'Des endroits à voir, des choses à faire, des voitures à sauver.', IDS.lieux) + `<div class="cadre">${outils(F, 'Chercher un lieu, une voiture')}<div class="onglets trois">${[['visiter', 'À visiter'], ['faire', 'À faire'], ['vehicules', 'Véhicules']].map(([k, t]) => `<button data-act="filtre" data-v="${k}" aria-pressed="${f === k}">${t} <b>${n(k)}</b></button>`).join('')}</div><div class="boutons">${haut}</div>`,
      l ? l + `<p class="sources">Sources : ${X.sources.map(([t, u]) => `<a href="${lienSur(u)}" target="_blank" rel="noopener">${e(t)}</a>`).join(', ')}</p>` : rien()];
  };

  // ---- Véhicules blindés : voitures, versions des joueurs, règles, tutos
  VUES.blindes = () => {
    const F = filtre('blindes'), f = F.f || 'voitures'; LOTS.length = 0;
    const PARTIES = ['Vitres', 'Pneus', 'Portes', 'Moteur', 'Toit'], TIENT = { o: ['Tient', 'ok'], m: ['Moyen', 'doute'], n: ['Faible', 'rumeur'] };
    const prot = o => o.pr ? `<ul class="blindage">${[...o.pr].map((c, i) => `<li><span>${PARTIES[i]}</span><b class="etiq ${TIENT[c][1]}">${TIENT[c][0]}</b></li>`).join('')}</ul>` : '';
    const jauges = s => s ? `<div class="jauges">${jauge('Vitesse', s[0])}${jauge('Accélération', s[1])}${jauge('Résistance aux chocs', s[2])}</div>` : '';
    const pas = (o, t) => o.et ? `<h3>${t}</h3><ol class="etapes">${o.et.map((x, i) => `<li>${coche(`${o.id}-${i}`, 'Étape ' + (i + 1), 'data-etape')}<span>${e(x)}</span></li>`).join('')}</ol>` : '';
    const etiq = o => o.risque ? '<span class="etiq rumeur">Risqué</span>' : o.dv ? '<span class="etiq doute">À vérifier</span>' : '';
    const voiture = o => ligne({ ...o, titre: e(o.nom), sous: e(o.t), droite: etiq(o), detail: () => `${prot(o)}${jauges(o.st)}${info([['Essais et mesures', e(o.test)], ['Points faibles', e(o.faible)], ['Immatriculation', e(o.prix)], ['Traqueur', e(o.trk)]])}${pas(o, 'Comment l\'avoir')}${boutonsLieu(o)}` });
    const version = o => ligne({ ...o, titre: e(o.nom), sous: e(o.t), droite: etiq(o), detail: () => `${o.risque ? '<p class="note">Cette version change les roues : elle peut faire perdre les pneus pare-balles. Garde une sauvegarde d\'avant.</p>' : ''}${jauges(o.st)}${pas(o, 'Étapes')}${o.gain ? `<h3>À savoir</h3><p>${e(o.gain)}</p>` : ''}<p class="note">Source : ${e(o.src)}</p><div class="boutons">${o.vs ? bCarte(o.vs, o.nom).replace(/Voir (les \d+ points )?sur la carte/, o.vs.length > 1 ? 'Les garages sur la carte' : 'Le garage sur la carte') : ''}${o.c ? `<button class="bouton" data-act="blinde" data-v="bl-${o.c}">${ic('car-front')}Fiche du véhicule</button>` : ''}</div>` });
    const liste = (gs, un) => gs.map(g => bloc(e(g.nom), g.l.filter(o => garde(F, cle(o), o.nom, o.t, o.src, zoneL(o), ...(o.et || []))).map(un).join(''), g.l.map(cle), g.intro ? `<p class="intro">${e(g.intro)}</p>` : '')).join('');
    const boite = (t, c) => `<section class="bloc"><div class="tete"><h2>${t}</h2></div>${c}</section>`, chercheable = f === 'voitures' || f === 'versions';
    let l;
    if (f === 'voitures') l = (F.q || F.m ? '' : boite('Laquelle choisir', `<div class="compare" tabindex="0" role="region" aria-label="Comparatif"><table><thead><tr><th scope="col">Voiture</th>${PARTIES.map(p => `<th scope="col">${p}</th>`).join('')}</tr></thead><tbody>${B.voitures[0].l.map(o => `<tr><th scope="row">${e(o.nom)}</th>${[...o.pr].map(c => `<td><b class="etiq ${TIENT[c][1]}">${ic({ o: 'check', m: 'minus', n: 'x' }[c])}<span>${TIENT[c][0]}</span></b></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="legende">${Object.entries(TIENT).map(([c, t]) => `<span><b class="etiq ${t[1]}">${ic({ o: 'check', m: 'minus', n: 'x' }[c])}</b>${t[0]}</span>`).join('')}</p><p class="intro">Pour tenir longtemps, prends la Stallion. Pour fuir vite, la Gauntlet. À quatre, la Windsor. Aucune ne survit aux explosifs.</p>`)) + liste(B.voitures, voiture);
    else if (f === 'versions') l = liste(B.versions, version);
    else if (f === 'regles') l = B.regles.map(([t, x]) => boite(e(t), `<ul class="guide">${x.map(y => `<li>${e(y)}</li>`).join('')}</ul>`)).join('') + boite('Les pièces qui renforcent contre les chocs', `<dl class="infos pieces">${B.pieces.map(([n, g, p, o]) => `<div><dt>${e(n)}</dt><dd><b>${e(g)}</b> <span>${e(p)}, ${e(o)}</span></dd></div>`).join('')}</dl>`);
    else l = `<p class="intro sous-onglets">Ces vidéos ont été choisies d'après leur titre. Leur contenu n'a pas pu être vérifié, alors sauvegarde avant de copier un réglage.</p>` + B.videos.map(([t, x]) => boite(t, `<div class="videos">${x.map(([n, u]) => `<a class="raccourci" href="${lienSur(u)}" target="_blank" rel="noopener">${ic('play')}<span><strong>${e(n)}</strong></span>${ic('external-link', 'fleche')}</a>`).join('')}</div>`)).join('') + boite('Guides écrits', `<div class="videos">${B.sources.map(([n, u]) => `<a class="raccourci" href="${lienSur(u)}" target="_blank" rel="noopener">${ic('book-open')}<span><strong>${e(n)}</strong></span>${ic('external-link', 'fleche')}</a>`).join('')}</div>`);
    return [banniere('blindes', 'Les voitures qui arrêtent les balles, et comment les rendre plus solides.', IDS.blindes) + `<div class="cadre">${chercheable ? outils(F, 'Chercher une voiture, une pièce') : ''}<div class="onglets quatre">${[['voitures', 'Voitures'], ['versions', 'Versions'], ['regles', 'Règles'], ['tutos', 'Tutos']].map(([k, t]) => `<button data-act="filtre" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>`, l || rien()];
  };

  // ---- Argent facile : coups, butins, voitures à revendre, astuces
  VUES.argent = () => {
    const F = filtre('argent'), f = F.f || 'coups', POLICE = [['Sans police', 'ok'], ['Peu de police', 'ok'], ['Police probable', 'doute'], ['Police forte', 'rumeur']]; LOTS.length = 0;
    const un = o => ligne({ ...o, tick: !o.rep && f !== 'coups', titre: e(o.nom), sous: `<b class="gain">${e(o.gain)}</b>${zoneL(o) && !o.rep ? '. ' + e(zoneL(o)) : ''}`, droite: `<span class="etiq ${POLICE[o.pol][1]}">${POLICE[o.pol][0]}</span>`, detail: () => `${info([['Accessible', o.ch ? `À partir du chapitre ${o.ch}` : ''], ['Se refait', o.rep ? 'Oui' : '']])}${o.dv ? '<p class="note"><span class="etiq doute">À vérifier</span> Peu de sources en parlent.</p>' : ''}${o.et.length ? `<h3>Comment faire</h3><ol class="guide">${o.et.map(x => `<li>${e(x)}</li>`).join('')}</ol>` : ''}${o.codes ? `<h3>Codes utiles</h3>${info(o.codes.map(([a, b]) => [e(a), `<b>${e(b)}</b>`]))}` : ''}${o.ast ? `<h3>Astuce</h3><p>${e(o.ast)}</p>` : ''}${ptsDe(o).length || o.xy || o.z || o.s ? boutonsLieu(o) : ''}` });
    const liste = gs => gs.map(g => bloc(e(g.nom), g.l.filter(o => (!F.m || o.rep || f === 'coups' || !fait(cle(o))) && garde({ q: F.q }, '', o.nom, o.gain, zoneL(o), o.ast, ...o.et)).map(un).join(''), f === 'coups' || g.l.every(o => o.rep) ? null : g.l.filter(o => !o.rep).map(cle), g.intro ? `<p class="intro">${e(g.intro)}</p>` : '')).join('');
    const l = f === 'astuces' ? A.astuces.map(([t, x]) => `<section class="bloc"><div class="tete"><h2>${e(t)}</h2></div><ul class="guide">${x.map(y => `<li>${e(y)}</li>`).join('')}</ul></section>`).join('') : liste(A[f]);
    return [banniere('argent', 'Gagner vite, avec le moins de police possible.', IDS.argent) + `<div class="cadre">${f === 'astuces' ? '' : outils(F, 'Chercher un coup, un lieu', '', f !== 'coups')}<div class="onglets quatre">${[['coups', 'Coups'], ['butins', 'Butins'], ['autos', 'Voitures'], ['astuces', 'Astuces']].map(([k, t]) => `<button data-act="filtre" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>`,
      l ? l + `<p class="sources">Les gains varient selon la partie. Sources : ${A.sources.map(([t, u]) => `<a href="${lienSur(u)}" target="_blank" rel="noopener">${e(t)}</a>`).join(', ')}</p>` : rien()];
  };

  // ---- Rues : chaque lieu du guide retrouve la rue la plus proche
  const RUES = R.rues.map((r, i) => ({ ...r, i, c: r.a ? r.c + ' ?' : r.c, lieux: null }));
  const CASE = 90, GRILLE = new Map();
  function rueDe(x, y, max = 130) {
    if (!GRILLE.size) for (const r of RUES) for (const t of r.l) for (let i = 2; i < t.length; i += 2) {
      const s = [t[i - 2], t[i - 1], t[i], t[i + 1], r], n = Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 45), vu = new Set();
      for (let j = 0; j <= n; j++) { const k = Math.floor((s[0] + (s[2] - s[0]) * j / n) / CASE) + ':' + Math.floor((s[1] + (s[3] - s[1]) * j / n) / CASE); if (!vu.has(k)) { vu.add(k); GRILLE.has(k) ? GRILLE.get(k).push(s) : GRILLE.set(k, [s]); } }
    }
    let m = null, dm = max; const a = Math.floor(x / CASE), b = Math.floor(y / CASE);
    for (let i = a - 2; i <= a + 2; i++) for (let j = b - 2; j <= b + 2; j++) for (const [x1, y1, x2, y2, r] of GRILLE.get(i + ':' + j) || []) {
      const u = x2 - x1, v = y2 - y1, k = Math.max(0, Math.min(1, ((x - x1) * u + (y - y1) * v) / (u * u + v * v || 1))), d = Math.hypot(x1 + u * k - x, y1 + v * k - y);
      if (d < dm) { dm = d; m = r; }
    }
    return m && { r: m, d: dm };
  }
  // Les lieux au bord de chaque rue, calculés une seule fois.
  function relierRues() {
    if (RUES[0].lieux) return;
    RUES.forEach(r => { r.lieux = []; r.z = {}; });
    for (const i in LIEU) { const l = LIEU[i], q = rueDe(l.x, l.y, 60); if (!q) continue; q.r.z[l.zone] = (q.r.z[l.zone] || 0) + 1; if (!l.cat.id.startsWith('landmark')) q.r.lieux.push(l); }
    RUES.forEach(r => { r.zone = Object.entries(r.z).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]).join(', '); });
  }
  const bRue = q => `<button class="bouton" data-act="rue" data-v="${q.r.i}">${ic('signpost')}${q.r.a ? 'Sans doute ' : q.d > 45 ? 'Près de ' : ''}${e(q.r.n)}</button>`;
  // Dans une fiche dépliée, ajoute les rues des points qu'elle montre.
  function ruesDe(ligne) {
    const pts = $$('[data-act=voir]', ligne).flatMap(b => b.dataset.ids.split(',')).filter((i, n, l) => LIEU[i] && l.indexOf(i) === n).map(i => LIEU[i]);
    $$('[data-act=zone][data-nom="position approximative"]', ligne).forEach(b => pts.push({ x: +b.dataset.x, y: +b.dataset.y }));
    if (!pts.length || pts.length > 12) return '';
    const vus = new Map(); for (const p of pts) { const q = rueDe(p.x, p.y); if (q && (!vus.has(q.r) || vus.get(q.r).d > q.d)) vus.set(q.r, q); }
    return vus.size ? `<div class="rues"><h3>${vus.size > 1 ? 'Rues les plus proches' : 'Rue la plus proche'}</h3><div class="boutons">${[...vus.values()].slice(0, 6).map(bRue).join('')}</div></div>` : '';
  }
  VUES.rues = () => {
    relierRues(); const F = filtre('rues'), f = F.f || 'toutes'; LOTS.length = 0;
    const un = r => ligne({ id: 'ru-' + r.i, tick: false, nom: r.n, titre: e(r.n), sous: [e(r.zone), r.a ? '<em>À confirmer</em>' : '', r.lieux.length ? plur(r.lieux.length, 'lieu du guide', 'lieux du guide') : ''].filter(Boolean).join('. '), carte: `<button class="voir" data-act="rue" data-v="${r.i}" aria-label="Voir la rue sur la carte">${ic('map-pin')}</button>`, detail: () => { const g = {}; r.lieux.forEach(l => (g[l.cat.nom] ||= []).push(l)); return `${Object.keys(g).length ? `<h3>Dans cette rue</h3>${info(Object.entries(g).sort((a, b) => b[1].length - a[1].length).map(([k, l]) => [e(k), l.length > 3 ? plur(l.length, 'lieu', 'lieux') : l.map(x => e(x.nom)).join(', ')]))}` : '<p class="note">Aucun lieu du guide au bord de cette rue.</p>'}<div class="boutons"><button class="bouton vif" data-act="rue" data-v="${r.i}">${ic('map-pin')}Voir la rue sur la carte</button></div>`; } });
    const cat = r => /^(I|US|SR|CR)-?\s?\d/.test(r.n) || /Highway|Parkway|Causeway/.test(r.n) ? 'axes' : /\d(st|nd|rd|th)\b/.test(r.n) ? 'num' : 'noms';
    const l = [['axes', 'Grands axes'], ['noms', 'Rues et avenues'], ['num', 'Rues numérotées']].filter(([k]) => f === 'toutes' || f === k).map(([k, t]) => bloc(t, RUES.filter(r => cat(r) === k && garde({ q: F.q }, '', r.n, r.c, r.zone)).map(un).join(''), null)).join('');
    return [banniere('rues', `${RUES.length} rues à ouvrir sur la carte, avec ce qu'on y trouve.`) + `<div class="cadre">${outils(F, 'Chercher une rue, un quartier', '', false)}<div class="onglets quatre">${[['toutes', 'Toutes'], ['axes', 'Axes'], ['noms', 'Rues'], ['num', 'N°']].map(([k, t]) => `<button data-act="filtre" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>`,
      (l || rien()) + `<p class="sources">Le jeu compte environ 400 noms de rues : les autres n'ont pas encore de position fiable. « À confirmer » : un seul indice situe la rue. Un tracé peut être incomplet. Positions tirées de la carte de Yanis v18 et des repères de <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> (CC BY 4.0), et de GTAVIMap par jeanropke.</p>`];
  };

  // ---- Tenues : les pièces rangées par boutique, et les visuels personnels (jamais dans le dépôt)
  const QUI = { L: 'Lucia', J: 'Jason' }, TENUE = Object.fromEntries(T.tenues.map(t => [t.id, t])), PHOTO = /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/;
  const photo = i => [ETAT.lit('p', i), ETAT.photos[i]].find(v => PHOTO.test(v || '')) || '';
  // Une adresse d'image par photo, faite une seule fois : les listes de plusieurs centaines de lignes restent fluides.
  const URLS = {}; let reelles = ETAT.lire('leonida-reelles', true);
  function vignette(i) {
    const v = ETAT.photos[i]; if (!v || (E[i] && !reelles)) return ''; if (URLS[i]?.[0] === v) return URLS[i][1];
    if (!PHOTO.test(v)) return ''; if (URLS[i]) URL.revokeObjectURL(URLS[i][1]);
    const [t, b] = v.split(','); URLS[i] = [v, URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: t.slice(5, -7) }))]; return URLS[i][1];
  }
  const bPaquet = vif => `<label class="bouton${vif ? ' vif' : ''}">${ic('upload')}Ouvrir le fichier de photos<input type="file" id="importer" accept=".json,application/json" class="cache"></label>`;
  // Tant que les photos de l'appareil ne sont pas lues, rien ne s'affiche : sinon l'invitation apparaît puis disparaît.
  const aPhoto = l => l.filter(x => ETAT.photos[x.id]).length;
  const invite = (l, quoi) => !ETAT.photosLues() || aPhoto(l) ? '' : `<section class="paquet"><p>Les photos ${quoi} ne sont pas encore sur cet appareil.</p>${bPaquet(true)}</section>`;
  const reprise = (l, quoi) => !aPhoto(l) ? '' : `<section class="bloc"><div class="tete"><h2>Photos</h2></div><p class="intro">${nb(aPhoto(l))} photos ${quoi} sont sur cet appareil. Pour en ajouter, ouvre un fichier de photos.</p><div class="boutons">${bPaquet()}</div></section>`;
  const adresse = i => { const [z, r] = T.lieux[i]; return z + (r ? ', vers ' + r : ''); };
  const nuancier = t => `<span class="nuancier">${t.c.map(c => `<i style="background:${e(c)}"></i>`).join('')}</span>`;
  VUES.tenues = () => {
    const F = filtre('tenues'), f = F.f || 'L', s = F.t, tout = F.v === 'tout', max = +F.b || 0;
    const fonds = T.tenues.filter(t => t.v === f && (tout || t.vedette));
    const l = fonds.filter(t => (!s || (s === 'photo' ? photo(t.id) : t.st === s)) && (!max || (!t.part && t.t <= max)) && (!F.m || t.p.some(p => p[2] === F.m)) && garde({ q: F.q }, '', t.n, t.note, ...t.p.flatMap(p => [p[0], p[1], p[4], p[2] ? T.boutiques[p[2]][0] : '']))).sort((a, b) => !!photo(b.id) - !!photo(a.id));
    const carte = t => { const p = photo(t.id), n = t.r.length; return `<button class="look ${p ? 'image' : ''} ${'VY'.includes(t.src[0]) ? 'affiche' : ''}" data-act="tenue" data-v="${t.id}">${p ? `<img src="${p}" alt="" loading="lazy">` : nuancier(t)}<span><strong>${e(t.n)}</strong><small>${t.t ? nb(t.t) + ' $' : 'Gratuite'}${n ? '. ' + plur(n, 'boutique') : ''}</small></span></button>`; };
    const styles = T.styles.filter(([k]) => fonds.some(t => t.st === k)), photos = tout && fonds.some(t => photo(t.id)), sansPhoto = ETAT.photosLues() && !T.tenues.some(t => t.vedette && photo(t.id));
    const bouts = [...new Set(fonds.flatMap(t => t.p.map(p => p[2]).filter(Boolean)))].map(k => [k, T.boutiques[k][0]]).sort((a, b) => a[1].localeCompare(b[1], 'fr'));
    const choix = (quoi, nom, l, v) => `<label class="choix"><span>${nom}</span><select data-tenues="${quoi}" aria-label="${nom}">${l.map(([k, n]) => `<option value="${e(k)}" ${String(v || '') === k ? 'selected' : ''}>${e(n)}</option>`).join('')}</select>${ic('chevron-down')}</label>`;
    const paquet = bPaquet(sansPhoto);
    return [banniere('tenues', 'Chaque look pièce par pièce, et où acheter quoi.') + `<div class="cadre">${outils(F, 'Chercher un look, un vêtement, une boutique', '', false)}<div class="onglets">${Object.entries(QUI).map(([k, t]) => `<button data-act="qui" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div><div class="onglets">${[['', 'Lookbook'], ['tout', 'Toutes les tenues']].map(([k, t]) => `<button data-act="collection" data-v="${k}" aria-pressed="${tout === !!k}">${t}</button>`).join('')}</div>${puces([['', 'Tout'], ...(photos ? [['photo', 'Avec visuel']] : []), ...styles], s, 'style')}<div class="tris">${choix('b', 'Budget', [['', 'Tous les prix'], ['150', 'Moins de 150 $'], ['500', 'Moins de 500 $'], ['1500', 'Moins de 1 500 $']], F.b)}${choix('m', 'Boutique', [['', 'Toutes'], ...bouts], F.m)}</div>${sansPhoto ? `<div class="paquet"><p>Les photos arrivent dans un fichier à part, à ouvrir une fois sur chaque appareil.</p>${paquet}</div>` : ''}`,
      (l.length ? `<div class="looks">${l.map(carte).join('')}</div>` : rien()) + `${sansPhoto ? '' : `<section class="bloc"><div class="tete"><h2>Tes visuels</h2></div><p class="intro">Les photos du lookbook restent sur cet appareil, sans être publiées sur le site. Ouvre aussi le fichier sur ton autre appareil. Une image que tu ajoutes toi-même depuis une fiche suit ta synchro.</p><div class="boutons">${paquet}</div></section>`}
      <section class="bloc"><div class="tete"><h2>Bon à savoir</h2></div><ul class="guide"><li>Un mannequin te plaît ? Le bouton Y de la manette Xbox permet d'essayer toute sa tenue d'un coup.</li><li>Ta garde-robe garde jusqu'à 15 tenues, et le coffre de chaque voiture à toi en garde 5.</li><li>Après un braquage, la police cherche tes vêtements : changer de haut et de bas aide à la semer.</li><li>Les prix peuvent varier d'une partie à l'autre.</li></ul></section>
      <p class="sources">Prix et boutiques relevés par des joueurs, non vérifiés dans le jeu : ${Object.values(T.sources).map(([t, u]) => u ? `<a href="${lienSur(u)}" target="_blank" rel="noopener">${e(t)}</a>` : e(t)).join(', ')}. Le parcours choisit les adresses les plus proches entre elles. Toutes les adresses d'une enseigne ne vendent peut-être pas les mêmes pièces.</p>`];
  };
  // Une pièce a le même identifiant dans toutes les tenues : cochée une fois, elle l'est partout.
  const cleP = p => 'tp-' + `${p[4] || p[0]} ${p[1]}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const resteA = t => t.p.reduce((n, p) => n + (fait(cleP(p)) ? 0 : p[3] || 0), 0);
  const bilan = t => { const n = t.p.filter(p => fait(cleP(p))).length, r = resteA(t); return n === t.p.length ? '<b>Tenue complète</b><small>Tu as toutes les pièces</small>' : `<b>${nb(r)} $</b><small>${n ? `encore à payer, ${n} sur ${t.p.length} pièces` : `les ${t.p.length} pièces`}</small>`; };
  function montrerTenue(i) {
    const t = TENUE[i]; if (!t) return; const im = photo(i), src = T.sources[t.src];
    const piece = p => { const k = cleP(p); return `<li><button class="jai" data-act="jai" data-v="${k}" data-t="${i}" aria-pressed="${fait(k)}"><i>${ic('check')}</i><span><b>${e(p[0])}</b>${p[1] ? `<small>${e(p[1])}</small>` : ''}${p[4] ? `<em lang="en">${e(p[4])}</em>` : ''}${p[5] ? `<small class="avis">${e(p[5])}</small>` : ''}</span><strong>${p[3] ? nb(p[3]) + ' $' : p[2] ? 'Prix inconnu' : ''}</strong></button></li>`; };
    const arret = ([k, id], n) => { const [nom, ids] = T.boutiques[k]; return `<section class="arret"><div class="arret-t"><i>${n + 1}</i><span><strong>${e(nom)}</strong><small>${e(adresse(id))}</small></span><button class="voir" data-act="boutique" data-ids="${id}" data-titre="${e(nom)}" aria-label="Voir ${e(nom)} sur la carte">${ic('map-pin')}</button></div><ul class="pieces">${t.p.filter(p => p[2] === k).map(piece).join('')}</ul>${ids.length > 1 ? `<button class="lien" data-act="boutique" data-ids="${ids.join(',')}" data-titre="${e(nom)}">Voir les ${ids.length} adresses</button>` : ''}</section>`; };
    const reste = t.p.filter(p => !p[2]), st = (T.styles.find(x => x[0] === t.st) || [])[1];
    feuille(`<div class="mag"><div class="mag-vue ${im && 'VY'.includes(t.src[0]) ? 'affiche' : ''}">${im ? `<img src="${im}" alt="${QUI[t.v]} porte la tenue ${e(t.n)}">` : nuancier(t)}</div>
      <div class="mag-corps"><div class="mag-titre"><p>${[QUI[t.v], st].filter(Boolean).map(e).join(', ')}</p><h2>${e(t.n)}</h2></div><div class="bilan"><span id="bilan">${bilan(t)}</span>${t.r.length > 1 ? `<button class="bouton vif" data-act="parcours" data-v="${i}">${ic('map-pin')}Voir le parcours</button>` : ''}</div>${t.note ? `<p class="chapo">${e(t.note)}</p>` : ''}${t.ult ? '<p class="note">Stock 305 demande l\'édition Ultimate.</p>' : ''}
      <h3>${t.r.length > 1 ? `${t.r.length} arrêts, dans cet ordre` : 'Un seul arrêt'}</h3>${t.r.map(arret).join('')}${reste.length ? `<section class="arret"><div class="arret-t"><span><strong>Pas en boutique</strong></span></div><ul class="pieces">${reste.map(piece).join('')}</ul></section>` : ''}
      <p class="credit">${t.a ? `Photo de ${e(t.a)}, relevée sur ${e(src[0])}. Les pièces sont reconnues d'après la photo. ` : ''}Prix relevés par des joueurs, à vérifier en boutique.</p>
      <div class="boutons">${t.u || src[1] ? `<a class="bouton" href="${lienSur(t.u || src[1])}" target="_blank" rel="noopener">${ic('book-open')}${e(t.a || t.src[0] === 'Y' ? 'Page d\'origine' : 'Guide : ' + src[0])}</a>` : ''}<label class="bouton">${ic('camera')}${im ? 'Changer le visuel' : 'Ajouter un visuel'}<input type="file" id="photo" data-v="${i}" accept="image/*" class="cache"></label>${im ? `<button class="bouton" data-act="oter-photo" data-v="${i}">${ic('x')}<span>Retirer le visuel</span></button>` : ''}</div></div></div>`, 'tenue');
    D.scrollTop = 0;
  }
  const ILLUSTRES = new Set([...G.vehicules, ...G.standouts, ...G.armes, ...G.uniques, ...plat(G.animaux, 'l')].map(x => x.id));
  async function ouvrirPhotos(l) {
    const lot = Object.fromEntries(Object.entries(l).filter(([k, v]) => (TENUE[k] || ILLUSTRES.has(k)) && PHOTO.test(v))), n = Object.keys(lot).length;
    try { await ETAT.garderPhotos(lot); rendre(true); annoncer(`${plur(n, 'photo')} sur cet appareil`); } catch { annoncer('Pas assez de place sur cet appareil pour les photos'); }
  }
  async function poserPhoto(i, f) {
    try {
      const b = await createImageBitmap(f), k = Math.min(1, 640 / b.width, 1000 / b.height), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); let v = c.toDataURL('image/webp', .72); if (!v.startsWith('data:image/webp')) v = c.toDataURL('image/jpeg', .72);
      // la mémoire du navigateur est limitée : on s'arrête avant de gêner les coches
      const pris = Object.values(ETAT.tout.p || {}).reduce((n, x) => n + x.length, 0) - (ETAT.lit('p', i)?.length || 0);
      if (pris + v.length > 3e6) return annoncer('Plus de place : retire d\'abord un visuel');
      ETAT.modifier({ ['p/' + i]: v }); rendre(true); montrerTenue(i); annoncer('Visuel ajouté');
    } catch { annoncer('Cette image ne s\'ouvre pas'); }
  }

  // ---- Autour de moi : tout ce qui se trouve dans un secteur, quelle que soit sa rubrique
  const SECTEURS = plat(Z, 'l'), SECT = Object.fromEntries(SECTEURS.map(s => [s.id, s]));
  // [famille, envie, priorité dans la sélection : plus c'est petit, plus c'est proposé tôt]
  const PRIO = { 'easter-eggs': 200, 'unique-weapons': 0, 'standout-vehicles': 100, 'kenton-relics': 300, underwater: 900, wyman: 500, 'under-the-bridge': 2500, 'knife-flights': 2500, 'base-jumps': 900, races: 700, 'race-challenges': 900, 'rare-animals': 300 };
  const ENVIE = { coll: 'objets', cartes: 'objets', act: 'action', casc: 'action', crime: 'action', vehi: 'vehicules' };
  let reperesSect = null;
  function secteurDe(x, y) {
    if (!reperesSect) { const par = {}; SECTEURS.forEach(s => s.z.forEach(z => { par[z] = s.id; })); reperesSect = []; for (const l of Object.values(LIEU)) if (par[l.zone]) reperesSect.push([l.x, l.y, l.sect = par[l.zone]]); }
    let d = Infinity, r = ''; for (const p of reperesSect) { const m = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (m < d) { d = m; r = p[2]; } } return r;
  }
  let CHOSES = null;
  function choses() {
    if (CHOSES) return CHOSES;
    const vus = new Set(), par = Object.fromEntries(SECTEURS.map(s => [s.id, []]));
    const pose = (k, fam, env, prio, x, y, o) => { if (vus.has(k) || x == null) return; vus.add(k); secteurDe(0, 0); par[LIEU[k]?.sect || secteurDe(x, y)].push({ k, fam, env, prio, x, y, ...o }); };
    const lieu = (texte, i) => LIEU[i] || (texte && zoneDe(texte)) || {};
    for (const s of SECRETS) { const i = (C.secrets[s.sid] || []).find(q => LIEU[q]), p = lieu(s.lieu + ' ' + s.region, i); pose(s.id, 'Secrets', 'secrets', 0, p.x, p.y, { flou: !i, ligne: { ...s, titre: e(s.nom), detail: () => ficheSecret(s) } }); }
    for (const [g, fam, env, prio] of [['faire', 'Lieux où faire quelque chose', 'secrets', 0], ['epaves', 'Véhicules à remettre en état', 'vehicules', 200], ['visiter', 'Lieux à visiter', 'secrets', 250]])
      for (const o of plat(X[g], 'l')) { const i = ptsDe(o)[0], p = i ? LIEU[i] : o.xy ? { x: o.xy[0], y: o.xy[1] } : lieu(o.z); pose(cle(o), fam, env, prio, p.x, p.y, { flou: !i && !o.xy, ligne: { ...o, titre: e(o.nom), detail: () => detailLieu(o) } }); }
    for (const c of G.coffres) { const p = c.xy ? { x: c.xy[0], y: c.xy[1] } : lieu(c.zone); pose(c.id, 'Coffres et digicodes', 'action', 100, p.x, p.y, { flou: !c.xy, ligne: { ...c, titre: e(c.nom), detail: () => `${info([['Code', e(ETAT.lit('k', c.id) || c.code || (c.alea ? 'Il change selon la partie' : 'Inconnu'))], ['Où', e(c.ou)]])}<div class="boutons"><a class="bouton" href="#/coffres//${c.id}">${ic('vault')}Fiche du coffre</a></div>` } }); }
    const coffres = G.coffres.filter(c => c.xy);
    for (const c of C.cats) if (c.t) for (const l of c.lieux) {
      if (c.id === 'safes' && coffres.some(f => Math.hypot(f.xy[0] - l.x, f.xy[1] - l.y) < 40)) continue;
      pose(l.id, c.id === 'safes' ? 'Autres coffres' : c.nom, ENVIE[c.g] || 'secrets', c.id === 'random-events' ? null : PRIO[c.id] ?? (c.g === 'crime' ? 300 : 600), l.x, l.y, { ligne: { ...l, titre: e(l.nom), note: l.note } });
    }
    return CHOSES = par;
  }
  const comptables = s => choses()[s].filter(o => o.prio != null).map(o => o.k);
  const ENVIES = [['', 'Tout'], ['secrets', 'Secrets et lieux'], ['objets', 'Objets'], ['action', 'Action'], ['vehicules', 'Véhicules']];
  // Cinq choses proches les unes des autres, en variant les familles. On garde celles qui restent quand l'une est cochée.
  function selection(s, env, neuf) {
    const m = ETAT.lire('leonida-autour', {}), id = s + '/' + env, r = m[id] || {}, L = choses()[s].filter(o => o.prio != null && !fait(o.k) && (!env || o.env === env)), par = new Map(L.map(o => [o.k, o]));
    let garde = neuf ? [] : (r.k || []).filter(k => par.has(k)).slice(0, 5), passes = new Set(neuf ? [...(r.p || []), ...(r.k || [])] : r.p || []);
    const libres = () => L.filter(o => !garde.includes(o.k) && !passes.has(o.k));
    while (garde.length < 5) {
      let c = libres(); if (!c.length) { if (!passes.size) break; passes = new Set(); c = libres(); if (!c.length) break; }
      const ici = (m[s] || {}).ici, d = garde.length ? par.get(garde[garde.length - 1]) : ici ? { x: ici[0], y: ici[1] } : null;
      const cout = o => o.prio + (o.flou ? 600 : 0) + garde.filter(k => par.get(k).fam === o.fam).length * 700 + (d ? Math.hypot(o.x - d.x, o.y - d.y) : 0);
      garde.push(c.reduce((a, b) => cout(b) < cout(a) ? b : a).k);
    }
    m[id] = { k: garde, p: [...passes] }; ETAT.ecrire('leonida-autour', m);
    return garde.map(k => par.get(k));
  }
  const dernierSect = () => { const i = (ETAT.lire('leonida-autour', {})).dernier; return SECT[i]; };
  VUES.autour = s => {
    if (!SECT[s]) {
      const d = dernierSect(), un = q => { const n = compte(comptables(q.id)), r = n[1] - n[0]; return `<a class="famille" href="#/autour/${q.id}" style="--c:#4fe0c4"><span class="rond">${ic(r ? 'map-pin' : 'check')}</span><span class="noms"><strong>${e(q.nom)}</strong><small>${r ? `${pc(n)} % fait` : 'Secteur terminé'}</small></span>${barre(n)}</a>`; };
      return [banniere('autour', 'Choisis le secteur où tu joues. Le reste de la carte peut attendre.') + '<div class="cadre">', `<div class="boutons autour-choix"><button class="bouton vif" data-act="pointer">${ic('map')}Toucher ma position sur la carte</button>${d ? `<a class="bouton" href="#/autour/${d.id}">${ic('play')}Reprendre : ${e(d.nom)}</a>` : ''}</div>` + Z.map(g => `<section class="bloc"><div class="tete"><h2>${e(g.nom)}</h2></div><div class="familles">${g.l.map(un).join('')}</div></section>`).join('')];
    }
    const F = filtre('autour/' + s), m = ETAT.lire('leonida-autour', {}); if (F.neuf === undefined) { F.neuf = 1; F.m = true; }
    if (m.dernier !== s) { m.dernier = s; ETAT.ecrire('leonida-autour', m); }
    const q = SECT[s], n = compte(comptables(s)), L = choses()[s].filter(o => !F.f || o.env === F.f), S5 = selection(s, F.f), dans = new Set(S5.map(o => o.k));
    const un = (o, fam) => ligne({ ...o.ligne, id: o.ligne.id, nom: o.ligne.nom, sous: [fam && e(o.fam), e(LIEU[o.k]?.zone || ''), e(o.ligne.note || '')].filter(Boolean).join('. '), carte: LIEU[o.k] ? bCarte([o.k], o.ligne.nom, true) : `<button class="voir" data-act="zone" data-x="${o.x}" data-y="${o.y}" data-titre="${e(o.ligne.nom)}" data-nom="${o.flou ? e(q.nom) : 'position approximative'}" aria-label="Voir sur la carte">${ic(o.flou ? 'map' : 'map-pin')}</button>` });
    const fams = new Map(); for (const o of L) if (!dans.has(o.k) && garde(F, o.k, o.ligne.nom, o.fam, o.ligne.note, LIEU[o.k]?.zone)) fams.has(o.fam) ? fams.get(o.fam).push(o) : fams.set(o.fam, [o]);
    const pts = S5.map(o => o.k).filter(k => LIEU[k]);
    const cinq = S5.length ? `<section class="bloc cinq"><div class="tete"><h2>À faire maintenant</h2><button class="lien" data-act="changer" data-v="${s}">Autres idées</button></div>${S5.map(o => un(o, true)).join('')}${pts.length > 1 ? `<div class="boutons">${bCarte(pts, 'À faire maintenant')}</div>` : ''}</section>` : `<div class="vide"><p>${F.f ? 'Tout est fait ici pour cette envie.' : 'Secteur terminé, bravo !'}</p><a class="bouton vif" href="#/autour">Choisir un autre secteur</a></div>`;
    const reste = [...fams].map(([f, a]) => `<details class="pli" data-pli="${e(f)}" ${F.q ? 'open' : ''}><summary>${e(f)}<span class="nb">${nb(a.length)}</span>${ic('chevron-down', 'fleche')}</summary><div data-lignes="${e(f)}">${F.q ? a.map(o => un(o)).join('') : ''}</div></details>`).join('');
    PLIS.clear(); fams.forEach((a, f) => PLIS.set(f, () => a.map(o => un(o)).join('')));
    return [`<header class="titre" style="--c:#4fe0c4"><a class="retour" href="#/autour">${ic('chevron-left')}Changer de secteur</a><div><span class="rond">${ic('locate')}</span><h1>${e(q.nom)}</h1></div></header><div class="cadre">${puces(ENVIES, F.f)}`,
      `<div class="avance grande">${barre(n)}<span><b>${pc(n)} %</b> du secteur</span></div>${cinq}<section class="bloc"><div class="tete"><h2>Tout le reste du secteur</h2></div><p class="intro">Rien ne presse. Ouvre une famille quand tu en as envie.</p>${outils(F, 'Chercher dans le secteur')}<div id="plis">${reste || '<p class="note">Rien d\'autre à afficher ici.</p>'}</div></section>`];
  };
  const PLIS = new Map();
  const remplirPli = d => { const b = d.lastElementChild; if (d.open && !b.innerHTML) b.innerHTML = PLIS.get(d.dataset.pli)?.() || ''; };
  document.addEventListener('toggle', ev => { if (ev.target.matches?.('.pli')) remplirPli(ev.target); }, true);
  // Redessine le secteur sans refermer ce qui est ouvert ni perdre la recherche.
  function majSecteur() {
    const r = VUES.autour(sousVue), l = $('#liste'); if (!l) return;
    const h = scrollY, plis = $$('.pli[open]').map(d => d.dataset.pli), lignes = $$('.ligne.ouvert').map(x => x.dataset.ligne), c = document.activeElement?.matches('[data-cherche]') ? document.activeElement.selectionStart : null;
    l.innerHTML = r[1]; $$('.pli').forEach(d => { if (plis.includes(d.dataset.pli)) d.open = true; remplirPli(d); }); lignes.forEach(i => deplier(i, true)); scrollTo(0, h);
    if (c !== null) { const x = $('[data-cherche]'); x.focus(); x.setSelectionRange(c, c); }
  }

  // Collections et activités partagent la même mécanique : des familles, puis leur liste.
  function familles(k, groupes) {
    return (sous) => {
      if (sous && CAT[sous]) return famille(k, CAT[sous]);
      const F = filtre(k); LOTS.length = 0;
      const l = groupes.map(g => {
        const cs = C.cats.filter(c => c.g === g && c.id !== 'safes' && (!F.q || norme(c.nom).includes(norme(F.q))));
        return cs.length ? `<section class="bloc"><div class="tete"><h2>${C.groupes[g]}</h2></div><div class="familles">${cs.map(c => { const n = compte(idsCat(c.id)); return `<a class="famille" href="#/${k}/${c.id}" style="--c:${c.co}"><span class="rond">${ic(c.ic)}</span><span class="noms"><strong>${e(c.nom)}</strong><small>${c.t ? `${nb(n[0])} sur ${nb(n[1])}` : plur(n[1], 'lieu', 'lieux')}</small></span>${c.t ? barre(n) : ''}</a>`; }).join('')}</div></section>` : '';
      }).join('');
      return [banniere(k, k === 'collections' ? 'Chaque objet a son repère sur la carte.' : 'Cascades, courses, loisirs et coups à faire.', IDS[k]) + `<div class="cadre">${outils(F, 'Chercher une famille', '', false)}`, l || rien()];
    };
  }
  function famille(k, c) {
    const F = filtre(k + '/' + c.id), l = c.lieux.filter(x => (!F.f || x.zone === F.f) && (c.t ? garde(F, x.id, x.nom, x.zone, x.note) : garde({ q: F.q }, x.id, x.nom, x.zone, x.note)));
    LOTS.length = 0;
    const parZone = new Map(); l.forEach(x => { const z = x.zone || 'Autres lieux'; parZone.has(z) ? parZone.get(z).push(x) : parZone.set(z, [x]); });
    const zs = [...parZone].sort((a, b) => (a[0] === 'Autres lieux') - (b[0] === 'Autres lieux') || a[0].localeCompare(b[0], 'fr'));
    const n = compte(idsCat(c.id));
    return [`<header class="titre" style="--c:${c.co}"><a class="retour" href="#/${k}">${ic('chevron-left')}${SEC[k][0]}</a><div><span class="rond">${ic(c.ic)}</span><h1>${e(c.nom)}</h1></div>${c.t ? `<div class="avance">${barre(n)}<span>${nb(n[0])} sur ${nb(n[1])}</span></div>` : ''}<button class="bouton vif" data-act="cat" data-v="${c.id}">${ic('map')}Tout voir sur la carte</button></header><div class="cadre">${outils(F, 'Chercher dans la liste', '', !!c.t)}`,
      zs.map(([z, a]) => bloc(e(z), a.sort((p, q) => p.nom.localeCompare(q.nom, 'fr', { numeric: true })).map(x => ligne({ ...x, tick: !!c.t, titre: e(x.nom), sous: e(x.note), carte: bCarte([x.id], x.nom, true) })).join(''), c.t ? a.map(x => x.id) : null)).join('') || rien()];
  }
  VUES.collections = familles('collections', ['coll', 'cartes']);
  VUES.activites = familles('activites', ['act', 'casc', 'crime']);

  const TRIS = [['', 'Par type'], ['0', 'Dégâts'], ['1', 'Précision'], ['2', 'Maniabilité'], ['3', 'Portée'], ['prix', 'Prix']];
  const tri = F => `<label class="choix"><span>Trier</span><select data-tri aria-label="Trier">${TRIS.map(([v, n]) => `<option value="${v}" ${F.t === v ? 'selected' : ''}>${n}</option>`).join('')}</select>${ic('chevron-down')}</label>`;
  VUES.armes = () => {
    const F = filtre('armes'); LOTS.length = 0; const f = F.f || 'serie';
    let l = '';
    if (f === 'serie') {
      const v = a => F.t === 'prix' ? +String(a.prix).replace(/\s/g, '') || -1 : a.st[+F.t] ?? -1;
      const un = a => ligne({ ...a, titre: e(a.nom), sous: [F.t ? e(a.type) : '', a.cal && e(a.cal), prix(a.prix) || 'prix non publié'].filter(Boolean).join(', '), droite: a.st[0] ? `<span class="mini"><b>${String(a.st[F.t && F.t !== 'prix' ? +F.t : 0] ?? '').replace('.', ',')}</b><small>${F.t && F.t !== 'prix' ? TRIS.find(t => t[0] === F.t)[1] : 'Dégâts'}</small></span>` : '', detail: () => `<div class="jauges">${jauge('Dégâts', a.st[0])}${jauge('Précision', a.st[1])}${jauge('Maniabilité', a.st[2])}${jauge('Portée', a.st[3])}</div>${info([['Chargeur', a.ch && plur(+a.ch, 'coup')], ['Tir', e(a.tir)], ['Calibre', e(a.cal)], ['Prix', prix(a.prix)], ['À savoir', e(a.note)], ['Versions uniques', G.uniques.filter(u => u.base === a.nom).map(u => e(u.nom)).join(', ')]])}<div class="boutons"><button class="bouton" data-act="cat" data-v="gun-stores">${ic('crosshair')}Les armureries sur la carte</button></div>` });
      const a = G.armes.filter(a => garde(F, a.id, a.nom, a.type, a.cal));
      if (F.t) l = a.length ? `<section class="bloc">${a.sort((x, y) => v(y) - v(x)).map(un).join('')}</section>` : '';
      else l = [...new Set(G.armes.map(x => x.type))].map(t => bloc(t, a.filter(x => x.type === t).map(un).join(''), G.armes.filter(x => x.type === t).map(x => x.id))).join('');
    } else if (f === 'uniques') {
      const a = G.uniques.filter(a => garde(F, a.id, a.nom, a.base, a.lieu));
      l = a.length ? `<section class="bloc">${a.map(a => ligne({ ...a, titre: e(a.nom), sous: a.lieu ? e(a.lieu) : '<i>Emplacement pas encore connu</i>', detail: () => info([['Modèle de base', e(a.base)], ['Où la trouver', e(a.lieu) || 'Aucune source fiable pour l\'instant']]) + `<div class="boutons">${bZone(a.lieu, a.nom)}</div>` })).join('')}</section>` : '';
    } else l = `<section class="bloc">${G.equipement.filter(a => garde(F, a.id, a.nom, a.en)).map(a => ligne({ ...a, titre: e(a.nom), sous: `${e(a.en)}${a.lieu ? '. ' + e(a.lieu) : ''}` })).join('')}</section>`;
    return [banniere('armes', 'Statistiques, prix et emplacements des versions uniques.', IDS.armes) + `<div class="cadre">${outils(F, 'Chercher une arme', f === 'serie' ? tri(F) : '')}${puces([['serie', `De série (${G.armes.length})`], ['uniques', `Uniques (${G.uniques.length})`], ['equip', `Équipement (${G.equipement.length})`]], f)}${invite([...G.armes, ...G.uniques], 'des armes')}`, (l || rien()) + reprise([...G.armes, ...G.uniques], 'des armes')];
  };
  VUES.vehicules = () => {
    const F = filtre('vehicules'); LOTS.length = 0; const ex = F.f.startsWith('x:'), f = ex ? F.f.slice(2) : F.f, L = ex ? G.standouts : G.vehicules;
    const cl = [...new Set(L.map(v => v.cl))];
    const un = v => ligne({ ...v, titre: `${e(v.nom)}${v.an ? ` <span class="an">${v.an}</span>` : ''}`, sous: v.lieu ? e(v.lieu) : v.p ? e(LIEU[v.p].zone) : '<i>Zone non publiée</i>', droite: v.st ? `<span class="mini"><b>${String(v.st[0]).replace('.', ',')}</b><small>Vitesse</small></span>` : '', carte: v.p ? bCarte([v.p], v.nom, true) : '', detail: () => `${v.st ? `<div class="jauges">${jauge('Vitesse', v.st[0])}${jauge('Maniabilité', v.st[1])}</div>` : ''}${info([['Catégorie', e(v.cl)], ['Année', v.an], ['Où en croiser', e(v.lieu)], ['Immatriculation', v.st && prix(v.st[2])]])}${v.st ? '' : '<p class="note">Aucune statistique fiable publiée pour ce modèle.</p>'}<div class="boutons">${v.p ? bCarte([v.p], v.nom) : bZone(v.lieu, v.nom)}${BLINDE[cle(v)] ? `<a class="bouton" href="#/blindes//${BLINDE[cle(v)]}">${ic('shield-check')}Guide de résistance</a>` : ''}</div>` });
    const l = cl.filter(c => !f || c === f).map(c => bloc(e(c), L.filter(v => v.cl === c && garde(F, cle(v), v.nom, v.cl, v.lieu, v.an)).map(un).join(''), L.filter(v => v.cl === c).map(cle))).join('');
    return [banniere('vehicules', 'Tous les modèles, plus les véhicules d\'exception cachés dans Leonida.', IDS.vehicules) + `<div class="cadre">${outils(F, 'Chercher un véhicule, un quartier')}
      <div class="onglets"><button data-act="filtre" data-v="" aria-pressed="${!ex}">Modèles <b>${G.vehicules.length}</b></button><button data-act="filtre" data-v="x:" aria-pressed="${ex}">Exceptions <b>${G.standouts.length}</b></button></div>${puces([[ex ? 'x:' : '', 'Toutes'], ...cl.map(c => [(ex ? 'x:' : '') + c, c])], F.f)}${invite([...G.vehicules, ...G.standouts], 'des véhicules')}`, (l || rien()) + reprise([...G.vehicules, ...G.standouts], 'des véhicules')];
  };
  VUES.animaux = () => {
    const F = filtre('animaux'); LOTS.length = 0;
    const l = G.animaux.filter(g => !F.f || g.nom === F.f).map(g => bloc(e(g.nom), g.l.filter(a => garde(F, a.id, a.nom, a.en, a.lieu)).map(a => ligne({ ...a, titre: e(a.nom), sous: [a.nom !== a.en ? e(a.en) : '', e(a.lieu), vignette(a.id) && E[a.id] ? 'Photo réelle' : ''].filter(Boolean).join('. '), carte: a.lieu && zoneDe(a.lieu) ? `<button class="voir" data-act="zone" data-x="${zoneDe(a.lieu).x}" data-y="${zoneDe(a.lieu).y}" data-titre="${e(a.nom)}" data-nom="${e(zoneDe(a.lieu).n)}" aria-label="Zone sur la carte">${ic('map')}</button>` : '' })).join(''), g.l.map(a => a.id), g.nom === 'Animaux uniques' ? '<p class="intro">Les cibles des indices de Bret. Ils se cachent quand il pleut.</p>' : '')).join('');
    return [banniere('animaux', 'Pour étudier un animal, approche sans arme et maintiens R1 ou RB.', IDS.animaux) + `<div class="cadre">${outils(F, 'Chercher un animal, en français ou en anglais')}${puces([['', 'Tous'], ...G.animaux.map(g => [g.nom, g.nom])], F.f)}${aPhoto(plat(G.animaux, 'l').filter(a => E[a.id])) ? `<div class="boutons"><button class="bouton" data-act="reelles" aria-pressed="${!reelles}">${ic('camera')}${reelles ? 'Photos du jeu seulement' : 'Remettre les photos réelles'}</button></div>` : ''}${invite(plat(G.animaux, 'l').filter(a => E[a.id]), 'de tous les animaux')}`, (l || rien()) + (aPhoto(plat(G.animaux, 'l').filter(a => E[a.id])) ? reprise(plat(G.animaux, 'l'), 'd\'animaux') : '')];
  };
  VUES.defis = () => {
    const F = filtre('defis'); LOTS.length = 0;
    const l = G.defis.map(g => bloc(e(g.nom), g.l.filter(d => garde(F, d.id, d.nom, d.but)).map(d => ligne({ ...d, titre: e(d.but), sous: e(d.nom) })).join(''), g.l.map(d => d.id))).join('');
    return [banniere('defis', 'Huit familles de dix défis.', IDS.defis) + `<div class="cadre">${outils(F, 'Chercher un défi')}`, l || rien()];
  };
  VUES.trophees = () => {
    const F = filtre('trophees'), l = G.trophees.filter(t => garde(F, t.id, t.nom, t.but)).map(t => ligne({ ...t, titre: e(t.nom), sous: e(t.but), droite: `<span class="coupe ${e(t.r)}">${ic('trophy')}<small>${e(t.r)}</small></span>` })).join('');
    return [banniere('trophees', 'Les trophées et succès du jeu.', IDS.trophees) + `<div class="cadre">${outils(F, 'Chercher un trophée')}`, l ? `<section class="bloc">${l}</section>` : rien()];
  };

  // ---- Codes de triche
  const SENS = { U: ['up', 'haut'], D: ['down', 'bas'], L: ['left', 'gauche'], R: ['right', 'droite'] };
  const fleches = s => `<span class="fleches" role="img" aria-label="${[...s].map(x => SENS[x][1]).join(', ')}">${[...s].map(x => `<i class="${SENS[x][0]}">${ic('arrow-' + SENS[x][0])}</i>`).join('')}</span>`;
  VUES.codes = () => {
    const F = filtre('codes'), xb = ETAT.lire('leonida-manette', 'xbox') === 'xbox', f = F.f;
    const mes = Object.entries(ETAT.tout.m || {}).filter(([, n]) => n.g === 'code');
    const l = G.codes.filter(g => !f || g.nom === f).map(g => { const x = g.l.filter(c => garde({ q: F.q }, c.id, c.nom, c.deb)); return x.length ? `<section class="bloc"><div class="tete"><h2>${e(g.nom)}</h2></div>${x.map(c => `<button class="code" data-act="lecteur" data-v="${c.id}"><span class="noms"><strong>${e(c.nom)}</strong><small>${fait(c.id) ? '<b class="debloque">Débloqué</b>' : `À débloquer : ${e(c.deb)}`}</small></span>${fleches(c.s)}</button>`).join('')}</section>` : ''; }).join('');
    return [banniere('codes', 'Touche un code pour l\'afficher en grand, flèche après flèche.') + `<div class="cadre"><section class="mode"><div class="onglets"><button data-act="manette" data-v="ps" aria-pressed="${!xb}">PlayStation</button><button data-act="manette" data-v="xbox" aria-pressed="${xb}">Xbox</button></div>
      <ol><li>Finis l'histoire, puis débloque le code voulu.</li><li>Sors le téléphone avec ${ic('arrow-up')}.</li><li>Garde <kbd>${xb ? 'LB' : 'L1'}</kbd> et <kbd>${xb ? 'RB' : 'R1'}</kbd> enfoncés.</li><li>Fais la suite de flèches.</li></ol><p class="note">Sauvegarde et trophées sont coupés jusqu'à la fin de la session : sauvegarde avant.</p></section>
      ${outils(F, 'Chercher un code', '', false)}${puces([['', 'Tous'], ...G.codes.map(g => [g.nom, g.nom])], f)}`,
      (f || F.q ? '' : `<section class="bloc"><div class="tete"><h2>Mes codes à moi</h2><button class="lien" data-act="note" data-g="code">Ajouter</button></div>${mes.length ? mes.map(([i, n]) => ligneNote(i, n)).join('') : '<p class="intro">Garde ici les codes que tu trouves dans ta partie.</p>'}</section>`) + l || rien()];
  };
  function lecteur(id) {
    const c = plat(G.codes, 'l').find(x => x.id === id); let i = 0; const xb = ETAT.lire('leonida-manette', 'xbox') === 'xbox';
    const dessine = () => {
      const fini = i >= c.s.length, s = fini ? '' : SENS[c.s[i]][0];
      $('#lect').innerHTML = `<button class="croix ${s}" data-act="pas" aria-label="${fini ? 'Recommencer' : 'Flèche ' + SENS[c.s[i]][1] + ', touche pour la suivante'}">${['up', 'left', 'right', 'down'].map(d => `<i class="${d}${d === s ? ' vif' : ''}">${ic('arrow-' + d)}</i>`).join('')}<b>${fini ? ic('check') : i + 1}</b></button>
        <p class="ou">${fini ? 'Code terminé' : `Flèche ${i + 1} sur ${c.s.length} : <strong>${SENS[c.s[i]][1]}</strong>`}</p><span class="fleches grandes">${[...c.s].map((x, k) => `<i class="${SENS[x][0]}${k < i ? ' passe' : k === i ? ' ici' : ''}">${ic('arrow-' + SENS[x][0])}</i>`).join('')}</span>`;
    };
    feuille(`<h2>${e(c.nom)}</h2><p class="intro">Téléphone sorti, garde ${xb ? 'LB et RB' : 'L1 et R1'} enfoncés. Touche la croix pour avancer.</p><div id="lect"></div>`, 'lecteur');
    dessine(); FEUILLE.pas = () => { i = i >= c.s.length ? 0 : i + 1; dessine(); };
  }

  // ---- Coffres
  const ETATC = { verified: ['Vérifié', 'ok'], reported: ['Signalé', 'doute'], conflicting: ['Avis partagés', 'rumeur'] };
  const GENRE = { safe: 'Coffre', door: 'Porte', password: 'Mot de passe' };
  VUES.coffres = () => {
    const F = filtre('coffres');
    const l = G.coffres.filter(c => (!F.f || c.kind === F.f || (F.f === 'alea' && !c.code)) && garde(F, c.id, c.nom, c.zone, c.ou, c.code));
    const un = c => { const moi = ETAT.lit('k', c.id); return ligne({ ...c, titre: e(c.nom), sous: e(c.zone), droite: `<span class="chiffres${c.code || moi ? '' : ' libre'}">${e(moi || c.code || (c.alea ? 'Variable' : 'Inconnu'))}</span>`, detail: () => `${info([['Type', GENRE[c.kind]], ['Où', e(c.ou)], ['Autres codes signalés', e((c.alt || []).join(', '))], ['Fiabilité', ETATC[c.st]?.[0]]])}${c.code ? '' : `<p class="note">${c.alea ? 'Ce code change selon la partie. Cherche-le près du coffre, puis note-le ici.' : 'Aucun code connu. Certains coffres s\'ouvrent autrement.'}</p>`}
      <form class="moncode" data-moncode="${c.id}"><label>Mon code dans ma partie<input name="c" value="${e(moi || '')}" autocomplete="off" maxlength="24"></label><button class="bouton">Enregistrer</button></form>
      <div class="boutons">${c.xy ? `<button class="bouton" data-act="zone" data-x="${c.xy[0]}" data-y="${c.xy[1]}" data-s="0.7" data-titre="${e(c.nom)}" data-nom="position approximative">${ic('map-pin')}Voir sur la carte</button>` : bZone(c.zone, c.nom)}<a class="bouton" href="${lienSur(c.url)}" target="_blank" rel="noopener">${ic('external-link')}Guide détaillé, en anglais</a></div>` }); };
    return [banniere('coffres', 'Le code d\'abord, les explications quand tu touches la ligne.', IDS.coffres) + `<div class="cadre">${outils(F, 'Chercher un coffre, un quartier')}${puces([['', 'Tous'], ['safe', 'Coffres'], ['door', 'Portes'], ['password', 'Mots de passe'], ['alea', 'Codes variables']], F.f)}`, l.length ? `<section class="bloc">${l.map(un).join('')}</section>` : rien()];
  };
  VUES.radios = () => [banniere('radios', 'Les stations et leurs animateurs.') + '<div class="cadre">', `<section class="bloc">${G.radios.map(r => ligne({ ...r, tick: false, titre: e(r.nom), sous: e(r.qui), droite: `<span class="etiq">${e(r.genre)}</span>` })).join('')}</section>`];

  // ---- 100 %
  const serie = cs => cs.filter(c => { const n = compte(idsCat(c.id)); return n[0] === n[1]; }).length;
  const AUTO = {
    'Histoire terminée': () => +(compte(IDS.histoire)[0] === IDS.histoire.length), 'Missions facultatives': () => compte(IDS.missions)[0],
    'Opérations illégales': () => compte(idsCat('illegal-operations'))[0], 'Séries de cartes': () => serie(C.cats.filter(c => c.g === 'cartes')), 'Séries de Kenton': () => compte(idsCat('kenton-treasures'))[0],
    'Lieux WAiNK': () => compte(idsCat('waink-scans'))[0], 'Découvertes sous-marines': () => compte(idsCat('underwater'))[0], 'Magazines, livres et BD': () => compte([...idsCat('reading'), ...idsCat('style-magazines'), ...idsCat('tattoo-magazines')])[0],
    'Lieux de méditation': () => compte(idsCat('meditations'))[0], 'Flamants de cocaïne': () => compte(idsCat('cocaine-flamingos'))[0], 'Playlists uniques': () => compte(idsCat('playlists'))[0], 'Courses uniques gagnées': () => compte(idsCat('races'))[0],
    'Paniers de basket': () => compte(idsCat('basketball'))[0], 'Contre-la-montre de drones': () => compte(idsCat('drone-races'))[0], 'Cascades': () => compte([...idsCat('stunt-jumps'), ...idsCat('under-the-bridge'), ...idsCat('knife-flights'), ...idsCat('base-jumps')])[0],
    'Défis': () => compte(IDS.defis)[0], 'Modèles de véhicules': () => compte(IDS.vehicules)[0], 'Armes de série': () => compte(G.armes.map(a => a.id))[0], 'Animaux étudiés': () => compte(IDS.animaux)[0],
    'Braquages de banques': () => compte(idsCat('banks'))[0], 'Boutiques Payday Loans': () => compte(idsCat('payday-loans'))[0],
  };
  const valeur = c => Math.max(ETAT.lit('c', c.id) || 0, AUTO[c.nom]?.() || 0);
  VUES.cent = () => {
    const tous = plat(G.cent, 'l'), ok = tous.filter(c => valeur(c) >= c.but).length;
    const un = c => { const v = valeur(c), auto = !!AUTO[c.nom]; return `<div class="compteur${v >= c.but ? ' fait' : ''}"><span class="noms"><strong>${e(c.nom)}</strong>${auto && c.sec ? `<small><a href="#/${c.sec === 'annexes' ? 'missions' : c.sec === 'collection' ? 'collections' : c.sec}">Suit tes coches</a></small>` : ''}${barre([Math.min(v, c.but), c.but])}</span><button class="rondb" data-act="moins" data-v="${c.id}" aria-label="Moins">${ic('minus')}</button><label><input type="number" inputmode="numeric" min="0" value="${v}" data-compteur="${c.id}" aria-label="${e(c.nom)}"><small>/ ${nb(c.but)}</small></label><button class="rondb" data-act="plus1" data-v="${c.id}" aria-label="Plus">${ic('plus')}</button></div>`; };
    return [banniere('cent', `${ok} objectifs remplis sur ${tous.length}. Quelques seuils varient d'un guide à l'autre.`) + '<div class="cadre">', G.cent.map(g => `<section class="bloc"><div class="tete"><h2>${e(g.nom)}</h2></div>${g.l.map(un).join('')}</section>`).join('')];
  };

  // ---- Notes
  const ligneNote = (i, n) => `<article class="ligne note-l"><button class="corps" data-act="note" data-v="${e(i)}"><span class="noms"><strong>${e(n.t)}</strong>${n.d ? `<small>${e(n.d)}</small>` : ''}</span></button>${n.x != null ? `<button class="voir" data-act="monpoint" data-v="${e(i)}" aria-label="Voir sur la carte">${ic('map-pin')}</button>` : ''}</article>`;
  VUES.notes = () => {
    const l = Object.entries(ETAT.tout.m || {}).sort((a, b) => (b[1].q || 0) - (a[1].q || 0));
    return [banniere('notes', 'Tes idées, tes codes et tes repères personnels.') + `<div class="cadre"><div class="boutons"><button class="bouton vif" data-act="note">${ic('plus')}Nouvelle note</button></div>`,
      l.length ? `<section class="bloc">${l.map(([i, n]) => ligneNote(i, n)).join('')}</section>` : '<div class="vide"><p>Rien pour l\'instant. Pour noter un endroit, garde le doigt appuyé sur la carte (clic droit sur ordinateur).</p></div>'];
  };
  function formNote(id, base = {}) {
    const n = id ? ETAT.lit('m', id) : base; if (!n) return;
    feuille(`<h2>${id ? 'Modifier la note' : n.x != null ? 'Nouveau repère' : n.g === 'code' ? 'Nouveau code' : 'Nouvelle note'}</h2><form id="fnote"><label>Titre<input name="t" required maxlength="80" value="${e(n.t || '')}" autocomplete="off"></label><label>${n.g === 'code' ? 'Code et explications' : 'Détails'}<textarea name="d" rows="4" maxlength="1500">${e(n.d || '')}</textarea></label><div class="boutons"><button class="bouton vif">Enregistrer</button>${id ? `<button type="button" class="bouton" data-act="oter-note" data-v="${e(id)}">${ic('trash')}Supprimer</button>` : ''}</div></form>`);
    $('#fnote').onsubmit = ev => {
      ev.preventDefault(); const f = new FormData(ev.target), k = id || 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const v = { ...n, t: f.get('t').trim(), d: f.get('d').trim(), q: n.q || Date.now() }; for (const q in v) if (v[q] === undefined) delete v[q];
      if (!v.t) return; ETAT.modifier({ ['m/' + k]: v }); fermerFeuille(); rendre(true); if (vue === 'carte') majCarte(); annoncer('Enregistré');
    };
  }

  // ---- Synchro et réglages
  const dire = () => ({ seul: ['Sur cet appareil seulement', 'cloud-off'], attente: ['Connexion en cours', 'cloud'], ok: [ETAT.tout && 'Synchronisé entre tes appareils', 'cloud'], horsligne: ['Hors ligne, envoi dès le retour du réseau', 'cloud-off'], refus: ['La base refuse l\'accès', 'cloud-off'] })[ETAT.statut];
  VUES.reglages = () => {
    const p = ETAT.partage;
    return [banniere('reglages') + '<div class="cadre">', `<section class="bloc"><div class="tete"><h2>PC et téléphone ensemble</h2></div><p class="statut ${ETAT.statut}">${ic(dire()[1])}<span>${dire()[0]}</span></p>
      ${p ? `<div class="boutons"><button class="bouton vif" data-act="inviter">${ic('smartphone')}Ajouter un appareil</button><button class="bouton" data-act="detacher">Détacher cet appareil</button></div>` : `<p class="intro">Tes coches, notes et compteurs restent sur cet appareil. Pour les retrouver partout, relie-le à ta base Firebase : c'est gratuit et à faire une seule fois.</p><div class="boutons"><button class="bouton vif" data-act="creer">Activer la synchro</button><button class="bouton" data-act="rejoindre">J'ai déjà un lien</button></div>`}</section>
      <section class="bloc"><div class="tete"><h2>Ma partie GTA 6</h2></div><p class="intro">Coche d'un coup ce que tu as déjà fait dans le jeu, grâce au fichier de progression de Save Garage.</p><ol class="guide"><li>Dans Save Garage, ouvre ta sauvegarde, puis l'onglet d'achèvement à 100 %.</li><li>Ouvre « Exporter la progression » et prends le format JSON.</li><li>Pour les véhicules, armes et animaux, ajoute aussi le fichier détaillé, avec l'adresse <code>127.0.0.1:7283/api/completion?file=sdimg_SAVEDATASARC00NN</code>. NN est le numéro de ta sauvegarde manuelle moins un, sur deux chiffres. Enregistre la page avec Ctrl + S.</li><li>Choisis ces fichiers ici, l'un après l'autre. Rien n'est envoyé ailleurs, et rien n'est modifié dans ta partie.</li></ol><div class="boutons"><label class="bouton vif">${ic('gamepad-2')}Lire ma progression<input type="file" id="partie" accept=".json,application/json" class="cache"></label></div></section>
      <section class="bloc"><div class="tete"><h2>Sauvegarde</h2></div><p class="intro">Un fichier à garder de côté, ou à ouvrir sur un autre appareil.</p><div class="boutons"><button class="bouton" data-act="exporter">${ic('download')}Enregistrer un fichier</button><label class="bouton">${ic('upload')}Ouvrir un fichier<input type="file" id="importer" accept=".json,application/json" class="cache"></label></div></section>
      <section class="bloc credits"><div class="tete"><h2>À propos</h2></div><p>Guide de fan gratuit, sans lien avec Rockstar Games ni Take-Two. Grand Theft Auto est leur marque. Les décors sont des créations originales.</p>
      <p><strong>Précision de la carte.</strong> Les repères utilisent les coordonnées du jeu, relevées par la communauté. Le fond de carte vient de la communauté et montre la carte du jeu de jour : il peut y avoir quelques mètres d'écart. Une zone est indiquée quand le point exact n'est pas publié.</p>
      <p><strong>Sources.</strong> Lieux : <a href="https://gta6help.com/map/data/" target="_blank" rel="noopener">GTA6Help</a> (CC BY 4.0), <a href="https://jeanropke.github.io/GTAVIMap/" target="_blank" rel="noopener">GTAVIMap de jeanropke</a>, <a href="https://map.gtadb.org" target="_blank" rel="noopener">GTA VI Landmarks Data</a> (CC BY 4.0), Open GTA 6 Map de fbritoferreira (CC BY 4.0). Fond de carte : « GTA VI Map Tiles », version jour, par <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), redécoupée, couleurs légèrement renforcées. Coffres : <a href="https://gta6safecode.com/" target="_blank" rel="noopener">GTA6SafeCode</a> (CC BY 4.0), textes traduits. Lecture de la progression : format d'export de <a href="https://github.com/NotHGM/save-garage" target="_blank" rel="noopener">Save Garage</a>. Photos à ouvrir sur l'appareil : images du jeu © Rockstar Games, certaines agrandies par traitement d'image, relevées par <a href="https://gtatown.com" target="_blank" rel="noopener">GTA Town</a>, GTA Wiki et DKSus17 (Save Garage). Photos réelles d'animaux : <a href="https://www.inaturalist.org" target="_blank" rel="noopener">iNaturalist</a> et Wikimedia Commons, auteur et licence sous chaque photo, recadrées. Icônes <a href="https://lucide.dev" target="_blank" rel="noopener">Lucide</a>, police Archivo.</p><p class="note">Version ${VERSION}. Secrets mis à jour le ${S.derniere_maj ? new Date(S.derniere_maj + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'jour inconnu'}.</p></section>`];
  };
  const ERR = { adresse: 'Cette adresse n\'est pas complète. Elle finit par firebasedatabase.app.', refus: 'La base refuse l\'accès. Vérifie que la règle est bien publiée.', reseau: 'La base ne répond pas. Vérifie ta connexion.' };
  const lierA = async (p, b) => { b.disabled = true; $('#lien-etat').textContent = 'Connexion…'; try { await ETAT.connecter(p); localStorage.removeItem('leonida-code'); fermerFeuille(); annoncer('Appareil relié'); aller('#/reglages'); rendre(); } catch (x) { b.disabled = false; $('#lien-etat').textContent = ERR[x.message] || ERR.reseau; } };
  function creer() {
    const code = ETAT.lire('leonida-code', null) || ETAT.nouveauCode(); ETAT.ecrire('leonida-code', code);
    const regle = `"${code}": { ".read": true, ".write": true },`;
    const neuve = JSON.stringify({ rules: { foyers: { [code]: { '.read': true, '.write': true } } } }, null, 2);
    feuille(`<h2>Activer la synchro</h2><p class="intro">Tu peux créer une base neuve, ou reprendre celle de Popote ou de Ma Biblio : rien ne s'y mélange.</p><ol class="guide"><li>Ouvre <a href="https://console.firebase.google.com/" target="_blank" rel="noopener">la console Firebase</a>, ton projet, « Realtime Database », puis l'onglet « Règles ».</li><li><strong>Base neuve :</strong> remplace tout le texte par celui-ci.<pre>${e(neuve)}</pre><button class="bouton" data-act="copier" data-v="${e(neuve)}">${ic('copy')}Copier les règles</button></li><li><strong>Base déjà utilisée par une autre appli :</strong> n'efface rien. Ajoute seulement cette ligne juste après <code>"foyers": {</code>.<pre>${e(regle)}</pre><button class="bouton" data-act="copier" data-v="${e(regle)}">${ic('copy')}Copier la ligne</button></li><li>Touche « Publier ».</li><li>Dans l'onglet « Données », copie l'adresse de la base et colle-la ici.</li></ol><form id="flien"><label>Adresse de la base<input name="u" required placeholder="https://….firebasedatabase.app" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p id="lien-etat" role="status"></p><button class="bouton vif">Activer</button></form>`);
    $('#flien').onsubmit = ev => { ev.preventDefault(); lierA({ u: ev.target.u.value, c: code }, ev.submitter); };
  }
  function rejoindre(p) {
    feuille(p ? '<h2>Relier cet appareil</h2><p class="intro">Tes coches et tes notes vont apparaître ici. Ce qui est déjà coché sur cet appareil est gardé.</p><form id="flien"><p id="lien-etat" role="status"></p><button class="bouton vif">Relier</button></form>' : '<h2>Relier cet appareil</h2><form id="flien"><label>Colle ici le lien de ton autre appareil<input name="l" required autocomplete="off" autocapitalize="off" spellcheck="false"></label><p id="lien-etat" role="status"></p><button class="bouton vif">Relier</button></form>');
    $('#flien').onsubmit = ev => { ev.preventDefault(); const q = p || ETAT.depuisLien(ev.target.l.value); q ? lierA(q, ev.submitter) : $('#lien-etat').textContent = 'Ce lien n\'est pas complet. Copie-le en entier.'; };
  }
  function inviter() {
    const l = ETAT.versLien(ETAT.partage), q = qrcode(0, 'L'); q.addData(l); q.make();
    const n = q.getModuleCount(), k = Math.ceil(600 / (n + 8)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = (n + 8) * k; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * k, (i + 4) * k, k, k);
    feuille(`<h2>Ajouter un appareil</h2><p class="intro">Scanne ce code avec ton téléphone, ou envoie-toi le lien.</p><img class="qr" src="${c.toDataURL()}" alt="Code à scanner"><p class="note">Garde ce lien pour toi : il donne accès à ta progression.</p><div class="boutons"><button class="bouton vif" data-act="copier" data-v="${e(l)}">${ic('copy')}Copier le lien</button></div>`);
  }

  // ---- Progression exportée par Save Garage (format « save-garage-progress », version 1).
  // On ne fait qu'ajouter des coches : ce qui est coché ici ne se perd jamais.
  const simple = t => norme(t).replace(/[^a-z0-9]+/g, '');
  // Plusieurs lieux peuvent porter le même nom dans le jeu (« Fleeca - Ocean Beach ») : on garde alors tous les candidats.
  const parNom = (l, nom = o => o.nom) => l.reduce((m, o) => { const k = simple(nom(o)); return m.set(k, [...(m.get(k) || []), o.id]); }, new Map());
  const missions = () => parNom([...plat(G.histoire, 'm'), ...plat(G.annexes, 'm')]);
  const lieuxDe = (...cats) => cats.flatMap(c => CAT[c].lieux);
  const PARTIE = {
    'stunt-jumps': ['Tremplins', 'stunt-jumps'], 'under-bridges': ['Vols sous les ponts', 'under-the-bridge'], 'knife-flights': ['Vols entre immeubles', 'knife-flights'],
    hoops: ['Paniers de basket', 'basketball'], doubloons: ['Doublons', 'doubloons'], 'story-missions': ['Missions de l\'histoire', missions], 'side-missions': ['Missions annexes', missions],
    challenges: ['Défis', () => parNom(plat(G.defis, 'l'))], meditations: ['Lieux de méditation', () => parNom(lieuxDe('meditations'))],
    'gang-operations': ['Opérations illégales', () => parNom(lieuxDe('illegal-operations', 'criminal-compounds'), l => l.nom.split(': ').pop())],
    robberies: ['Braquages', () => parNom(lieuxDe('banks', 'jewelry-stores', 'payday-loans'), l => l.nom.replace(/ \d$/, ''))], cheats: ['Codes débloqués', () => parNom(plat(G.codes, 'l'))],
  };
  // Noms du fichier qui diffèrent de ceux du guide.
  const AUTRES = {
    'side-missions': { 'Maritime Disputes': 'Maritime Dispute', 'The Last Mile: Passing the Torch': 'Passing the Torch' },
    'gang-operations': { 'Backroom Weed Front': 'Barbershop Weed Front', 'Cigar Import Front': 'Cigar Import' },
    cheats: {
      'Body Armor': 'Gilet pare-balles', 'Unlimited Focus': 'Focus illimité', 'Super Jump': 'Super saut', 'No Fall Damage': 'Aucun dégât de chute', Drunk: 'Ivre', 'Raise Heat Level': 'Augmenter la pression policière', 'Raise Wanted Level': 'Augmenter l\'indice de recherche',
      'Repair Vehicle': 'Réparer le véhicule', 'Unlimited Nitrous': 'Nitro illimitée', 'Max Ammo': 'Munitions max', 'Infinite Ammo': 'Munitions infinies', 'No Reload': 'Sans recharger', 'All Explosive Weapons': 'Toutes les armes explosives', 'Hauners H-AT': 'Lance-roquettes H-AT',
      'Incendiary Ammo': 'Munitions incendiaires', 'Explosive Shotgun': 'Fusil à pompe explosif', 'Exploding Bottles': 'Bouteilles explosives', 'Exploding Balls': 'Balles explosives (Exploding Balls)', 'Attack Force': 'Coups surpuissants', 'Vehicle Force': 'Véhicule bélier',
      'MTL Pumper': 'MTL Pumper (pompiers)', 'Inflatable Flamingo': 'Flamant gonflable', 'Cycle Weather': 'Changer la météo', 'Move Time Forward': 'Avancer l\'heure', 'Pause Time of Day': 'Figer l\'heure',
    },
  };
  // Lignes de la page « Progrès » du jeu et compteurs du 100 % ; un diviseur quand le guide compte en milliers.
  const COMPTEURS = {
    story: ['Histoire terminée', 100], optionaltasks: ['Missions facultatives'], gangs: ['Opérations illégales'], bankjobs: ['Braquages de banques'], paydayloans: ['Boutiques Payday Loans'], smashngrabs: ['Vols à l\'arraché (bijouteries, prêteurs)'], stickups: ['Braquages de magasins'],
    narcotics: ['Stupéfiants revendus (milliers de $)', 1000], jewelry: ['Bijoux revendus (milliers de $)', 1000], markedbills: ['Billets marqués blanchis (milliers de $)', 1000], vehiclesfenced: ['Véhicules revendus (milliers de $)', 1000], vaults: ['Chambres fortes'],
    kenton: ['Séries de Kenton'], cardsets: ['Séries de cartes'], waink: ['Lieux WAiNK'], underwater: ['Découvertes sous-marines'], magazines: ['Magazines, livres et BD'], meditation: ['Lieux de méditation'], styles: ['Styles découverts'], races: ['Courses uniques gagnées'],
    racechallenges: ['Médailles d\'or en défis de course'], shootingranges: ['Médailles d\'or au stand de tir'], videogames: ['Jeux d\'arcade'], pool: ['Adversaires au billard'], minigolf: ['Mini-golfs'], hoops: ['Paniers de basket'], drones: ['Contre-la-montre de drones'],
    stunts: ['Cascades'], challenges: ['Défis'], bret: ['Cibles de Bret'], vehicles: ['Modèles de véhicules'], weapons: ['Armes de série'], animals: ['Animaux étudiés'],
  };
  // Le fichier donne un total pour ces collections, sans dire lesquelles.
  const TOTAUX = { cards: 'Cartes', magazines: 'Magazines et livres', watches: 'Montres', 'street-art': 'Street art', meteorites: 'Météorites', underwater: 'Découvertes sous-marines', waink: 'Lieux WAiNK' };
  const compteursDe = o => {
    const parTitre = Object.fromEntries(plat(G.cent, 'l').map(c => [c.nom, c]));
    return Object.entries(COMPTEURS).flatMap(([k, [nom, div = 1]]) => (parTitre[nom] && Number.isFinite(o[k]?.value) ? [[parTitre[nom], Math.floor(o[k].value / div)]] : []));
  };

  // Fichier détaillé (page « completion » de Save Garage) : il nomme les découvertes, avec les noms anglais du jeu.
  const NOMS_JEU = {
    'Leonida Cottonmouth Snake': 'Leonida Cottonmouth', 'BASEBALL BAT': 'Batte de baseball', 'Brass Knuckles': 'Poing américain', 'Claw Hammer': 'Marteau', 'Golf Club': 'Club de golf', 'Hunting Knife': 'Couteau', 'Pool Cue': 'Queue de billard', Switchblade: 'Cran d\'arrêt',
    'Frag Grenade': 'Grenade à fragmentation', 'Sticky Bomb': 'Bombe collante', Molotov: 'Cocktail Molotov', 'FLASH GRENADE': 'Grenade aveuglante',
  };
  // Modèles que leur nom seul ne suffit pas à reconnaître ; null : trop incertain pour être coché.
  const MODELES = { blade500: 'Blade 500', bus2: 'Whiffler Bus', bus2_frag: null, bison4: null, ambulance: null, ambulance2: null };
  const CLES = { '1eec0540': 'Calder CB69', '0df7de53': 'Rental Bus', '35d92731': 'Stanley Furrow TC 2350', '2a083060': 'Willard Lasso' };
  const COFFRES_JEU = {
    'Avery Pawn': 'Avery Pawn', 'Casa de Empeño': 'Casa de Empeño (pawn shop)', 'Richardson Jewelry & Diamonds': 'Richardson Jewelry & Diamonds', 'Donovan Banks & Co.': 'Donovan Banks & Co.', 'Uncle Jack\'s Liquor - Bayside': 'Uncle Jack\'s Liquor (Bayside)', Covgari: 'Covgari jewelry store (Decor District)',
    'Fast Cash': 'Fast Cash pawn shop (Little Cuba)', 'Pawn City': 'Pawn City pawn shop', 'White Sand Jewelry Pawn': 'White Sands Jewelry Pawn', 'ShoreFront - Watson Bay': 'Shorefront Bank (Watson Bay)', Kowalski: 'Kowalski jewelry store', Skala: 'Skala Diamonds', 'Victoria Lee Jeweler': 'Victoria Lee Jeweler',
    'Roval Jewelry': 'Roval Jewelry (Decor District)', 'Legendary Custom Jewelry': 'Legendary Custom Jewelry (Ocean Beach mall)', 'Ayoka Jewelers': 'Ayoka Jewelers', Plush: 'Plush Jewelry (Tequesta)', 'ICEGEM Diamonds & Watches': 'Icegem Diamonds & Watches (Downtown)', 'Fleeca - Downtown': 'Fleeca bank, Downtown',
    'Fleeca - VCIA': 'Fleeca bank, Vice City International Airport', 'Fleeca - Tequesta': 'Fleeca bank, Tequesta', 'Fleeca - Key Lento': 'Fleeca bank, Key Lento', 'Fleeca - Peacock Bay': 'Fleeca bank, Peacock Bay', 'Lombank - Downtown': 'Lombank, Downtown', 'Lombank - Bayside': 'Lombank, Bayside',
    'Gibson Brothers Bank': 'Gibson Brothers Bank (Capri)', 'Druthers State Bank': 'Druthers State Bank (Belville)', 'Dorado Pawn Shop': 'Dorado Pawn (Vice City)', 'Vice City Gun & Pawn': 'Vice City Gun & Pawn', 'Buck\'s Jewelry & Pawn': 'Buck\'s Pawn Shop (Port Gellhorn)',
  };
  // Le jeu écrit « Zorrusso » ou « '07 Buffalo », le guide « Granforma Zorrusso » avec l'année à part.
  function trouverModele(x) {
    if (CLES[x.id]) return G.vehicules.find(v => v.nom === CLES[x.id]);
    if (x.name in MODELES) return G.vehicules.find(v => v.nom === MODELES[x.name]);
    const [, an, nom] = /^(?:'(\d\d) )?(.*)$/.exec(x.label || x.name || ''), k = simple(nom); if (!k) return null;
    const c = G.vehicules.filter(v => { const m = v.nom.split(' '); return m.some((_, i) => simple(m.slice(i).join(' ')) === k); });
    if (c.length < 2) return c[0];
    const b = c.filter(v => (an ? v.an.slice(-2) === an : !v.an)); return b.length === 1 ? b[0] : null;
  }
  function lireDetail(d) {
    const types = Object.fromEntries(d.compendium.types.map(t => [t.group, t])), ids = new Set(), res = [];
    const vus = g => [...(types[g]?.entries || []).filter(x => x.discovered === true), ...(types[g]?.otherListed || [])];
    const table = (l, nom, id = o => o.id) => new Map(l.map(o => [simple(nom(o)), id(o)]));
    const jeu = x => simple(NOMS_JEU[x.label] || x.label || '');
    const ajoute = (titre, l) => { const u = new Set(l.filter(Boolean)); u.forEach(i => ids.add(i)); res.push({ titre, faits: u.size, trouve: u.size }); };
    const animaux = table(plat(G.animaux, 'l'), a => a.en), armes = table(G.armes, a => a.nom), uniques = table(G.uniques, a => a.nom), outils = table(G.equipement, a => a.en), rares = table(G.standouts, v => v.nom, cle);
    const sansNom = vus('vehicles').filter(x => !x.name && !rares.has(jeu(x)) && !trouverModele(x)).length;
    ajoute('Véhicules', vus('vehicles').map(x => { const v = !rares.has(jeu(x)) && trouverModele(x); return v && cle(v); }));
    ajoute('Véhicules d\'exception', vus('vehicles').map(x => rares.get(jeu(x))));
    ajoute('Armes', vus('weapons').map(x => armes.get(jeu(x)))); ajoute('Armes uniques', vus('weapons').map(x => uniques.get(jeu(x))));
    ajoute('Équipement', (d.compendium.equipment || []).map(x => outils.get(jeu(x)))); ajoute('Animaux', vus('animals').map(x => animaux.get(jeu(x))));
    const coffres = table(G.coffres, c => c.nom); ajoute('Coffres de magasins et banques', (d.robberies?.locations || []).filter(l => l.safe === true && COFFRES_JEU[l.label]).map(l => coffres.get(simple(COFFRES_JEU[l.label]))));
    const lignes = Object.fromEntries((d.checklist?.lines || []).map(l => [l.key, l]));
    return { res, ids: [...ids], compteurs: compteursDe(lignes), totaux: [], sansNom, pourcent: d.activities?.overall };
  }
  function lirePartie(d) {
    if (Array.isArray(d?.compendium?.types)) return lireDetail(d);
    if (d?.format !== 'save-garage-progress' || !Array.isArray(d.items)) throw new Error('format');
    const res = [], ids = new Set(), cats = Object.fromEntries((d.categories || []).map(c => [c.id, c])), objectifs = Object.fromEntries((d.checklist || []).map(c => [c.id, c]));
    for (const [k, [titre, vers]] of Object.entries(PARTIE)) {
      const tous = d.items.filter(i => i.category === k), faits = tous.filter(i => i.done === true); if (!cats[k] && !faits.length) continue;
      const cle = i => simple(AUTRES[k]?.[i.name] || i.name), table = typeof vers === 'function' ? vers() : null;
      let trouve = 0;
      for (const i of faits) {
        let bons = [];
        if (table) {
          // Un nom partagé par plusieurs lieux ne sert que s'ils sont tous faits.
          const c = table.get(cle(i)) || []; if (c.length < 2 || tous.filter(x => cle(x) === cle(i)).every(x => x.done === true)) bons = c;
        } else if (Number.isFinite(i.x) && Number.isFinite(i.y)) {
          // Même point du jeu : on accepte au plus 5 mètres d'écart.
          let m = 5; for (const l of CAT[vers].lieux) { const q = Math.hypot(l.x - i.x, l.y - i.y); if (q < m) { m = q; bons = [l.id]; } }
        }
        if (bons.length) trouve++; bons.forEach(x => ids.add(x));
      }
      res.push({ titre, faits: faits.length, trouve });
    }
    // Histoire à 100 % : toutes ses missions sont faites, même celles que le fichier nomme autrement.
    const finie = objectifs.story?.done === true; if (finie) IDS.histoire.forEach(i => ids.add(i));
    const totaux = Object.entries(TOTAUX).filter(([k]) => cats[k]?.done > 0).map(([k, n]) => `${n} : ${nb(cats[k].done)} sur ${nb(cats[k].total)}`);
    return { res, ids: [...ids], finie, compteurs: compteursDe(objectifs), totaux, pourcent: d.overall?.percent };
  }
  function montrerPartie(r) {
    const neufs = r.ids.filter(i => !fait(i)), monte = r.compteurs.filter(([c, v]) => v > valeur(c)), rates = r.res.reduce((n, x) => n + x.faits - x.trouve, 0);
    const quoi = [neufs.length && plur(neufs.length, 'coche'), monte.length && plur(monte.length, 'compteur')].filter(Boolean).join(' et ');
    feuille(`<h2>Ta progression</h2>${Number.isFinite(r.pourcent) ? `<p class="intro">Le jeu indique ${r.pourcent.toFixed(2).replace('.', ',')} % d'achèvement.</p>` : ''}<dl class="infos partie">${r.res.map(x => `<div><dt>${x.titre}</dt><dd>${x.trouve === x.faits ? nb(x.faits) : `${nb(x.trouve)} retrouvés sur ${nb(x.faits)}`}</dd></div>`).join('')}</dl>
      ${r.sansNom ? `<p class="note">${plur(r.sansNom, 'véhicule')} de ta partie sans nom dans le fichier, surtout des véhicules d\'exception : à cocher à la main.</p>` : ''}${r.finie ? '<p class="note">Ton histoire est à 100 % : toutes ses missions seront cochées.</p>' : ''}${rates ? `<p class="note">${plur(rates, 'élément')} du fichier sans nom reconnaissable ou absent${rates > 1 ? 's' : ''} du guide. Rien n'est coché au hasard, mais les compteurs du 100 % en tiennent compte.</p>` : ''}${r.totaux.length ? `<p class="note">À cocher à la main, car le fichier ne dit pas lesquels. ${r.totaux.join(', ')}.</p>` : ''}
      <div class="boutons">${quoi ? `<button class="bouton vif" id="partie-ok">Ajouter ${quoi}</button>` : '<p>Tout est déjà coché ici.</p>'}</div>`);
    if (quoi) $('#partie-ok').onclick = () => { ETAT.modifier(Object.fromEntries([...neufs.map(i => ['f/' + i, 1]), ...monte.map(([c, v]) => ['c/' + c.id, v])])); fermerFeuille(); annoncer('Progression ajoutée'); };
  }

  // ================= Recherche partout =================
  let INDEX = null;
  function index() {
    const a = (t, s, r, id, k) => ({ t, s, r, id, k, c: norme(t + ' ' + s), n: norme(t) });
    INDEX = [...SECRETS.map(s => a(s.nom, s.region, 'secrets', s.id)), ...['visiter', 'faire', 'epaves'].flatMap(k => plat(X[k], 'l').map(x => a(x.nom, x.en || zoneL(x), 'lieux', x.id, k === 'epaves' ? 'vehicules' : k))), ...RUES.map(r => a(r.n, 'Rue ' + r.c, 'rue', r.i)), ...T.tenues.map(t => a(t.n, `Tenue de ${QUI[t.v]}, ${nb(t.t)} $`, 'tenues', t.id, t.v)), ...['coups', 'butins', 'autos'].flatMap(k => plat(A[k], 'l').map(x => a(x.nom, x.gain + ', argent', 'argent', x.id, k))), ...['voitures', 'versions'].flatMap(k => plat(B[k], 'l').map(x => a(x.nom, x.t + (k === 'versions' ? ', version de joueurs' : ', blindé pare-balles'), 'blindes', x.id, k))), ...G.armes.map(x => a(x.nom, x.type, 'armes', x.id, 'serie')), ...G.uniques.map(x => a(x.nom, x.lieu, 'armes', x.id, 'uniques')), ...G.equipement.map(x => a(x.nom, x.en, 'armes', x.id, 'equip')),
      ...G.vehicules.map(x => a(x.nom, x.cl, 'vehicules', x.id, '')), ...G.standouts.map(x => a(x.nom, 'Véhicule d\'exception, ' + x.cl, 'vehicules', x.id, 'x:')), ...plat(G.codes, 'l').map(x => a(x.nom, x.deb, 'codes', x.id)), ...G.coffres.map(x => a(x.nom, x.zone, 'coffres', x.id)),
      ...plat(G.histoire, 'm').map(x => a(x.nom, x.qui, 'histoire', x.id)), ...plat(G.annexes, 'm').map(x => a(x.nom, 'Mission annexe', 'missions', x.id)), ...plat(G.animaux, 'l').map(x => a(x.nom, x.en, 'animaux', x.id)), ...plat(G.defis, 'l').map(x => a(x.nom, x.but, 'defis', x.id)), ...G.trophees.map(x => a(x.nom, x.but, 'trophees', x.id)),
      ...C.cats.map(c => a(c.nom, plur(c.lieux.length, 'lieu', 'lieux'), 'cat', c.id)), ...G.radios.map(x => a(x.nom, x.genre, 'radios', x.id)), ...SECTEURS.map(q => a('Autour de moi : ' + q.nom, q.z.join(', '), 'autour', q.id)), ...NOMS.filter(n => !/^\d/.test(n.n)).map(n => ({ ...a(n.n, 'Lieu ou quartier', 'nom', n.n), x: n.x, y: n.y })), ...Object.values(LIEU).filter(l => !/ \d+$/.test(l.nom) && l.cat.id !== 'landmark-named').map(l => a(l.nom, `${l.cat.nom}${l.zone ? ', ' + l.zone : ''}`, 'lieu', l.id))];
  }
  function chercher(q, max = 30, sauf) {
    if (!INDEX) index(); const m = norme(q).trim(); if (m.length < 2) return [];
    const mots = m.split(/\s+/), r = [];
    for (const x of INDEX) if ((!sauf || sauf(x)) && mots.every(w => x.c.includes(w))) r.push([x.n === m ? 0 : x.n.startsWith(m) ? 1 : x.n.includes(' ' + m) ? 2 : x.n.includes(m) ? 3 : 4, x]);
    r.sort((a, b) => a[0] - b[0] || a[1].t.length - b[1].t.length); r.total = r.length;
    return Object.assign(r.slice(0, max).map(x => x[1]), { total: r.length });
  }
  const icR = x => x.r === 'cat' ? CAT[x.id].ic : x.r === 'rue' ? 'signpost' : x.r === 'lieu' ? LIEU[x.id].icone : x.r === 'nom' ? 'map-pin' : SEC[x.r][1];
  const resultat = x => `<button class="resultat" data-act="res" data-v="${INDEX.indexOf(x)}">${ic(icR(x))}<span class="noms"><strong>${e(x.t)}</strong><small>${x.r in SEC ? SEC[x.r][0] + (x.s ? '. ' : '') : ''}${e(x.s)}</small></span>${ic('chevron-right', 'fleche')}</button>`;
  function ouvrirResultat(x) {
    if (x.r === 'cat') return voirCat(x.id);
    if (x.r === 'rue') return voirRue(RUES[x.id]);
    if (x.r === 'lieu') return voirPoints([LIEU[x.id]], x.t);
    if (x.r === 'nom') return voirZone(x.x, x.y, x.t, 'Lieu ou quartier', 0.45);
    if (x.r === 'autour') { aller('#/autour/' + x.id); return rendre(); }
    if (x.r === 'codes') { aller('#/codes'); return lecteur(x.id); }
    Object.assign(filtre(x.r), { q: '', m: false, f: x.k || '' }); aller('#/' + x.r + '//' + x.id); rendre();
  }

  // ================= Carte =================
  const DEPART = ['easter-eggs', 'unique-weapons', 'standout-vehicles', 'safehouses', 'cocaine-flamingos', 'underwater'];
  let visibles = new Set(ETAT.lire('leonida-visibles', DEPART).filter(k => CAT[k])), masquerFaits = ETAT.lire('leonida-masquer', false), focus = null, choix = null, moteur = null, pointage = false;
  let minuteurVue = 0;
  // Noms écrits sur la carte, du plus important au plus discret.
  const QUARTIERS = ['Vice City International Airport', 'Port Gellhorn', 'Ambrosia', 'Mount Kalaga National Park', 'Key Lento', 'Grassrivers', 'Waning Sands', 'Hamlet', 'Grayson', 'Downtown', 'Ocean Beach', 'Little Cuba', 'Stockyard', 'Southside', 'Capri', 'Moreau', 'Millport', 'Belville', 'Emerald Springs', 'Watson Bay', 'Bobcat Key', 'Starfish Island', 'Tequesta', 'Bayside', 'La Perle', 'Crosstown', 'Rockridge', 'Balsero', 'Salton', 'Washington Beach', 'Decor District', 'Peacock Bay', 'Bonanza', 'Leaf Links', 'Catalan Key', 'Vespucci Island', 'Rialto Islands', 'Waxman Island', 'Tequesta Retreat', 'Belpoint', 'Hyde Island', 'Frampton Islands', 'Little Hardin Island', 'Permit Keys', 'Shoeless Keys', 'Corsair Key', 'Abismo Key', 'Gloriana Key', 'Maroon Key', 'Goose Key', 'Dalton Island', 'Buckskin Swamp', 'Vinewood Beach', 'Bluegrass'];
  const repere = l => { l.fait = l.tick && fait(l.id); return l; };
  const mesPoints = () => Object.entries(ETAT.tout.m || {}).filter(([, n]) => n.x != null).map(([i, n]) => ({ id: i, nom: n.t, note: n.d, x: n.x, y: n.y, coul: '#ffffff', icone: 'star', moi: true, zone: '', cat: { nom: 'Mon repère' } }));
  function majCarte() {
    if (!moteur) return;
    let l = [];
    if (focus) l = focus.pts.map(p => p.libre ? p : repere(p));
    else { for (const c of C.cats) if (visibles.has(c.id)) for (const x of c.lieux) { repere(x); if (!masquerFaits || !x.fait) l.push(x); } l.push(...mesPoints()); }
    moteur.rue(focus?.rue); moteur.points(l); if (choix && !choix.libre && !choix.moi) repere(choix);
    $('#carte-filtres').innerHTML = `${ic('layers')}${focus ? '' : `<b>${visibles.size}</b>`}`;
  }
  function fiche() {
    const f = $('#carte-fiche'), p = choix;
    if (pointage) { f.hidden = false; f.innerHTML = `<div class="focus"><span>Où es-tu dans le jeu ?</span><button class="lien" data-act="fin-pointage">Annuler</button></div><p>Touche l'endroit sur la carte. Tu peux zoomer pour être plus précis.</p>`; return; }
    if (!p && !focus) { f.hidden = true; return; }
    const pts = focus && focus.pts.length > 1, i = pts ? focus.pts.indexOf(p) : -1;
    f.hidden = false;
    f.innerHTML = `${focus ? `<div class="focus"><span>${focus.rue ? `${e(focus.titre)}, ${focus.pts.length ? plur(focus.pts.length, 'lieu', 'lieux') : 'aucun lieu du guide'}` : pts ? `${e(focus.titre)}, ${plur(focus.pts.length, 'point')}` : 'Affiché seul'}</span><button class="lien" data-act="fin-focus">Revenir à toute la carte</button></div>` : ''}
      ${p ? `<div class="fiche-tete" style="--c:${p.coul}"><span class="rond">${ic(p.icone)}</span><span class="noms"><strong>${e(p.nom)}</strong><small>${e(p.cat.nom)}${p.zone ? '. ' + e(p.zone) : ''}</small></span><button class="rondb" data-act="fermer-fiche" aria-label="Fermer">${ic('x')}</button></div>${p.note ? `<p>${e(p.note)}</p>` : ''}
      <div class="boutons">${p.tick ? `<button class="bouton ${p.fait ? '' : 'vif'}" data-act="coche-carte">${ic('check')}${p.fait ? 'Coché, annuler' : 'C\'est fait'}</button>` : ''}${p.moi ? `<button class="bouton" data-act="note" data-v="${p.id}">Modifier</button>` : ''}${p.libre || p.moi ? '' : `<button class="bouton" data-act="cat" data-v="${p.cat.id}">Toute la famille</button>`}${focus?.rue || !rueDe(p.x, p.y) || p.id === 'z' ? '' : bRue(rueDe(p.x, p.y))}</div><p class="coord">Position dans le jeu : x ${nb(Math.round(p.x))}, y ${nb(Math.round(p.y))}</p>` : ''}
      ${pts ? `<div class="suivre"><button class="rondb" data-act="point" data-v="${(i - 1 + focus.pts.length) % focus.pts.length}" aria-label="Point précédent">${ic('chevron-left')}</button><span>${i >= 0 ? `${i + 1} sur ${focus.pts.length}` : 'Passer de l\'un à l\'autre'}</span><button class="rondb" data-act="point" data-v="${(i + 1) % focus.pts.length}" aria-label="Point suivant">${ic('chevron-right')}</button></div>` : ''}`;
  }
  function choisir(p, bouger) {
    choix = p; if (p && !p.libre && !p.moi) repere(p); moteur.choisir(p); fiche();
    if (p) { $('#carte-panneau').hidden = true; if (bouger) moteur.aller(p.x, p.y - (large.matches ? 0 : 90 / Math.max(moteur.vue.s, 0.8)), Math.max(moteur.vue.s, 0.8)); }
  }
  function preparerCarte() {
    if (moteur) return;
    moteur = creerCarte($('#toile'), { tuiles: C.tuiles, rues: RUES, noms: QUARTIERS.filter(n => C.noms[n]).map((n, i) => ({ n, x: C.noms[n][0], y: C.noms[n][1], grand: i < 9 })), surChoix: p => choisir(p), surTouche: (x, y) => { if (!pointage) return false; pointage = false; const s = secteurDe(x, y), m = ETAT.lire('leonida-autour', {}); for (const k in m) if (k.startsWith(s + '/')) delete m[k]; m[s] = { ici: [Math.round(x), Math.round(y)] }; ETAT.ecrire('leonida-autour', m); filtre('autour/' + s).f = ''; aller('#/autour/' + s); rendre(); return true; }, surAppuiLong: (x, y) => { navigator.vibrate?.(15); formNote(null, { x: Math.round(x), y: Math.round(y) }); }, surVue: v => { clearTimeout(minuteurVue); minuteurVue = setTimeout(() => ETAT.ecrire('leonida-vue', [v.x, v.y, v.s]), 400); } });
    const v = ETAT.lire('leonida-vue', null);
    if (v) Object.assign(moteur.vue, { x: v[0], y: v[1], s: v[2] }); else moteur.vue.s = Math.min(innerWidth / 13500, innerHeight / 18500) * 1.15, Object.assign(moteur.vue, { x: -3300, y: 700 });
  }
  function voirPoints(pts, titre) { focus = { pts, titre }; aller('#/carte'); rendre(); if (pts.length === 1) choisir(pts[0], true); else { choisir(null); moteur.cadrer(pts, large.matches ? 120 : 60); } }
  function voirZone(x, y, titre, nom, s = 0.3) { voirPoints([{ id: 'z', nom: titre, note: nom, x: +x, y: +y, coul: '#ff5fa8', icone: 'locate', libre: true, zone: '', cat: { nom: 'Repère' } }], titre); moteur.aller(+x, +y, s); }
  function voirRue(r) { relierRues(); focus = { pts: r.lieux, titre: r.n, rue: r }; aller('#/carte'); rendre(); choisir(null); moteur.cadrer(r.l.flatMap(t => t.flatMap((v, i) => i % 2 ? [] : [{ x: v, y: t[i + 1] }])), large.matches ? 130 : 80); }
  function voirCat(id) { visibles = new Set([id]); ETAT.ecrire('leonida-visibles', [id]); focus = null; aller('#/carte'); rendre(); choisir(null); moteur.cadrer(CAT[id].lieux, 60); }
  function montrerCarte() { preparerCarte(); $('#vue-carte').hidden = false; moteur.activer(true); majCarte(); fiche(); }
  function panneau() {
    const p = $('#carte-panneau'); p.hidden = false; $('#carte-fiche').hidden = true;
    p.innerHTML = `<div class="tete"><h2>Afficher sur la carte</h2><button class="rondb" data-act="filtres" aria-label="Fermer">${ic('x')}</button></div><div class="boutons"><button class="bouton" data-act="aucun">Tout retirer</button><button class="bouton bascule" data-act="masquer-carte" aria-pressed="${masquerFaits}">${ic(masquerFaits ? 'eye-off' : 'eye')}Masquer les cochés</button></div>
      ${Object.entries(C.groupes).map(([g, n]) => { const cs = C.cats.filter(c => c.g === g), tous = cs.every(c => visibles.has(c.id)); return `<h3>${n}<button class="lien" data-act="groupe" data-v="${g}">${tous ? 'Retirer' : 'Tout afficher'}</button></h3><div class="couches">${cs.map(c => `<button data-act="couche" data-v="${c.id}" aria-pressed="${visibles.has(c.id)}" style="--c:${c.co}"><span class="rond">${ic(c.ic)}</span><span>${e(c.nom)}<small>${nb(c.lieux.length)}</small></span></button>`).join('')}</div>`; }).join('')}`;
  }
  const sauverCouches = () => { ETAT.ecrire('leonida-visibles', [...visibles]); focus = null; const p = $('#carte-panneau'), h = p.scrollTop; panneau(); p.scrollTop = h; majCarte(); };

  // ================= Navigation et rendu =================
  let vue = '', sousVue = '';
  const aller = h => { if (location.hash !== h) history.pushState(null, '', h); };
  const lireRoute = () => { const [, v = 'accueil', s = '', o = ''] = location.hash.split('/'); return SEC[v] ? [v, s, o] : ['accueil', '', '']; };
  function menus() {
    const lien = k => `<a href="#/${k}" ${k === vue ? 'aria-current="page"' : ''}>${ic(SEC[k][1])}<span>${SEC[k][0]}</span></a>`;
    $('#cote').innerHTML = `<a class="marque" href="#/accueil"><img src="icones/leonida-192.png" alt="" width="38" height="38"><strong>Leonida</strong></a>` + MENU.map(([t, l]) => `<div>${t ? `<h2>${t}</h2>` : ''}${l.map(lien).join('')}</div>`).join('');
    const b = (k, n) => `<a href="#/${k}" ${k === vue ? 'aria-current="page"' : ''}>${ic(SEC[k][1])}<span>${n}</span></a>`, reste = !['accueil', 'carte', 'secrets', 'codes'].includes(vue);
    $('#bas').innerHTML = b('accueil', 'Accueil') + b('carte', 'Carte') + b('secrets', 'Secrets') + b('codes', 'Codes') + `<button data-act="menu" ${reste ? 'aria-current="true"' : ''}>${ic('layout-grid')}<span>Tout</span></button>`;
  }
  function rendre(garderPosition) {
    const [v, s, ouvre] = lireRoute(), change = v !== vue || s !== sousVue; vue = v; sousVue = s;
    if (change) { menus(); document.title = (v === 'accueil' ? '' : (CAT[s]?.nom || (v === 'autour' && SECT[s]?.nom) || SEC[v][0]) + ', ') + 'Leonida, le guide GTA 6'; }
    const carte = v === 'carte'; document.body.classList.toggle('sur-carte', carte); $('#page').hidden = carte; if (!carte) pointage = false;
    if (carte) return montrerCarte();
    if (moteur) { moteur.activer(false); } $('#vue-carte').hidden = true; $('#carte-panneau').hidden = true;
    if (ouvre && !garderPosition && v === 'blindes') Object.assign(filtre(v), { q: '', m: false, f: ouvre.startsWith('bv-') ? 'versions' : 'voitures' });
    const h = scrollY, r = VUES[v](s), ouverts = garderPosition ? $$('.ligne.ouvert').map(x => x.dataset.ligne) : [];
    $('#page').innerHTML = Array.isArray(r) ? `${r[0]}<div id="liste">${r[1]}</div></div>` : r;
    ouverts.forEach(i => deplier(i, true));
    if (garderPosition) scrollTo(0, h);
    else if (ouvre && v === 'tenues') { scrollTo(0, 0); montrerTenue(ouvre); }
    else if (ouvre) { deplier(ouvre, true); const l = ligneDe(ouvre); if (l) { l.classList.add('vise'); l.scrollIntoView({ block: 'start' }); } }
    else if (change) scrollTo(0, 0);
  }
  const ligneDe = i => $(`[data-ligne="${CSS.escape(i)}"]`);
  function deplier(i, vrai) {
    const l = ligneDe(i); if (!l || !DETAIL[i]) return; const o = vrai ?? !l.classList.contains('ouvert'), d = $('.detail > div', l); if (!d) return;
    if (o) { d.innerHTML = DETAIL[i](); if (vue !== 'rues') d.insertAdjacentHTML('beforeend', ruesDe(l)); } l.classList.toggle('ouvert', o); $('.corps', l).setAttribute('aria-expanded', o); d.parentElement.inert = !o;
  }
  function relister() { if (vue === 'autour' && sousVue) return majSecteur(); const r = VUES[vue](sousVue); if (Array.isArray(r) && $('#liste')) { $('#liste').innerHTML = r[1]; } }
  // Une coche ne redessine que ce qui change : la ligne et les compteurs.
  function majCoches() {
    $$('[data-coche]').forEach(b => { const v = fait(b.dataset.coche); if ((b.getAttribute('aria-checked') === 'true') !== v) { b.setAttribute('aria-checked', v); b.closest('.ligne')?.classList.toggle('fait', v); } });
    $$('[data-etape]').forEach(b => b.setAttribute('aria-checked', !!ETAT.lit('e', b.dataset.etape)));
    const r = !['accueil', 'carte'].includes(vue) && VUES[vue](sousVue); if (!r) return;
    const t = document.createElement('template'); t.innerHTML = r[0] + r[1];
    const neufs = $$('.avance, .tete .nb, .tete .lien', t.content), vieux = $$('#page .avance, #page .tete .nb, #page .tete .lien');
    if (neufs.length === vieux.length) vieux.forEach((x, i) => { if (x.innerHTML !== neufs[i].innerHTML) x.classList.contains('avance') ? ($('i', x).style.cssText = $('i', neufs[i]).style.cssText, x.lastElementChild.innerHTML = neufs[i].lastElementChild.innerHTML) : x.innerHTML = neufs[i].innerHTML; });
  }

  // ---- Feuille (fenêtre du bas ou centrée)
  const D = $('#feuille'); let FEUILLE = {};
  function feuille(html, cl = '') { FEUILLE = {}; D.className = cl; D.innerHTML = `<div class="dedans"><button class="rondb fermer" data-act="fermer" aria-label="Fermer">${ic('x')}</button>${html}</div>`; if (!D.open) D.showModal(); }
  const fermerFeuille = () => { if (D.open) D.close(); };
  D.addEventListener('click', ev => { if (ev.target === D) fermerFeuille(); });
  let minAnnonce = 0; const annoncer = t => { const a = $('#annonce'); a.textContent = t; a.classList.add('la'); clearTimeout(minAnnonce); minAnnonce = setTimeout(() => a.classList.remove('la'), 2200); };

  // ================= Gestes =================
  const ACT = {
    menu: () => feuille(`<h2>Toutes les rubriques</h2>${MENU.map(([t, l]) => `${t ? `<h3>${t}</h3>` : ''}<div class="grille-menu">${l.map(k => `<a href="#/${k}" ${k === vue ? 'aria-current="page"' : ''}>${ic(SEC[k][1])}<span>${SEC[k][0]}</span></a>`).join('')}</div>`).join('')}`, 'menu'),
    fermer: fermerFeuille,
    pointer: () => { pointage = true; focus = null; choix = null; aller('#/carte'); rendre(); moteur.choisir(null); moteur.aller(-3300, 700, Math.min(innerWidth / 13500, innerHeight / 18500) * 1.15); }, 'fin-pointage': () => { pointage = false; aller('#/autour'); rendre(); },
    changer: b => { selection(b.dataset.v, filtre('autour/' + b.dataset.v).f, true); majSecteur(); },
    blinde: b => { aller('#/blindes//' + b.dataset.v); rendre(); },
    filtre: b => { const F = filtre(sousVue ? vue + '/' + sousVue : vue); F.f = b.dataset.v; F.t = ''; const p = $('.puces')?.scrollLeft; rendre(true); if ($('.puces')) $('.puces').scrollLeft = p; },
    masquer: b => { const F = filtre(sousVue ? vue + '/' + sousVue : vue); F.m = !F.m; b.setAttribute('aria-pressed', F.m); b.querySelector('svg').outerHTML = ic(F.m ? 'eye-off' : 'eye'); relister(); },
    raz: () => { Object.assign(filtre(sousVue ? vue + '/' + sousVue : vue), { q: '', m: false, ...(vue === 'tenues' ? { t: '', b: '' } : { f: '' }) }); rendre(true); },
    lot: b => { const ids = LOTS[+b.dataset.v], v = compte(ids)[0] !== ids.length; const avant = ids.filter(fait); cocher(ids, v); annoncer(v ? `${ids.length - avant.length} cochés d'un coup` : `${ids.length} décochés`); },
    voir: b => voirPoints(b.dataset.ids.split(',').map(i => LIEU[i]), b.dataset.titre),
    rue: b => voirRue(RUES[+b.dataset.v]),
    tenue: b => montrerTenue(b.dataset.v), style: b => { filtre('tenues').t = b.dataset.v; const p = $('.puces').scrollLeft; rendre(true); $('.puces').scrollLeft = p; },
    qui: b => { Object.assign(filtre('tenues'), { f: b.dataset.v, t: '', m: '' }); rendre(true); },
    collection: b => { Object.assign(filtre('tenues'), { v: b.dataset.v, t: '', m: '' }); rendre(true); },
    jai: b => { const k = b.dataset.v, v = !fait(k); cocher([k], v); b.setAttribute('aria-pressed', v); $('#bilan').innerHTML = bilan(TENUE[b.dataset.t]); },
    parcours: b => { const t = TENUE[b.dataset.v]; fermerFeuille(); voirPoints(t.r.map(x => LIEU[x[1]]), t.n); },
    boutique: b => { fermerFeuille(); voirPoints(b.dataset.ids.split(',').map(i => LIEU[i]), b.dataset.titre); },
    'oter-photo': async b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.lastChild.textContent = 'Toucher encore pour retirer'; return; } ETAT.modifier({ ['p/' + b.dataset.v]: null }); await ETAT.garderPhotos({ [b.dataset.v]: null }).catch(() => {}); rendre(true); montrerTenue(b.dataset.v); },
    zone: b => voirZone(b.dataset.x, b.dataset.y, b.dataset.titre, b.dataset.nom === 'position approximative' ? 'Position approximative' : `Zone approximative : ${b.dataset.nom}`, +b.dataset.s || 0.3),
    cat: b => voirCat(b.dataset.v), lecteur: b => lecteur(b.dataset.v), pas: () => FEUILLE.pas?.(),
    reelles: () => { reelles = !reelles; ETAT.ecrire('leonida-reelles', reelles); rendre(true); },
    manette: b => { ETAT.ecrire('leonida-manette', b.dataset.v); rendre(true); },
    res: b => ouvrirResultat(INDEX[+b.dataset.v]),
    zoom: b => moteur.zoomer(+b.dataset.v, undefined, undefined, true),
    filtres: () => { const p = $('#carte-panneau'); if (p.hidden) panneau(); else { p.hidden = true; fiche(); } },
    couche: b => { const k = b.dataset.v; visibles.has(k) ? visibles.delete(k) : visibles.add(k); sauverCouches(); },
    groupe: b => { const cs = C.cats.filter(c => c.g === b.dataset.v), t = cs.every(c => visibles.has(c.id)); cs.forEach(c => t ? visibles.delete(c.id) : visibles.add(c.id)); sauverCouches(); },
    aucun: () => { visibles.clear(); sauverCouches(); },
    'masquer-carte': () => { masquerFaits = !masquerFaits; ETAT.ecrire('leonida-masquer', masquerFaits); sauverCouches(); },
    'fin-focus': () => { focus = null; choisir(null); majCarte(); }, 'fermer-fiche': () => choisir(null),
    'coche-carte': () => { cocher([choix.id], !choix.fait); majCarte(); fiche(); }, point: b => choisir(focus.pts[+b.dataset.v], true),
    note: b => formNote(b.dataset.v, b.dataset.g ? { g: b.dataset.g } : {}), monpoint: b => { focus = null; aller('#/carte'); rendre(); choisir(mesPoints().find(p => p.id === b.dataset.v), true); },
    'oter-note': b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.lastChild.textContent = 'Toucher encore pour supprimer'; return; } ETAT.modifier({ ['m/' + b.dataset.v]: null }); fermerFeuille(); if (vue === 'carte') { choisir(null); majCarte(); } else rendre(true); },
    plus1: b => compteur(b.dataset.v, 1), moins: b => compteur(b.dataset.v, -1),
    creer, rejoindre: () => rejoindre(), inviter,
    detacher: b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Toucher encore pour détacher'; return; } ETAT.quitter(); rendre(true); },
    copier: async b => { try { await navigator.clipboard.writeText(b.dataset.v); annoncer('Copié'); } catch { annoncer('Copie impossible, sélectionne le texte'); } },
    exporter: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ appli: 'leonida', etat: ETAT.tout })], { type: 'application/json' })); a.download = `leonida-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); annoncer('Fichier enregistré'); },
  };
  const unC = id => plat(G.cent, 'l').find(c => c.id === id);
  function compteur(id, d, fixe) { const c = unC(id), v = Math.max(0, fixe ?? valeur(c) + d); ETAT.modifier({ ['c/' + id]: v || null }); rendre(true); if (d < 0 && AUTO[c.nom] && valeur(c) > v) annoncer('Ce compteur suit tes coches'); }

  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-coche],[data-etape],[data-ouvre],[data-act],a[href^="#/"]'); if (!t) return;
    if (t.dataset.coche) { const v = !fait(t.dataset.coche); cocher([t.dataset.coche], v); if (v) t.classList.add('pop'); return; }
    if (t.dataset.etape) { const i = t.dataset.etape; ETAT.modifier({ ['e/' + i]: ETAT.lit('e', i) ? null : 1 }); return; }
    if (t.dataset.ouvre) return deplier(t.dataset.ouvre);
    if (t.dataset.act) return ACT[t.dataset.act]?.(t);
    fermerFeuille(); if (t.getAttribute('href') === '#/carte' && vue !== 'carte') { focus = null; choix = null; moteur?.choisir(null); }
  });
  let attend = 0;
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.matches('[data-cherche]')) { filtre(sousVue ? vue + '/' + sousVue : vue).q = t.value; clearTimeout(attend); attend = setTimeout(relister, 90); }
    else if (t.id === 'partout') { const r = chercher(t.value), q = t.value.trim().length > 1; $('#sommaire').hidden = q; $('#resultats').innerHTML = !q ? '' : r.length ? r.map(resultat).join('') + (r.total > r.length ? `<p class="note">${nb(r.total - r.length)} autres résultats. Précise ta recherche.</p>` : '') : '<p class="note">Aucun résultat. Essaie le nom anglais du jeu.</p>'; }
    else if (t.id === 'carte-cherche') { const r = chercher(t.value, 12, x => ['nom', 'lieu', 'cat', 'rue'].includes(x.r)), b = $('#carte-trouve'); b.hidden = t.value.trim().length < 2; b.innerHTML = r.length ? r.map(resultat).join('') : '<p class="note">Aucun lieu à ce nom.</p>'; }
  });
  document.addEventListener('change', async ev => {
    const t = ev.target;
    if (t.matches('[data-tenues]')) { const c = t.dataset.tenues; filtre('tenues')[c] = t.value; rendre(true); $(`[data-tenues=${c}]`).focus({ preventScroll: true }); }
    else if (t.matches('[data-tri]')) { filtre('armes').t = t.value; relister(); }
    else if (t.dataset.compteur) compteur(t.dataset.compteur, 0, Math.floor(+t.value) || 0);
    else if (t.id === 'partie' && t.files[0]) { try { montrerPartie(lirePartie(JSON.parse(await t.files[0].text()))); } catch { annoncer('Ce fichier ne vient pas de l\'export de progression'); } t.value = ''; }
    else if (t.id === 'photo' && t.files[0]) { const i = t.dataset.v; await poserPhoto(i, t.files[0]); }
    else if (t.id === 'importer' && t.files[0]) { try { const d = JSON.parse(await t.files[0].text()); if (d.appli !== 'leonida' || typeof d.etat !== 'object') throw 0; if (d.photos) return await ouvrirPhotos(d.photos); const lot = {}; for (const g of ['f', 'e', 'c', 'k', 'm', 'p']) for (const k in d.etat[g] || {}) if (/^[\w-]+$/.test(k) && (g !== 'p' || PHOTO.test(d.etat[g][k])) && ETAT.lit(g, k) === undefined) lot[g + '/' + k] = d.etat[g][k]; ETAT.modifier(lot); rendre(true); annoncer(vue === 'tenues' ? 'Visuels ajoutés' : 'Fichier ajouté à ta progression'); } catch { annoncer('Ce fichier n\'est pas une sauvegarde de Leonida'); } }
  });
  document.addEventListener('submit', ev => { const f = ev.target.closest('[data-moncode]'); if (!f) return; ev.preventDefault(); ETAT.modifier({ ['k/' + f.dataset.moncode]: f.c.value.trim() || null }); rendre(true); annoncer('Code enregistré'); });
  document.addEventListener('keydown', ev => { if (ev.key === '/' && !ev.target.matches('input,textarea')) { const c = $(vue === 'carte' ? '#carte-cherche' : '#partout, [data-cherche]'); if (c) { ev.preventDefault(); c.focus(); } } });
  document.addEventListener('click', ev => { if (!ev.target.closest('#carte-haut')) $('#carte-trouve').hidden = true; else if (ev.target.closest('.resultat')) { $('#carte-trouve').hidden = true; $('#carte-cherche').value = ''; $('#carte-cherche').blur(); } });

  let attente = 0, minuteurSect = 0;
  ETAT.abonner(quoi => {
    if (quoi === 'statut') { if (vue === 'reglages') rendre(true); return; }
    if (quoi === 'photos') {
      if (vue !== 'tenues') {
        if (!['vehicules', 'animaux', 'armes'].includes(vue)) return;
        return document.activeElement?.matches('[data-cherche]') ? relister() : rendre(true);
      }
      // Ne rien redessiner pendant qu'une recherche est en cours de frappe : seule la liste change.
      const d = $('#feuille'), i = d.open && $('.mag [data-v]', d) && lireRoute()[2]; document.activeElement?.matches('[data-cherche]') ? relister() : rendre(true); if (i) montrerTenue(i); return;
    }
    // Au plus une mise à jour par image, même si la base envoie tout d'un coup.
    if (attente) return; attente = requestAnimationFrame(() => {
      attente = 0; if (vue === 'carte') { majCarte(); fiche(); if (!$('#carte-panneau').hidden) $('#carte-fiche').hidden = true; }
      else if (vue === 'accueil') { if (!$('#partout')?.value) rendre(true); }
      else if (['notes', 'cent'].includes(vue) && !document.activeElement?.matches('input,textarea')) rendre(true);
      else { majCoches(); if (vue === 'autour' && sousVue) { clearTimeout(minuteurSect); minuteurSect = setTimeout(() => { if (vue === 'autour' && sousVue) majSecteur(); }, 700); } }
    });
  });
  addEventListener('hashchange', () => { const p = ETAT.depuisLien(location.hash); if (p) { history.replaceState(null, '', '#/reglages'); rendre(); return rejoindre(p); } });
  addEventListener('popstate', () => { fermerFeuille(); if (!location.hash.includes('partage=')) rendre(); });

  // Reprend une fois les coches du premier carnet (gta6.html), sur cet appareil.
  if (!ETAT.lire('leonida-repris', false)) {
    const f = ETAT.lire('gta6-trouves', {}) || {}, et = ETAT.lire('gta6-etapes', {}) || {}, lot = {};
    for (const i in f) if (f[i]) lot['f/se-' + i] = 1;
    for (const i in et) if (Array.isArray(et[i])) et[i].forEach(n => { lot[`e/se-${i}-${n}`] = 1; });
    if (Object.keys(lot).length) ETAT.modifier(lot); ETAT.ecrire('leonida-repris', true);
  }
  const invit = ETAT.depuisLien(location.hash);
  if (invit) history.replaceState(null, '', location.pathname + '#/reglages');
  rendre(); if (invit && ETAT.partage?.c !== invit.c) rejoindre(invit);
  if (ETAT.partage) ETAT.ouvrir();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const deja = !!navigator.serviceWorker.controller; let recharge = false;
    navigator.serviceWorker.register('sw.js').catch(() => { });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (deja && !recharge && vue !== 'carte' && !D.open) { recharge = true; location.reload(); } });
  }
})();
