// Emporter sa progression : elle tient dans un lien court, affiché aussi en QR code. Rien n'est envoyé à un serveur.
import { AMELIOS, ARMES } from './niveaux.js';
const AM = Object.keys(AMELIOS), AR = Object.keys(ARMES), ent = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; };
// Format : 1-pièces-améliorations-étoiles des 40 niveaux-record-armes-arme équipée-difficulté
export const ecris = S => ['1', ent(S.or, 1e9).toString(36), AM.map(k => ent(S.am[k], 35).toString(36)).join(''), Array.from({ length: 40 }, (_, i) => ent(S.et[i + 1], 3)).join(''), ent(S.rec, 1e6).toString(36), AR.reduce((n, a, i) => n + (S.armes.includes(a) ? 2 ** i : 0), 0).toString(36), Math.max(0, AR.indexOf(S.dep)).toString(36), ent(S.diff * 100, 1000).toString(36)].join('-');
export function lis(texte) { // accepte le lien entier ou le code seul ; renvoie null si ce n'est pas une progression
  const m = String(texte).match(/(?:^|partie=|\s)(1-[0-9a-z]+-[0-9a-z]+-[0-3]{40}-[0-9a-z]+-[0-9a-z]+-[0-9a-z]+-[0-9a-z]+)(?![0-9a-z-])/); if (!m) return null;
  const [, or, am, et, rec, ar, dep, diff] = m[1].split('-'), n = (s, max) => ent(parseInt(s, 36), max); if (am.length !== AM.length) return null; const bits = n(ar, 2 ** AR.length - 1);
  const armes = AR.filter((a, i) => a === 'fusil' || Math.floor(bits / 2 ** i) % 2), d = AR[n(dep, AR.length - 1)];
  return { or: n(or, 1e9), am: Object.fromEntries(AM.map((k, i) => [k, n(am[i], AMELIOS[k].max)])), et: Object.fromEntries([...et].map((c, i) => [i + 1, +c]).filter(([, v]) => v)), rec: n(rec, 1e6), armes, dep: armes.includes(d) ? d : 'fusil', diff: Math.max(.4, Math.min(2.5, n(diff, 1000) / 100)) };
}
// Garde le meilleur des deux appareils : récupérer une progression ne fait jamais rien perdre
export function fusionne(S, r) {
  const mx = (a, b) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; };
  return { ...S, or: Math.max(S.or, r.or), am: mx(S.am, r.am), et: mx(S.et, r.et), rec: Math.max(S.rec, r.rec), armes: [...new Set([...S.armes, ...r.armes])], dep: r.dep, diff: r.diff };
}
export const resume = S => { const n = Object.keys(S.et).length, e = Object.values(S.et).reduce((a, b) => a + b, 0), p = (q, m) => `${q} ${m}${q > 1 ? 's' : ''}`; return `${p(n, 'niveau').replace('niveaus', 'niveaux')} sur 40, ${p(e, 'étoile')}, ${p(S.or, 'pièce')}, ${p(S.armes.length, 'arme')}${S.rec ? `, record vague ${S.rec}` : ''}`; };
