// Les quatre décors : route, bas-côtés, objets qui défilent et lumière.
import * as T from '../js/three.min.js';
import { p, boite, cyl, bal, fusion } from './modeles.js';
import { hasard } from './sim.js';
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
const bruit = (g, w, h, n, c, a, s = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = c[i % c.length]; g.globalAlpha = Math.random() * a; const r = Math.random() * s + .5; g.fillRect(Math.random() * w, Math.random() * h, r, r); } g.globalAlpha = 1; };
export const LUM = [
  { fond: '#4aa3dc', brume: [52, 105], ciel: '#dff2ff', sol: '#8d9a9c', amb: 1.9, sol2: '#fff3d8', dir: 3, pos: [-9, 20, 9] },
  { fond: '#eab277', brume: [48, 100], ciel: '#ffe2bd', sol: '#a8704a', amb: 1.7, sol2: '#ffd09a', dir: 3.2, pos: [-15, 15, 4] },
  { fond: '#0f1a33', brume: [38, 88], ciel: '#7c9be8', sol: '#2a3352', amb: 2.1, sol2: '#c9d8ff', dir: 2.1, pos: [9, 20, 6] },
  { fond: '#c3dcec', brume: [34, 84], ciel: '#f2faff', sol: '#9db7c9', amb: 1.9, sol2: '#fff6ea', dir: 2.4, pos: [-12, 18, 8] },
];
function route(m) {
  return toile(512, 512, (g, w, h) => {
    if (m === 0) { // dalles de la digue
      g.fillStyle = '#b9b4a6'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = -1; x < 7; x++) { const v = 176 + Math.random() * 20, X = x * 86 + (y % 2) * 43; g.fillStyle = `rgb(${v},${v - 5},${v - 20})`; g.beginPath(); g.roundRect(X + 2, y * 64 + 2, 82, 60, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(X + 6, y * 64 + 4, 74, 3); }
      bruit(g, w, h, 1400, ['#8a8371', '#dcd7c8'], .35);
    } else if (m === 1) {
      g.fillStyle = '#8b6f58'; g.fillRect(0, 0, w, h); bruit(g, w, h, 6000, ['#a98768', '#705743', '#c49c77'], .5, 4);
      g.fillStyle = 'rgba(196,152,110,.55)'; g.fillRect(0, 0, 46, h); g.fillRect(w - 46, 0, 46, h); g.fillStyle = 'rgba(245,226,190,.75)'; for (const y of [30, 286]) g.fillRect(w / 2 - 7, y, 14, 130);
      g.fillStyle = 'rgba(70,50,38,.22)'; g.fillRect(130, 0, 34, h); g.fillRect(348, 0, 34, h);
    } else if (m === 2) {
      g.fillStyle = '#565a66'; g.fillRect(0, 0, w, h); bruit(g, w, h, 5000, ['#6a6f7d', '#444853'], .5, 3);
      g.fillStyle = '#d8dff2'; g.globalAlpha = .7; for (const x of [172, 334]) for (const y of [20, 276]) g.fillRect(x, y, 8, 120); g.fillStyle = '#ffc94d'; g.fillRect(14, 0, 9, h); g.fillRect(w - 23, 0, 9, h); g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,190,90,.10)'; g.beginPath(); g.ellipse(60, 130, 120, 100, 0, 0, 7); g.fill();
    } else {
      g.fillStyle = '#c7d6e0'; g.fillRect(0, 0, w, h); bruit(g, w, h, 3000, ['#ffffff', '#a9bfcd'], .6, 7);
      g.fillStyle = 'rgba(120,145,165,.28)'; for (const x of [120, 158, 340, 378]) g.fillRect(x, 0, 24, h); g.fillStyle = 'rgba(224,120,40,.75)'; for (const y of [0, 256]) { g.fillRect(24, y + 40, 12, 90); g.fillRect(w - 36, y + 40, 12, 90); }
    }
  });
}
function sol(m) {
  return toile(256, 256, (g, w, h) => {
    const c = [['#1f7ec4', '#3c9bdc', '#1766a6'], ['#d79a61', '#e8b27b', '#b97c48'], ['#1a2440', '#222e50', '#141c33'], ['#eaf3f9', '#ffffff', '#cfe0ec']][m]; g.fillStyle = c[0]; g.fillRect(0, 0, w, h);
    if (m === 0) { for (let i = 0; i < 90; i++) { g.strokeStyle = i % 3 ? c[2] : c[1]; g.globalAlpha = .5; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); } g.globalAlpha = 1; bruit(g, w, h, 60, ['#d8f2ff'], .8, 3); } else bruit(g, w, h, 1600, [c[1], c[2]], .5, 6);
  });
}
const fen = n => toile(128, 256, (g, w, h) => { const r = hasard(n); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const a = r(); if (a < .34) { g.fillStyle = a < .2 ? '#ffce7a' : a < .29 ? '#8fc7ff' : '#ff8d5c'; g.fillRect(x * 16 + 4, y * 16 + 4, 9, 8); } } });
const pierre = (r, c, g) => { const geo = new T.IcosahedronGeometry(r, 1), P = geo.attributes.position, mem = {}; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(2)).join(); const f = mem[k] || (mem[k] = .8 + g() * .45); P.setXYZ(i, P.getX(i) * f, P.getY(i) * f, P.getZ(i) * f); } geo.computeVertexNormals(); return p(geo, c); };
const voiture = c => [p(boite(1.3, .5, 2.7), c, 0, .5, 0), p(boite(1.15, .45, 1.4), '#1c2433', 0, .95, .1), ...[-.8, .8].flatMap(z => [-1, 1].map(s => p(cyl(.28, .28, .2, 10), '#14161b', s * .62, .28, z, 0, 0, Math.PI / 2)))];
export const LONG = 96;
export function decor(m, mat) {
  const G = new T.Group(), defile = [], g = hasard(m * 31 + 5), jette = [];
  const ajoute = (geo, x, z, ry = 0, y = 0, ma = mat, s = 1, ombre = 1) => { const q = new T.Mesh(geo, ma); q.position.set(x, y, 0); q.rotation.y = ry; q.scale.setScalar(s); q.castShadow = !!ombre; q.receiveShadow = true; G.add(q); defile.push({ q, z }); return q; };
  const tr = route(m); tr.repeat.set(1, LONG * 1.5 / 12.6); const R = new T.Mesh(new T.PlaneGeometry(12.6, LONG * 1.5), new T.MeshLambertMaterial({ map: tr })); R.rotation.x = -Math.PI / 2; R.position.z = -LONG * .75 + 24; R.receiveShadow = true; G.add(R);
  const ts = sol(m); ts.repeat.set(16, 20); const B = new T.Mesh(new T.PlaneGeometry(160, 200), new T.MeshLambertMaterial({ map: ts })); B.rotation.x = -Math.PI / 2; B.position.set(0, m === 0 ? -4 : -.06, -60); B.receiveShadow = m !== 0; G.add(B);
  if (m === 0) {
    const mur = new T.Mesh(boite(13.9, 4, LONG * 1.5), new T.MeshLambertMaterial({ color: '#8f8b80' })); mur.position.set(0, -2.03, R.position.z); G.add(mur);
    const bloc = fusion([p(boite(.75, 1, 2.7), '#cfc9ba', 0, .5, 0), p(boite(.85, .16, 2.8), '#e6e1d3', 0, 1.05, 0)]), lampe = fusion([p(cyl(.07, .1, 4), '#33414f', 0, 2, 0), p(boite(1, .08, .12), '#33414f', .45, 4, 0), p(boite(.5, .12, .22), ['#fff3c4', 1.6], .85, 3.94, 0)]);
    for (let z = 0; z < LONG; z += 3.2) for (const s of [-1, 1]) ajoute(bloc, s * 6.65, z);
    for (let z = 4; z < LONG; z += 16) { ajoute(lampe, -6.7, z); ajoute(lampe, 6.7, z + 8, Math.PI); }
    const bat = fusion([p(boite(1.7, .8, 5), '#e9eef2', 0, .3, 0), p(new T.ConeGeometry(.95, 1.6, 4), '#e9eef2', 0, .3, -3.2, -Math.PI / 2, 0, Math.PI / 4), p(boite(1.2, .9, 1.7), '#2f5d8f', 0, 1.1, .4), p(boite(1.24, .3, 1.2), '#12202f', 0, 1.25, .2), p(cyl(.04, .04, 1.6), '#33414f', 0, 2.2, .6), p(boite(1.74, .16, 5.02), '#d9462f', 0, .02, 0)]), bouee = fusion([p(cyl(.5, .6, .6), '#e9532f', 0, .2, 0), p(cyl(.14, .3, 1.1), '#f2f2f2', 0, 1, 0), p(bal(.14), ['#ffe08a', 2], 0, 1.65, 0)]);
    for (const [x, z, a] of [[-13, 20, .2], [14, 52, -.3], [-17, 74, .5], [12, 88, 0]]) ajoute(bat, x, z, a, -3.9); for (const [x, z] of [[-10, 46], [10.5, 12], [11, 70], [-11, 92]]) ajoute(bouee, x, z, 0, -4);
    const pile = fusion([p(boite(2.2, 6, 3), '#8f8b80')]); for (let z = 8; z < LONG; z += 24) for (const s of [-1, 1]) ajoute(pile, s * 7.2, z, 0, -3.3);
  } else if (m === 1) {
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, r = .5 + g() * 1.1; ajoute(fusion([pierre(r, ['#b4683c', '#c67e4c', '#9a5632'][i % 3], g)]), s * (7.4 + g() * 3.4), i * LONG / 46, g() * 6, r * .25); }
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, h = 4 + g() * 5, r = 3 + g() * 2; ajoute(fusion([p(cyl(r * .75, r, h * .55, 7), '#b2633a', 0, h * .27, 0), p(cyl(r * .6, r * .74, h * .25, 7), '#d08a56', 0, h * .67, 0), p(cyl(r * .52, r * .6, h * .22, 7), '#a95a34', 0, h * .9, 0)]), s * (15 + g() * 7), i * 6 + g() * 3, g() * 6); }
    const cac = fusion([p(cyl(.22, .25, 2), '#5d8c4a', 0, 1, 0), p(bal(.22), '#5d8c4a', 0, 2, 0), p(cyl(.13, .13, .5), '#5d8c4a', .38, 1.1, 0, 0, 0, 1.57), p(cyl(.13, .13, .7), '#68994f', .6, 1.45, 0), p(cyl(.13, .13, .45), '#5d8c4a', -.35, 1.4, 0, 0, 0, 1.57), p(cyl(.13, .13, .5), '#68994f', -.55, 1.65, 0)]); for (let i = 0; i < 11; i++) ajoute(cac, (i % 2 ? 1 : -1) * (7.8 + g() * 4), i * 8.7 + 3, g() * 6, 0, mat, .8 + g() * .6);
    for (const [x, z] of [[-8.4, 28], [8.6, 66]]) ajoute(fusion(voiture('#8a5a3c')), x, z, .5);
  } else if (m === 2) {
    const trot = new T.Mesh(boite(3, .22, LONG * 1.5), new T.MeshLambertMaterial({ color: '#4a5575' })); trot.position.set(-7.8, .05, R.position.z); G.add(trot); const t2 = trot.clone(); t2.position.x = 7.8; G.add(t2);
    const mats = [1, 2, 3].map(n => new T.MeshLambertMaterial({ color: ['#2c3963', '#33406a', '#283456'][n - 1], emissive: '#ffffff', emissiveMap: fen(n), emissiveIntensity: .95 }));
    for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, h = 8 + g() * 7, b = ajoute(boite(6, h, 7), s * (12.6 + g() * 1.4), Math.floor(i / 2) * 8, 0, h / 2, mats[i % 3], 1, 0); b.receiveShadow = false; }
    const lamp = fusion([p(cyl(.06, .09, 4.4), '#1a2136', 0, 2.2, 0), p(boite(1.1, .08, .1), '#1a2136', .5, 4.4, 0), p(boite(.5, .1, .24), ['#ffd28a', 2.4], .95, 4.34, 0)]); for (let z = 0; z < LONG; z += 16) { ajoute(lamp, -6.9, z); ajoute(lamp, 6.9, z + 8, Math.PI); }
    const halo = new T.MeshBasicMaterial({ color: '#ffb85c', map: toile(128, 128, (c, w) => { const d = c.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(0, 0, w, w); }), transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }); for (let z = 0; z < LONG; z += 16) { const c = new T.CircleGeometry(3.6, 24).rotateX(-Math.PI / 2); ajoute(c, -5.6, z, 0, .03, halo, 1, 0); ajoute(c, 5.6, z + 8, 0, .03, halo, 1, 0); }
    const cs = ['#39507f', '#6c3444', '#3f6a6a', '#4a4f63']; for (let i = 0; i < 9; i++) ajoute(fusion(voiture(cs[i % 4])), (i % 2 ? 1 : -1) * 7.5, i * 10.5 + 5, (g() - .5) * .25, .12);
    const ens = ['#ff4fa0', '#3fe0ff', '#ffb13b']; for (let i = 0; i < 9; i++) ajoute(fusion([p(boite(.14, 2.2, .9), [ens[i % 3], 1.5])]), (i % 2 ? 1 : -1) * 9.3, i * 10.6 + 2, 0, 4 + g() * 2, mat, 1, 0);
  } else {
    for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1; ajoute(fusion([pierre(.6 + g() * .7, '#f4faff', g)]), s * (6.9 + g() * .9), i * LONG / 44, g() * 6, -.1); }
    const sap = fusion([p(cyl(.16, .2, .8), '#6b4a36', 0, .4, 0), ...[0, 1, 2].flatMap(i => [p(new T.ConeGeometry(1.15 - i * .28, 1.3, 8), '#3b6b62', 0, 1.2 + i * .75, 0), p(new T.ConeGeometry(.95 - i * .25, .8, 8), '#f2f9ff', 0, 1.5 + i * .76, 0)])]); for (let i = 0; i < 40; i++) ajoute(sap, (i % 2 ? 1 : -1) * (9 + g() * 10), i * LONG / 40 + g(), g() * 6, 0, mat, .8 + g() * .8);
    const han = fusion([p(new T.CylinderGeometry(2.6, 2.6, 6, 16, 1, false, 0, Math.PI), '#7d93a5', 0, 0, 0, Math.PI / 2, 0, Math.PI / 2), p(boite(2.6, 2, .1), '#33414f', 0, 1, 3.03), p(boite(2.2, .18, .12), ['#ffb02e', 1.5], 0, 2.15, 3.05)]); ajoute(han, -11.5, 22, .9); ajoute(han, 12, 70, -.9);
    const dom = fusion([p(cyl(1.6, 1.9, 1.4, 12), '#8aa0b2', 0, .7, 0), p(bal(1.9, 14, 10), '#eef6fb', 0, 2.5, 0)]); ajoute(dom, 11.5, 30, 0); ajoute(dom, -11.5, 82, 0);
    const bal2 = fusion([p(cyl(.05, .07, 1.5), '#33414f', 0, .75, 0), p(bal(.15), ['#ff6a3c', 2.4], 0, 1.55, 0)]); for (let z = 0; z < LONG; z += 12) for (const s of [-1, 1]) ajoute(bal2, s * 6.3, z);
  }
  return { G, defile, tr, ts, mer: m === 0, fin() { G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== mat) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } }); } };
}
