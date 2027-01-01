// Charge les modèles 3D (dossier modeles) et prépare leur matière réaliste.
import * as T from '../js/three.min.js';
let J, B; const G = {}, X = new T.TextureLoader(), tex = {}, enc = {};
export async function charge(suivi) {
  const [j, b] = await Promise.all([fetch('modeles/formes.json').then(r => r.json()), fetch('modeles/formes.bin').then(r => r.arrayBuffer())]); J = j; B = b;
  const noms = Object.keys(J), tot = noms.length * 3 + 1; let n = 0; const un = async (f, k, s) => { const t = await X.loadAsync('modeles/' + f); t.flipY = false; if (s === 'c') t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tex[k] = t; suivi?.(++n / tot); };
  await Promise.all([un('effets.webp', 'effets', 'x'), ...noms.flatMap(k => ['c', 'n', 'm'].map(s => un(`${k}_${s}.webp`, k + s, s)))]);
}
export const texture = k => tex[k];
export function image(f, { srgb = 1, rep = 1 } = {}) { if (enc[f]) return enc[f]; const t = X.load(f); if (srgb) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return enc[f] = t; }
export function forme(k) {
  if (G[k]) return G[k]; const d = J[k]; if (!d) throw Error('modèle ' + k); const g = new T.BufferGeometry(), q = new Uint16Array(B, d.o, d.v * 4), N = new Int8Array(B, d.o + d.v * 8, d.v * 4), p = new Float32Array(d.v * 3), n = new Float32Array(d.v * 3);
  for (let i = 0; i < d.v; i++) for (let c = 0; c < 3; c++) { p[i * 3 + c] = d.a[c] + q[i * 4 + c] * (d.b[c] - d.a[c]) / 65535; n[i * 3 + c] = N[i * 4 + c] / 127; }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(B, d.o + d.v * 12, d.v * 2), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(B, d.o + d.v * 16, d.i), 1)); g.computeBoundingSphere(); return G[k] = g;
}
// Les jambes courent directement dans la carte graphique : hanche à 0,95 m, genou à 0,52 m
const JAMBES = `#include <begin_vertex>
  { float s=transformed.x<0.?1.:-1.; float w=smoothstep(1.,.8,transformed.y); float a=sin(iPhase)*s*.62*w; float ge=max(0.,cos(iPhase)*s)*1.15*w; float k=smoothstep(.6,.46,transformed.y);
    if(k>0.){ float c=cos(ge*k),n=sin(ge*k); vec2 q=vec2(transformed.y-.52,transformed.z); transformed.y=.52+q.x*c+q.y*n; transformed.z=-q.x*n+q.y*c; }
    float c=cos(a),n=sin(a),y=transformed.y-.95,z=transformed.z; transformed.y=mix(transformed.y,.95+y*c-z*n,w); transformed.z=mix(z,y*n+z*c,w); }`;
const court = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iPhase;').replace('#include <begin_vertex>', JAMBES); };
export const ombreAnimee = () => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = court; return m; };
// Matière : couleur, relief, puis (lueur, rugosité, métal) dans trois images
export function matiere(k, { anime = 0, lueur = 2.2, teinte } = {}) {
  const m = new T.MeshStandardMaterial({ map: tex[k + 'c'], normalMap: tex[k + 'n'], normalMapType: T.ObjectSpaceNormalMap, roughnessMap: tex[k + 'm'], metalnessMap: tex[k + 'm'], roughness: 1, metalness: 1 }); if (teinte) m.color.set(teinte);
  m.customProgramCacheKey = () => 'cob' + anime;
  m.onBeforeCompile = s => {
    s.uniforms.uLueur = { value: lueur }; if (anime) court(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying mat3 vIR;').replace('#include <project_vertex>', '#ifdef USE_INSTANCING\nvIR=mat3(instanceMatrix);\n#else\nvIR=mat3(1.);\n#endif\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLueur;varying mat3 vIR;').replace('#include <normal_fragment_maps>', 'normal=normalize(normalMatrix*vIR*(texture2D(normalMap,vNormalMapUv).xyz*2.-1.));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * texture2D(roughnessMap, vRoughnessMapUv).r * uLueur;');
  }; return m;
}
// Ciel simple qui se reflète sur les matières
export function reflets(r, haut, horizon, bas, soleil, dir) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, haut); d.addColorStop(.46, horizon); d.addColorStop(.54, bas); d.addColorStop(1, bas); g.fillStyle = d; g.fillRect(0, 0, 256, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping; const s = new T.Scene(); s.background = t; const b = new T.Mesh(new T.SphereGeometry(1.1, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(soleil).multiplyScalar(16) })); b.position.copy(dir).normalize().multiplyScalar(12); s.add(b);
  const p = new T.PMREMGenerator(r), e = p.fromScene(s, .015).texture; p.dispose(); t.dispose(); return e;
}
