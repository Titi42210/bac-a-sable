(function () {
  const C = window.CONTENU, CH = window.CHAPITRES, R = window.Regles, D = window.Drapeau, page = document.getElementById('page');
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
  let E = { faits: {}, plans: {}, onglets: {}, dernier: '', outils: {}, calcul: DEPART() };
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s) E = { ...E, ...s, calcul: { ...DEPART(), ...s.calcul } }; } catch { /* première visite ou stockage bloqué */ }
  const VERSION = 6; // le même numéro que CACHE dans sw.js ; changer aussi la date dans contenu.js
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
  const bilan = c => [c.plans.reduce((n, p) => n + faits(p), 0), c.plans.reduce((n, p) => n + total(p), 0)];
  const pluriel = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
  function accueil() {
    // La bannière déroulée est le dernier chapitre ouvert, sinon la loyauté.
    const un = CH.find(c => c.id === E.dernier) || CH.find(c => c.id === 'loyaute'), [f, t] = bilan(un);
    page.className = 'accueil';
    page.innerHTML = `
      <header class="tableau">
        <div class="peinture"><img src="images/cavalier.webp" alt="Un cavalier regarde une ville au loin, dans la steppe enneigée." width="832" height="1120"><canvas id="etendard" aria-hidden="true"></canvas></div>
        <div class="enseigne"><h1>Oriflamme</h1><p>Le guide de campagne pour Bannerlord, à la manette.</p></div>
      </header>
      <section class="envies" aria-labelledby="t-envies">
        <h2 id="t-envies">Je veux…</h2>
        <label class="cherche"><span class="invisible">Chercher dans le guide</span><input type="search" id="q" placeholder="Chercher : or, siège, navire…" autocomplete="off" enterkeyhint="search"></label>
        <div id="trouve" aria-live="polite"></div>
        <ul id="rouleaux">
          <li class="etoffe deroulee ${un.teinte}"><a href="#${un.id}" data-aller="${un.id}"><span class="hampe"></span>
            <span class="pan"><strong>${un.titre}</strong><span>${un.texte}</span><span class="suite">${f ? `Reprendre, ${pluriel(f, 'étape')} sur ${t}` : 'Ouvrir le chapitre'}</span></span></a></li>
          ${CH.filter(c => c !== un).map(c => { const [n, m] = bilan(c); return `
          <li class="etoffe ${c.teinte}"><div class="barre"><a class="hampe" href="#${c.id}" data-aller="${c.id}"><span>${c.titre}</span>${n ? `<small>${n}/${m}</small>` : ''}</a><button aria-expanded="false" aria-label="Aperçu : ${c.titre}"></button></div>
            <div class="chute"><div><a class="pan" href="#${c.id}" data-aller="${c.id}"><span>${c.texte}</span><span class="suite">Ouvrir le chapitre</span></a></div></div></li>`; }).join('')}
        </ul>
        <a class="aide-lien" href="#aide" data-aller="aide">Comment utiliser l'appli</a>
      </section>
      <footer>Guide non officiel, fait par un fan. Aucun lien avec TaleWorlds Entertainment.<br>Version ${VERSION}, mise à jour le ${C.verifie}.</footer>`;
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
      const li = b.closest('.etoffe'), o = li.classList.toggle('ouverte'); b.setAttribute('aria-expanded', o);
    });
    $('#q').addEventListener('input', chercher);
  }

  /* Recherche dans tous les plans et tous les savoirs, sans tenir compte des accents. */
  const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’']/g, ' ').toLowerCase();
  const INDEX = CH.flatMap(c => [
    ...c.plans.flatMap(p => p.etapes.map(x => ({ c, o: 'agir', p: p.id, cle: p.id + '/' + x.id, t: x.t, d: x.d, m: x.m, ou: p.nom }))),
    ...c.savoirs.map((x, i) => ({ c, o: 'comprendre', cle: 's' + i, t: x.t, d: x.d, ou: 'À savoir' }))]).map(x => ({ ...x, pt: plat(x.t), pd: plat(x.t + ' ' + x.d + ' ' + (x.m || []).join(' ').replace(/<[^>]+>/g, '') + ' ' + x.c.titre + ' ' + x.c.nom) }));
  function chercher(ev) {
    const q = plat(ev.target.value.trim()), z = $('#trouve'), mots = q.split(/\s+/).filter(Boolean).map(m => m.length > 4 ? m.replace(/[sx]$/, '') : m);
    $('#rouleaux').hidden = q.length > 1;
    if (q.length < 2) { z.textContent = ''; return; }
    // Un mot court doit être entier : « or » ne trouve pas « fort ».
    const dans = (t, m) => m.length < 4 ? new RegExp('(^|[^a-z0-9])' + m.replace(/[^a-z0-9]/g, '\\$&') + '($|[^a-z0-9])').test(t) : t.includes(m);
    const r = INDEX.filter(x => mots.every(m => dans(x.pd, m))).sort((a, b) => mots.every(m => dans(b.pt, m)) - mots.every(m => dans(a.pt, m)));
    z.innerHTML = r.length ? `<p class="note">${pluriel(r.length, 'réponse')}</p><ul>${r.slice(0, 30).map(x => `<li><button data-i="${INDEX.indexOf(x)}"><b>${x.t}</b><span>${x.c.nom}, ${x.ou}</span></button></li>`).join('')}</ul>` : '<p>Rien trouvé. Essaie un mot plus simple, comme « moral » ou « navire ».</p>';
    for (const b of $$('button', z)) b.addEventListener('click', () => {
      const x = INDEX[b.dataset.i]; E.onglets[x.c.id] = x.o; if (x.p) E.plans[x.c.id] = x.p; aller(x.c.id);
      const montre = () => { const e = $(`[data-cle="${x.cle}"]`); if (!e) return; e.scrollIntoView({ block: 'center' }); e.classList.add('vise'); };
      requestAnimationFrame(() => setTimeout(montre, 60));
    });
  }

  /* ---------- Un chapitre ---------- */
  let K = null; // chapitre affiché
  const onglets = c => [['agir', 'Agir'], ...(c.outil ? [['calculer', 'Calculer']] : []), ['comprendre', 'Comprendre']];
  const FIAB = ['Conseil de jeu', 'Une seule source', 'Recoupé'];
  const fiab = f => `<span class="fiab f${f}">${FIAB[f]}</span>`;
  function chapitre(c) {
    K = c; E.dernier = c.id; garder();
    const O = onglets(c);
    page.className = 'chapitre';
    page.innerHTML = `
      <header class="vue"><img src="images/${c.image}.webp" alt="" width="1216" height="600"><a class="retour" href="#" data-aller="">Accueil</a><a class="secours" href="#aide" data-aller="aide" aria-label="Comment utiliser l'appli">?</a><h1>${c.nom}</h1></header>
      <div class="onglets" style="--n:${O.length}" role="tablist" aria-label="Parties du chapitre"><i class="curseur" aria-hidden="true"></i>${O.map(([k, n]) => `<button role="tab" id="o-${k}" data-o="${k}" aria-controls="panneau">${n}</button>`).join('')}</div>
      <div id="panneau" role="tabpanel"></div>`;
    const tabs = $$('[role=tab]');
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => montrer(b.dataset.o));
      b.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; const n = tabs[(i + s + tabs.length) % tabs.length]; n.focus(); montrer(n.dataset.o); });
    });
    montrer(O.some(x => x[0] === E.onglets[c.id]) ? E.onglets[c.id] : 'agir', true);
  }
  function montrer(k, premier) {
    finVisite();
    const O = onglets(K), avant = O.findIndex(x => x[0] === E.onglets[K.id]), apres = O.findIndex(x => x[0] === k), z = $('#panneau');
    E.onglets[K.id] = k; garder(); z.oninput = null;
    for (const b of $$('[role=tab]')) { const o = b.dataset.o === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; }
    $('.onglets').style.setProperty('--i', apres); z.setAttribute('aria-labelledby', 'o-' + k);
    ({ agir, comprendre, calculer: x => outil(x, K.outil) })[k](z);
    if (!premier) {
      const y = $('.onglets').offsetTop; if (scrollY > y) scrollTo(0, y);
      if (!calme.matches && avant !== apres) z.animate({ opacity: [0, 1], transform: [`translateX(${apres > avant ? 36 : -36}px)`, 'none'] }, { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
  }

  /* Agir : trois plans, un sceau de cire par étape. */
  function agir(z) {
    const p = K.plans.find(x => x.id === E.plans[K.id]) || K.plans[0];
    z.innerHTML = `
      <div class="choix" role="group" aria-label="Ma situation"${K.plans.length < 2 ? ' hidden' : ''}>${K.plans.map(x => `<button data-plan="${x.id}" aria-pressed="${x === p}">${x.nom}</button>`).join('')}</div>
      <article class="velin"><div class="tete"><h2>${p.but}</h2><p class="compte" aria-live="polite"></p></div>
        <ol class="etapes">${p.etapes.map((s, i) => { const k = p.id + '/' + s.id; return `
          <li data-cle="${k}" class="${E.faits[k] ? 'fait' : ''}"><button class="sceau" data-k="${k}" aria-pressed="${!!E.faits[k]}" aria-label="Étape ${i + 1} : ${s.t}"><span class="num">${i + 1}</span><svg viewBox="0 0 100 100" aria-hidden="true"><path class="cire" d="M50 3C63 1 71 9 80 14C92 19 95 30 95 42C99 54 97 66 89 75C84 88 71 93 59 95C47 99 34 97 25 89C12 84 6 73 5 60C1 48 4 35 11 26C16 13 27 7 38 6C42 4 46 3 50 3Z"/><circle class="creux" cx="50" cy="50" r="33"/><path class="flamme" transform="translate(24 23) scale(.52)" d="${D.FLAMME}"/></svg></button>
            <div><h3>${s.t}</h3><p class="gain">${s.gain}</p><p>${s.d}</p>${s.m ? `<details class="pas" open><summary>Dans le jeu, geste par geste</summary><ol>${s.m.map(x => `<li>${x}</li>`).join('')}</ol></details>` : ''}${fiab(s.f)}</div></li>`; }).join('')}</ol></article>`;
    const compter = () => { const n = faits(p); $('.compte', z).textContent = n === total(p) ? 'Plan terminé' : `${n} sur ${total(p)}`; };
    compter();
    for (const b of $$('[data-plan]', z)) b.addEventListener('click', () => { E.plans[K.id] = b.dataset.plan; garder(); agir(z); $(`[data-plan="${b.dataset.plan}"]`, z).focus({ preventScroll: true }); if (!calme.matches) $('.velin', z).animate({ transform: ['translateY(18px)', 'none'], opacity: [0, 1] }, { duration: 320, easing: 'cubic-bezier(.22,.8,.2,1)' }); });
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

  /* ---------- Outils : une phrase d'explication, une démonstration, puis l'outil ---------- */
  function outil(z, nom) {
    const o = window.Outils[nom];
    z.innerHTML = `<div class="intro"><p>${o.but}</p><button class="action" id="demo">Voir la démonstration</button></div><div id="outil"></div>`;
    const zone = $('#outil', z);
    nom === 'loyaute' ? calculer(zone) : o.dessiner(zone, E.outils[nom] = { ...o.depart(), ...E.outils[nom] }, garder, { REBOND, calme, $, $$ });
    $('#demo', z).addEventListener('click', () => visiter(o.visite));
  }

  /* Démonstration : on éclaire un endroit à la fois, avec une phrase. */
  let visite = null;
  function finVisite(rendre) {
    if (!visite) return; removeEventListener('resize', visite.placer); removeEventListener('scroll', visite.placer); removeEventListener('keydown', visite.touche);
    visite.lueur.remove(); visite.bulle.remove(); document.body.classList.remove('en-visite'); visite = null;
    if (rendre) $('#demo')?.focus();
  }
  function visiter(pas) {
    finVisite(); let i = 0, el = null; const lueur = document.createElement('div'), bulle = document.createElement('div');
    lueur.className = 'lueur'; bulle.className = 'bulle velin'; bulle.setAttribute('role', 'dialog'); bulle.setAttribute('aria-label', 'Démonstration');
    document.body.append(lueur, bulle); document.body.classList.add('en-visite');
    const placer = () => { const r = el.getBoundingClientRect(); lueur.style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`; };
    const touche = e => { if (e.key === 'Escape') finVisite(true); };
    const aller = n => {
      i = n; el = $(pas[i][0]);
      bulle.innerHTML = `<p class="compte">${i + 1} sur ${pas.length}</p><p aria-live="polite">${pas[i][1]}</p><div class="suivant">${i ? '<button class="action" data-n="-1">Retour</button>' : '<button class="discret" data-n="0">Fermer</button>'}<button class="action rouge" data-n="1">${i === pas.length - 1 ? 'J\'ai compris' : 'Suivant'}</button></div>`;
      // La zone éclairée se place au-dessus de la bulle.
      const r = el.getBoundingClientRect(), libre = innerHeight - bulle.offsetHeight - 24;
      scrollTo({ top: scrollY + r.top - Math.max(66, (libre - r.height) / 2), behavior: calme.matches ? 'auto' : 'smooth' }); placer();
      for (const b of bulle.querySelectorAll('button')) b.addEventListener('click', () => { const n = +b.dataset.n; if (!n || i + n >= pas.length) finVisite(true); else aller(i + n); });
      bulle.querySelector('[data-n="1"]').focus({ preventScroll: true });
    };
    visite = { lueur, bulle, placer, touche }; addEventListener('resize', placer); addEventListener('scroll', placer, { passive: true }); addEventListener('keydown', touche);
    aller(0);
  }

  /* Loyauté : la hauteur de l'étoffe sur le mât est la loyauté. */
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
    $('#m-zero', z).addEventListener('click', () => { E.calcul = DEPART(); garder(); z.oninput = null; calculer(z); $('.mat', z).scrollIntoView({ block: 'center' }); });
    maj();
  }

  /* Comprendre */
  function paliers() {
    const V = R.VERSIONS[E.calcul.version], P = C.paliers.map(p => ({ ...p, min: typeof p.min === 'string' ? V[p.min] : p.min }));
    return `<article class="velin"><div class="tete"><h2>Ce que change chaque palier</h2><p class="compte">Version ${V.nom}</p></div>
        <ol class="paliers">${P.map((p, i) => `<li style="--h:${(i ? P[i - 1].min : 100) - p.min}"><b>${p.min}</b><div><h3>${p.nom}</h3><p>${p.t}</p></div></li>`).join('')}</ol>
        <p class="note">Avant la version 1.5.4, l'agitation commençait à 25 et la révolte à 15. Tu peux changer de version dans « Calculer ».</p></article>`;
  }
  function comprendre(z) {
    z.innerHTML = `${K.paliers ? paliers() : ''}
      <article class="velin"><div class="tete"><h2>Ce que le jeu n'explique pas</h2></div>${K.savoirs.map((s, i) => `<section class="savoir" data-cle="s${i}"><h3>${s.t}</h3><p>${s.d}</p>${fiab(s.f)}</section>`).join('')}</article>
      <section class="fer sources"><h2>D'où viennent ces informations</h2><p>Chiffres relevés pour la version 1.5.7 et War Sails 1.3.7. Si ton jeu est plus ancien, certains peuvent changer. Rien n'a encore été essayé sur Xbox par nos soins.</p><p>Les noms français viennent d'une base de données du jeu en version 1.5.7. Si tu lis un mot différent sur ta Xbox, c'est ton jeu qui a raison.</p><ul>${K.sources.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></section>`;
  }

  /* ---------- Comment utiliser l'appli ---------- */
  function aide() {
    page.className = 'aide';
    const outils = CH.filter(c => c.outil);
    page.innerHTML = `
      <header class="titre"><a class="retour" href="#" data-aller="">Accueil</a><h1>Comment utiliser l'appli</h1></header>
      <div class="corps">
      <article class="velin"><div class="tete"><h2>En quatre gestes</h2></div><ol class="gestes">
        <li><b>1</b><div><h3>Choisis ce que tu veux réussir</h3><p>Sur l'accueil, touche une bannière pour ouvrir son chapitre. La petite flèche la déroule pour voir ce qu'il y a dedans.</p></div></li>
        <li><b>2</b><div><h3>Suis un plan dans « Agir »</h3><p>Choisis ta situation, puis fais les étapes dans l'ordre. Touche le numéro quand c'est fait : un sceau de cire se pose. Touche-le encore pour l'enlever.</p></div></li>
        <li><b>3</b><div><h3>Teste tes idées dans « Calculer »</h3><p>Recopie les chiffres que tu vois dans le jeu. L'outil te dit ce qui va se passer. Rien ne change dans ta partie, tu peux tout essayer.</p></div></li>
        <li><b>4</b><div><h3>Va plus loin dans « Comprendre »</h3><p>Tu y trouves les règles cachées, et l'origine de chaque information.</p></div></li></ol></article>
      <section class="fer"><h2>Les quatre outils</h2><ul class="outils">${outils.map(c => `<li><h3>${window.Outils[c.outil].nom}</h3><p>${window.Outils[c.outil].but}</p><button class="action" data-demo="${c.id}">Voir la démonstration</button></li>`).join('')}</ul></section>
      <article class="velin"><div class="tete"><h2>Puis-je croire ce qui est écrit ?</h2></div>
        <p class="legende">${fiab(2)} Plusieurs sources disent la même chose.</p><p class="legende">${fiab(1)} Probable, mais à confirmer en jouant.</p><p class="legende">${fiab(0)} Un conseil pour mieux jouer, pas une règle du jeu.</p></article>
      <section class="fer"><h2>L'installer sur le téléphone</h2><h3>Android, avec Chrome</h3><p>Ouvre le menu à trois points, puis « Ajouter à l'écran d'accueil ».</p><h3>iPhone, avec Safari</h3><p>Touche le bouton de partage, puis « Sur l'écran d'accueil ».</p><p>Après la première visite, le guide s'ouvre aussi sans internet. Tes sceaux restent sur cet appareil : ils ne passent pas d'un téléphone à un autre.</p><h3>Les mises à jour</h3><p>L'appli se met à jour toute seule quand tu l'ouvres avec internet. Si une nouveauté manque, ferme-la complètement et rouvre-la. Tu as la version ${VERSION}.</p></section>
      <article class="velin"><div class="tete"><h2>Les mots du jeu</h2><p class="compte">Pour ceux qui ne jouent pas</p></div><dl class="mots">${[
        ['Le but du jeu', 'Tu commences seul avec un cheval, dans un monde médiéval imaginaire. Tu recrutes une troupe, tu gagnes de l\'argent et des batailles, et tu peux finir roi.'],
        ['Clan', 'Ta famille et tes compagnons. Plus il est connu, plus il peut avoir d\'hommes et de terres.'],
        ['Renommée', 'La célébrité de ton clan. Elle fait monter son rang.'],
        ['Fief', 'Une ville ou un château qui t\'appartient, avec ses villages.'],
        ['Loyauté', 'De 0 à 100, l\'envie des habitants de rester avec toi. Trop basse, la ville se révolte et tu la perds.'],
        ['Sécurité', 'De 0 à 100, le calme dans la ville. Elle aide la loyauté.'],
        ['Prospérité', 'La richesse d\'une ville. Plus elle est haute, plus elle rapporte d\'impôts.'],
        ['Gouverneur', 'La personne de ton clan qui dirige une ville à ta place. Ses talents donnent des bonus.'],
        ['Notable', 'Un habitant important : marchand, artisan, chef de village. S\'il t\'apprécie, il t\'aide et te fournit des soldats.'],
        ['Influence', 'La monnaie de la politique. Elle sert à voter des lois et à appeler des armées.'],
        ['Vassal', 'Un seigneur qui sert un roi et reçoit des terres.'],
        ['Atout', 'Un bonus à choisir quand une compétence atteint certains niveaux.'],
        ['Compagnon', 'Un héros que tu engages à la taverne. Il se bat avec toi, dirige une ville ou mène une caravane.'],
        ['Moral', 'L\'envie de se battre de tes soldats. Trop bas, ils désertent ou s\'enfuient.'],
        ['Point de concentration', 'Un point à placer dans une compétence pour l\'apprendre plus vite et monter plus haut.'],
        ['Denier', 'L\'argent du jeu.']].map(([m, d]) => `<div><dt>${m}</dt><dd>${d}</dd></div>`).join('')}</dl></article></div>`;
    for (const b of $$('[data-demo]')) b.addEventListener('click', () => { const c = CH.find(x => x.id === b.dataset.demo); E.onglets[c.id] = 'calculer'; aller(c.id); setTimeout(() => $('#demo')?.click(), calme.matches ? 30 : 450); });
  }

  /* ---------- Navigation ---------- */
  let ici = null;
  function afficherPage(ou) {
    if (ou === ici) return; const premier = ici === null; ici = ou;
    const f = () => { page.oninput = null; finVisite(); const c = CH.find(x => x.id === ou); c ? chapitre(c) : ou === 'aide' ? aide() : accueil(); scrollTo(0, 0); };
    if (!premier && document.startViewTransition && !calme.matches) document.startViewTransition(f); else f();
    if (!premier) page.focus({ preventScroll: true });
  }
  const lire = () => { const h = location.hash.slice(1); return h === 'aide' || CH.some(c => c.id === h) ? h : ''; };
  function aller(ou) { try { history.pushState(null, '', ou ? '#' + ou : location.pathname + location.search); } catch { /* page intégrée ailleurs */ } afficherPage(ou); }
  addEventListener('hashchange', () => afficherPage(lire()));
  document.addEventListener('click', ev => { const a = ev.target.closest('[data-aller]'); if (!a) return; ev.preventDefault(); aller(a.dataset.aller); });
  addEventListener('popstate', () => afficherPage(lire()));
  document.fonts.ready.then(lancer);
  afficherPage(lire());
  // Mise à jour : l'appli cherche une nouvelle version à l'ouverture et à chaque retour dessus, puis se recharge seule.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.APERCU) {
    const sw = navigator.serviceWorker; let recharge = !sw.controller;
    sw.addEventListener('controllerchange', () => { if (recharge) { recharge = false; return; } recharge = true; location.reload(); });
    sw.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
  }
})();
