// Affiche l'état du jeu (sim.js) en 3D. Ne contient aucune règle.
import * as T from '../js/three.min.js';
import { formes, bossFormes, fusion, p, boite, cyl } from './modeles.js';
import { decor, LUM, LONG } from './decors.js';
import { rayon, DEFILE } from './sim.js';
const MAXI = { ami: 76, fant: 900, cour: 320, cost: 70, boucl: 320, lanc: 50, drone: 180, blind: 20 }, O = new T.Object3D(), C = new T.Color();
const NARME = { rafale: 'MITRAILLEUSE', percant: 'PERFORANT', grenade: 'GRENADES', fusil: 'FUSIL' };
export class Rendu {
  constructor(toile, flottants) {
    this.r = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); this.dpr = Math.min(devicePixelRatio || 1, 2); this.r.setPixelRatio(this.dpr);
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.toneMapping = T.NoToneMapping;
    this.sc = new T.Scene(); this.cam = new T.PerspectiveCamera(50, 1, 1, 170); this.flot = flottants; this.secousse = 0; this.t = 0; this.defil = 0;
    this.hem = new T.HemisphereLight(); this.dir = new T.DirectionalLight(); this.dir.castShadow = true; this.dir.shadow.mapSize.set(1536, 1536); this.dir.shadow.bias = -.0006; this.dir.shadow.normalBias = .04; Object.assign(this.dir.shadow.camera, { left: -13, right: 13, top: 30, bottom: -18, near: 1, far: 90 }); this.sc.add(this.hem, this.dir, this.dir.target); this.dir.target.position.set(0, 0, -14);
    this.mat = new T.MeshLambertMaterial({ vertexColors: true });
    // Matériau des personnages : les jambes bougent directement dans la carte graphique
    this.matP = new T.MeshLambertMaterial({ vertexColors: true });
    this.matP.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aJambe;attribute float iPhase;').replace('#include <begin_vertex>', `#include <begin_vertex>
      if(aJambe>.5){float a=sin(iPhase+(aJambe>1.5?3.1416:0.))*.75;float y=transformed.y-.5;float c=cos(a),n=sin(a);transformed.y=.5+y*c-transformed.z*n;transformed.z=y*n+transformed.z*c;}`); };
    this.ins = {};
    for (const k in MAXI) { const g = formes[k](), m = new T.InstancedMesh(g, this.matP, MAXI[k]); m.ph = new T.InstancedBufferAttribute(new Float32Array(MAXI[k]), 1); g.setAttribute('iPhase', m.ph); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MAXI[k] * 3).fill(1), 3); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.sc.add(m); this.ins[k] = m; }
    const lot = (g, n, o) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial(o), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; this.sc.add(m); return m; };
    this.bal = lot(boite(.075, .075, 1), 900, { fog: false }); this.part = lot(boite(1, 1, 1), 700, {}); this.fum = lot(new T.IcosahedronGeometry(1, 1), 160, { transparent: true, opacity: .38, depthWrite: false });
    this.parts = []; this.fums = []; this.morts = []; this.vols = []; this.ondes = []; this.amis = []; this.obj = new Map(); this.zon = new Map(); this.tex = new Map(); this.bossM = null;
    this.gOnde = new T.RingGeometry(.72, 1, 40).rotateX(-Math.PI / 2); this.gDisc = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2); this.gBoule = new T.IcosahedronGeometry(1, 2); this.gPlan = new T.PlaneGeometry(1, 1);
    this.gFusee = fusion([p(cyl(.11, .11, .6), '#e8ebef', 0, 0, 0, Math.PI / 2), p(new T.ConeGeometry(.11, .26, 8), '#ff5a3c', 0, 0, .42, Math.PI / 2), p(boite(.4, .03, .16), '#454c59', 0, 0, -.26)]);
    this.gAvion = fusion([p(new T.ConeGeometry(.5, 5, 8), '#2454b8', 0, 0, -.6, -Math.PI / 2), p(boite(5, .1, 1.3), '#2f6fe0', 0, 0, .5), p(boite(2, .1, .8), '#2f6fe0', 0, .1, 1.8), p(boite(.1, .9, .9), '#1b3f8f', -.45, .5, 1.6), p(boite(.1, .9, .9), '#1b3f8f', .45, .5, 1.6), p(cyl(.25, .25, .3), ['#62e6ff', 2.4], 0, 0, 2, Math.PI / 2)]);
    this.avion = new T.Mesh(this.gAvion, this.mat); this.avion.visible = false; this.avion.castShadow = true; this.sc.add(this.avion);
    this.gPoteau = fusion([p(cyl(.09, .12, 2.1), '#57616f', 0, 1.05, 0), p(boite(.3, .16, .3), '#39424e', 0, .08, 0), p(boite(.2, .1, .2), ['#62e6ff', 1.8], 0, 2.12, 0)]);
    this.gBarr = fusion([p(boite(3.3, 1.25, .36), '#7b8490', 0, .68, 0), p(boite(3.3, .16, .5), '#39424e', 0, 1.34, 0), ...[-1, 0, 1].map(i => p(boite(.5, .2, .4), '#ffc531', i * 1.25, 1.12, 0)), p(boite(3.4, .2, .7), '#39424e', 0, .1, 0), p(cyl(.17, .2, 1.9), '#39424e', -1.72, .95, 0), p(cyl(.17, .2, 1.9), '#39424e', 1.72, .95, 0)]);
    this.gCaisse = fusion([p(boite(1.7, 1.1, 1.2), '#5d7044', 0, .62, 0), p(boite(1.8, .16, 1.3), '#47572f', 0, 1.18, 0), p(boite(.16, 1.14, 1.26), '#39462a', -.55, .62, 0), p(boite(.16, 1.14, 1.26), '#39462a', .55, .62, 0), p(boite(.3, .18, .08), ['#ffd257', 1.4], 0, 1.05, .64)]);
    this.gBaril = fusion([p(cyl(.45, .45, 1.15, 14), '#e0452c', 0, .58, 0), p(cyl(.47, .47, .08, 14), '#8f2413', 0, .25, 0), p(cyl(.47, .47, .08, 14), '#8f2413', 0, .9, 0), p(cyl(.46, .46, .22, 14), '#ffc531', 0, .58, 0)]);
    const nn = 260, fl = new Float32Array(nn * 3); for (let i = 0; i < nn; i++) { fl[i * 3] = Math.random() * 30 - 15; fl[i * 3 + 1] = Math.random() * 15; fl[i * 3 + 2] = Math.random() * 50 - 38; }
    this.neige = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(fl, 3)), new T.PointsMaterial({ color: '#ffffff', size: .17, transparent: true, opacity: .9 })); this.neige.frustumCulled = false; this.sc.add(this.neige);
    this.taille();
  }
  taille() {
    const w = innerWidth, h = innerHeight, a = w / h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = a; this.cam.fov = a < 1 ? 46 : 40;
    const t = Math.tan(this.cam.fov * Math.PI / 360); this.dist = a < 1 ? Math.min(40, 6.9 / (t * a) + 3.5) : 33; this.incl = a < 1 ? .87 : .78; this.vise = a < 1 ? -this.dist * .285 : -9.5; this.cam.updateProjectionMatrix();
  }
  monde(m) {
    if (this.m === m) return; this.m = m; if (this.dec) { this.sc.remove(this.dec.G); this.dec.fin(); }
    this.dec = decor(m, this.mat); this.sc.add(this.dec.G); const L = LUM[m]; this.sc.background = new T.Color(L.fond); const loin = 10; this.sc.fog = new T.Fog(L.fond, L.brume[0] + loin, L.brume[1] + loin);
    this.hem.color.set(L.ciel); this.hem.groundColor.set(L.sol); this.hem.intensity = L.amb; this.dir.color.set(L.sol2); this.dir.intensity = L.dir; this.dir.position.set(L.pos[0], L.pos[1], L.pos[2] - 14); this.neige.visible = m === 3;
  }
  vide() { for (const g of this.obj.values()) this.sc.remove(g); this.obj.clear(); for (const g of this.zon.values()) this.sc.remove(g); this.zon.clear(); if (this.bossM) this.sc.remove(this.bossM.g); this.bossM = null; for (const v of [...this.vols, ...this.ondes]) this.sc.remove(v.m); this.vols = []; this.ondes = []; this.parts = []; this.fums = []; this.morts = []; this.amis = []; this.avion.visible = false; for (const d of this.flot.children) d.style.opacity = 0; }
  // --- Panneaux chiffrés (textures gardées en réserve)
  panneau(txt, style, w = 256, h = 128) {
    const k = txt + style + w; if (this.tex.has(k)) return this.tex.get(k); if (this.tex.size > 260) { const [a, b] = this.tex.entries().next().value; b.dispose(); this.tex.delete(a); }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), co = { bleu: ['#2f8dff', '#0b4fd0'], rouge: ['#ff5a4e', '#b01222'], vert: ['#26d6a0', '#0a8f74'] }[style];
    if (co) { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, co[0]); d.addColorStop(1, co[1]); g.globalAlpha = .84; g.fillStyle = d; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, w, 7); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 7, w, h * .33); }
    let s = h * (style === 'arme' ? .5 : .84); g.font = `700 ${s}px "Barlow Condensed",sans-serif`; while (g.measureText(txt).width > w * .9) { s *= .92; g.font = `700 ${s}px "Barlow Condensed",sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = h * .09; g.strokeStyle = 'rgba(8,18,40,.75)'; g.strokeText(txt, w / 2, h * .54); g.fillStyle = '#fff'; g.fillText(txt, w / 2, h * .54);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; this.tex.set(k, t); return t;
  }
  creeObjet(o) {
    const g = new T.Group(), me = (geo, x = 0) => { const q = new T.Mesh(geo, this.mat); q.castShadow = true; q.position.x = x; g.add(q); return q; };
    const plan = (w, h, y, z = 0, rx = -.2) => { const q = new T.Mesh(this.gPlan, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false })); q.scale.set(w, h, 1); q.position.set(0, y, z); q.rotation.x = rx; g.add(q); return q; };
    if (o.k === 'porte') { const h = o.petit ? 1.1 : 1.75; g.pan = plan(o.l - .15, h, h / 2 + .2); if (!o.petit) { me(this.gPoteau, -o.l / 2); me(this.gPoteau, o.l / 2); } }
    if (o.k === 'barriere') { me(this.gBarr); g.pan = plan(2.2, 1.1, .82, .35); }
    if (o.k === 'caisse') { me(this.gCaisse); g.pan = plan(1.6, .8, .66, .75); const q = plan(2.9, .9, 1.95, 0); q.material.map = this.panneau(NARME[o.arme], 'arme', 320, 96); }
    if (o.k === 'baril') me(this.gBaril);
    this.sc.add(g); this.obj.set(o.id, g); return g;
  }
  creeBoss(b) {
    const d = bossFormes[b.b], g = new T.Group(), me = f => { const q = new T.Mesh(f(), this.mat.clone()); q.castShadow = true; g.add(q); return q; };
    const r = { g, b: b.b, corps: me(d.corps) }; if (d.tete) r.tete = me(d.tete); if (d.rotor) r.rotor = me(d.rotor); if (d.jambe) { r.j1 = me(d.jambe); r.j2 = me(d.jambe); r.j1.position.set(-.8, 2.75, 0); r.j2.position.set(.8, 2.75, 0); }
    this.sc.add(g); this.bossM = r;
  }
  // --- Effets
  eclats(x, y, z, n, cs, v = 4, s = .13) { for (let i = 0; i < n && this.parts.length < 690; i++) { const a = Math.random() * 6.28, f = v * (.4 + Math.random()); this.parts.push({ x, y, z, vx: Math.cos(a) * f, vy: 2 + Math.random() * v, vz: Math.sin(a) * f, t: .35 + Math.random() * .35, t0: .7, s: s * (.6 + Math.random()), c: cs[i % cs.length] }); } }
  fumee(x, y, z, n, c, s = .5) { for (let i = 0; i < n && this.fums.length < 155; i++) this.fums.push({ x: x + Math.random() - .5, y, z: z + Math.random() - .5, s: s * (.6 + Math.random() * .7), t: .55 + Math.random() * .4, t0: .95, c, vy: 1 + Math.random() }); }
  onde(x, z, r, c, boule) { const q = new T.Mesh(boule ? this.gBoule : this.gOnde, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, fog: false })); q.position.set(x, boule ? .5 : .08, z); this.sc.add(q); this.ondes.push({ m: q, r, t: 0, d: boule ? .24 : .42 }); }
  texte(t, x, y, z, cl = '') { const v = new T.Vector3(x, y, z).project(this.cam), d = this.flot.children[this.nf = ((this.nf || 0) + 1) % this.flot.children.length]; if (!d) return; d.textContent = t; d.className = cl; d.style.left = (v.x * .5 + .5) * 100 + '%'; d.style.top = (-v.y * .5 + .5) * 100 + '%'; d.getAnimations().forEach(a => a.cancel()); d.animate([{ transform: 'translate(-50%,0) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-22px) scale(1.15)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }], { duration: 850, easing: 'ease-out' }); }
  signaux(P, demo) {
    for (const s of P.sig) switch (s.type) {
      case 'mort': if (this.morts.length < 170) this.morts.push({ ...s.e, t: .42 }); this.eclats(s.x, .7, s.z, s.e.type === 'blind' ? 20 : 3, ['#ffd257', '#ff8a3c', '#ffffff'], 3.2, .1); if (s.e.poids > 3) { this.onde(s.x, s.z, 1.8, '#ff9a3c', 1); this.fumee(s.x, .8, s.z, 5, '#4a4f58'); } break;
      case 'choc': this.eclats(s.x, .7, s.z, 4, ['#62e6ff', '#ffffff', '#ff6a4a'], 3, .11); this.morts.push({ ...s.e, t: .3 }); break;
      case 'impact': if (Math.random() < .35) this.eclats(s.x, .8, s.z, 1, ['#ffe9a8'], 2, .07); break;
      case 'boum': this.onde(s.x, s.z, s.r * .8, s.ennemi ? '#ff4a2c' : '#ffb13b', 1); if (s.r > 1) { this.onde(s.x, s.z, s.r * 1.15, '#ffe2a0'); this.eclats(s.x, .5, s.z, 9, ['#ffd257', '#ff7a2c', '#3a3f48'], 6, .17); this.fumee(s.x, .7, s.z, 4, '#5a5f68', .6 + s.r * .12); this.secousse = Math.max(this.secousse, s.gros ? .34 : .18); } break;
      case 'rayon': { const q = new T.Mesh(this.gPlan, new T.MeshBasicMaterial({ color: '#ff8a4a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); q.rotation.x = -Math.PI / 2; q.scale.set(s.r * 2, 32, 1); q.position.set(s.x, .4, -12); this.sc.add(q); this.ondes.push({ m: q, fixe: 1, t: 0, d: .35 }); for (let i = 0; i < 9; i++) this.eclats(s.x, .3, 2 - i * 2.4, 3, ['#ffd257', '#ff6a2c'], 4); this.secousse = .25; break; }
      case 'casse': this.eclats(s.x, .7, s.z, 22, ['#8d96a3', '#ffc531', '#39424e'], 5, .24); this.fumee(s.x, .5, s.z, 4, '#9aa3ad'); this.secousse = Math.max(this.secousse, .16); break;
      case 'plus': if (s.q) { this.texte('+' + s.q, s.x, 2.4, 0, 'plus'); this.onde(s.x, 0, rayon(P.n) + .9, '#52c8ff'); this.eclats(s.x, .4, 0, 5, ['#62e6ff', '#ffffff'], 3, .09); } break;
      case 'perte': this.texte('−' + s.q, s.x + (Math.random() - .5), 2, .5, 'moins'); this.secousse = Math.max(this.secousse, .09); break;
      case 'roquette': case 'obus': { const q = new T.Mesh(this.gFusee, this.mat); q.scale.setScalar(s.type === 'obus' ? 1.7 : 1.25); this.sc.add(q); this.vols.push({ m: q, x: s.x, z: s.z, tx: s.tx, t: 0, d: s.t }); break; }
      case 'frappe': this.avion.visible = true; this.avion.position.set(0, 10, 16); this.av = 0; break;
      case 'bossmort': for (let i = 0; i < 6; i++) this.onde(s.x + Math.random() * 4 - 2, s.z + Math.random() * 4 - 2, 2 + Math.random() * 3, i % 2 ? '#ffb13b' : '#ff5a2c', 1); this.onde(s.x, s.z, 11, '#ffe2a0'); this.eclats(s.x, 1.5, s.z, 90, ['#ffd257', '#ff7a2c', '#d3202c', '#4b525e'], 10, .32); this.fumee(s.x, 1, s.z, 16, '#4a4f58', 1.5); this.secousse = .8; break;
    }
  }
  image(P, dt) {
    this.t += dt; this.defil += P.etat === 'jeu' ? dt * DEFILE : dt * .5; const D = this.dec, sc = this.defil;
    for (const d of D.defile) d.q.position.z = ((d.z + sc) % LONG) - LONG + 24; D.tr.offset.y = (sc / 12.6) % 1; D.ts.offset.y = (sc / 10 + (D.mer ? this.t * .03 : 0)) % 1; if (D.mer) D.ts.offset.x = Math.sin(this.t * .25) * .05;
    // Escouade
    const R = rayon(P.n), nb = Math.min(P.n, MAXI.ami), A = this.ins.ami, am = this.amis, esp = R / Math.sqrt(Math.max(1, nb)), tir = P.etat === 'jeu';
    while (am.length < nb) { const k = am.length, src = am[Math.floor(Math.random() * k)]; am.push({ x: src ? src.x : P.x, z: src ? src.z : 0, ph: Math.random() * 6, n: 1 }); } if (am.length > nb) am.length = nb;
    const incl = Math.max(-.3, Math.min(.3, (P.x - (this.px ?? P.x)) / Math.max(dt, .004) * .03)); this.px = P.x;
    for (let i = 0; i < nb; i++) { const a = am[i], r = nb === 1 ? 0 : esp * Math.sqrt(i + .5), an = i * 2.39996, k = Math.min(1, dt * (17 - Math.min(9, r * 2.4))); a.x += (P.x + Math.cos(an) * r - a.x) * k; a.z += (Math.sin(an) * r * .9 - a.z) * Math.min(1, dt * 8); a.ph += dt * 11; a.n = Math.max(0, a.n - dt * 3); O.position.set(a.x, Math.abs(Math.sin(a.ph)) * .05 + a.n * .5, a.z); O.rotation.set(0, -incl * .6, -incl); O.scale.setScalar(1.12 + a.n * .25); O.updateMatrix(); A.setMatrixAt(i, O.matrix); A.ph.array[i] = a.ph; const f = 1 + a.n * 1.6; A.instanceColor.setXYZ(i, f, f, f); }
    A.count = nb;
    // Ennemis
    const n = {}; for (const k in this.ins) n[k] = 0;
    const pose = (e, mort) => {
      const m = this.ins[e.type], i = n[e.type]; if (i >= MAXI[e.type]) return; n[e.type]++; const f = mort ? 1 - e.t / .42 : 0, dr = e.type === 'drone', bl = e.type === 'blind';
      O.position.set(e.x, dr ? 1.5 + Math.sin(e.ph * .5) * .16 - f * 1.3 : bl ? 0 : Math.abs(Math.sin(e.ph)) * .05 + Math.sin(f * 3.1) * .5, e.z - f * (bl ? 0 : 1.3)); O.rotation.set(mort && !bl ? f * 1.5 : dr ? .15 : 0, Math.PI + (mort ? f * (e.off || 0) * 3 : 0), 0); O.scale.setScalar(mort ? Math.max(.01, 1.08 - f * .75) : 1.08); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.ph.array[i] = e.arret ? 0 : e.ph; const q = e.fl > 0 && !mort ? 2.3 : 1; m.instanceColor.setXYZ(i, q, q, q);
    };
    for (const e of P.ennemis) if (!e.mort) pose(e); for (const e of this.morts) { e.t -= dt; if (e.t > 0) pose(e, 1); } this.morts = this.morts.filter(e => e.t > 0);
    for (const k in this.ins) { const m = this.ins[k]; if (k !== 'ami') m.count = n[k]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.ph.needsUpdate = m.instanceColor.needsUpdate = true; }
    // Balles
    const B = this.bal, cb = { fusil: '#ffe27a', rafale: '#ffb648', percant: '#8ff0ff', grenade: '#b8ff7a' }[P.arme]; let i = 0; O.rotation.set(0, 0, 0); for (const b of P.balles) { if (i >= 900) break; O.position.set(b.x, .8, b.z); O.scale.set(b.a ? 2.4 : b.crit ? 2 : 1, b.a ? 2.4 : 1, b.a ? .35 : P.arme === 'percant' ? 1.7 : 1); O.updateMatrix(); B.setMatrixAt(i, O.matrix); B.setColorAt(i, C.set(b.crit ? '#ffffff' : cb)); i++; } B.count = i; B.instanceMatrix.needsUpdate = B.instanceColor.needsUpdate = true;
    // Particules et fumée
    i = 0; for (const q of this.parts) { q.t -= dt; if (q.t <= 0) continue; q.vy -= 13 * dt; q.x += q.vx * dt; q.y = Math.max(.05, q.y + q.vy * dt); q.z += (q.vz + DEFILE) * dt; O.position.set(q.x, q.y, q.z); O.rotation.set(q.t * 9, q.t * 7, 0); O.scale.setScalar(q.s * Math.min(1, q.t * 4)); O.updateMatrix(); this.part.setMatrixAt(i, O.matrix); this.part.setColorAt(i++, C.set(q.c)); } this.parts = this.parts.filter(q => q.t > 0); this.part.count = i; this.part.instanceMatrix.needsUpdate = this.part.instanceColor.needsUpdate = true;
    i = 0; O.rotation.set(0, 0, 0); for (const q of this.fums) { q.t -= dt; if (q.t <= 0) continue; q.y += q.vy * dt; q.z += DEFILE * dt; const f = q.t / q.t0; O.position.set(q.x, q.y, q.z); O.scale.setScalar(q.s * (1.5 - f) * Math.min(1, f * 2.4)); O.updateMatrix(); this.fum.setMatrixAt(i, O.matrix); this.fum.setColorAt(i++, C.set(q.c)); } this.fums = this.fums.filter(q => q.t > 0); this.fum.count = i; this.fum.instanceMatrix.needsUpdate = this.fum.instanceColor.needsUpdate = true;
    for (const o of this.ondes) { o.t += dt; const f = Math.min(1, o.t / o.d); if (!o.fixe) o.m.scale.setScalar(.2 + o.r * (1 - (1 - f) ** 3)); o.m.material.opacity = .9 * (1 - f); if (f >= 1) { this.sc.remove(o.m); o.m.material.dispose(); o.fin = 1; } } this.ondes = this.ondes.filter(o => !o.fin);
    for (const v of this.vols) { v.t += dt; const f = v.t / v.d; if (f >= 1) { this.sc.remove(v.m); v.fin = 1; continue; } const x = v.x + (v.tx - v.x) * f, y = 1.6 + Math.sin(f * 3.14) * 6 - f * 1.4, z = v.z * (1 - f); v.m.lookAt(x, y, z); v.m.position.set(x, y, z); if (Math.random() < .6) this.fumee(x, y, z, 1, '#e6e8ec', .2); } this.vols = this.vols.filter(v => !v.fin);
    if (this.avion.visible) { this.av += dt; this.avion.position.z = 16 - this.av * 48; if (this.avion.position.z < -70) this.avion.visible = false; }
    // Objets de la route
    const vus = new Set(); for (const o of P.objets) { vus.add(o.id); const g = this.obj.get(o.id) || this.creeObjet(o); g.position.set(o.x, 0, o.z); g.visible = o.z > -60; if (o.k === 'porte') { const neg = o.val < 0 || o.op === '-' || o.op === '/', t = (o.op === '*' ? '×' : o.op === '/' ? '÷' : neg ? '−' : '+') + Math.abs(o.val); g.pan.material.map = this.panneau(t, neg ? 'rouge' : o.charge ? 'vert' : 'bleu', o.petit ? 256 : 320, o.petit ? 84 : 110); g.pan.material.opacity = o.passe ? Math.max(0, .5 - o.z * .3) : 1; const e = o.fl > 0 ? 1.05 : 1; g.scale.set(e, e, 1); } else { g.scale.setScalar(o.fl > 0 ? 1.04 : 1); if (g.pan) g.pan.material.map = this.panneau(String(Math.ceil(o.pv)), 'nu', 192, 96); } if (g.pan && !g.pret) { g.pan.material.needsUpdate = true; g.pret = 1; } }
    for (const [id, g] of this.obj) if (!vus.has(id)) { this.sc.remove(g); g.traverse(q => { if (q.material && q.material !== this.mat) q.material.dispose(); }); this.obj.delete(id); }
    // Zones dangereuses
    const vz = new Set(); for (const z of P.zones) { vz.add(z.id); let g = this.zon.get(z.id); if (!g) { g = new T.Group(); const mt = o => new T.MeshBasicMaterial({ color: '#ff2a1c', transparent: true, opacity: o, depthWrite: false, fog: false }); if (z.couloir) { for (const o of [.2, .5]) { const q = new T.Mesh(this.gPlan, mt(o)); q.rotation.x = -Math.PI / 2; q.scale.set(z.r * 2, 34, 1); q.position.z = -2; g.add(q); } } else { g.add(new T.Mesh(this.gDisc, mt(.25)), new T.Mesh(this.gDisc, mt(.5)), new T.Mesh(this.gOnde, mt(.95))); g.children[0].scale.setScalar(z.r); g.children[2].scale.setScalar(z.r); } this.sc.add(g); this.zon.set(z.id, g); } g.position.set(z.x, .06, z.z); const f = 1 - z.t / z.t0; if (z.couloir) g.children[1].scale.x = z.r * 2 * f; else g.children[1].scale.setScalar(Math.max(.01, z.r * f)); }
    for (const [id, g] of this.zon) if (!vz.has(id)) { this.sc.remove(g); this.zon.delete(id); }
    // Boss
    if (P.boss) { const b = P.boss; if (!this.bossM) this.creeBoss(b); const q = this.bossM, fr = b.b === 2; q.g.position.set(b.x, fr ? Math.sin(this.t * 2) * .25 : 0, b.z); q.g.rotation.z = fr ? -Math.cos(b.t * .55) * .14 : 0; q.g.scale.setScalar(1.12); const f = b.fl > 0 ? 1.6 : 1; q.g.children.forEach(c => c.material.color.setScalar(f)); if (q.tete) q.tete.rotation.y = Math.atan2(P.x - b.x, -b.z) * .9; if (q.rotor) q.rotor.rotation.y += dt * 22; if (q.j1) { q.j1.rotation.x = Math.sin(this.t * 3) * .35; q.j2.rotation.x = -Math.sin(this.t * 3) * .35; q.corps.position.y = Math.abs(Math.sin(this.t * 3)) * .15; } if (b.pv < b.pvm * .4 && Math.random() < .3) this.fumee(b.x, 2.4, b.z, 1, '#3a3f48', .8); } else if (this.bossM) { this.sc.remove(this.bossM.g); this.bossM = null; }
    if (this.neige.visible) { const P2 = this.neige.geometry.attributes.position; for (let k = 0; k < P2.count; k++) { let y = P2.getY(k) - dt * 3.4; P2.setX(k, P2.getX(k) + Math.sin(this.t + k) * dt * .5); if (y < 0) y = 15; P2.setY(k, y); } P2.needsUpdate = true; }
    // Caméra
    this.secousse = Math.max(0, this.secousse - dt * 1.4); const s = this.secousse; this.sx = (this.sx || 0) + ((P.x * .1) - (this.sx || 0)) * Math.min(1, dt * 5); const j = () => (Math.random() - .5) * s;
    this.cam.position.set(this.sx + j(), Math.sin(this.incl) * this.dist + j(), this.vise + Math.cos(this.incl) * this.dist); this.cam.lookAt(this.sx, 0, this.vise); this.r.render(this.sc, this.cam);
  }
  ecran(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }
  allege() { if (this.dpr > 1.3) this.dpr = 1.25; else if (this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.dir.castShadow = false; } else if (this.dpr > .9) this.dpr = .85; else return; this.taille(); }
}
