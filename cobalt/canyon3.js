// Nouvelle image du canyon : matières photographiées, falaises, soldats animés, explosion et traitement final.
// Modèles et textures naturels : Poly Haven (CC0). Corps humain : MakeHuman (CC0).
import * as T from '../js/three.min.js';
import { hasard } from './sim.js';
import { perso, gestes, peau, ombre } from './pers.js';
import { LONG } from './decors.js';
import { forme, matiere } from './charge.js';
const X = new T.TextureLoader(), B = 'modeles3/', N = {}, tx = {};
const im = async (n, { c = 0, rep = 0, ani = 4 } = {}) => { if (tx[n]) return tx[n]; const t = await X.loadAsync(B + n + '.webp'); if (c) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = ani; return tx[n] = t; };
const js = f => fetch(B + f).then(r => r.json()), bi = f => fetch(B + f).then(r => r.arrayBuffer());
export const TYPES = ['fant', 'cour', 'cost', 'boucl', 'lanc'];
export const P3 = {}; // tout ce qui est chargé
export async function charge3(suivi) {
  let n = 0; const tot = 29, s = async p => { const r = await p; suivi?.(++n / tot); return r; };
  const nat = async i => { const [j, b] = await Promise.all([js(`nat${i}.json`), bi(`nat${i}.bin`)]); await Promise.all(Object.entries(j).map(async ([k, d]) => {
    const g = new T.BufferGeometry(); let o = d.o; const a = (A, s, nb, no) => { const r = new T.BufferAttribute(new A(b, o, d.v * nb), nb, no); o += d.v * s; return r; }; g.setAttribute('position', a(Float32Array, 12, 3)); g.setAttribute('normal', a(Int8Array, 4, 4, true)); g.setAttribute('uv', a(Float32Array, 8, 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(b, o, d.i), 1)); g.computeBoundingSphere();
    const [c, no, m] = await Promise.all([im(k + '_c', { c: 1, rep: 1 }), im(k + '_n', { rep: 1 }), im(k + '_m', { rep: 1 })]); N[k] = { g, c, n: no, m, d }; })); };
  const fixe = async k => { const [j, b, c, no, m] = await Promise.all([js(k + '.json'), bi(k + '.bin'), im(k + '0_c', { c: 1 }), im(k + '0_n'), im(k + '0_m')]); const d = j[k + '0'], g = new T.BufferGeometry(); let o = d.o; const a = (A, s, nb, nn) => { const r = new T.BufferAttribute(new A(b, o, d.v * nb), nb, nn); o += d.v * s; return r; }; g.setAttribute('position', a(Float32Array, 12, 3)); g.setAttribute('normal', a(Int8Array, 4, 4, true)); g.setAttribute('uv', a(Uint16Array, 4, 2, true)); o += d.v * 8; g.setIndex(new T.BufferAttribute(new Uint16Array(b, o, d.i), 1)); g.computeBoundingSphere(); P3[k] = { g, c, n: no, m }; };
  const ciel = async (q = '') => { const b = await bi(`ciel${q}.bin`), t = new T.DataTexture(new Uint16Array(b), 256, 128, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; P3['env' + q] = t; const c = await im('ciel' + q, { c: 1 }); c.mapping = T.EquirectangularReflectionMapping; P3['ciel' + q] = c; };
  await Promise.all([...[1, 2, 3, 4, 5].map(i => s(nat(i))), s(perso('ami').then(r => P3.ami = r)), s(perso('fant').then(r => P3.fant = r)), s(perso('fusil').then(r => P3.fusil = r)), s(gestes('ami').then(r => P3.gAmi = r)), s(gestes('fant').then(r => P3.gFant = r)), ...['poteau3', 'poutre3', 'cage3'].map(k => s(fixe(k))), s(ciel()), s(ciel('_n')), ...TYPES.slice(1).map(k => s(perso(k).then(r => P3[k] = r))), ...['sable', 'gravier', 'route', 'neige', 'givre'].flatMap(k => [s(im(k + '_c', { c: 1, rep: 1, ani: 8 })), s(im(k + '_n', { rep: 1, ani: 8 }))]), s(im('bruit', { rep: 1 })), s(im('boum'))]);
}
export const SOLEIL = [-15, 11.5, -5];
// Mondes refaits : 1 canyon, 3 base polaire. Lumière, brume et poussière de chacun
export const MONDE3 = {
  1: { pos: SOLEIL, fond: '#d8b898', brume: [30, 110], sol: '#ffd29a', dir: 5.6, env: 1.35, ciel: 1.5, tour: .25, ro: 0, pou: '#c89a6c', fum: '#9a8f80' },
  3: { pos: [-15, 10.5, -3], fond: '#c9d5e2', brume: [24, 92], sol: '#ffe2bd', dir: 5, env: .8, ciel: 1.25, tour: 3.3, ro: 3.3, pou: '#ffffff', fum: '#e8eef4' },
};
// Objet fixe sculpté : lueur de couleur réglable et ombres propres
export function fixe(k, lueur = '#ffffff', force = 3) {
  const p = P3[k], m = new T.MeshStandardMaterial({ map: p.c, normalMap: p.n, normalMapType: T.ObjectSpaceNormalMap, roughnessMap: p.m, metalness: .25 }), u = { uL: { value: new T.Color(lueur).multiplyScalar(force) } }; m.u = u; m.customProgramCacheKey = () => 'fixe3';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uL;').replace('#include <emissivemap_fragment>', 'vec4 gM=texture2D(roughnessMap,vRoughnessMapUv);totalEmissiveRadiance+=uL*smoothstep(.3,.7,gM.r);').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gM.b*gM.b;reflectedLight.indirectSpecular*=gM.b;reflectedLight.directDiffuse*=mix(1.,gM.b,.4);'); }; const q = new T.Mesh(p.g, m); q.castShadow = q.receiveShadow = true; return q;
}
// Objet photographié : le sable s'accumule à son pied
export function naturel(k, { sable = .35, teinte, pente = 0, gel = 0 } = {}) {
  const p = N[k], m = new T.MeshStandardMaterial({ map: p.c, normalMap: p.n, roughnessMap: p.m, metalnessMap: p.m, metalness: 1, roughness: 1, alphaTest: p.d.alpha ? .45 : 0, side: p.d.alpha ? T.DoubleSide : T.FrontSide }); if (teinte) m.color.set(teinte); m.customProgramCacheKey = () => 'nat3' + (sable > 0) + pente + gel;
  if (sable > 0) m.onBeforeCompile = s => { s.uniforms.uS = { value: sable }; s.uniforms.tS = { value: gel ? tx.neige_c : tx.sable_c }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNo;').replace('#include <project_vertex>', '#ifdef USE_INSTANCING\nvW=(instanceMatrix*vec4(transformed,1.)).xyz;vNo=mat3(instanceMatrix)*normal;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vNo=mat3(modelMatrix)*normal;\n#endif\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNo;uniform float uS;uniform sampler2D tS;').replace('#include <map_fragment>', '#include <map_fragment>\n' + (gel ? 'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.22)*vec3(.8,.9,1.05);' : '') + '{vec3 sa=texture2D(tS,vW.xz*.21).rgb;float h=vW.y-uS*(.4+sin(vW.x*3.1+vW.z*1.7)*.25+sin(vW.z*5.3)*.2);float k=max(1.-smoothstep(0.,uS*1.1,h),smoothstep(' + (gel ? '.3,.62' : '.72,.97') + ',normalize(vNo).y)*' + (gel ? '1.' : pente ? '.75' : '0.') + ');diffuseColor.rgb=mix(diffuseColor.rgb,sa*' + (gel ? '1.5' : '1.05') + ',k*.9);}'); }; return m;
}
export const geo3 = k => N[k].g;
const haut = (x, z) => { const a = Math.abs(x), w = Math.PI * 2 / LONG, s = Math.sign(x) * 1.7, n = Math.sin(z * w * 5 + s) * .5 + Math.sin(z * w * 11 + x * .7) * .3 + Math.sin(z * w * 23 + x * 1.9 + s) * .2, p = (e, f) => { const t = Math.max(0, Math.min(1, (a - e) / (f - e))); return t * t * (3 - 2 * t); }; return p(5.9, 9) * (.22 + n * .2) + p(9, 17) * (1.1 + n * .8) + p(16, 40) * (4 + n * 2) - p(5.4, 6.4) * .03; };
export function decorCanyon(monde = 1) {
  const gel = monde === 3 ? 1 : 0;
  const G = new T.Group(), F = new T.Group(), g = hasard(77); G.add(F);
  const xs = []; for (let x = -44; x <= 44;) { xs.push(x); const a = Math.abs(x + .01); x += a < 5.5 ? 1.83 : a < 13 ? .75 : a < 20 ? 1.6 : 4; } const nz = 128, pz = LONG / 64, po = [], id = [], W = xs.length; for (let j = 0; j <= nz; j++) for (const x of xs) { const z = j * pz - LONG; po.push(x, haut(x, z), z); } for (let j = 0; j < nz; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; id.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(po, 3)); sg.setIndex(id); sg.computeVertexNormals();
  const sm = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }); sm.defines = { ...sm.defines, ...(gel ? { GEL: 1 } : {}) }; sm.onBeforeCompile = s => { for (const [k, q] of [['sable', gel ? 'neige' : 'sable'], ['gravier', gel ? 'givre' : 'gravier'], ['route', 'route']]) { s.uniforms['c_' + k] = { value: tx[q + '_c'] }; s.uniforms['n_' + k] = { value: tx[q + '_n'] }; } s.uniforms.tB = { value: tx.bruit };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vL,vNo;uniform sampler2D c_sable,n_sable,c_gravier,n_gravier,c_route,n_route,tB;vec3 gN;float gR;`).replace('#include <map_fragment>', `
vec2 w=vec2(vL.x,-vL.z);vec3 b1=texture2D(tB,w/96.).rgb,b2=texture2D(tB,w/24.+.31).rgb,b3=texture2D(tB,w/6.+.7).rgb;float ax=abs(vL.x);
vec3 cs=mix(texture2D(c_sable,w/4.8).rgb,texture2D(c_sable,w.yx/12.+.4).rgb,.45)*vec3(1.);cs=mix(vec3(dot(cs,vec3(.3,.59,.11))),cs,.72)*1.5;
#ifdef GEL
cs=mix(texture2D(c_sable,w/4.8).rgb,texture2D(c_sable,w.yx/12.+.4).rgb,.45);cs=mix(vec3(dot(cs,vec3(.33))),cs,.5)*vec3(1.02,1.02,1.03)*1.5;
#endif
vec3 cg=texture2D(c_gravier,w/3.2).rgb*vec3(1.15,1.02,.88);vec3 cr=texture2D(c_route,w/4.).rgb;cr=mix(vec3(dot(cr,vec3(.34))),cr,.45)*1.75;
vec3 ns=texture2D(n_sable,w/4.8).rgb,ng=texture2D(n_gravier,w/3.2).rgb,nr=texture2D(n_route,w/4.).rgb;
float ride=sin((w.y+b2.r*3.+b1.g*5.)*7.)*.5+.5;
float bord=ax-5.15-(b2.r-.5)*2.6-(b3.g-.5)*.9;float mr=1.-smoothstep(-.25,.3,bord+(b3.b-.5)*.5);
float voile=smoothstep(.5,.95,b1.r*.75+b2.r*.35+(b3.g-.5)*.12)*.62+.10+.3*smoothstep(3.2,5.6,ax);float pneu=(1.-smoothstep(.15,.75,abs(ax-2.1)))*.6;voile*=1.-pneu;
float fis=smoothstep(.49,.5,b2.b*.5+b3.g*.5)*(1.-smoothstep(.5,.512,b2.b*.5+b3.g*.5));

#ifdef GEL
cg=mix(vec3(dot(cg,vec3(.33))),cg,.4)*vec3(.96,.98,1.02)*1.25;cr=mix(vec3(dot(cr,vec3(.34))),cr,.2)*vec3(.62,.68,.76);voile=clamp(voile*1.25+.12-pneu*.3,0.,1.);pneu*=.4;ride*=.25;
#endif
cr*=mix(.85,1.3,b1.g)*(1.-pneu*.28)*vec3(1.02,1.,.98);cr=mix(cr,cr*.35,fis*.8);
float us=smoothstep(.38,.56,b3.r*.5+b2.b*.5);float li=(1.-smoothstep(.055,.075,ax))*step(mod(w.y,6.),3.)+(1.-smoothstep(.05,.07,abs(ax-4.55)));cr=mix(cr,vec3(.62,.52,.36),clamp(li,0.,1.)*us*.72);
float mg=smoothstep(.5,.62,b2.r*.6+b1.b*.4+(b3.r-.5)*.3)*smoothstep(4.9,6.4,ax)*(1.-smoothstep(10.,15.,ax)*.6);
vec3 sol=mix(cs*mix(.82,1.16,b1.r),cg,mg);gR=mix(mix(.95,.9,mg),mix(nr.b,.95,voile),mr);
float mt=mr*(1.-voile*.82);diffuseColor.rgb=mix(sol,cr,mt);diffuseColor.rgb*=1.-.35*(1.-smoothstep(0.,.55,abs(bord+.1)))*(1.-voile)*.6;
vec2 nn=mix(mix(ns.xy,ng.xy,mg),nr.xy,mt)*2.-1.;nn.y+=(ride-.5)*.5*(1.-mt)*(1.-mg);nn+=(b3.xy-.5)*.7*(1.-mt);gN=normalize(normalize(vNo)+vec3(nn.x,0.,-nn.y)*1.15);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.3,1.);').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);'); };
  const sol = new T.Mesh(sg, sm); sol.receiveShadow = true; sol.frustumCulled = false; F.add(sol);
  const lots = new Map(), pose = (k, x, z, { ry = g() * 6.28, y = 0, s = 1, teinte = '', rz = 0, rx = 0, o = {} } = {}) => { const c = k + teinte; if (!lots.has(c)) lots.set(c, { k, teinte, o, l: [] }); lots.get(c).l.push([x, haut(x, z) + y, z, rx, ry, rz, s]); }, H = Math.PI / 2;
  // Falaises en couches, des deux côtés, avec des trouées pour la lumière
  for (const [k, x, z, a, s] of [['falB', -17.2, 7, H, .95], ['falA', -14.6, 27, H + .25, .9], ['falB', -18, 47, H - .2, 1.15], ['falA', -15.3, 66, -H, 1.05], ['falB', -17, 84, H + .1, .9], ['falA', 13.4, 4, H, 1], ['falB', 15.6, 20, -H, 1.05], ['falA', 13.8, 40, H - .2, 1.15], ['falB', 15.8, 59, -H + .15, .95], ['falA', 13.3, 77, -H, .95], ['falA', 14.5, 90, H + .3, 1.2], ['falB', -27, 20, H, 1.9], ['falB', -27, 62, H + .2, 2], ['falB', 26, 32, H, 1.9], ['falB', 27, 76, H - .2, 1.8]]) pose(k, x, z, { ry: (x < 0 ? -1 : 1) * Math.PI / 2 + Math.sin(2 * a) * -.5, s, y: -.7, teinte: '#fff0e0', o: { sable: gel ? .7 : 1.1, pente: 1, gel } });
  const bord = (a, b) => (g() < .5 ? -1 : 1) * (a + g() * b);
  for (let i = 0; i < 30; i++) pose('roc' + (1 + i % 3), bord(7.4, 4.5), i * LONG / 30 + g() * 2, { s: .5 + g() * g() * 1.1, y: -.18, teinte: '#fff0dd', o: { sable: .3, pente: 1, gel } });
  for (let i = 0; i < 70; i++) pose('cail', bord(5.7, 4), g() * LONG, { s: .5 + g() * 1.3, y: -.03, teinte: '#f4d3b0', o: { sable: .08, gel } });
  if (!gel) {
  for (let i = 0; i < 26; i++) pose('buis' + (1 + i % 2), bord(6.9, 4.6), i * LONG / 26 + g(), { s: .8 + g() * .9, y: -.05, teinte: '#e8d6a8', o: { sable: 0 } });
  for (const [x, z, s] of [[-10.6, 14, 1.1], [9.9, 31, 1], [-9.9, 55, .9], [10.5, 69, 1.25], [-10.8, 91, 1]]) pose('arbre', x, z, { s, y: -.1, o: { sable: .2 } }); for (const [x, z] of [[8, 12], [-8.1, 37], [8.4, 86]]) pose('souche', x, z, { rz: 1.5, y: .12, s: 1.2, o: { sable: .1 } });
  pose('voit', -8.1, 22, { ry: .42, rz: .05, y: -.16, o: { sable: .4 } }); pose('voit', 8.3, 63, { ry: 2.7, rz: -.06, y: -.2, o: { sable: .4 } }); for (const [x, z] of [[7.2, 25], [7.7, 25.9], [-7.3, 72]]) pose('baril', x, z, { o: { sable: .15 } }); pose('baril', -7.9, 73.2, { rz: 1.57, y: .3, o: { sable: .15 } }); pose('caisse', -7.4, 74.6, { ry: .5, o: { sable: .15 } });
  } else {
    const v = (k, x, z, r = {}) => pose(k, x, z, { ...r, o: { v2: 1 } });
    for (let i = 0; i < 32; i++) v('sapin', (i % 2 ? 1 : -1) * (8.6 + g() * 8), i * LONG / 32 + g(), { s: .8 + g() * .8, y: -.15 });
    v('hangar', -12.3, 35, { ry: 1.3, y: -.5 }); v('hangar', 12.4, 72, { ry: -1.3, y: -.5 }); v('radar', 11, 31, { ry: 1, y: -.3 }); v('radar', -10.8, 76, { ry: 2, y: -.3 }); v('cont', 8.6, 49, { ry: .12, teinte: '#5d7480', y: -.12 }); v('cont', -8.7, 58, { ry: -.1, teinte: '#9a5a32', y: -.12 });
    for (let z = 0; z < LONG; z += 16) { v('lampe', -6.7, z, { ry: 0, s: .8 }); v('lampe', 6.7, z + 8, { ry: Math.PI, s: .8 }); }
    for (const [x, z] of [[7.2, 25], [7.7, 25.9], [-7.3, 72]]) pose('baril', x, z, { o: { sable: .2, gel } }); pose('caisse', -7.4, 74.6, { ry: .5, o: { sable: .25, gel } }); pose('caisse', 7.3, 12, { ry: -.3, o: { sable: .25, gel } });
  }
  const O = new T.Object3D(); for (const { k, teinte, o, l } of lots.values()) { const q = new T.InstancedMesh(o.v2 ? forme(k) : N[k].g, o.v2 ? matiere(k, teinte ? { teinte } : {}) : naturel(k, { ...o, teinte }), l.length * 2); l.forEach(([x, y, z, rx, ry, rz, s], i) => { for (let c = 0; c < 2; c++) { O.position.set(x, y, z - LONG * c); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix(); q.setMatrixAt(i * 2 + c, O.matrix); } }); q.castShadow = k !== 'cail' && !k.startsWith('buis') && !/L$/.test(o?.t || ''); q.receiveShadow = true; q.frustumCulled = false; F.add(q); }
  return { G, avance(sc) { F.position.z = sc % LONG + 24 - LONG + LONG * .0; }, fin() { G.traverse(o => { if (o.isMesh) o.material.dispose(); }); sg.dispose(); } };
}
// Troupes : un lot par modèle, l'arme à part, une ombre allégée et une ombre de contact
export class Troupe {
  constructor(sc) {
    this.L = {}; this.sc = sc; const col = () => { const c = new T.InstancedBufferAttribute(new Float32Array(1), 3); return c; }; void col;
    const lot = (n, p, g, max, o = {}) => { const q = p.g.clone(), ig = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ig.setUsage(T.DynamicDrawUsage); q.setAttribute('iG', ig); const mat = o.proxy ? ombre(g.t, 0) : peau(p, g.t, o); if (o.proxy) { mat.colorWrite = false; mat.depthWrite = false; } const m = new T.InstancedMesh(q, mat, max); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.customDepthMaterial = ombre(g.t, o.rigide); if (!o.proxy) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); m.castShadow = !!o.ombre; m.receiveShadow = !o.proxy; m.frustumCulled = false; m.count = 0; m.max = max; m.ig = ig; sc.add(m); this.L[n] = m; };
    const A = P3.ami, E = P3.fant, W = P3.fusil, b = { lisere: '#ffd9ac', force: 1.05, clair: 2.1 }, r = { lisere: '#ffb070', force: .9, lueur: 11, clair: 1.9 }, w = { rigide: 1, metal: .5, lisere: '#ffd9ac', force: .6, clair: 1.8 };
    lot('ami0', A[0], P3.gAmi, 6, { ...b, ombre: 1 }); lot('fus0', W[0], P3.gAmi, 6, { ...w, ombre: 1 }); lot('ami', A[1], P3.gAmi, 120, b); lot('amiO', A[2], P3.gAmi, 120, { proxy: 1, ombre: 1 }); lot('fusA', W[1], P3.gAmi, 120, w); for (const [k, a, n] of [['fant', 200, 800], ['cour', 110, 220], ['cost', 30, 40], ['boucl', 80, 160], ['lanc', 24, 30]]) { const e = P3[k], d = e.length - 2; lot(k, e[d], P3.gFant, a, r); lot(k + 'L', e[d + 1], P3.gFant, n, { ...r, ombre: 1 }); lot(k + 'O', e[d + 1], P3.gFant, a, { proxy: 1, ombre: 1 }); } lot('fusE', W[2], P3.gFant, 420, w);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(20,10,4,.75)'); d.addColorStop(.5, 'rgba(20,10,4,.38)'); d.addColorStop(1, 'rgba(20,10,4,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64);
    const t = new T.InstancedMesh(new T.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 900); t.instanceMatrix.setUsage(T.DynamicDrawUsage); t.frustumCulled = false; t.count = 0; t.max = 900; t.renderOrder = 1; sc.add(t); this.L.tache = t; this.O = new T.Object3D(); this.zero();
  }
  zero() { this.n = {}; for (const k in this.L) this.n[k] = 0; }
  un(k, M, a, b, f, c) { const m = this.L[k], i = this.n[k]; if (i >= m.max) return; this.n[k]++; m.setMatrixAt(i, M); if (m.ig) { const q = m.ig.array, j = i * 4; q[j] = a; q[j + 1] = b; q[j + 2] = f; } if (m.instanceColor && c) m.instanceColor.setXYZ(i, c[0], c[1], c[2]); }
  /** camp 'ami' ou 'fant', geste et avancement de 0 à 1, teinte */
  met(camp, x, y, z, rx, ry, rz, s, geste, q, c, loin, hero) {
    const g = (camp === 'ami' ? P3.gAmi : P3.gFant).clips[geste], bo = geste === 'course' || geste === 'assaut' || geste === 'attente' || geste === 'joie', p = (bo ? ((q % 1) + 1) % 1 : Math.min(.999, Math.max(0, q))) * (bo ? g[1] : g[1] - 1), i = Math.floor(p), a = g[0] + i, b = g[0] + (bo ? (i + 1) % g[1] : Math.min(g[1] - 1, i + 1)), f = p - i, O = this.O; O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix(); const M = O.matrix;
    if (hero) { this.un('ami0', M, a, b, f, c); this.un('fus0', M, a, b, f); } else if (camp === 'ami') { this.un('ami', M, a, b, f, c); this.un('amiO', M, a, b, f); this.un('fusA', M, a, b, f); } else if (loin) { this.un(camp + 'L', M, a, b, f, c); this.un('fusE', M, a, b, f); } else { this.un(camp, M, a, b, f, c); this.un(camp + 'O', M, a, b, f); this.un('fusE', M, a, b, f); }
    if (y < 1.2) { O.position.y = .035; O.rotation.set(0, 0, 0); O.scale.setScalar(s * (1 - y * .5)); O.updateMatrix(); this.un('tache', O.matrix); }
  }
  fin() { for (const k in this.L) { const m = this.L[k]; m.count = this.n[k]; m.visible = m.count > 0; if (!m.count) continue; m.instanceMatrix.needsUpdate = true; if (m.ig) m.ig.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.zero(); }
}
// Explosions : 36 images issues d'une vraie simulation, fondues l'une dans l'autre
export class Boum {
  constructor(sc, n = 60) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = [['iP', 4], ['iT', 4]].map(([k, s]) => { const q = new T.InstancedBufferAttribute(new Float32Array(n * s), s); q.setUsage(T.DynamicDrawUsage); g.setAttribute(k, q); return q; }); this.n = n; this.l = [];
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { t: { value: tx.boum } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 iP,iT;varying vec2 u;varying vec4 k;void main(){k=iT;vec4 m=viewMatrix*vec4(iP.xyz,1.);m.xy+=vec2(position.x*iT.w,position.y+.26)*iP.w;m.z+=iP.w*.22;gl_Position=projectionMatrix*m;u=position.xy+.5;}', fragmentShader: 'uniform sampler2D t;varying vec2 u;varying vec4 k;vec4 c(float i){i=min(35.,i);vec2 q=(vec2(mod(i,6.),5.-floor(i/6.))+clamp(u,.01,.99))/6.;vec4 v=texture2D(t,q);return vec4(v.rgb*v.rgb*6.,v.a);}void main(){float i=floor(k.x);vec4 a=mix(c(i),c(i+1.),k.x-i);gl_FragColor=vec4(a.rgb*mix(vec3(1.),vec3(1.12,.94,.8),k.z),a.a)*k.y;if(gl_FragColor.a<.004&&gl_FragColor.r<.004)discard;}' })); this.m.frustumCulled = false; this.m.renderOrder = 5; sc.add(this.m);
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = Math.pow(Math.random(), .7) * 46, s = 5 + Math.random() * 14 * (1 - r / 60); x.fillStyle = `rgba(22,20,19,${.04 + .07 * (1 - r / 50)})`; x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, s, 0, 7); x.fill(); } this.bt = new T.CanvasTexture(c); this.bg = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.br = []; this.sc = sc;
  }
  met(x, z, r, v) { if (this.l.length >= this.n) this.l.shift(); this.l.push({ x, z, s: r * 3.5, t: 0, d: .95 + r * .22, v, m: Math.random() < .5 ? 1 : -1 }); if (r > .7) { if (this.br.length > 16) { const o = this.br.shift(); this.sc.remove(o); o.material.dispose(); } const q = new T.Mesh(this.bg, new T.MeshBasicMaterial({ map: this.bt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); q.position.set(x, .025, z); q.scale.setScalar(r * 2.7); q.rotation.y = Math.random() * 6; this.sc.add(q); this.br.push(q); } }
  maj(dt, def) { let i = 0; const [P, Q] = this.a; this.l.sort((a, b) => a.z - b.z); for (const e of this.l) { e.t += dt; e.z += def * dt; const f = e.t / e.d; if (f >= 1) continue; P.setXYZW(i, e.x, 0, e.z, e.s); Q.setXYZW(i++, Math.pow(f, .82) * 35, 1, e.v ? 1 : 0, e.m); } this.l = this.l.filter(e => e.t < e.d); this.m.geometry.instanceCount = i; P.needsUpdate = Q.needsUpdate = true; this.m.visible = i > 0; for (const q of this.br) q.position.z += def * dt; this.br = this.br.filter(q => q.position.z < 14 || (this.sc.remove(q), q.material.dispose(), 0)); }
  vide() { this.l = []; for (const q of this.br) this.sc.remove(q); this.br = []; }
}
// Image finale : halo des sources lumineuses, couleurs, léger vignettage
export class Finition {
  constructor(r) { this.r = r; const o = { type: T.HalfFloatType, depthBuffer: false }; this.a = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); this.b = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, o)); this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.q); const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (un, f) => new T.ShaderMaterial({ uniforms: un, vertexShader: V, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false, toneMapped: false });
    this.clair = mk({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(texture2D(t,u+p*vec2(i,j)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.15,2.6,l),1.);}');
    this.flou = mk({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316+(texture2D(t,u+p*3.23).rgb+texture2D(t,u-p*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
    this.fin = mk({ t: { value: null }, h: { value: null }, h2: { value: null }, e: { value: 1 }, g: { value: 0 }, a: { value: 1 } }, `uniform sampler2D t,h,h2;uniform float e,g,a;vec3 ac(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec3 c=texture2D(t,u).rgb+texture2D(h,u).rgb*.5+texture2D(h2,u).rgb*.55;vec2 v=(u-.5)*vec2(min(1.,a),1.);c*=1.-dot(v,v)*.75*g;c=ac(c*e/.6);if(g>0.){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);c=mix(c*vec3(.94,1.,1.1),c*vec3(1.05,1.,.93),smoothstep(.12,.7,l));c=mix(c,c*c*(3.-2.*c),.28);}gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)),1.);}`); }
  taille(w, h) { this.a.setSize(w, h); this.b.forEach((b, i) => b.setSize(Math.max(2, w >> (i < 2 ? 2 : 4)), Math.max(2, h >> (i < 2 ? 2 : 4)))); this.w = w; this.h = h; }
  passe(m, d) { this.q.material = m; this.r.setRenderTarget(d); this.r.render(this.s, this.c); }
  rend(sc, cam, expo, g) { const { r, a, b } = this; r.setRenderTarget(a); r.render(sc, cam); const i = { ...r.info.render }, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.clair.uniforms.t.value = a.texture; this.clair.uniforms.p.value.set(1 / this.w, 1 / this.h); this.passe(this.clair, b[0]); const f = this.flou.uniforms; for (const [x, y] of [[0, 1], [2, 3]]) { if (x) { f.t.value = b[0].texture; f.p.value.set(0, 0); this.passe(this.flou, b[2]); } for (let k = 0; k < 2; k++) { f.t.value = b[x].texture; f.p.value.set(1 / b[x].width, 0); this.passe(this.flou, b[y]); f.t.value = b[y].texture; f.p.value.set(0, 1 / b[x].height); this.passe(this.flou, b[x]); } } const u = this.fin.uniforms; u.t.value = a.texture; u.h.value = b[0].texture; u.h2.value = b[2].texture; u.e.value = expo; u.g.value = g; u.a.value = this.w / this.h; this.passe(this.fin, null); r.shadowMap.autoUpdate = sh; this.info = i; }
}
