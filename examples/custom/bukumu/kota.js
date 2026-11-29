// Scene 3: a broken city of cut paper rises along the gutter (Gaza, drawn with respect: no bodies, only buildings, smoke, a few
// windows still lit); the figure sits hugging its knees in front; "Kok aku?" then "Kok Gaza?".
import { person, sayAt, cutout, put, popU, wt, seg, eo, clamp, lerp, mulberry, BROWN, TAU } from './pp.js';

const COLS = ['#d8c8b0', '#c9b8a0', '#e2d4bc', '#bfae94', '#d1bfa4'];
let B = null;
function build() {
  const R = mulberry(77); B = [];
  let x = 40;
  while (x < 1050) { const w = 110 + R() * 110, h = 220 + R() * 330, broken = R() < .7;
    const key = 'bld' + B.length;
    const co = cutout(key, w, h, (q, W, H) => {
      q.beginPath(); q.moveTo(0, H); q.lineTo(0, H * .08);
      if (broken) { const n = 5; for (let i = 1; i <= n; i++) q.lineTo(W * i / n, H * (.02 + R() * .3)); }
      else q.lineTo(W, 0);
      q.lineTo(W, H); q.closePath(); q.fillStyle = COLS[B.length % COLS.length]; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
      q.save(); q.clip();
      for (let yy = H * .3; yy < H - 40; yy += 58) for (let xx = 18; xx < W - 30; xx += 44) {
        const v = R(); q.fillStyle = v < .12 ? '#ffd86a' : v < .4 ? '#3a2a24' : 'rgba(58,42,36,.45)'; q.fillRect(xx, yy, 24, 32); }
      if (broken) { q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(W * (.3 + R() * .4), H * (.25 + R() * .2), 26 + R() * 30, 0, TAU); q.fill(); }
      q.restore();
    }, 10);
    B.push({ x: x + w / 2, co, d: R() * .5, smoke: broken && R() < .6 ? R() : -1 });
    x += w * (.72 + R() * .2);
  }
}
export default function (g, c) {
  const { lt } = c; if (!B) build();
  // smoke behind
  for (const b of B) if (b.smoke >= 0) for (let k = 0; k < 4; k++) {
    const ph = ((lt * .25 + k * .25 + b.smoke) % 1), x = b.x - 20 + ph * 70 + Math.sin(ph * 6 + k) * 14, y = 1186 - b.co.h - 20 - ph * 330, r = 26 + ph * 60;
    g.globalAlpha = (1 - ph) * .55 * clamp(lt / .8); g.fillStyle = '#8f8a96'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
  B.forEach((b, k) => put(g, b.co, b.x, 1192, { sy: popU(lt, .1 + b.d, .55) }));
  // rubble strip on the page
  g.fillStyle = '#b5a088'; g.strokeStyle = BROWN; g.lineWidth = 4;
  for (let k = 0; k < 14; k++) { const x = 40 + k * 76, u = popU(lt, .4 + k * .02, .4); if (u < .05) continue; g.beginPath(); g.moveTo(x, 1206); g.lineTo(x + 20, 1206 - 26 * u); g.lineTo(x + 48, 1206 - 14 * u); g.lineTo(x + 60, 1206); g.closePath(); g.fill(); g.stroke(); }
  // the figure sits in front, hugging its knees, looking at the city
  const u = popU(lt, .2, .5), tA = wt(c, 'aku?', 0, .9), tG = wt(c, 'gaza?', 0, 3.2);
  if (u > .01) { g.save(); g.translate(250, 1300); g.scale(1, u); g.translate(-250, -1300);
    const p = person(g, 250, 1300, 330, { sit: true, dir: 1, col: '#3fa1de', lean: .28, nod: lt > tG - .2 ? .35 * eo(seg(lt, tG - .2, tG + .4)) : -.1 });
    g.restore();
    sayAt(g, c, 'b1', 'Kok aku?', tA - .1, 90, 600, 420, 160, { x: p.head[0] + 10, y: p.head[1] - 40 }, { size: 70 });
    sayAt(g, c, 'b2', 'Kok Gaza?', tG - .1, 480, 330, 470, 170, { x: 700, y: 700 }, { size: 74, color: '#a8281f' });
  }
}
