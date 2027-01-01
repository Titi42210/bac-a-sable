// Musique et bruitages fabriqués en direct par le navigateur. Aucune musique existante n'est utilisée.
const N = m => 440 * Math.pow(2, (m - 69) / 12);
const MUS = [ // tempo, accords (notes graves), mélodie en 16 pas ; une ambiance par décor
  { bpm: 128, acc: [[45, 0, 3, 7], [41, 0, 4, 7], [48, 0, 4, 7], [43, 0, 4, 7]], mel: [12, 0, 0, 15, 0, 0, 19, 0, 17, 0, 15, 0, 14, 0, 15, 0] },
  { bpm: 116, acc: [[40, 0, 3, 7], [41, 0, 4, 7], [40, 0, 3, 7], [38, 0, 4, 7]], mel: [12, 0, 13, 0, 16, 0, 13, 12, 0, 0, 19, 0, 17, 16, 13, 0] },
  { bpm: 136, acc: [[42, 0, 3, 7], [38, 0, 4, 7], [45, 0, 4, 7], [40, 0, 4, 7]], mel: [12, 0, 12, 0, 15, 0, 0, 12, 19, 0, 17, 0, 0, 15, 0, 14] },
  { bpm: 122, acc: [[38, 0, 3, 7], [46, 0, 4, 7], [41, 0, 4, 7], [45, 0, 3, 7]], mel: [19, 0, 0, 0, 15, 0, 14, 0, 12, 0, 0, 14, 0, 0, 15, 0] },
];
export class Son {
  constructor() { this.actif = true; this.mode = 'menu'; this.m = 0; this.pas = 0; this.der = {}; }
  demarre() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
    const c = this.c = new K(), co = c.createDynamicsCompressor(); this.g = c.createGain(); this.g.gain.value = this.actif ? .8 : 0; this.g.connect(co); co.connect(c.destination); this.mu = c.createGain(); this.mu.gain.value = .34; this.mu.connect(this.g); this.fx = c.createGain(); this.fx.gain.value = .55; this.fx.connect(this.g);
    const b = this.b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.t = c.currentTime + .1; this.tic = setInterval(() => this.prevoit(), 60);
  }
  coupe(a) { this.actif = a; if (this.g) this.g.gain.setTargetAtTime(a ? .8 : 0, this.c.currentTime, .03); }
  veille(v) { if (this.c) v ? this.c.suspend() : this.c.resume(); }
  note(f, t, d, type, v, o = {}) { const c = this.c, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.vers) s.frequency.exponentialRampToValueAtTime(o.vers, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d); let n = s; if (o.f) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.f, t); q.frequency.exponentialRampToValueAtTime(Math.max(80, o.f * .3), t + d); n.connect(q); n = q; } n.connect(g); g.connect(o.fx ? this.fx : this.mu); s.start(t); s.stop(t + d + .02); }
  souffle(t, d, v, f, type = 'highpass', fx, vers) { const c = this.c, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.b; q.type = type; q.frequency.setValueAtTime(f, t); if (vers) q.frequency.exponentialRampToValueAtTime(vers, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q); q.connect(g); g.connect(fx ? this.fx : this.mu); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
  prevoit() {
    const c = this.c; if (c.state !== 'running') return; if (this.t < c.currentTime) this.t = c.currentTime + .05;
    while (this.t < c.currentTime + .2) {
      const M = MUS[this.m], s = this.pas % 16, me = Math.floor(this.pas / 16), A = M.acc[me % 4], r = A[0], t = this.t, B = this.mode === 'boss', J = this.mode !== 'menu', d = 15 / (M.bpm * (B ? 1.1 : 1));
      if (s === 0) for (const k of A.slice(1)) this.note(N(r + 12 + k), t, d * 15, 'sawtooth', .055, { a: .15, f: 900 });
      if (J) { if (s % 4 === 0 || (B && s % 8 === 6)) { this.note(140, t, .16, 'sine', .8, { vers: 42 }); } if (s % 8 === 4) { this.souffle(t, .16, .32, 1500); this.note(190, t, .08, 'triangle', .25, { vers: 110 }); } this.souffle(t, s % 4 === 2 ? .07 : .025, s % 2 ? .05 : .1, 7500); if (me % 4 === 3 && s > 11) this.souffle(t, .07, .22, 1300); }
      if (J ? [0, 3, 6, 8, 11, 14].includes(s) : s % 8 === 0) this.note(N(r - 12 + (s === 14 ? 7 : 0)), t, d * 2.2, 'sawtooth', .3, { f: B ? 900 : 520 });
      const n = M.mel[(s + (me % 2 ? 4 : 0)) % 16]; if (n && (J ? me % 8 > 1 : true)) this.note(N(r + 12 + n - (A[2] === 4 && n === 15 ? -1 : 0)), t, d * 2.4, B ? 'square' : 'triangle', B ? .07 : .17, { f: 2600 });
      if (B) this.note(N(r + 24 + [0, 7, 12, 7][s % 4]), t, d, 'square', .035, { f: 2200 });
      this.pas++; this.t += d;
    }
  }
  limite(k, e) { const t = this.c.currentTime; if (t - (this.der[k] || 0) < e) return false; this.der[k] = t; return true; }
  joue(s) {
    if (!this.c || !this.actif || this.c.state !== 'running') return; const t = this.c.currentTime, fx = { fx: 1 };
    switch (s.type || s) {
      case 'tir': if (this.limite('tir', .07)) { this.souffle(t, .05, .1, 1900, 'bandpass', 1, 600); this.note(320 + Math.random() * 60, t, .04, 'square', .035, { ...fx, vers: 120 }); } break;
      case 'mort': if (this.limite('mort', .045)) this.note(260 + Math.random() * 160, t, .07, 'triangle', .13, { ...fx, vers: 90 }); break;
      case 'plus': if (s.fois) { [0, 7, 12, 19, 24].forEach((k, i) => this.note(N(60 + k), t + i * .045, .32, 'triangle', .3, fx)); this.note(70, t, .4, 'sine', .7, { ...fx, vers: 150 }); } else if (this.limite('plus', .05)) { this.ser = t - (this.dp || 0) < .9 ? Math.min(12, (this.ser || 0) + 1) : 0; this.dp = t; const k = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][this.ser]; this.note(N(72 + k), t, .18, 'triangle', .3, fx); this.note(N(79 + k), t + .05, .2, 'sine', .2, fx); } break;
      case 'perte': if (this.limite('perte', .08)) this.note(200, t, .16, 'sawtooth', .17, { ...fx, vers: 70, f: 900 }); break;
      case 'boum': if (this.limite('boum', .06)) { const g = s.r > 1 ? 1 : .35; this.souffle(t, .45 * g + .1, .7 * g, 1400, 'lowpass', 1, 90); this.note(110, t, .35 * g, 'sine', .7 * g, { ...fx, vers: 32 }); } break;
      case 'rayon': this.souffle(t, .5, .6, 3000, 'bandpass', 1, 200); this.note(700, t, .35, 'sawtooth', .16, { ...fx, vers: 80 }); break;
      case 'rebond': if (this.limite('reb', .07)) this.note(1500 + Math.random() * 900, t, .09, 'sine', .07, { ...fx, vers: 700 }); break;
      case 'eclair': if (this.limite('ecl', .09)) { this.souffle(t, .08, .16, 4200, 'highpass', 1); this.note(1100, t, .07, 'sawtooth', .05, { ...fx, vers: 200 }); } break;
      case 'libere': case 'drone': [0, 4, 7, 11].forEach((k, i) => this.note(N(67 + k), t + i * .06, .2, 'triangle', .2, fx)); break;
      case 'casse': this.souffle(t, .3, .55, 900, 'bandpass', 1, 250); this.note(150, t, .2, 'square', .16, { ...fx, vers: 50, f: 800 }); break;
      case 'arme': [0, 5, 12].forEach((k, i) => this.note(N(64 + k), t + i * .07, .16, 'square', .11, { ...fx, f: 3000 })); break;
      case 'roquette': case 'obus': if (this.limite('roq', .1)) this.souffle(t, .5, .2, 700, 'bandpass', 1, 2600); break;
      case 'frappe': this.souffle(t, 1.5, .5, 300, 'bandpass', 1, 3200); this.note(N(81), t, .1, 'square', .08, fx); this.note(N(81), t + .14, .1, 'square', .08, fx); break;
      case 'boss': case 'vague': for (let i = 0; i < (s.type === 'boss' ? 3 : 1); i++) { this.note(330, t + i * .42, .36, 'sawtooth', .17, { ...fx, vers: 495, f: 1800 }); } break;
      case 'bossmort': this.souffle(t, 1.6, .9, 2200, 'lowpass', 1, 60); this.note(90, t, 1.2, 'sine', .9, { ...fx, vers: 24 }); break;
      case 'gagne': [0, 4, 7, 12, 16].forEach((k, i) => this.note(N(64 + k), t + i * .1, .5, 'triangle', .28, fx)); break;
      case 'perdu': [12, 8, 5, 0].forEach((k, i) => this.note(N(50 + k), t + i * .17, .45, 'sawtooth', .17, { ...fx, f: 1000 })); break;
      case 'clic': this.note(N(76), t, .06, 'triangle', .2, fx); break;
      case 'achat': [0, 7, 12].forEach((k, i) => this.note(N(69 + k), t + i * .05, .14, 'triangle', .24, fx)); break;
    }
  }
}
