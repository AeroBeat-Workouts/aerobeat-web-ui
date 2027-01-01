// @ts-check
import { C, T, rr, part, palette, strokeWidth } from '../../menu-kit/index.js';

function constructionHat(g, cx, cy, size) {
  g.save(); g.translate(cx, cy); g.scale(size / 100, size / 100);
  g.fillStyle = C.sun; g.strokeStyle = C.ink; g.lineWidth = strokeWidth(3);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-42, 18); g.lineTo(-42, 7);
  g.bezierCurveTo(-42, -18, -25, -36, 0, -36);
  g.bezierCurveTo(25, -36, 42, -18, 42, 7);
  g.lineTo(42, 18); g.closePath(); g.fill(); g.stroke();
  rr(g, -8, -42, 16, 57, 5); g.fill(); g.stroke();
  rr(g, -52, 13, 104, 17, 7); g.fill(); g.stroke();
  g.restore();
}

/** Shared placeholder body. Navigation stays with the host.
 * @param {{kit:any, menu?:object}} context
 * @param {{model?:{name?:string,title?:string,message?:string,x?:number,y?:number,w?:number,h?:number}, actions?:object}} options
 */
export function createComingSoonScreen({ kit }, { model = {} } = {}) {
  const L = kit.layout, c = L.centre, { id, H2, BODY, phonePortrait } = kit.metrics;
  const { name = 'coming-soon', x = c.x } = model;
  const phoneLobby = phonePortrait && name === 'v2-lobby';
  const { w = id === 'mobile' && !phoneLobby ? 600 : c.w,
    h = phoneLobby ? L.bottom - L.inset - c.top : c.h,
    y = phoneLobby ? c.top + h / 2 : c.y } = model;
  let removed = false;
  const panel = part(kit, `${name}-panel`, x, y, w, h, (g, W, H) => {
    const { title = 'Lobby', message = 'Something new is on the way.' } = model;
    T(g, title, W / 2, H * 0.15, { size: H2, align: 'center', color: palette.text, max: W - 80 });
    constructionHat(g, W / 2, H * 0.41, Math.min(130, W * 0.22, H * 0.32));
    T(g, 'COMING SOON', W / 2, H * 0.72, { size: BODY, align: 'center', color: palette.highlightText, max: W - 80 });
    T(g, message, W / 2, H * 0.85, { size: 30, weight: 400, color: palette.mutedText, align: 'center', max: W - 80 });
  });
  const parts = [panel];
  return {
    parts,
    reveal(options) { if (!removed) kit.reveal(parts, options); },
    update(next) { if (!removed) { model = next; panel.redraw(); } },
    remove() { if (!removed) { removed = true; kit.remove(panel); } }
  };
}
