// Fait jouer un robot sur tous les niveaux et affiche le résultat de chacun.
// Lancer : node --experimental-default-type=module essais.mjs [difficulté, 1 par défaut]
import { Partie, robot } from './sim.js';
const rate = [];
for (let n = 1; n <= 40; n++) {
  const l = Math.min(10, Math.round((n - 1) / 4.2)), am = { effectif: l, degats: l, cadence: l, gilet: l, frappe: l };
  const res = [1, 2, 3].map(graine => {
    const p = new Partie({ niveau: n, am, graine, mult: +(process.argv[2] || 1) }); let t = 0, k = 0, cible = 0;
    while (p.etat === 'jeu' && t < 300) { // le robot décide 4 fois par seconde, comme une personne
      if (k++ % 10 === 0) { const x = p.cx; for (let j = 0; j < 60; j++) robot(p, 1); cible = p.cx; p.cx = x; }
      p.cx += Math.max(-.2, Math.min(.2, (cible - p.cx) * .25)); p.pas(1 / 40); p.sig.length = 0; t += 1 / 40;
    }
    if (p.etat !== 'gagne') rate.push(n);
    return `${p.etat} ${p.bilan.etoiles}★ ${p.n}/${p.recrues} en ${t | 0}s`;
  });
  console.log(n, res.join('  |  '));
}
console.log(rate.length ? 'Niveaux ratés au moins une fois : ' + [...new Set(rate)].join(', ') : 'Tous les niveaux sont gagnés.');
