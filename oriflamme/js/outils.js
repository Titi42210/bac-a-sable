// Les outils de calcul. Chacun a : nom, but (une phrase pour tout le monde), visite (démonstration), depart(), dessiner().
(function () {
  const milliers = x => Math.round(x).toLocaleString('fr-FR');
  const curseur = (k, n, min, max, v, pas = 1) => `<label class="curs"><span>${n}</span><output>${milliers(v)}</output><input type="range" name="${k}" min="${min}" max="${max}" step="${pas}" value="${v}"></label>`;

  /* ---------- Loyauté (dessinée dans app.js) ---------- */
  const loyaute = {
    nom: 'Le mât de loyauté', but: 'Il prédit si une ville va rester fidèle ou se révolter, et te dit quoi faire pour la calmer.',
    visite: [
      ['.mat', 'Le mât va de 0 à 100. La bannière est la loyauté d\'aujourd\'hui. Le pointillé doré est le niveau où elle finira par se fixer.'],
      ['.reglages > .fer', 'Commence ici. Recopie la loyauté et la sécurité que ton jeu affiche dans la gestion de la ville.'],
      ['[data-g="ville"]', 'Active ce que ta ville a déjà. Le chiffre à droite est ce que cela apporte chaque jour.'],
      ['#m-conseil', 'L\'outil annonce la suite et te propose le geste le plus utile. Touche-le pour l\'essayer : cela ne change rien dans ta partie.'],
      ['#m-jours', 'Touche ce bouton pour voir 60 jours défiler. Si la bannière descend sous 25, la ville risque la révolte.']
    ]
  };

  /* ---------- Ateliers ---------- */
  // [id, nom, matière, équipement, bénéfice par jour dans le meilleur cas]
  const TYPES = [['forge', 'Forge', 'Fer', 5000, 1325], ['olive', 'Pressoir à olives', 'Olives', 5000, 1000], ['lin', 'Tissage du lin', 'Lin', 3000, 850], ['argent', 'Forge d\'argent', 'Argent', 5000, 838], ['laine', 'Lainerie', 'Laine', 1000, 776], ['cuir', 'Tannerie', 'Peaux', 1000, 720], ['argile', 'Poterie', 'Argile', 1000, 704], ['soie', 'Tissage du velours', 'Soie', 5000, 703], ['bois', 'Ébénisterie', 'Bois dur', 1000, 570], ['raisin', 'Pressoir à raisin', 'Raisin', 3000, 300], ['grain', 'Brasserie', 'Céréales', 3000, 215]];
  const prixAtelier = (equipement, prosperite) => equipement + 4 * prosperite + 2000;
  const atelier = {
    nom: 'Le comparateur d\'ateliers', but: 'Il classe les ateliers à acheter selon ta ville, du plus vite remboursé au plus lent.',
    visite: [
      ['#a-ville', 'Recopie la prospérité de la ville où tu veux acheter. Plus elle est haute, plus l\'atelier coûte cher.'],
      ['#a-matieres', 'Regarde ce que produisent les villages autour de la ville, puis touche ces matières ici.'],
      ['#a-liste', 'Le classement change tout seul. En haut, l\'atelier qui se rembourse le plus vite avec ce que tu as autour.'],
      ['#a-marche', 'Personne n\'atteint le maximum. Garde « Moyennes » pour une estimation prudente.']
    ],
    depart: () => ({ prosperite: 3000, marche: '0.5', matieres: ['laine', 'bois', 'grain'] }),
    dessiner(z, e, garder, { REBOND, calme, $, $$ }) {
      z.innerHTML = `<div class="reglages">
        <section class="fer" id="a-ville"><h2>La ville</h2>${curseur('prosperite', 'Prospérité', 500, 10000, e.prosperite, 100)}
          <fieldset class="seg" id="a-marche"><legend>Ventes au marché</legend>${[['0.25', 'Difficiles'], ['0.5', 'Moyennes'], ['1', 'Parfaites']].map(([v, n]) => `<label><input type="radio" name="marche" value="${v}" ${e.marche === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset></section>
        <section class="fer" id="a-matieres"><h2>Matières produites autour</h2><div class="puces">${TYPES.map(t => `<label><input type="checkbox" value="${t[0]}" ${e.matieres.includes(t[0]) ? 'checked' : ''}><span>${t[2]}</span></label>`).join('')}</div></section></div>
        <section class="fer classement" id="a-liste"><h2>Le classement</h2><ol></ol><p class="note">Le bénéfice maximum vient d'une seule source. « Moyennes » compte la moitié et « Difficiles » le quart : ce sont nos hypothèses, pas des chiffres du jeu. L'atelier ne verse rien tant que sa caisse ne dépasse pas 10 000.</p></section>`;
      const ol = $('ol', z); ol.innerHTML = TYPES.map(t => `<li data-t="${t[0]}"><div><b>${t[1]}</b><span class="jours"></span></div><i><u></u></i><small></small></li>`).join('');
      const maj = () => {
        const avant = new Map($$('li', ol).map(l => [l, l.getBoundingClientRect().top]));
        const r = TYPES.map(t => { const prix = prixAtelier(t[3], e.prosperite), gain = t[4] * e.marche; return { t, prix, gain, jours: Math.ceil(prix / gain), ok: e.matieres.includes(t[0]) }; }).sort((a, b) => b.ok - a.ok || a.jours - b.jours);
        const max = Math.max(...r.filter(x => x.ok).map(x => x.jours), 1);
        for (const x of r) {
          const l = $(`[data-t="${x.t[0]}"]`, ol); ol.append(l); l.classList.toggle('sans', !x.ok);
          $('.jours', l).textContent = x.ok ? `${milliers(x.jours)} jours` : ''; $('u', l).style.width = x.ok ? x.jours / max * 100 + '%' : 0;
          $('small', l).textContent = x.ok ? `Coûte ${milliers(x.prix)}, rapporte environ ${milliers(x.gain)} par jour` : `Il manque : ${x.t[2].toLowerCase()}`;
        }
        if (!calme.matches) for (const [l, y] of avant) { const d = y - l.getBoundingClientRect().top; if (Math.abs(d) > 1) l.animate({ transform: [`translateY(${d}px)`, 'none'] }, { duration: 620, easing: REBOND }); }
        garder();
      };
      z.oninput = ev => { const t = ev.target; if (t.type === 'range') { e.prosperite = +t.value; t.previousElementSibling.textContent = milliers(t.value); } else if (t.type === 'radio') e.marche = t.value; else e.matieres = $$('.puces input:checked', z).map(x => x.value); maj(); };
      maj();
    }
  };

  /* ---------- Troupe ---------- */
  const SOLDE = [2, 3, 5, 8, 12, 17], LIMITE = [20, 45, 70, 95, 120, 145, 170];
  const compteTroupe = e => { const n = e.rangs.reduce((a, b) => a + b, 0); return { n, solde: e.rangs.reduce((a, b, i) => a + b * SOLDE[i], 0), ration: n / 20, limite: LIMITE[e.clan] + Math.floor(e.intendance / 4) }; };
  const troupe = {
    nom: 'Le registre de troupe', but: 'Il calcule ce que ton armée coûte chaque jour, et combien de temps tu peux la payer et la nourrir.',
    visite: [
      ['#t-rangs', 'Indique combien de soldats tu as à chaque rang. Le rang est affiché sur la fiche de chaque troupe.'],
      ['#t-clan', 'Ton rang de clan et l\'Intendance de ton intendant décident du nombre d\'hommes que tu peux emmener.'],
      ['#t-reserves', 'Ajoute ton argent et ta nourriture. L\'outil en déduit combien de jours tu peux tenir.'],
      ['.registre', 'Le résultat reste affiché ici. En rouge, tu dépasses la limite ou tu vas bientôt manquer de quelque chose.']
    ],
    depart: () => ({ rangs: [10, 12, 8, 4, 0, 0], clan: 1, intendance: 40, bourse: 5000, rations: 30 }),
    dessiner(z, e, garder, { $, $$ }) {
      z.innerHTML = `<div class="registre"><div class="effectif"><div class="rang" aria-hidden="true">${SOLDE.map((_, i) => `<i class="r${i + 1}"></i>`).join('')}<em></em></div><p><b id="t-n"></b> <span id="t-lim"></span></p></div>
          <dl><div><dt>Solde par jour</dt><dd id="t-solde"></dd></div><div><dt>Argent pour</dt><dd id="t-argent"></dd></div><div><dt>Vivres pour</dt><dd id="t-vivres"></dd></div></dl></div>
        <div class="reglages"><section class="fer" id="t-rangs"><h2>Mes soldats</h2>${SOLDE.map((s, i) => curseur('r' + i, `Rang ${i + 1} <small>${s} par jour</small>`, 0, 100, e.rangs[i])).join('')}</section>
        <div class="pile"><section class="fer" id="t-clan"><h2>Mon clan</h2>${curseur('clan', 'Rang du clan', 0, 6, e.clan)}${curseur('intendance', 'Intendance', 0, 300, e.intendance, 5)}</section>
        <section class="fer" id="t-reserves"><h2>Mes réserves</h2>${curseur('bourse', 'Deniers', 0, 100000, e.bourse, 500)}${curseur('rations', 'Nourriture', 0, 300, e.rations)}</section>
        <p class="note">Les compagnons ajoutent 2 deniers, plus 2 par niveau. Les atouts et la culture peuvent changer un peu ces chiffres.</p></div></div>`;
      const duree = j => !isFinite(j) ? 'toujours' : j >= 365 ? 'plus d\'un an' : `${Math.floor(j)} jour${j >= 2 ? 's' : ''}`;
      const maj = () => {
        const c = compteTroupe(e), base = Math.max(c.n, c.limite) || 1;
        $$('.rang i', z).forEach((x, i) => { x.style.width = e.rangs[i] / base * 100 + '%'; }); $('.rang em', z).style.left = c.limite / base * 100 + '%';
        $('#t-n', z).textContent = c.n > 1 ? `${c.n} hommes` : `${c.n} homme`; $('#t-lim', z).textContent = c.n > c.limite ? `sur ${c.limite} : ${c.n - c.limite} de trop` : `sur ${c.limite} possibles`;
        const ja = e.bourse / c.solde, jv = e.rations / c.ration, met = (id, t, mal) => { const x = $(id, z); x.textContent = t; x.classList.toggle('mal', mal); };
        met('#t-solde', milliers(c.solde), false); met('#t-argent', c.n ? duree(ja) : '…', ja < 10); met('#t-vivres', c.n ? duree(jv) : '…', jv < 5); $('.effectif p', z).classList.toggle('mal', c.n > c.limite);
        garder();
      };
      z.oninput = ev => { const t = ev.target, v = +t.value; t.previousElementSibling.textContent = milliers(v); if (/^r\d$/.test(t.name)) e.rangs[+t.name[1]] = v; else e[t.name] = v; maj(); };
      maj();
    }
  };

  /* ---------- Apprentissage ---------- */
  const limite = (attribut, focus) => 10 * (attribut - 1) + 30 * focus;
  const apprentissage = {
    nom: 'La lame d\'apprentissage', but: 'Il montre jusqu\'où une compétence peut monter facilement, et combien de points il te manque pour l\'atout que tu vises.',
    visite: [
      ['#h-points', 'Recopie ton attribut, puis les points de concentration déjà placés dans la compétence.'],
      ['.lame', 'La lame chauffe jusqu\'à ta limite d\'apprentissage. Chaque encoche est un atout, tous les 25 niveaux.'],
      ['#h-but', 'Choisis le niveau de l\'atout que tu veux.'],
      ['#h-avis', 'L\'outil te dit si tes points suffisent, ou ce qu\'il faut ajouter.']
    ],
    depart: () => ({ attribut: 4, focus: 2, cible: 125 }),
    dessiner(z, e, garder, { $, $$ }) {
      z.innerHTML = `<div class="lame"><div class="acier"><i></i>${Array.from({ length: 12 }, (_, i) => `<b style="left:${(i + 1) * 25 / 3.12}%"${i % 2 ? `>${(i + 1) * 25}` : '>'}</b>`).join('')}<em></em></div><p>Limite facile : <strong id="h-lim"></strong></p></div>
        <p class="avis" id="h-avis" aria-live="polite"></p>
        <div class="reglages"><section class="fer" id="h-points"><h2>Mes points</h2>${curseur('attribut', 'Attribut', 1, 10, e.attribut)}${curseur('focus', 'Points de concentration', 0, 5, e.focus)}</section>
        <section class="fer" id="h-but"><h2>L'atout que je vise</h2>${curseur('cible', 'Niveau de l\'atout', 25, 300, e.cible, 25)}<p class="note">Tu peux dépasser la limite, mais de plus en plus lentement. Chaque point d'attribut ajoute 10 et chaque point de concentration ajoute 30.</p></section></div>`;
      const maj = () => {
        const l = limite(e.attribut, e.focus), dernier = Math.floor(l / 25) * 25;
        $('.acier i', z).style.clipPath = `inset(0 ${100 - l / 3.12}% 0 0)`; $('.acier em', z).style.left = e.cible / 3.12 + '%'; $('#h-lim', z).textContent = l;
        $$('.acier b', z).forEach((b, i) => b.classList.toggle('chaud', (i + 1) * 25 <= l));
        let t;
        if (l >= e.cible) t = `Tes points suffisent pour ${e.cible}. Continue à pratiquer, sans rien ajouter.`;
        else {
          const f = Math.ceil((e.cible - limite(e.attribut, 0)) / 30), a = Math.ceil((e.cible - 150) / 10) + 1, s = n => n > 1 ? 's' : '';
          t = f <= 5 ? `Ajoute ${f - e.focus} point${s(f - e.focus)} de concentration pour atteindre ${e.cible} facilement.` : a <= 10 ? `Il te faut 5 points de concentration et ${a} en attribut pour atteindre ${e.cible} facilement.` : `${e.cible} dépasse toujours la limite facile, même au maximum. Mets 5 points de concentration, monte l'attribut, et prépare-toi à une fin très lente.`;
          t += dernier ? ` Pour l'instant, vise plutôt l'atout de ${dernier}.` : '';
        }
        $('#h-avis', z).textContent = t; garder();
      };
      z.oninput = ev => { const t = ev.target; e[t.name] = +t.value; t.previousElementSibling.textContent = t.value; maj(); };
      maj();
    }
  };

  window.Outils = { loyaute, atelier, troupe, apprentissage, calculs: { prixAtelier, compteTroupe, limite } };
})();
