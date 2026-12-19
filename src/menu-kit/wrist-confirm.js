// @ts-check
import { part, text } from './bars.js';
import { rr } from './kit.js';
import { palette } from './palette.js';

const HEIGHT = 124, INSET = 24;
// Narrow footers span the canvas. Reserve the panel, glass rim and gap before dwell.
export const CONFIRM_CLEARANCE = HEIGHT + INSET + 12 + 12;

/** Display only: only the secondary wrist may activate the inset button. */
export function createWristConfirm(kit) {
  let panel, region;
  function remove() {
    if (panel) {
      panel.hidden = true;
      kit.remove(panel);
    }
    panel = region = null;
  }

  /** @param {{primary:'left'|'right', filled:boolean, bounds:{left:number,top:number,right:number,bottom:number}}} state */
  function update({ primary, filled, bounds }) {
    if (!filled || !bounds || !(bounds.right > bounds.left && bounds.bottom > bounds.top)) {
      if (panel) panel.hidden = true;
      return null;
    }
    const w = Math.min(240, (bounds.right - bounds.left) / 2);
    const h = Math.min(HEIGHT, (bounds.bottom - bounds.top) / 2);
    const pad = Math.min(16, h / 6, w / 6), inset = Math.min(INSET, h / 4);
    const x = primary === 'left' ? bounds.left + inset + w / 2 : bounds.right - inset - w / 2;
    const y = bounds.bottom - inset - h / 2;
    if (!panel || panel.removing || panel.alive === false || panel.w !== w || panel.h !== h) {
      remove();
      panel = part(kit, 'wrist-confirm', x, y, w, h, (g, W, H) => {
        rr(g, pad, pad, W - 2 * pad, H - 2 * pad, 14);
        g.fillStyle = palette.cta; g.fill();
        const size = kit.metrics.H2;
        text(g, 'Confirm', W / 2, H / 2 + size * .36, {
          size, align: 'center', color: palette.ctaText, max: W - 2 * pad - 12,
        });
      });
    } else if (panel.x !== x || panel.y !== y) {
      panel.x = x; panel.y = y;
      panel.base = kit.ctx.worldAt(x, y, panel.depth);
    }
    panel.hidden = false;
    const left = x - w / 2 + pad, bottom = y + h / 2 - pad;
    if (!region || region.side !== primary || region.left !== left || region.bottom !== bottom) {
      region = { side: primary, left, top: y - h / 2 + pad, right: x + w / 2 - pad, bottom };
    }
    return region;
  }
  return { update, remove, clearance: CONFIRM_CLEARANCE };
}
