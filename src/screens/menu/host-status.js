// @ts-check
// Shared private native host-copy band. No status is inferred from actions.
import { part, T, textFont, palette, scrollMotion, homeV2Chevron } from '../../menu-kit/index.js';

/** Missing/null/empty copy preserves the owner's original layout. */
export const hasHostStatus = model => Boolean(model.error || model.message);

/** One fixed text texture, native side paging arrows, no body-length allocation.
 * Both copies remain available; error precedes message and uses the error token.
 * The owner supplies its existing motion/cleanup sets and stages content changes.
 */
export function hostStatus({ kit, menu }, { id, model, x, top, w, h, panel, motions, moving, alive }) {
  const m = kit.metrics, size = m.BODY, lineH = size * 1.32;
  const textW = w - 2 * (m.TARGET_MIN + m.TARGET_GAP);
  if (textW <= size || h < lineH + 8) throw new RangeError('Host status cannot retain native text/target floors');
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = textFont({ size, weight: 400 });
  const lines = [];
  for (const [value, error] of [[model.error, true], [model.message, false]]) {
    if (!value) continue;
    for (const paragraph of value.split(/\r\n|\r|\n/)) {
      let rest = Array.from(paragraph);
      if (!rest.length) lines.push({ text: '', error });
      while (rest.length) {
        let end = 0, space = 0;
        while (end < rest.length && measure.measureText(rest.slice(0, end + 1).join('')).width <= textW) {
          if (/\s/u.test(rest[end])) space = end + 1;
          end++;
        }
        if (!end) throw new RangeError('Host status glyph cannot fit at the native font floor');
        if (end < rest.length && space) end = space;
        lines.push({ text: rest.slice(0, end).join(''), error }); rest = rest.slice(end);
      }
    }
  }
  const visible = Math.max(1, Math.floor((h - 8) / lineH)), limit = Math.max(0, lines.length - visible);
  let first = 0;
  const viewport = { x: x - textW / 2, y: top, w: textW, h };
  const copy = part(kit, id, x, top + h / 2, textW, h, g => {
    // Paging is line-based; a partial native tween never chops a glyph.
    const start = Math.floor(first);
    lines.slice(start, start + visible).forEach((line, i) => T(g, line.text, 0, 4 + size * .95 + i * lineH,
      { size, weight: 400, color: line.error ? palette.error : palette.text, max: textW }));
  }, undefined, { kind: 'plate', noMat: true, depth: 1.72 });
  copy.panel = panel; copy.scrollViewports = [viewport];
  const motion = scrollMotion(menu, 0, limit, () => {}, value => {
    if (Math.floor(value) !== Math.floor(first)) { first = value; copy.redraw(); }
  }, motions, panel, { axis: 'y', viewports: [viewport], pixelsPerUnit: lineH, owner: panel, depth: 1.72 });
  if (limit > 0) {
    const dx = w / 2 - m.TARGET_MIN / 2;
    motion.arrows = ['up', 'down'].map((direction, i) => {
      const it = homeV2Chevron({ kit, menu }, `${id}-${direction}`, x + (i ? dx : -dx), top + h / 2, direction, false,
        () => { if (alive()) motion.move(i ? 1 : -1); });
      it.panel = panel; moving.add(it); return it;
    });
  }
  motion.reset(0);
  return copy;
}
