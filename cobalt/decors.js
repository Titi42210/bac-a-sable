// Les quatre décors : route, bas-côtés, objets qui défilent et lumière.
import * as T from '../js/three.min.js';
import { forme, matiere, image } from './charge.js';
import { hasard } from './sim.js';
export const LONG = 96;
export const LUM = [ // fin d'après-midi en mer, soleil rasant, nuit de ville, matin polaire
  { fond: '#a9b9c2', brume: [30, 92], haut: '#5d8db5', hor: '#f0dcc0', bas: '#3d4a52', sol: '#ffdcaa', dir: 3.6, env: .75, pos: [-14, 15, 2] },
  { fond: '#c99a70', brume: [26, 88], haut: '#7c94ad', hor: '#ffc98e', bas: '#6b4a32', sol: '#ffb875', dir: 4, env: .7, pos: [-17, 11, -3] },
  { fond: '#1b2434', brume: [22, 80], haut: '#101a2e', hor: '#41557a', bas: '#15181f', sol: '#a9c4ff', dir: 1.7, env: 1.15, pos: [11, 17, -6] },
  { fond: '#c3d0d9', brume: [20, 72], haut: '#8fabc2', hor: '#f4e9de', bas: '#8ea0ad', sol: '#ffe9cf', dir: 2.9, env: .8, pos: [-15, 11, 3] },
];
function plan(nom, l, h, rep) { const o = { map: image(`modeles/${nom}_c.webp`).clone(), normalMap: image(`modeles/${nom}_n.webp`, { srgb: 0 }).clone(), roughnessMap: image(`modeles/${nom}_m.webp`, { srgb: 0 }).clone() }; const t = Object.values(o); t.forEach(x => { x.repeat.set(...rep); }); const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshStandardMaterial({ ...o, roughness: 1, metalness: 0 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.tex = t; return m; }
export function decor(m) {
  const G = new T.Group(), F = new T.Group(), g = hasard(m * 31 + 5), lots = new Map(); G.add(F);
  const pose = (k, x, z, { ry = 0, y = 0, s = 1, teinte = '', rz = 0 } = {}) => { const c = k + teinte; if (!lots.has(c)) lots.set(c, { k, teinte, l: [] }); lots.get(c).l.push([x, y, z, ry, s, rz]); };
  const H = LONG * 1.5, R = plan('sol' + m, 12.6, H, [1, H / 12.6]); R.position.z = -H / 2 + 24; G.add(R); let bas = null, eau = null; const autres = [];
  if (m === 0) {
    eau = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ color: '#12455c', roughness: .16, metalness: .1, normalMap: image('modeles/eau_n.webp', { srgb: 0 }) })); eau.material.normalScale.set(.55, .55); eau.material.normalMap.repeat.set(22, 22); eau.rotation.x = -Math.PI / 2; eau.position.set(0, -4, -60); G.add(eau);
    const mur = new T.Mesh(new T.BoxGeometry(13.7, 5, H), new T.MeshStandardMaterial({ color: '#5f5c56', roughness: .95 })); mur.position.set(0, -2.53, R.position.z); G.add(mur);
    for (let z = 0; z < LONG; z += 3) for (const s of [-1, 1]) pose('bloc', s * 6.45, z);
    for (let z = 4; z < LONG; z += 16) { pose('lampe', -6.9, z); pose('lampe', 6.9, z + 8, { ry: Math.PI }); }
    const ponton = new T.MeshStandardMaterial({ color: '#4c4a46', roughness: .95 }); for (const [x, z] of [[-11.2, 14], [11.2, 50], [-11.2, 78]]) { const q = new T.Mesh(new T.BoxGeometry(8, 4, 17), ponton); q.position.set(x, -2.2, z); q.castShadow = q.receiveShadow = true; F.add(q); autres.push(q); const t = ['#9c3b2e', '#2f5d7c', '#8a8d8f', '#b98432']; for (let i = 0; i < 6; i++) pose('cont', x + (i % 2 ? 1.5 : -1.3) + Math.sign(x) * .6, z - 4.6 + Math.floor(i / 2) * 4.5 * (i < 4 ? 1 : .5), { y: i > 3 ? 2.4 : -.2, ry: (g() - .5) * .12 + (i === 4 ? 1.57 : 0), teinte: t[Math.floor(g() * 4)] }); }
    for (const [x, z, a] of [[14, 20, .2], [-14, 48, -.3], [13, 84, 2.8]]) pose('bateau', x, z, { ry: a, y: -4.5, s: 1.15 });
  } else {
    bas = plan('bas' + (m === 2 ? 2 : m), 120, H, m === 2 ? [30, H / 4] : [14, H / 8.57]); bas.position.set(0, -.05, R.position.z); G.add(bas);
  }
  if (m === 1) {
    for (let i = 0; i < 44; i++) pose(i % 3 ? 'roche1' : 'roche2', (i % 2 ? 1 : -1) * (7.6 + g() * 4.5), i * LONG / 44, { ry: g() * 6, s: .45 + g() * .8, teinte: ['#d69a6c', '#c48558', '#e0ac80'][i % 3], y: -.1 });
    for (let i = 0; i < 18; i++) pose('mesa', (i % 2 ? 1 : -1) * (16 + g() * 9), i * LONG / 18, { ry: g() * 6, s: .8 + g() * .6 }); for (let i = 0; i < 12; i++) pose('cactus', (i % 2 ? 1 : -1) * (8 + g() * 4), i * 8 + 3, { ry: g() * 6, s: .8 + g() * .6 });
    pose('voit', -8.3, 28, { ry: .5, teinte: '#8a5a3c', rz: .06 }); pose('voit', 8.5, 66, { ry: 2.4, teinte: '#6d6a60' }); pose('caisse', 7.4, 40, { ry: .4 }); pose('baril', -7.3, 52);
  } else if (m === 2) {
    const c = image('modeles/facade_c.webp'), e = image('modeles/facade_e.webp'); for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, h = 10 + Math.floor(g() * 4) * 3, geo = new T.BoxGeometry(7, h, 7.6), uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * .9 + (i % 5) * .125, uv.getY(k) * h / 26 + (i % 4) * .25); const q = new T.Mesh(geo, new T.MeshStandardMaterial({ map: c, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 1.5, roughness: .6, metalness: .15 })); q.position.set(s * (13.1 + g()), h / 2, Math.floor(i / 2) * 8); q.castShadow = true; F.add(q); autres.push(q); }
    for (let z = 0; z < LONG; z += 16) { pose('lampe', -6.8, z); pose('lampe', 6.8, z + 8, { ry: Math.PI }); } const cs = ['#39507f', '#7a2f34', '#4d5a5e', '#9a9da3']; for (let i = 0; i < 11; i++) pose('voit', (i % 2 ? 1 : -1) * 7.5, i * 8.7 + 4, { ry: (g() - .5) * .3 + (i % 3 ? 0 : 3.14), teinte: cs[i % 4] }); for (let z = 6; z < LONG; z += 24) { pose('bloc', -6.9, z); pose('bloc', 6.9, z + 11, { ry: .3 }); }
    const halo = new T.MeshBasicMaterial({ color: '#ffb45c', map: degrade(), transparent: true, opacity: .26, depthWrite: false, blending: T.AdditiveBlending }), gh = new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2); for (let z = 0; z < LONG; z += 16) for (const [x, d] of [[-5.2, 0], [5.2, 8]]) { const q = new T.Mesh(gh, halo); q.position.set(x, .03, z + d); F.add(q); autres.push(q); }
  } else if (m === 3) {
    for (let i = 0; i < 40; i++) pose(i % 2 ? 'roche1' : 'roche2', (i % 2 ? 1 : -1) * (7 + g() * 1.5), i * LONG / 40, { ry: g() * 6, s: .35 + g() * .5, teinte: '#eaf3fa', y: -.15 }); for (let i = 0; i < 46; i++) pose('sapin', (i % 2 ? 1 : -1) * (9 + g() * 10), i * LONG / 46 + g(), { ry: g() * 6, s: .8 + g() * .7 });
    pose('hangar', -12.5, 20, { ry: 1.1 }); pose('hangar', 12.5, 70, { ry: -1.1 }); pose('radar', 12, 30); pose('radar', -12, 84); pose('cont', 8.8, 50, { ry: .1, teinte: '#5d7480' }); pose('cont', -8.9, 62, { ry: -.1, teinte: '#8d6a45' }); for (let z = 0; z < LONG; z += 14) { pose('lampe', -6.9, z, { s: .8 }); pose('lampe', 6.9, z + 7, { ry: Math.PI, s: .8 }); }
  }
  // Chaque objet est posé deux fois, à une longueur de décor d'écart : la boucle est invisible
  const O = new T.Object3D(); for (const { k, teinte, l } of lots.values()) { const q = new T.InstancedMesh(forme(k), matiere(k, { teinte }), l.length * 2); l.forEach(([x, y, z, ry, s, rz], i) => { for (let c = 0; c < 2; c++) { O.position.set(x, y, z - LONG * c); O.rotation.set(0, ry, rz); O.scale.setScalar(s); O.updateMatrix(); q.setMatrixAt(i * 2 + c, O.matrix); } }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; F.add(q); }
  for (const q of autres) { const d = q.clone(); d.position.z -= LONG; F.add(d); }
  return { G, avance(sc, t) { F.position.z = sc % LONG + 24 - LONG + LONG * 0; for (const x of R.tex) x.offset.y = sc / 12.6 % 1; if (bas) for (const x of bas.tex) x.offset.y = sc * bas.tex[0].repeat.y / H % 1; if (eau) { eau.material.normalMap.offset.set(Math.sin(t * .1) * .1 + t * .006, sc * 22 / 200 + t * .012); } }, fin() { G.traverse(o => { if (o.isMesh) { if (!o.isInstancedMesh) o.geometry.dispose(); o.material.dispose(); } }); for (const x of [...R.tex, ...(bas ? bas.tex : [])]) x.dispose(); } };
}
let dg; export function degrade() { if (dg) return dg; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.4, '#555'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return dg = new T.CanvasTexture(c); }
