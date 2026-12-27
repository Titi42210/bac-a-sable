// Moteur de la carte : tuiles, déplacement avec élan, zoom, regroupement des repères.
// Les coordonnées sont celles du jeu, en mètres (x vers l'est, y vers le nord).
(function () {
  const ORIGINE_X = -10240, ORIGINE_Y = 10240, FOND = '#2390b4', T = 512;
  const S_MIN = 0.02, S_MAX = 2.5;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));

  window.creerCarte = function (canvas, opt) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const existe = {};
    for (const z in opt.tuiles) existe[z] = new Set(opt.tuiles[z]);
    const images = new Map();
    const vue = { x: -2600, y: 1200, s: 0.05 };
    let L = 0, H = 0, dpr = 1, demande = 0, anim = null, elan = null, actif = false;
    let points = [], choisi = null, rue = null, grappes = [], cleGrappes = '', version = 0;

    const redessiner = () => { if (!demande && actif) demande = requestAnimationFrame(image); };
    const ecran = (x, y) => [(x - vue.x) * vue.s + L / 2, (vue.y - y) * vue.s + H / 2];
    const monde = (px, py) => [(px - L / 2) / vue.s + vue.x, vue.y - (py - H / 2) / vue.s];
    const limiter = () => { vue.s = borne(vue.s, S_MIN, S_MAX); vue.x = borne(vue.x, -10600, 4200); vue.y = borne(vue.y, -8900, 10100); };

    function tuile(z, x, y) {
      const n = x * 100 + y, k = z + '_' + n;
      if (!existe[z] || !existe[z].has(n)) return null;
      let t = images.get(k);
      if (!t) {
        t = { im: new Image(), ok: false };
        t.im.decoding = 'async';
        t.im.onload = () => { t.ok = true; redessiner(); };
        t.im.onerror = () => { setTimeout(() => images.delete(k), 4000); };
        t.im.src = `fond/${z}_${x}_${y}.webp`;
        if (images.size > 260) { const [vieux] = images.keys(); images.delete(vieux); }
      } else { images.delete(k); }
      images.set(k, t);
      return t;
    }
    function dessinerNiveau(z) {
      const pas = T * 2 ** (4 - z), g = L / 2 - (vue.x - ORIGINE_X) * vue.s, h = H / 2 - (ORIGINE_Y - vue.y) * vue.s, c = pas * vue.s;
      const x0 = Math.max(0, Math.floor(-g / c)), x1 = Math.floor((L - g) / c), y0 = Math.max(0, Math.floor(-h / c)), y1 = Math.floor((H - h) / c);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const t = tuile(z, x, y);
        // Bords arrondis au pixel réel pour ne laisser aucun joint entre deux tuiles.
        const a = Math.round((g + x * c) * dpr) / dpr, b = Math.round((h + y * c) * dpr) / dpr;
        const a2 = Math.round((g + (x + 1) * c) * dpr) / dpr, b2 = Math.round((h + (y + 1) * c) * dpr) / dpr;
        if (t && t.ok) ctx.drawImage(t.im, a, b, a2 - a, b2 - b);
      }
    }

    // ---- Repères
    const vignettes = new Map();
    function vignette(coul, icone, fait, grand) {
      const k = coul + icone + fait + grand + dpr;
      let v = vignettes.get(k);
      if (v) return v;
      const r = grand ? 21 : 13, t = r * 2 + 10;
      v = document.createElement('canvas'); v.width = v.height = Math.ceil(t * dpr); v.t = t;
      const c = v.getContext('2d'); c.scale(dpr, dpr); c.translate(t / 2, t / 2);
      c.shadowColor = 'rgba(6,2,20,.7)'; c.shadowBlur = 5; c.shadowOffsetY = 1;
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = fait ? '#3a2d5c' : coul; c.fill();
      c.shadowColor = 'transparent'; c.lineWidth = grand ? 3 : 1.5; c.strokeStyle = grand ? '#fff' : fait ? coul : 'rgba(18,8,38,.85)'; c.stroke();
      const e = (grand ? 23 : 15) / 24; c.scale(e, e); c.translate(-12, -12);
      c.lineWidth = 2.3; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = fait ? coul : '#160a2c';
      c.stroke(new Path2D(fait ? ICONES.check : ICONES[icone] || ICONES['map-pin']));
      vignettes.set(k, v);
      return v;
    }
    function regrouper() {
      const palier = Math.floor(Math.log2(vue.s) * 2) / 2, k = palier + '/' + version;
      if (k === cleGrappes) return;
      cleGrappes = k; grappes = [];
      const s = 2 ** palier, cel = s >= 0.7 ? 0 : 46 / s;
      if (!cel) { grappes = points.map(p => ({ x: p.x, y: p.y, p, n: 1 })); return; }
      const cases = new Map();
      for (const p of points) {
        const q = Math.floor(p.x / cel) + ':' + Math.floor(p.y / cel);
        let g = cases.get(q);
        if (!g) cases.set(q, g = { sx: 0, sy: 0, n: 0, l: [] });
        g.sx += p.x; g.sy += p.y; g.n++; g.l.push(p);
      }
      for (const g of cases.values()) {
        if (g.n === 1) { grappes.push({ x: g.l[0].x, y: g.l[0].y, p: g.l[0], n: 1 }); continue; }
        const c = {}; let mieux = g.l[0].coul;
        for (const p of g.l) if ((c[p.coul] = (c[p.coul] || 0) + 1) > (c[mieux] || 0)) mieux = p.coul;
        grappes.push({ x: g.sx / g.n, y: g.sy / g.n, n: g.n, coul: mieux, l: g.l });
      }
    }
    const rayon = n => 13 + Math.min(11, Math.log2(n) * 1.7);
    function dessinerReperes() {
      regrouper();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const g of grappes) {
        const [x, y] = ecran(g.x, g.y);
        if (x < -30 || y < -30 || x > L + 30 || y > H + 30) continue;
        if (g.n === 1) {
          if (choisi && g.p.id === choisi.id) continue;
          const v = vignette(g.p.coul, g.p.icone, g.p.fait, false);
          ctx.globalAlpha = g.p.fait ? 0.8 : 1; ctx.drawImage(v, x - v.t / 2, y - v.t / 2, v.t, v.t); ctx.globalAlpha = 1;
        } else {
          const r = rayon(g.n);
          ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fillStyle = g.coul + '40'; ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#1d1138'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = g.coul; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = '700 12px Archivo, sans-serif'; ctx.fillText(g.n, x, y + 0.5);
        }
      }
      if (choisi) {
        const [x, y] = ecran(choisi.x, choisi.y), v = vignette(choisi.coul, choisi.icone, choisi.fait, true);
        ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fillStyle = choisi.coul + '45'; ctx.fill();
        ctx.drawImage(v, x - v.t / 2, y - v.t / 2, v.t, v.t);
      }
    }

    // Noms des quartiers : les plus importants d'abord, jamais l'un sur l'autre.
    function dessinerNoms() {
      if (vue.s < 0.045 || vue.s > 0.9) return;
      const pris = []; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(14,8,36,.85)';
      for (const q of opt.noms || []) {
        const [x, y] = ecran(q.x, q.y); if (x < -80 || y < -20 || x > L + 80 || y > H + 20) continue;
        const t = q.grand ? 15 : 13, w = q.n.length * t * 0.33 + 8;
        if (pris.some(p => Math.abs(p.x - x) < p.w + w && Math.abs(p.y - y) < 24)) continue;
        pris.push({ x, y, w }); ctx.font = `${q.grand ? 750 : 650} ${t}px Archivo, sans-serif`;
        ctx.strokeText(q.n, x, y); ctx.fillStyle = q.grand ? '#fff' : '#e6d8fb'; ctx.fillText(q.n, x, y);
      }
    }

    // Noms de rues, posés le long du tracé et répétés à intervalle régulier.
    const LONG = new WeakMap(), LARG = new Map();
    function longueurs(t) {
      let l = LONG.get(t); if (l) return l;
      l = [0]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (let i = 0; i < t.length; i += 2) {
        if (i) l.push(l[l.length - 1] + Math.hypot(t[i] - t[i - 2], t[i + 1] - t[i - 1]));
        a = Math.min(a, t[i]); b = Math.min(b, t[i + 1]); c = Math.max(c, t[i]); d = Math.max(d, t[i + 1]);
      }
      l.boite = [a, b, c, d]; LONG.set(t, l); return l;
    }
    const visible = t => { const [a, b, c, d] = longueurs(t).boite, w = L / 2 / vue.s, h = H / 2 / vue.s; return c > vue.x - w && a < vue.x + w && d > vue.y - h && b < vue.y + h; };
    function surTrace(t, l, d) {
      let i = 1; while (i < l.length - 1 && l[i] < d) i++;
      const k = (d - l[i - 1]) / (l[i] - l[i - 1] || 1), j = i * 2;
      return [t[j - 2] + (t[j] - t[j - 2]) * k, t[j - 1] + (t[j + 1] - t[j - 1]) * k];
    }
    function tracerRue() {
      if (!rue) return;
      ctx.lineCap = ctx.lineJoin = 'round';
      for (const [w, c] of [[Math.max(9, 17 * vue.s), 'rgba(255,255,255,.75)'], [Math.max(5, 11 * vue.s), '#ff3d97']]) {
        ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath();
        for (const t of rue.l) for (let i = 0; i < t.length; i += 2) { const [x, y] = ecran(t[i], t[i + 1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
    }
    function dessinerRues() {
      if (vue.s < 0.3) return;
      const T = vue.s < 0.55 ? 10.5 : 12, pas = 320 / 2 ** (Math.round(Math.log2(vue.s) * 2) / 2), pris = [];
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `600 ${T}px Archivo, sans-serif`;
      for (const r of opt.rues || []) for (const t of r.l) {
        if (!visible(t)) continue;
        const k = r.c + T; let w = LARG.get(k); if (!w) LARG.set(k, w = ctx.measureText(r.c).width);
        const l = longueurs(t), fin = l[l.length - 1], m = w / 2 / vue.s;
        if (fin < m * 2.1) continue;
        const n = Math.max(1, Math.floor(fin / pas));
        for (let i = 0; i < n; i++) {
          const d = fin * (i + 0.5) / n, a = surTrace(t, l, d - m), b = surTrace(t, l, d + m), c = surTrace(t, l, d);
          const [x, y] = ecran(...c); if (x < -40 || y < -40 || x > L + 40 || y > H + 40) continue;
          // Trop tournant pour un texte droit : on passe.
          if (Math.hypot((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]) * vue.s > 7) continue;
          if (pris.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + w) / 2 * 0.8 + 6)) continue;
          pris.push([x, y, w]);
          let g = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); if (g > Math.PI / 2) g -= Math.PI; else if (g < -Math.PI / 2) g += Math.PI;
          ctx.save(); ctx.translate(x, y); ctx.rotate(g);
          ctx.lineWidth = 3.5; ctx.strokeStyle = r === rue ? '#ff3d97' : 'rgba(255,255,255,.92)'; ctx.strokeText(r.c, 0, 0);
          ctx.fillStyle = r === rue ? '#fff' : '#2b2546'; ctx.fillText(r.c, 0, 0); ctx.restore();
        }
      }
    }

    function image(t) {
      demande = 0;
      if (anim) {
        const k = borne((t - anim.t0) / anim.d, 0, 1), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        vue.s = Math.exp(anim.a.ls + (anim.b.ls - anim.a.ls) * e - anim.creux * Math.sin(Math.PI * e));
        // Le point visé se rapproche d'abord vite puis finement, même en changeant d'échelle.
        vue.x = anim.a.x + (anim.b.x - anim.a.x) * e; vue.y = anim.a.y + (anim.b.y - anim.a.y) * e;
        if (k >= 1) anim = null; else redessiner();
      } else if (elan) {
        const dt = Math.min(40, t - elan.t); elan.t = t;
        vue.x -= elan.vx * dt / vue.s; vue.y += elan.vy * dt / vue.s;
        const f = Math.exp(-dt / 260); elan.vx *= f; elan.vy *= f;
        if (Math.hypot(elan.vx, elan.vy) < 0.02) elan = null; else redessiner();
      }
      limiter();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = FOND; ctx.fillRect(0, 0, L, H);
      const voulu = borne(Math.ceil(4 + Math.log2(vue.s * Math.min(dpr, 2)) - 0.35), 0, 5);
      if (voulu > 1) dessinerNiveau(1);
      if (voulu > 3) dessinerNiveau(voulu - 1);
      dessinerNiveau(voulu);
      // Sous le bord sud du monde, les tuiles les plus larges sont vides.
      const sud = ecran(0, -10200)[1];
      if (sud < H) { ctx.fillStyle = FOND; ctx.fillRect(0, sud, L, H - sud); }
      tracerRue(); dessinerRues();
      dessinerNoms();
      dessinerReperes();
      if (opt.surVue) opt.surVue(vue);
    }

    function aller(x, y, s, vite) {
      s = borne(s || vue.s, S_MIN, S_MAX); elan = null;
      if (vite || calme || !actif) { anim = null; vue.x = x; vue.y = y; vue.s = s; return redessiner(); }
      const dist = Math.hypot(x - vue.x, y - vue.y) * Math.min(vue.s, s) / Math.max(L, H, 1);
      anim = { t0: performance.now(), d: borne(420 + dist * 160, 420, 1100), a: { x: vue.x, y: vue.y, ls: Math.log(vue.s) }, b: { x, y, ls: Math.log(s) }, creux: borne(dist * 0.18, 0, 1.4) };
      redessiner();
    }
    function zoomer(f, px = L / 2, py = H / 2, doux) {
      const [mx, my] = monde(px, py), s = borne(vue.s * f, S_MIN, S_MAX);
      const x = mx - (px - L / 2) / s, y = my + (py - H / 2) / s;
      if (doux) return aller(x, y, s);
      anim = elan = null; vue.s = s; vue.x = x; vue.y = y; redessiner();
    }
    function cadrer(l, marge = 70) {
      if (!l.length) return;
      if (l.length === 1) return aller(l[0].x, l[0].y, 0.8);
      const xs = l.map(p => p.x), ys = l.map(p => p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
      aller((a + b) / 2, (c + d) / 2, Math.min((L - 2 * marge) / (b - a || 1), (H - 2 * marge) / (d - c || 1), 1.6));
    }

    // ---- Doigts, souris, clavier
    const doigts = new Map();
    let trace = [], bouge = 0, pince = null, tenu = 0, dernierTap = 0, posTap = [0, 0];
    const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId); doigts.set(e.pointerId, pos(e)); anim = elan = null;
      clearTimeout(tenu);
      if (doigts.size === 1) {
        bouge = 0; trace = [[performance.now(), ...pos(e)]];
        const p = pos(e);
        if (e.pointerType !== 'mouse') tenu = setTimeout(() => { if (bouge < 8 && doigts.size === 1) { bouge = 99; opt.surAppuiLong?.(...monde(...p)); } }, 550);
      } else { bouge = 99; pince = null; }
    });
    canvas.addEventListener('pointermove', e => {
      const avant = doigts.get(e.pointerId);
      if (!avant) return;
      const p = pos(e); doigts.set(e.pointerId, p);
      if (doigts.size === 1) {
        bouge += Math.hypot(p[0] - avant[0], p[1] - avant[1]);
        if (bouge < 6) return;
        vue.x -= (p[0] - avant[0]) / vue.s; vue.y += (p[1] - avant[1]) / vue.s;
        trace.push([performance.now(), ...p]); if (trace.length > 6) trace.shift();
      } else if (doigts.size === 2) {
        const [a, b] = [...doigts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (pince) {
          const [mx, my] = monde(...pince.m); vue.s = borne(vue.s * d / pince.d, S_MIN, S_MAX);
          vue.x = mx - (m[0] - L / 2) / vue.s; vue.y = my + (m[1] - H / 2) / vue.s;
        }
        pince = { d, m };
      }
      redessiner();
    });
    function lever(e) {
      if (!doigts.has(e.pointerId)) return;
      const p = pos(e); doigts.delete(e.pointerId); clearTimeout(tenu); pince = null;
      if (doigts.size) return;
      if (e.type === 'pointercancel') return;
      const t = performance.now();
      if (bouge < 8) {
        if (t - dernierTap < 300 && Math.hypot(p[0] - posTap[0], p[1] - posTap[1]) < 30) { dernierTap = 0; return zoomer(2.2, ...p, true); }
        dernierTap = t; posTap = p; return toucher(...p);
      }
      const v = trace.find(q => t - q[0] < 110);
      if (v && bouge < 1e9 && t - v[0] > 12 && !calme) { const vx = (p[0] - v[1]) / (t - v[0]), vy = (p[1] - v[2]) / (t - v[0]); if (Math.hypot(vx, vy) > 0.15) { elan = { vx, vy, t }; redessiner(); } }
    }
    canvas.addEventListener('pointerup', lever); canvas.addEventListener('pointercancel', lever);
    canvas.addEventListener('wheel', e => { e.preventDefault(); zoomer(Math.exp(-borne(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * 0.0022), ...pos(e)); }, { passive: false });
    canvas.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType !== 'touch') opt.surAppuiLong?.(...monde(...pos(e))); });
    canvas.addEventListener('keydown', e => {
      const d = 90 / vue.s, f = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key];
      if (f) { e.preventDefault(); aller(vue.x + f[0], vue.y + f[1]); }
      else if (e.key === '+' || e.key === '=') zoomer(1.6, undefined, undefined, true);
      else if (e.key === '-') zoomer(1 / 1.6, undefined, undefined, true);
    });
    function toucher(px, py) {
      if (opt.surTouche?.(...monde(px, py))) return;
      let mieux = null, dm = 1e9;
      for (const g of grappes) {
        const [x, y] = ecran(g.x, g.y), d = Math.hypot(x - px, y - py), r = g.n > 1 ? rayon(g.n) + 6 : 22;
        if (d < r && d < dm) { mieux = g; dm = d; }
      }
      if (!mieux) return opt.surChoix(null);
      if (mieux.n === 1) return opt.surChoix(mieux.p);
      const memes = mieux.l.every(p => Math.hypot(p.x - mieux.l[0].x, p.y - mieux.l[0].y) < 3);
      if (memes) return opt.surChoix(mieux.l[0]);
      cadrer(mieux.l, 90);
    }

    const taille = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      L = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.round(L * dpr); canvas.height = Math.round(H * dpr);
      if (demande) { cancelAnimationFrame(demande); demande = 0; }
      if (actif) image(performance.now());
    };
    new ResizeObserver(taille).observe(canvas);

    return {
      vue, aller, zoomer, cadrer, redessiner, ecran,
      activer(v) { actif = v; if (v) { taille(); redessiner(); } },
      points(l) { points = l; version++; redessiner(); },
      rue(r) { rue = r || null; redessiner(); },
      choisir(p) { choisi = p; redessiner(); },
    };
  };
})();
