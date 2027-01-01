// Modèles 3D fabriqués avec des formes simples, fusionnées en une seule pièce colorée.
import * as T from '../js/three.min.js';
const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(1, 1, 1);
// p(forme, couleur, x,y,z, rx,ry,rz, jambe) ; jambe : 1 gauche, 2 droite, 3 rotor
export const p = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, j = 0) => ({ g, c, m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), j });
export const boite = (x, y, z) => new T.BoxGeometry(x, y, z);
export const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
export const bal = (r, a = 8, b = 6) => new T.SphereGeometry(r, a, b);
export const caps = (r, l) => new T.CapsuleGeometry(r, l, 2, 7);
export function fusion(parts) {
  const pos = [], nor = [], col = [], jam = [], idx = []; let n = 0; const c = new T.Color();
  for (const q of parts) {
    const g = q.g.clone().applyMatrix4(q.m), P = g.attributes.position, N = g.attributes.normal;
    const k = Array.isArray(q.c) ? q.c[1] : 1; c.set(Array.isArray(q.c) ? q.c[0] : q.c);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r * k, c.g * k, c.b * k); jam.push(q.j); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + n); else for (let i = 0; i < P.count; i++) idx.push(i + n);
    n += P.count; g.dispose();
  }
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); r.setAttribute('color', new T.Float32BufferAttribute(col, 3)); r.setAttribute('aJambe', new T.Float32BufferAttribute(jam, 1)); r.setIndex(idx); return r;
}
// Un soldat regarde vers -z (on voit son dos). Les ennemis sont retournés à l'affichage.
function soldat({ tenue, fonce, casque, peau = '#c98f6a', lueur, sac = 1, arme = 1, masque, large = 1, extra = [] }) {
  const L = large, r = [
    p(boite(.17, .34, .19), fonce, -.13 * L, .3, 0, 0, 0, 0, 1), p(boite(.18, .14, .27), '#15181d', -.13 * L, .08, -.03, 0, 0, 0, 1),
    p(boite(.17, .34, .19), fonce, .13 * L, .3, 0, 0, 0, 0, 2), p(boite(.18, .14, .27), '#15181d', .13 * L, .08, -.03, 0, 0, 0, 2),
    p(caps(.215 * L, .2), tenue, 0, .68, 0), p(boite(.44 * L, .3, .4), fonce, 0, .68, 0), p(boite(.46 * L, .07, .42), '#2a2521', 0, .5, 0),
    p(bal(.15), peau, 0, 1.06, -.02), p(new T.SphereGeometry(.205, 9, 5, 0, 6.3, 0, 1.75), casque, 0, 1.1, .01), p(cyl(.215, .215, .05, 12), casque, 0, 1.07, .01),
    p(caps(.075, .2), tenue, -.27 * L, .74, -.1, -.95, 0, .25), p(caps(.075, .2), tenue, .25 * L, .72, -.14, -1.1, 0, -.35), ...extra];
  if (sac) r.push(p(boite(.34, .36, .18), casque, 0, .74, .27), p(boite(.3, .1, .2), fonce, 0, .94, .27));
  if (lueur) r.push(p(boite(.18, .05, .02), [lueur, 2.2], 0, .8, .37), p(boite(.24, .06, .08), [lueur, 1.6], 0, 1.06, -.17));
  if (masque) r.push(p(bal(.1, 8, 6), '#1b1b20', 0, .99, -.14), p(boite(.25, .07, .08), ['#ffcf6b', 1.5], 0, 1.08, -.15));
  if (arme) r.push(p(boite(.07, .1, .5), '#1d2126', .09, .76, -.38), p(boite(.035, .035, .28), '#3a4048', .09, .78, -.72), p(boite(.05, .17, .07), '#1d2126', .09, .67, -.34));
  return r;
}
const R = '#d3202c', RF = '#7d1620', RC = '#a81a25';
export const formes = {
  ami: () => fusion(soldat({ tenue: '#3f86ff', fonce: '#234fae', casque: '#2f6fe0', lueur: '#62e6ff' })),
  fant: () => fusion(soldat({ tenue: R, fonce: RF, casque: RC, masque: 1, sac: 0 })),
  cour: () => fusion(soldat({ tenue: '#ff6a1f', fonce: '#5a2413', casque: '#e04d10', masque: 1, sac: 0, arme: 0, extra: [p(boite(.05, .05, .34), '#cfd6dd', -.3, .66, -.42), p(boite(.05, .05, .34), '#cfd6dd', .3, .66, -.42)] })),
  cost: () => fusion([...soldat({ tenue: '#8f1521', fonce: '#3d0c13', casque: '#5d1019', masque: 1, large: 1.5, arme: 0, extra: [p(bal(.19), '#5d1019', -.37, .95, 0), p(bal(.19), '#5d1019', .37, .95, 0), p(cyl(.11, .11, .55), '#2a2e35', .24, .62, -.45, Math.PI / 2), p(cyl(.06, .06, .3), '#565d68', .24, .62, -.8, Math.PI / 2)] })]).scale(1.65, 1.65, 1.65),
  boucl: () => fusion([...soldat({ tenue: R, fonce: RF, casque: '#4a4f5a', masque: 1, sac: 0, arme: 0 }), p(boite(.78, 1.02, .07), '#596273', 0, .62, -.46), p(boite(.66, .9, .03), '#77829a', 0, .62, -.5), p(boite(.5, .14, .03), ['#b9ecff', 1.3], 0, .92, -.52), p(boite(.4, .12, .03), R, 0, .5, -.52)]),
  lanc: () => fusion([...soldat({ tenue: '#b31c4c', fonce: '#4d0f27', casque: '#7c1535', masque: 1, arme: 0 }), p(cyl(.1, .1, 1.05), '#3f4a35', .27, 1.06, -.12, Math.PI / 2), p(cyl(.15, .09, .18), '#59684a', .27, 1.06, -.68, -Math.PI / 2), p(new T.ConeGeometry(.1, .24, 8), ['#ffb02e', 1.3], .27, 1.06, -.86, -Math.PI / 2)]),
  drone: () => fusion([p(bal(.24, 10, 7), '#2b2f38', 0, 0, 0), p(boite(.5, .12, .5), R, 0, .04, 0), p(bal(.1), ['#ff5a4a', 2], 0, -.05, -.24),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [p(boite(.5, .05, .07), '#454c59', a * .25, .06, b * .25, 0, a * b * .78), p(cyl(.24, .24, .025, 12), '#aeb9c9', a * .45, .13, b * .45)])]),
  blind: () => fusion([p(boite(2.1, .75, 3.1), '#8d1b25', 0, .8, 0), p(boite(1.8, .5, 2.1), R, 0, 1.38, .25), p(boite(1.9, .5, .9), '#6d1420', 0, .95, -1.35, .55), p(boite(1.4, .22, .06), ['#ffd98a', 1.4], 0, 1.42, -.84),
    p(cyl(.4, .45, .3), '#4a1219', 0, 1.75, .3), p(cyl(.07, .07, 1.3), '#2a2e35', 0, 1.78, -.5, Math.PI / 2), p(boite(.3, .16, .08), ['#fff0b0', 1.7], -.75, .72, -1.72), p(boite(.3, .16, .08), ['#fff0b0', 1.7], .75, .72, -1.72),
    ...[-1.1, 0, 1.1].flatMap(z => [-1, 1].map(s => p(cyl(.42, .42, .3, 12), '#17191e', s * 1.05, .42, z, 0, 0, Math.PI / 2)))]),
};
const ACI = '#4b525e', ACF = '#2b3039';
// Boss : chaque modèle regarde vers le joueur (+z)
export const bossFormes = [null,
  { corps: () => fusion([p(boite(3.1, .9, 4.6), '#8d1b25', 0, 1.05, 0), p(boite(3.3, .5, .9), '#64121c', 0, .95, 2.3, -.5), ...[-1, 1].flatMap(s => [p(boite(.8, 1, 5), ACF, s * 1.75, .6, 0), p(boite(.9, .16, 5.2), R, s * 1.75, 1.2, 0), ...[-1.9, -.95, 0, .95, 1.9].map(z => p(cyl(.36, .36, .86, 10), ACI, s * 1.75, .42, z, 0, 0, Math.PI / 2))]), p(boite(.4, .2, .1), ['#fff0b0', 2], -1.1, 1.25, 2.5), p(boite(.4, .2, .1), ['#fff0b0', 2], 1.1, 1.25, 2.5)]),
    tete: () => fusion([p(cyl(1.15, 1.4, .85, 10), R, 0, 1.95, -.2), p(boite(1.9, .6, 1.3), '#a81a25', 0, 1.95, -1), p(cyl(.19, .19, 3, 10), ACF, -.42, 2, 2, Math.PI / 2), p(cyl(.19, .19, 3, 10), ACF, .42, 2, 2, Math.PI / 2), p(cyl(.27, .27, .4, 10), ACI, -.42, 2, 3.4, Math.PI / 2), p(cyl(.27, .27, .4, 10), ACI, .42, 2, 3.4, Math.PI / 2), p(cyl(.36, .4, .25), '#64121c', .4, 2.5, -.3), p(boite(.9, .14, .08), ['#ffcf6b', 1.8], 0, 2.1, 1)]) },
  { corps: () => fusion([p(caps(.95, 2.2), R, 0, 3, 0, Math.PI / 2), p(new T.SphereGeometry(.82, 12, 8), ['#7fdcff', .9], 0, 3.15, 1.35), p(boite(.5, .5, 3.6), '#8d1b25', 0, 3.2, -3), p(boite(.14, 1.3, .8), R, 0, 3.8, -4.6), p(boite(1.9, .12, .6), '#64121c', 0, 3.3, -4.4), p(boite(3.9, .16, .9), '#64121c', 0, 2.8, 0), ...[-1, 1].flatMap(s => [p(cyl(.34, .34, 1.3, 10), ACF, s * 1.75, 2.55, .2, Math.PI / 2), p(cyl(.07, .07, .7), ACI, s * 1.75, 2.55, 1.1, Math.PI / 2), p(boite(.1, .1, 2.8), ACI, s * .8, 1.85, 0)]), p(boite(.5, .12, .1), ['#fff0b0', 2], 0, 2.3, 1.9), p(cyl(.15, .2, .5), ACF, 0, 4.15, 0)]),
    rotor: () => fusion([p(boite(7.4, .05, .3), '#20242b', 0, 4.4, 0), p(boite(.3, .05, 7.4), '#20242b', 0, 4.4, 0)]) },
  { corps: () => fusion([p(boite(2.9, .7, 5.4), '#64121c', 0, 1.15, 0), p(boite(2.8, 1.5, 1.5), R, 0, 1.9, 2.1), p(boite(2.3, .55, .1), ['#a8e6ff', 1.1], 0, 2.15, 2.9), ...[-1.9, -.5, .9, 2.2].flatMap(z => [-1, 1].map(s => p(cyl(.62, .62, .5, 12), '#17191e', s * 1.5, .62, z, 0, 0, Math.PI / 2))), p(boite(.4, .22, .1), ['#fff0b0', 2], -1, 1.35, 2.9), p(boite(.4, .22, .1), ['#fff0b0', 2], 1, 1.35, 2.9)]),
    tete: () => fusion([p(boite(3, 1.5, 2.7), '#8d1b25', 0, 2.9, -1, -.35), ...[-1, 0, 1].flatMap(a => [0, 1].map(b => p(cyl(.33, .33, .5, 10), ACF, a * .9, 2.85 + b * .72, .32 + b * -.25, Math.PI / 2 - .35))), ...[-1, 0, 1].flatMap(a => [0, 1].map(b => p(new T.ConeGeometry(.22, .4, 8), ['#ffb02e', 1.3], a * .9, 2.9 + b * .72, .55 + b * -.25, Math.PI / 2 - .35)))]) },
  { corps: () => fusion([p(boite(3, 1.7, 2), R, 0, 3.9, 0), p(boite(2.2, .8, 1.6), '#64121c', 0, 2.75, 0), p(boite(1.3, .8, 1.2), '#a81a25', 0, 5, .3), p(boite(1, .24, .1), ['#ffcf6b', 2.2], 0, 5.05, .95), p(cyl(.42, .42, .12, 14), ['#ff6a4a', 2.2], 0, 3.95, 1.05, Math.PI / 2), ...[-1, 1].flatMap(s => [p(bal(.75), '#8d1b25', s * 1.95, 4.4, 0), p(boite(.75, 1.2, .8), ACF, s * 2.1, 3.3, .2), p(cyl(.3, .36, 1.9, 10), ACI, s * 2.1, 2.9, 1.2, Math.PI / 2), p(cyl(.42, .42, .3, 10), ACF, s * 2.1, 2.9, 2.1, Math.PI / 2), p(boite(.5, .9, .5), R, s * 1.1, 5.1, -.7)])]),
    jambe: () => fusion([p(boite(.8, 1.5, .9), ACF, 0, -.7, 0), p(boite(.7, 1.3, .8), '#8d1b25', 0, -1.7, .15), p(boite(1.1, .4, 1.6), ACI, 0, -2.5, .3)]) },
];
