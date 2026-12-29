// @ts-check
// Shared stat tile painter: the Home left panel's LEVEL/POINTS/TIME/CALORIES look,
// also used by Account > Your progress. A small muted label over a large value.
// Unknown values (null, negative or non-finite) paint an em dash, never a zero.
import { text, palette, FONT } from '../../menu-kit/index.js';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
/** 1400000 → "1.4m". */
export const compactStat = n => compact.format(n).toLowerCase();
/** Minutes → "4h:29m". */
export function workoutTime(value) {
  const minutes = Math.round(value);
  return `${Math.floor(minutes / 60)}h:${String(minutes % 60).padStart(2, '0')}m`;
}
/** 5123.75 → "5,124". */
export const wholeNumber = n => Math.round(n).toLocaleString('en-US');

/** The display string for one tile value; '—' when unknown. A non-empty string is a host label shown as is. */
export function statDisplay(value, format = compactStat) {
  if (typeof value === 'string') return value || '—';
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? format(value) : '—';
}

/**
 * Largest bold size from preferred down to TEXT_MIN whose width fits maxW.
 * @param {(label:string,size:number)=>number} widthOf Bold text width at a size.
 */
export function statValueSize(widthOf, label, maxW, preferred, min) {
  for (let size = preferred; size > min; size--) if (widthOf(label, size) <= maxW) return size;
  return min;
}

/**
 * Paint one stat tile into a w×h box at the current origin.
 * @param {CanvasRenderingContext2D} g
 * @param {number} w @param {number} h
 * @param {{TEXT_MIN:number,H2:number}} m Active menu metrics.
 * @param {string} label Upper-case label, e.g. 'TIME'.
 * @param {number|string|null|undefined} value Raw value or a host label; unknown paints '—'.
 * @param {{format?:(n:number)=>string,widthOf?:(label:string,size:number)=>number}} [options]
 *   widthOf measures bold text (defaults to measuring on g).
 */
/**
 * A tile label as one line, or two balanced lines when it is wider than maxW (bfbg.47
 * 'RECOMMENDED DIFFICULTY' on a phone). Short labels such as Home's stay on one line.
 * @param {(label:string,size:number)=>number} widthOf
 */
export function statLabelLines(widthOf, label, maxW, size) {
  if (widthOf(label, size) <= maxW || !label.includes(' ')) return [label];
  const words = label.split(' ');
  let best = [label], worst = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')], wide = Math.max(...lines.map(l => widthOf(l, size)));
    if (wide < worst) { worst = wide; best = lines; }
  }
  return best;
}

export function paintStatTile(g, w, h, m, label, value, { format = compactStat, widthOf } = {}) {
  const max = w - 12, display = statDisplay(value, format);
  const measure = widthOf ?? ((s, size) => { const font = g.font; g.font = `700 ${size}px ${FONT}`; const width = g.measureText(s).width; g.font = font; return width; });
  const lines = statLabelLines(measure, label, max, m.TEXT_MIN);
  if (lines.length === 1) text(g, label, w / 2, h * .32, { size: m.TEXT_MIN, color: palette.mutedText, align: 'center', max });
  else lines.forEach((line, i) => text(g, line, w / 2, h * .32 + (i - 0.5) * m.TEXT_MIN * 1.1 - m.TEXT_MIN * 0.2, { size: m.TEXT_MIN, color: palette.mutedText, align: 'center', max }));
  text(g, display, w / 2, h * .78, { size: statValueSize(measure, display, max, m.H2, m.TEXT_MIN), align: 'center', max });
}
