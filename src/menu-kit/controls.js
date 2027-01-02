// @ts-check
// Reusable Home-v2 controls, built entirely from the owning kit's native parts.
import { FONT, T, rr, glyph, wrapLines } from './kit.js';
import { palette, fillPanel } from './palette.js';
import { TEXT_MIN, BODY, menuMetrics, strokeWidth } from './metrics.js';
const metricsFor = kit => kit.metrics ?? menuMetrics(kit.menu);

const PAD = 24;
const fontSize = (size, metrics) => Math.max(metrics?.TEXT_MIN ?? TEXT_MIN, size);
const fraction = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

/** Sync a control's own disabled state without allocating another input target. */
function sync(it, disabled) {
  const changed = it.disabled !== Boolean(disabled);
  it.disabled = Boolean(disabled);
  if (it.syncTargetDisabled) it.syncTargetDisabled();
  else if (changed && it.target) {
    it.target.disabled = it.disabled || Boolean(it.hidden || it.removing || it.alive === false);
    if (it.target.disabled) { it.target.hover = false; it.target.arm = 0; }
  }
}
function plate(kit, options) {
  const it = kit.add({ kind: 'plate', noMat: true, depth: 1.69, ...options });
  sync(it, options.disabled);
  return it;
}
function rowPaint(g, W, H, { label, icon, selected, primary, danger, labelSize = BODY }, metrics) {
  rr(g, 0, 0, W, H, 16); g.fillStyle = primary ? palette.cta : danger ? palette.error : palette.rowFill; g.fill();
  if (selected) { const line = strokeWidth(3, metrics); rr(g, line / 2, line / 2, W - line, H - line, 13); g.strokeStyle = palette.highlight; g.lineWidth = line; g.stroke(); }
  const ink = primary ? palette.ctaText : danger ? palette.panelFill : selected ? palette.highlight : palette.text;
  const size = fontSize(labelSize, metrics), left = icon ? 76 : PAD;
  if (icon) glyph(g, icon, 38, H / 2, 11, ink);
  T(g, label, left, H / 2 + size * .36, { size, max: W - left - PAD, color: selected && !primary && !danger ? palette.highlightText : ink });
}

/** Native modal rows. x/y are the panel centre; w includes 24px padding.
 * keepTargets contains native target IDs (for example, the footer's More anchor).
 * Selection closes/restores input before calling onSelect(key). No backdrop or input loop.
 * message (optional) is wrapped body copy above the rows, as in a confirmation; a row with
 * danger: true paints in the error colour (a destructive choice such as Remove).
 * An array message wraps each entry as its own paragraph; title (optional) is one H3 line above it.
 * top or bottom (optional) anchor that panel edge instead of centring on y.
 */
export function modalPopup(ctx, { name = 'modal', x = 800, y = 523, w = 380, top, bottom, title = null,
  rows = [], selected, labelSize, frontFacing = false, keepTargets = [], columns = 1, message = null, contentHeight = 0, onSelect, onClose } = {}) {
  const { kit, menu = kit.menu } = ctx;
  const metrics = metricsFor(kit), { TARGET_MIN, TARGET_GAP } = metrics;
  labelSize ??= metrics.H3;
  const muted = menu.hands.targets.filter(target => !keepTargets.includes(target.name))
    .map(target => ({ target, owner: [...kit.items].find(part => part.target === target || part.id === target.name), disabled: target.disabled }));
  for (const row of muted) {
    const { target, owner } = row;
    row.externalMute = Boolean(target.disabled && owner && !owner.disabled && !owner.hidden && !owner.removing && !owner.nativeTargetMutes);
    if (owner?.syncTargetDisabled) { owner.nativeTargetMutes++; owner.syncTargetDisabled(); }
    else target.disabled = true;
    target.hover = false; target.arm = 0;
  }
  const width = Math.max(TARGET_MIN + PAD * 2, w);
  const lines = Math.ceil(rows.length / columns), cell = (width - PAD * 2 - (columns - 1) * TARGET_GAP) / columns;
  const measure = (message || title) ? document.createElement('canvas').getContext('2d') : null;
  const copy = (Array.isArray(message) ? message : message ? [message] : []).filter(Boolean)
    .flatMap(paragraph => wrapLines(measure, paragraph, width - PAD * 2, { size: metrics.BODY, weight: 400 }));
  const titleH = title ? metrics.H3 * 1.32 : 0;
  const copyH = copy.length || title ? titleH + copy.length * metrics.BODY * 1.32 + PAD : 0;
  const h = PAD * 2 + contentHeight + copyH + lines * TARGET_MIN + Math.max(0, lines - 1) * TARGET_GAP;
  y = Number.isFinite(top) ? top + h / 2 : Number.isFinite(bottom) ? bottom - h / 2 : y;
  let open = true;
  const panel = kit.add({ kind: 'panel', name, x, y, w: width, h, depth: 1.3, order: 480, overlay: true, frontFacing,
    draw: (g, W, H) => {
      fillPanel(g, W, H);
      if (title) T(g, title, PAD, PAD + metrics.H3 * .95, { size: metrics.H3, color: palette.text, max: W - PAD * 2 });
      copy.forEach((line, i) => T(g, line, PAD, PAD + titleH + metrics.BODY * .95 + i * metrics.BODY * 1.32, { size: metrics.BODY, weight: 400, color: palette.text, max: W - PAD * 2 }));
    } });
  const parts = [panel, ...rows.map((row, i) => plate(kit, {
    name: row.name ?? `${name}-${row.key}`, x: x + (i % columns - (columns - 1) / 2) * (cell + TARGET_GAP),
    y: y - h / 2 + PAD + copyH + TARGET_MIN / 2 + Math.floor(i / columns) * (TARGET_MIN + TARGET_GAP),
    w: cell, h: TARGET_MIN, depth: 1.25, order: 490, panel, overlay: true, locked: row.locked, disabled: row.disabled,
    draw: (g, W, H) => rowPaint(g, W, H, { ...row, selected: row.key === selected, labelSize }, metrics),
    onSelect: (part, input) => { if (!open) return; close(); onSelect?.(row.key, part, input); },
  }))];
  let unregister = () => {};
  function close() {
    if (!open) return;
    open = false;
    unregister();
    for (const part of parts) { sync(part, true); kit.remove(part); }
    for (const { target, owner, disabled, externalMute } of muted) {
      if (owner?.syncTargetDisabled) {
        owner.nativeTargetMutes--;
        if (menu.hands.targets.includes(target)) {
          owner.syncTargetDisabled();
          if (externalMute) target.disabled = true;
        }
      } else if (menu.hands.targets.includes(target)) {
        target.disabled = Boolean(disabled || (owner && (!kit.items.has(owner) || !owner.alive || owner.disabled || owner.hidden || owner.removing)));
      }
    }
    onClose?.();
  }
  unregister = kit.onDispose(close);
  kit.reveal(parts, { delay: 0, stagger: 0 });
  return { parts, close, isOpen: () => open };
}

/** Label-measured action row, like Between's Retry / Skip song / Exit workout.
 * w is an optional available width. All labels share the largest fitting font >=25px.
 * Geometry is fixed on construction; update patches existing keys without reallocating targets.
 */
export function buttonRow({ kit }, { name = 'buttons', x = 800, y = 500, w = Infinity,
  rows = [], labelSize, onSelect } = {}) {
  const metrics = metricsFor(kit), { TEXT_MIN, TARGET_MIN, TARGET_GAP } = metrics;
  labelSize ??= metrics.BODY;
  const state = rows.map(row => ({ ...row }));
  const g = document.createElement('canvas').getContext('2d');
  const widthFor = (row, size) => {
    g.font = `700 ${size}px ${FONT}`;
    return Math.max(TARGET_MIN, Math.ceil(g.measureText(row.label).width) + (row.icon ? 76 : PAD) + PAD);
  };
  let size = fontSize(labelSize, metrics);
  while (size > TEXT_MIN && state.reduce((sum, row) => sum + widthFor(row, size), 0) + Math.max(0, state.length - 1) * TARGET_GAP > w) size--;
  const widths = state.map(row => widthFor(row, size));
  const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, state.length - 1) * TARGET_GAP;
  let left = x - total / 2;
  const parts = state.map((row, i) => {
    const cx = left + widths[i] / 2; left += widths[i] + TARGET_GAP;
    return plate(kit, { name: `${name}-${row.key}`, x: cx, y, w: widths[i], h: TARGET_MIN, disabled: row.disabled,
      draw: (g, W, H) => rowPaint(g, W, H, { ...row, labelSize: size }, metrics),
      onSelect: () => { if (!row.disabled) onSelect?.(row.key); } });
  });
  return { parts, labelSize: size, update(patches) {
    state.forEach((row, i) => {
      const patch = patches.find(value => value.key === row.key);
      if (!patch || !parts[i].alive || parts[i].removing) return;
      Object.assign(row, patch); sync(parts[i], row.disabled); parts[i].redraw();
    });
  } };
}

/** Full-row checkbox used for the upload rights acknowledgement. Host owns persistence. */
export function checkbox({ kit }, { name = 'checkbox', x = 800, y = 500, w = 712,
  label = '', checked = false, disabled = false, labelSize, onChange } = {}) {
  const metrics = metricsFor(kit), { TARGET_MIN } = metrics;
  labelSize ??= metrics.BODY;
  const state = { label, checked, disabled };
  const part = plate(kit, { name, x, y, w: Math.max(TARGET_MIN, w), h: TARGET_MIN, disabled,
    draw: (g, W, H) => {
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
      rr(g, 20, H / 2 - 18, 36, 36, 8); g.strokeStyle = state.checked ? palette.highlight : palette.text; g.lineWidth = strokeWidth(3, metrics); g.stroke();
      if (state.checked) glyph(g, 'check', 38, H / 2, 11, palette.highlight);
      const size = fontSize(labelSize, metrics);
      T(g, state.label, 76, H / 2 + size * .36, { size, max: W - 96, color: palette.text });
    },
    onSelect: () => { if (state.disabled) return; state.checked = !state.checked; part.redraw(); onChange?.(state.checked); },
  });
  return { parts: [part], part, update(patch) {
    if (!part.alive || part.removing) return;
    Object.assign(state, patch); sync(part, state.disabled); part.redraw();
  } };
}

/** Host-driven upload/Between status with percentage, track and hint. No simulated timer. */
export function progressBar({ kit }, { name = 'progress', x = 800, y = 500, w = 850,
  value = 0, label = '', hint = '', error = false, labelSize } = {}) {
  const metrics = metricsFor(kit), { TEXT_MIN, TARGET_MIN } = metrics;
  labelSize ??= metrics.BODY;
  const state = { value: fraction(value), label, hint, error };
  const part = plate(kit, { name, x, y, w: Math.max(TARGET_MIN, w), h: 130,
    draw: (g, W) => {
      const size = fontSize(labelSize, metrics);
      T(g, state.label, 20, 43, { size, max: W - 190, color: state.error ? palette.error : palette.text });
      T(g, `${Math.round(state.value * 100)}%`, W - 20, 43, { size, align: 'right', max: 120, color: state.error ? palette.mutedText : palette.highlightText });
      rr(g, 20, 64, W - 40, 16, 8); g.fillStyle = palette.progressTrack; g.fill();
      if (state.value > 0) { rr(g, 20, 64, Math.max(16, (W - 40) * state.value), 16, 8); g.fillStyle = state.error ? palette.disabled : palette.highlight; g.fill(); }
      T(g, state.hint, 20, 118, { size: TEXT_MIN, weight: 400, max: W - 40, color: palette.mutedText });
    },
  });
  return { parts: [part], part, update(patch) {
    if (!part.alive || part.removing) return;
    Object.assign(state, patch); state.value = fraction(state.value); part.redraw();
  } };
}

/** Fixed native row slots with a centred Up/Down pair beneath the list.
 * y is the first row centre. Both arrows stay below the final allocated row,
 * never beside or above the list. Paging changes copy/state in place; no duplicate scrolling tween.
 */
export function arrowScrollList({ kit }, { name = 'list', x = 800, y = 350, w = 312,
  rows = [], visibleRows = 3, offset = 0, selected, disabled = false, labelSize, onSelect, onMove } = {}) {
  const metrics = metricsFor(kit), { TARGET_MIN, TARGET_GAP } = metrics;
  labelSize ??= metrics.BODY;
  const count = Math.max(1, Math.floor(visibleRows));
  const state = { rows, offset, selected, disabled };
  const limit = () => Math.max(0, state.rows.length - count);
  const bound = () => { state.offset = Math.max(0, Math.min(limit(), Math.floor(state.offset))); };
  bound();
  const rowParts = Array.from({ length: count }, (_, i) => plate(kit, {
    name: `${name}-row-${i}`, x, y: y + i * (TARGET_MIN + TARGET_GAP), w: Math.max(TARGET_MIN, w), h: TARGET_MIN,
    disabled: disabled || !state.rows[state.offset + i],
    draw: (g, W, H) => {
      const row = state.rows[state.offset + i];
      if (row) rowPaint(g, W, H, { ...row, labelSize, selected: row.key === state.selected }, metrics);
    },
    onSelect: () => { const row = state.rows[state.offset + i]; if (!state.disabled && row && !row.disabled) onSelect?.(row.key); },
  }));
  const move = delta => {
    if (state.disabled) return;
    const previous = state.offset; state.offset += delta; bound();
    if (state.offset !== previous) { update({}); onMove?.(state.offset); }
  };
  const arrows = [-1, 1].map((direction, i) => plate(kit, {
    name: `${name}-${i ? 'down' : 'up'}`, x: x + (i ? 1 : -1) * (TARGET_MIN + TARGET_GAP) / 2,
    y: y + count * (TARGET_MIN + TARGET_GAP), w: TARGET_MIN, h: TARGET_MIN,
    disabled: disabled || (i ? state.offset >= limit() : state.offset <= 0),
    draw: (g, W, H) => {
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
      g.save(); g.translate(W / 2, H / 2); g.rotate(direction < 0 ? -Math.PI / 2 : Math.PI / 2);
      glyph(g, 'next', 0, 0, 11, palette.text); g.restore();
    },
    onSelect: () => move(direction),
  }));
  function update(patch) {
    Object.assign(state, patch); bound();
    rowParts.forEach((part, i) => {
      if (!part.alive || part.removing) return;
      const row = state.rows[state.offset + i]; part.hidden = !row;
      sync(part, state.disabled || !row || row.disabled); part.redraw();
    });
    arrows.forEach((part, i) => {
      if (!part.alive || part.removing) return;
      sync(part, state.disabled || (i ? state.offset >= limit() : state.offset <= 0)); part.redraw();
    });
  }
  update({});
  return { parts: [...rowParts, ...arrows], rows: rowParts, arrows, update, move, getOffset: () => state.offset };
}
