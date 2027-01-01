// Menus, commandes, sauvegarde et boucle du jeu.
import { Partie, robot, LARG } from './sim.js';
import { DIFFICULTES, gainDiff, NIVEAUX, MONDES, AMELIOS, BONUS, BOSS, ARMES, prix } from './niveaux.js';
import { Rendu } from './rendu.js';
import { Son } from './son.js';
import { ecris, lis, fusionne, resume } from './transfert.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], CLE = 'cobalt-sauvegarde';
let S = { or: 0, am: {}, et: {}, rec: 0, son: true, aide: 0, armes: ['fusil'], dep: 'fusil', diff: 1 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch {}
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const son = new Son(); son.actif = S.son;
const suivant = () => { for (const n of NIVEAUX) if (!S.et[n.n]) return n.n; return 40; };
const ouvert = n => n === 1 || !!S.et[n - 1] || !!S.et[n];
await Promise.all([document.fonts.load('700 40px "Barlow Condensed"', '+1×'), document.fonts.load('600 20px "Barlow Condensed"')]).catch(() => {});
const jauge = v => $('#charge i').style.transform = `scaleX(${v})`;
let R; try { R = new Rendu($('#scene'), $('#flottants')); await R.prepare(jauge); } catch (e) { $('#charge').innerHTML = '<p class="erreur">Le jeu n’a pas pu se charger. Vérifie ta connexion, puis recharge la page.</p>'; throw e; }

let P, demo = true, pause = false, ecran = 'accueil', fini = 0, lent = 0, mondeVu = Math.floor((suivant() - 1) / 10), onglet = mondeVu;
function montre(id) { ecran = id; $$('.ecran').forEach(e => e.hidden = e.id !== id); $('#hud').hidden = demo; document.body.classList.toggle('en-jeu', !id); R.accueil = demo; R.menace = id === 'difficulte' ? S.diff : 0; if (id === 'difficulte' && !demo) R.accueil = 1; glisse(); const f = id && $('#' + id + ' .principal'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
function lanceDemo() { demo = true; R.vide(); R.monde(mondeVu); P = new Partie({ niveau: mondeVu * 10 + 8, diff: 1 }); fini = 0; }
function joue(o) {
  son.demarre(); demo = false; pause = false; fini = 0; R.vide(); const m = o.infini ? 0 : NIVEAUX[o.niveau - 1].monde; if (!o.infini) mondeVu = m; R.monde(m); P = new Partie({ ...o, am: S.am, arme: S.dep, mult: S.diff }); P.o = o; son.m = m; son.mode = 'jeu'; montre(null); $('#boss').hidden = true; montreArme(S.dep, 1);
  if (o.infini) annonce('Vague 1', 'Tiens le plus longtemps possible'); else annonce(NIVEAUX[o.niveau - 1].nom, NIVEAUX[o.niveau - 1].conseil, 3400);
  $('#geste').hidden = S.aide > 1; if (S.aide < 2) { S.aide++; garde(); setTimeout(() => $('#geste').hidden = true, 3800); }
}
// Un seul repère coloré glisse d'un choix à l'autre, au lieu de s'éteindre et se rallumer
function glisse() { requestAnimationFrame(() => { for (const c of $$('#mondes,#volets,#diffs')) { const a = c.querySelector('[aria-selected=true],[aria-pressed=true]'); let r = c.querySelector('.repere'); if (!c.offsetParent) continue; if (!r) { r = document.createElement('i'); r.className = 'repere'; c.prepend(r); } r.style.opacity = a ? 1 : 0; if (a) { const v = r.dataset.x; r.style.cssText += `;width:${a.offsetWidth}px;height:${a.offsetHeight}px;transform:translate(${a.offsetLeft}px,${a.offsetTop}px)`; if (c.dataset.av && !v) r.animate([{ transform: c.dataset.av }, { transform: r.style.transform }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' }); r.dataset.x = 1; c.dataset.av = r.style.transform; } } }); }
function roule(e, v, suf = '') { const d = +(e.dataset.v ?? v), t0 = performance.now(); e.dataset.v = v; const p = t => { const f = Math.min(1, (t - t0) / 520), q = 1 - (1 - f) ** 3; e.textContent = Math.round(d + (v - d) * q) + suf; if (f < 1 && +e.dataset.v === v) requestAnimationFrame(p); }; d === v ? e.textContent = v + suf : requestAnimationFrame(p); }
const GV = matchMedia('(pointer:coarse)').matches ? 'Glisse vers le haut pour accélérer, vers le bas pour freiner' : 'Flèche haut pour accélérer, flèche bas pour freiner'; // rappel des commandes de vitesse
let tA; function annonce(a, b = '', d = 2300) { $('#annonce b').textContent = a; $('#annonce span').textContent = b; const e = $('#annonce'); e.classList.remove('vu'); void e.offsetWidth; e.classList.add('vu'); clearTimeout(tA); tA = setTimeout(() => e.classList.remove('vu'), d); }

function montreArme(a, r, d) { const e = $('#arme'); const pose = () => { $('#arme img').src = `armes/${a}.webp`; $('#armeNom').textContent = ARMES[a].nom; $('#armeRang').textContent = `Rang ${r}`; e.classList.remove('neuf'); void e.offsetWidth; e.classList.add('neuf'); };
  if (!d || matchMedia('(prefers-reduced-motion:reduce)').matches) return pose(); // l'arme quitte sa caisse et vole jusqu'à sa place
  const i = new Image(), b = $('#arme img').getBoundingClientRect(), [x, y] = R.ecran(d.x, 1.6, d.z), cx = b.left + b.width / 2, cy = b.top + b.height / 2; i.src = `armes/${a}.webp`; i.className = 'vol'; i.style.width = b.width + 'px'; $('#hud').append(i); const k = (X, Y, s, ro) => ({ transform: `translate(${X}px,${Y}px) translate(-50%,-50%) scale(${s}) rotate(${ro}deg)` });
  i.animate([{ ...k(x, y, .5, 0), easing: 'cubic-bezier(.3,1.6,.5,1)' }, { ...k(x, y - 46, 2.1, -8), offset: .42, easing: 'cubic-bezier(.5,0,.7,.4)' }, k(cx, cy, 1, 0)], { duration: 780 }).finished.then(() => { i.remove(); pose(); }, () => i.remove()); }
// --- Écrans
function accueil() {
  const n = suivant(), L = NIVEAUX[n - 1], tot = Object.values(S.et).reduce((a, b) => a + b, 0), tout = Object.keys(S.et).length >= 40; son.mode = 'menu'; son.m = mondeVu; if (!demo) { mondeVu = L.monde; lanceDemo(); }
  $('#continuer b').textContent = tout ? 'Rejouer le final' : `Jouer le niveau ${n}`; $('#continuer span').textContent = L.nom; $('#continuer').onclick = () => joue({ niveau: n });
  $('#aDiff').textContent = `Difficulté : ${nomDiff()}`; $('#infini span').textContent = S.rec ? `Record : vague ${S.rec}` : 'Des vagues sans fin'; $('#aNiveaux span').textContent = `${tot} étoiles sur 120`; $('#aArsenal span').textContent = `${S.or} pièces`; $('#aArsenal').classList.toggle('dispo', Object.keys(AMELIOS).some(k => (S.am[k] || 0) < AMELIOS[k].max && prix(S.am[k] || 0) <= S.or)); montre('accueil');
}
function niveaux() {
  $('#mondes').innerHTML = MONDES.map((m, i) => `<button role="tab" aria-selected="${i === onglet}" data-m="${i}">${m.nom}</button>`).join('');
  $('#mondeSous').textContent = MONDES[onglet].sous; mondeVu = onglet; R.monde(onglet); son.m = onglet;
  $('#liste').innerHTML = NIVEAUX.filter(n => n.monde === onglet).map(n => `<button class="niv${n.boss ? ' boss' : ''}" data-n="${n.n}" ${ouvert(n.n) ? '' : 'disabled'}><b>${n.n}</b><span>${n.nom}</span><i aria-label="${S.et[n.n] || 0} étoiles sur 3">${ouvert(n.n) ? [1, 2, 3].map(k => `<em class="${(S.et[n.n] || 0) >= k ? 'oui' : ''}">★</em>`).join('') : 'Verrouillé'}</i></button>`).join('');
  $$('#mondes button').forEach(b => b.onclick = () => { son.joue('clic'); onglet = +b.dataset.m; niveaux(); }); $$('#liste button').forEach(b => b.onclick = () => joue({ niveau: +b.dataset.n })); montre('niveaux');
}
let retourArsenal = accueil;
const nomDiff = () => DIFFICULTES.find(d => d.mult === S.diff)?.nom || `Sur mesure, ${Math.round(S.diff * 100)} %`;
let retourDiff = accueil;
function difficulte() {
  $('#diffs').innerHTML = DIFFICULTES.map(d => `<button class="ar di" data-m="${d.mult}"><span><b>${d.nom}</b><small>${d.mot}</small></span></button>`).join('');
  const maj = () => { R.menace = S.diff; glisse(); $('#diffVal').textContent = `${Math.round(S.diff * 100)} %`; $('#diffOr').textContent = `Pièces gagnées : ${Math.round(gainDiff(S.diff) * 100)} %`; $$('#diffs button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === S.diff)); };
  $('#curseur').value = Math.round(S.diff * 100); $('#curseur').oninput = e => { S.diff = e.target.value / 100; garde(); maj(); }; $$('#diffs button').forEach(b => b.onclick = () => { S.diff = +b.dataset.m; $('#curseur').value = S.diff * 100; garde(); maj(); }); maj(); montre('difficulte');
}
// Transférer sa partie : envoyer par QR code ou lien, recevoir en ouvrant le lien ou en le collant
function transfert(recu) {
  $('#trEnvoi').hidden = !!recu; $('#trRecu').hidden = !recu; $('#trErr').textContent = ''; $('#trCode').value = '';
  if (recu) {
    $('#trTitre').textContent = 'Partie reçue'; $('#trLa').textContent = resume(recu); $('#trMoi').textContent = resume(S);
    $('#trOui').onclick = () => { S = fusionne(S, recu); garde(); window.__cobalt.S = S; son.joue('gagne'); mondeVu = onglet = Math.floor((suivant() - 1) / 10); lanceDemo(); accueil(); };
  } else {
    const lien = location.origin + location.pathname + '#partie=' + ecris(S); $('#trTitre').textContent = 'Transférer ma partie'; $('#trIci').textContent = 'Ta partie : ' + resume(S) + '.';
    $('#qr').hidden = typeof qrcode !== 'function'; if (!$('#qr').hidden) { const q = qrcode(0, 'M'); q.addData(lien); q.make(); $('#qr').innerHTML = `<img alt="QR code du lien de ta partie" src="${q.createDataURL(6, 12)}">`; }
    const b = $('#trCopie'); b.textContent = 'Copier le lien'; b.onclick = async () => { try { await navigator.clipboard.writeText(lien); b.textContent = 'Lien copié'; } catch { $('#trCode').value = lien; $('#trCode').select(); $('#trErr').textContent = 'Copie impossible ici. Le lien est sélectionné ci-dessous : copie-le à la main.'; } };
    $('#trPartage').hidden = !navigator.share; $('#trPartage').onclick = () => navigator.share({ title: 'Ma partie Escouade Cobalt', url: lien }).catch(() => {});
    $('#trCode').oninput = e => { const v = e.target.value.trim(), r = v && lis(v); if (r) transfert(r); else $('#trErr').textContent = v ? 'Ce lien ne contient pas de partie complète. Recopie-le en entier.' : ''; };
  }
  montre('transfert');
}
$('#aTransfert').onclick = () => transfert(); $$('#transfert .retour').forEach(b => b.onclick = accueil);
addEventListener('hashchange', () => { if (location.hash.startsWith('#partie=')) location.reload(); });
let volet = 'amelios';
function arsenal() {
  roule($('#bourse'), S.or, ' pièces'); $('#amelios').hidden = volet !== 'amelios'; $('#armes').hidden = volet !== 'armes'; $$('#volets button').forEach(b => { b.setAttribute('aria-selected', b.dataset.v === volet); b.onclick = () => { volet = b.dataset.v; arsenal(); }; });
  const n = suivant(); $('#armes').innerHTML = '<p class="doux">Ouvre une caisse en jeu pour posséder son arme. Touche une arme pour commencer les parties avec elle.</p>' + Object.entries(ARMES).map(([k, a]) => { const ok = S.armes.includes(k); return `<button class="ar" data-a="${k}" aria-pressed="${S.dep === k}" ${ok ? '' : 'disabled'}><img src="armes/${k}.webp" alt=""><span><b>${a.nom}</b><small>${ok ? a.mot : n >= a.niv ? 'À trouver dans une caisse' : `Apparaît au niveau ${a.niv}`}</small></span>${S.dep === k ? '<u>Équipée</u>' : ''}</button>`; }).join('');
  $$('#armes button').forEach(b => b.onclick = () => { S.dep = b.dataset.a; garde(); arsenal(); });
  $('#amelios').innerHTML = Object.entries(AMELIOS).map(([k, a]) => { const n = S.am[k] || 0, max = n >= a.max, c = prix(n); return `<button class="am" data-k="${k}" ${max || c > S.or ? 'disabled' : ''}><span><b>${a.nom}</b><small>${a.txt(n)}</small>${max ? '' : `<small class="apres">Ensuite : ${a.txt(n + 1)}</small>`}</span><u>${max ? 'Max' : c}</u><i style="--v:${n * 10}%"></i></button>`; }).join('');
  $$('#amelios button').forEach(b => b.onclick = () => { const k = b.dataset.k, n = S.am[k] || 0; if (prix(n) > S.or) return; S.or -= prix(n); S.am[k] = n + 1; garde(); son.joue('achat'); arsenal(); $(`#amelios [data-k=${k}]`)?.focus(); }); montre('arsenal');
}
function fin() {
  const b = P.bilan, g = P.etat === 'gagne', o = P.o; S.or += b.or; let rec = false; if (g) S.et[o.niveau] = Math.max(S.et[o.niveau] || 0, b.etoiles); if (o.infini && b.vague > S.rec) { S.rec = b.vague; rec = true; } const neuves = [...new Set(P.vues)].filter(a => !S.armes.includes(a)); S.armes.push(...neuves); garde(); son.mode = 'menu'; $('#resArmes').innerHTML = neuves.map(a => `<div><img src="armes/${a}.webp" alt=""><span>Nouvelle arme : <b>${ARMES[a].nom}</b></span></div>`).join('');
  $('#resTitre').textContent = o.infini ? `Vague ${b.vague}` : g ? (o.niveau === 40 ? 'Campagne terminée' : 'Secteur libéré') : 'Escouade perdue';
  $('#resEt').hidden = !g; $('#resEt').innerHTML = [1, 2, 3].map(k => `<em class="${b.etoiles >= k ? 'oui' : ''}" style="--d:${k * .16}s">★</em>`).join('');
  $('#resMot').textContent = o.infini ? (rec ? 'Nouveau record !' : `Ton record : vague ${S.rec}`) : g ? (b.etoiles === 3 ? 'Presque aucune perte. Parfait.' : 'Perds moins de 20 % de tes soldats pour les trois étoiles.') : 'Renforce ton escouade à l’arsenal, puis retente ta chance.';
  setTimeout(() => $$('#resStats b').forEach(b => { const v = parseInt(b.textContent.replace('+', '')), s = b.textContent[0] === '+'; b.dataset.v = 0; roule(b, v); if (s) b.classList.add('or'); }), 260); $('#resStats').innerHTML = [['Ennemis', b.kills], g ? ['Survivants', b.n] : ['Au plus fort', P.pic], ['Pièces', '+' + b.or]].map(([a, v]) => `<div><b>${v}</b><span>${a}</span></div>`).join('');
  const s = $('#resSuite'), nx = g && o.niveau < 40; s.textContent = nx ? 'Niveau suivant' : 'Rejouer'; s.onclick = () => joue(nx ? { niveau: o.niveau + 1 } : o); $('#resRejouer').hidden = !nx; $('#resRejouer').onclick = () => joue(o); montre('resultat');
}
function choixBonus() {
  const t = [...BONUS].filter(b => !(b.id === 'perce' && P.st.perce > 3) && !(b.id === 'givre' && P.st.lent < .7) && !(b.id === 'drone' && P.drones > 3) && !(b.id === 'rebond' && P.st.rebond > 2)), c = []; while (c.length < 3) c.push(t.splice(Math.floor(Math.random() * t.length), 1)[0]);
  $('#bonusTitre').textContent = `Vague ${P.vague} repoussée`; $('#cartes').innerHTML = c.map((b, i) => `<button data-i="${b.id}" class="${i ? '' : 'principal'}"><b>${b.nom}</b><span>${b.txt(P.nRenfort())}</span></button>`).join('');
  $$('#cartes button').forEach(b => b.onclick = () => { son.joue('achat'); if (P.vague % 5 === 0) { const m = Math.floor(P.vague / 5) % 4; R.monde(m); son.m = m; } montre(null); P.choisir(b.dataset.i); }); montre('bonus');
}
function metPause(v) { if (demo || P.etat !== 'jeu' || v === pause) return; pause = v; montre(v ? 'pause' : null); }
function bascule() { S.son = !S.son; son.coupe(S.son); garde(); majSon(); } const majSon = () => $$('.bSon').forEach(b => { b.textContent = S.son ? 'Son activé' : 'Son coupé'; b.setAttribute('aria-pressed', S.son); }); majSon();
$('#infini').onclick = () => joue({ infini: true }); $('#aNiveaux').onclick = () => { onglet = mondeVu; niveaux(); }; $('#aArsenal').onclick = () => { retourArsenal = accueil; arsenal(); }; $('#resArsenal').onclick = () => { retourArsenal = () => montre('resultat'); arsenal(); };
$('#arsenal .retour').onclick = () => retourArsenal(); $('#aDiff').onclick = () => { retourDiff = accueil; difficulte(); }; $('#resDiff').onclick = () => { retourDiff = () => { montre('resultat'); }; difficulte(); }; $('#difficulte .retour').onclick = () => retourDiff(); $('#niveaux .retour').onclick = accueil; $('#resMenu').onclick = accueil; $$('.bSon').forEach(b => b.onclick = bascule);
$('#bPause').onclick = () => metPause(true); $('#reprendre').onclick = () => metPause(false); $('#recommencer').onclick = () => joue(P.o); $('#quitter').onclick = () => { pause = false; accueil(); };
$('#bFrappe').onclick = () => P.frappe(); document.addEventListener('click', e => { if (e.target.closest('button')) { son.demarre(); son.joue('clic'); } });

// --- Commandes : glisser le doigt ou la souris, ou les flèches
let doigt = null; const T = $('#scene');
T.addEventListener('pointerdown', e => { son.demarre(); doigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { T.setPointerCapture(e.pointerId); } catch {} });
T.addEventListener('pointermove', e => { if (!doigt || e.pointerId !== doigt.id || demo || pause) return; const l = Math.min(innerWidth, innerHeight * .62); P.cx = Math.max(-LARG, Math.min(LARG, P.cx + (e.clientX - doigt.x) / l * 15)); doigt.x = e.clientX; let dy = doigt.y - e.clientY; if (Math.abs(dy) > 120) { doigt.y = e.clientY + Math.sign(dy) * 120; dy = Math.sign(dy) * 120; } doigt.gaz = Math.sign(dy) * Math.max(0, Math.min(1, (Math.abs(dy) - 44) / 50)); }); // vers le haut : accélérer, vers le bas : freiner
for (const k of ['pointerup', 'pointercancel']) T.addEventListener(k, e => { if (doigt?.id === e.pointerId) doigt = null; });
const touche = {}; addEventListener('keydown', e => { touche[e.key] = 1; if (e.key === 'Escape' || e.key === 'p') metPause(!pause); if (e.key === ' ' && !ecran && !demo) { e.preventDefault(); P.frappe(); } if (e.key.startsWith('Arrow') && !ecran) e.preventDefault(); }); addEventListener('keyup', e => delete touche[e.key]);
addEventListener('resize', () => R.taille()); document.addEventListener('visibilitychange', () => { son.veille(document.hidden); if (document.hidden) metPause(true); }); T.addEventListener('contextmenu', e => e.preventDefault());

// --- Boucle
let av = performance.now(), acc = 0, mes = 0, nim = 0; const PAS = 1 / 60, el = { n: $('#nb'), v: $('#avance i'), b: $('#bFrappe'), pv: $('#boss i'), al: $('#allure') };
function boucle(t) {
  requestAnimationFrame(boucle); let dt = Math.min(.1, (t - av) / 1000); av = t; if (!document.hidden && dt > 0) { mes += dt; if (++nim >= 90) { if (nim / mes < 40 && ++lent >= 2) { lent = 0; R.allege(); } nim = mes = 0; } }
  if (pause) return; if (!demo) { const d = (touche.ArrowRight || touche.d ? 1 : 0) - (touche.ArrowLeft || touche.q || touche.a ? 1 : 0); if (d) P.cx = Math.max(-LARG, Math.min(LARG, P.cx + d * 12 * dt)); const v = (touche.ArrowUp || touche.z || touche.w ? 1 : 0) - (touche.ArrowDown || touche.s ? 1 : 0); P.gaz = v || doigt?.gaz || 0; }
  if (ecran !== 'bonus') { acc += dt; let k = 0; while (acc >= PAS && k++ < 5) { acc -= PAS; if (!demo) P.pas(PAS); } if (k > 5) acc = 0; }
  R.signaux(P); for (const s of P.sig) { if (!demo) { son.joue(s); if (s.type === 'aideTempo' && !S.aideT) { S.aideT = 1; garde(); annonce('Porte à tempo', `Elle change sans arrêt. ${GV} pour passer au bon moment.`, 4200); } if (s.type === 'boss') { annonce(s.nom, 'Évite les zones rouges', 2600); $('#boss b').textContent = s.nom; son.mode = 'boss'; } if (s.type === 'bossmort') { son.mode = 'jeu'; } if (s.type === 'arme') { montreArme(s.a, s.rang, s.x === undefined ? null : s); annonce(ARMES[s.a].nom, ARMES[s.a].mot, 1500); } if (s.type === 'vague' && s.v > 1) annonce(`Vague ${s.v}`, s.boss ? 'Un boss approche' : '', 1700); if (s.type === 'perte' && navigator.vibrate && s.q > 1) navigator.vibrate(18); } } P.sig.length = 0;
  R.image(P, dt);
  if (demo) return;
  // La musique suit le combat : ennemis proches, puis retour au calme en quelques secondes
  let pres = 0; for (const e of P.ennemis) if (e.z > -34) pres++; const but = Math.min(1, pres / 45); son.tension = Math.max(but, (son.tension || 0) - dt * .12);
  const [x, y] = R.ecran(P.x, 2.1, -Math.min(2.5, .3 + .33 * Math.sqrt(P.n)) - .3); el.n.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; if (el.n.textContent !== String(P.n)) { if (P.n > +el.n.textContent) el.n.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(.88)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' }); el.n.firstChild.textContent = P.n; } el.n.hidden = P.n <= 0 || !!ecran;
  const av2 = P.infini ? P.tv / P.duree : P.rt / P.duree; el.v.style.transform = `scaleX(${Math.min(1, av2)})`; const q = P.infini ? `Vague ${P.vague}` : `Niveau ${P.niv}`; if ($('#avance b').textContent !== q) $('#avance b').textContent = q; el.b.style.setProperty('--c', P.charge); el.b.classList.toggle('pret', P.charge >= 1); el.b.disabled = P.charge < 1;
  const fr = P.allure < .93, vi = P.allure > 1.07; if (!S.aideV && P.t > 7 && !P.boss) { S.aideV = 1; garde(); annonce('Choisis ton allure', GV + '.', 4200); } el.al.classList.toggle('vu', fr || vi || P.souffle < .98); const mot = P.bloque ? 'Frein vide' : fr ? 'Freine' : vi ? 'Accélère' : 'Frein'; if (el.al.firstChild.textContent !== mot) el.al.firstChild.textContent = mot; el.al.classList.toggle('vite', vi); el.al.classList.toggle('vide', !!P.bloque || P.souffle < .25); el.al.querySelector('i').style.transform = `scaleX(${vi ? Math.min(1, (P.allure - 1) / .7) : P.souffle})`;
  $('#boss').hidden = !P.boss; if (P.boss) el.pv.style.transform = `scaleX(${Math.max(0, P.boss.pv / P.boss.pvm)})`;
  if (P.etat === 'bonus' && ecran !== 'bonus') { fini += dt; if (fini > .7) { fini = 0; choixBonus(); } } else if ((P.etat === 'gagne' || P.etat === 'perdu') && !ecran) { fini += dt; if (fini > 1.3) fin(); }
}
window.__cobalt = { get P() { return P; }, R, S, joue, robot, niveaux: NIVEAUX };
lanceDemo(); accueil(); if (location.hash.startsWith('#partie=')) { const r = lis(location.hash.slice(1)); history.replaceState(null, '', location.pathname + location.search); if (r) transfert(r); else { transfert(); $('#trErr').textContent = 'Le lien reçu est incomplet. Recopie-le en entier.'; } } requestAnimationFrame(boucle); document.body.classList.add('pret'); setTimeout(() => $('#charge').remove(), 600);
