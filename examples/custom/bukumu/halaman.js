// Scene 4: a fan of many written pages stands up behind the gutter; on "satu" one page lifts out, comes forward and grows while
// the others fade back. Sign: "YANG KITA LIHAT / 1 halaman / dari kitab yang ditulis lengkap".
import { hang, board, scribble, wt, seg, eo, ss, clamp, lerp, popU, GRAIN, BROWN, RED, TITLE, BODY, LABEL } from './pp.js';

function pageCard(g, w, h, seed, glow) {
  g.save(); g.lineJoin = 'round';
  const p = new Path2D(); p.roundRect(-w / 2, -h, w, h, 10);
  g.shadowColor = 'rgba(40,24,10,.28)'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.strokeStyle = '#fffdf7'; g.lineWidth = 14; g.stroke(p); g.shadowColor = 'transparent';
  g.fillStyle = '#fbf3df'; g.fill(p); g.save(); g.clip(p); g.globalAlpha = .45; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(-w / 2, -h, w, h); g.restore();
  g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke(p);
  for (let k = 0; k < 7; k++) scribble(g, -w / 2 + 26, -h + 44 + k * (h - 70) / 7, w - 52, 1, seed * 11 + k, '#b07a1c', 4, 3);
  if (glow) { g.strokeStyle = `rgba(242,178,52,${glow})`; g.lineWidth = 8; g.stroke(p); }
  g.restore();
}
export default function (g, c) {
  const { K, lt, s } = c, tOne = wt(c, 'satu', 0, 2), tL = wt(c, 'lengkap', 0, 5), n = 15, pv = [540, 1250];
  const lift = ss(seg(lt, tOne - .2, tOne + .7));
  for (let k = 0; k < n; k++) {
    if (k === 7) continue;
    const a = lerp(-1.0, 1.0, k / (n - 1)), u = popU(lt, .1 + Math.abs(k - 7) * .04, .5);
    if (u < .02) continue;
    g.save(); g.globalAlpha = lerp(1, .38, lift); g.translate(pv[0], pv[1]); g.rotate(a * u); g.scale(1, u); g.translate(0, -60); pageCard(g, 230, 330, k, 0); g.restore();
  }
  // the one page we read
  const u7 = popU(lt, .1, .5), x = 540, y = lerp(1190, 1170, lift), sc = lerp(1, 1.55, eo(lift));
  g.save(); g.translate(x, y); g.scale(sc, sc * u7); if (lift > 0) { g.shadowColor = 'rgba(255,214,120,.9)'; } pageCard(g, 230, 330, 7, lift); g.restore();
  K.reg('page', '[page]', { x0: x - 180, y0: y - 520, x1: x + 180, y1: y });
  // the sign
  const r = hang(g, lt, .2, 540, 222, 820, 330, (g, w, h) => board(g, w, h));
  if (r) {
    K.block(g, 'lab', s.label || '', { x: 160, y: r.y0 + 26, w: 760, h: 50 }, { ...LABEL, size: 36, align: 'center' });
    K.block(g, 'hd', s.headline || '', { x: 160, y: r.y0 + 78, w: 760, h: 140 }, { ...TITLE, size: 130, min: 60, color: RED, align: 'center', valign: 'middle',
      alpha: eo(seg(lt, tOne - .3, tOne + .1)) });
    K.block(g, 'sub', s.sub || '', { x: 160, y: r.y0 + 228, w: 760, h: 76 }, { ...BODY, size: 44, min: 28, align: 'center', valign: 'middle', alpha: eo(seg(lt, tL - .6, tL - .1)) });
  }
}
