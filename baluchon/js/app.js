(function () {
  const VERSION = 1;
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
    return [...l, { id: 'commun', nom: 'Pour tous', c: 'neutre', t: 'c' }, { id: 'maison', nom: 'La maison', c: 'neutre', t: 'm' }];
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
<ul class="quai${window.SCENE ? ' relief' : ''}">${l.map(x => { const k = compte(s, x.id); return `<li><a class="c-${x.c}${k.plein ? ' fini' : ''}" data-sac="${x.id}" href="#/s/${s.id}/${x.id}">${window.SCENE ? '<span class="vol"></span>' : dessinSac(x, k)}<strong>${h(x.nom)}</strong><span>${reste(x, k)}</span></a></li>`; }).join('')}</ul>`;
  }
  function ecranSac(s, x) {
    const l = objets(s, x.id), k = compte(s, x.id), rayons = [...new Set(l.map(o => o.k))], enfant = x.t === 'e' && !simple && !modif;
    const q = o => o.q > 1 ? `<span class="q">${o.q}</span>` : '';
    const ligne = o => modif
      ? `<li class="ligne modif"><span class="t">${h(o.t)}</span><span class="pas"><button data-act="moins" data-id="${h(o.id)}" aria-label="Un de moins : ${h(o.t)}"${(o.q || 1) < 2 ? ' disabled' : ''}>${D.icone('moins')}</button><b>${o.q || 1}</b><button data-act="plus" data-id="${h(o.id)}" aria-label="Un de plus : ${h(o.t)}">${D.icone('plus')}</button></span><button class="oter" data-act="oter" data-id="${h(o.id)}" aria-label="Enlever ${h(o.t)}">${D.icone('croix')}</button></li>`
      : enfant ? `<li><button class="tuile" data-act="cocher" data-id="${h(o.id)}" aria-pressed="${!!o.v}">${D.objet(o.id)}<span>${h(o.t)}</span>${q(o)}<i>${D.icone('coche')}</i></button></li>`
        : `<li><button class="ligne" data-act="cocher" data-id="${h(o.id)}" aria-pressed="${!!o.v}">${x.t === 'm' ? '' : D.objet(o.id)}<span class="t">${h(o.t)}</span>${q(o)}<i>${D.icone('coche')}</i></button></li>`;
    return `<div class="c-${x.c}">${barre('#/s/' + s.id, '', `<button class="mot pastille-mot" data-act="modif" aria-pressed="${modif}">${modif ? 'Terminé' : 'Modifier'}</button>`)}
<div class="tete${window.SCENE ? ' relief' : ''}">${window.SCENE ? '' : dessinSac(x, k)}<div><h1>${h(x.nom)}</h1><p class="sous">${k.plein ? (x.t === 'm' ? 'Vous pouvez partir' : 'Bouclée !') : `${k.f} sur ${k.n}`}</p>${x.t === 'e' && !modif ? `<button class="mot" data-act="simple">${simple ? 'Voir les dessins' : 'Voir la liste'}</button>` : ''}</div></div>
${rayons.map(r => `<h2>${h(r)}</h2><ul class="${enfant ? 'tuiles' : 'lignes'}">${l.filter(o => o.k === r).map(ligne).join('')}</ul>`).join('')}
<form data-form="ajout" class="ajout"><label class="cache" for="ajout">Ajouter</label><input id="ajout" name="t" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="${x.t === 'm' ? 'Ajouter une chose à faire' : 'Ajouter un objet'}"><button class="rond plein" aria-label="Ajouter">${D.icone('plus')}</button></form></div>`;
  }
  function ecranForm(s) {
    const v = s || { n: '', m: 'mer', d1: dansJours(14), d2: dansJours(21), q: Object.fromEntries(gens().map(p => [p.id, true])) };
    const coche = (n, t, c) => `<label class="choix"><input type="checkbox" name="${n}"${c ? ' checked' : ''}><span>${t}</span></label>`;
    return `${barre(s ? '#/s/' + s.id : '#/', '')}<h1>${s ? 'Modifier le séjour' : 'Un nouveau départ'}</h1>
<form data-form="sejour" data-id="${s ? s.id : ''}"><label class="champ">Où allez-vous ?<input name="n" required maxlength="60" autocomplete="off" value="${h(v.n)}"></label>
<div class="deux"><label class="champ">Départ<input type="date" name="d1" required value="${v.d1}"></label><label class="champ">Retour<input type="date" name="d2" required value="${v.d2}"></label></div>
${s ? '' : `<fieldset><legend>Quel séjour ?</legend><div class="choixs">${Object.entries(L.noms).map(([k, t]) => `<label class="choix"><input type="radio" name="m" value="${k}"${k === v.m ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`}
<fieldset><legend>Qui part ?</legend><div class="choixs">${gens().map(p => `<label class="choix c-${COULEURS[p.c]}"><input type="checkbox" name="q" value="${p.id}"${v.q?.[p.id] ? ' checked' : ''}><span><i class="pastille"></i>${h(p.n)}</span></label>`).join('')}</div></fieldset>
${s ? '<p class="note">Si les dates changent, les quantités sont recalculées. Ce qui est coché ou ajouté reste. Retirer une personne supprime sa valise.</p>' : `<fieldset><legend>À prévoir aussi ?</legend><div class="choixs">${coche('loc', 'Draps et torchons à apporter')}${coche('etr', 'À l’étranger')}</div></fieldset>`}
<p class="erreur" role="alert">${h(erreur)}</p><button class="bouton">${s ? 'Enregistrer' : 'Préparer les valises'}</button></form>${s ? '<button class="mot danger" data-act="supprimer">Supprimer ce séjour</button>' : ''}`;
  }
  function ecranFamille() {
    const l = gens(), libre = COULEURS.findIndex((_, i) => !l.some(p => p.c === i));
    const etat = { ok: 'Partagée. Ce que l’un coche apparaît chez l’autre.', attente: 'Connexion en cours.', horsligne: 'Hors ligne. Tout sera partagé au retour du réseau.', refus: 'La base refuse l’accès. Le partage est arrêté.', seul: 'Pas encore partagée : les listes restent sur ce téléphone.' }[M.statut];
    return `${barre('#/', '')}<h1>Qui part avec vous ?</h1>
<ul class="gens">${l.map(p => `<li class="c-${COULEURS[p.c]}"><button class="couleur" data-act="couleur" data-id="${p.id}" aria-label="Changer la couleur de ${h(p.n)}">${photo({ t: p.t, c: COULEURS[p.c] }, { part: 1 })}</button><span class="t"><strong>${h(p.n)}</strong><span>${TYPES[p.t]}</span></span><button class="oter" data-act="partir" data-id="${p.id}" aria-label="Enlever ${h(p.n)}">${D.icone('croix')}</button></li>`).join('')}</ul>
<form data-form="personne" class="carte c-${COULEURS[Math.max(0, libre)]}"><label class="champ">Prénom<input name="n" required maxlength="24" autocomplete="off"></label><div class="choixs">${Object.entries(TYPES).map(([k, t]) => `<label class="choix"><input type="radio" name="t" value="${k}"${k === 'a' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div><button class="bouton second">Ajouter</button></form>
${l.length ? '<p class="note">Touche une valise pour changer sa couleur.</p><a class="bouton" href="#/nouveau">Préparer un séjour</a>' : ''}
<h2>Partage à deux</h2><p>${etat}</p>${M.foyer ? '<button class="bouton second" data-act="inviter">Envoyer le lien de partage</button>' : `<p class="note">Sur un téléphone où Popote est installée, le partage se fait tout seul. Sinon, colle ici le lien d’invitation de Popote ou de Baluchon.</p><form data-form="rejoindre" class="ajout"><label class="cache" for="lien">Lien d’invitation</label><input id="lien" name="l" placeholder="Lien d’invitation" autocomplete="off"><button class="rond plein" aria-label="Rejoindre">${D.icone('suite')}</button></form>`}
<p class="erreur" role="alert">${h(erreur)}</p><p class="note">Version ${VERSION}</p>`;
  }
  const ecranInvitation = () => `<div class="depart"><span class="heros">${photo({ t: 'a', c: 'bleu' }, { part: 1, plein: true })}${photo({ t: 'a', c: 'rose' }, { part: 1, plein: true })}</span><h1>Préparer les valises à deux</h1><p>Ce lien relie ce téléphone à vos listes de départ. Garde-le pour vous.</p><p class="erreur" role="alert">${h(erreur)}</p></div><button class="bouton" data-act="accepter">Rejoindre</button>`;

  // ----- Affichage -----
  const route = () => { const [, a, b, c] = location.hash.split('/'); return { a, s: a === 's' ? sejours().find(x => x.id === b) : null, sac: c }; };
  let avant = '';
  function relief() {
    const S = window.SCENE; if (!S) return; const r = route(), q = $('.quai.relief'), t = $('.tete.relief');
    if (q) S.quai(q, r.s.id, sacs(r.s).map(x => ({ ...x, ...compte(r.s, x.id) })));
    else if (t) { const x = sacs(r.s).find(y => y.id === r.sac), k = compte(r.s, x.id); S.interieur(t, r.s.id + '/' + x.id, { ...x, part: k.part, plein: k.plein, total: k.n, ids: objets(r.s, x.id).filter(o => o.v).map(o => o.id) }); }
    else S.quitter();
  }
  function afficher() {
    const r = route(), vue = $('#vue'), f = document.activeElement, saisie = f && f.matches?.('#vue input') ? { id: f.id, v: f.value, a: f.selectionStart } : null;
    const x = r.s && r.sac && sacs(r.s).find(y => y.id === r.sac);
    const change = location.hash !== avant; if (change) { modif = false; erreur = ''; avant = location.hash; }
    vue.innerHTML = invitation ? ecranInvitation() : r.a === 'famille' ? ecranFamille() : r.a === 'nouveau' && gens().length ? ecranForm() : r.s && r.sac === 'modifier' ? ecranForm(r.s) : x ? ecranSac(r.s, x) : r.s ? ecranSejour(r.s) : ecranAccueil();
    if (change) scrollTo(0, 0); else if (saisie?.id) { const i = document.getElementById(saisie.id); if (i) { i.value = saisie.v; i.focus({ preventScroll: true }); i.setSelectionRange(saisie.a, saisie.a); } }
    const e = $('#etat'); e.textContent = { horsligne: 'Hors ligne, tout sera partagé plus tard.', refus: 'Partage arrêté : la base refuse l’accès.' }[M.statut] || ''; e.hidden = !e.textContent; relief();
  }
  // Un formulaire en cours de saisie n'est jamais redessiné par une nouvelle venue de l'autre téléphone.
  const enSaisie = () => { const r = route(); return !!(r.a === 'nouveau' || r.sac === 'modifier' || (r.a === 'famille' && [...document.querySelectorAll('#vue input:not([type=radio])')].some(i => i.value))); };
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
    inviter: () => partager('Nos valises, Baluchon', M.versLien(M.foyer)),
    async accepter() { await connecter(invitation); if (!invitation) history.replaceState(null, '', '#/'); afficher(); },
  };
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
      if (!t('t')) return; const i = ici(), l = objets(i.s, i.sac); f.t.value = '';
      M.modifier({ [i.chemin(nouvelId())]: { t: t('t'), k: 'En plus', o: Math.max(1000, ...l.map(o => (o.o ?? 0) + 1)) } });
    } else if (quoi === 'personne') {
      if (!t('n')) return; const l = gens(), c = COULEURS.findIndex((_, i) => !l.some(p => p.c === i)); f.reset();
      M.modifier({ [`pers/${nouvelId()}`]: { n: t('n'), t: t('t'), c: c < 0 ? l.length % 8 : c, o: Date.now() } });
    } else if (quoi === 'rejoindre') {
      const i = M.depuisLien(t('l')); if (!i) erreur = 'Ce lien n’est pas une invitation complète. Copie-le en entier.'; else await connecter(i); afficher();
    } else if (quoi === 'sejour') {
      const qui = v.getAll('q'), err = !t('n') ? 'Indique où vous allez.' : t('d2') < t('d1') ? 'Le retour est avant le départ.' : !qui.length ? 'Choisis au moins une personne.' : '';
      if (err) { f.querySelector('.erreur').textContent = err; return; }
      const id = f.dataset.id || nouvelId(), vieux = M.etat.sej?.[f.dataset.id], base = vieux ? { ...vieux, n: t('n'), d1: t('d1'), d2: t('d2') } : { n: t('n'), d1: t('d1'), d2: t('d2'), m: t('m'), ...(v.has('loc') && { loc: true }), ...(v.has('etr') && { etr: true }) };
      const type = p => gens().find(x => x.id === p)?.t || 'a', q = Object.fromEntries(qui.map(p => [p, true]));
      if (!vieux) { const obj = { commun: L.liste('commun', base), maison: L.liste('maison', base) }; qui.forEach(p => { obj[p] = L.liste(type(p), base); }); M.modifier({ [`sej/${id}`]: { ...base, q, obj } }); }
      else {
        const c = `sej/${id}/`, m = { [c + 'n']: base.n, [c + 'd1']: base.d1, [c + 'd2']: base.d2 };
        qui.forEach(p => {
          if (!vieux.q?.[p]) { m[c + 'q/' + p] = true; m[c + 'obj/' + p] = L.liste(type(p), base); return; }
          const a = L.liste(type(p), vieux), b = L.liste(type(p), base);
          // On ne touche qu'aux quantités que personne n'a retouchées.
          for (const k in b) { const o = vieux.obj?.[p]?.[k]; if (o && !o.v && a[k] && (o.q || 1) === (a[k].q || 1) && a[k].q !== b[k].q) m[`${c}obj/${p}/${k}/q`] = b[k].q || null; }
        });
        Object.keys(vieux.q || {}).filter(p => !qui.includes(p)).forEach(p => { m[c + 'q/' + p] = null; m[c + 'obj/' + p] = null; });
        M.modifier(m);
      }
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
