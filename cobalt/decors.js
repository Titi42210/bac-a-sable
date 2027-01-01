// Longueur d'un décor (il se répète sans raccord) et dégradé rond des halos.
import * as T from '../js/three.min.js';
export const LONG = 96;
let dg; export function degrade() { if (dg) return dg; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.4, '#555'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return dg = new T.CanvasTexture(c); }
