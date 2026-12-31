(function () {
  const VERSION = 2;
  const M = window.MEMOIRE, D = window.DESSINS, L = window.MODELES, $ = s => document.querySelector(s);
  const h = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nouvelId = () => 'x' + [...crypto.getRandomValues(new Uint8Array(8))].map(n => 'abcdefghijkmnpqrstuvwxyz23456789'[n % 32]).join('');
  const COULEURS = ['rouge', 'bleu', 'vert', 'violet', 'orange', 'rose', 'turquoise', 'jaune'];
  const TYPES = { a: 'Adulte', e: 'Enfant', b: 'Bébé' };
  const gens = () => Object.entries(M.etat.pers || {}).map(([id, p]) => ({ id, ...p })).sort((a, b) => (a.o || 0) - (b.o || 0));
  const sejours = () => Object.entries(M.etat.sej || {}).filter(([, s]) => s && s.d1).map(([id, s]) => ({ id, ...s })).sort((a, b) => a.d1.localeCompare(b.d1));
  const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const dates = s => `Du ${jour(s.d1)} au ${jour(s.d2)}`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dansJours = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

  // ----- Les sacs d'un séjour -----
  const objets = (s, sac) => Object.entries(s.obj?.[sac] || {}).filter(([, o]) => o && o.t).map(([id, o]) => ({ id, ...o })).sort((a, b) => (a.o ?? 999) - (b.o ?? 999));
  const compte = (s, sac) => { const l = objets(s, sac), f = l.filter(o => o.v).length; return { f, n: l.length, part: l.length ? f / l.length : 0, plein: l.length > 0 && f === l.length }; };
  function sacs(s) {
    const l = gens().filter(p => s.q?.[p.id]).map(p => ({ id: p.id, nom: p.n, c: COULEURS[p.c] || 'bleu', t: p.t }));
    const ls = Object.entries(s.ls || {}).filter(([, x]) => x?.n).map(([id, x]) => ({ id, nom: x.n, c: COULEURS[x.c] || 'orange', t: 'l' }));
    return [...l, { id: 'commun', nom: 'Pour tous', c: 'neutre', t: 'c' }, ...ls, { id: 'maison', nom: 'La maison', c: 'neutre', t: 'm' }];
  }
  // ----- Préparer et enrichir les listes -----
  const type = p => gens().find(x => x.id === p)?.t || 'a', dessinDe = o => o.i || o.id;
  const mesListes = () => Object.entries(M.etat.listes || {}).filter(([, x]) => x?.n).map(([id, x]) => ({ id, ...x }));
  const avecEnfants = (s, qui) => ({ ...s, gen: L.GEN, enf: qui.some(p => type(p) !== 'a') });
  // Des lignes écrites ou dictées deviennent des objets, avec le dessin le plus proche.
  const enObjets = (lignes, k, debut = 0) => Object.fromEntries(lignes.map((x, i) => { const d = L.deviner(x.t); return [nouvelId(), { t: x.t, k, o: debut + i, ...(x.q > 1 && { q: x.q }), ...(d && { i: d }) }]; }));
  const toujours = p => Object.entries(gens().find(x => x.id === p)?.tj || {}).filter(([, t]) => t).map(([id, t], i) => { const d = L.deviner(t); return ['j' + id, { t, k: 'Toujours avec soi', o: 900 + i, ...(d && { i: d }) }]; });
  const garnir = (sac, s) => sac === 'commun' || sac === 'maison' ? L.liste(sac, s) : { ...L.liste(type(sac), s), ...Object.fromEntries(toujours(sac)) };
  // Ce qui a changé de nom depuis la première version.
  const ANCIENS = { chemise: 'tenue', bassine: 'vaisselle', servtoilette: 'serviettes', casqueski: 'casques', epicerie: 'cafe' };
  // Ajoute à un séjour ce qui lui manque, sans toucher au reste.
  function completer(s, sac, voulu, m) {
    const la = s.obj?.[sac] || {}, textes = new Set(Object.values(la).map(o => o?.t));
    for (const k in voulu) if (!la[k] && !la[ANCIENS[k]] && !textes.has(voulu[k].t)) m[`sej/${s.id}/obj/${sac}/${k}`] = voulu[k];
  }

  // En 3D si le téléphone le permet, sinon en dessin.
  const photo = (x, k) => window.SCENE ? `<img class="photo" src="${window.SCENE.photo({ t: x.t, c: x.c, part: k.part, plein: k.plein })}" alt="">` : dessinSac(x, k);
  const dessinSac = (x, k) => x.t === 'm' ? D.maison(k.part, k.plein) : D.valise(k.part, k.plein, x.t === 'e' || x.t === 'b');
  const reste = (x, k) => k.plein ? (x.t === 'm' ? 'Prête' : 'Bouclée') : k.f ? `${k.f} sur ${k.n}` : `${k.n} à ${x.t === 'm' ? 'faire' : 'prendre'}`;

  // ----- Écrans -----
  let modif = false, simple = false, invitation = null, erreur = '';
  const barre = (retour, titre, plus = '') => `<header class="barre"><a class="rond" href="${retour}" aria-label="Retour">${D.icone('retour')}</a><span>${titre}</span>${plus}</header>`;

  function ecranAccueil() {
    const auj = iso(new Date()), tous = sejours(), aVenir = tous.filter(s => s.d2 >= auj), passes = tous.filter(s => s.d2 < auj).reverse();
    const carte = s => { const l = sacs(s), k = l.map(x => compte(s, x.id)), f = k.filter(x => x.plein).length;
      return `<li><a class="sejour" href="#/s/${s.id}"><span class="mini">${l.filter(x => x.t !== 'm').slice(0, 5).map(x => `<span class="c-${x.c}">${photo(x, compte(s, x.id))}</span>`).join('')}</span><span class="texte"><strong>${h(s.n)}</strong><span>${dates(s)}</span><span>${f === l.length ? 'Tout est prêt' : `${f} prête${f > 1 ? 's' : ''} sur ${l.length}`}</span></span></a></li>`; };
    return `<header class="barre"><strong class="marque">Baluchon</strong><a class="rond" href="#/famille" aria-label="Famille et partage">${D.icone('gens')}</a></header>
${aVenir.length ? `<h1>On part où ?</h1><ul class="sejours">${aVenir.map(carte).join('')}</ul>` : `<div class="depart"><span class="heros">${photo({ t: 'a', c: 'rouge' }, { part: .5 })}${photo({ t: 'e', c: 'jaune' }, { part: 1, plein: true })}</span><h1>Aucun départ prévu</h1><p>Dis où vous allez et quand. Les valises se préparent toutes seules.</p></div>`}
<a class="bouton" href="${gens().length ? '#/nouveau' : '#/famille'}">${gens().length ? 'Préparer un séjour' : 'Dire qui part'}</a>
${passes.length ? `<h2>Déjà partis</h2><ul class="sejours passes">${passes.map(carte).join('')}</ul>` : ''}`;
  }
  function ecranSejour(s) {
    const n = L.nuits(s), l = sacs(s);
    return `${barre('#/', L.noms[s.m] || '', `<a class="rond" href="#/s/${s.id}/modifier" aria-label="Modifier le séjour">${D.icone('crayon')}</a>`)}
<h1>${h(s.n)}</h1><p class="sous">${dates(s)}, ${n} nuit${n > 1 ? 's' : ''}</p>
<ul class="quai${window.SCENE ? ' relief' : ''}">${l.map(x => { const k = compte(s, x.id); return `<li><a class="c-${x.c}${k.plein ? ' fini' : ''}" data-sac="${x.id}" href="#/s/${s.id}/${x.id}">${window.SCENE ? '<span class="vol"></span>' : dessinSac(x, k)}<strong>${h(x.nom)}</strong><span>${reste(x, k)}</span></a></li>`; }).join('')}</ul>
${(s.gen || 1) < L.GEN ? '<div class="carte"><h2>De nouveaux objets existent</h2><p>Les listes automatiques sont plus complètes. Ce qui est coché ou ajouté ne bouge pas.</p><button class="bouton second" data-act="enrichir">Compléter ce séjour</button></div>' : ''}
<a class="bouton" href="#/s/${s.id}/liste">Créer une liste sur mesure</a>`;
  }
  function ecranSac(s, x) {
    const l = objets(s, x.id), k = compte(s, x.id), rayons = [...new Set(l.map(o => o.k))], enfant = x.t === 'e' && !simple && !modif;
    const q = o => o.q > 1 ? `<span class="q">${o.q}</span>` : '';
    const ligne = o => modif
      ? `<li class="ligne modif"><span class="t">${h(o.t)}</span><span class="pas"><button data-act="moins" data-id="${h(o.id)}" aria-label="Un de moins : ${h(o.t)}"${(o.q || 1) < 2 ? ' disabled' : ''}>${D.icone('moins')}</button><b>${o.q || 1}</b><button data-act="plus" data-id="${h(o.id)}" aria-label="Un de plus : ${h(o.t)}">${D.icone('plus')}</button></span><button class="oter" data-act="oter" data-id="${h(o.id)}" aria-label="Enlever ${h(o.t)}">${D.icone('croix')}</button></li>`
      : enfant ? `<li><button class="tuile" data-act="cocher" data-id="${h(o.id)}" aria-pressed="${!!o.v}">${D.objet(dessinDe(o))}<span>${h(o.t)}</span>${q(o)}<i>${D.icone('coche')}</i></button></li>`
        : `<li><button class="ligne" data-act="cocher" data-id="${h(o.id)}" aria-pressed="${!!o.v}">${x.t === 'm' ? '' : D.objet(dessinDe(o))}<span class="t">${h(o.t)}</span>${q(o)}<i>${D.icone('coche')}</i></button></li>`;
    return `<div class="c-${x.c}">${barre('#/s/' + s.id, '', `<button class="mot pastille-mot" data-act="modif" aria-pressed="${modif}">${modif ? 'Terminé' : 'Modifier'}</button>`)}
<div class="tete${window.SCENE ? ' relief' : ''}">${window.SCENE ? '' : dessinSac(x, k)}<div><h1>${h(x.nom)}</h1><p class="sous">${k.plein ? (x.t === 'm' ? 'Vous pouvez partir' : 'Bouclée !') : `${k.f} sur ${k.n}`}</p>${x.t === 'e' && !modif ? `<button class="mot" data-act="simple">${simple ? 'Voir les dessins' : 'Voir la liste'}</button>` : ''}</div></div>
${rayons.map(r => `<h2>${h(r)}</h2><ul class="${enfant ? 'tuiles' : 'lignes'}">${l.filter(o => o.k === r).map(ligne).join('')}</ul>`).join('')}
<form data-form="ajout" class="ajout"><label class="cache" for="ajout">Ajouter</label><input id="ajout" name="t" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="${x.t === 'm' ? 'Ajouter une chose à faire' : 'Ajouter un objet'}"><button class="rond plein" aria-label="Ajouter">${D.icone('plus')}</button></form>${x.t === 'l' && modif ? '<button class="bouton second" data-act="garder">Garder cette version pour la suite</button><button class="mot danger" data-act="oterliste">Supprimer cette liste</button>' : ''}</div>`;
  }
  function ecranListe(s) {
    return `${barre('#/s/' + s.id, '')}<h1>Une liste sur mesure</h1><p class="sous">Écris ou dicte tout ce qu’il faut. Elle devient une valise de plus.</p>
<form data-form="liste"><label class="champ">Son nom<input name="n" required maxlength="30" autocomplete="off" placeholder="Pique-nique, sac du chien…"></label>
<fieldset><legend>Partir d’une idée</legend><div class="choixs">${Object.keys(L.idees).map(k => `<button type="button" class="puce" data-act="idee" data-id="${h(k)}">${h(k)}</button>`).join('')}</div></fieldset>
<label class="champ">Les objets, un par ligne ou séparés par des virgules<textarea name="l" id="lignes" rows="9" required></textarea></label><p class="note" id="nombre">Exemple : 3 jeans, une robe, la guitare</p>
<label class="choix large"><input type="checkbox" name="g" checked><span>La garder pour les prochains séjours</span></label>
<p class="erreur" role="alert"></p><button class="bouton">Créer la liste</button></form>`;
  }
  function ecranPersonne(p) {
    const l = Object.entries(p.tj || {}).filter(([, t]) => t);
    return `<div class="c-${COULEURS[p.c]}">${barre('#/famille', '')}<h1>${h(p.n)} emporte toujours</h1><p class="sous">Ces objets s’ajoutent à sa valise à chaque nouveau séjour.</p>
<ul class="lignes espace">${l.map(([id, t]) => `<li class="ligne modif">${D.objet(L.deviner(t) || 'autre')}<span class="t">${h(t)}</span><button class="oter" data-act="otertj" data-id="${h(id)}" aria-label="Enlever ${h(t)}">${D.icone('croix')}</button></li>`).join('')}</ul>
<form data-form="toujours" class="ajout"><label class="cache" for="tj">Ajouter</label><input id="tj" name="t" maxlength="300" autocomplete="off" enterkeyhint="done" placeholder="Un ou plusieurs objets"><button class="rond plein" aria-label="Ajouter">${D.icone('plus')}</button></form></div>`;
  }
  function ecranForm(s) {
    const v = L.complet(s || { gen: L.GEN, n: '', m: 'mer', act: L.parDefaut('mer'), d1: dansJours(14), d2: dansJours(21), q: Object.fromEntries(gens().map(p => [p.id, true])) });
    const puces = (genre, nom, choix, est) => `<div class="choixs">${Object.entries(choix).map(([k, t]) => `<label class="choix"><input type="${genre}" name="${nom}" value="${k}"${est(k) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
    const bloc = (titre, x) => `<fieldset><legend>${titre}</legend>${x}</fieldset>`, ml = mesListes().filter(x => !s?.ls?.[x.id]);
    return `${barre(s ? '#/s/' + s.id : '#/', '')}<h1>${s ? 'Modifier le séjour' : 'Un nouveau départ'}</h1>
<form data-form="sejour" data-id="${s ? s.id : ''}"><label class="champ">Où allez-vous ?<input name="n" required maxlength="60" autocomplete="off" value="${h(v.n)}"></label>
<div class="deux"><label class="champ">Départ<input type="date" name="d1" required value="${v.d1}"></label><label class="champ">Retour<input type="date" name="d2" required value="${v.d2}"></label></div>
${bloc('Qui part ?', `<div class="choixs">${gens().map(p => `<label class="choix c-${COULEURS[p.c]}"><input type="checkbox" name="q" value="${p.id}"${v.q?.[p.id] ? ' checked' : ''}><span><i class="pastille"></i>${h(p.n)}</span></label>`).join('')}</div>`)}
<label class="champ">Raconte le séjour, les choix se cochent tout seuls<textarea name="r" id="recit" rows="3" placeholder="En train à la mer, avec du vélo, un resto et le chien"></textarea></label>
${bloc('Quel séjour ?', puces('radio', 'm', L.noms, k => k === v.m))}
${bloc('Au programme', puces('checkbox', 'act', L.activites, k => v.act[k]))}
${bloc('Le trajet', puces('radio', 'tr', L.trajets, k => k === v.tr))}
${bloc('Où dormez-vous ?', puces('radio', 'lo', L.logements, k => k === v.lo))}
${bloc('La météo', puces('radio', 'met', L.meteos, k => k === v.met))}
${bloc('À prévoir aussi', puces('checkbox', 'plus', L.plus, k => v[k]))}
${ml.length ? bloc('Vos listes sur mesure', `<div class="choixs">${ml.map(x => `<label class="choix"><input type="checkbox" name="ls" value="${x.id}"${s ? '' : ' checked'}><span>${h(x.n)}</span></label>`).join('')}</div>`) : ''}
${s ? '<p class="note">Les listes s’adaptent à tes changements. Ce qui est coché ou ajouté à la main reste. Retirer une personne supprime sa valise.</p>' : ''}
<p class="erreur" role="alert">${h(erreur)}</p><button class="bouton">${s ? 'Enregistrer' : 'Préparer les valises'}</button></form>${s ? '<button class="mot danger" data-act="supprimer">Supprimer ce séjour</button>' : ''}`;
  }
  function ecranFamille() {
    const l = gens(), libre = COULEURS.findIndex((_, i) => !l.some(p => p.c === i));
    const etat = { ok: 'Partagée. Ce que l’un coche apparaît chez l’autre.', attente: 'Connexion en cours.', horsligne: 'Hors ligne. Tout sera partagé au retour du réseau.', refus: 'La base refuse l’accès. Le partage est arrêté.', seul: 'Pas encore partagée : les listes restent sur ce téléphone.' }[M.statut];
    return `${barre('#/', '')}<h1>Qui part avec vous ?</h1>
<ul class="gens">${l.map(p => `<li class="c-${COULEURS[p.c]}"><button class="couleur" data-act="couleur" data-id="${p.id}" aria-label="Changer la couleur de ${h(p.n)}">${photo({ t: p.t, c: COULEURS[p.c] }, { part: 1 })}</button><a class="t" href="#/famille/${p.id}"><strong>${h(p.n)}</strong><span>${TYPES[p.t]}${Object.keys(p.tj || {}).length ? `, ${Object.keys(p.tj).length} toujours avec soi` : ''}</span></a><button class="oter" data-act="partir" data-id="${p.id}" aria-label="Enlever ${h(p.n)}">${D.icone('croix')}</button></li>`).join('')}</ul>
<form data-form="personne" class="carte c-${COULEURS[Math.max(0, libre)]}"><label class="champ">Prénom<input name="n" required maxlength="24" autocomplete="off"></label><div class="choixs">${Object.entries(TYPES).map(([k, t]) => `<label class="choix"><input type="radio" name="t" value="${k}"${k === 'a' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div><button class="bouton second">Ajouter</button></form>
${l.length ? '<p class="note">Touche une valise pour changer sa couleur, un prénom pour dire ce qui part toujours avec la personne.</p><a class="bouton" href="#/nouveau">Préparer un séjour</a>' : ''}
${mesListes().length ? `<h2>Vos listes sur mesure</h2><ul class="lignes">${mesListes().map(x => `<li class="ligne modif"><span class="t">${h(x.n)}, ${(x.l || []).length} objets</span><button class="oter" data-act="oublier" data-id="${x.id}" aria-label="Oublier ${h(x.n)}">${D.icone('croix')}</button></li>`).join('')}</ul>` : ''}
<h2>Partage à deux</h2><p>${etat}</p>${M.foyer ? '<button class="bouton second" data-act="inviter">Envoyer le lien de partage</button>' : `<p class="note">Sur un téléphone où Popote est installée, le partage se fait tout seul. Sinon, colle ici le lien d’invitation de Popote ou de Baluchon.</p><form data-form="rejoindre" class="ajout"><label class="cache" for="lien">Lien d’invitation</label><input id="lien" name="l" placeholder="Lien d’invitation" autocomplete="off"><button class="rond plein" aria-label="Rejoindre">${D.icone('suite')}</button></form>`}
<p class="erreur" role="alert">${h(erreur)}</p><p class="note">Version ${VERSION}</p>`;
  }
  const ecranInvitation = () => `<div class="depart"><span class="heros">${photo({ t: 'a', c: 'bleu' }, { part: 1, plein: true })}${photo({ t: 'a', c: 'rose' }, { part: 1, plein: true })}</span><h1>Préparer les valises à deux</h1><p>Ce lien relie ce téléphone à vos listes de départ. Garde-le pour vous.</p><p class="erreur" role="alert">${h(erreur)}</p></div><button class="bouton" data-act="accepter">Rejoindre</button>`;

  // ----- Affichage -----
  const route = () => { const [, a, b, c] = location.hash.split('/'); return { a, b, s: a === 's' ? sejours().find(x => x.id === b) : null, sac: c }; };
  let avant = '';
  function relief() {
    const S = window.SCENE; if (!S) return; const r = route(), q = $('.quai.relief'), t = $('.tete.relief');
    if (q) S.quai(q, r.s.id, sacs(r.s).map(x => ({ ...x, ...compte(r.s, x.id) })));
    else if (t) { const x = sacs(r.s).find(y => y.id === r.sac), k = compte(r.s, x.id); S.interieur(t, r.s.id + '/' + x.id, { ...x, part: k.part, plein: k.plein, total: k.n, codes: Object.fromEntries(objets(r.s, x.id).map(o => [o.id, dessinDe(o)])), ids: objets(r.s, x.id).filter(o => o.v).map(o => o.id) }); }
    else S.quitter();
  }
  function afficher() {
    const r = route(), vue = $('#vue'), f = document.activeElement, saisie = f && f.matches?.('#vue input') ? { id: f.id, v: f.value, a: f.selectionStart } : null;
    const x = r.s && r.sac && sacs(r.s).find(y => y.id === r.sac);
    const change = location.hash !== avant; if (change) { modif = false; erreur = ''; avant = location.hash; }
    vue.innerHTML = invitation ? ecranInvitation() : r.a === 'famille' ? (gens().some(p => p.id === r.b) ? ecranPersonne(gens().find(p => p.id === r.b)) : ecranFamille()) : r.a === 'nouveau' && gens().length ? ecranForm() : r.s && r.sac === 'modifier' ? ecranForm(r.s) : r.s && r.sac === 'liste' ? ecranListe(r.s) : x ? ecranSac(r.s, x) : r.s ? ecranSejour(r.s) : ecranAccueil();
    if (change) scrollTo(0, 0); else if (saisie?.id) { const i = document.getElementById(saisie.id); if (i) { i.value = saisie.v; i.focus({ preventScroll: true }); i.setSelectionRange(saisie.a, saisie.a); } }
    const e = $('#etat'); e.textContent = { horsligne: 'Hors ligne, tout sera partagé plus tard.', refus: 'Partage arrêté : la base refuse l’accès.' }[M.statut] || ''; e.hidden = !e.textContent; relief();
  }
  // Un formulaire en cours de saisie n'est jamais redessiné par une nouvelle venue de l'autre téléphone.
  const enSaisie = () => { const r = route(); return !!(r.a === 'nouveau' || r.sac === 'modifier' || r.sac === 'liste' || (r.a === 'famille' && [...document.querySelectorAll('#vue input:not([type=radio])')].some(i => i.value))); };
  let bulle = 0; const dire = t => { const b = $('#bulle'); b.textContent = t; b.hidden = false; clearTimeout(bulle); bulle = setTimeout(() => { b.hidden = true; }, 3500); };
  function confirmer(titre, texte, oui) { return new Promise(ok => { const d = $('#panneau'); d.innerHTML = `<form method="dialog"><h2>${h(titre)}</h2><p>${h(texte)}</p><div class="deux"><button class="bouton second" value="">Annuler</button><button class="bouton danger" value="oui">${h(oui)}</button></div></form>`; d.returnValue = ''; d.onclose = () => ok(d.returnValue === 'oui'); d.showModal(); }); }
  const partager = async (t, url) => { try { if (navigator.share) await navigator.share({ title: t, url }); else { await navigator.clipboard.writeText(url); dire('Lien copié.'); } } catch (x) { if (x.name !== 'AbortError') dire('Le lien n’a pas pu être partagé.'); } };
  async function connecter(f) {
    try { await M.connecter(f); invitation = null; erreur = ''; return true; }
    catch (x) { erreur = { adresse: 'Ce lien n’est pas une invitation complète.', refus: 'La base refuse l’accès avec ce lien.' }[x.message] || 'La base ne répond pas. Vérifie ta connexion.'; return false; }
  }

  // ----- Actions -----
  const ici = () => { const r = route(); return { ...r, chemin: id => `sej/${r.s.id}/obj/${r.sac}/${id}`, o: id => r.s.obj?.[r.sac]?.[id] }; };
  const actions = {
    cocher(id) { const i = ici(), o = i.o(id); if (!o) return; M.modifier({ [i.chemin(id) + '/v']: o.v ? null : true }); if (!o.v && compte(route().s, i.sac).plein) { navigator.vibrate?.([30, 60, 50]); } else navigator.vibrate?.(12); document.querySelector(`[data-act=cocher][data-id="${CSS.escape(id)}"]`)?.classList.add(o.v ? 'sort' : 'entre'); },
    modif() { modif = !modif; afficher(); }, simple() { simple = !simple; afficher(); },
    plus(id) { const i = ici(); M.modifier({ [i.chemin(id) + '/q']: Math.min(99, (i.o(id).q || 1) + 1) }); },
    moins(id) { const i = ici(); M.modifier({ [i.chemin(id) + '/q']: Math.max(1, (i.o(id).q || 1) - 1) }); },
    oter(id) { const i = ici(); M.modifier({ [i.chemin(id)]: null }); },
    couleur(id) { const l = gens(), p = l.find(x => x.id === id); let c = p.c; for (let k = 0; k < 8; k++) { c = (c + 1) % 8; if (!l.some(x => x.c === c)) break; } M.modifier({ [`pers/${id}/c`]: c }); },
    async partir(id) { const p = gens().find(x => x.id === id); if (await confirmer(`Enlever ${p.n} ?`, 'Sa valise disparaît de tous les séjours, sur les deux téléphones.', 'Enlever')) { const m = { [`pers/${id}`]: null }; sejours().forEach(s => { if (s.q?.[id]) { m[`sej/${s.id}/q/${id}`] = null; m[`sej/${s.id}/obj/${id}`] = null; } }); M.modifier(m); } },
    async supprimer() { const s = route().s; if (await confirmer(`Supprimer ${s.n} ?`, 'Toutes ses valises seront effacées, sur les deux téléphones.', 'Supprimer')) { history.replaceState(null, '', '#/'); M.modifier({ [`sej/${s.id}`]: null }); afficher(); } },
    enrichir() { const s = route().s, qui = Object.keys(s.q || {}), b = avecEnfants({ ...L.complet(s) }, qui), m = { [`sej/${s.id}/gen`]: L.GEN, [`sej/${s.id}/act`]: b.act }; [...qui, 'commun', 'maison'].forEach(x => completer(s, x, garnir(x, b), m)); const n = Object.keys(m).length - 2; M.modifier(m); dire(`${n} objet${n > 1 ? 's' : ''} en plus.`); },
    idee(id) { const f = $('[data-form=liste]'), la = new Set(L.decouper(f.l.value).map(o => o.t)); f.l.value = [f.l.value.trim(), ...L.idees[id].filter(t => !la.has(t))].filter(Boolean).join('\n'); if (!f.n.value) f.n.value = id; compter(); },
    async oterliste() { const i = ici(), n = i.s.ls[i.sac].n; if (await confirmer(`Supprimer ${n} ?`, 'Elle disparaît de ce séjour, sur les deux téléphones.', 'Supprimer')) { history.back(); M.modifier({ [`sej/${i.s.id}/ls/${i.sac}`]: null, [`sej/${i.s.id}/obj/${i.sac}`]: null }); } },
    garder() { const i = ici(), x = i.s.ls[i.sac]; M.modifier({ [`listes/${i.sac}`]: { n: x.n, c: x.c, l: objets(i.s, i.sac).map(o => ({ t: o.t, ...(o.q > 1 && { q: o.q }) })) } }); dire('Cette version servira aux prochains séjours.'); },
    async oublier(id) { const x = mesListes().find(y => y.id === id); if (await confirmer(`Oublier ${x.n} ?`, 'Elle ne sera plus proposée. Les séjours qui l’utilisent la gardent.', 'Oublier')) M.modifier({ [`listes/${id}`]: null }); },
    otertj(id) { M.modifier({ [`pers/${route().b}/tj/${id}`]: null }); },
    inviter: () => partager('Nos valises, Baluchon', M.versLien(M.foyer)),
    async accepter() { await connecter(invitation); if (!invitation) history.replaceState(null, '', '#/'); afficher(); },
  };
  const compter = () => { const n = L.decouper($('#lignes').value).length; $('#nombre').textContent = n ? `${n} objet${n > 1 ? 's' : ''} dans la liste` : 'Exemple : 3 jeans, une robe, la guitare'; };
  const cocherSi = (f, nom, val, oui = true) => { const i = f.querySelector(`[name=${nom}][value="${val}"]`); if (i) i.checked = oui; };
  document.addEventListener('input', e => {
    const f = e.target.form; if (e.target.id === 'lignes') compter();
    if (e.target.id === 'recit') { const c = L.comprendre(e.target.value); if (c.m) { cocherSi(f, 'm', c.m); } for (const k in c.act) cocherSi(f, 'act', k); for (const k of ['tr', 'lo', 'met']) if (c[k]) cocherSi(f, k, c[k]); for (const k in L.plus) if (c[k]) cocherSi(f, 'plus', k); }
  });
  // Changer de séjour coche ses activités habituelles.
  document.addEventListener('change', e => { const f = e.target.form; if (e.target.name === 'm' && f?.dataset.form === 'sejour') { const d = L.parDefaut(e.target.value); if (!f.r.value.trim()) for (const k in L.activites) cocherSi(f, 'act', k, !!d[k]); if (e.target.value === 'camping') cocherSi(f, 'lo', 'camping'); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset.id); });
  // La valise touchée saute avant de s'ouvrir.
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-sac]'); if (!a || !window.SCENE || e.ctrlKey || e.metaKey) return; const ms = window.SCENE.touche(a.dataset.sac); if (!ms) return;
    e.preventDefault(); const ici = location.hash; setTimeout(() => { if (location.hash === ici) location.hash = a.getAttribute('href'); }, ms);
  });
  addEventListener('resize', () => relief());
  document.addEventListener('submit', async e => {
    const f = e.target, quoi = f.dataset.form; if (!quoi) return; e.preventDefault(); const v = new FormData(f), t = k => String(v.get(k) || '').trim();
    if (quoi === 'ajout') {
      const lignes = L.decouper(t('t')); if (!lignes.length) return; const i = ici(), l = objets(i.s, i.sac); f.t.value = '';
      const n = enObjets(lignes, i.s.ls?.[i.sac] ? 'La liste' : 'En plus', Math.max(1000, ...l.map(o => (o.o ?? 0) + 1))); M.modifier(Object.fromEntries(Object.entries(n).map(([id, o]) => [i.chemin(id), o])));
    } else if (quoi === 'toujours') {
      const p = route().b, l = L.decouper(t('t')); f.t.value = ''; if (l.length) M.modifier(Object.fromEntries(l.map(x => [`pers/${p}/tj/${nouvelId()}`, x.q ? `${x.q} ${x.t.toLowerCase()}` : x.t])));
    } else if (quoi === 'liste') {
      const l = L.decouper(t('l')), s = route().s, id = nouvelId(), c = COULEURS.findIndex((_, i) => !sacs(s).some(x => x.c === COULEURS[i])), x = { n: t('n'), c: c < 0 ? 4 : c };
      if (!x.n || !l.length) { f.querySelector('.erreur').textContent = 'Il faut un nom et au moins un objet.'; return; }
      M.modifier({ [`sej/${s.id}/ls/${id}`]: x, [`sej/${s.id}/obj/${id}`]: enObjets(l, 'La liste'), ...(v.has('g') && { [`listes/${id}`]: { ...x, l } }) }); location.replace('#/s/' + s.id);
    } else if (quoi === 'personne') {
      if (!t('n')) return; const l = gens(), c = COULEURS.findIndex((_, i) => !l.some(p => p.c === i)); f.reset();
      M.modifier({ [`pers/${nouvelId()}`]: { n: t('n'), t: t('t'), c: c < 0 ? l.length % 8 : c, o: Date.now() } });
    } else if (quoi === 'rejoindre') {
      const i = M.depuisLien(t('l')); if (!i) erreur = 'Ce lien n’est pas une invitation complète. Copie-le en entier.'; else await connecter(i); afficher();
    } else if (quoi === 'sejour') {
      const qui = v.getAll('q'), err = !t('n') ? 'Indique où vous allez.' : t('d2') < t('d1') ? 'Le retour est avant le départ.' : !qui.length ? 'Choisis au moins une personne.' : '';
      if (err) { f.querySelector('.erreur').textContent = err; return; }
      const id = f.dataset.id || nouvelId(), vieux = M.etat.sej?.[f.dataset.id], vrai = l => Object.fromEntries(l.map(x => [x, true])), plus = v.getAll('plus');
      const opt = { n: t('n'), d1: t('d1'), d2: t('d2'), m: t('m'), act: vrai(v.getAll('act')), tr: t('tr'), lo: t('lo'), met: t('met'), ...Object.fromEntries(Object.keys(L.plus).map(k => [k, plus.includes(k) || null])), gen: L.GEN }, base = avecEnfants(opt, qui);
      const ls = mesListes().filter(x => v.getAll('ls').includes(x.id)), chemin = `sej/${id}/`, m = {};
      if (!vieux) { const obj = {}; [...qui, 'commun', 'maison'].forEach(x => { obj[x] = garnir(x, base); }); ls.forEach(x => { obj[x.id] = enObjets(x.l || [], 'La liste'); }); m[`sej/${id}`] = { ...JSON.parse(JSON.stringify(opt, (k, x) => x ?? undefined)), q: vrai(qui), obj, ...(ls.length && { ls: Object.fromEntries(ls.map(x => [x.id, { n: x.n, c: x.c }])) }) }; }
      else {
        const s = { ...vieux, id }, avantBase = { ...avecEnfants(vieux, Object.keys(vieux.q || {})), act: L.complet(vieux).act }; for (const k in opt) if (k !== 'gen') m[chemin + k] = opt[k];
        [...qui, 'commun', 'maison'].forEach(x => {
          if (x !== 'commun' && x !== 'maison' && !vieux.q?.[x]) { m[chemin + 'q/' + x] = true; m[chemin + 'obj/' + x] = garnir(x, base); return; }
          const a = garnir(x, avantBase), b = garnir(x, base), la = vieux.obj?.[x] || {}, neufs = {};
          for (const k in b) if (!a[k]) neufs[k] = b[k]; completer(s, x, neufs, m);
          // Ce qui ne sert plus part, sauf si c'est déjà coché ou retouché.
          for (const k in a) if (la[k] && !la[k].v && la[k].t === a[k].t && (la[k].q || 1) === (a[k].q || 1)) { if (!b[k]) m[`${chemin}obj/${x}/${k}`] = null; else if (a[k].t !== b[k].t || a[k].q !== b[k].q) { m[`${chemin}obj/${x}/${k}/t`] = b[k].t; m[`${chemin}obj/${x}/${k}/q`] = b[k].q || null; } }
        });
        Object.keys(vieux.q || {}).filter(p => !qui.includes(p)).forEach(p => { m[chemin + 'q/' + p] = null; m[chemin + 'obj/' + p] = null; });
        ls.forEach(x => { m[chemin + 'ls/' + x.id] = { n: x.n, c: x.c }; m[chemin + 'obj/' + x.id] = enObjets(x.l || [], 'La liste'); });
      }
      M.modifier(m);
      if (vieux && history.length > 1) history.back(); else location.replace('#/s/' + id);
    }
  });

  // ----- Départ -----
  function lireInvitation() { if (!location.hash.startsWith('#foyer=')) return; const i = M.depuisLien(location.hash); history.replaceState(null, '', '#/'); if (i && i.c !== M.foyer?.c) invitation = i; }
  // Popote est sur le même site : si elle est déjà partagée ici, Baluchon utilise le même foyer.
  let essai = false;
  async function suivrePopote() { const p = M.lire('popote-foyer', null); if (M.foyer || invitation || essai || !p?.u || !p?.c) return; essai = true; await connecter(p); erreur = ''; essai = false; if (!enSaisie()) afficher(); }
  addEventListener('hashchange', () => { lireInvitation(); afficher(); });
  M.abonner(() => { if (!enSaisie()) afficher(); });
  addEventListener('online', suivrePopote); document.addEventListener('visibilitychange', () => { if (!document.hidden) suivrePopote(); });
  addEventListener('scene', () => { if (!enSaisie()) afficher(); });
  lireInvitation(); afficher(); if (M.foyer) M.ouvrir(); else suivrePopote();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
