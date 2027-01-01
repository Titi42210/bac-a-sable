// Règles du jeu, sans aucun dessin : on peut les tester toutes seules (voir essais.mjs).
import { gainDiff, REGLAGE, debloque, ARMES, ENNEMIS, BOSS, NIVEAUX } from './niveaux.js';
export const LARG = 5.6, DEFILE = 2.3, LOIN = -64, PORTEE = -35, CAD = 2.3, MAXI = 600;
export const VMAX = 15;
export const VITE = .7, LENT = .6, SOUFFLE = 2.6, REPRISE = 8; // accélérer : +70 % ; freiner : -60 % pendant 2,6 s au plus, puis 8 s pour récupérer
export const REGL = { g: 1.35, i: 1, s: .6, c: .4 }; // g, i, c : difficulté du mode infini ; s : part de la pression qui suit la puissance réelle
export function hasard(g) { // tirage reproductible : un niveau est toujours le même
  let a = g >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const rayon = n => Math.min(2.5, .3 + .33 * Math.sqrt(n));

// ---------- Composer une suite d'événements à partir d'un plan ----------
function composer(plan, o) {
  const { rnd, niv, diff, puiss, t0, cible } = o;
  let E = o.E, t = t0, arme = 0, mult = 0, np = 0; const ev = [];
  const gains = [...plan].filter(c => 'pemg'.includes(c)).length || 1;
  const pas = Math.max(2, (cible - E) / gains);
  const entre = (a, b) => a + rnd() * (b - a);
  const dps = () => E * CAD * puiss * (arme || 1);
  const aj = (T, v, f) => ev.push({ T, v, ref: dps(), ...f });
  function horde(type, T, budget, x0, x1) {
    const e = ENNEMIS[type], v = e.v + DEFILE; let n = Math.round(budget / e.pv), pv = 1;
    const maxi = { fant: 230, cour: 90, cost: 12, boucl: 60, lanc: 6, drone: 40, blind: 4 }[type];
    const mini = { fant: 6, cour: 5, cost: 1, boucl: 4, lanc: 1, drone: 4, blind: 1 }[type];
    if (n > maxi) { pv = n / maxi; n = maxi; }
    if (n < mini) { pv = Math.max(.35, n * e.pv < .01 ? .35 : budget / e.pv / mini); n = mini; }
    const ec = { fant: .78, cour: 1.15, cost: 2, boucl: 1.05, lanc: 2.4, drone: 1.5, blind: 3.6 }[type];
    const cols = Math.max(1, Math.min(Math.floor((x1 - x0) / ec) + 1, Math.ceil(Math.sqrt(n * 1.6))));
    aj(T, v, { k: 'horde', type, n, pv, cols, ec, x: (x0 + x1) / 2 });
  }
  const B = s => dps() * s * diff * (.6 + .65 * Math.min(1, (t - t0) / (plan.length * 6.2))); // la fin d'un niveau est plus dure que le début
  for (const c of plan) {
    const g = Math.max(2, Math.round(pas * entre(.85, 1.15))), cote = rnd() < .5 ? -1 : 1;
    if (c === 'p') {
      // Multiplicateurs : dès le niveau 2, de plus en plus souvent, et des ×3 à partir du 12
      const peut = E > 2.5 && E < 170 && niv > 1 && !(mult % 2 && rnd() < .55), f = niv > 11 && E < 45 && rnd() < .35 ? 3 : 2, bonne = peut ? { op: '*', val: f } : { op: '+', val: g }; if (c === 'p') mult++;
      // Porte à tempo : elle alterne entre un gain et une perte, il faut régler sa vitesse pour passer au bon moment
      const tempo = niv > 5 && np++ % 3 === 1, per = Math.max(1.15, 1.75 - niv * .015), pire = bonne.op === '*' && niv > 9 ? { op: '/', val: 2 } : { op: '-', val: Math.max(1, Math.round(g * .6)) };
      if (tempo && np % 2 === 0) { aj(t, DEFILE, { k: 'portes', p: [{ x: 0, l: 10.6, ...bonne, tempo: per, faces: [bonne, pire] }] }); E = peut ? E * (1 + (f - 1) * .8) : E + g * .7; t += 4.5; continue; }
      if (peut && niv > 8 && rnd() < .4) { aj(t, DEFILE, { k: 'portes', p: [{ x: 0, l: 3.6, ...bonne, va: 2.9, vv: .9 + rnd() * .5 }] }); E *= 1 + (f - 1) * .8; t += 4.5; continue; } // porte qui se déplace
      const r = rnd(), autre = r < .35 && niv > 3 ? { op: '-', val: Math.max(1, Math.round(g * .5)) }
        : r < .6 && niv > 6 ? { op: '+', val: -Math.round(g * .4), charge: 1 } : { op: '+', val: Math.max(1, Math.round(g * .45)) };
      aj(t, DEFILE, { k: 'portes', p: [{ x: cote * 2.9, l: 5.2, ...bonne, ...(tempo ? { tempo: per, faces: [bonne, pire] } : {}) }, { x: -cote * 2.9, l: 5.2, ...autre }] });
      E = peut ? E * (1 + (f - 1) * .9) : E + g * .85; t += 4.5;
    } else if (c === 'm') {
      const x2 = E > 2.5 && E < 170 && niv > 4, l = [x2 ? { op: '*', val: 2 } : { op: '+', val: g }, { op: '-', val: Math.round(g * .6) }, rnd() < .5 ? { op: '/', val: 2 } : { op: '+', val: -Math.round(g * .5), charge: 1 }];
      for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
      aj(t, DEFILE, { k: 'portes', p: l.map((q, i) => ({ x: (i - 1) * 3.85, l: 3.5, ...q })) });
      E = x2 ? E * 1.85 : E + g * .8; t += 4.5;
    } else if (c === 'e') {
      const n = Math.min(14, Math.max(4, Math.round(g / Math.max(1, Math.ceil(g / 12))))), val = Math.max(1, Math.round(g * 1.15 / n));
      aj(t, DEFILE, { k: 'echelle', x: cote * 3.9, l: 3.3, n, val, pv: Math.max(3, dps() * 1.5) });
      const a = cote > 0 ? -5.2 : -1.2, b = cote > 0 ? 1.2 : 5.2;
      horde(niv > 24 && rnd() < .4 ? 'boucl' : 'fant', t + 3.5, B(3.4), a, b);
      E += g * .7; t += 9.5;
    } else if (c === 'c') {
      const d = debloque(niv).slice(1), neuve = d.find(a => ARMES[a].niv === niv), tire = () => d[Math.max(0, d.length - 1 - Math.floor(rnd() * 4))], a1 = neuve && !ev.some(e => e.k === 'caisse') ? neuve : tire(); let a2 = tire(); if (a2 === a1) a2 = d[(d.indexOf(a1) + 1) % d.length];
      if (niv < 8 || a2 === a1) aj(t, DEFILE, { k: 'caisse', x: cote * 3, pv: dps() * 1.4, arme: a1 });
      else { aj(t, DEFILE, { k: 'caisse', x: cote * 3, pv: dps() * 1.5, arme: a1 }); aj(t, DEFILE, { k: 'caisse', x: -cote * 3, pv: dps() * 1.5, arme: a2 }); }
      arme = Math.max(1.3, (arme || 1.35) * 1.18); t += 4.6;
    } else if (c === 'g') {
      aj(t, DEFILE, { k: 'cage', x: cote * 3, pv: dps() * 1.7, val: Math.max(3, Math.round(g * 1.1)) }); E += g * .7; t += 4;
    } else if (c === 'a') {
      aj(t, DEFILE, { k: 'appui', x: cote * 3, pv: dps() * 1.4 }); arme = (arme || 1) * 1.08; t += 4;
    } else if (c === 'B') {
      aj(t + 6, 14, { k: 'boss', b: o.boss, pv: dps() * (12 + Math.min(40, niv) * .1) * Math.sqrt(o.mult || 1) });
      t += 8;
    } else {
      const la = 5.2;
      if (c === 'h') horde('fant', t + 2, B(6.2), -la, la);
      if (c === 'x') { horde('fant', t + 2, B(8), -la, la); for (let i = 0; i < 3; i++) aj(t + .2 + i * .9, DEFILE, { k: 'baril', x: entre(-4, 4), pv: Math.max(2, dps() * .25) }); }
      if (c === 'r') { horde('cour', t + 1, B(1.9), -la, la); horde('cour', t + 3.4, B(1.9), -la, la); }
      if (c === 'k') { horde('boucl', t + 2, B(3.6), -la, la); horde('fant', t + 3.6, B(2.2), -la, la); }
      if (c === 'b') { horde('cost', t + 3, B(4), -la + 1, la - 1); horde('fant', t + 2, B(1.6), -la, la); }
      if (c === 'd') { horde('drone', t + 1.5, B(2.2), -la, la); horde('drone', t + 4, B(2), -la, la); }
      if (c === 't') { horde('lanc', t + .5, B(2), -la + 1, la - 1); horde('fant', t + 3, B(3), -la, la); }
      if (c === 'v') { horde('blind', t + 3.5, B(5), -la + 2, la - 2); horde('fant', t + 1.5, B(1.6), -la, la); }
      E = Math.max(1, E * .95); t += 7.2;
    }
  }
  ev.forEach(e => e.t = Math.max(0, e.T - (-LOIN) / e.v));
  ev.sort((a, b) => a.t - b.t);
  return { ev, fin: t, E };
}

export class Partie {
  // o : { niveau (1..40) ou infini:true, am: {effectif, degats…}, graine }
  constructor(o) {
    this.infini = !!o.infini; this.niv = o.niveau || 0; this.am = o.am || {};
    const a = k => this.am[k] || 0;
    this.rnd = hasard(this.infini ? (o.graine || Date.now()) : this.niv * 7919 + 11);
    this.alea = hasard(o.graine || Date.now());
    this.st = { cad: 1 + .06 * a('cadence'), deg: 1 + .1 * a('degats'), perce: 0, crit: 0, gilet: .04 * a('gilet'), rech: 1 + .12 * a('frappe'), lent: 1 };
    this.mult = o.mult || 1; this.butin = (1 + .1 * a('butin')) * gainDiff(this.mult);
    this.n = (this.infini ? 5 : 1) + a('effectif'); this.recrues = this.n; this.pertes = 0; this.pic = this.n;
    this.x = 0; this.cx = 0; this.t = 0; this.rt = 0; this.gaz = 0; this.allure = 1; this.souffle = 1; this.arme = o.arme || 'fusil'; this.rang = 1; this.drones = 0; this.st.rebond = 0; this.tirD = 0; this.vues = [];
    this.ennemis = []; this.balles = []; this.objets = []; this.zones = []; this.evts = [];
    this.boss = null; this.etat = 'jeu'; this.vague = 0; this.kills = 0; this.or = 0; this.charge = .35; this.bombes = [];
    this.accu = 0; this.accuPerte = 0; this.sig = []; this.id = 0; this.ralenti = 0;
    if (this.infini) this.vagueSuivante();
    else {
      const N = this.niv, L = NIVEAUX[N - 1], att = Math.min(10, (N - 1) / 4.2);
      const corps = L.plan.replace('B', ''), plan = N < 6 ? L.plan : corps + (L.boss ? corps.slice(1, 4) + 'pB' : corps.slice(1)); // à partir du 6, le plan se joue deux fois
      this.plan = composer(plan, { rnd: this.rnd, niv: N, boss: L.boss, E: 1 + att, puiss: (1 + .1 * att) * (1 + .06 * att) * (1 + .004 * N), t0: 5, cible: 14 + N * 2.4, diff: (o.diff || REGLAGE[N - 1]) * this.mult, mult: this.mult });
      this.i = 0; this.duree = this.plan.fin;
    }
  }
  s(type, d) { this.sig.push({ type, ...d }); } // signaux pour le son et l'image
  vagueSuivante() {
    const v = ++this.vague, r = this.rnd, boss = v % 5 === 0;
    const sac = 'hhrxeg' + (v > 1 ? 'kd' : '') + (v > 2 ? 'bt' : '') + (v > 4 ? 'vvkb' : '');
    let plan = r() < .3 && v > 2 ? 'm' : 'p'; if (v % 2 === 1) plan += 'c'; if (v % 4 === 3) plan += 'a';
    const q = boss ? 1 : 2 + (v > 6 ? 1 : 0);
    for (let i = 0; i < q; i++) plan += sac[Math.floor(r() * sac.length)];
    if (boss) plan += 'pB';
    const E = 5 + 6 * (v - 1);
    this.plan = composer(plan, { rnd: r, niv: v * 2 + 4, boss: 1 + (v / 5 - 1) % 4, E, puiss: Math.pow(REGL.g, v), t0: 5, cible: E + 9, diff: REGL.i * (1 + REGL.c * v) * this.mult, mult: this.mult });
    this.i = 0; this.tv = 0; this.duree = this.plan.fin;
    this.s('vague', { v, boss });
  }
  choisir(id) { // bonus du mode infini
    const s = this.st;
    if (id === 'renfort') this.ajoute(this.nRenfort());
    if (id === 'cadence') s.cad *= 1.2; if (id === 'degats') s.deg *= 1.2; if (id === 'perce') s.perce++;
    if (id === 'critique') s.crit += .12; if (id === 'gilet') s.gilet = Math.min(.8, s.gilet + .1);
    if (id === 'frappe') s.rech *= 1.3; if (id === 'givre') s.lent *= .92;
    if (id === 'arme') { const l = debloque(8 + this.vague * 2).slice(1).filter(a => a !== this.arme); this.prendArme(l[Math.max(0, l.length - 1 - Math.floor(this.alea() * 4))]); }
    if (id === 'drone') this.drones = Math.min(4, this.drones + 1); if (id === 'rebond') s.rebond++;
    this.etat = 'jeu'; this.vagueSuivante();
  }
  nRenfort() { return 6 + this.vague * 2; }
  prendArme(a, d) { this.arme = a; this.rang = Math.min(6, this.rang + 1); this.vues.push(a); this.s('arme', { a, rang: this.rang, x: d?.x, z: d?.z }); }
  get forceArme() { return 1 + (this.rang - 1) * .15; } // chaque caisse ouverte monte l'arme d'un rang
  ajoute(q, fois) { const av = this.n; this.n = Math.min(MAXI, this.n + q); this.recrues += this.n - av; this.pic = Math.max(this.pic, this.n); this.s('plus', { q: this.n - av, x: this.x, fois }); }
  perd(q, choc) {
    q = Math.max(0, q); if (choc && this.st.gilet) { let r = 0; for (let i = 0; i < q; i++) if (this.alea() >= this.st.gilet) r++; q = r; }
    q = Math.min(q, this.n); if (!q) return; this.n -= q; this.pertes += q; this.s('perte', { q, x: this.x });
    if (this.n <= 0 && this.etat === 'jeu') { this.n = 0; this.etat = 'perdu'; this.s('perdu'); }
  }
  get puissance() { const a = ARMES[this.arme]; return this.n * CAD * this.st.cad * this.st.deg * a.cad * a.deg * (a.n || 1) * this.forceArme; }
  frappe() {
    if (this.charge < 1 || this.etat !== 'jeu') return false;
    this.charge = 0; const d = Math.max(4, this.n) * CAD * this.st.cad * this.st.deg * 1.5;
    for (let i = 0; i < 10; i++) this.bombes.push({ t: .7 + i * .11, x: (i % 2 ? 1 : -1) * 2.7 + (this.alea() - .5), z: -5 - i * 2.9, r: 3.3, d });
    this.s('frappe'); return true;
  }
  cree(e) {
    // La pression suit en partie la puissance réelle : ni promenade, ni mur infranchissable
    const adapte = Math.max(.6, Math.min(6, Math.pow(this.n * CAD * this.st.cad * this.st.deg * ARMES[this.arme].eff * this.forceArme * (1 + this.drones * .08) / e.ref, REGL.s)));
    const retard = (this.infini ? this.tv : this.rt), z = Math.max(LOIN, -e.v * (e.T - retard));
    if (e.k === 'horde') {
      const d = ENNEMIS[e.type];
      for (let i = 0; i < e.n; i++) {
        const c = i % e.cols, l = Math.floor(i / e.cols), rang = Math.min(e.cols, e.n - l * e.cols);
        const x = e.x + (c - (rang - 1) / 2) * e.ec + (this.alea() - .5) * .2;
        this.ennemis.push({ id: ++this.id, type: e.type, x, x0: x, z: z - l * e.ec * (e.type === 'fant' ? .95 : 1.1) + (this.alea() - .5) * .2, pv: d.pv * e.pv * adapte, pvm: d.pv * e.pv * adapte, r: d.r, v: d.v, poids: d.poids, ph: this.alea() * 6.28, off: this.alea() * 2 - 1, fl: 0, tir: 1 + this.alea() * 2 });
      }
    } else if (e.k === 'portes') { const gr = ++this.id; for (const p of e.p) this.objets.push({ id: ++this.id, k: 'porte', gr, z, x: p.x, l: p.l, op: p.op, val: p.val, charge: p.charge || 0, acc: 0, x0: p.x, va: p.va || 0, vv: p.vv || 0, tempo: p.tempo || 0, faces: p.faces }); }
    else if (e.k === 'echelle') {
      this.objets.push({ id: ++this.id, k: 'barriere', z, x: e.x, l: e.l, pv: e.pv, pvm: e.pv, fl: 0 });
      for (let i = 0; i < e.n; i++) this.objets.push({ id: ++this.id, k: 'porte', gr: ++this.id, z: z - 1.8 - i * 1.55, x: e.x, l: e.l, op: '+', val: e.val, petit: 1, charge: 0 });
    } else if (e.k === 'caisse') this.objets.push({ id: ++this.id, k: 'caisse', z, x: e.x, l: 2.2, pv: e.pv, pvm: e.pv, arme: e.arme, fl: 0 });
    else if (e.k === 'cage' || e.k === 'appui') this.objets.push({ id: ++this.id, k: e.k, z, x: e.x, l: e.k === 'cage' ? 2.4 : 1.9, pv: e.pv, pvm: e.pv, val: e.val, fl: 0 });
    else if (e.k === 'baril') this.objets.push({ id: ++this.id, k: 'baril', z, x: e.x, l: 1.3, pv: e.pv, pvm: e.pv, fl: 0 });
    else if (e.k === 'boss') { const d = BOSS[e.b]; this.boss = { b: e.b, x: 0, z: LOIN + 6, pv: e.pv * adapte, pvm: e.pv * adapte, r: d.r, fl: 0, tir: 2.5, i: 0, t: 0, ravit: 6 }; this.s('boss', { nom: d.nom }); }
  }
  explose(x, z, r, d, gros) {
    this.s('boum', { x, z, r, gros });
    for (const e of this.ennemis) if (!e.mort && Math.hypot(e.x - x, e.z - z) < r + e.r) this.blesse(e, d, { x, z, r });
    for (const o of this.objets) if (o.k === 'baril' && !o.mort && Math.hypot(o.x - x, o.z - z) < r + .6) this.casse(o, d);
    const b = this.boss; if (b && Math.hypot(b.x - x, b.z - z) < r + b.r) this.blesseBoss(d * (gros ? .45 : 1));
  }
  blesse(e, d, souffle) {
    e.pv -= d; e.fl = .1; if (e.pv > 0 || e.mort) return; e.mort = 1; this.kills++; this.or += e.poids * .35;
    this.charge = Math.min(1, this.charge + e.pvm / Math.max(8, this.puissance) * .016 * this.st.rech);
    this.s('mort', { x: e.x, z: e.z, e, souffle });
  }
  blesseBoss(d) {
    const b = this.boss; if (!b) return; b.pv -= d; b.fl = .08;
    if (b.pv <= 0) { this.s('bossmort', { x: b.x, z: b.z }); this.or += 40; this.boss = null; this.zones = []; for (const e of this.ennemis) this.blesse(e, 1e9); }
  }
  casse(o, d) {
    o.pv -= d; o.fl = .08; if (o.pv > 0 || o.mort) return; o.mort = 1;
    if (o.k === 'caisse') this.prendArme(o.arme, o);
    if (o.k === 'cage') { this.s('libere', { x: o.x, z: o.z, q: o.val }); this.ajoute(o.val); }
    if (o.k === 'appui') { this.drones = Math.min(4, this.drones + 1); this.s('drone', { x: o.x, z: o.z }); }
    if (o.k === 'baril') this.explose(o.x, o.z, 4, Math.max(6, this.puissance * 1.1));
    else this.s('casse', { x: o.x, z: o.z, l: o.l, k: o.k });
  }
  renfort(type, n, pv) {
    const d = ENNEMIS[type];
    for (let i = 0; i < n; i++) { const x = (this.alea() * 2 - 1) * 5; this.ennemis.push({ id: ++this.id, type, x, x0: x, z: this.boss.z - 2 - this.alea() * 6, pv, pvm: pv, r: d.r, v: d.v, poids: d.poids, ph: this.alea() * 6.28, off: this.alea() * 2 - 1, fl: 0, tir: 2 }); }
  }
  zone(x, z, r, t, q, couloir) { this.zones.push({ id: ++this.id, x: Math.max(-LARG, Math.min(LARG, x)), z, r, t, t0: t, q, couloir }); }

  pas(dt) {
    if (this.etat !== 'jeu') return;
    // Allure : gaz de -1 (freiner) à 1 (accélérer). Le frein a une réserve, sinon ralentir sans cesse rendrait tout facile.
    let gz = Math.max(-1, Math.min(1, this.gaz)); if (gz >= 0) this.bloque = 0; if (this.souffle <= 0) this.bloque = 1; if (this.bloque) gz = 0;
    this.souffle = Math.max(0, Math.min(1, this.souffle + (gz < 0 ? gz * dt / SOUFFLE : dt / REPRISE)));
    this.allure += (1 + gz * (gz > 0 ? VITE : LENT) - this.allure) * Math.min(1, dt * 7);
    const avance = DEFILE * this.allure; this.t += dt; this.rt += dt * this.allure; if (this.infini) this.tv += dt * this.allure;
    const T = this.infini ? this.tv : this.rt, st = this.st, A = ARMES[this.arme], R = rayon(this.n), bord = LARG - R * .75;
    this.cx = Math.max(-bord, Math.min(bord, this.cx));
    const dx = this.cx - this.x; this.x += Math.max(-VMAX * dt, Math.min(VMAX * dt, dx * Math.min(1, dt * 18)));
    while (this.i < this.plan.ev.length && this.plan.ev[this.i].t <= T) this.cree(this.plan.ev[this.i++]);
    this.charge = Math.min(1, this.charge + dt / 60 * st.rech);

    // --- Tir
    const tireurs = Math.min(this.n, 42), cad = CAD * st.cad * A.cad, mult = this.n / tireurs;
    const fa = this.forceArme, nb = A.n || 1, loin = -(A.portee || -PORTEE), trop = Math.max(1, tireurs * cad * nb / 230); // au-delà, moins de balles mais plus fortes
    this.accu += dt * tireurs * cad / trop; let tirs = 0;
    while (this.accu >= 1) {
      this.accu--; tirs++; const an = this.alea() * 6.283, ra = Math.sqrt(this.alea()) * R, crit = this.alea() < st.crit;
      for (let j = 0; j < nb; j++) this.balles.push({ x: this.x + Math.cos(an) * ra, z: Math.sin(an) * ra * .8 - .5, vx: (nb > 1 ? (j / (nb - 1) - .5) * 2 : (this.alea() - .5) * 2) * A.disp * A.vit, v: A.vit, d: A.deg * st.deg * fa * mult * trop * (crit ? 4 : 1), p: A.perce + st.perce, a: A.zone, max: loin, reb: (A.rebond || 0) + st.rebond, arc: A.arc || 0, crit, vus: null });
    }
    if (tirs) this.s('tir', { q: tirs });
    if (this.drones && (this.tirD -= dt) <= 0) { // drones d'appui : ils visent tout seuls l'ennemi le plus proche
      this.tirD = .16; let c = null; for (const e of this.ennemis) if (!e.mort && e.z > -26 && (!c || e.z > c.z)) c = e; c = c || (this.boss && this.boss.z > -26 ? this.boss : null);
      if (c) for (let i = 0; i < this.drones; i++) { const x = this.x + (i % 2 ? 1 : -1) * (R + .9 + Math.floor(i / 2) * .9), z = -.6, t = Math.max(.05, (z - c.z) / 46); this.balles.push({ x, z, vx: (c.x - x) / t, v: 46, d: this.puissance * .012, p: 0, a: 0, max: -30, reb: 0, arc: 0, drone: 1, vus: null }); }
    }

    // --- Ennemis, rangés par tranches de 2 m pour accélérer les collisions
    const cases = this.cases || (this.cases = Array.from({ length: 48 }, () => [])); for (const c of cases) c.length = 0;
    for (const e of this.ennemis) {
      if (e.mort) continue; e.fl -= dt; e.ph += dt * (5 + e.v * 2.4);
      const v = e.v * st.lent, dX = this.x + e.off * R * .6 - e.x;
      if (e.type === 'lanc' && e.z > -19 - Math.abs(e.off) * 3 && T < this.duree + 14) {
        e.arret = 1; e.tir -= dt; if (e.tir <= 0) { e.tir = 3.4; this.zone(this.x, 0, 1.35, 1.5, Math.max(1, Math.round(this.n * .09))); this.s('roquette', { x: e.x, z: e.z, tx: this.x, t: 1.5 }); }
      } else if (e.arret = 0, e.z < -.6) e.z += (v + avance) * dt;
      else e.z += Math.max(-4, Math.min(4, (-e.z) * 4)) * dt;
      if (e.type === 'drone') e.x = e.x0 + Math.sin(e.ph * .28) * 1.4;
      if (e.z > -11 && !e.arret) { const m = Math.max(-1, Math.min(1, dX)) * (e.z > -3 ? 5.5 : 2.6 + e.v * .5) * dt; e.x += m; e.x0 += m; }
      if (e.z > -R * .8 - e.r && Math.hypot((e.x - this.x), e.z * 1.1) < R * .85 + e.r) { e.mort = 1; this.kills++; this.s('choc', { x: e.x, z: e.z, e }); this.accuPerte += e.poids * Math.max(.3, e.pv / e.pvm); const q = Math.floor(this.accuPerte + 1e-6); this.accuPerte -= q; this.perd(q, 1); if (this.etat !== 'jeu') return; continue; }
      if (e.z > PORTEE - 3) { const i = Math.max(0, Math.min(47, Math.floor((e.z + 90) / 2))); cases[i].push(e); }
    }
    // --- Objets sur la route
    for (const o of this.objets) {
      o.z += avance * dt; if (o.tempo && !o.passe) { const q = this.t / o.tempo, k = Math.floor(q) % 2, c = o.faces[k]; o.reste = 1 - q % 1; if (o.face !== k) { if (o.face !== undefined && o.z > -16) this.s('tempo', { x: o.x, z: o.z }); o.face = k; o.op = c.op; o.val = c.val; } if (o.z > -30 && !this.vuT) { this.vuT = 1; this.s('aideTempo'); } } if (o.fl > 0) o.fl -= dt; if (o.va) o.x = o.x0 + Math.sin(this.t * o.vv) * o.va;
      if (o.mort) continue;
      if (o.k === 'porte') {
        if (!o.passe && o.z >= 0) { o.passe = 1; if (Math.abs(this.x - o.x) < o.l / 2 + .15 && !this.objets.some(q => q.gr === o.gr && q.pris)) { o.pris = 1; this.franchit(o); if (this.etat !== 'jeu') return; } }
      } else if (o.z > -.9 && !o.passe) {
        o.passe = 1; if (Math.abs(this.x - o.x) < o.l / 2 + R * .5) { if (o.k === 'barriere') { o.mort = 1; this.s('casse', { x: o.x, z: o.z, l: o.l }); this.perd(Math.ceil(this.n * .25)); if (this.etat !== 'jeu') return; } else if (o.k === 'baril') { o.mort = 1; this.s('boum', { x: o.x, z: o.z, r: 2 }); this.perd(Math.ceil(this.n * .12)); if (this.etat !== 'jeu') return; } }
      }
    }
    // --- Balles
    const cib = this.objets.filter(o => !o.mort && !o.passe && o.z > PORTEE && (o.k !== 'porte' || o.charge));
    for (const b of this.balles) {
      const z0 = b.z; b.z -= b.v * dt; b.x += b.vx * dt;
      if (b.z < b.max || Math.abs(b.x) > 7 || b.z > 1) { b.fin = 1; continue; }
      for (const o of cib) if (!o.mort && o.z <= z0 + .3 && o.z >= b.z - .3 && Math.abs(b.x - o.x) < o.l / 2) {
        b.fin = 1; this.s('impact', { x: b.x, z: o.z });
        if (o.k === 'porte') { o.acc += b.d; o.fl = .08; const pal = Math.max(1, this.puissance * .05); while (o.acc >= pal) { o.acc -= pal; if (o.val < 60) o.val++; } }
        else this.casse(o, b.d * (b.drone ? 1 : A.boss));
        break;
      }
      if (b.fin) continue;
      const B = this.boss; if (B && Math.abs(b.x - B.x) < B.r && b.z < B.z + 1 && b.z > B.z - 2.5) { b.fin = 1; if (b.a) this.s('boum', { x: b.x, z: b.z, r: .9 }); else this.s('impact', { x: b.x, z: b.z }); this.blesseBoss(b.d * (b.drone ? 1 : A.boss)); continue; }
      const hz = Math.max(z0, b.z), bz = Math.min(z0, b.z), i0 = Math.max(0, Math.floor((bz + 88) / 2)), i1 = Math.min(47, Math.floor((hz + 92) / 2));
      boucle: for (let i = i1; i >= i0; i--) for (const e of cases[i]) {
        if (e.mort || Math.abs(e.x - b.x) > e.r + .12 || e.z > hz + e.r || e.z < bz - e.r || (b.vus && b.vus.includes(e.id))) continue;
        if (b.a) { b.fin = 1; this.explose(e.x, e.z, b.a, b.d); break boucle; }
        this.blesse(e, b.d); if (e.pv > 0) this.s('impact', { x: b.x, z: e.z });
        (b.vus = b.vus || []).push(e.id);
        if (b.arc) { let c = e, n = b.arc; for (const q of this.ennemis) { if (!n) break; if (q.mort || b.vus.includes(q.id) || Math.abs(q.x - c.x) > 2.4 || Math.abs(q.z - c.z) > 2.4) continue; this.s('eclair', { x: c.x, z: c.z, x2: q.x, z2: q.z }); this.blesse(q, b.d * .75); b.vus.push(q.id); c = q; n--; } }
        if (b.p-- > 0) continue;
        if (b.reb > 0) { let c = null, D = 30; for (let k = Math.max(0, i - 2); k <= Math.min(47, i + 2); k++) for (const q of cases[k]) { const d = (q.x - e.x) ** 2 + (q.z - e.z) ** 2; if (!q.mort && d < D && d > .3 && !b.vus.includes(q.id)) { D = d; c = q; } }
          if (c) { b.reb--; b.p = 0; const d = Math.sqrt(D), V = 30; b.x = e.x; b.z = e.z; b.d *= .85; b.vx = (c.x - e.x) / d * V; b.v = -(c.z - e.z) / d * V; b.rebondi = 1; this.s('rebond', { x: e.x, z: e.z }); break boucle; } }
        b.fin = 1; break boucle;
      }
    }
    // --- Frappe aérienne et zones dangereuses
    for (const b of this.bombes) { b.t -= dt; if (b.t <= 0) { b.fin = 1; this.explose(b.x, b.z, b.r, b.d, 1); } }
    for (const z of this.zones) {
      z.t -= dt; if (z.t > 0) continue; z.fin = 1;
      this.s(z.couloir ? 'rayon' : 'boum', { x: z.x, z: z.z, r: z.r, ennemi: 1 });
      const d = z.couloir ? Math.abs(z.x - this.x) : Math.hypot(z.x - this.x, z.z); if (d < z.r + R * .35) this.perd(z.q); if (this.etat !== 'jeu') return;
    }
    if (this.boss) this.pasBoss(dt);
    this.ennemis = this.ennemis.filter(e => !e.mort); this.balles = this.balles.filter(b => !b.fin); this.bombes = this.bombes.filter(b => !b.fin); this.zones = this.zones.filter(z => !z.fin);
    this.objets = this.objets.filter(o => !o.mort && o.z < 9);
    if (this.i >= this.plan.ev.length && !this.ennemis.length && !this.boss && !this.objets.some(o => o.k === 'porte' && !o.passe)) {
      if (this.infini) { this.etat = 'bonus'; this.s('bonus'); this.zones = []; } else { this.etat = 'gagne'; this.s('gagne'); }
    }
  }
  franchit(o) {
    const q = o.op === '*' ? this.n * (o.val - 1) : o.op === '/' ? -Math.floor(this.n / o.val) : o.op === '-' ? -o.val : o.val;
    this.s('porte', { q, x: o.x, petit: o.petit });
    if (q > 0) this.ajoute(q, o.op === '*' ? o.val : 0); else if (q < 0) this.perd(Math.min(this.n - 1, -q)); // une porte ne tue jamais le dernier soldat
  }
  pasBoss(dt) {
    const b = this.boss, d = BOSS[b.b]; b.fl -= dt; b.t += dt;
    if (b.z < d.z) { b.z = Math.min(d.z, b.z + 14 * dt); return; }
    const rage = b.pv < b.pvm * .4 || b.t > 55 ? 1.35 : 1; b.x = Math.sin(b.t * .55 * rage) * 3.1;
    b.ravit -= dt; if (b.ravit <= 0) { b.ravit = 8.5; const c = this.alea() < .5 ? -1 : 1, q = Math.max(2, Math.round(this.pic * .07)); this.objets.push({ id: ++this.id, k: 'porte', gr: ++this.id, z: d.z + 3, x: c * 3.6, l: 3.3, op: '+', val: q, petit: 1, charge: 0 }); }
    b.tir -= dt * rage; if (b.tir > 0) return; b.tir = 3.1;
    const a = d.cycle[b.i++ % d.cycle.length], q = f => Math.max(1, Math.round(this.n * f));
    if (a === 'obus') { this.s('obus', { x: b.x, z: b.z, tx: this.x, t: 1.25 }); this.zone(this.x, 0, 1.7, 1.25, q(.1)); }
    if (a === 'salve') for (let i = 0; i < 3; i++) { const x = i ? this.alea() * 10 - 5 : this.x; this.s('roquette', { x: b.x, z: b.z, tx: x, t: 1.1 + i * .35 }); this.zone(x, 0, 1.3, 1.1 + i * .35, q(.06)); }
    if (a === 'couloir') { this.zone(this.x, -9, 1.5, 1.15, q(.1), 1); const x = this.x + (this.x > 0 ? -4.4 : 4.4); if (b.pv < b.pvm * .6) this.zone(x, -9, 1.3, 1.9, q(.1), 1); }
    if (a === 'renfort') this.renfort('fant', Math.min(40, 8 + Math.round(this.pic * .25)), Math.max(.5, b.pvm / 900));
    if (a === 'drones') this.renfort('drone', Math.min(16, 4 + Math.round(this.pic * .07)), Math.max(1, b.pvm / 400));
  }
  // Étoiles : 1 victoire, 2 moins de 45 % de pertes, 3 moins de 20 % de pertes
  get bilan() {
    const taux = this.pertes / Math.max(1, this.recrues), et = taux < .2 ? 3 : taux < .45 ? 2 : 1;
    const g = this.etat === 'gagne', or = Math.round(((g ? 50 + this.niv * 11 + (et - 1) * 20 : 0) + this.or * (g ? 1 : .8) + (this.infini ? this.vague * 12 : 0)) * this.butin);
    return { etoiles: g ? et : 0, or, kills: this.kills, pertes: this.pertes, n: this.n, vague: this.vague };
  }
}

// ---------- Joueur automatique, pour régler la difficulté ----------
export function robot(p, adresse = 1, rythme = 1) {
  // Porte à tempo : il essaie les trois allures et garde celle qui arrive sur la bonne face, loin d'un changement
  p.gaz = 0; const pt = rythme && p.objets.filter(o => o.tempo && !o.passe && o.z > -9).sort((a, b) => b.z - a.z)[0];
  if (pt) { const note = v => { const q = (p.t - pt.z / (DEFILE * v)) / pt.tempo, c = pt.faces[Math.floor(q) % 2], b = c.op === '*' || c.op === '+'; return (b ? 1 : 0) * Math.min(.3, q % 1, 1 - q % 1); }; let m = note(1); for (const [g, v] of [[1, 1 + VITE], [.5, 1 + VITE / 2], [-.5, 1 - LENT / 2], [-1, 1 - LENT]]) if ((g > 0 || p.souffle > .2) && note(v) > m + .08) { m = note(v); p.gaz = g; } }
  let cible = p.x; const R = rayon(p.n);
  const proches = p.ennemis.filter(e => e.z > -34).sort((a, b) => b.z - a.z), danger = proches.length && proches[0].z > -9;
  const portes = p.objets.filter(o => o.k === 'porte' && !o.passe && !o.petit && o.z > -7);
  const val = o => o.tempo && rythme && o.z < -3 ? (o.faces[0].op === '*' ? p.n : o.faces[0].val) : o.op === '*' ? p.n * (o.val - 1) : o.op === '/' ? -p.n / 2 : o.op === '-' ? -o.val : o.val;
  const ech = p.objets.find(o => o.petit && !o.passe && o.z > -3.5), bar = p.objets.find(o => ['barriere', 'caisse', 'cage', 'appui'].includes(o.k) && !o.passe && o.z > -26);
  if (portes.length) { const z = Math.max(...portes.map(o => o.z)); cible = portes.filter(o => o.z === z).sort((a, b) => val(b) - val(a))[0].x; }
  else if (bar && !danger) cible = bar.x;
  else if (ech && !(proches.length && proches[0].z > -5)) cible = ech.x;
  else if (proches.length) { const q = proches.slice(0, 8); cible = q.reduce((s, e) => s + e.x, 0) / q.length; }
  else if (p.boss) cible = p.boss.x;
  for (const z of p.zones) { const d = p.x - z.x, m = z.r + R * .35 + .2; if (z.t < .9 && Math.abs(d) < m) cible = z.x + (z.x > 0 ? -1 : 1) * (m + .3); }
  p.cx += Math.max(-.16, Math.min(.16, (cible - p.cx) * adresse));
  if (p.charge >= 1 && (proches.length > 12 && proches[0].z > -16 || p.boss && p.boss.t > 3)) p.frappe();
}
