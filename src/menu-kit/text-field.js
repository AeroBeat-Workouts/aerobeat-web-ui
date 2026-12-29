// @ts-check
// Shared single-line text field face: the Search field look (rounded rowFill, muted or
// highlight outline, value or placeholder, caret and selection while focused). Search,
// Weight and the YouTube link field paint with this so every typed input reads as a field.
import { rr, glyph } from './kit.js';
import { palette } from './palette.js';
import { text, clipped } from './bars.js';
import { strokeWidth } from './metrics.js';
import { drawTextSelection, textCaret } from './text-entry.js';

/**
 * Paint a text field into a W×H box at the current origin. Call from the item's draw.
 * @param {CanvasRenderingContext2D} g
 * @param {number} W @param {number} H
 * @param {object} item The kit item being painted (selection and caret placement need it).
 * @param {{value?:string|null, placeholder?:string, focused?:boolean, icon?:string|null, suffix?:string|null,
 *   size?:number, metrics?:object, from?:number, radius?:number}} options
 *   icon draws a leading glyph (Search uses 'search'); suffix is muted text at the right end (a unit
 *   such as 'kg'); from leaves presses left of it alone.
 * @returns {number} Painted text width.
 */
export function paintTextField(g, W, H, item, { value, placeholder = '', focused = false, icon = null, suffix = null, size, metrics, from = 0, radius = 18 } = {}) {
  const q = value ?? '', textSize = size ?? Math.max(32, /** @type {any} */ (metrics)?.TEXT_MIN ?? 18);
  const stroke = n => strokeWidth(n, metrics);
  rr(g, 1, 1, W - 2, H - 2, radius); g.fillStyle = palette.rowFill; g.fill();
  g.strokeStyle = focused ? palette.highlight : palette.mutedText; g.lineWidth = stroke(2); g.stroke();
  const left = icon ? 60 : 24;
  if (icon) glyph(g, icon, 32, H / 2, 11, palette.mutedText);
  const unit = suffix ? text(g, suffix, W - 24, H / 2 + textSize * .36, { size: textSize, weight: 400, color: palette.mutedText, align: 'right' }) + 16 : 0;
  const right = (icon ? 80 : 48) + unit;
  const shown = q ? clipped(g, q, W - left - 24, textSize) : placeholder;
  const painted = { value: q, shown, x: left, y: H / 2, size: textSize, width: W - right, from };
  const selected = focused && drawTextSelection(g, item, painted);
  const tw = text(g, shown, left, H / 2 + textSize * .36, { size: textSize, weight: q ? 700 : 400, color: q ? palette.text : palette.mutedText, max: W - right });
  if (focused && !selected) { g.fillStyle = palette.highlight; g.fillRect(left + 2 + (q ? textCaret(g, painted)?.x ?? tw : 0), H / 2 - 16, 2, 32); }
  return tw;
}
