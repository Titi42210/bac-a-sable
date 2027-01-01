// Personnages : modèles sculptés dans Blender, squelette animé par la carte graphique
import * as T from '../js/three.min.js';
export const OSN = 23; const M = {}, X = new T.TextureLoader(); let base = 'modeles3/';
export const sansCompte = u => { base = u; };
export async function perso(k) {
  if (M[k]) return M[k]; const j = f => fetch(base + f).then(r => r.json()), b = f => fetch(base + f).then(r => r.arrayBuffer()), t = async (s, c) => { const q = await X.loadAsync(base + k + s + '.webp'); if (c) q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q; };
  const NV = ['cour', 'cost', 'boucl', 'lanc'].includes(k) ? [0, 1] : k === 'fant' ? [1, 2] : [0, 1, 2], [f, B, ...I] = await Promise.all([j(k + '.json'), b(k + '.bin'), ...NV.map(i => Promise.all([t(i + '_c', 1), t(i + '_n'), t(i + '_m')]))]), g = NV.map(i => { const d = f[k + i], q = new T.BufferGeometry(); let o = d.o; const a = (A, s, nb, norm) => { const r = new T.BufferAttribute(new A(B, o, d.v * nb), nb, norm); o += d.v * s; return r; };
    q.setAttribute('position', a(Float32Array, 12, 3)); q.setAttribute('normal', a(Int8Array, 4, 4, true)); q.setAttribute('uv', a(Uint16Array, 4, 2, true)); q.setAttribute('aOs', a(Uint8Array, 4, 4)); q.setAttribute('aPo', a(Uint8Array, 4, 4, true)); q.setIndex(new T.BufferAttribute(new Uint16Array(B, o, d.i), 1)); q.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2); return q; });
  return M[k] = NV.map((_, i) => ({ g: g[i], c: I[i][0], n: I[i][1], m: I[i][2] }));
}
export async function gestes(k) { const [j, b] = await Promise.all([fetch(base + k + '_anim.json').then(r => r.json()), fetch(base + k + '_anim.bin').then(r => r.arrayBuffer())]); const s = new Uint16Array(b), H = j.n[0], W = OSN * 3, d = new Uint16Array(W * H * 4); d.set(s); const t = new T.DataTexture(d, W, H, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return { t, clips: j.clips }; }
const SQ = `uniform highp sampler2D tOs;
attribute vec4 aOs,aPo;attribute vec4 iG;
mat4 os(float b,float l){int x=int(b+.5)*3,y=int(l+.5);vec4 p=texelFetch(tOs,ivec2(x,y),0),q=texelFetch(tOs,ivec2(x+1,y),0),r=texelFetch(tOs,ivec2(x+2,y),0);return mat4(p.x,q.x,r.x,0.,p.y,q.y,r.y,0.,p.z,q.z,r.z,0.,p.w,q.w,r.w,1.);}
mat4 pose(float l){
#ifdef RIGIDE
return os(22.,l);
#else
mat4 m=os(aOs.x,l)*aPo.x;if(aPo.y>0.)m+=os(aOs.y,l)*aPo.y;if(aPo.z>0.)m+=os(aOs.z,l)*aPo.z;return m/max(.01,aPo.x+aPo.y+aPo.z);
#endif
}
mat4 gGeste(){return pose(iG.x)*(1.-iG.z)+pose(iG.y)*iG.z;}
`;
const nou = (s, tx) => { s.uniforms.tOs = { value: tx }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SQ).replace('#include <begin_vertex>', 'mat4 gS=gGeste();vec3 transformed=(gS*vec4(position,1.)).xyz;'); };
export function ombre(tx, rigide) { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); if (rigide) m.defines = { RIGIDE: 1 }; m.onBeforeCompile = s => nou(s, tx); m.customProgramCacheKey = () => 'omb3' + (rigide ? 1 : 0); return m; }
// Matière : couleur, relief, puis (lueur, rugosité, occlusion). Le liseré sépare le soldat du sol.
export function peau(p, tx, { rigide = 0, lueur = 5, metal = 0, lisere = '#ffcf9a', force = .9, clair = 1 } = {}) {
  const m = new T.MeshStandardMaterial({ map: p.c, normalMap: p.n, normalMapType: T.ObjectSpaceNormalMap, roughnessMap: p.m, roughness: 1, metalness: metal }); if (rigide) m.defines = { ...m.defines, RIGIDE: 1 }; m.color.setScalar(clair); m.customProgramCacheKey = () => 'pers3' + rigide; m.u = { uLueur: { value: lueur }, uLis: { value: new T.Color(lisere).multiplyScalar(force) }, uSol: { value: new T.Vector3(0, 1, 0) } };
  m.onBeforeCompile = s => { nou(s, tx); Object.assign(s.uniforms, m.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying mat3 vIR;varying float vH;').replace('#include <project_vertex>', 'vIR=mat3(instanceMatrix)*mat3(gS);vH=(instanceMatrix*vec4(transformed,1.)).y;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLueur;uniform vec3 uLis,uSol;varying mat3 vIR;varying float vH;').replace('#include <normal_fragment_maps>', 'normal=normalize(normalMatrix*vIR*(texture2D(normalMap,vNormalMapUv).xyz*2.-1.));').replace('#include <roughnessmap_fragment>', 'vec4 gM=texture2D(roughnessMap,vRoughnessMapUv);float roughnessFactor=clamp(roughness*gM.g,.08,1.);float gAO=gM.b*gM.b*mix(.45,1.,smoothstep(0.,1.1,vH));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.09,.04)*smoothstep(.25,.6,gM.r)*uLueur;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO;reflectedLight.directDiffuse*=mix(1.,gAO,.35);float gF=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.directDiffuse+=uLis*gF*gAO*clamp(dot(normal,normalize((viewMatrix*vec4(uSol,0.)).xyz))*.6+.5,0.,1.);');
  }; return m;
}
