// Musique militaire composée pour le jeu et jouée en direct : aucun morceau existant, aucun fichier son.
// Les instruments sont fabriqués une seule fois au démarrage, puis rejoués, ce qui ne charge pas le téléphone.
// Le morceau avance par parties de 4 mesures tirées au sort (jamais deux fois la même de suite) et suit la tension du combat.
const N = m => 440 * Math.pow(2, (m - 69) / 12), hz = m => Math.pow(2, m / 12);
// Accords : [décalage de la basse, tierce]. i mineur, VI, VII, iv, bII (couleur sombre), v
const i = [0, 3], VI = [-4, 4], VII = [-2, 4], iv = [5, 3], bII = [1, 4], v = [-5, 3];
const MONDES = [ // note de base, tempo, suites d'accords propres à chaque décor
  { r: 38, bpm: 104, acc: [[i, i, VI, VII], [i, iv, VI, v], [i, VII, VI, VI], [i, i, iv, VII]] },   // digue : débarquement
  { r: 40, bpm: 98, acc: [[i, bII, i, VII], [i, i, bII, bII], [i, iv, bII, i], [i, VII, bII, i]] }, // canyon : embuscade
  { r: 37, bpm: 110, acc: [[i, i, VI, v], [i, bII, VI, VII], [i, VI, iv, v], [i, i, i, bII]] },     // ville : raid de nuit
  { r: 36, bpm: 100, acc: [[i, VI, i, VII], [i, v, VI, iv], [i, i, VI, bII], [i, VII, iv, v]] },    // base polaire : siège
];
// Cordes : chaque chiffre est une note de l'accord (0 basse, 1 tierce, 2 quinte, 3 octave, 4 tierce haute, 5 quinte haute)
const CORDES = ['0.00.00.00.02.2.', '0.0.2.0.0.0.3.2.', '00.00.00.00.3.2.', '0.0020.00.0030.2', '0...0.0.2...1.0.', '030303020303050.'];
const VIVES = ['3.33.33.43.33.2.', '33.33.3354.43.2.', '3.5.4.3.3.5.4.2.', '3353335433533323'];
const BASSE = ['0..0..0.0..0..2.', '0.0.0.0.0.0.0.0.', '0.....0.0...2.3.', '0..00..00..00.2.'];
// Percussions : force de 1 à 9. T gros tambour, t tambour médium, S caisse claire, c cliquetis, m métal
const DOUX = [{ T: '6...............', c: '3.2.3.2.3.2.3.22' }, { T: '6.....4.........', c: '..3...3...3.3...' }, { T: '5.......5..4....', c: '3..3..3.3..3..3.' }, { t: '..........3.4.5.', c: '3...2...3...2.2.', T: '5...............' }];
const MARCHE = [{ T: '9.....6.8.......', S: '....8..3....8.44', c: '3.3.3.3.3.3.3.3.' }, { T: '9..6....8..6....', S: '..3.7.33..3.7.55', c: '..3...3...3...3.' }, { T: '9.......9.6.....', S: '5.335.335.335555', t: '......5.......55' }, { T: '9...7...9...7...', S: '....7.......7.35', t: '..4...4...4..44.' }];
const ASSAUT = [{ T: '9..8..8.9..8..8.', S: '....9..4....9.66', t: '.5..5.5..5..5.55', m: '....4.......4...' }, { T: '9.8...9.8...9...', S: '4.449.444.449.99', t: '....6.6.....6666', c: '4.4.4.4.4.4.4.4.' }, { T: '9..9..9...9.9...', S: '....9.......9...', t: '66.66.66.66.6666', m: '....5.......5..3' }, { T: '9.9...9.9.9...9.', S: '....9..5.5..9.55', t: '...6.6.....6.666' }];
const TAMBOURS = [{ T: '9...9...9.9.9...', t: '..66..66.6.6.666' }, { T: '9..9..9.9..9..9.', t: '.6...6.6.6...666', m: '........5.......' }, { S: '9.559.559.559999', T: '9.......9.......' }];
// Cor : [pas, note de l'accord, durée en pas], une ligne par mesure
const CHANTS = [
  [[[0, 2, 6], [6, 3, 2], [8, 4, 8]], [[0, 3, 12]], [[0, 2, 6], [6, 3, 2], [8, 5, 8]], [[0, 4, 6], [8, 3, 8]]],
  [[[0, 3, 3], [3, 3, 1], [4, 3, 4], [8, 5, 8]], [[0, 4, 4], [4, 3, 4], [8, 2, 8]], [[0, 3, 3], [3, 3, 1], [4, 4, 4], [8, 5, 8]], [[0, 3, 14]]],
  [[[0, 0, 4], [4, 2, 4], [8, 3, 8]], [[4, 2, 4], [8, 1, 8]], [[0, 0, 4], [4, 2, 4], [8, 4, 8]], [[0, 3, 8], [8, 2, 8]]],
  [[[4, 3, 2], [6, 3, 2], [8, 3, 8]], [[4, 4, 2], [6, 3, 2], [8, 2, 8]], [[4, 3, 2], [6, 4, 2], [8, 5, 8]], [[0, 5, 4], [4, 4, 4], [8, 3, 8]]],
];
const hasard = l => l[Math.floor(Math.random() * l.length)];

async function echantillons(SR) { // SR : cadence audio de l'appareil (44 100 ou 48 000), obligatoire pour la réverbération
  const S = {}, F = [];
  const fait = (nom, d, f) => F.push((async () => { const c = new OfflineAudioContext(1, Math.ceil(SR * d), SR); await f(c, outils(c)); const b = await c.startRendering(), x = b.getChannelData(0); let p = 0; for (const q of x) p = Math.max(p, Math.abs(q)); const n = x.length, q = Math.min(900, n); for (let k = 0; k < n; k++) x[k] *= (k > n - q ? (n - k) / q : 1) / (p || 1); S[nom] = b; })());
  const br = (c, d) => { const b = c.createBuffer(1, Math.ceil(SR * d), SR), x = b.getChannelData(0); for (let k = 0; k < x.length; k++) x[k] = Math.random() * 2 - 1; return b; };
  const outils = c => {
    const env = (v, a, d, t = 0) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
    const filtre = (type, f, vers, d, Q = .7) => { const q = c.createBiquadFilter(); q.type = type; q.Q.value = Q; q.frequency.setValueAtTime(f, 0); if (vers) q.frequency.exponentialRampToValueAtTime(vers, d); return q; };
    const ligne = (...l) => { l.reduce((a, b) => (a.connect(b), b)).connect(c.destination); };
    const osc = (type, f, vers, d, t = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + d); o.start(t); return o; };
    const bruit = (d, t = 0) => { const s = c.createBufferSource(); s.buffer = br(c, d); s.start(t); return s; };
    const sature = k => { const w = c.createWaveShaper(), x = new Float32Array(1025); for (let j = 0; j < 1025; j++) x[j] = Math.tanh((j / 512 - 1) * k); w.curve = x; return w; };
    const scies = (f, l, type = 'sawtooth') => { const g = c.createGain(); g.gain.value = 1 / l.length; for (const e of l) { const o = osc(type, f * Math.pow(2, e / 1200)); o.connect(g); } return g; };
    return { env, filtre, ligne, osc, bruit, sature, scies };
  };
  fait('T', 1.5, (c, o) => { o.ligne(o.osc('sine', 150, 52, .16), o.sature(2.2), o.env(1, .002, 1.1)); o.ligne(o.osc('triangle', 210, 88, .1), o.env(.5, .002, .3)); o.ligne(o.bruit(.3), o.filtre('lowpass', 2600, 300, .12), o.env(.55, .001, .14)); });
  fait('t', .8, (c, o) => { o.ligne(o.osc('sine', 245, 118, .09), o.sature(2), o.env(1, .002, .42)); o.ligne(o.bruit(.2), o.filtre('bandpass', 1500, 500, .08), o.env(.5, .001, .08)); });
  fait('S', .5, (c, o) => { o.ligne(o.bruit(.5), o.filtre('highpass', 1700), o.env(.8, .001, .2)); o.ligne(o.bruit(.5), o.filtre('bandpass', 3300, 0, 0, 1.4), o.env(.7, .001, .13)); o.ligne(o.osc('triangle', 235, 170, .06), o.env(.75, .001, .1)); });
  fait('c', .12, (c, o) => o.ligne(o.bruit(.12), o.filtre('bandpass', 6800, 0, 0, 2.2), o.env(1, .002, .05)));
  fait('m', 1.6, (c, o) => { for (const [f, v, d] of [[311, .5, 1.2], [467, .4, .9], [743, .35, .7], [1187, .3, .5], [1709, .2, .35]]) o.ligne(o.osc('square', f), o.filtre('bandpass', f, 0, 0, 7), o.env(v, .001, d)); o.ligne(o.bruit(.1), o.filtre('highpass', 2500), o.env(.5, .001, .05)); });
  // Explosion lointaine : souffle grave et débris
  fait('boum', 3.4, (c, o) => { o.ligne(o.osc('sine', 96, 29, .8), o.sature(3), o.env(.9, .004, 2.4)); o.ligne(o.bruit(3), o.filtre('lowpass', 1500, 70, 1.6), o.sature(1.8), o.env(1, .006, 2.2)); o.ligne(o.bruit(3), o.filtre('bandpass', 2400, 600, 1.5), o.env(.18, .05, 1.3)); });
  // Cuivres écrasants, accord de puissance sur la note 38
  fait('cuivre', 3.2, (c, o) => { const f = N(38), g = c.createGain(); for (const [k, v] of [[1, 1], [1.4983, .55], [2, .6], [.5, .6]]) { const q = c.createGain(); q.gain.value = v; o.scies(f * k, [-14, -5, 4, 13]).connect(q); q.connect(g); } const q = o.filtre('lowpass', 220, 0, 0, 1.2); q.frequency.exponentialRampToValueAtTime(2300, .16); q.frequency.exponentialRampToValueAtTime(260, 2.8); o.ligne(g, q, o.sature(2.6), o.env(1, .03, 3)); });
  // Coup d'orchestre court : « bam »
  fait('bam', 1.1, (c, o) => { const f = N(50), g = c.createGain(); for (const k of [.5, 1, 1.4983, 2, 3]) o.scies(f * k, [-11, 0, 9]).connect(g); g.gain.value = .5; o.ligne(g, o.filtre('lowpass', 4200, 420, .4), o.sature(2.4), o.env(.8, .005, .5)); o.ligne(o.osc('sine', 120, 45, .2), o.env(.9, .002, .6)); o.ligne(o.bruit(.3), o.filtre('lowpass', 3000, 400, .2), o.env(.35, .002, .2)); });
  fait('corde', .5, (c, o) => { o.ligne(o.scies(N(50), [-9, -2, 5, 11]), o.filtre('lowpass', 3000, 700, .2), o.env(1, .008, .2)); o.ligne(o.bruit(.05), o.filtre('bandpass', 2600), o.env(.12, .002, .03)); });
  fait('basse', .6, (c, o) => { o.ligne(o.scies(N(38), [-6, 6]), o.filtre('lowpass', 950, 170, .22, 3), o.sature(1.8), o.env(1, .005, .3)); });
  fait('nappe', 6, (c, o) => { const g = c.createGain(); for (const k of [1, 1.4983, 2]) o.scies(N(50) * k, [-13, -4, 6, 12]).connect(g); const e = c.createGain(); e.gain.setValueAtTime(.0001, 0); e.gain.linearRampToValueAtTime(1, 1.4); e.gain.setValueAtTime(1, 3.2); e.gain.linearRampToValueAtTime(.0001, 5.9); o.ligne(g, o.filtre('lowpass', 520, 1100, 3), e); });
  fait('cor', 2.6, (c, o) => { const q = o.filtre('lowpass', 350); q.frequency.exponentialRampToValueAtTime(1700, .14); q.frequency.exponentialRampToValueAtTime(800, 2); const e = c.createGain(); e.gain.setValueAtTime(.0001, 0); e.gain.linearRampToValueAtTime(1, .07); e.gain.setValueAtTime(.85, 1.5); e.gain.linearRampToValueAtTime(.0001, 2.55); o.ligne(o.scies(N(57), [-7, 0, 7]), q, e); });
  fait('pouls', .7, (c, o) => { o.ligne(o.osc('sine', 78, 46, .1), o.sature(2), o.env(1, .004, .3)); o.ligne(o.osc('triangle', 160, 70, .06), o.env(.4, .002, .1)); });
  fait('sonar', 2.2, (c, o) => { o.ligne(o.osc('sine', N(86)), o.env(.8, .004, 1.5)); o.ligne(o.osc('sine', N(86) * 2.01), o.env(.15, .004, .5)); });
  fait('montee', 4, (c, o) => { const e = c.createGain(); e.gain.setValueAtTime(.0005, 0); e.gain.exponentialRampToValueAtTime(1, 3.85); e.gain.linearRampToValueAtTime(.0001, 3.95); o.ligne(o.bruit(4), o.filtre('bandpass', 300, 5200, 3.9, 1.4), e); });
  await Promise.all(F);
  // Réverbération : une grande vallée
  const L = Math.ceil(SR * 1.9), rev = new OfflineAudioContext(2, L, SR).createBuffer(2, L, SR); for (let q = 0; q < 2; q++) { const x = rev.getChannelData(q); let y = 0; for (let k = 0; k < L; k++) { y += ((Math.random() * 2 - 1) - y) * .32; x[k] = y * Math.pow(1 - k / L, 3.2); } } S.rev = rev;
  return S;
}

export class Musique {
  constructor(c, sortie, petit) { // petit : haut-parleur de téléphone, qui ne rend pas les graves
    this.c = c; this.s = c.createGain(); const bas = c.createBiquadFilter(), haut = c.createBiquadFilter(); bas.type = 'highpass'; bas.frequency.value = petit ? 130 : 42; haut.type = 'highshelf'; haut.frequency.value = 900; haut.gain.value = petit ? 7 : 4; if (petit) this.s.gain.value = 1.5; this.s.connect(bas); bas.connect(haut); haut.connect(sortie); // plus de présence sur un haut-parleur de téléphone
     this.ech = c.createConvolver(); this.env = c.createGain(); this.env.gain.value = .5; this.env.connect(this.ech); this.ech.connect(this.s); this.pas = 0; this.m = 0; this.mode = 'menu'; this.tension = 0; this.niv = 0; this.der = {}; this.partie = null; }
  async prepare() { this.S = await echantillons(this.c.sampleRate); this.ech.buffer = this.S.rev; return this; }
  // joue un son : v volume, d demi-tons, p position gauche-droite, e part de réverbération, l durée maximale
  coup(n, t, v, { d = 0, p = 0, e = .25, l = 0 } = {}) {
    const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.S[n]; s.playbackRate.value = hz(d); g.gain.value = v; if (l) { g.gain.setValueAtTime(v, t + l); g.gain.linearRampToValueAtTime(.0001, t + l + .12); }
    s.connect(g); let o = g; if (p) { o = c.createStereoPanner(); o.pan.value = p; g.connect(o); } o.connect(this.s); if (e) { const q = c.createGain(); q.gain.value = e; o.connect(q); q.connect(this.env); } s.start(t); if (l) s.stop(t + l + .15);
  }
  neuf(k, l) { let x; do x = hasard(l); while (x === this.der[k] && l.length > 1); return this.der[k] = x; }
  compose() { // choisit la prochaine partie selon le mode et la tension
    const W = MONDES[this.m] || MONDES[0], B = this.mode === 'boss', J = this.mode !== 'menu', av = this.niv; this.niv = !J ? 0 : B ? 3 : this.tension > .5 ? 2 : this.tension > .12 || this.nb % 3 === 2 ? 1 : 0; this.nb = (this.nb || 0) + 1;
    const n = this.niv, genre = n === 0 ? 'infiltration' : n === 1 ? this.neuf('g', ['marche', 'marche', 'chant', 'tambours']) : this.neuf('g', ['assaut', 'chant', 'tambours', 'assaut']);
    this.partie = { mode: this.mode, n, genre, W, d: 15 / (W.bpm * (B ? 1.14 : J ? 1 : .86)), acc: this.neuf('a', W.acc), co: this.neuf('c', CORDES), vi: this.neuf('v', VIVES), ba: this.neuf('b', BASSE), pe: genre === 'tambours' ? this.neuf('p', TAMBOURS) : this.neuf('p', n === 0 ? DOUX : n === 1 ? MARCHE : ASSAUT), ch: this.neuf('h', CHANTS), fort: n > av, aigu: Math.random() < .5, fin: n > 0 && Math.random() < .65, loin: Math.floor(Math.random() * 48) + 8, sonar: Math.floor(Math.random() * 4) * 16 + hasard([4, 6, 10]) };
  }
  avance(jusqua) { while (this.t < jusqua) { const k = this.pas % 64; if (k === 0 || !this.partie || k % 16 === 0 && (this.partie.mode !== this.mode || this.partie.W !== MONDES[this.m] || k === 32 && this.tension > .5 && this.partie.n < 2 && this.mode === 'jeu')) { if (k) this.pas -= k; this.compose(); } this.joue(this.pas % 64, this.t); this.pas++; this.t += this.partie.d; } }
  joue(k, t) {
    const P = this.partie, { n, genre, W } = P, s = k % 16, me = k >> 4, [dec, ti] = P.acc[me], r = W.r + dec, tons = [0, ti, 7, 12, 12 + ti, 19], h = (x = .012) => t + Math.random() * x, der = me === 3, bam = P.fin && der && s >= 8;
    const ton = x => x === '.' || x === undefined ? null : tons[+x];
    if (k === 0 && n) { this.coup('boum', t, n > 1 ? .75 : .5, { e: .4 }); if (n > 1 || P.fort) this.coup('cuivre', t, n > 2 ? .5 : .4, { d: r - 38, e: .4 }); }
    if (n === 3 && k === 32) this.coup('cuivre', t, .42, { d: r - 38, e: .4 });
    // Fin de partie : tout s'arrête, puis bam, bam, bam
    if (bam) { if ([8, 11, 14].includes(s)) { this.coup('bam', t, .62, { d: r - 38, e: .5 }); this.coup('T', t, .8); this.coup('S', t, .3, { p: .1 }); if (s === 14) this.coup('boum', t, .5, { e: .4 }); } return; }
    // Percussions
    for (const q in P.pe) { const f = +P.pe[q][s] || 0; if (!f) continue; const V = { T: .68, t: .5, S: .38, c: .22, m: .2 }[q], p = { t: s % 4 < 2 ? -.35 : .35, S: .08, c: s % 8 < 4 ? .4 : -.3, m: -.45 }[q] || 0; this.coup(q, h(), V * Math.pow(f / 9, 1.3) * (n === 0 ? .75 : 1) * (.9 + Math.random() * .2), { p, e: q === 'c' ? .1 : .3, d: q === 't' ? [0, -2, 3][k % 3] : (Math.random() - .5) * .4 }); }
    if (der && s > 11 && n && !P.fin) this.coup('S', h(), .12 + (s - 11) * .05, { p: .08 }); // roulement de relance
    if (n === 0) { // infiltration : pouls, nappe sombre, sonar, détonations au loin
      if (s === 0 || s === 3) this.coup('pouls', t, s ? .42 : .62, { e: .2 }); if (s === 0 && me % 2 === 0) this.coup('nappe', t, .15, { d: r - 38, e: .6 });
      const x = ton(P.co[s]); if (x !== null && me > 0) this.coup('corde', h(), .15 + (s % 4 ? 0 : .04), { d: r - 38 + x - 12, p: -.25, e: .5, l: .12 });
      if (k === P.sonar) this.coup('sonar', t, .07, { d: W.r - 38 + hasard([0, -5, -9]), p: .5, e: 1 }); if (k === P.loin) { this.coup('boum', t, .2, { p: hasard([-.6, .6]), d: -3, e: .9 }); }
      return;
    }
    const b = ton(P.ba[s]); if (b !== null) this.coup('basse', t, genre === 'tambours' ? .22 : .32, { d: r - 38 + (b > 7 ? 12 : b), e: .05 });
    if (genre !== 'tambours') {
      const x = ton(P.co[s]); if (x !== null) this.coup('corde', h(), .32 + (s % 4 ? 0 : .1), { d: r - 38 + x - 12 + 0, p: -.3, e: .3 });
      if (n > 1 || P.aigu && me > 1) { const y = ton(P.vi[s]); if (y !== null) this.coup('corde', h(), .22 + (s % 4 ? 0 : .06), { d: r - 38 + y, p: .32, e: .35 }); }
      if (s === 0) this.coup('nappe', t, .1, { d: r - 38, e: .5, l: P.d * 15 });
    }
    if (genre === 'chant') for (const [q, x, l] of P.ch[me]) if (q === s) { const d = r - 45 + tons[x]; this.coup('cor', t, .46, { d: d - 0, p: -.1, e: .6, l: P.d * l * .94 }); if (n > 1) this.coup('cor', t, .24, { d: d - 12, p: .2, e: .5, l: P.d * l * .94 }); }
    if (genre === 'assaut' && [0, 6, 12].includes(s) && me % 2) this.coup('bam', t, .26, { d: r - 38, e: .4 });
    if (k === 48 - 0 && !P.fin && n > 1) this.coup('montee', t, .12, { e: .3, d: Math.log2(4 / (P.d * 16)) * 12 });
    if (k === P.loin && n < 3) this.coup('boum', t, .22, { p: hasard([-.6, .6]), d: -2, e: .8 });
  }
}
