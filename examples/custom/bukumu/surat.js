// Scene 8: "bahasa kasih-Nya" — a sealed envelope stands on the page; it opens and a letter rises, written in a script we cannot read
// yet; a desk calendar says "HARI INI ?"; at the end it flips to "NANTI" and one line of the letter becomes readable.
import { cutout, put, hang, board, scribble, wt, seg, eo, ss, clamp, lerp, popU, GRAIN, RED, BROWN, TITLE, BODY, LABEL, TAU } from './pp.js';

function heart(g, x, y, r, col) { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .45); g.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r * .9); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke(); }
function flap(g, ex, ew, eh, base, open) {   // opens upward: a triangle that flips over its top edge
  const x0 = ex - ew / 2, y0 = base - eh, fy = lerp(1, -1, open);
  g.save(); g.translate(0, y0); g.scale(1, fy); g.beginPath(); g.moveTo(x0, 0); g.lineTo(ex, eh * .5); g.lineTo(x0 + ew, 0); g.closePath();
  g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 18; g.stroke(); g.fillStyle = fy > 0 ? '#f4b6c8' : '#e89ab0'; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(); g.restore();
}
export default function (g, c) {
  const { K, lt, s } = c, d = c.d;
  const tB = wt(c, 'bahasa', 0, 1.6), tB2 = wt(c, 'bahasa', 1, 5.4), tHari = wt(c, 'hari', 0, 9.2), tJuga = wt(c, 'juga', 0, 9.8);
  const tLater = Math.min(tJuga + .35, d - 1.3);
  const open = ss(seg(lt, tB - .1, tB + .5)), rise = eo(seg(lt, tB + .2, tB + 1.2));
  const ex = 520, base = 1186, ew = 500, eh = 330, u = popU(lt, .1, .5);
  // the letter (behind the front of the envelope), rising
  const lw = 460, lh = 560, ly = lerp(base - eh + 40, 450, rise);
  if (u > .01 && open > .5) { g.save(); g.translate(ex, base); g.scale(1, u); g.translate(-ex, -base); flap(g, ex, ew, eh, base, open); g.restore(); }
  if (rise > 0) {
    g.save(); g.beginPath(); g.rect(0, 0, c.W, base - 40); g.clip();
    g.save(); g.lineJoin = 'round'; const p = new Path2D(); p.roundRect(ex - lw / 2, ly, lw, lh, 14);
    g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 16; g.stroke(p); g.shadowColor = 'transparent';
    g.fillStyle = '#fffaf0'; g.fill(p); g.save(); g.clip(p); g.globalAlpha = .45; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(ex - lw / 2, ly, lw, lh); g.restore(); g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke(p); g.restore();
    const readable = ss(seg(lt, tLater + .2, tLater + .9));
    for (let k = 0; k < 6; k++) { const yy = ly + 70 + k * 64; if (k === 1 && readable > 0) continue;
      scribble(g, ex - lw / 2 + 50, yy, lw - 100, clamp((lt - tB - .8 - k * .35) / .6), 40 + k, '#c2557a', 5, 6); }
    if (readable > 0) K.block(g, 'line', s.reveal || '', { x: ex - lw / 2 + 30, y: ly + 70 + 1 * 64 - 40, w: lw - 60, h: 80 }, { ...TITLE, size: 50, min: 28, color: '#a8281f', align: 'center', valign: 'middle', alpha: readable });
    heart(g, ex, ly + lh - 60, 26, RED);
    g.restore();
  }
  // the envelope (front pocket + opening flap)
  if (u > .01) {
    g.save(); g.translate(ex, base); g.scale(1, u); g.translate(-ex, -base);
    const x0 = ex - ew / 2, y0 = base - eh;
    if (open <= .5) flap(g, ex, ew, eh, base, open);
    // pocket
    g.save(); g.lineJoin = 'round'; const p = new Path2D(); p.moveTo(x0, y0); p.lineTo(ex, y0 + eh * .55); p.lineTo(x0 + ew, y0); p.lineTo(x0 + ew, base); p.lineTo(x0, base); p.closePath();
    g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 20; g.stroke(p); g.shadowColor = 'transparent';
    g.fillStyle = '#f7c6d4'; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p);
    g.strokeStyle = 'rgba(58,42,36,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, base); g.lineTo(ex, y0 + eh * .55); g.lineTo(x0 + ew, base); g.stroke(); g.restore();
    if (open < .5) heart(g, ex, y0 + eh * .5, 34, RED);   // the wax seal
    g.restore();
    K.reg('envelope', '[envelope]', { x0: x0, y0: y0 + eh * .45, x1: x0 + ew, y1: base });
  }
  // the desk calendar: HARI INI ? → NANTI
  const cu = popU(lt, tHari - .5, .5);
  if (cu > .01) {
    const cx = 868, cb = 1250, w = 176, h = 200, flip = seg(lt, tLater - .15, tLater + .25), sy = Math.abs(Math.cos(flip * Math.PI)), later = flip > .5;
    g.save(); g.translate(cx, cb); g.scale(1, cu); g.translate(-cx, -cb);
    g.save(); g.lineJoin = 'round'; const p = new Path2D(); p.roundRect(cx - w / 2, cb - h, w, h, 16);
    g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.strokeStyle = '#fffdf7'; g.lineWidth = 16; g.stroke(p); g.shadowColor = 'transparent'; g.fillStyle = '#fffdf7'; g.fill(p);
    g.fillStyle = later ? '#4fae4c' : RED; g.fillRect(cx - w / 2, cb - h, w, 54); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p); g.restore();
    for (const rx of [-50, 50]) { g.fillStyle = BROWN; g.beginPath(); g.arc(cx + rx, cb - h, 9, 0, TAU); g.fill(); }
    g.save(); g.translate(0, cb - h * .45); g.scale(1, Math.max(.08, sy)); g.translate(0, -(cb - h * .45));
    K.block(g, 'cal-top', later ? (s.later || 'NANTI') : (s.today || 'HARI INI'), { x: cx - w / 2 + 10, y: cb - h + 6, w: w - 20, h: 44 }, { ...LABEL, size: 30, color: '#fffdf7', align: 'center', valign: 'middle' });
    K.block(g, 'cal-mid', later ? '✓' : '?', { x: cx - w / 2 + 10, y: cb - h + 60, w: w - 20, h: 140 }, { ...TITLE, size: 120, min: 60, color: later ? '#4fae4c' : RED, align: 'center', valign: 'middle' });
    g.restore(); g.restore();
  }
  // the title sign
  const r = hang(g, lt, tB - .3, 540, 222, 760, 190, (g, w, h) => board(g, w, h));
  if (r) K.block(g, 'hd', s.headline || '', { x: 190, y: r.y0 + 20, w: 700, h: 150 }, { ...TITLE, size: 92, min: 44, color: '#a8281f', align: 'center', valign: 'middle' });
}
