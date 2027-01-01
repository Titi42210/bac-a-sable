// Lecture des cartes Ipso dans le téléphone, sans serveur. Entrée : pixels RGBA ; sortie : 4 lignes de cartes.
(function (g) {
const COL = ['orange', 'magenta', 'jaune', 'vert', 'bleu'], // couleur = numéro modulo 5
  ETOILES = n => [[6, 10, 1], [26, 30, 1], [61, 65, 1], [81, 85, 1], [16, 20, 2], [36, 40, 2], [51, 55, 2], [71, 75, 2]].find(([a, b]) => n >= a && n <= b)?.[2] || 0, TAILLES = [2, 3, 4, 5];
let R = null;
const lis = q => { const b = atob(q.d), n = b.length / 2, o = new Float32Array(n); for (let i = 0; i < n; i++) { let v = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; o[i] = v * q.e; } return o; };
const prep = m => ({ w: m.w.map(lis), b: m.b.map(lis) }), charge = c => { R = prep(c); };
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
function taches(im, doux) {
  const { width: w, height: h, data: d } = im, L = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { const i = y * w + x, v = .3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2]; L[i] = v; s += v; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  // Carte délavée par un reflet : le grain du papier est lissé avant de chercher les chiffres.
  if (doux) { const r = Math.max(1, Math.round(doux * .035)), K = Float32Array.from(L); for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) { let s = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) s += K[(y + j) * w + x + i]; L[y * w + x] = s / (2 * r + 1) ** 2; } }
  const res = [], grand = Math.max(w, h);
  // Deux tailles de voisinage : photos prises de près et de loin.
  for (const [q, seuil] of doux ? [.5, .9].flatMap(r => [.9, .94, .96, .975, .99].map(s => [doux * r, s])) : [[grand / 30, .72], [grand / 16, .72], [grand / 9, .72]]) {
    const r = Math.round(q), N = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { const a = Math.max(0, y - r), b = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const c = Math.max(0, x - r), e = Math.min(w, x + r + 1), m = (I[b * (w + 1) + e] - I[a * (w + 1) + e] - I[b * (w + 1) + c] + I[a * (w + 1) + c]) / ((b - a) * (e - c)); N[y * w + x] = L[y * w + x] < m * seuil ? 1 : 0; } }
    const pile = new Int32Array(w * h);
    for (let k = 0; k < w * h; k++) if (N[k] === 1) {
      let n = 0, p = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; pile[n++] = k; N[k] = 2;
      while (p < n) { const i = pile[p++], x = i % w, y = (i - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x && N[i - 1] === 1) { N[i - 1] = 2; pile[n++] = i - 1; } if (x < w - 1 && N[i + 1] === 1) { N[i + 1] = 2; pile[n++] = i + 1; } if (y && N[i - w] === 1) { N[i - w] = 2; pile[n++] = i - w; } if (y < h - 1 && N[i + w] === 1) { N[i + w] = 2; pile[n++] = i + w; } }
      const W = x1 - x0 + 1, H = y1 - y0 + 1;
      if (H < 14 || (doux ? H < doux * .65 || H > doux * 1.4 : H < grand * .009 || H > grand * .16) || W > H * 2.3 || W < H * .2 || n < W * H * .2 || n > W * H * .97) continue;
      const M = new Uint8Array(W * H); for (let i = 0; i < n; i++) { const x = pile[i] % w, y = (pile[i] - x) / w; M[(y - y0) * W + x - x0] = 1; }
      // Un chiffre est posé sur du clair : on regarde juste autour.
      let clair = 0, tot = 0, som = 0; const e = Math.max(2, Math.round(H * .07));
      for (let i = 0; i < n; i++) som += L[pile[i]]; som /= n;
      const vu = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) { tot++; return; } const j = y * w + x, D = d; tot++; const mx = Math.max(D[4 * j], D[4 * j + 1], D[4 * j + 2]); if (L[j] > som * (doux ? 1.02 : 1.6) && mx > 45) clair++; };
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
  // Où devrait se trouver chaque carte manquante : utile quand un reflet l'a délavée.
  const t = best.a * Math.PI / 180, manque = []; cases.forEach((l, r) => l.forEach((q, i) => { const z = best.rows[r]; if (q || !z.length) return; const u = cx + (i - (l.length - 1) / 2) * p, v = z.reduce((e, f) => e + f.v, 0) / z.length; manque.push({ r, i, h, x: u * Math.cos(t) - v * Math.sin(t), y: u * Math.sin(t) + v * Math.cos(t) }); }));
  return { cases, manque, cx, trouve, a: best.a, pas: p, note: trouve - best.cout * .5 };
}
const teinte = (r, g, b) => { const m = Math.max(r, g, b), n = Math.min(r, g, b), c = m - n; let h = 0; if (c) h = m === r ? ((g - b) / c + 6) % 6 : m === g ? (b - r) / c + 2 : (r - g) / c + 4; return [h * 60, m ? c / m : 0, m]; };
const famille = (h, s, v) => s < .42 || v < .25 ? -1 : h >= 312 || h < 6 ? 1 : h < 37 ? 0 : h < 70 ? 2 : h < 160 ? 3 : h < 232 && v > .33 ? 4 : -1;
function couleur(im, G, a) {
  const { width: w, height: h, data: d } = im, H = G.h, t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const px = (u, v) => { const x = Math.round(G.x + (u * c - v * s) * H), y = Math.round(G.y + (u * s + v * c) * H); return x < 0 || y < 0 || x >= w || y >= h ? null : (y * w + x) * 4; };
  // La couleur crème de la carte sert de blanc : corrige la lumière de la pièce.
  const cl = []; for (let u = -.85; u <= .85; u += .06) for (const v of [-.68, -.62, .62, .68]) { const i = px(u * .6, v); if (i !== null) cl.push([d[i], d[i + 1], d[i + 2]]); }
  const bl = [0, 1, 2].map(k => { const q = cl.map(p => p[k]).sort((m, n) => m - n); return (q[q.length * .6 | 0] || 200) / [.97, .93, .8][k]; });
  const lit = (u, v) => { const i = px(u, v); if (i === null) return -2; const [q, S, V] = teinte(d[i] / bl[0], d[i + 1] / bl[1], d[i + 2] / bl[2]); return famille(q, S, V); };
  const n = [0, 0, 0, 0, 0];
  for (let u = -1.42; u <= 1.42; u += .035) for (let v = -1.42; v <= 1.42; v += .035) { const m = Math.max(Math.abs(u), Math.abs(v)); if (m < .95) continue; const f = lit(u, v); if (f >= 0) n[f] += m < 1.3 ? 1 : .4; }
  const q = Math.max(...n.slice(1)); if (q > .2 * n.reduce((p, q) => p + q, 0)) n[0] *= .3; // une table en bois ressemble à de l'orange
  const tot = n.reduce((p, q) => p + q, 0), p = n.map(q => (q + 8) / (tot + 40));
  G.bl = bl; return p;
}
// Carte Étoile : une carte crème sans numéro, posée juste au-dessus de la première ligne. Rend true, false, ou null si on ne peut pas dire.
function carteEtoile(im, P, T) {
  const { width: w, height: h, data: d } = im, L = P.cases.map(l => l.filter(Boolean)), t = P.a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), V = q => -q.x * s + q.y * c, U = q => q.x * c + q.y * s;
  const G = [...L[0], ...L[1], ...L[2]].filter(q => !q.reflet && q.bl); if (!L[0].length || G.length < 3) return null;
  const C = 2.55 * med(G.map(q => q.h)), bl = [0, 1, 2].map(k => med(G.map(q => q.bl[k]))), v0 = med(L[0].map(V)), cx = P.cx; let best = null;
  const clair = (u, v) => { const x = Math.round(u * c - v * s), y = Math.round(u * s + v * c); if (x < 0 || y < 0 || x >= w || y >= h) return -1; const i = (y * w + x) * 4, [, S, B] = teinte(d[i] / bl[0], d[i + 1] / bl[1], d[i + 2] / bl[2]); return S < .25 && B > .52 ? 1 : 0; };
  for (let du = -.7; du <= .71; du += .1) for (let dv = .9; dv <= 2.1; dv += .1) {
    const u0 = cx + du * C, v = v0 - dv * C; let a = 0, n = 0, e = 0, m = 0, hors = 0;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const q = clair(u0 + i * .07 * C, v + j * .07 * C); if (q < 0) hors++; else { a += q; n++; } }
    for (let i = -6; i <= 6; i++) for (const o of [-.62, .62]) for (const [x, y] of [[i * .09, o], [o, i * .09]]) { const q = clair(u0 + x * C, v + y * C); if (q >= 0) { e += q; m++; } }
    if (hors > 30 || !n || !m) continue; const z = a / n - e / m; if (!best || z > best.z) best = { z, a: a / n, e: e / m, u: u0, v };
  }
  if (!best) return null;
  const chiffre = T.some(q => Math.max(...q.p.slice(0, 10)) > .9 && q.h > .25 * C && Math.abs(U(q) - best.u) < .45 * C && Math.abs(V(q) - best.v) < .45 * C);
  // Une tache de lumière sur la table est plus blanche que du carton : elle ne compte pas comme une carte.
  let fort = 0, nb = 0; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const u = best.u + i * .08 * C, v = best.v + j * .08 * C, x = Math.round(u * c - v * s), y = Math.round(u * s + v * c); if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = (y * w + x) * 4; nb++; if (Math.min(d[k] / bl[0], d[k + 1] / bl[1], d[k + 2] / bl[2]) > 1.2) fort++; }
  const o = { oui: !chiffre && best.z > .45 && best.a > .6, x: (best.u - cx) / C, y: (v0 - best.v) / C, fort: fort / (nb || 1) };
  P.etoile = o; return o.oui ? (o.fort > .45 ? null : true) : best.z < .3 ? false : null;
}
function passe(im) { const T = taches(im), G = groupes(T); return { im, P: pyramide(G), T }; }
function reduit(im, max) { const s = Math.max(im.width, im.height) / max; if (s <= 1) return im; const W = Math.round(im.width / s), H = Math.round(im.height / s), o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y * s | 0) * im.width + (x * s | 0)) * 4, j = (y * W + x) * 4; for (let k = 0; k < 4; k++) o[j + k] = im.data[i + k]; } return { width: W, height: H, data: o }; }
function analyse(im, sens = [0, 90, 270, 180]) {
  im = reduit(im, 1800); let b = null;
  for (const r of sens) { const q = passe(tourne(im, r)); if (q.P && (!b || q.P.note > b.P.note)) { b = q; b.r = r; } if (b && b.P.trouve === 14 && b.P.note > 13 && b.T.reduce((s, t) => s + Math.max(...t.p), 0) / b.T.length > .9) break; }
  if (!b || b.P.trouve < 4) return { trouve: 0, rows: [] };
  if (Math.abs(b.P.a) >= 4) { const q = passe(tourne(b.im, -b.P.a)); if (q.P && q.P.note >= b.P.note) { q.r = b.r; b = q; } }
  for (const m of b.P.manque) {
    const c = Math.round(m.h * 1.6), x0 = Math.max(0, Math.round(m.x) - c), y0 = Math.max(0, Math.round(m.y) - c), w = Math.min(b.im.width, Math.round(m.x) + c) - x0, h = Math.min(b.im.height, Math.round(m.y) + c) - y0; if (w < c || h < c) continue;
    const o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) o.set(b.im.data.subarray(((y0 + y) * b.im.width + x0) * 4, ((y0 + y) * b.im.width + x0 + w) * 4), y * w * 4);
    const G = groupes(taches({ width: w, height: h, data: o }, m.h).filter(t => Math.max(...t.p) > .6)).map(g => ({ ...g, x: g.x + x0, y: g.y + y0, reflet: true, e: Math.hypot(g.x + x0 - m.x, g.y + y0 - m.y) })).sort((p, q) => q.c.length - p.c.length || p.e - q.e)[0];
    if (G) { b.P.cases[m.r][m.i] = G; b.P.trouve++; }
  }
  const rows = b.P.cases.map(l => l.map(G => {
    if (!G) return null; const n = [];
    for (let k = 1; k <= 90; k++) { const t = String(k); if (t.length !== G.c.length) continue; let s = 0; for (let i = 0; i < t.length; i++) s += Math.log(G.c[i].p[+t[i]] + 1e-4); n.push([k, s]); }
    // Les chiffres proposent, la couleur du bord départage (elle correspond au numéro modulo 5).
    n.sort((a, c) => c[1] - a[1]); const p = couleur(b.im, G, b.P.a); const brut = n[0]; n.forEach(q => q[1] += Math.log(p[q[0] % 5])); n.sort((a, c) => c[1] - a[1]);
    const c = p.indexOf(Math.max(...p)), sur = n[0][1] - n[1][1] > 2 && brut[0] === n[0][0] && c === n[0][0] % 5 && p[c] > .4  && !G.decale && !G.reflet;
    return { n: n[0][0], c: COL[n[0][0] % 5], s: ETOILES(n[0][0]), sure: sur, reflet: !!G.reflet };
  }));
  return { trouve: b.P.trouve, sens: b.r, rows, etoile: carteEtoile(b.im, b.P, b.T), ou: b.P.etoile };
}
// Combine plusieurs images de la même pyramide : chaque carte garde ses meilleures lectures, un reflet qui bouge ne cache plus rien.
function fusion() {
  const M = [2, 3, 4, 5].map(n => Array.from({ length: n }, () => new Map())), votes = { oui: 0, non: 0, ou: [] }; let vues = 0;
  const tri = m => [...m].map(([n, q]) => ({ n, ...q })).sort((a, b) => b.p - a.p);
  const carte = m => { let [a, b] = tri(m); if (!a) return null;
    // Un reflet efface un chiffre, il n'en invente pas : entre un 7 douteux et un 87, on retient 87, à vérifier.
    if (!a.net && a.n < 10) { const d = tri(m).find(q => q.n > 9 && String(q.n).includes(a.n)); if (d) { b = a; a = { ...d, net: 0 }; } } return { n: a.n, c: COL[a.n % 5], s: ETOILES(a.n), sure: a.net >= 1 && a.p >= 3 && (!b || b.p < a.p * .4) }; };
  const F = {
    votes,
    ajoute(o) {
      if (!o || o.trouve < 8) return;
      // Une autre pyramide est passée devant la caméra : on repart de zéro.
      let autre = 0; o.rows.forEach((r, y) => r.forEach((a, x) => { const k = carte(M[y][x]); if (a && a.sure && k && k.sure && k.n !== a.n) autre++; }));
      if (autre >= 4) { M.forEach(l => l.forEach(m => m.clear())); votes.oui = votes.non = 0; votes.ou = []; vues = 0; } vues++;
      o.rows.forEach((r, y) => r.forEach((a, x) => { if (!a) return; const m = M[y][x], q = m.get(a.n) || { p: 0, net: 0, vu: 0 }; q.p += a.sure ? 3 : a.reflet ? .6 : 1; q.vu++; if (a.sure) q.net++; m.set(a.n, q); }));
      if (o.ou && o.ou.oui) votes.ou.push(o.ou); if (o.etoile === false) votes.non++;
      // La carte reste à la même place au-dessus de la pyramide, un reflet se promène.
      votes.oui = Math.max(0, ...votes.ou.map(a => votes.ou.filter(b => Math.hypot(a.x - b.x, a.y - b.y) < .22 && b.fort <= .45).length));
    },
    resultat() {
      const rows = M.map(l => l.map(carte)), vu = {};
      // Un numéro n'existe qu'une fois : en double, la lecture la moins appuyée prend son second choix, ou reste à vérifier.
      rows.forEach((r, y) => r.forEach((a, x) => { if (!a) return; const p = M[y][x].get(a.n).p, d = vu[a.n]; if (d && d.p >= p) { a.sure = false; } else { if (d) rows[d.y][d.x].sure = false; vu[a.n] = { y, x, p }; } }));
      return { trouve: rows.flat().filter(Boolean).length, rows, etoile: votes.oui >= Math.min(2, vues) && votes.oui * 2 >= votes.non && votes.oui * 2 >= votes.ou.length ? true : votes.oui + votes.non ? false : null };
    },
    etat() { const r = F.resultat(), l = r.rows.flat(); return { vues, sures: l.filter(a => a && a.sure).length, pret: l.every(a => a && a.sure), rows: r.rows }; }
  };
  return F;
}
g.Lecteur = { fusion, ETOILES, charge, analyse };
})(typeof self !== 'undefined' ? self : globalThis);
