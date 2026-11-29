// Scene 2: a faceless paper figure looks up; a paper balance tips more and more ("nggak adil"); a speech bubble, then a grey
// thought cloud with a storm cloud hanging over it ("su'uzan").
import { person, sayAt, hang, cutout, put, popU, wt, seg, eo, ss, clamp, lerp, BROWN, TITLE, TAU } from './pp.js';

function scale(g, x, base, tilt, u) {   // a paper balance: post, beam, two pans on strings
  if (u <= .01) return;
  g.save(); g.translate(x, base); g.scale(1, u); g.translate(-x, -base);
  const post = cutout('post', 60, 360, (q, w, h) => { q.beginPath(); q.roundRect(w * .3, 0, w * .4, h, 10); q.fillStyle = '#c98a4a'; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
    q.beginPath(); q.ellipse(w / 2, h - 6, w * .5, 14, 0, 0, TAU); q.fillStyle = '#8a5a31'; q.fill(); q.stroke(); }, 10);
  put(g, post, x, base);
  const top = base - 360, L = 210, a = tilt;
  const ends = [-1, 1].map(sd => [x + Math.cos(a) * L * sd, top + Math.sin(a) * L * sd]);
  g.lineCap = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 26; g.beginPath(); g.moveTo(ends[0][0], ends[0][1]); g.lineTo(ends[1][0], ends[1][1]); g.stroke();
  g.strokeStyle = BROWN; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.stroke();
  ends.forEach(([ex, ey], k) => {
    g.strokeStyle = BROWN; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 60, ey + 150); g.moveTo(ex, ey); g.lineTo(ex + 60, ey + 150); g.stroke();
    g.beginPath(); g.moveTo(ex - 80, ey + 150); g.quadraticCurveTo(ex, ey + 205, ex + 80, ey + 150); g.closePath(); g.fillStyle = '#fffdf7'; g.lineWidth = 16; g.strokeStyle = '#fffdf7'; g.stroke();
    g.fillStyle = '#f2b234'; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke();
    if (k === 1) { g.beginPath(); g.ellipse(ex, ey + 130, 44, 30, 0, 0, TAU); g.fillStyle = '#7a6a5a'; g.fill(); g.stroke(); }   // the heavy side: a stone
    else { g.beginPath(); g.arc(ex, ey + 140, 14, 0, TAU); g.fillStyle = '#e8413a'; g.fill(); g.stroke(); }                     // the light side: a small heart
  });
  g.beginPath(); g.arc(x, top, 16, 0, TAU); g.fillStyle = '#ffd23f'; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke();
  g.restore();
}

export default function (g, c) {
  const { lt } = c, tA = wt(c, 'adil', 0, 1.3), tS = wt(c, "su'uzan", 0, 3.8);
  // balance tips as the doubt grows
  const tilt = .08 + .3 * eo(seg(lt, tA - .3, tA + .6)) + .12 * eo(seg(lt, tS - .2, tS + .8)) + Math.sin(lt * 2.2) * .02;
  scale(g, 770, 1186, tilt, popU(lt, .15, .55));
  // the figure looks up at the sky, one hand raised (asking)
  const u = popU(lt, .05, .5);
  if (u > .01) { g.save(); g.translate(300, 1186); g.scale(1, u); g.translate(-300, -1186);
    const raise = eo(seg(lt, tA - .4, tA));
    const p = person(g, 300, 1186, 400, { dir: 1, col: '#3fa1de', lean: -.08, nod: -.25, arms: [[lerp(.2, 1.15, raise), lerp(.1, 2.5, raise)], [lerp(-.2, -1.15, raise), lerp(-.05, -2.5, raise)]] });
    g.restore();
    sayAt(g, c, 'b1', 'Allah nggak adil?', tA - .15, 390, 270, 560, 170, { x: p.head[0] + 70, y: p.head[1] - 50 }, { size: 62 });
    // the storm cloud and the grey thought (su'uzan)
    const cl = hang(g, lt, tS - .5, 280, 470, 380, 190, (g, w, h) => {
      const L = [[-110, 110, 70], [-30, 80, 95], [70, 100, 80], [130, 130, 55]];
      for (const [grow, col] of [[14, '#fffdf7'], [5, BROWN], [0, '#6f6a7e']]) { g.fillStyle = col; g.beginPath(); for (const [dx, dy, r] of L) { g.moveTo(dx + r + grow, dy); g.arc(dx, dy, r + grow, 0, TAU); } g.fill('nonzero'); }
      g.strokeStyle = 'rgba(120,150,200,.9)'; g.lineWidth = 5; g.lineCap = 'round';
      for (let k = 0; k < 7; k++) { const x = -150 + k * 48, y0 = 180 + ((lt * 260 + k * 47) % 90); g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 10, y0 + 30); g.stroke(); }
    }, { dir: -1 });
    sayAt(g, c, 'b2', "Su'uzan…", tS, 520, 540, 420, 170, { x: p.head[0] + 60, y: p.head[1] - 20 }, { thought: true, fill: '#e9e4ef', size: 60, color: '#4a3f5a' });
  }
}
