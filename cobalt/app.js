// Menus, commandes, sauvegarde et boucle du jeu.
import { Partie, robot, LARG } from './sim.js';
import { NIVEAUX, MONDES, AMELIOS, BONUS, BOSS, ARMES, prix } from './niveaux.js';
import { Rendu } from './rendu.js';
import { Son } from './son.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], CLE = 'cobalt-sauvegarde';
let S = { or: 0, am: {}, et: {}, rec: 0, son: true, aide: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch {}
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const son = new Son(); son.actif = S.son;
const suivant = () => { for (const n of NIVEAUX) if (!S.et[n.n]) return n.n; return 40; };
const ouvert = n => n === 1 || !!S.et[n - 1] || !!S.et[n];
await Promise.all([document.fonts.load('700 40px "Barlow Condensed"', '+1×'), document.fonts.load('600 20px "Barlow Condensed"')]).catch(() => {});
let R; try { R = new Rendu($('#scene'), $('#flottants')); } catch (e) { $('#accueil').innerHTML = '<p class="erreur">Ton navigateur n’arrive pas à afficher la 3D. Essaie avec Chrome, Edge ou Safari à jour.</p>'; throw e; }

let P, demo = true, pause = false, ecran = 'accueil', fini = 0, lent = 0, mondeVu = Math.floor((suivant() - 1) / 10), onglet = mondeVu;
function montre(id) { ecran = id; $$('.ecran').forEach(e => e.hidden = e.id !== id); $('#hud').hidden = demo; document.body.classList.toggle('en-jeu', !id); const f = id && $('#' + id + ' .principal'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
function lanceDemo() { demo = true; R.vide(); R.monde(mondeVu); P = new Partie({ niveau: mondeVu * 10 + 8, am: { effectif: 8, degats: 8, cadence: 6 }, diff: 1 }); P.t = 0; fini = 0; }
function joue(o) {
  son.demarre(); demo = false; pause = false; fini = 0; R.vide(); const m = o.infini ? 0 : NIVEAUX[o.niveau - 1].monde; if (!o.infini) mondeVu = m; R.monde(m); P = new Partie({ ...o, am: S.am }); P.o = o; son.m = m; son.mode = 'jeu'; montre(null); $('#boss').hidden = true; $('#armeNom').textContent = ARMES.fusil.nom;
  if (o.infini) annonce('Vague 1', 'Tiens le plus longtemps possible'); else annonce(NIVEAUX[o.niveau - 1].nom, NIVEAUX[o.niveau - 1].conseil, 3400);
  $('#geste').hidden = S.aide > 1; if (S.aide < 2) { S.aide++; garde(); setTimeout(() => $('#geste').hidden = true, 3800); }
}
let tA; function annonce(a, b = '', d = 2300) { $('#annonce b').textContent = a; $('#annonce span').textContent = b; const e = $('#annonce'); e.classList.remove('vu'); void e.offsetWidth; e.classList.add('vu'); clearTimeout(tA); tA = setTimeout(() => e.classList.remove('vu'), d); }

// --- Écrans
function accueil() {
  const n = suivant(), L = NIVEAUX[n - 1], tot = Object.values(S.et).reduce((a, b) => a + b, 0), tout = Object.keys(S.et).length >= 40; son.mode = 'menu'; son.m = mondeVu; if (!demo) { mondeVu = L.monde; lanceDemo(); }
  $('#continuer b').textContent = tout ? 'Rejouer le final' : `Jouer le niveau ${n}`; $('#continuer span').textContent = L.nom; $('#continuer').onclick = () => joue({ niveau: n });
  $('#infini span').textContent = S.rec ? `Record : vague ${S.rec}` : 'Des vagues sans fin'; $('#aNiveaux span').textContent = `${tot} étoiles sur 120`; $('#aArsenal span').textContent = `${S.or} pièces`; $('#aArsenal').classList.toggle('dispo', Object.keys(AMELIOS).some(k => (S.am[k] || 0) < AMELIOS[k].max && prix(S.am[k] || 0) <= S.or)); montre('accueil');
}
function niveaux() {
  $('#mondes').innerHTML = MONDES.map((m, i) => `<button role="tab" aria-selected="${i === onglet}" data-m="${i}">${m.nom}</button>`).join('');
  $('#mondeSous').textContent = MONDES[onglet].sous; mondeVu = onglet; R.monde(onglet); son.m = onglet;
  $('#liste').innerHTML = NIVEAUX.filter(n => n.monde === onglet).map(n => `<button class="niv${n.boss ? ' boss' : ''}" data-n="${n.n}" ${ouvert(n.n) ? '' : 'disabled'}><b>${n.n}</b><span>${n.nom}</span><i aria-label="${S.et[n.n] || 0} étoiles sur 3">${ouvert(n.n) ? [1, 2, 3].map(k => `<em class="${(S.et[n.n] || 0) >= k ? 'oui' : ''}">★</em>`).join('') : 'Verrouillé'}</i></button>`).join('');
  $$('#mondes button').forEach(b => b.onclick = () => { son.joue('clic'); onglet = +b.dataset.m; niveaux(); }); $$('#liste button').forEach(b => b.onclick = () => joue({ niveau: +b.dataset.n })); montre('niveaux');
}
let retourArsenal = accueil;
function arsenal() {
  $('#bourse').textContent = `${S.or} pièces`;
  $('#amelios').innerHTML = Object.entries(AMELIOS).map(([k, a]) => { const n = S.am[k] || 0, max = n >= a.max, c = prix(n); return `<button class="am" data-k="${k}" ${max || c > S.or ? 'disabled' : ''}><span><b>${a.nom}</b><small>${a.txt(n)}</small>${max ? '' : `<small class="apres">Ensuite : ${a.txt(n + 1)}</small>`}</span><u>${max ? 'Max' : c}</u><i style="--v:${n * 10}%"></i></button>`; }).join('');
  $$('#amelios button').forEach(b => b.onclick = () => { const k = b.dataset.k, n = S.am[k] || 0; if (prix(n) > S.or) return; S.or -= prix(n); S.am[k] = n + 1; garde(); son.joue('achat'); arsenal(); $(`#amelios [data-k=${k}]`)?.focus(); }); montre('arsenal');
}
function fin() {
  const b = P.bilan, g = P.etat === 'gagne', o = P.o; S.or += b.or; let rec = false; if (g) S.et[o.niveau] = Math.max(S.et[o.niveau] || 0, b.etoiles); if (o.infini && b.vague > S.rec) { S.rec = b.vague; rec = true; } garde(); son.mode = 'menu';
  $('#resTitre').textContent = o.infini ? `Vague ${b.vague}` : g ? (o.niveau === 40 ? 'Campagne terminée' : 'Secteur libéré') : 'Escouade perdue';
  $('#resEt').hidden = !g; $('#resEt').innerHTML = [1, 2, 3].map(k => `<em class="${b.etoiles >= k ? 'oui' : ''}" style="--d:${k * .16}s">★</em>`).join('');
  $('#resMot').textContent = o.infini ? (rec ? 'Nouveau record !' : `Ton record : vague ${S.rec}`) : g ? (b.etoiles === 3 ? 'Presque aucune perte. Parfait.' : 'Perds moins de 20 % de tes soldats pour les trois étoiles.') : 'Renforce ton escouade à l’arsenal, puis retente ta chance.';
  $('#resStats').innerHTML = [['Ennemis', b.kills], g ? ['Survivants', b.n] : ['Au plus fort', P.pic], ['Pièces', '+' + b.or]].map(([a, v]) => `<div><b>${v}</b><span>${a}</span></div>`).join('');
  const s = $('#resSuite'), nx = g && o.niveau < 40; s.textContent = nx ? 'Niveau suivant' : 'Rejouer'; s.onclick = () => joue(nx ? { niveau: o.niveau + 1 } : o); $('#resRejouer').hidden = !nx; $('#resRejouer').onclick = () => joue(o); montre('resultat');
}
function choixBonus() {
  const t = [...BONUS].filter(b => !(b.id === 'perce' && P.st.perce > 3) && !(b.id === 'givre' && P.st.lent < .7)), c = []; while (c.length < 3) c.push(t.splice(Math.floor(Math.random() * t.length), 1)[0]);
  $('#bonusTitre').textContent = `Vague ${P.vague} repoussée`; $('#cartes').innerHTML = c.map((b, i) => `<button data-i="${b.id}" class="${i ? '' : 'principal'}"><b>${b.nom}</b><span>${b.txt(P.nRenfort())}</span></button>`).join('');
  $$('#cartes button').forEach(b => b.onclick = () => { son.joue('achat'); if (P.vague % 5 === 0) { const m = Math.floor(P.vague / 5) % 4; R.monde(m); son.m = m; } montre(null); P.choisir(b.dataset.i); }); montre('bonus');
}
function metPause(v) { if (demo || P.etat !== 'jeu' || v === pause) return; pause = v; montre(v ? 'pause' : null); }
function bascule() { S.son = !S.son; son.coupe(S.son); garde(); majSon(); } const majSon = () => $$('.bSon').forEach(b => { b.textContent = S.son ? 'Son activé' : 'Son coupé'; b.setAttribute('aria-pressed', S.son); }); majSon();
$('#infini').onclick = () => joue({ infini: true }); $('#aNiveaux').onclick = () => { onglet = mondeVu; niveaux(); }; $('#aArsenal').onclick = () => { retourArsenal = accueil; arsenal(); }; $('#resArsenal').onclick = () => { retourArsenal = () => montre('resultat'); arsenal(); };
$('#arsenal .retour').onclick = () => retourArsenal(); $('#niveaux .retour').onclick = accueil; $('#resMenu').onclick = accueil; $$('.bSon').forEach(b => b.onclick = bascule);
$('#bPause').onclick = () => metPause(true); $('#reprendre').onclick = () => metPause(false); $('#recommencer').onclick = () => joue(P.o); $('#quitter').onclick = () => { pause = false; accueil(); };
$('#bFrappe').onclick = () => P.frappe(); document.addEventListener('click', e => { if (e.target.closest('button')) { son.demarre(); son.joue('clic'); } });

// --- Commandes : glisser le doigt ou la souris, ou les flèches
let doigt = null; const T = $('#scene');
T.addEventListener('pointerdown', e => { son.demarre(); doigt = { id: e.pointerId, x: e.clientX }; try { T.setPointerCapture(e.pointerId); } catch {} });
T.addEventListener('pointermove', e => { if (!doigt || e.pointerId !== doigt.id || demo || pause) return; const l = Math.min(innerWidth, innerHeight * .62); P.cx = Math.max(-LARG, Math.min(LARG, P.cx + (e.clientX - doigt.x) / l * 15)); doigt.x = e.clientX; });
for (const k of ['pointerup', 'pointercancel']) T.addEventListener(k, e => { if (doigt?.id === e.pointerId) doigt = null; });
const touche = {}; addEventListener('keydown', e => { touche[e.key] = 1; if (e.key === 'Escape' || e.key === 'p') metPause(!pause); if (e.key === ' ' && !ecran && !demo) { e.preventDefault(); P.frappe(); } if (e.key.startsWith('Arrow') && !ecran) e.preventDefault(); }); addEventListener('keyup', e => delete touche[e.key]);
addEventListener('resize', () => R.taille()); document.addEventListener('visibilitychange', () => { son.veille(document.hidden); if (document.hidden) metPause(true); }); T.addEventListener('contextmenu', e => e.preventDefault());

// --- Boucle
let av = performance.now(), acc = 0, mes = 0, nim = 0; const PAS = 1 / 60, el = { n: $('#nb'), v: $('#avance i'), b: $('#bFrappe'), pv: $('#boss i') };
function boucle(t) {
  requestAnimationFrame(boucle); let dt = Math.min(.1, (t - av) / 1000); av = t; if (!document.hidden && dt > 0) { mes += dt; if (++nim >= 90) { if (nim / mes < 40 && ++lent >= 2) { lent = 0; R.allege(); } nim = mes = 0; } }
  if (pause) return; if (!demo) { const d = (touche.ArrowRight || touche.d ? 1 : 0) - (touche.ArrowLeft || touche.q || touche.a ? 1 : 0); if (d) P.cx = Math.max(-LARG, Math.min(LARG, P.cx + d * 12 * dt)); }
  if (ecran !== 'bonus') { acc += dt; let k = 0; while (acc >= PAS && k++ < 5) { acc -= PAS; if (demo) robot(P, .3); P.pas(PAS); } if (k > 5) acc = 0; }
  R.signaux(P); for (const s of P.sig) { if (!demo) { son.joue(s); if (s.type === 'boss') { annonce(s.nom, 'Évite les zones rouges', 2600); $('#boss b').textContent = s.nom; son.mode = 'boss'; } if (s.type === 'bossmort') { son.mode = 'jeu'; } if (s.type === 'arme') { $('#armeNom').textContent = ARMES[s.a].nom; annonce(ARMES[s.a].nom, 'Nouvelle arme', 1500); } if (s.type === 'vague' && s.v > 1) annonce(`Vague ${s.v}`, s.boss ? 'Un boss approche' : '', 1700); if (s.type === 'perte' && navigator.vibrate && s.q > 1) navigator.vibrate(18); } } P.sig.length = 0;
  R.image(P, dt);
  if (demo) { if (P.etat !== 'jeu') { fini += dt; if (fini > 2.5) lanceDemo(); } return; }
  const [x, y] = R.ecran(P.x, 1.5, -Math.min(2.5, .3 + .33 * Math.sqrt(P.n)) - .3); el.n.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; if (el.n.textContent !== String(P.n)) el.n.textContent = P.n; el.n.hidden = P.n <= 0 || !!ecran;
  const av2 = P.infini ? P.tv / P.duree : P.t / P.duree; el.v.style.transform = `scaleX(${Math.min(1, av2)})`; const q = P.infini ? `Vague ${P.vague}` : `Niveau ${P.niv}`; if ($('#avance b').textContent !== q) $('#avance b').textContent = q; el.b.style.setProperty('--c', P.charge); el.b.classList.toggle('pret', P.charge >= 1); el.b.disabled = P.charge < 1;
  $('#boss').hidden = !P.boss; if (P.boss) el.pv.style.transform = `scaleX(${Math.max(0, P.boss.pv / P.boss.pvm)})`;
  if (P.etat === 'bonus' && ecran !== 'bonus') { fini += dt; if (fini > .7) { fini = 0; choixBonus(); } } else if ((P.etat === 'gagne' || P.etat === 'perdu') && !ecran) { fini += dt; if (fini > 1.3) fin(); }
}
window.__cobalt = { get P() { return P; }, R, S, joue, robot, niveaux: NIVEAUX };
lanceDemo(); accueil(); requestAnimationFrame(boucle); document.body.classList.add('pret');
