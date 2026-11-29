// Scene 9: QS. Al-Kahf 71 & 79 without drawing any prophet: on the horizon the king's dark ships tow away every sound boat; in front,
// the small boat with a hole in its hull bobs past, left alone. Then three tags drop as they are spoken: 1 tahun lagi, 5 tahun lagi,
// minggu depan.
import { cutout, put, hang, board, wt, seg, eo, ss, clamp, lerp, popU, mulberry, RED, BROWN, GOLD, TITLE, BODY, LABEL, TAU } from './pp.js';

function waves(key, w, h, col, dark, seed) {
  return cutout(key, w, h, (q, W, H) => { const n = Math.round(W / 120);
    q.beginPath(); q.moveTo(0, H + 20); q.lineTo(0, H * .45);
    for (let i = 0; i < n; i++) { const x0 = W * i / n, x1 = W * (i + 1) / n; q.bezierCurveTo(x0 + (x1 - x0) * .25, 0, x0 + (x1 - x0) * .7, 0, x1, H * .45); }
    q.lineTo(W, H + 20); q.closePath(); q.fillStyle = col; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
    q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 7; q.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x0 = W * i / n, x1 = W * (i + 1) / n; q.beginPath(); q.moveTo(x0 + (x1 - x0) * .25, H * .3); q.quadraticCurveTo(x0 + (x1 - x0) * .5, H * .1, x0 + (x1 - x0) * .72, H * .26); q.stroke(); }
    const R = mulberry(seed); q.strokeStyle = dark; q.lineWidth = 5; for (let i = 0; i < n * 2; i++) { const px = R() * W, py = H * (.55 + R() * .35); q.beginPath(); q.moveTo(px, py); q.quadraticCurveTo(px + 18, py - 10, px + 36, py); q.stroke(); }
  }, 10);
}
function ship(key, w, sail, hull, flag, holed) {
  return cutout(key, w, w * .9, (q, W, H) => {
    const hy = H * .62;
    q.beginPath(); q.moveTo(W * .5, H * .04); q.lineTo(W * .5, hy); q.lineWidth = 6; q.strokeStyle = BROWN; q.stroke();
    q.beginPath(); q.moveTo(W * .52, H * .08); q.quadraticCurveTo(W * .9, H * .32, W * .8, hy - 14); q.lineTo(W * .52, hy - 14); q.closePath(); q.fillStyle = sail; q.fill(); q.lineWidth = 5; q.stroke();
    q.beginPath(); q.moveTo(W * .48, H * .14); q.quadraticCurveTo(W * .16, H * .36, W * .24, hy - 14); q.lineTo(W * .48, hy - 14); q.closePath(); q.fill(); q.stroke();
    if (flag) { q.beginPath(); q.moveTo(W * .5, H * .04); q.lineTo(W * .66, H * .08); q.lineTo(W * .5, H * .13); q.closePath(); q.fillStyle = flag; q.fill(); q.stroke();
      q.fillStyle = GOLD; q.beginPath(); q.moveTo(W * .53, H * .1); q.lineTo(W * .55, H * .065); q.lineTo(W * .57, H * .09); q.lineTo(W * .59, H * .065); q.lineTo(W * .61, H * .1); q.closePath(); q.fill(); }
    q.beginPath(); q.moveTo(0, hy); q.lineTo(W, hy); q.lineTo(W * .82, H); q.lineTo(W * .18, H); q.closePath(); q.fillStyle = hull; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
    q.strokeStyle = 'rgba(58,42,36,.4)'; q.lineWidth = 3; q.beginPath(); q.moveTo(W * .08, hy + (H - hy) * .4); q.lineTo(W * .92, hy + (H - hy) * .4); q.stroke();
    if (holed) {   // the hole: a jagged dark gap in the hull, a plank nailed half over it
      const hx = W * .38, hyy = hy + (H - hy) * .55; q.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = (i % 2 ? 24 : 38); q.lineTo(hx + Math.cos(a) * r * 1.3, hyy + Math.sin(a) * r * .8); }
      q.closePath(); q.fillStyle = '#1e1410'; q.fill(); q.lineWidth = 3; q.stroke();
    }
  }, 10);
}
export default function (g, c) {
  const { K, lt, s } = c, d = c.d;
  const tags = (s.tags || []).map(x => ({ ...x, t: wt(c, x.word, 0, 4) }));
  // back waves at the horizon
  put(g, waves('w-back', 1100, 90, '#7fc3e0', '#4a9fc6', 2), 540 + Math.sin(lt) * 10, 1200, { sy: popU(lt, .05, .5) });
  // the king's fleet seizing the sound boats (they sail left, towing)
  const fleet = ship('king', 230, '#3a3346', '#4a2a2a', RED, false), small = ship('small', 130, '#fff1d6', '#c98a4a', null, false);
  const fx = lerp(1180, -240, clamp(lt / (d + 3))), bob = k => Math.sin(lt * 2 + k) * 5;
  for (let k = 0; k < 2; k++) {
    const x = fx + k * 520, y = 1150 + bob(k);
    const u = popU(lt, .2 + k * .15, .5);
    g.save(); g.strokeStyle = BROWN; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(x + 90, y - 30); g.lineTo(x + 190, y - 22); g.stroke(); g.restore();
    put(g, small, x + 220, y + 4 + bob(k + 2), { sy: u, s: .9 });
    put(g, fleet, x, y, { sy: u });
  }
  // the label pinned under the fleet (appears once the fleet is in)
  // the holed boat in front, alone and safe, bobbing gently left → right
  const hb = ship('holed', 330, '#ffc85a', '#e8513f', null, true), hx = lerp(260, 560, eo(clamp(lt / d))), hy = 1265 + Math.sin(lt * 2.4) * 8;
  put(g, waves('w-mid', 1160, 100, '#a8dcef', '#7fc3e0', 5), 540 - Math.sin(lt * 1.2) * 14, 1240, { sy: popU(lt, .1, .5) });
  put(g, hb, hx, hy, { sy: popU(lt, .3, .55), rot: Math.sin(lt * 2.4) * .04 });
  // little leak drops from the hole
  for (let k = 0; k < 3; k++) { const ph = (lt * 1.4 + k / 3) % 1; g.fillStyle = '#8fd3ff'; g.globalAlpha = 1 - ph; g.beginPath(); g.arc(hx - 40 + k * 6, hy - 50 + ph * 40, 5, 0, TAU); g.fill(); g.globalAlpha = 1; }
  put(g, waves('w-front', 1180, 110, '#7fc3e0', '#4a9fc6', 8), 540 + Math.sin(lt * 1.5) * 18, 1325, { sy: popU(lt, .15, .5) });
  K.reg('sea', '[sea]', { x0: 90, y0: 950, x1: 950, y1: 1240 });
  // the sign
  const r = hang(g, lt, .2, 540, 222, 880, 330, (g, w, h) => board(g, w, h));
  if (r) {
    K.block(g, 'hd', s.headline || '', { x: 140, y: r.y0 + 22, w: 800, h: 120 }, { ...TITLE, size: 86, min: 40, align: 'center', valign: 'middle' });
    K.block(g, 'sub', s.sub || '', { x: 140, y: r.y0 + 146, w: 800, h: 90 }, { ...BODY, weight: 700, size: 48, min: 28, color: '#2f7a3a', align: 'center', valign: 'middle', alpha: eo(seg(lt, .9, 1.4)) });
    K.block(g, 'ref', s.ref || '', { x: 140, y: r.y0 + 248, w: 800, h: 56 }, { ...LABEL, size: 34, color: RED, align: 'center', alpha: eo(seg(lt, 1.2, 1.6)) });
  }
  // the three tags, as they are spoken
  tags.forEach((x, k) => {
    const tx = [232, 520, 808][k], rr = hang(g, lt, x.t - .2, tx, 600, 284, 110, (g, w, h) => board(g, w, h, k === 2 ? '#e8f6ff' : '#fff1d6'), { dir: k % 2 ? -1 : 1 });
    if (rr) K.block(g, 'tag' + k, x.text, { x: tx - 126, y: rr.y0 + 14, w: 252, h: 82 }, { ...TITLE, size: 44, min: 26, color: BROWN, align: 'center', valign: 'middle' });
  });
}
