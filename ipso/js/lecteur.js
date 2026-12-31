// Lecture des cartes Ipso dans le téléphone, sans serveur. Entrée : pixels RGBA ; sortie : 4 lignes de cartes.
(function (g) {
const COL = ['orange', 'magenta', 'jaune', 'vert', 'bleu'], TAILLES = [2, 3, 4, 5];
let R = null, E = null;
const lis = q => { const b = atob(q.d), n = b.length / 2, o = new Float32Array(n); for (let i = 0; i < n; i++) { let v = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; o[i] = v * q.e; } return o; };
const prep = m => ({ w: m.w.map(lis), b: m.b.map(lis) }), charge = (c, e) => { R = prep(c); E = prep(e); };
function reseau(x, R) {
  let a = x;
  R.w.forEach((w, l) => { const b = R.b[l], n = b.length, o = Float32Array.from(b); for (let i = 0; i < a.length; i++) if (a[i]) for (let j = 0; j < n; j++) o[j] += a[i] * w[i * n + j]; a = l < R.w.length - 1 ? o.map(v => v > 0 ? v : 0) : o; });
  const m = Math.max(...a), e = Array.from(a, v => Math.exp(v - m)), s = e.reduce((p, q) => p + q); return e.map(v => v / s);
}
// Fait tourner l'image d'un angle quelconque (degrés), en gardant tout le cadre.
function tourne(im, deg) {
  if (!deg) return im;
  const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), { width: w, height: h, data: d } = im;
  const W = Math.round(Math.abs(w * c) + Math.abs(h * s)), H = Math.round(Math.abs(w * s) + Math.abs(h * c)), o = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x - (W - 1) / 2, v = y - (H - 1) / 2, a = Math.round(u * c + v * s + (w - 1) / 2), b = Math.round(-u * s + v * c + (h - 1) / 2);
    if (a >= 0 && b >= 0 && a < w && b < h) { const i = (b * w + a) * 4, j = (y * W + x) * 4; o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; o[j + 3] = 255; }
  }
  return { width: W, height: H, data: o };
}
function taches(im) {
  const { width: w, height: h, data: d } = im, L = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { const i = y * w + x, v = .3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2]; L[i] = v; s += v; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const res = [], grand = Math.max(w, h);
  // Deux tailles de voisinage : photos prises de près et de loin.
  for (const q of [grand / 30, grand / 16, grand / 9]) {
    const r = Math.round(q), N = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { const a = Math.max(0, y - r), b = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const c = Math.max(0, x - r), e = Math.min(w, x + r + 1), m = (I[b * (w + 1) + e] - I[a * (w + 1) + e] - I[b * (w + 1) + c] + I[a * (w + 1) + c]) / ((b - a) * (e - c)); N[y * w + x] = L[y * w + x] < m * .72 ? 1 : 0; } }
    const pile = new Int32Array(w * h);
    for (let k = 0; k < w * h; k++) if (N[k] === 1) {
      let n = 0, p = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; pile[n++] = k; N[k] = 2;
      while (p < n) { const i = pile[p++], x = i % w, y = (i - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x && N[i - 1] === 1) { N[i - 1] = 2; pile[n++] = i - 1; } if (x < w - 1 && N[i + 1] === 1) { N[i + 1] = 2; pile[n++] = i + 1; } if (y && N[i - w] === 1) { N[i - w] = 2; pile[n++] = i - w; } if (y < h - 1 && N[i + w] === 1) { N[i + w] = 2; pile[n++] = i + w; } }
      const W = x1 - x0 + 1, H = y1 - y0 + 1;
      if (H < 14 || H < grand * .009 || H > grand * .16 || W > H * 2.3 || W < H * .2 || n < W * H * .2 || n > W * H * .97) continue;
      const M = new Uint8Array(W * H); for (let i = 0; i < n; i++) { const x = pile[i] % w, y = (pile[i] - x) / w; M[(y - y0) * W + x - x0] = 1; }
      // Un chiffre est posé sur du clair : on regarde juste autour.
      let clair = 0, tot = 0, som = 0; const e = Math.max(2, Math.round(H * .07));
      for (let i = 0; i < n; i++) som += L[pile[i]]; som /= n;
      const vu = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) { tot++; return; } const j = y * w + x, D = d; tot++; const mx = Math.max(D[4 * j], D[4 * j + 1], D[4 * j + 2]); if (L[j] > som * 1.6 && mx > 45) clair++; };
      for (let i = 0; i <= 12; i++) { vu(x0 + W * i / 12, y0 - e); vu(x0 + W * i / 12, y1 + e); }
      const net = clair / tot; if (net < .62) continue;
      const lire = (a, b) => { const t = forme(M, W, H, a, b); return t && { x: x0 + t.x + t.w / 2, y: y0 + t.y + t.h / 2, w: t.w, h: t.h, p: reseau(t.v, R) }; };
      const cer = t => t ? Math.max(...t.p.slice(0, 10)) : 0, seul = lire(0, W), c = W > H * 1.02 ? coupe(M, W, H) : 0, duo = c ? [lire(0, c), lire(c + 1, W)] : null;
      // Deux chiffres qui se touchent : on ne coupe que si les deux moitiés se lisent mieux que l'ensemble.
      if (duo && Math.min(cer(duo[0]), cer(duo[1])) > Math.max(.6, cer(seul))) res.push(...duo); else if (seul) res.push(seul);
    }
  }
  const g = res.filter(t => t.p[10] < .5).sort((a, b) => Math.max(...b.p) - Math.max(...a.p)), o = [];
  for (const t of g) if (!o.some(u => Math.abs(u.x - t.x) < (u.w + t.w) * .3 && Math.abs(u.y - t.y) < (u.h + t.h) * .3)) o.push(t);
  return o;
}
function coupe(M, W, H) { let m = 1e9, c = 0; for (let x = Math.round(W * .3); x < W * .7; x++) { let s = 0; for (let y = 0; y < H; y++) s += M[y * W + x]; if (s < m) { m = s; c = x; } } return m < H * .35 ? c : 0; }
function forme(M, W, H, a, b) {
  let x0 = b, x1 = a, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = a; x < b; x++) if (M[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 3 || h < 8) return null;
  const s = 20 / Math.max(w, h), nw = Math.max(1, Math.round(w * s)), nh = Math.max(1, Math.round(h * s)), ox = (20 - nw) >> 1, oy = (20 - nh) >> 1, v = new Float32Array(400), K = 5;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { let q = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) q += M[(y0 + Math.min(h - 1, (y + (j + .5) / K) * h / nh | 0)) * W + x0 + Math.min(w - 1, (x + (i + .5) / K) * w / nw | 0)]; v[(y + oy) * 20 + x + ox] = q / K / K; }
  return { x: x0, y: y0, w, h, v };
}
function groupes(T) {
  T = [...T].sort((a, b) => a.x - b.x); const pris = new Set(), G = [];
  for (const a of T) { if (pris.has(a)) continue; pris.add(a);
    const b = T.find(t => !pris.has(t) && t.x > a.x && Math.min(a.h, t.h) / Math.max(a.h, t.h) > .7 && Math.abs(t.y - a.y) < .4 * a.h && t.x - t.w / 2 - a.x - a.w / 2 < .3 * a.h);
    if (b) pris.add(b); const c = b ? [a, b] : [a], x0 = a.x - a.w / 2, x1 = b ? b.x + b.w / 2 : a.x + a.w / 2;
    G.push({ c, x: (x0 + x1) / 2, y: c.reduce((s, t) => s + t.y, 0) / c.length, h: Math.max(...c.map(t => t.h)) }); }
  return G;
}
const med = a => { a = [...a].sort((p, q) => p - q); return a.length ? a[a.length >> 1] : 0; };
// Cherche la pyramide 2, 3, 4, 5 et l'inclinaison des lignes.
function pyramide(G) {
  if (G.length < 5) return null;
  const h = med(G.map(q => q.h)), P = G.filter(q => q.h > h * .6 && q.h < h * 1.6); let best = null;
  for (let a = -24; a <= 24; a += 2) {
    const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), Q = P.map(q => ({ q, u: q.x * c + q.y * s, v: -q.x * s + q.y * c })).sort((m, n) => m.v - n.v), L = [];
    for (const p of Q) { const l = L[L.length - 1]; if (l && p.v - l[l.length - 1].v < .75 * h) l.push(p); else L.push([p]); }
    for (let i = -3; i < L.length; i++) {
      let cout = 0, et = 0, n = 0; const rows = [];
      for (let r = 0; r < 4; r++) { const l = L[i + r] || []; rows.push(l); cout += Math.abs(l.length - TAILLES[r]); if (l.length) { et += l[l.length - 1].v < l[0].v ? 0 : l[l.length - 1].v - l[0].v; n++; } }
      const val = cout + (n ? et / n / h : 9) + Math.abs(a) * .004; if (!best || val < best.val) best = { val, cout, rows, a };
    }
  }
  const pas = []; best.rows.forEach(l => { l.sort((m, n) => m.u - n.u); for (let i = 1; i < l.length; i++) { const e = l[i].u - l[i - 1].u; if (e < 4.2 * h) pas.push(e); } });
  const p = med(pas) || 2.7 * h, pleins = best.rows.map((l, r) => l.length === TAILLES[r] ? (l[0].u + l[l.length - 1].u) / 2 : null).filter(v => v !== null);
  const cx = pleins.length ? med(pleins) : med(best.rows.flat().map(q => q.u)); let trouve = 0;
  const cases = best.rows.map((l, r) => { const n = TAILLES[r], o = Array(n).fill(null); if (l.length === n) { l.forEach((q, i) => o[i] = q.q); trouve += n; return o; }
    for (const q of l) { const e = (q.u - cx) / p + (n - 1) / 2, i = Math.round(e); if (i >= 0 && i < n && (!o[i] || Math.abs(e - i) < o[i].e)) { if (!o[i]) trouve++; o[i] = Object.assign(q.q, { e: Math.abs(e - i) }); } } return o; });
  best.rows.forEach((l, r) => { if (l.length !== TAILLES[r]) return; const m = l.map((q, i) => q.u - i * p), c = med(m); l.forEach((q, i) => { if (q.q.c.length === 1 && Math.abs(m[i] - c) > .3 * h) q.q.decale = true; }); });
  return { cases, trouve, a: best.a, pas: p, note: trouve - best.cout * .5 };
}
const teinte = (r, g, b) => { const m = Math.max(r, g, b), n = Math.min(r, g, b), c = m - n; let h = 0; if (c) h = m === r ? ((g - b) / c + 6) % 6 : m === g ? (b - r) / c + 2 : (r - g) / c + 4; return [h * 60, m ? c / m : 0, m]; };
const famille = (h, s, v) => s < .42 || v < .25 ? -1 : h >= 312 || h < 6 ? 1 : h < 37 ? 0 : h < 70 ? 2 : h < 160 ? 3 : h < 232 && v > .33 ? 4 : -1;
function couleur(im, G, a, k0) {
  const { width: w, height: h, data: d } = im, H = G.h, t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const px = (u, v) => { const x = Math.round(G.x + (u * c - v * s) * H), y = Math.round(G.y + (u * s + v * c) * H); return x < 0 || y < 0 || x >= w || y >= h ? null : (y * w + x) * 4; };
  // La couleur crème de la carte sert de blanc : corrige la lumière de la pièce.
  const cl = []; for (let u = -.85; u <= .85; u += .06) for (const v of [-.68, -.62, .62, .68]) { const i = px(u * .6, v); if (i !== null) cl.push([d[i], d[i + 1], d[i + 2]]); }
  const bl = [0, 1, 2].map(k => { const q = cl.map(p => p[k]).sort((m, n) => m - n); return (q[q.length * .6 | 0] || 200) / [.97, .93, .8][k]; });
  const lit = (u, v) => { const i = px(u, v); if (i === null) return -2; const [q, S, V] = teinte(d[i] / bl[0], d[i + 1] / bl[1], d[i + 2] / bl[2]); return famille(q, S, V); };
  const n = [0, 0, 0, 0, 0];
  for (let u = -1.42; u <= 1.42; u += .035) for (let v = -1.42; v <= 1.42; v += .035) { const m = Math.max(Math.abs(u), Math.abs(v)); if (m < .95) continue; const f = lit(u, v); if (f >= 0) n[f] += m < 1.3 ? 1 : .4; }
  const tot = n.reduce((p, q) => p + q, 0), p = n.map(q => (q + 8) / (tot + 40)), k = k0;
  // Place exacte de la carte : on cherche le trait coloré du bord sur chacun des quatre côtés.
  const cotes = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => { const q = []; for (let m = .95; m <= 1.6; m += .03) { let n = 0; for (let i = -16; i <= 16; i++) { const t = i / 16 * .95; n += lit(x * m + (y ? t : 0), y * m + (x ? t : 0)) === k; } q.push(n); } let b = 0, v = -1; q.forEach((_, i) => { const z = q[i] + ((q[i - 1] || 0) + (q[i + 1] || 0)) * .8; if (z > v) { v = z; b = i; } }); return { m: .95 + .03 * b, v: q[b] / 33 }; });
  const paire = (g, d, defaut) => { const t = g.m + d.m; return g.v > .2 && d.v > .2 && t > 2.05 && t < 2.8 ? [(d.m - g.m) / 2, t / 2 / .465] : g.v > .35 && g.v >= d.v ? [defaut * .465 - g.m, defaut] : d.v > .35 ? [d.m - defaut * .465, defaut] : [0, defaut]; };
  let [ox, cx] = paire(cotes[0], cotes[1], 2.55), [oy, cy] = paire(cotes[2], cotes[3], cx); if (cx === 2.55) [ox, cx] = paire(cotes[0], cotes[1], cy);
  // Sur les vraies cartes, le nombre est à peu près centré, un peu bas.
  ox = Math.max(-.12, Math.min(.12, ox)); oy = Math.max(-.22, Math.min(.03, oy));
  // Coin en haut à droite : écart avec la couleur du bord et luminosité, lus par un second petit réseau.
  const bord = [];
  for (let i = -12; i <= 12; i++) for (const o of [-.03, 0, .03]) for (const [u, v] of [[i / 14, -1], [i / 14, 1], [-1, i / 14], [1, i / 14]]) { const x = ox + u * (cx * .465 + o), y = oy + v * (cy * .465 + o); if (lit(x, y) === k) { const j = px(x, y); bord.push([0, 1, 2].map(q => d[j + q] / bl[q])); } }
  const f = [0, 1, 2].map(j => med(bord.map(q => q[j])));
  const ech = (du, dv) => { const X = new Float32Array(512); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { let c = [0, 0, 0], n = 0; for (const a of [.25, .75]) for (const b of [.25, .75]) { const i = px(ox + ((x + a) / 16 * .46 + .07 + du) * cx, oy - ((y + b) / 16 * .46 + .07 + dv) * cy); if (i !== null) { n++; for (let j = 0; j < 3; j++) c[j] += d[i + j] / bl[j]; } } c = c.map(q => q / (n || 1)); X[y * 16 + x] = Math.min(1, Math.hypot(c[0] - f[0], c[1] - f[1], c[2] - f[2])); X[256 + y * 16 + x] = Math.min(1.2, .3 * c[0] + .59 * c[1] + .11 * c[2]); } return reseau(X, E); };
  const q = [0, 0, 0]; for (const [x, y] of [[0, 0], [.02, .02], [-.02, .02], [.02, -.02], [-.02, -.02]]) ech(x, y).forEach((v, i) => q[i] += v / 5);
  const e = q.indexOf(Math.max(...q)), sur = q[e] > .92;
  return { p, e, sur };
}
function passe(im) { const T = taches(im), G = groupes(T); return { im, P: pyramide(G), T }; }
function reduit(im, max) { const s = Math.max(im.width, im.height) / max; if (s <= 1) return im; const W = Math.round(im.width / s), H = Math.round(im.height / s), o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y * s | 0) * im.width + (x * s | 0)) * 4, j = (y * W + x) * 4; for (let k = 0; k < 4; k++) o[j + k] = im.data[i + k]; } return { width: W, height: H, data: o }; }
function analyse(im) {
  im = reduit(im, 1800); let b = null;
  for (const r of [0, 90, 270, 180]) { const q = passe(tourne(im, r)); if (q.P && (!b || q.P.note > b.P.note)) b = q; if (b && b.P.trouve === 14 && b.P.note > 13 && b.T.reduce((s, t) => s + Math.max(...t.p), 0) / b.T.length > .9) break; }
  if (!b || b.P.trouve < 4) return { trouve: 0, rows: [] };
  if (Math.abs(b.P.a) >= 4) { const q = passe(tourne(b.im, -b.P.a)); if (q.P && q.P.note >= b.P.note) b = q; }
  const vus = new Set(), rows = b.P.cases.map(l => l.map(G => {
    if (!G) return null; const n = [];
    for (let k = 1; k <= 90; k++) { const t = String(k); if (t.length !== G.c.length) continue; let s = 0; for (let i = 0; i < t.length; i++) s += Math.log(G.c[i].p[+t[i]] + 1e-4); n.push([k, s]); }
    // Les chiffres proposent, la couleur du bord départage (elle correspond au numéro modulo 5).
    n.sort((a, c) => c[1] - a[1]); const p = couleur(b.im, G, b.P.a, n[0][0] % 5).p; const brut = n[0]; n.forEach(q => q[1] += Math.log(p[q[0] % 5])); n.sort((a, c) => c[1] - a[1]);
    const K = couleur(b.im, G, b.P.a, n[0][0] % 5);
    const c = K.p.indexOf(Math.max(...K.p)), sur = n[0][1] - n[1][1] > 2 && brut[0] === n[0][0] && c === n[0][0] % 5 && K.p[c] > .4  && !G.decale;
    return { n: n[0][0], c: COL[n[0][0] % 5], s: K.e, sure: sur && K.sur, surN: sur, surE: K.sur };
  }));
  return { trouve: b.P.trouve, rows };
}
g.Lecteur = { charge, analyse };
})(typeof self !== 'undefined' ? self : globalThis);
