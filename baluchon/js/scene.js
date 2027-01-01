// La 3D de Baluchon : valises, maison et objets, avec leur poids et leur rebond.
import * as T from 'three';
import { SVGLoader } from '../lib/SVGLoader.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';

const COULEURS = { rouge: '#E0352B', bleu: '#1F62D6', vert: '#129161', violet: '#7A45C4', orange: '#F07A12', rose: '#E8488C', turquoise: '#0CA0A8', jaune: '#F2B211', neutre: '#5B7C86' };
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const canvas = document.createElement('canvas'); canvas.className = 'scene'; canvas.setAttribute('aria-hidden', 'true');
const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .1, 200);
const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .035).texture; scene.environmentIntensity = .62;
const soleil = new T.DirectionalLight('#FFF3E0', 2.3); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .02; soleil.shadow.radius = 5; scene.add(soleil, soleil.target);
const contre = new T.DirectionalLight('#BFE3FF', .7); contre.position.set(-6, 5, -5); scene.add(contre);

// ----- Matières -----
const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .5, ...o });
const NOIR = mat('#1B2A30', { roughness: .42 }), METAL = mat('#D5DEE2', { metalness: 1, roughness: .24 }), GOMME = mat('#131D21', { roughness: .8 }), SANGLE = mat('#20343B', { roughness: .85 });
function matCoque(couleur) {
  const m = mat('#ffffff', { roughness: .3, clearcoat: .75, clearcoatRoughness: .18 });
  const c = new T.Color(couleur), u = { uPart: { value: 1 }, uTemps: { value: 0 }, uVague: { value: 0 }, uPlein: { value: c }, uVide: { value: c.clone().lerp(new T.Color('#F6FBFC'), .8) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal; uniform float uPart, uTemps, uVague; uniform vec3 uPlein, uVide;')
      .replace('#include <color_fragment>', 'float niveau = mix(-1.56, 1.56, uPart) + sin(vLocal.z * 3.2 + uTemps * 9.) * uVague; diffuseColor.rgb = mix(uPlein, uVide, smoothstep(niveau - .012, niveau + .012, vLocal.x));');
  };
  m.userData.u = u; return m;
}

// ----- Géométries -----
const HX = 1.5, HZ = 1.05, EP = .42;
// Demi-coque arrondie, ouverte vers le haut, avec ses nervures.
function demiCoque(hx, hz, ep, ray, nervures) {
  const g = new T.BoxGeometry(2 * hx, 2 * ep, 2 * hz, 44, 14, nervures ? 96 : 28), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
  const pas = 2 * hz / 7.4;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(borne(v.x, -hx + ray, hx - ray), borne(v.y, -ep + ray, ep - ray), borne(v.z, -hz + ray, hz - ray));
    v.sub(c).normalize(); const nx = v.x, ny = v.y; let nz = v.z; c.addScaledVector(v, ray);
    if (nervures) {
      const a = c.z / pas * Math.PI * 2, bord = T.MathUtils.smoothstep(hz - Math.abs(c.z), .16, .34), k = .034 * bord * Math.max(0, -ny), s = Math.tanh(Math.cos(a) * 2.4);
      c.y -= k * s; nz += k * 2.4 * (1 - s * s) * -Math.sin(a) * Math.PI * 2 / pas * 1;
      const l = Math.hypot(nx, ny, nz); n.setXYZ(i, nx / l, ny / l, nz / l);
    } else n.setXYZ(i, nx, ny, nz);
    p.setXYZ(i, c.x, c.y, c.z);
  }
  const ix = g.index.array, garde = [];
  for (let i = 0; i < ix.length; i += 3) if (Math.max(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) < 1e-4) garde.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setIndex(garde); return g;
}
function rectangle(hx, hy, ray, forme = new T.Shape()) {
  forme.moveTo(-hx + ray, -hy); forme.lineTo(hx - ray, -hy); forme.absarc(hx - ray, -hy + ray, ray, -Math.PI / 2, 0); forme.lineTo(hx, hy - ray); forme.absarc(hx - ray, hy - ray, ray, 0, Math.PI / 2);
  forme.lineTo(-hx + ray, hy); forme.absarc(-hx + ray, hy - ray, ray, Math.PI / 2, Math.PI); forme.lineTo(-hx, -hy + ray); forme.absarc(-hx + ray, -hy + ray, ray, Math.PI, Math.PI * 1.5); return forme;
}
const cadre = (hx, hy, ray, e, prof, b = .012) => { const f = rectangle(hx, hy, ray); f.holes.push(rectangle(hx - e, hy - e, Math.max(.02, ray - e), new T.Path())); const g = new T.ExtrudeGeometry(f, { depth: prof, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -prof / 2); return g; };
const bloc = (x, y, z, ray = .05) => { const b = Math.min(ray, z / 2 - .001), g = new T.ExtrudeGeometry(rectangle(x / 2 - b, y / 2 - b, Math.max(.01, ray * .8)), { depth: z - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -(z - 2 * b) / 2); return g; };
const G = {
  coque: demiCoque(HX, HZ, EP, .27, true), doublure: demiCoque(HX - .05, HZ - .05, EP - .05, .23, false), bord: cadre(HX + .008, HZ + .008, .278, .062, .05).rotateX(Math.PI / 2),
  essieu: bloc(.16, .3, .3, .06), roue: new T.CylinderGeometry(.13, .13, .1, 20).rotateX(Math.PI / 2), tube: new T.CylinderGeometry(.036, .036, 1, 12).rotateZ(Math.PI / 2), prise: bloc(.17, .2, 1.02, .07),
  anse: new T.TubeGeometry(new T.CatmullRomCurve3([[-.34, 0], [-.3, .13], [0, .17], [.3, .13], [.34, 0]].map(([x, z]) => new T.Vector3(x, 0, z))), 20, .045, 10), sangle: cadre(HZ + .055, EP + .07, .27, .05, .24).rotateY(Math.PI / 2), boucle: cadre(.21, .19, .06, .06, .05, .02).rotateX(Math.PI / 2), ardillon: bloc(.1, .3, .05, .02).rotateX(Math.PI / 2),
  coin: new T.SphereGeometry(.1, 16, 12),
};
const maille = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

// ----- Ressorts -----
class Ressort {
  constructor(x = 0, k = 170, c = 14) { this.x = this.but = x; this.v = 0; this.k = k; this.c = c; }
  pas(dt) { this.v += ((this.but - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; return Math.abs(this.v) > .004 || Math.abs(this.but - this.x) > .0015; }
  net() { this.x = this.but; this.v = 0; }
}
// Un corps qui tombe, s'écrase un peu et rebondit.
class Corps {
  constructor(o, rebond = .42) { this.o = o; this.y = 0; this.v = 0; this.sol = 0; this.rebond = rebond; this.ecrase = new Ressort(0, 420, 15); this.balance = new Ressort(0, 120, 7); this.taille = new Ressort(1, 260, 17); this.attente = 0; this.choc = null; }
  tombe(h, apres = 0) { this.y = this.sol + h; this.v = 0; this.attente = apres; this.enVol = true; }
  saute(v, tour = 0) { this.v = v; this.y = Math.max(this.y, this.sol + .001); this.enVol = true; this.balance.v += tour; }
  pas(dt) {
    if (this.attente > 0) { this.attente -= dt; this.o.visible = this.attente <= 0; return true; }
    this.o.visible = true; let vif = false;
    if (this.enVol) {
      vif = true; this.v -= 19 * dt; this.y += this.v * dt;
      if (this.y <= this.sol) { const f = -this.v; this.y = this.sol; this.ecrase.v += f * .62; this.choc?.(f); if (f > 1.1) { this.v = f * this.rebond; this.balance.v += (Math.random() - .5) * f * .35; } else { this.v = 0; this.enVol = false; } }
    }
    for (const x of [this.ecrase, this.balance, this.taille]) if (x.pas(dt)) vif = true;
    return vif;
  }
  net() { this.attente = 0; this.y = this.sol; this.v = 0; this.enVol = false; this.ecrase.net(); this.balance.net(); this.taille.net(); this.o.visible = true; }
}

// ----- La valise -----
class Valise {
  constructor(couleur) {
    const c = COULEURS[couleur] || COULEURS.neutre; this.m = matCoque(c); const doux = mat(new T.Color(c).lerp(new T.Color('#FFF6EA'), .62), { roughness: .95, side: T.BackSide, sheen: .6 });
    this.o = new T.Group(); const v = this.o;
    const moitie = () => { const g = new T.Group(); g.add(maille(G.coque, this.m), maille(G.doublure, doux), maille(G.bord, NOIR, 0, -.02, 0)); for (const z of [-.72, .72]) { const e = new T.Group(); e.position.set(-HX - .06, -.21, z); e.add(maille(G.essieu, NOIR), maille(G.roue, GOMME, -.13, 0, 0), maille(new T.CylinderGeometry(.055, .055, .108, 14).rotateX(Math.PI / 2), METAL, -.13, 0, 0)); g.add(e); } return g; };
    v.add(moitie()); this.pivot = new T.Group(); this.pivot.position.z = -HZ; const haut = moitie(); haut.rotation.x = Math.PI; haut.position.z = HZ; this.pivot.add(haut); v.add(this.pivot);
    this.poignee = new T.Group(); this.tubes = [-.42, .42].map(z => maille(G.tube, METAL, 0, -.2, z)); this.poignee.add(...this.tubes, maille(G.prise, NOIR, 0, -.2, 0)); v.add(this.poignee);
    const anse = maille(G.anse, NOIR, 0, -.2, HZ - .02); v.add(anse);
    this.liens = [-.62, .62].map(x => { const s = new T.Group(); s.position.x = x; const b = maille(G.boucle, METAL, 0, EP + .105, 0); s.add(maille(G.sangle, SANGLE), b, maille(G.ardillon, METAL, 0, EP + .12, 0)); s.scale.setScalar(.001); s.visible = false; v.add(s); return s; });
    this.ouvre = new Ressort(0, 60, 8.5); this.tire = new Ressort(.35, 130, 11); this.lien = new Ressort(0, 240, 15); this.part = new Ressort(1, 46, 6); this.t = 0;
  }
  pas(dt) {
    this.t += dt; let vif = false; for (const x of [this.ouvre, this.tire, this.lien, this.part]) if (x.pas(dt)) vif = true;
    if (this.ouvre.x < 0) { this.ouvre.x = 0; this.ouvre.v *= -.35; }
    this.pivot.rotation.x = -this.ouvre.x; const sorti = Math.max(.02, this.tire.x); this.poignee.position.x = HX + sorti; this.tubes.forEach(t => { t.scale.x = sorti; t.position.x = -sorti / 2; }); const l = Math.max(.001, this.lien.x); this.liens.forEach(s => { s.visible = l > .02; s.scale.set(1, l, l); });
    const u = this.m.userData.u; u.uPart.value = this.part.x; u.uTemps.value = this.t; u.uVague.value = this.part.x > .985 || this.part.x < .01 ? 0 : borne(Math.abs(this.part.v) * .09, 0, .11); return vif;
  }
  net() { [this.ouvre, this.tire, this.lien, this.part].forEach(x => x.net()); this.pas(0); }
}

// ----- La maison -----
class Maison {
  constructor() {
    const o = this.o = new T.Group(), mur = mat('#FFF7EC', { roughness: .8 }), tuile = mat('#D9573F', { roughness: .6 }), bois = mat('#2F7F86', { roughness: .45, clearcoat: .4 }), pierre = mat('#B9C8CC', { roughness: .85 });
    const f = new T.Shape(); f.moveTo(-1.12, 0); f.lineTo(1.12, 0); f.lineTo(1.12, 1.5); f.lineTo(0, 2.45); f.lineTo(-1.12, 1.5); f.closePath();
    const m = new T.ExtrudeGeometry(f, { depth: 1.5, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }); m.translate(0, .08, -.75); o.add(maille(m, mur), maille(bloc(2.7, .16, 2, .06), pierre, 0, .06, 0));
    for (const s of [-1, 1]) { const p = maille(bloc(1.86, .17, 2.05, .07), tuile, s * .68, 2.08, 0); p.rotation.z = -s * .705; o.add(p); for (let i = 0; i < 4; i++) { const l = maille(bloc(.09, .06, 2.07, .03), tuile, -s * .7 + s * (.35 + i * .42), .1, 0); p.add(l); } }
    o.add(maille(bloc(.34, .8, .34, .05), pierre, .62, 2.35, -.35), maille(bloc(.44, .12, .44, .04), tuile, .62, 2.77, -.35));
    this.porte = new T.Group(); this.porte.position.set(.24, .16, .83); this.porte.add(maille(bloc(.56, 1, .08, .04), bois, .28, .5, 0), maille(new T.SphereGeometry(.045, 14, 10), METAL, .47, .48, .07)); o.add(maille(bloc(.7, 1.08, .06, .04), mat('#4A3B35'), .52, .68, .785), this.porte);
    o.add(maille(bloc(.8, .1, .4, .04), pierre, .52, .17, 1.05));
    this.fenetres = [[-.52, .78, .5, .56], [-.5, 1.52, .42, .42], [.5, 1.52, .42, .42]].map(([x, y, w, h], i) => {
      const verre = new T.MeshStandardMaterial({ color: '#33505A', emissive: '#FFB52E', emissiveIntensity: 1.6, roughness: .25 }), g = new T.Group(); g.position.set(x, y, .8);
      g.add(maille(bloc(w + .12, h + .12, .06, .03), mur), maille(bloc(w, h, .07, .02), verre), maille(bloc(.035, h, .1, .01), mur), maille(bloc(w, .035, .1, .01), mur));
      const volets = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * (w / 2 + .05), 0, .07); p.add(maille(bloc(w / 2 + .04, h + .1, .05, .02), bois, -s * (w / 4 + .02), 0, 0)); for (let k = -2; k < 3; k++) p.add(maille(bloc(w / 2 - .06, .025, .07, .01), bois, -s * (w / 4 + .02), k * h / 6, 0)); g.add(p); return p; });
      o.add(g); return { verre, volets, r: new Ressort(0, 90, 9) };
    });
    this.ferme = new Ressort(0, 90, 9);
  }
  regler(part, plein) { this.fenetres.forEach((f, i) => { f.r.but = plein || part >= (i + 1) / 3.6 ? 1 : 0; }); this.ferme.but = plein ? 1 : 0; }
  pas(dt) { let vif = this.ferme.pas(dt); this.porte.rotation.y = -(1 - this.ferme.x) * .95; for (const f of this.fenetres) { if (f.r.pas(dt)) vif = true; f.volets.forEach((v, i) => { v.rotation.y = (i ? 1 : -1) * (1 - f.r.x) * 2.75; }); f.verre.emissiveIntensity = 1.6 * borne(1 - f.r.x * 1.3, 0, 1); } return vif; }
  net() { this.fenetres.forEach(f => f.r.net()); this.ferme.net(); this.pas(0); }
}

// ----- Les objets : les dessins de js/dessins.js, gonflés en volume -----
const PALETTE = [['#E8503A', '#FFC9A8'], ['#2C6FDB', '#BFD9FF'], ['#F5B21B', '#FFF0B8'], ['#1B9E77', '#BDEBD2'], ['#E95D96', '#FFD0E0'], ['#0FA3AD', '#BDEEF0'], ['#F2822B', '#FFE0B5'], ['#5568C8', '#D3DAFF'], ['#DCE9EE', '#3D8BEA'], ['#FFC21F', '#FF8A1E'], ['#D8336B', '#3A2A33']];
const TEINTES = { culotte: 1, chaussettes: 0, tshirt: 2, short: 5, pantalon: 7, pull: 0, pyjama: 7, chaussures: 0, manteau: 3, impermeable: 2, maillot: 4, serviette: 5, tongs: 6, casquette: 1, lunettes: 0, rando: 6, gourde: 5, duvet: 3, lampe: 2, combi: 0, gants: 1, bonnet: 0, masque: 6, bottes: 7, thermique: 7, skichaussettes: 5, dents: 5, cheveux: 4, livre: 1, jeu: 0, crayons: 2, casque: 7, tenue: 4, flacon: 5, tube: 4, rasoir: 1, carte: 1, papier: 5, portefeuille: 6, ecouteurs: 7, pharmacie: 0, cles: 2, chargeur: 3, sac: 6, parasol: 0, glaciere: 1, seau: 2, tente: 6, casserole: 7, lanterne: 0, chaise: 3, ski: 0, tasse: 0, couche: 5, biberon: 4, poussette: 7, lit: 1, autre: 4, velo: 0, tuba: 5, photo: 7, ballon: 0, parapluie: 4, ordinateur: 7, tablette: 1, poisson: 5, os: 2, ceinture: 6, montre: 1, chaussons: 4, sacados: 3, chemise: 1, argent: 3, gamelle: 0, voiture: 0, levresrouge: 10, palette: 10, pinceau: 4, sechoir: 7, bague: 2, oreiller: 5, vernis: 0, soleil: 9, nuage: 8, pluie: 8, flocon: 5, plaid: 0, outil: 7 };
const mats = new Map(), pate = c => mats.get(c) || mats.set(c, mat(c, { roughness: .46, clearcoat: .35, clearcoatRoughness: .4 })).get(c);
const moules = new Map(), svg = new SVGLoader();
function objet(code) {
  const f = window.DESSINS.forme(code);
  if (!moules.has(f)) {
    const g = new T.Group(), brun = f === 'doudou'; const [a, b] = brun ? ['#B9783F', '#F0CFA0'] : PALETTE[TEINTES[f] ?? 4];
    let k = 0;
    for (const p of svg.parse(`<svg xmlns="http://www.w3.org/2000/svg">${window.DESSINS.trace(f)}</svg>`).paths) {
      const cl = p.userData.node.getAttribute('class'), z = k++ * .22;
      if (cl[0] === 'l' || cl === 'eclat') {
        const ray = cl.includes('gros') ? 2.7 : cl === 'eclat' ? 1.6 : 1.15, m = pate(cl === 'eclat' ? '#FFFFFF' : f === 'flocon' ? '#6FC3E8' : '#22383F');
        for (const s of p.subPaths) { const pts = s.getPoints(8), avant = cl.includes('gros') ? 3.4 : 8.3 + z; if (pts.length < 2 || s.getLength() < .5) { const d = maille(new T.SphereGeometry(ray * 1.15, 12, 10), m, pts[0].x, pts[0].y, avant); g.add(d); continue; }
          const c = new T.CurvePath(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > .01) c.add(new T.LineCurve3(new T.Vector3(pts[i - 1].x, pts[i - 1].y, avant), new T.Vector3(pts[i].x, pts[i].y, avant)));
          g.add(maille(new T.TubeGeometry(c, Math.max(6, pts.length * 2), ray, 8), m)); for (const e of [pts[0], pts.at(-1)]) g.add(maille(new T.SphereGeometry(ray, 10, 8), m, e.x, e.y, avant)); }
      } else {
        const x = new T.ExtrudeGeometry(SVGLoader.createShapes(p), { depth: cl === 'b' ? 3.8 : 3, bevelSize: 1.5, bevelOffset: -1.1, bevelThickness: 2.3, bevelSegments: 5, curveSegments: 10 }); x.translate(0, 0, 2 + z);
        g.add(maille(x, pate(cl === 'a' ? a : cl === 'b' ? b : '#FFFFFF')));
      }
    }
    // Le repère des dessins a son axe vertical vers le bas : on le retourne d'un demi-tour.
    g.children.forEach(x => { x.position.x -= 24; x.position.y -= 24; x.position.z -= 5; }); const dedans = new T.Group(); dedans.add(g); g.scale.set(1 / 48, -1 / 48, 1 / 48);
    g.traverse(x => { if (x.isMesh) { x.material = x.material.clone(); x.material.side = T.DoubleSide; } }); moules.set(f, dedans);
  }
  return moules.get(f).clone();
}

// ----- Mise en scène -----
let type = '', cle = '', hote = null, larg = 0, haut = 0, prevu = false, avant = 0, u = 1, acteurs = new Map(), sac = null, decor = new T.Group(), confettis = null; scene.add(decor);
const vus = new Map();
const attendre = () => { if (!prevu) { prevu = true; avant = 0; requestAnimationFrame(boucle); } };
function boucle(t) {
  prevu = false; if (!hote?.isConnected) return; const dt = Math.min(.05, avant ? (t - avant) / 1000 : 1 / 60); avant = t; const n = Math.max(1, Math.ceil(dt * 150)); let vif = false;
  for (let i = 0; i < n; i++) { vif = false; for (const a of acteurs.values()) if (a.pas(dt / n)) vif = true; if (confettis?.pas(dt / n)) vif = true; }
  r.render(scene, camera); if (vif) { prevu = true; requestAnimationFrame(boucle); }
}
function vider() { acteurs.clear(); decor.clear(); confettis = null; sac = null; }
function installer(h, nouveau, w, ht) { hote = h; if (canvas.parentNode !== h) h.prepend(canvas); if (w !== larg || ht !== haut || nouveau) { larg = w; haut = ht; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); r.setSize(w, ht, false); canvas.style.width = w + 'px'; canvas.style.height = ht + 'px'; camera.aspect = w / ht; } }
const DEBOUT = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
const ombre = opacite => new T.ShadowMaterial({ opacity: opacite, color: '#0B2A33' });

// Un acteur debout sur le quai : une valise ou la maison.
function acteur(x) {
  const g = new T.Group(), penche = new T.Group(), modele = x.t === 'm' ? new Maison() : new Valise(x.c); g.add(penche);
  if (x.t === 'm') { modele.o.scale.setScalar(.98); modele.o.rotation.y = -.42; } else { const d = new T.Group(); modele.o.quaternion.copy(DEBOUT); modele.o.position.y = HX + .28; d.rotation.y = -.5; d.add(modele.o); d.scale.setScalar(x.t === 'e' || x.t === 'b' ? .76 : .95); penche.add(d); }
  if (x.t === 'm') penche.add(modele.o);
  const corps = new Corps(g), a = { g, corps, modele, regler(y, d) { if (x.t === 'm') modele.regler(y.part, y.plein); else { modele.part.but = y.part; modele.lien.but = y.plein ? 1 : 0; modele.tire.but = y.plein ? .62 : .3; } if (d) modele.net(); },
    pas(dt) { let v = corps.pas(dt); if (corps.attente <= 0 && modele.pas(dt)) v = true; const e = borne(corps.ecrase.x, -.3, .3); g.position.y = a.base + corps.y; penche.scale.set(1 + e * .5, 1 - e, 1 + e * .5); penche.rotation.z = corps.balance.x * .35; return v; } };
  return a;
}
function quai(h, id, sacs) {
  const cadreH = h.getBoundingClientRect(); if (!cadreH.width) return; const neuf = type !== 'quai' || cle !== id || acteurs.size !== sacs.length || sacs.some(x => !acteurs.has(x.id));
  installer(h, neuf, Math.round(cadreH.width), Math.round(cadreH.height)); type = 'quai'; cle = id; if (neuf) vider(); else decor.children.filter(x => x.userData.marche).forEach(x => decor.remove(x));
  // Caméra de face et objets inclinés : une unité vaut toujours u pixels à l'écran.
  u = 34; const d = haut / u / 2 / Math.tan(T.MathUtils.degToRad(9)); camera.fov = 18; camera.position.set(0, 0, d); camera.lookAt(0, 0, 0); camera.near = d - 14; camera.far = d + 14; camera.updateProjectionMatrix();
  soleil.position.set(4.5, 9, 9); soleil.target.position.set(0, 0, 0); const s = soleil.shadow.camera, m = Math.max(larg, haut) / u / 2 + 3; Object.assign(s, { left: -m, right: m, top: m, bottom: -m, near: .1, far: 40 }); s.updateProjectionMatrix(); soleil.position.multiplyScalar(1.3);
  const sombre = matchMedia('(prefers-color-scheme:dark)').matches, rangs = new Map();
  sacs.forEach((x, i) => {
    const b = h.querySelector(`[data-sac="${x.id}"]`).getBoundingClientRect(), px = b.left + b.width / 2 - cadreH.left, py = b.top - cadreH.top + 128; rangs.set(Math.round(py), py);
    let a = acteurs.get(x.id); if (!a) { a = acteur(x); acteurs.set(x.id, a); decor.add(a.g); const k = id + '/' + x.id, vu = vus.get(k); a.regler(vu || { part: 0, plein: false }, true); if (!calme()) a.corps.tombe(5.5 + i * .4, .05 + i * .09); a.g.rotation.x = .17; }
    a.g.position.x = (px - larg / 2) / u; a.base = (haut / 2 - py) / u; const e = { part: x.part, plein: x.plein }; vus.set(id + '/' + x.id, e); a.regler(e, calme()); if (calme()) a.corps.net();
  });
  const marche = mat(sombre ? '#27434B' : '#FFFFFF', { roughness: .75 });
  for (const py of rangs.values()) { const o = maille(bloc(larg / u - .5, .3, 3.3, .13), marche, 0, (haut / 2 - py) / u, 0); o.geometry.translate(0, -.15, 0); o.rotation.x = .17; o.userData.marche = true; decor.add(o); }
  attendre();
}
function touche(id) { const a = acteurs.get(id); if (type !== 'quai' || !a || calme()) return 0; a.corps.saute(5.4, 2.5); attendre(); return 330; }

// La valise ouverte : chaque objet coché tombe dedans.
const COLS = 4, RANGS = 3;
function place(i, n) { const parCouche = COLS * RANGS, couche = Math.floor(i / parCouche), k = i % parCouche, h = (a) => { const s = Math.sin((i + 1) * a) * 43758.5; return s - Math.floor(s); }; const ep = Math.min(.17, .5 / Math.ceil(n / parCouche)); const ordre = [5, 6, 1, 9, 2, 10, 4, 7, 0, 11, 3, 8][k]; return { x: (ordre % COLS - (COLS - 1) / 2) * .68 + (h(12.9) - .5) * .14, z: (Math.floor(ordre / COLS) - 1) * .6 + (h(78.2) - .5) * .12, y: -EP + .16 + couche * ep, r: (h(37.7) - .5) * 1.1 }; }
class Interieur {
  constructor(x) {
    this.x = x; this.g = new T.Group(); this.corps = new Corps(this.g, .4); this.tour = new Ressort(-.2, 50, 7); this.mille = new Map(); this.n = x.total;
    if (x.t === 'm') { this.modele = new Maison(); this.modele.o.scale.setScalar(1.08); this.modele.o.position.y = -.42; this.tour.but = this.tour.x = -.45; } else { this.modele = new Valise(x.c); this.modele.tire.but = 0; this.modele.tire.net(); this.modele.ouvre.but = 1.82; }
    this.dedans = new T.Group(); this.pivot = new T.Group(); this.pivot.add(this.modele.o, this.dedans); this.g.add(this.pivot);
  }
  regler(ids, plein, part, direct) {
    const m = this.modele; if (this.x.t === 'm') { const avantN = this.nb; this.nb = ids.length; m.regler(part, plein); if (avantN !== undefined && this.nb > avantN && !direct) this.corps.saute(plein ? 5 : 2.2, plein ? 3 : 0); if (direct) m.net(); if (plein && this.plein === false) fete(this.x.c); this.plein = plein; return; }
    const pris = new Set([...this.mille.values()].filter(o => !o.part).map(o => o.i));
    for (const [id, o] of this.mille) if (!ids.includes(id) && !o.part) { o.part = true; o.corps.saute(6.5); o.corps.taille.but = 0; pris.delete(o.i); }
    for (const id of ids) { const vieux = this.mille.get(id); if (vieux && !vieux.part) continue; if (vieux) this.dedans.remove(vieux.g); let i = 0; while (pris.has(i)) i++; pris.add(i);
      const g = new T.Group(), q = objet(this.x.codes?.[id] || id), p = place(i, this.n); q.rotation.x = -Math.PI / 2; g.add(q); g.rotation.y = p.r; g.position.set(p.x, p.y, p.z); const c = new Corps(g, .45); c.sol = p.y; c.taille.x = c.taille.but = .92; const o = { g, corps: c, i, p };
      if (!direct) { c.tombe(3.1); o.vrille = new Ressort(1, 60, 9); o.vrille.but = 0; c.taille.x = .35; c.choc = f => { if (f > 2) { this.corps.ecrase.v += f * .16; for (const a of this.mille.values()) if (a !== o && !a.part && a.corps.y <= a.corps.sol + .01 && a.p.y >= p.y - .02 && Math.hypot(a.p.x - p.x, a.p.z - p.z) < .95) a.corps.saute(f * .2); } }; } else c.net(); this.mille.set(id, o); this.dedans.add(g); }
    if (plein !== this.plein) {
      const premier = this.plein === undefined; this.plein = plein; clearTimeout(this.minuteur);
      const fermer = () => { m.ouvre.but = plein ? 0 : 1.82; m.ouvre.k = plein ? 90 : 60; this.tour.but = plein ? -.42 : -.2; attendre(); if (plein) this.minuteur = setTimeout(() => { m.lien.but = 1; m.tire.but = .45; if (!premier && !calme()) { this.corps.saute(4.8, 3); fete(this.x.c); } attendre(); }, 420); else { m.lien.but = 0; m.tire.but = 0; } };
      if (plein && !premier) this.minuteur = setTimeout(fermer, 750); else fermer();
    }
  }
  pas(dt) {
    let v = this.corps.pas(dt); if (this.tour.pas(dt)) v = true; if (this.modele.pas(dt)) v = true; const e = borne(this.corps.ecrase.x, -.25, .25); this.g.position.y = this.corps.y; this.g.scale.set(1 + e * .4, 1 - e, 1 + e * .4); this.pivot.rotation.y = this.tour.x; this.pivot.rotation.z = this.corps.balance.x * .25;
    for (const [id, o] of this.mille) { if (o.corps.pas(dt)) v = true; o.vrille?.pas(dt); const c = o.corps, s = Math.max(.001, c.taille.x) * .78, k = borne(c.ecrase.x, -.35, .35); o.g.position.y = c.y; o.g.scale.set(s * (1 + k * .5), s * (1 - k), s * (1 + k * .5)); o.g.rotation.set((o.vrille?.x || 0) * 2.2 + c.balance.x * .15, o.p.r + (o.vrille?.x || 0) * 3, c.balance.x * .2); if (o.part && c.taille.x < .04) { this.dedans.remove(o.g); this.mille.delete(id); } }
    this.dedans.visible = this.modele.ouvre ? this.modele.ouvre.x > .04 : false; return v;
  }
}
function fete(c) {
  const n = 70, m = new T.InstancedMesh(new T.BoxGeometry(.12, .015, .07), new T.MeshStandardMaterial({ roughness: .5 }), n), o = new T.Object3D(), l = [], k = [COULEURS[c], '#FFC93C', '#FFFFFF', '#0FA3AD'].map(x => new T.Color(x));
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = 1 + Math.random() * 2.6; l.push({ x: 0, y: .6, z: 0, vx: Math.cos(a) * f, vy: 4.5 + Math.random() * 4, vz: Math.sin(a) * f * .7, a, b: Math.random() * 9 }); m.setColorAt(i, k[i % 4]); }
  if (confettis) decor.remove(confettis.m); m.frustumCulled = false; decor.add(m); let t = 0;
  confettis = { m, pas(dt) { t += dt; if (t > 3) { decor.remove(m); confettis = null; return true; } l.forEach((p, i) => { p.vy -= 9 * dt; p.vx *= 1 - .9 * dt; p.vz *= 1 - .9 * dt; if (p.vy < -2.2) p.vy = -2.2; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.a + t * p.b, t * p.b * .6, p.a); o.scale.setScalar(borne((3 - t) * 2, 0, 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; return true; } };
}
function cadrerSac(maison) {
  camera.fov = 26; const a = larg / haut, k = Math.max(1, 1.12 / a) * 1.42; camera.position.set(0, (maison ? 3.2 : 5.7) * k, (maison ? 7.8 : 6.6) * k); camera.lookAt(0, maison ? 1.15 : .52, maison ? 0 : -.3); camera.near = 1; camera.far = 40; camera.updateProjectionMatrix();
  soleil.position.set(3.4, 7.5, 4.6); soleil.target.position.set(0, 0, 0); const s = soleil.shadow.camera; Object.assign(s, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 20 }); s.updateProjectionMatrix();
}
function interieur(h, id, x) {
  const b = h.getBoundingClientRect(); if (!b.width) return; const neuf = type !== 'sac' || cle !== id; installer(h, neuf, Math.round(b.width), Math.round(b.height)); type = 'sac'; cle = id; cadrerSac(x.t === 'm');
  if (neuf) { vider(); sac = new Interieur(x); acteurs.set('sac', sac); decor.add(sac.g); const sol = new T.Mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), ombre(.26)); sol.position.y = -.47; sol.receiveShadow = true; decor.add(sol); }
  sac.n = x.total; sac.x.codes = x.codes; sac.regler(x.ids, x.plein, x.part, neuf || calme()); vus.set(id, { part: x.part, plein: x.plein }); if (calme()) { sac.modele.net?.(); sac.corps.net(); } attendre();
}

// Une photo de valise, pour les petites vignettes.
const photos = new Map();
function photo(x, taille = 200) {
  const k = [x.t, x.c, x.part?.toFixed(2), x.plein, taille].join(); if (photos.has(k)) return photos.get(k);
  const a = acteur(x), sc = decor, l = larg, ht = haut, vis = sc.visible, cam = camera.clone(), p0 = soleil.position.clone(); a.base = 0; a.regler(x, true); a.g.rotation.x = .17; a.pas(0); sc.visible = false; scene.add(a.g);
  r.setPixelRatio(1); r.setSize(taille, taille * 1.3, false); camera.fov = 18; camera.aspect = 1 / 1.3; const e = x.t === 'e' || x.t === 'b' ? .8 : 1; camera.position.set(0, 1.72 * e, 13.6 * e); camera.lookAt(0, 1.72 * e, 0); camera.near = 1; camera.far = 40; camera.updateProjectionMatrix();
  soleil.position.set(4.5, 9, 9); const s = soleil.shadow.camera; Object.assign(s, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 30 }); s.updateProjectionMatrix();
  r.render(scene, camera); const url = canvas.toDataURL('image/webp', .9); scene.remove(a.g); sc.visible = vis; soleil.position.copy(p0); camera.copy(cam); larg = haut = 0; type = ''; photos.set(k, url); if (photos.size > 60) photos.delete(photos.keys().next().value); return url;
}
// Sert à fabriquer les images du dossier objets/.
function photoObjet(f, taille = 192) {
  const o = objet(f), p = new T.Group(); o.scale.setScalar(1); p.add(o); p.rotation.set(.28, -.5, 0); const vis = decor.visible; decor.visible = false; scene.add(p); r.setPixelRatio(1); r.setSize(taille, taille, false); camera.fov = 20; camera.aspect = 1; camera.position.set(0, 0, 3.55); camera.lookAt(0, 0, 0); camera.near = .5; camera.far = 10; camera.updateProjectionMatrix();
  soleil.position.set(2.2, 4, 4.4); const s = soleil.shadow.camera; Object.assign(s, { left: -1, right: 1, top: 1, bottom: -1, near: .5, far: 12 }); s.updateProjectionMatrix(); r.render(scene, camera); const url = canvas.toDataURL('image/webp', .92); scene.remove(p); decor.visible = vis; type = ''; larg = haut = 0; return url;
}
canvas.addEventListener('webglcontextrestored', attendre);
window.SCENE = { get mesure() { return r.info.render; }, quai, interieur, touche, photo, photoObjet, quitter() { hote = null; canvas.remove(); } };
dispatchEvent(new Event('scene'));
