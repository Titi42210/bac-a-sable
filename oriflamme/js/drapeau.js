// L'oriflamme : une étoffe dessinée par nous, découpée en fines bandes que le vent déplace.
(function () {
  const FLAMME = 'M50 4C58 24 40 32 46 50C52 44 54 38 54 32C70 48 78 60 74 76C70 92 58 98 50 98C36 98 25 88 26 72C27 58 36 52 34 36C42 42 44 48 43 56C36 40 46 24 50 4Z';
  function etoffe(l, h, d) {
    const c = document.createElement('canvas'); c.width = l * d; c.height = h * d;
    const x = c.getContext('2d'); x.scale(d, d);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(l, h * .05); x.lineTo(l * .8, h / 2); x.lineTo(l, h * .95); x.lineTo(0, h); x.closePath(); x.clip();
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b23a2c'); g.addColorStop(1, '#84241d'); x.fillStyle = g; x.fillRect(0, 0, l, h);
    // Trame du tissu.
    x.globalAlpha = .09; x.fillStyle = '#000'; for (let i = 0; i < h; i += 2) x.fillRect(0, i, l, 1);
    x.globalAlpha = 1; x.fillStyle = '#d8a94e'; x.fillRect(0, h * .075, l, h * .022); x.fillRect(0, h * .903, l, h * .022);
    x.save(); const k = h * .62 / 100; x.translate(l * .4 - 50 * k, h * .19); x.scale(k, k); x.fillStyle = '#e2b75c'; x.fill(new Path2D(FLAMME)); x.restore();
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height;
    const y = s.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#14090a'; y.fillRect(0, 0, s.width, s.height);
    return { c, s, l, h, d };
  }
  // vent : force des plis. tombe : 0 l'étoffe flotte, 1 elle pend.
  function dessiner(ctx, e, x, y, t, vent, tombe) {
    const pas = 1, n = Math.ceil(e.l / pas); let px = x, py = y;
    for (let i = 0; i < n; i++) {
      const u = i / n, phase = u * 7.5 - t * 3.1, onde = Math.sin(phase) * u * vent, a = tombe * (.35 + u * .95);
      const sx = i * pas * e.d, sl = Math.min(pas * e.d, e.c.width - sx), ombre = .1 + tombe * .16 + .2 * (1 + Math.cos(phase + .6)) * Math.min(1, u * 3);
      const yy = py + onde * e.h * .11;
      ctx.drawImage(e.c, sx, 0, sl, e.c.height, px, yy, pas + .7, e.h);
      ctx.globalAlpha = ombre; ctx.drawImage(e.s, sx, 0, sl, e.c.height, px, yy, pas + .7, e.h); ctx.globalAlpha = 1;
      px += pas * Math.cos(a); py += pas * Math.sin(a) * .9;
    }
  }
  window.Drapeau = { FLAMME, etoffe, dessiner };
})();
