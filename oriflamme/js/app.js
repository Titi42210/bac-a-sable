(function () {
  const C = window.CONTENU, R = window.Regles, D = window.Drapeau, page = document.getElementById('page');
  const calme = matchMedia('(prefers-reduced-motion:reduce)');
  const $ = (s, z = page) => z.querySelector(s), $$ = (s, z = page) => [...z.querySelectorAll(s)];
  const nb = (x, d = 1) => String(+Math.abs(x).toFixed(d)).replace('.', ',');
  const signe = (x, d = 2) => (x < 0 ? '−' : '+') + nb(x, d);
  // Ressort : dépasse un peu l'arrivée, puis se stabilise.
  const REBOND = CSS.supports('transition-timing-function', 'linear(0, 1)') ? `linear(${Array.from({ length: 41 }, (_, i) => {
    const t = i / 40, z = .5, w = 11, d = w * Math.sqrt(1 - z * z); return i === 40 ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t))).toFixed(4);
  }).join(',')})` : 'cubic-bezier(.34,1.5,.64,1)';
  document.documentElement.style.setProperty('--rebond', REBOND);

  /* ---------- Ce qui est retenu sur l'appareil ---------- */
  const CLE = 'oriflamme-v1';
  const DEPART = () => ({ version: 'recente', lieu: 'ville', loyaute: 45, securite: 30, culture: 'autre', gouverneur: 'aucun', leviers: {} });
  let E = { faits: {}, plan: 'conquise', onglet: 'agir', calcul: DEPART() };
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s) E = { ...E, ...s, calcul: { ...DEPART(), ...s.calcul } }; } catch { /* première visite ou stockage bloqué */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { /* le guide marche sans mémoire */ } };

  /* ---------- Une seule boucle de dessin, arrêtée hors écran ---------- */
  const scenes = new Set(); let boucle = 0;
  const oeil = new IntersectionObserver(l => { for (const x of l) for (const s of scenes) if (s.toile === x.target) s.vu = x.isIntersecting; lancer(); });
  function tour(t) {
    boucle = 0; let encore = false;
    for (const s of scenes) { if (!s.toile.isConnected) { scenes.delete(s); oeil.unobserve(s.toile); continue; } if (s.vu) { s.peindre(t / 1000); encore = true; } }
    if (encore && !calme.matches && !document.hidden) boucle = requestAnimationFrame(tour);
  }
  function lancer() { if (!boucle) boucle = requestAnimationFrame(tour); }
  document.addEventListener('visibilitychange', lancer); calme.addEventListener('change', lancer);
  function scene(toile, preparer) {
    const s = { toile, vu: true }, ctx = toile.getContext('2d');
    const regler = () => {
      const l = toile.clientWidth, h = toile.clientHeight; if (!l) return;
      const d = Math.min(2, devicePixelRatio || 1); toile.width = l * d; toile.height = h * d;
      const dessin = preparer(l, h, d);
      s.peindre = t => { ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, l, h); dessin(ctx, t); };
      s.peindre(performance.now() / 1000);
    };
    s.peindre = () => {}; regler(); new ResizeObserver(regler).observe(toile);
    scenes.add(s); oeil.observe(toile); lancer(); return s;
  }

  /* ---------- Accueil ---------- */
  const total = p => p.etapes.length, faits = p => p.etapes.filter(x => E.faits[p.id + '/' + x.id]).length;
  function accueil() {
    const t = C.plans.reduce((n, p) => n + total(p), 0), f = C.plans.reduce((n, p) => n + faits(p), 0);
    page.className = 'accueil';
    page.innerHTML = `
      <header class="tableau">
        <div class="peinture"><img src="images/cavalier.webp" alt="Un cavalier regarde une ville au loin, dans la steppe enneigée." width="832" height="1120"><canvas id="etendard" aria-hidden="true"></canvas></div>
        <div class="enseigne"><h1>Oriflamme</h1><p>Le guide de campagne pour Bannerlord, à la manette.</p></div>
      </header>
      <section class="envies" aria-labelledby="t-envies">
        <h2 id="t-envies">Je veux…</h2>
        <ul>${C.envies.map(e => e.ouvert ? `
          <li class="etoffe deroulee ${e.teinte}"><a href="#loyaute" data-aller="loyaute"><span class="hampe"></span>
            <span class="pan"><strong>${e.titre}</strong><span>${e.texte}</span><span class="suite">${f ? `${f} étape${f > 1 ? 's' : ''} sur ${t} scellée${f > 1 ? 's' : ''}` : 'Ouvrir le chapitre'}</span></span></a></li>` : `
          <li class="etoffe ${e.teinte}"><button aria-expanded="false"><span class="hampe">${e.titre}</span></button>
            <div class="chute"><div><div class="pan"><span>${e.texte}</span><span class="suite">Chapitre à venir</span></div></div></div></li>`).join('')}
        </ul>
      </section>
      <footer>Guide non officiel, fait par un fan. Aucun lien avec TaleWorlds Entertainment.<br>Informations vérifiées le ${C.verifie}.</footer>`;
    // La lance et l'étoffe se posent sur la main du cavalier, quelle que soit la taille de l'image.
    let rafale = 0;
    scene($('#etendard'), (l, h, d) => {
      const x0 = l * .575, bas = h * .6, x1 = l * .562, haut = h * .105, e = D.etoffe(l * .37, h * .17, d);
      return (c, t) => {
        rafale *= .97;
        c.lineCap = 'round'; c.lineWidth = l * .011; c.strokeStyle = '#2b1d14'; c.beginPath(); c.moveTo(x0, bas); c.lineTo(x1, haut); c.stroke();
        c.lineWidth = l * .004; c.strokeStyle = '#8a6440'; c.beginPath(); c.moveTo(x0 - l * .003, bas); c.lineTo(x1 - l * .003, haut); c.stroke();
        c.fillStyle = '#c9ced0'; c.beginPath(); c.moveTo(x1, haut - h * .045); c.lineTo(x1 + l * .014, haut - h * .008); c.lineTo(x1, haut + h * .006); c.lineTo(x1 - l * .014, haut - h * .008); c.fill();
        D.dessiner(c, e, x1 + l * .004, haut + h * .02, t, 1 + .25 * Math.sin(t * .7) + rafale, .1 - rafale * .05);
      };
    });
    $('.peinture').addEventListener('pointerdown', () => { rafale = 1.1; });
    for (const b of $$('.etoffe button')) b.addEventListener('click', () => {
      const li = b.parentNode, o = li.classList.toggle('ouverte'); b.setAttribute('aria-expanded', o);
    });
  }

  /* ---------- Chapitre loyauté ---------- */
  const ONGLETS = [['agir', 'Agir'], ['calculer', 'Calculer'], ['comprendre', 'Comprendre']];
  const fiab = f => `<span class="fiab f${f}">${f === 2 ? 'Recoupé' : 'Une seule source'}</span>`;
  function chapitre() {
    page.className = 'chapitre';
    page.innerHTML = `
      <header class="vue"><img src="images/ville.webp" alt="" width="1216" height="560"><a class="retour" href="#" data-aller="">Accueil</a><h1>La loyauté</h1></header>
      <div class="onglets" role="tablist" aria-label="Parties du chapitre"><i class="curseur" aria-hidden="true"></i>${ONGLETS.map(([k, n]) => `<button role="tab" id="o-${k}" data-o="${k}" aria-controls="panneau">${n}</button>`).join('')}</div>
      <div id="panneau" role="tabpanel"></div>`;
    const tabs = $$('[role=tab]');
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => montrer(b.dataset.o));
      b.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; const n = tabs[(i + s + tabs.length) % tabs.length]; n.focus(); montrer(n.dataset.o); });
    });
    montrer(E.onglet, true);
  }
  function montrer(k, premier) {
    const avant = ONGLETS.findIndex(x => x[0] === E.onglet), apres = ONGLETS.findIndex(x => x[0] === k), z = $('#panneau');
    E.onglet = k; garder();
    for (const b of $$('[role=tab]')) { const o = b.dataset.o === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; }
    $('.onglets').style.setProperty('--i', apres); z.setAttribute('aria-labelledby', 'o-' + k);
    ({ agir, calculer, comprendre })[k](z);
    if (!premier) {
      const y = $('.onglets').offsetTop; if (scrollY > y) scrollTo(0, y);
      if (!calme.matches && avant !== apres) z.animate({ opacity: [0, 1], transform: [`translateX(${apres > avant ? 36 : -36}px)`, 'none'] }, { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
  }

  /* Agir : trois plans, un sceau de cire par étape. */
  function agir(z) {
    const p = C.plans.find(x => x.id === E.plan) || C.plans[0];
    z.innerHTML = `
      <div class="choix" role="group" aria-label="Ma situation">${C.plans.map(x => `<button data-plan="${x.id}" aria-pressed="${x === p}">${x.nom}</button>`).join('')}</div>
      <article class="velin"><div class="tete"><h2>${p.but}</h2><p class="compte" aria-live="polite"></p></div>
        <ol class="etapes">${p.etapes.map((s, i) => { const k = p.id + '/' + s.id; return `
          <li class="${E.faits[k] ? 'fait' : ''}"><button class="sceau" data-k="${k}" aria-pressed="${!!E.faits[k]}" aria-label="Étape ${i + 1} : ${s.t}"><span class="num">${i + 1}</span><svg viewBox="0 0 100 100" aria-hidden="true"><path class="cire" d="M50 3C63 1 71 9 80 14C92 19 95 30 95 42C99 54 97 66 89 75C84 88 71 93 59 95C47 99 34 97 25 89C12 84 6 73 5 60C1 48 4 35 11 26C16 13 27 7 38 6C42 4 46 3 50 3Z"/><circle class="creux" cx="50" cy="50" r="33"/><path class="flamme" transform="translate(24 23) scale(.52)" d="${D.FLAMME}"/></svg></button>
            <div><h3>${s.t}</h3><p class="gain">${s.gain}</p><p>${s.d}</p>${fiab(s.f)}</div></li>`; }).join('')}</ol></article>`;
    const compter = () => { const n = faits(p); $('.compte', z).textContent = n === total(p) ? 'Plan terminé' : `${n} sur ${total(p)}`; };
    compter();
    for (const b of $$('[data-plan]', z)) b.addEventListener('click', () => { E.plan = b.dataset.plan; garder(); agir(z); $(`[data-plan="${E.plan}"]`, z).focus({ preventScroll: true }); if (!calme.matches) $('.velin', z).animate({ transform: ['translateY(18px)', 'none'], opacity: [0, 1] }, { duration: 320, easing: 'cubic-bezier(.22,.8,.2,1)' }); });
    for (const b of $$('.sceau', z)) b.addEventListener('click', () => {
      const k = b.dataset.k, o = !E.faits[k]; if (o) E.faits[k] = 1; else delete E.faits[k]; garder();
      b.setAttribute('aria-pressed', o); b.closest('li').classList.toggle('fait', o); compter();
      // Le sceau tombe, s'écrase dans la cire, puis la feuille encaisse le choc.
      if (o && !calme.matches) {
        $('svg', b).animate([{ transform: 'scale(2.1) rotate(-24deg)', opacity: 0, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'scale(.86,.8) rotate(0)', opacity: 1, offset: .42, easing: 'ease-out' }, { transform: 'scale(1.09)', offset: .66 }, { transform: 'none' }], { duration: 460 });
        b.closest('li').lastElementChild.animate({ transform: ['none', 'translateY(2px)', 'none'] }, { duration: 200, delay: 190 });
      }
    });
  }

  /* Calculer : la hauteur de l'étoffe sur le mât est la loyauté. */
  function calculer(z) {
    const e = E.calcul, GROUPES = [['ville', 'Dans la ville'], ['gouverneur', 'Atouts du gouverneur'], ['royaume', 'Lois du royaume'], ['toi', 'Toi']];
    const seg = (nom, titre, o) => `<fieldset class="seg"><legend>${titre}</legend>${o.map(([v, n]) => `<label><input type="radio" name="${nom}" value="${v}" ${e[nom] === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`;
    z.innerHTML = `
      <div class="mat"><canvas id="mat" aria-hidden="true"></canvas>
        <div class="lecture"><p class="petit" id="m-quand">Finira par se fixer à</p><p class="grand" id="m-val"></p><p class="etat" id="m-etat"></p><button class="action" id="m-jours">Faire passer 60 jours</button></div></div>
      <div class="conseil" id="m-conseil"></div>
      <div class="reglages">
        <section class="fer"><h2>Ma ville aujourd'hui</h2>
          ${seg('version', 'Version du jeu', [['recente', '1.5.4 et après'], ['ancienne', '1.5.3 et avant']])}
          <p class="note">Sur Xbox, un test simple : si le détail de la loyauté affiche une ligne sur la culture du gouverneur, tu as l'ancienne version.</p>
          ${seg('lieu', 'Je gère', [['ville', 'Une ville'], ['chateau', 'Un château']])}
          ${seg('culture', 'Culture de mon clan et du lieu', [['autre', 'Différentes'], ['meme', 'La même']])}
          <div id="z-gouv">${seg('gouverneur', 'Culture du gouverneur', [['aucun', 'Aucun'], ['autre', 'Différente'], ['meme', 'La même']])}</div>
          ${[['loyaute', 'Loyauté'], ['securite', 'Sécurité']].map(([k, n]) => `<label class="curs"><span>${n}</span><output>${e[k]}</output><input type="range" min="0" max="100" name="${k}" value="${e[k]}"></label>`).join('')}
        </section>
        ${GROUPES.map(([g, n]) => `<section class="fer" data-g="${g}"><h2>${n}</h2>${R.LEVIERS.filter(l => l.groupe === g).map(l => l.gains || l.pas ? `
          <div class="levier" data-l="${l.id}"><span class="nom">${l.nom}<small>${l.aide}</small></span><b class="effet"></b><span class="cran"><button data-pas="-1" aria-label="${l.nom}, moins">−</button><output></output><button data-pas="1" aria-label="${l.nom}, plus">+</button></span></div>` : `
          <label class="levier" data-l="${l.id}"><span class="nom">${l.nom}<small>${l.aide}</small></span><b class="effet">${signe(l.gain)}</b><input type="checkbox" class="inter"></label>`).join('')}</section>`).join('')}
        <section class="fer detail"><h2>Le compte du jour</h2><dl id="m-lignes"></dl></section>
      </div>
      <p class="centre"><button class="discret" id="m-zero">Remettre l'exemple de départ</button></p>`;

    let vise = e.loyaute, haut = e.loyaute, vit = 0, der = 0, film = null;
    const verdict = (l, v) => l >= 75 ? 'Prospère' : l >= 50 ? 'Stable' : l > v.agitee ? 'Fragile' : e.lieu === 'chateau' ? 'Appauvri' : l > v.revolte ? 'Agitée' : 'Risque de révolte';
    const afficher = (l, quand) => { $('#m-quand', z).textContent = quand; $('#m-val', z).textContent = Math.round(l); const t = verdict(l, R.VERSIONS[e.version]); $('#m-etat', z).textContent = t; $('.lecture', z).dataset.ton = l >= 50 ? 'bien' : l > R.VERSIONS[e.version].agitee ? 'moyen' : 'mal'; };

    const s = scene($('#mat', z), (l, h, d) => {
      const x = l * .3, y0 = h - 44, y1 = 26, Y = v => y0 - (y0 - y1) * v / 100, eh = Math.min(84, h * .28), et = D.etoffe(Math.min(l - x - 14, eh * 1.9), eh, d), sol = new Path2D(`M0 ${h}V${h - 20}Q${l * .22} ${h - 36} ${l * .5} ${h - 24}T${l} ${h - 26}V${h}Z`);
      return (c, t) => {
        const dt = Math.min(.04, t - der || .016); der = t;
        if (film) { const j = Math.min(film.j.length - 1, (t - film.t0) / 2.6 * (film.j.length - 1)), i = Math.floor(j); vise = haut = film.j[i]; vit = 0; if (film.i !== i) { film.i = i; afficher(film.j[i], `Jour ${i}`); } if (i === film.j.length - 1) { film = null; $('#m-jours', z).textContent = 'Revenir à aujourd\'hui'; } }
        else if (calme.matches) haut = vise; else { vit += ((vise - haut) * 90 - vit * 9) * dt; haut += vit * dt; }
        const v = R.VERSIONS[e.version], rep = R.repos(e);
        c.font = '700 13px "Alegreya Sans"'; c.textAlign = 'right'; c.textBaseline = 'middle';
        for (const g of [0, v.revolte, v.agitee, 50, 75, 100]) { const y = Y(g); c.fillStyle = g <= v.agitee && g ? '#e58a74' : '#b9c2c2'; c.fillRect(x - 11, y - .75, 11, 1.5); c.fillText(g, x - 17, y); }
        const gr = c.createLinearGradient(x - 4, 0, x + 4, 0); gr.addColorStop(0, '#8b6a47'); gr.addColorStop(.5, '#5d4129'); gr.addColorStop(1, '#2a1c12');
        c.fillStyle = gr; c.fillRect(x - 3.5, y1 - 12, 7, h - y1); c.fillStyle = '#d8a94e'; c.beginPath(); c.arc(x, y1 - 15, 6, 0, 7); c.fill();
        // Pointillé doré : le niveau où la loyauté va se figer.
        c.strokeStyle = '#e2b75c'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x + 4, Y(rep)); c.lineTo(l - 4, Y(rep)); c.stroke(); c.setLineDash([]);
        const force = Math.max(0, Math.min(1, (haut - 12) / 60));
        c.fillStyle = '#d8a94e'; c.beginPath(); c.arc(x, Y(haut), 5, 0, 7); c.fill();
        D.dessiner(c, et, x + 3, Y(haut) - 4 + Math.min(0, h - 12 - Y(haut) - eh), t, .45 + force * .8, (1 - force) * .5);
        // La neige au pied du mât : une étoffe trop basse finit dedans.
        const n = c.createLinearGradient(l * .55, 0, l, 0); n.addColorStop(0, '#dfe6e6'); n.addColorStop(1, 'rgb(223 230 230/0)'); c.fillStyle = n; c.fill(sol);
      };
    });

    function maj() {
      film = null; vise = e.loyaute; $('#m-jours', z).textContent = 'Faire passer 60 jours';
      const chateau = e.lieu === 'chateau', rep = R.repos(e), v = R.VERSIONS[e.version], som = R.somme(e);
      afficher(rep, 'Finira par se fixer à');
      $('#z-gouv', z).hidden = e.version !== 'ancienne';
      for (const l of R.LEVIERS) {
        const el = $(`[data-l="${l.id}"]`, z), val = e.leviers[l.id] || 0; el.hidden = chateau && !l.chateau;
        const i = $('.inter', el); if (i) i.checked = !!val;
        else { $('output', el).textContent = val; const g = R.gainDe(l, val); $('.effet', el).textContent = g ? signe(g) : '0'; $('[data-pas="-1"]', el).disabled = val <= (l.min || 0); $('[data-pas="1"]', el).disabled = val >= l.max; }
        el.classList.toggle('actif', !!val);
      }
      for (const g of $$('[data-g]', z)) g.hidden = !$$('.levier', g).some(x => !x.hidden);
      $('#m-lignes', z).innerHTML = R.lignes(e).map(l => `<div><dt>${l.nom}</dt><dd class="${l.gain < 0 ? 'moins' : ''}">${signe(l.gain)}</dd></div>`).join('') + `<div class="total"><dt>Total par jour, avant le retour vers 50</dt><dd class="${som < 0 ? 'moins' : ''}">${signe(som)}</dd></div>`;
      const j = R.jours(e, 90), bas = j.findIndex(x => x <= v.revolte), mieux = j.findIndex(x => x >= 75), m = rep < 100 && R.meilleur(e);
      const phrase = !chateau && bas > 0 ? `À ce rythme, la révolte devient possible au jour ${bas}.` : !chateau && bas === 0 ? 'La révolte est possible dès maintenant.' : rep >= 100 ? 'Rien à ajouter : ta ville va monter jusqu\'à 100.' : mieux > 0 ? `Elle atteindra 75 au jour ${mieux}.` : mieux === 0 && rep >= 75 ? 'Elle reste au-dessus de 75.' : 'Elle ne se révoltera pas, mais elle n\'atteindra pas 75.';
      $('#m-conseil', z).innerHTML = `<p>${chateau && rep >= 100 ? 'Rien à ajouter : ton château va monter jusqu\'à 100.' : chateau && mieux < 0 ? 'Un château ne se révolte pas, mais il n\'atteindra pas 75.' : phrase}</p>${m ? `<button class="action" data-m="${m.id}"><span>Meilleur geste : ${m.nom}</span><b>${signe(m.gain, 1)}</b></button>` : ''}`;
      const b = $('[data-m]', z); if (b) b.addEventListener('click', () => { if (m.id === 'securite') { e.securite = 100; const c = $('[name=securite]', z); c.value = 100; c.previousElementSibling.textContent = 100; } else e.leviers[m.id] = m.val; maj(); $('[data-m]', z)?.focus({ preventScroll: true }); });
      garder(); if (calme.matches) lancer();
    }
    z.oninput = ev => {
      const t = ev.target; if (t.type === 'range') { e[t.name] = +t.value; t.previousElementSibling.textContent = t.value; }
      else if (t.type === 'radio') e[t.name] = t.value;
      else if (t.type === 'checkbox') e.leviers[t.closest('.levier').dataset.l] = t.checked ? 1 : 0; else return;
      maj();
    };
    for (const b of $$('[data-pas]', z)) b.addEventListener('click', () => { const l = R.LEVIERS.find(x => x.id === b.closest('.levier').dataset.l); e.leviers[l.id] = Math.max(l.min || 0, Math.min(l.max, (e.leviers[l.id] || 0) + +b.dataset.pas)); maj(); });
    $('#m-jours', z).addEventListener('click', ev => {
      if (film || ev.currentTarget.textContent.startsWith('Revenir')) return maj();
      const j = R.jours(e, 60);
      if (calme.matches) { vise = j[60]; afficher(j[60], 'Jour 60'); ev.currentTarget.textContent = 'Revenir à aujourd\'hui'; return lancer(); }
      film = { j, t0: performance.now() / 1000, i: -1 }; ev.currentTarget.textContent = 'Arrêter'; lancer();
    });
    $('#m-zero', z).addEventListener('click', () => { E.calcul = DEPART(); garder(); calculer(z); $('.mat', z).scrollIntoView({ block: 'center' }); });
    maj();
  }

  /* Comprendre */
  function comprendre(z) {
    const v = E.calcul.version, V = R.VERSIONS[v], P = C.paliers.map(p => ({ ...p, min: typeof p.min === 'string' ? V[p.min] : p.min }));
    z.innerHTML = `<article class="velin"><div class="tete"><h2>Ce que change chaque palier</h2><p class="compte">Version ${V.nom}</p></div>
        <ol class="paliers">${P.map((p, i) => `<li style="--h:${(i ? P[i - 1].min : 100) - p.min}"><b>${p.min}</b><div><h3>${p.nom}</h3><p>${p.t}</p></div></li>`).join('')}</ol>
        <p class="note">Avant la version 1.5.4, l'agitation commençait à 25 et la révolte à 15. Tu peux changer de version dans « Calculer ».</p></article>
      <article class="velin"><div class="tete"><h2>Ce que le jeu n'explique pas</h2></div>${C.savoirs.map(s => `<section class="savoir"><h3>${s.t}</h3><p>${s.d}</p>${fiab(s.f)}</section>`).join('')}</article>
      <section class="fer sources"><h2>D'où viennent ces informations</h2><p>« Recoupé » : plusieurs sources disent la même chose. « Une seule source » : probable, mais à confirmer en jouant. Rien n'a encore été essayé sur Xbox par nos soins.</p><p>Les noms des lois et des atouts sont donnés en anglais entre parenthèses, car la traduction dans ton jeu peut être un peu différente.</p><ul>${C.sources.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></section>`;
  }

  /* ---------- Navigation ---------- */
  let ici = null;
  function afficherPage(ou) {
    if (ou === ici) return; const premier = ici === null; ici = ou;
    const f = () => { page.oninput = null; (ou === 'loyaute' ? chapitre : accueil)(); scrollTo(0, 0); };
    if (!premier && document.startViewTransition && !calme.matches) document.startViewTransition(f); else f();
    if (!premier) page.focus({ preventScroll: true });
  }
  const lire = () => location.hash.slice(1) === 'loyaute' ? 'loyaute' : '';
  addEventListener('hashchange', () => afficherPage(lire()));
  document.addEventListener('click', ev => { const a = ev.target.closest('[data-aller]'); if (!a) return; ev.preventDefault(); const ou = a.dataset.aller; try { history.pushState(null, '', ou ? '#' + ou : location.pathname + location.search); } catch { /* page intégrée ailleurs */ } afficherPage(ou); });
  addEventListener('popstate', () => afficherPage(lire()));
  document.fonts.ready.then(lancer);
  afficherPage(lire());
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.APERCU) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
