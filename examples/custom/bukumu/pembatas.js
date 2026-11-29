// Scene 6: the reader. The book stands with a ribbon in the middle, the right page still blank; a figure sits reading in front;
// a progress board fills to its mark and stops ("belum selesai"); on "menghakimi" a gavel appears under a red no-sign; on "tunggu"
// the big sign drops: "Tunggu selesai dulu".
import { book, person, gavel, hang, board, wt, seg, eo, ss, clamp, lerp, popU, RED, BROWN, GOLD, TITLE, BODY, LABEL, GRAIN, TAU } from './pp.js';

export default function (g, c) {
  const { K, lt, s } = c, prog = s.progress ?? .31;
  const tBuku = wt(c, 'bukunya', 0, 1.8), tHak = wt(c, 'menghakimi,', 0, 4.6), tTung = wt(c, 'tunggu', 0, 6.6);
  const b = book(g, 540, 1186, 860, 430, lt, { write: .57, glow: .5, ribbon: true });
  K.reg('book', '[book]', { x0: 110, y0: 1186 - 450, x1: 950, y1: 1186 });
  // reader sitting in front-left, nodding slowly as it reads
  const u = popU(lt, .1, .5);
  if (u > .01) { g.save(); g.translate(170, 1300); g.scale(1, u); g.translate(-170, -1300);
    person(g, 170, 1300, 290, { sit: true, dir: 1, col: '#4fae4c', lean: .2, nod: .15 + Math.sin(lt * 1.3) * .05, arms: [[1.3, 2.4], [1.2, 2.3]] }); g.restore(); }
  // progress board
  const r = hang(g, lt, .25, 540, 222, 820, 190, (g, w, h) => board(g, w, h));
  if (r) {
    K.block(g, 'p-lab', 'Yang sudah kita baca', { x: 160, y: r.y0 + 20, w: 760, h: 50 }, { ...LABEL, size: 34, align: 'center' });
    const f = ss(seg(lt, tBuku - .4, tBuku + 1.2)) * prog, bx = 170, by = r.y0 + 88, bw = 620, bh = 56;
    g.save(); g.lineJoin = 'round'; g.fillStyle = '#efe4cc'; g.beginPath(); g.roundRect(bx, by, bw, bh, 28); g.fill(); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke();
    g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, 28); g.clip(); g.fillStyle = GOLD; g.fillRect(bx, by, bw * f, bh);
    g.globalAlpha = .4; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(bx, by, bw, bh); g.restore(); g.restore();
    // the dashed rest = the unread pages
    g.save(); g.setLineDash([10, 12]); g.strokeStyle = 'rgba(58,42,36,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx + bw * f + 12, by + bh / 2); g.lineTo(bx + bw - 20, by + bh / 2); g.stroke(); g.restore();
    K.block(g, 'p-num', `${Math.round(f * 100)}%`, { x: bx + bw + 6, y: by - 6, w: 120, h: bh + 12 }, { ...TITLE, size: 56, min: 30, color: RED, align: 'center', valign: 'middle' });
  }
  // gavel under a red no-sign ("jangan menghakimi")
  const gu = popU(lt, tHak - .3, .45);
  if (gu > .02) { const x = 850, y = 560; g.save(); g.translate(x, y); g.scale(gu, gu); g.translate(-x, -y);
    g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(x, y, 112, 0, TAU); g.fill(); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke();
    gavel(g, x, y, .2, .75);
    g.strokeStyle = RED; g.lineWidth = 16; g.beginPath(); g.arc(x, y, 92, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x - 65, y - 65); g.lineTo(x + 65, y + 65); g.stroke();
    g.restore(); }
  // the big sign
  const r2 = hang(g, lt, tTung - .25, 420, 440, 620, 230, (g, w, h) => board(g, w, h, '#fff1d6'), { dir: -1 });
  if (r2) K.block(g, 'big', s.headline || '', { x: 140, y: r2.y0 + 20, w: 560, h: 190 }, { ...TITLE, size: 92, min: 40, color: RED, align: 'center', valign: 'middle' });
}
