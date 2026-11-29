// Scene 5 (merged): the quill writes the book (tag "PENULIS"); a small figure climbs in with a huge red pencil and crosses out the
// lines (tag "editor?"); it tires ("letih"), a red knot of worry grows over its head ("resah"); on "biarin" it drops the pencil and
// sits, the red marks fade, the gold writing goes on, and the hadith card drops: HR. Muslim 2653.
import { book, quill, person, hang, board, wt, seg, eo, ss, clamp, lerp, popU, mulberry, RED, GOLD, BROWN, TITLE, BODY, LABEL, TAU } from './pp.js';

function pencil(g, x, y, ang, S = 1) {   // a big red pencil, tip at (x, y)
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(S, S); g.lineJoin = 'round';
  const body = new Path2D(); body.moveTo(0, 0); body.lineTo(-16, -40); body.lineTo(-16, -230); body.lineTo(16, -230); body.lineTo(16, -40); body.closePath();
  g.strokeStyle = '#fffdf7'; g.lineWidth = 18; g.stroke(body); g.fillStyle = RED; g.fill(body); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(body);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-16, -40); g.lineTo(16, -40); g.closePath(); g.fillStyle = '#f0c7a0'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, -15); g.lineTo(6, -15); g.closePath(); g.fillStyle = RED; g.fill();
  g.fillStyle = '#ffb3b3'; g.fillRect(-16, -250, 32, 22); g.strokeRect(-16, -250, 32, 22);
  g.restore();
}
function tag(g, c, id, text, t0, t1, x, y, w, h, col, o = {}) {
  const { lt, K } = c; if (lt < t0) return;
  const away = t1 ? eo(seg(lt, t1, t1 + .5)) : 0; if (away >= 1) return;
  g.save(); g.translate(0, -away * 700);
  const r = hang(g, lt, t0, x, y, w, h, (g, w, h) => board(g, w, h, o.fill || '#fffdf7'), { dir: o.dir || 1 });
  if (r) K.block(g, id, text, { x: x - w / 2 + 24, y: r.y0 + 14, w: w - 48, h: h - 28 }, { ...TITLE, size: o.size || 70, min: 34, color: col, align: 'center', valign: 'middle' });
  g.restore();
}
export default function (g, c) {
  const { K, lt, s } = c;
  const tPen = wt(c, 'penulis', 0, 1.2), tLalu = wt(c, 'lalu', 0, 3.4), tEd = wt(c, 'editornya,', 0, 5.2), tLet = wt(c, 'letih,', 0, 6.9),
    tRes = wt(c, 'meresahkan,', 0, 8.3), tBi = wt(c, 'biarin', 0, 10.1), tTer = wt(c, 'terbaik', 0, 13);
  const cx = 540, base = 1186;
  // red edits: from "editornya" to "biarin", one line every ~0.55 s; after "biarin" they fade away
  const nRed = clamp((lt - (tEd - .5)) / .55, 0, 11), fadeRed = 1 - ss(seg(lt, tBi + .2, tBi + 1.6));
  const red = []; for (let k = 0; k < 11; k++) red.push({ line: k, u: clamp(nRed - k), a: fadeRed });
  const write = lerp(.12, .55, clamp(lt / (tBi + .5))) + .35 * ss(seg(lt, tBi + .6, c.d));
  const b = book(g, cx, base, 880, 440, lt, { write, glow: .55 + .45 * (lt > tBi ? ss(seg(lt, tBi, tBi + 1)) : (1 - clamp(nRed / 6))), red });
  K.reg('book', '[book]', { x0: 100, y0: base - 460, x1: 950, y1: base });
  const writing = lt < tEd || lt > tBi + .6;
  if (b.pen && writing) quill(g, b.pen[0] + 4, b.pen[1] + Math.sin(lt * 9) * 6, -.55 + Math.sin(lt * 9) * .06, .95, 1);
  // the editor figure (walks in on "lalu", scribbles, tires, sits)
  if (lt > tLalu - .3) {
    const walk = eo(seg(lt, tLalu - .3, tLalu + .9)), x = lerp(-80, 210, walk), tired = eo(seg(lt, tLet - .2, tLet + .6)), quit = lt > tBi;
    const scrib = lt > tEd - .5 && !quit ? Math.sin(lt * 22) * (1 - .6 * tired) : 0;
    const sitU = quit ? eo(seg(lt, tBi, tBi + .6)) : 0;
    const armA = lerp(2.3, 1.2, tired) + scrib * .25;
    const p = person(g, x, 1300, 300, sitU > .5 ? { sit: true, dir: 1, col: RED, lean: .1, nod: -.1 } :
      { dir: 1, col: RED, lean: lerp(.0, .25, tired), nod: lerp(-.1, .45, tired), arms: [[armA, armA + .3], [-.2 + tired * .3, .1]],
        legs: walk < 1 ? [[Math.sin(lt * 10) * .35, .05], [-Math.sin(lt * 10) * .35, .05]] : undefined });
    if (!quit) pencil(g, p.hand[0] + 20, p.hand[1] - 10, .5 + scrib * .2 + tired * .5, .9);
    else { const fall = eo(seg(lt, tBi, tBi + .7)); pencil(g, lerp(p.hand[0] + 40, 420, fall), lerp(1100, 1290, fall), lerp(.8, 1.57, fall), .9); }
    // sweat drops while tired, a red tangle of worry on "meresahkan"
    if (tired > .2 && !quit) for (let k = 0; k < 3; k++) { const ph = (lt * 1.6 + k / 3) % 1; g.fillStyle = '#8fd3ff'; g.strokeStyle = BROWN; g.lineWidth = 3;
      g.beginPath(); g.arc(p.head[0] + 40 + k * 14, p.head[1] - 10 + ph * 70, 7, 0, TAU); g.fill(); g.stroke(); }
    const knot = eo(seg(lt, tRes - .3, tRes + .4)) * (1 - eo(seg(lt, tBi, tBi + .6)));
    if (knot > .02) { const R = mulberry(5); g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.lineCap = 'round'; g.globalAlpha = knot; g.beginPath();
      const kx = p.head[0] + 10, ky = p.head[1] - 110; g.moveTo(kx, ky);
      for (let i = 0; i < 60 * knot; i++) { const a = i * .9 + lt * 2, r = 30 + R() * 34; g.lineTo(kx + Math.cos(a) * r * 1.3, ky + Math.sin(a) * r * .8); } g.stroke(); g.restore(); }
  }
  // tags
  const tHad = tBi + .3;
  tag(g, c, 'tag-pen', s.tag1 || 'PENULIS', tPen - .2, tHad - .3, 760, 300, 380, 120, '#b07a1c', { size: 66 });
  tag(g, c, 'tag-ed', s.tag2 || 'editor?', tEd - .4, tHad - .3, 300, 330, 380, 120, RED, { dir: -1, size: 70 });
  tag(g, c, 'tag-let', 'letih…', tLet - .1, tHad - .3, 300, 480, 300, 110, BROWN, { dir: -1, size: 60, fill: '#fff1d6' });
  tag(g, c, 'tag-res', 'resah…', tRes - .1, tHad - .3, 770, 460, 300, 110, BROWN, { size: 60, fill: '#fff1d6' });
  // the hadith card
  const H = s.hadith; if (H) {
    const r = hang(g, lt, tHad, cx, 222, 900, 440, (g, w, h) => board(g, w, h, '#fffdf7'));
    if (r) {
      K.block(g, 'h-lab', 'Penulis terbaik', { x: cx - 410, y: r.y0 + 24, w: 820, h: 50 }, { ...LABEL, size: 34, align: 'center' });
      K.block(g, 'h-txt', `“${H.text}”`, { x: cx - 400, y: r.y0 + 80, w: 800, h: 270 }, { ...BODY, family: 'Fredoka', weight: 700, size: 52, min: 30, color: BROWN, align: 'center', valign: 'middle' });
      K.block(g, 'h-ref', '— ' + H.ref, { x: cx - 400, y: r.y0 + 360, w: 800, h: 56 }, { ...LABEL, size: 34, color: RED, align: 'center' });
      // "50.000" stamped in gold under the card on "terbaik"
    }
  }
}
