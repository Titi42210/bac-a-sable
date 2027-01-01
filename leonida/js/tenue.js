// Silhouettes dessinées à la volée : chaque tenue s'habille d'après sa liste de pièces.
// d = { v: tenue de, h: coiffure, s: [[type, motif, couleur, accent], ...] }
window.dessinerTenue = (() => {
  'use strict';
  let n = 0;
  // symétrie gauche-droite (axe x = 100), commandes relatives et arcs compris
  const miroir = d => d.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, c, t) => {
    const v = (t.match(/-?[\d.]+/g) || []).map(Number), rel = c === c.toLowerCase(), f = x => +(rel ? -x : 200 - x).toFixed(2), C = c.toUpperCase();
    if (C === 'Z' || C === 'V') return c + v.join(' ');
    if (C === 'H') return c + v.map(f).join(' ');
    if (C === 'A') return c + v.map((x, k) => k % 7 === 5 ? f(x) : k % 7 === 4 ? 1 - x : x).join(' ');
    return c + v.map((x, k) => k % 2 ? x : f(x)).join(' ');
  });
  const nuance = (h, k) => { const c = parseInt(h.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k))); return '#' + [c >> 16, c >> 8 & 255, c & 255].map(x => f(x).toString(16).padStart(2, '0')).join(''); };

  // Motifs : [taille de la tuile, dessin]
  const MOTIFS = {
    jean: (a, b) => [4, `<path d="M0,4L4,0M-1,1L1,-1M3,5L5,3" stroke="${nuance(a, .28)}" stroke-width=".55" opacity=".6"/><path d="M2,0V4" stroke="${nuance(a, -.3)}" stroke-width=".3" opacity=".5"/>`],
    tigre: () => [26, '<path d="M0,5Q7,1 12,6T25,4M4,13Q9,10 14,14T26,12M0,21Q5,17 11,21T24,20" stroke="#22140c" stroke-width="2.3" fill="none" stroke-linecap="round"/>'],
    leopard: () => [17, '<g fill="#a8672c" stroke="#2c1a0e" stroke-width="1.5" stroke-dasharray="4 1.6"><ellipse cx="4" cy="4" rx="2.4" ry="1.8"/><ellipse cx="12.5" cy="7" rx="2.2" ry="2.5"/><ellipse cx="5.5" cy="13" rx="2.6" ry="1.9"/><circle cx="14" cy="15" r="1.3"/></g>'],
    serpent: (a, b) => [9, `<path d="M4.5,0L9,4.5L4.5,9L0,4.5Z" fill="${nuance(a, -.32)}" stroke="${nuance(a, .35)}" stroke-width=".8"/><path d="M4.5,2.8L6.2,4.5L4.5,6.2L2.8,4.5Z" fill="${nuance(a, .2)}"/>`],
    croco: a => [7, `<rect x=".5" y=".5" width="6" height="5.6" rx="1.8" fill="${nuance(a, .1)}" stroke="${nuance(a, .4)}" stroke-width=".55"/>`],
    fleurs: (a, b) => [24, `<g fill="${b}"><circle cx="6" cy="4" r="2.4"/><circle cx="9.4" cy="6.6" r="2.4"/><circle cx="8" cy="10.4" r="2.4"/><circle cx="4" cy="10.4" r="2.4"/><circle cx="2.6" cy="6.6" r="2.4"/><circle cx="18" cy="17" r="2"/><circle cx="20.6" cy="19" r="2"/><circle cx="16" cy="20" r="2"/></g><circle cx="6" cy="7.6" r="1.6" fill="#ffd257"/><path d="M12,15q3,-5 7,-5q-1,5 -7,5" fill="${nuance(b, -.4)}" opacity=".8"/>`],
    palmes: (a, b) => [30, `<g stroke="${b}" stroke-width="1.9" fill="none" stroke-linecap="round"><path d="M8,24Q9,16 8,9M8,9Q2,6 1,11M8,9Q14,5 16,10M8,9Q3,2 1,4M8,9Q11,1 15,3"/><path d="M23,30Q24,24 23,18M23,18Q18,15 17,20M23,18Q28,15 29,20M23,18Q20,12 18,13M23,18Q26,11 28,13"/></g>`],
    carreaux: (a, b) => [14, `<path d="M0,3.5H14M3.5,0V14" stroke="${b}" stroke-width="5" opacity=".48"/><path d="M0,10.5H14M10.5,0V14" stroke="${nuance(b, .5)}" stroke-width=".9" opacity=".7"/>`],
    damier: (a, b) => [10, `<path d="M0,0H5V5H0ZM5,5H10V10H5Z" fill="${b}" opacity=".85"/>`],
    rayures: (a, b) => [6, `<path d="M3,0V6" stroke="${b}" stroke-width=".8" opacity=".8"/>`],
    marin: (a, b) => [9, `<path d="M0,2H9" stroke="${b}" stroke-width="2.6"/>`],
    camo: (a, b) => [30, `<path d="M2,4q6,-5 11,0t9,3q-3,6 -9,3t-11,-6M17,18q7,-4 12,1q-2,6 -8,4t-4,-5" fill="${nuance(a, -.45)}"/><path d="M1,17q5,-4 9,1q3,5 -3,6t-6,-7M20,2q6,-2 8,3q-3,4 -7,2z" fill="${b}"/>`],
    sequins: a => [6, `<circle cx="1.5" cy="1.5" r="1.3" fill="${nuance(a, .55)}"/><circle cx="4.5" cy="4.5" r="1.3" fill="${nuance(a, -.25)}"/><circle cx="4.5" cy="1.5" r=".8" fill="#fff" opacity=".75"/>`],
    dentelle: a => [7, `<circle cx="3.5" cy="3.5" r="2.1" fill="none" stroke="${nuance(a, a > '#777777' ? -.28 : .38)}" stroke-width=".7"/><circle cx="0" cy="0" r="1" fill="${nuance(a, a > '#777777' ? -.28 : .38)}"/><circle cx="7" cy="7" r="1" fill="${nuance(a, a > '#777777' ? -.28 : .38)}"/>`],
    cachemire: (a, b) => [15, `<path d="M4,3q5,-1 4,4q-1,4 -5,3q-3,-2 1,-7M12,11q3,0 2,2.5t-3,1.5q-1,-2 1,-4" fill="${b}" opacity=".9"/><circle cx="12" cy="4" r="1.2" fill="${b}"/>`],
    or: (a, b) => [20, `<path d="M2,10q4,-8 8,0t8,0M10,0v4M10,16v4" stroke="#dcae45" stroke-width="1.5" fill="none"/><circle cx="10" cy="10" r="1.7" fill="#dcae45"/>`],
    journal: () => [26, '<path d="M2,4H24" stroke="#3a3631" stroke-width="2.6"/><path d="M2,9H12M2,12H11M2,15H12M2,18H10M15,9H24M15,12H24M15,20H24M2,23H24" stroke="#77706a" stroke-width="1"/><rect x="15" y="14" width="8" height="4" fill="#9d958c"/>'],
    pixels: () => [12, '<rect width="4" height="4" fill="#ff5fa8"/><rect x="4" y="4" width="4" height="4" fill="#4fe0c4"/><rect x="8" y="8" width="4" height="4" fill="#ffd257"/><rect x="8" width="4" height="4" fill="#5b66e0"/>'],
  };

  const FEMME = {
    jambe: 'M74,188C70,214 75,250 79,284C80,306 81,338 86,372L96,372C97,338 98,306 97.5,284C98.5,250 100,228 100.3,204L100.3,186Z',
    torse: 'M100.4,76C96,80 82,82 73,87C73,100 77,108 77,118C77,132 84,142 84,152C83,166 74,176 73,194C80,206 94,210 100.4,210Z',
    bras: 'M76,86C67,87 64,94 63,106C60,126 58,142 55,156C53,172 50,186 49,202C48,209 46,216 49,221C53,223 56,218 57,210C59,194 64,176 66,158C70,142 75,128 77,112Z',
    x: { ep: 73, ais: 77, ta: 84, ha: 73, yt: 152, ec: 0 },
  };
  const HOMME = {
    jambe: 'M73,190C70,216 73,252 76,286C77,310 79,340 82,374L95,374C96,340 97.5,310 97,286C98.5,252 100,230 100.3,206L100.3,188Z',
    torse: 'M100.4,76C95,82 78,82 63,89C62,104 67,112 68,124C69,140 74,150 75,162C74,172 72,182 72,196C80,208 94,212 100.4,212Z',
    bras: 'M68,87C56,88 52,97 51,110C48,130 46,146 44,160C42,176 41,190 40,206C39,214 38,221 41,226C46,228 49,222 50,214C53,198 58,180 60,162C64,146 68,132 69,116Z',
  };

  return function (d) {
    const id = 'tn' + (++n), F = d.v === 'L', B = F ? FEMME : HOMME, peau = F ? '#c98a62' : '#d59e78', S = {}; for (const x of d.s) (S[x[0]] ||= []).push(x);
    let defs = '', k = 0;
    const teinte = ([, motif, a, b]) => { if (!motif || !MOTIFS[motif]) { return a; } const [t, c] = MOTIFS[motif](a, b), i = id + 'm' + (k++); defs += `<pattern id="${i}" width="${t}" height="${t}" patternUnits="userSpaceOnUse"><rect width="${t}" height="${t}" fill="${a}"/>${c}</pattern>`; return `url(#${i})`; };
    const un = (p, f, ombre = 'tnO', plus = '') => `<path d="${p}" fill="${f}" ${plus}/>${ombre ? `<path d="${p}" fill="url(#${id + ombre})"/>` : ''}`;
    const deux = (p, f, ombre, plus) => un(p, f, ombre, plus) + un(miroir(p), f, ombre, plus);
    // moitié gauche fermée au centre : un seul tracé pour l'ombre d'ensemble
    const plein = (p, f, ombre = 'tnO', plus = '') => `<path d="${p}" fill="${f}" ${plus}/><path d="${miroir(p)}" fill="${f}" ${plus}/>` + (ombre ? `<path d="${p}${miroir(p)}" fill="url(#${id + ombre})"/>` : '');
    const trait = (p, c = '#000', o = .28, w = 1) => `<path d="${p}${miroir(p)}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const seul = (p, c = '#000', o = .28, w = 1) => `<path d="${p}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const a = (...t) => t.map(x => S[x]?.[0]).find(Boolean);
    const H = d.s.find(c => c[5] === 'h'), V = d.s.find(c => c[5] === 'v');
    let o = '';

    // ---- chaussures
    const chaussures = (c, devant) => {
      const [t, , col, acc] = c, f = teinte(c), px = F ? 0 : -3;
      const z = p => p.replace(/(-?[\d.]+),/g, (_, x) => (+x + px) + ',');
      if (t === 'bhautes') return deux('M78,296C79,322 82,350 84,372C82,382 80,392 84,396L97,396C99,388 97,380 97,372C98,346 99,322 98.5,296C92,299 84,299 78,296Z', f) + deux('M84,393L97,393L97,397L84,397Z', '#1a1214', '') + trait('M84,330Q90,334 97,330M85,352Q91,356 97,351', '#000', .25) + trait('M81,302C82,324 84,344 86,362', '#fff', .28, 1.6);
      if (t === 'talons') return deux('M86,368C85,378 82,388 84,394C88,398 95,397 97,392C98,384 97,376 96,368C94,374 88,374 86,368Z', peau) + deux('M83,388C83,396 86,398 91,398C96,398 98,394 97.5,387C93,391 87,391 83,388Z', f) + deux('M85.5,367H96.5V370.5H85.5Z', f) + deux('M88.5,396L92.5,396L91.5,404L89.5,404Z', nuance(col, -.25), '');
      if (t === 'sandales') return deux('M84,370C83,380 80,390 82,395C87,399 95,398 97,394C98,384 97,378 96,370Z', peau) + deux(z('M80,394H98V399H80Z'), nuance(col, -.25), '') + deux(z('M81,384Q89,379 98,384L98,390Q89,385 81,390Z'), f) + deux(z('M85,371H97V374H85Z'), f);
      if (t === 'tongs') return deux('M84,370C83,380 80,390 82,395C87,399 95,398 97,394C98,384 97,378 96,370Z', peau) + deux('M80,394H98V399H80Z', f) + trait('M83,386L90,393L96,386', col, 1, 2.2);
      if (t === 'claquettes') return deux(z('M85,366H97V384H84Z'), '#f2efe9') + deux(z('M79,393H100V399H79Z'), nuance(acc || col, -.2), '') + deux(z('M79,383Q89,376 100,383V393H79Z'), f);
      const bot = t === 'bottes' || t === 'cowboy', h = { bottes: 346, cowboy: 334, montantes: 358, baskets: 370, souliers: 374 }[t] || 370;
      const sem = t === 'souliers' ? '#1b1416' : t === 'bottes' || t === 'cowboy' ? '#2a1c16' : /^#[e-f]/.test(col) ? '#fff' : '#f4f1ea';
      let r = deux(z(`M84,${h}C84,${h + 12} 84,378 81,386C78,390 77,394 78,398L99,398C100,390 99,382 98,374L98,${h}C93,${h + 3} 88,${h + 3} 84,${h}Z`), f) + deux(z('M77.5,395H99.5V400H77.5Z'), sem, '');
      if (t === 'baskets' || t === 'montantes') r += trait(z('M86,378L96,376M85,383L96,381M84,388L95,386'), nuance(col, col < '#888888' ? .7 : -.35), .8, 1.3) + deux(z('M79,388Q84,384 86,395L78,395Z'), acc || nuance(col, -.18), '');
      if (t === 'montantes') r += deux(z('M84,362H98V367H84Z'), acc || nuance(col, -.18), '');
      if (bot) r += trait(z('M88,360L95,358M87,368L95,366M86,376L95,374'), nuance(col, .5), .55, 1.1);
      if (t === 'cowboy') r += trait(z('M87,342Q91,356 96,342M88,350Q92,362 96,350'), nuance(col, .6), .8, 1.1) + deux(z(`M84,334Q91,344 98,334L98,338Q91,348 84,338Z`), nuance(col, .18), '');
      if (t === 'souliers') r += trait(z('M84,384Q90,380 97,384'), acc && acc !== col ? acc : nuance(col, .5), .9, 1.5);
      return r;
    };
    const ch = a('bhautes', 'talons', 'sandales', 'tongs', 'claquettes', 'bottes', 'cowboy', 'montantes', 'baskets', 'souliers'), longue = a('pantalon', 'large', 'slim', 'cargo', 'jogging', 'combinaison');

    // ---- corps
    o += (longue ? '' : deux(B.jambe, peau, 'tnP')) + `<path d="M93,58H107V84H93Z" fill="${nuance(peau, -.16)}"/>` + plein(B.torse, peau, 'tnP');
    if (!F) o += trait('M100,118Q84,128 74,120', '#5a2f1c', .22, 1.2) + seul('M100,128V176', '#5a2f1c', .16, 1); else o += seul('M100,164v4', '#5a2f1c', .3, 1.2);
    // maillot neutre dessous, toujours présent
    if (F) o += plein('M100.4,184L74,184C73,190 73,194 74,197C84,199 93,205 95,211L100.4,211Z', '#d9cfc8', '') + plein('M100.4,112C94,104 82,104 77,112C76,122 80,130 86,131L100.4,131Z', '#d9cfc8', '');
    if (ch && ch[0] !== 'bhautes') o += chaussures(ch);
    else if (!ch) o += chaussures([F && a('fendue', 'robe', 'robefine', 'bustier', 'robelongue') ? 'talons' : 'baskets', '', '#cfc7d2', '#bdb4c4']);

    // ---- bas
    const bas = c => {
      const [t, m, col, acc] = c, f = teinte(c), X = F ? 0 : -1; let r = '';
      const poches = () => trait('M79,196Q84,204 90,198', '#000', .3) + seul('M100,188V204', '#000', .3) + (m === 'jean' ? trait('M76,190L77,210', '#e9b872', .5, .8) : '');
      const ceint = () => plein(F ? 'M100.4,176L78.5,176L75.5,184L100.4,185Z' : 'M100.4,178L73,178L72,186L100.4,187Z', nuance(col, -.22), '');
      const haut = F ? 'M100.4,177C92,178 84,177 78,176C73,184 71,194 72,206' : 'M100.4,179C92,180 82,179 73,178C71,186 70,196 70,208';
      if (t === 'slim') r = deux(haut + 'C73,236 76,262 78,286C79,314 82,340 84,374L97,374C98,340 99,314 98.5,286C99,256 100,232 100.4,212Z', f) + poches() + trait('M81,284Q88,290 97,285M83,352Q89,356 96,352', '#000', .25);
      if (t === 'pantalon') r = deux(haut + 'C71,240 73,270 74,296C75,326 77,354 79,386C86,389 92,389 98,387C98.5,354 99,320 99,290C99.5,256 100,232 100.4,212Z', f) + poches() + trait('M86,212C85,270 87,330 88,384', '#fff', .2, 1.2);
      if (t === 'large') r = deux(haut + 'C68,246 66,286 65,326C64,350 65,370 67,392C78,396 88,396 96,393C97,350 99,300 99.6,256C100,242 100,228 100.4,212Z', f) + poches() + trait('M82,214C78,280 78,340 80,390M92,226C91,290 91,340 91,392', '#000', .17, 1.3);
      if (t === 'cargo') r = deux(haut + 'C68,242 68,280 69,312C70,344 74,366 78,384C85,388 92,388 97,385C98.5,350 99.5,300 99.5,262C100,242 100,228 100.4,212Z', f) + poches() + deux('M69,262H86V290H69Z', f, '', `stroke="${nuance(col, -.4)}" stroke-width="1"`) + trait('M69,269H86M77.5,269V273', '#000', .35) + trait('M74,338Q84,346 97,338M78,366Q87,372 96,366', '#000', .22);
      if (t === 'jogging') r = deux(haut + 'C69,242 70,280 72,312C74,340 77,360 80,374C86,378 92,378 97,375C98.5,344 99.5,300 99.5,262C100,242 100,228 100.4,212Z', f) + trait('M74,206C72,250 74,310 81,370', acc || '#fff', .95, 2.6) + seul('M97,182V196M103,182V196', nuance(col, .6), .8, 1.1);
      if (t === 'legging') r = deux(haut + 'C73,236 76,262 79,286C80,314 83,340 85,366L96.5,366C97.5,340 98.5,314 98,286C99,256 100,232 100.4,212Z', f) + trait('M76,214C77,262 82,320 88,362', '#fff', .22, 1.3);
      if (t === 'evase') r = deux(haut + 'C73,236 76,262 79,286C78,320 73,356 69,392C80,396 90,396 99,393C98,356 98,320 98,286C99,256 100,232 100.4,212Z', f) + trait('M84,300C81,336 79,362 78,392', '#000', .2, 1.2) + poches();
      if (t === 'bermuda') r = deux(haut + 'C68,232 67,252 68,272C78,278 90,278 99,274C99.5,252 100,232 100.4,212Z', f) + poches() + trait('M68,266Q84,273 99,268', '#000', .28);
      if (t === 'bermudacargo') r = deux(haut + 'C67,234 65,258 66,284C77,290 90,290 99,286C99.5,256 100,232 100.4,212Z', f) + poches() + deux('M66,238H82V262H66Z', f, '', `stroke="${nuance(col, -.4)}" stroke-width="1"`) + trait('M66,245H82M66,278Q83,285 99,280', '#000', .32);
      if (t === 'short') r = deux(haut + 'C71,214 71,222 71,230C80,235 91,234 99.5,227C100,222 100,216 100.4,212Z', f) + poches() + (m === 'jean' ? trait('M71,230l1,4l2,-3l2,5l2,-4l2,4l2,-4l3,4l2,-4l3,3l2,-5l3,2l2,-5', nuance(col, .6), .95, 1) : trait('M71,226Q84,232 99,224', '#000', .25));
      if (t === 'jupe') r = plein(haut + 'C70,218 70,232 71,246C80,250 91,251 100.4,251Z', f) + trait('M84,190C82,210 82,230 83,247', '#000', .16, 1.3);
      if (t === 'plissee') r = plein(haut.replace('72,206', '70,204') + 'C66,218 62,232 59,245L66,249L72,246L79,251L86,248L93,252L100.4,249Z', f) + trait('M76,186L66,248M82,184L77,250M88,183L86,249M94,183L94,251', '#000', .28, 1.1) + trait('M79,186L71,246M91,184L90,249', '#fff', .25, 1);
      if (t === 'pareo') r = un('M77,178C72,190 70,210 72,240C86,250 104,236 112,214C120,226 128,234 129,232C132,208 128,190 123,178C108,184 92,184 77,178Z', f) + seul('M118,184C104,200 92,222 76,238M120,186C112,206 100,226 88,243', '#000', .25) + un('M112,180C118,172 128,176 124,184C130,196 128,212 122,220C120,206 116,194 112,186Z', f);
      if (t === 'fendue') r = un('M78,172C70,188 68,220 68,262C67,310 66,350 60,388C78,396 100,396 110,390C113,340 110,270 104,222C112,214 120,204 127,196C128,186 125,178 122,172C108,180 92,180 78,172Z', f) + un('M104,214C112,210 121,204 127.5,194C132,230 136,300 138,386C134,390 130,390 126,388C124,320 118,262 104,214Z', f) + seul('M118,180C96,204 82,250 76,386M120,182C102,214 94,280 92,390M116,178C96,192 78,208 70,226', '#000', .24, 1.1) + un('M112,174q10,-4 12,4q-2,8 -11,5z', nuance(col, -.15), '');
      if (t === 'maillotbas') r = plein('M100.4,186L75,180L73,188C84,194 93,204 95.5,211L100.4,211Z', f) + trait('M75,184q-6,4 -6,11M75,184q-3,6 -2,13', col, 1, 1.3);
      if (!/maillotbas|pareo|fendue/.test(t)) r += ceint();
      return r;
    };
    const B1 = a('slim', 'pantalon', 'large', 'cargo', 'jogging', 'legging', 'evase', 'bermuda', 'bermudacargo', 'short', 'jupe', 'plissee', 'pareo', 'fendue', 'maillotbas');
    const robe = a('robe', 'robefine', 'bustier', 'robelongue', 'robetee', 'combinaison');

    // ---- hauts
    const manche = (f, l, col) => { const A = F ? { c: 'M77,85C66,85 62,93 61,106C59,116 58,122 57,128C62,133 69,133 73,130C75,123 77,118 78,112Z', l: 'M77,85C66,85 62,93 61,106C58,126 55,142 52.5,158C50,174 47.5,188 47,203C50,207 56,207 60,204C62,190 67,174 69.5,158C73,142 76,128 78,112Z' } : { c: 'M69,86C55,87 50,96 48.5,110C46.5,120 45.5,128 44.5,136C50,141 59,141 64,138C66,129 69,122 70,114Z', l: 'M69,86C55,87 50,96 48.5,110C45,130 43,146 41,162C39,178 37.5,192 37.5,207C41,211 48,211 53,208C55,194 61,178 63.5,162C67,146 69,130 70,114Z' }; return deux(A[l], f) + (l === 'l' ? trait(F ? 'M60,154Q66,157 69,152M56,146Q62,150 68,146' : 'M48,158Q56,162 62,157M46,150Q54,154 63,149', '#000', .2) : trait(F ? 'M57,125Q65,130 73,127' : 'M45,132Q55,138 64,134', '#000', .25)); };
    const corps = (bas, col) => { // tronc habillé, bas = hauteur de l'ourlet, col = encolure
      const c = { rond: F ? 'M100.4,88C94,88 90,85 88,80' : 'M100.4,90C93,90 88,86 86,80', v: F ? 'M100.4,106C96,98 91,90 88,80' : 'M100.4,106C95,98 89,90 86,80', haut: 'M100.4,70C96,70 93,70 92,72L90,80' }[col];
      if (F) return c + 'C82,82 76,84 72,87C72,100 75,110 75,120C75,133 81,142 81,' + Math.min(152, bas) + (bas > 152 ? `C79,166 72,176 ${bas > 190 ? 70 : 73},${bas}` : '') + `C82,${bas + 3} 92,${bas + 4} 100.4,${bas + 4}Z`;
      return c + `C78,82 70,84 62,88C62,104 65,114 66,126C67,142 70,156 70,${Math.min(168, bas)}` + (bas > 168 ? `C70,180 69,188 69,${bas}` : '') + `C80,${bas + 3} 92,${bas + 4} 100.4,${bas + 4}Z`;
    };
    const plis = trait(F ? 'M82,150Q88,146 92,152M80,126Q86,132 96,128' : 'M72,150Q80,146 86,152M74,122Q84,130 97,125', '#000', .18, 1.2);
    const marque = (f, c, y = 112) => `<path d="M88,${y}h24v9h-24z" fill="${c}" opacity=".88"/><path d="M91,${y + 4.5}h18" stroke="${nuance(c, c > '#888888' ? -.5 : .6)}" stroke-width="1.6"/>`;
    const haut = c => {
      const [t, m, col, acc] = c, f = teinte(c), rentre = B1 && !['bermuda', 'bermudacargo', 'jogging', 'cargo', 'short', 'slim'].includes(B1[0]) ? 182 : 196; let r = '';
      const L = F ? 1 : 0;
      if (t === 'tee' || t === 'teemarque') r = manche(f, 'c', col) + plein(corps(F || V ? rentre : 202, 'rond'), f) + plis + trait(F ? 'M100,90C94,90 91,87 89,82' : 'M100,92C93,92 88,88 86,82', nuance(col, -.35), .7, 1.6) + (t === 'teemarque' ? marque(f, acc) : '');
      if (t === 'teecourt') r = manche(f, 'c', col) + plein(corps(144, 'rond'), f) + plis + (acc && acc !== col ? marque(f, acc, 108) : '');
      if (t === 'maillot') r = manche(f, 'c', col) + plein(corps(206, 'v'), f) + plis + trait(F ? 'M57,126Q65,131 73,128' : 'M45,133Q55,139 64,135', acc, 1, 3) + `<text x="100" y="150" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="34" fill="${acc}" stroke="${nuance(col, -.5)}" stroke-width=".8">${c[4] || '9'}</text>`;
      if (t === 'manches') r = manche(f, 'l', col) + plein(corps(rentre, 'rond'), f) + plis;
      if (t === 'mancheshaut') r = manche(f, 'l', col) + plein(corps(rentre, 'haut'), f) + plis;
      if (t === 'manchescourt') r = manche(f, 'l', col) + plein(corps(140, 'rond'), f) + plis;
      if (t === 'sweat') r = manche(f, 'l', col) + plein(corps(198, 'rond'), f) + plis + trait(F ? 'M71,194Q86,199 100,199' : 'M69,194Q84,199 100,199', nuance(col, -.35), .8, 3) + (acc && acc !== col ? marque(f, acc) : '');
      if (t === 'chemise' || t === 'chemisette') r = manche(f, t === 'chemise' ? 'l' : 'c', col) + plein(corps(t === 'chemise' ? rentre : 204, 'v'), f) + plis + seul('M100,106V198', '#000', .35) + deux(F ? 'M88,79L97,95L90,101L83,82Z' : 'M86,79L96,96L88,103L80,82Z', f, 'tnO') + [118, 136, 154, 172].map(y => `<circle cx="102" cy="${y}" r="1.2" fill="${nuance(col, col > '#888888' ? -.45 : .6)}"/>`).join('');
      if (t === 'polo') r = manche(f, 'c', col) + plein(corps(194, 'rond'), f) + plis + deux('M88,79L98,90L91,96L84,83Z', nuance(col, -.12), '') + seul('M100,90V112', '#000', .4);
      if (t === 'debardeur') r = plein(F ? `M100.4,104C92,103 87,94 86,81L79,84C79,98 77,106 75,116C76,134 81,142 81,152C79,166 73,176 ${rentre > 190 ? 71 : 73},${rentre}C82,${rentre + 3} 92,${rentre + 4} 100.4,${rentre + 4}Z` : `M100.4,106C90,104 84,94 83,81L73,85C73,100 71,110 66,118C67,142 70,158 70,172L69,${rentre}C80,${rentre + 3} 92,${rentre + 4} 100.4,${rentre + 4}Z`, f) + plis + (acc && acc !== col ? trait(F ? 'M100,104C92,103 87,94 86,82' : 'M100,106C90,104 84,94 83,82', acc, 1, 2) : '');
      if (t === 'topcourt') r = plein('M100.4,106C92,105 87,96 86,81L80,84C80,98 78,106 75.5,116C76,130 80,138 81,144L100.4,147Z', f) + trait('M80,128Q86,134 97,130', '#000', .2);
      if (t === 'colhaut') r = plein('M100.4,71H92C91,79 86,90 78,106C76,118 78,132 82,144L100.4,148Z', f) + trait('M92,76H100', '#000', .3) + trait('M80,126Q86,133 97,129', '#000', .2);
      if (t === 'croise') r = un('M90,76L97,74C104,88 120,100 124,112C125,124 120,134 112,139C104,126 98,110 90,76Z', f) + un('M110,76L103,74C96,88 80,100 76,112C75,124 80,134 88,139C96,126 102,110 110,76Z', f) + seul('M107,82C98,96 86,106 79,122M104,92C98,108 92,120 86,132M94,84C104,98 114,108 121,122', '#000', .22);
      if (t === 'bandeau') r = plein('M100.4,108C92,103 82,104 76,110C75,122 78,132 82,137L100.4,138Z', f) + trait('M79,126Q88,132 99,128', '#000', .2);
      if (t === 'triangle') r = plein('M100.4,128C95,124 92,114 90,108C84,112 77,118 76.5,125C80,131 90,133 100.4,131Z', f) + trait('M90,108L92,78M77,126L81,132', col, 1, 1.5);
      if (t === 'brassiere') r = plein('M100.4,110C93,110 88,102 86.5,84L81,86C81,100 79,107 76,113C76,126 79,134 82,138L100.4,139Z', f) + trait('M82,134Q91,137 100,137', acc && acc !== col ? acc : '#000', acc && acc !== col ? 1 : .35, 3.4);
      if (t === 'noeud') r = (c[4] === 's' ? '' : manche(f, 'l', col)) + plein('M100.4,128C95,114 90,98 87,81C80,83 75,85 73,88C73,100 75,110 75.5,118C77,130 82,137 88,138L100.4,134Z', f) + un('M96,126q4,-4 8,0l6,34l-6,-3l-4,-20l-4,20l-6,3z', f) + `<circle cx="100" cy="130" r="4" fill="${nuance(col, -.15)}"/>`;
      if (t === 'corset') r = plein('M100.4,110C94,102 84,102 77,110C76,122 81,136 82,150C81,160 77,168 75,176C84,180 92,184 100.4,186Z', f) + trait('M84,106C85,130 88,150 85,178M93,107C94,130 95,150 94,182', nuance(col, col > '#666666' ? -.4 : .4), .7, 1);
      if (t === 'body') r = plein('M100.4,70H91.5C91,79 85,90 77.5,105C75,120 78,134 83,152C80,166 73,176 73,190C84,196 93,204 95.5,211H100.4Z', f) + trait('M91.5,75H100', '#000', .35) + trait('M80,124Q88,133 98,128M84,152Q90,156 97,153', '#fff', .16, 1.4);
      if (t === 'une') r = plein('M100.4,106C92,105 87,96 86,81L80,84C80,98 78,106 75.5,116C76,133 82,142 82.5,152C80,166 73,176 73,188C84,194 93,204 95.5,211H100.4Z', f) + trait('M80,126Q88,133 98,128', '#000', .2);
      if (t === 'bretelles') r = plein('M100.4,114C95,106 88,106 83,107C78,110 76,116 76,120C77,136 82,144 82,154C80,164 76,172 74,182L100.4,188Z', f) + trait('M86,107L88,80', col, 1, 1.6) + trait('M84,108Q91,112 99,115', nuance(col, .5), .8, 1.4);
      return r;
    };
    const robes = c => {
      const [t, , col] = c, f = teinte(c); let r = '';
      if (t === 'robe') r = plein('M100.4,71H92C91,80 86,92 78,106C76,120 80,136 82,152C80,168 70,182 69,206C69,224 70,238 72,252C82,257 92,258 100.4,258Z', f) + trait('M84,152Q91,158 98,154M78,206C77,224 78,240 80,254', '#000', .18, 1.3);
      if (t === 'robefine') r = plein('M100.4,118C94,108 88,106 84,106C78,110 76,118 76.5,124C78,138 82,146 82,154C79,170 71,184 70,208C70,226 70,240 71,256C82,261 92,262 100.4,262Z', f) + trait('M86,106L88,80', nuance(col, -.1), 1, 1.7) + trait('M84,168C80,196 79,226 80,258M92,176C91,206 91,236 91,260', '#fff', .16, 1.3);
      if (t === 'bustier') r = plein('M100.4,110C94,103 84,103 77,109C76,122 81,138 82,152C80,168 70,182 69,206C69,224 70,238 72,250C82,255 92,256 100.4,256Z', f) + trait('M82,150Q90,156 98,152', '#000', .2);
      if (t === 'robelongue') r = plein('M100.4,126C95,112 91,96 88,80L81,83C80,100 77,110 76,120C77,138 82,146 82,154C79,170 71,184 70,208C68,260 66,320 62,386C76,393 90,394 100.4,394Z', f) + trait('M84,172C76,240 74,320 73,388M93,182C90,250 88,330 88,392', '#000', .16, 1.5);
      if (t === 'robetee') r = manche(f, 'c', col) + plein(corps(250, 'rond').replace('70,250', '66,250'), f) + plis + `<path d="M92,112q10,-8 14,4q4,10 -4,20q2,10 -4,16q-4,-8 -4,-18q-8,-10 -2,-22" fill="${c[3] || '#4a8d78'}" opacity=".85"/>`;
      if (t === 'combinaison') r = deux('M100.4,180C88,182 76,180 68,178C66,230 68,290 71,330C73,350 76,368 78,384C85,388 92,388 97,385C99,340 99.6,290 99.6,262L100.4,214Z', f) + manche(f, 'l', col) + plein(corps(204, 'v'), f) + plis + seul('M100,106V206', '#000', .5, 1.6) + trait(F ? 'M81,154H100' : 'M70,166H100', '#000', .35, 2.4) + deux('M88,112H78V126H88Z', f, '', 'stroke="#0005"');
      return r;
    };
    // ---- vestes
    const veste = c => {
      const [t, m, col, acc] = c, f = teinte(c), b = { court: 158, blazer: 214, long: 206, fourrure: 166 }[t] || (F ? 176 : 196), xo = { blazer: 89, long: 88 }[t] || 89;
      const pan = F ? `M88,80C81,82 75,83 70,86C69,100 72,112 72,122C73,138 77,146 77,154C75,${Math.min(168, b - 2)} 69,${Math.min(182, b - 1)} ${b > 180 ? 67 : 71},${b}L${xo + (t === 'blazer' ? 5 : 1)},${b + 3}C${xo},170 ${xo - 1},130 88,80Z` : `M86,79C77,81 68,83 60,87C59,104 63,116 64,128C65,148 67,160 67,172L66,${b}L${xo},${b + 3}C${xo},170 ${xo - 3},130 86,79Z`;
      const ferme = c[4] === 'f';
      let r = manche(f, 'l', col) + (ferme ? plein(corps(b, 'haut'), f) + plis + seul(`M100,74V${b}`, '#000', .5, 1.4) : deux(pan, f));
      const bord = (w, k, op = 1) => trait(F ? `M71,${b - 1}Q80,${b + 2} ${xo},${b + 2}` : `M66,${b - 1}Q78,${b + 2} ${xo},${b + 2}`, k, op, w);
      if (t === 'blazer') r += deux(F ? 'M88,79L93,122L88,150L79,112L83,104L78,98L84,80Z' : 'M86,78L92,122L88,154L75,112L79,104L73,98L81,80Z', m ? f : nuance(col, .09), 'tnO') + trait(F ? 'M88,80L79,112L88,150' : 'M86,80L75,112L88,154', '#000', .35) + trait('M73,186H85', '#000', .4, 1.5) + `<circle cx="${xo}" cy="160" r="1.6" fill="${nuance(col, col > '#888888' ? -.5 : .5)}"/>`;
      else if (t === 'fourrure') r += trait('M68,96l-5,4l4,3l-6,5l5,4l-6,6l5,4l-5,7l5,4l-5,8l5,4l-5,8M74,90l4,6l3,-5l3,7M76,110l4,5l4,-4M75,130l5,5l4,-4M76,150l4,5l5,-3', nuance(col, .45), .65, 1.5);
      else {
        if (!ferme) r += trait(`M88,82C${xo - 1},130 ${xo},165 ${xo},${b}`, t === 'course' || t === 'court' ? '#d7d2cf' : '#000', t === 'course' ? .8 : .35, 1.4);
        if (/jean|cuir|toile/.test(c[4] || '') || m === 'jean') r += trait(F ? 'M73,110H88M79,110V150' : 'M65,114H87M74,114V176', m === 'jean' ? '#e9b872' : '#000', .5, .9) + deux(F ? 'M76,112h9v9l-4.5,3l-4.5,-3z'.replace(/4\.5/g, '4.5') : 'M71,116h11v10l-5.5,3l-5.5,-3z', m === 'jean' ? nuance(col, .1) : f, '', 'stroke="#0004" stroke-width=".8"').replace(/NaN/g, '0');
        if (t === 'course') r += trait(F ? 'M66,90C61,112 58,140 52,198' : 'M57,92C51,116 47,150 41,200', acc, 1, 4.5) + deux(F ? 'M73,104L88,100V114L73,118Z' : 'M64,106L87,100V116L65,122Z', acc, 'tnO');
        if (t === 'capuche') r += deux(F ? 'M90,74C78,74 74,84 77,92C82,96 88,92 92,84Z' : 'M89,73C75,73 70,84 73,93C80,97 87,92 91,84Z', nuance(col, -.1), 'tnO');
        else r += deux(F ? 'M89,77L93,90L84,96L80,82Z' : 'M87,76L92,91L81,97L76,82Z', nuance(col, -.14), '');
        if (t !== 'long') r += bord(5, nuance(col, -.28), .9) + trait(F ? 'M47,201Q53,206 60,203' : 'M38,205Q45,210 53,207', nuance(col, -.28), .9, 4);
      }
      return r;
    };

    if (robe) o += robes(robe);
    const dehors = ['tee', 'teemarque', 'maillot', 'sweat', 'chemisette', 'polo'];
    const sous = H && !dehors.includes(H[0]);
    if (H && sous) o += haut(H); else if (F && V && !H && !robe) o += haut(['bretelles', '', '#e9e3ea', '#e9e3ea']);
    if (B1) o += bas(B1); else if (!robe && !F) o += bas(['pantalon', '', '#8f8798']); else if (!robe && F) o += bas(['slim', 'jean', '#8d8a9c', '']);
    if (ch && ch[0] === 'bhautes') o += chaussures(ch);
    if (H && !sous) o += haut(H);
    if (!H && !robe && !F) o += haut(['debardeur', '', '#dcd6de']);
    // mains et bras sous les manches
    const br = deux(B.bras, peau, 'tnP');
    if (V) o += veste(V);

    // ---- accessoires du corps
    if (S.gilet) { const c = S.gilet[0], f = teinte(c); o += plein(F ? 'M100.4,98C92,98 88,92 86,82L77,85C78,98 76,108 74,116L74,160L100.4,164Z' : 'M100.4,100C91,99 86,92 84,82L72,86C72,100 70,110 65,118L67,172L100.4,176Z', f) + deux('M78,126h16v20h-16z', nuance(c[2], .1), '', 'stroke="#0006"') + trait('M78,132H94M78,152H97', '#000', .4); }
    if (S.chaine) { const c = S.chaine[0]; o += seul(F ? 'M90,82Q100,108 110,82' : 'M88,82Q100,112 112,82', c[2], 1, 2.2) + seul(F ? 'M90,82Q100,108 110,82' : 'M88,82Q100,112 112,82', '#fff', .55, .7); }
    if (S.pendentif) { const c = S.pendentif[0], y = F ? 98 : 102; o += seul(`M90,82Q100,${y + 10} 110,82`, c[2], 1, 1.3) + `<circle cx="100" cy="${y}" r="3.4" fill="${c[2]}" stroke="#0006" stroke-width=".7"/>`; }
    if (S.corpschaine) { const c = S.corpschaine[0][2]; o += seul('M90,82Q100,118 110,82M100,100V150M100,128Q86,134 78,150M100,128Q114,134 122,150M81,154Q100,168 119,154M80,158Q100,178 120,158', c, 1, 1.3); }
    if (S.ras) o += seul('M93,73Q100,78 107,73', S.ras[0][2], 1, 2.6);
    if (S.bandana) { const c = S.bandana[0], f = teinte(c); o += plein('M100.4,104C96,98 88,86 88,76L100.4,80Z', f) + plein('M100.4,70H90L88,79L100.4,84Z', f); }
    if (S.tourcou) { const f = teinte(S.tourcou[0]); o += plein('M100.4,66H91L87,84L100.4,90Z', f) + trait('M90,74Q96,78 100,77M89,80Q96,84 100,83', '#000', .3); }
    if (S.bracelet) for (const [i, c] of S.bracelet.entries()) o += [0, 3.2, 6.4].map(y => seul(F ? `M${48.5},${196 - y - i * 10}L${59.5},${198 - y - i * 10}` : `M39,${200 - y}L52,${202 - y}`, c[2], 1, 2)).join('');
    if (S.montre) { const c = S.montre[0]; o += F ? '' : `<path d="M39.5,196L53,198.500L52.5,203.500L39,201Z" fill="${c[3] || c[2]}"/><circle cx="46" cy="200" r="4" fill="${c[2]}" stroke="#0007" stroke-width=".8"/><circle cx="46" cy="200" r="2.3" fill="#f7f2e6"/>`; }

    // ---- tête
    const C = d.c || (F ? '#3a2018' : '#4a3020'), cx = 100, hr = (p, w = 1) => `<path d="${p}" fill="${C}"/>`;
    const ch2 = d.h, mech = (p, op = .35) => seul(p, nuance(C, .45), op, 1.1);
    let derr = '', dev = '';
    const calotte = F ? 'M80,46C78,24 90,15 101,15C113,15 122,24 120,46C118,38 114,32 108,29C98,35 86,34 83,38C81,41 81,44 80,46Z' : 'M81,42C78,24 88,15 101,15C114,15 122,24 119,42C118,36 116,32 113,30C104,32 92,32 87,30C84,33 82,37 81,42Z';
    if (ch2 === 'long' || ch2 === 'boucles') derr = hr(ch2 === 'long' ? 'M80,36C72,54 76,80 68,112C76,118 88,112 92,96H108C112,112 124,118 132,112C124,80 128,54 120,36Z' : 'M82,26C66,32 70,48 65,58C58,72 66,82 62,94C60,108 72,116 82,112C88,110 92,100 92,92H108C108,100 112,110 118,112C128,116 140,108 138,94C134,82 142,72 135,58C130,48 134,32 118,26Z') + mech('M74,60Q70,84 74,106M126,60Q130,84 126,106M80,70Q78,90 82,104M120,70Q122,90 118,104');
    if (ch2 === 'carre') derr = hr('M80,34C74,50 76,70 75,86C82,91 90,88 93,82H107C110,88 118,91 125,86C124,70 126,50 120,34Z');
    if (ch2 === 'tresses') { derr = [68, 73, 78, 83, 117, 122, 127, 132].map((x, i) => `<path d="M${84 + i * 4.6},30Q${x - (i < 4 ? 5 : -5)},70 ${x},${118 + (i % 3) * 7}" stroke="${C}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M${84 + i * 4.6},30Q${x - (i < 4 ? 5 : -5)},70 ${x},${118 + (i % 3) * 7}" stroke="${nuance(C, .4)}" stroke-width="1.2" stroke-dasharray="2 3.4" fill="none"/>`).join(''); }
    if (ch2 === 'queue') derr = hr('M112,18C132,14 138,36 133,58C131,76 136,90 128,104C124,92 122,80 122,64C122,46 120,34 110,28Z') + mech('M124,26Q134,50 127,92');
    if (ch2 === 'chignon') derr = `<circle cx="100" cy="12" r="11" fill="${C}"/>` + mech('M93,10Q100,4 107,11M94,16Q101,20 107,14', .5);
    if (ch2 === 'milong') derr = hr('M81,34C75,50 78,66 77,80C83,84 90,80 92,74H108C110,80 117,84 123,80C122,66 125,50 119,34Z');
    const visage = F ? 'M82,40C81,54 86,66 94,71C98,73.5 102,73.5 106,71C114,66 119,54 118,40C117,26 109,20 100,20C91,20 83,26 82,40Z' : 'M82,40C81,54 84,64 92,70C97,74 103,74 108,70C116,64 119,54 118,40C117,26 110,20 100,20C90,20 83,26 82,40Z';
    dev += `<path d="${visage}" fill="${peau}"/><path d="${visage}" fill="url(#${id}tnP)"/>` + deux('M82,46C79,43 78,48 80,53C81,55 83,55 83,53Z', nuance(peau, -.1), '');
    dev += trait('M87,43Q92,40.5 96.5,43', '#2a1610', .75, 1.5) + `<ellipse cx="92" cy="48" rx="2.1" ry="1.4" fill="#2a1610"/><ellipse cx="108" cy="48" rx="2.1" ry="1.4" fill="#2a1610"/>` + seul('M100,49Q97.5,56 100.5,57', '#5a2f1c', .45, 1.1) + (F ? '<path d="M95,62Q98,60.5 100,61.500Q102,60.5 105,62Q100,66.5 95,62Z" fill="#a04a48"/>' : seul('M95.5,63Q100,65 104.5,63', '#6a3526', .7, 1.4));
    if (d.b) dev += `<path d="M82,48C83,62 88,71 95,73.500H105C112,71 117,62 118,48C115,58 110,58 106,59Q100,57 94,59C90,58 85,58 82,48Z" fill="${C}" opacity="${d.b === 'm' ? 0 : .8}"/>` + (d.b === 'm' ? `<path d="M92,61Q100,55.5 108,61Q100,60.5 92,61Z" fill="${C}"/>` : seul('M96,64Q100,65.5 104,64', peau, .9, 1.3));
    if (ch2 === 'rase') dev += `<path d="${calotte}" fill="${C}" opacity=".55"/>`;
    else if (ch2 === 'pointes') dev += hr('M81,42C77,26 84,18 86,20L87,11L93,15L97,7L102,14L108,8L110,15L117,13L116,20C122,26 121,36 119,42C118,35 115,31 112,29C104,32 94,32 88,29C84,32 82,37 81,42Z');
    else if (ch2 === 'plat') dev += hr('M81,42C79,28 81,16 84,11H116C119,16 121,28 119,42C118,36 116,32 113,30C104,32 92,32 87,30C84,33 82,37 81,42Z');
    else if (ch2 === 'crete') dev += `<path d="${calotte}" fill="${C}" opacity=".4"/>` + hr('M92,30C90,16 92,6 100,4C108,6 110,16 108,30Z');
    else if (ch2 === 'tresses' && !F) dev += hr(calotte);
    else dev += hr(calotte) + mech(F ? 'M100,18Q88,24 84,36M104,18Q116,24 118,38' : 'M90,20Q100,15 112,22M87,25Q100,19 115,27');

    // ---- visage et coiffe
    if (S.lunettes) { const c = S.lunettes[0], v = c[3], g = { rond: 'M85,49a7,6.5 0 1 0 14,0a7,6.5 0 1 0 -14,0Z', chat: 'M82,43Q92,43 98.5,46Q98,54 90,54Q84,53 82,43Z', carre: 'M84,43.500H98.500V52Q97,55 91,55Q85,55 84,52Z', fin: 'M85,46H98V51.500Q92,54.5 85,51.500Z', avi: 'M84,44Q92,42.5 98.5,45Q99,55 91,56Q84,55 84,44Z' }[c[1]] ; const q = g.includes('a') && c[1] === 'rond' ? `<circle cx="92" cy="48.5" r="6.3"/><circle cx="108" cy="48.5" r="6.3"/>` : `<path d="${g}"/><path d="${miroir(g)}"/>`; dev += `<g fill="${v}" fill-opacity=".9" stroke="${c[2]}" stroke-width="1.5">${q}</g>` + seul('M98,46.500Q100,45 102,46.500M84,46L81,45M116,46L119,45', c[2], 1, 1.4) + seul('M87,50L91,45.500M104,50L108,45.5', '#fff', .45, 1.3); }
    if (S.boucles) dev += `<g fill="none" stroke="${S.boucles[0][2]}" stroke-width="1.7">${S.boucles[0][1] === 'p' ? '<path d="M81,56V64M119,56V64" stroke-width="2.8"/>' : '<circle cx="80.5" cy="60" r="4.8"/><circle cx="119.5" cy="60" r="4.8"/>'}</g>`;
    if (S.masque) dev += '<path d="M83,36C82,54 86,68 100,73C114,68 118,54 117,36C112,24 88,24 83,36Z" fill="#f2ece0" stroke="#0005"/><g fill="#1a1214"><ellipse cx="92" cy="47" rx="4" ry="3"/><ellipse cx="108" cy="47" rx="4" ry="3"/><circle cx="96" cy="60" r="1"/><circle cx="104" cy="60" r="1"/><circle cx="100" cy="63" r="1"/><circle cx="100" cy="57" r="1"/></g><path d="M100,26L97,36H103ZM86,56L94,58L88,62ZM114,56L106,58L112,62Z" fill="#c22a32"/>';
    const coif = a('casquette', 'visiere', 'cowboychap', 'panama', 'bob', 'bonnet', 'foulard');
    if (coif) {
      const [t, , col, acc] = coif, f = teinte(coif);
      if (t === 'casquette') dev += un('M80,34C79,17 90,9 100,9C110,9 121,17 120,34C108,29 92,29 80,34Z', f) + un('M79,33C90,26 110,26 121,33C124,37 122,40 118,39C108,34 92,34 82,39C78,40 76,37 79,33Z', acc && acc !== col ? acc : nuance(col, -.2)) + `<path d="M93,17h14v8h-14z" fill="${acc && acc !== col ? acc : nuance(col, col > '#888888' ? -.35 : .5)}" opacity=".85"/>`;
      if (t === 'visiere') dev += un('M80,34C82,26 118,26 120,34L120,29C116,21 84,21 80,29Z', f) + un('M79,33C90,26 110,26 121,33C125,39 122,41 118,40C108,35 92,35 82,40C78,41 75,39 79,33Z', nuance(col, -.12));
      if (t === 'cowboychap') dev += un('M62,30C72,40 86,33 100,33C114,33 128,40 138,30C136,42 120,40 100,40C80,40 64,42 62,30Z', nuance(col, -.1)) + un('M82,34C82,18 84,6 92,5C96,5 98,9 100,9C102,9 104,5 108,5C116,6 118,18 118,34C108,31 92,31 82,34Z', f) + un('M82,34C92,30 108,30 118,34V29C108,25 92,25 82,29Z', nuance(col, -.5), '');
      if (t === 'panama') dev += un('M68,34C80,27 120,27 132,34C126,40 112,38 100,38C88,38 74,40 68,34Z', nuance(col, -.06)) + un('M83,32C83,16 87,8 100,8C113,8 117,16 117,32C108,29 92,29 83,32Z', f) + un('M83,32C92,28 108,28 117,32V26C108,22 92,22 83,26Z', acc || '#2c2630', '');
      if (t === 'bob') dev += un('M83,24C84,12 90,9 100,9C110,9 116,12 117,24L126,39C112,34 88,34 74,39Z', f) + seul('M83,25Q100,20 117,25', '#000', .35);
      if (t === 'bonnet') dev += un('M80,36C78,16 88,5 100,5C112,5 122,16 120,36C108,32 92,32 80,36Z', f) + un('M79,37C90,32 110,32 121,37L121,29C110,24 90,24 79,29Z', nuance(col, -.15));
      if (t === 'foulard') dev += un('M80,40C78,20 88,12 100,12C112,12 122,20 120,40C116,30 108,26 100,26C92,26 84,30 80,40Z', f) + un('M119,38C128,44 130,56 126,64C122,58 118,52 117,46Z', f);
    }
    return `<svg class="silhouette" viewBox="28 -4 144 412" role="img" aria-label="${d.n ? d.n.replace(/["<&]/g, '') : 'Tenue dessinée'}"><defs>${defs}<linearGradient id="${id}tnO" gradientUnits="userSpaceOnUse" x1="40" x2="160" y1="0" y2="0"><stop stop-color="#1a0a18" stop-opacity=".3"/><stop offset=".3" stop-color="#1a0a18" stop-opacity=".02"/><stop offset=".48" stop-color="#fff" stop-opacity=".1"/><stop offset=".66" stop-color="#1a0a18" stop-opacity=".06"/><stop offset="1" stop-color="#1a0a18" stop-opacity=".4"/></linearGradient><linearGradient id="${id}tnP" gradientUnits="userSpaceOnUse" x1="45" x2="155" y1="0" y2="0"><stop stop-color="#ffd9b0" stop-opacity=".28"/><stop offset=".5" stop-color="#ffd9b0" stop-opacity=".04"/><stop offset="1" stop-color="#5a2416" stop-opacity=".34"/></linearGradient></defs><ellipse cx="100" cy="400" rx="46" ry="6" fill="#3a1b33" opacity=".22"/>${derr}${br}${o}${dev}</svg>`;
  };
})();
