// Scene 1 (hook / thumbnail) and the last scene: the book of life stands open on the pop-up page, a quill keeps writing it.
// Hook: everything is already standing at frame 0 (cover-ready), the quill is mid-line; on "menghakimi" a judge's gavel knocks the page.
// "akhir": the sign drops again, the book closes with its ribbon still out (unfinished), a CTA tag drops.
import { book, quill, gavel, hang, board, wt, seg, eo, ss, clamp, lerp, RED, BROWN, TITLE, BODY, LABEL } from './pp.js';

export default function (g, c) {
  const { K, lt, s } = c, end = s.phase === 'akhir', cx = 540;
  const [l1, l2] = (s.headline || '').split('|');
  // --- the book: writing goes on; in the last scene it closes
  const close = end ? ss(seg(lt, .15, .95)) : 0;
  const write = end ? .86 : lerp(.42, .7, clamp(lt / c.d));
  const knock = end ? -1 : wt(c, 'menghakimi', 0, 3.6);
  const hit = knock > 0 ? Math.max(0, Math.sin(seg(lt, knock, knock + .5) * Math.PI * 2)) * (lt > knock && lt < knock + .5 ? 1 : 0) : 0;
  g.save(); g.translate(0, hit * 6);
  const b = book(g, cx, 1186, 860, 450, lt, { write, glow: .9 + .1 * Math.sin(lt * 3), open: 1 - close, ribbon: end });
  g.restore();
  if (b.pen && close < .1) { const bob = Math.sin(lt * 9) * 6; quill(g, b.pen[0] + 4, b.pen[1] + bob, -.55 + Math.sin(lt * 9) * .06, .95, 1); }
  K.reg('book', '[book]', { x0: lerp(100, cx, close), y0: 1186 - 470, x1: 950, y1: 1186 });
  // --- the gavel swings down on "menghakimi" (hook only)
  if (!end && knock > 0 && lt > knock - .35 && lt < knock + 1.4) {
    const u = seg(lt, knock - .35, knock), up = seg(lt, knock + .15, knock + .5), down = seg(lt, knock + .5, knock + .75);
    const ang = lerp(-1.1, .15, eo(u)) - .8 * Math.sin(up * Math.PI) + .0 * down, fade = 1 - seg(lt, knock + 1.1, knock + 1.4);
    g.save(); g.globalAlpha = fade; gavel(g, 800, 880, ang, 1.15);
    if (lt > knock && lt < knock + .45) { const r = (lt - knock) * 500; g.strokeStyle = RED; g.lineWidth = 6; g.lineCap = 'round';
      for (let k = 0; k < 7; k++) { const a = -Math.PI * (.1 + k * .13); g.beginPath(); g.moveTo(760 + Math.cos(a) * r * .5, 960 + Math.sin(a) * r * .5); g.lineTo(760 + Math.cos(a) * r, 960 + Math.sin(a) * r); g.stroke(); } }
    g.restore();
  }
  // --- the title sign (hook: already hanging at frame 0)
  const t0 = end ? .05 : -5, sh = 410;
  const r = hang(g, lt, t0, cx, 222, 900, sh, (g, w, h) => board(g, w, h));
  if (r) {
    K.block(g, 'title1', (l1 || '').toUpperCase(), { x: cx - 410, y: r.y0 + 34, w: 820, h: 120 }, { ...TITLE, size: 128, min: 60, align: 'center', valign: 'middle' });
    K.block(g, 'title2', (l2 || '').toUpperCase(), { x: cx - 410, y: r.y0 + 150, w: 820, h: 130 }, { ...TITLE, size: 120, min: 56, color: RED, align: 'center', valign: 'middle' });
    if (s.sub) K.block(g, 'sub', s.sub, { x: cx - 400, y: r.y0 + 296, w: 800, h: 80 }, { ...BODY, size: 46, min: 30, align: 'center', valign: 'middle',
      alpha: end ? eo(seg(lt, .5, .9)) : 1 });
  }
  // --- call to action tag (last scene)
  if (end && s.cta) {
    const rr = hang(g, lt, .2, 300, 700, 400, 300, (g, w, h) => board(g, w, h, '#fff1d6'), { dir: -1 });
    if (rr) { K.block(g, 'cta-l', 'KIRIM KE', { x: rr.x0 + 30, y: rr.y0 + 26, w: 340, h: 50 }, { ...LABEL, size: 34, align: 'center' });
      K.block(g, 'cta', s.cta.replace(/^Kirim ke /i, ''), { x: rr.x0 + 30, y: rr.y0 + 80, w: 340, h: 190 }, { ...TITLE, size: 54, min: 30, color: BROWN, align: 'center', valign: 'middle' }); }
  }
}
