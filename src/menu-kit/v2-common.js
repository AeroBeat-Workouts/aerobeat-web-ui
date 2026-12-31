// @ts-check
// Shared menu artwork. No service calls or permission changes.
import { T, FONT, rr, wrapLines, TEXT_BOX } from './kit.js';
import { palette, fillPanel } from './palette.js';
import { TEXT_MIN, menuMetrics, menuLayout, strokeWidth } from './metrics.js';
import { fitTooltip, alignToSourcePanel } from './tooltip-placement.js';

const MOBILE = menuLayout({}, { profile: 'mobile', viewport: { width: 648, height: 1000 } });
const sectionH = 104, contentTop = MOBILE.centre.top + sectionH + MOBILE.gap;
export const NARROW = Object.freeze({
  breakpoint: 0.6, width: MOBILE.centre.w, inner: 24, x: 800,
  headerY: MOBILE.headerY, headerH: MOBILE.headerH,
  sectionY: MOBILE.centre.top + sectionH / 2, sectionH,
  panelY: (contentTop + MOBILE.centre.bottom) / 2, panelH: MOBILE.centre.bottom - contentTop,
  top: contentTop, bottom: MOBILE.centre.bottom,
  footerY: MOBILE.footerY, footerH: MOBILE.footerH,
});
/** Narrow or unreadably scaled flat views use MOBILE; XR always uses VR. */
export function isNarrow(menu) { return menuMetrics(menu).id === 'mobile'; }
/** Host registers actual menu route ids; this is not a navigation owner. */
export const narrowFramedScreens = new Set(['home-v2']);
/** Shared section and text-only tabs. Host builds only the selected centre panel
 * and owns selection state/refresh; one panel needs no switcher.
 */
export function panelSwitcher({ kit, menu = kit.menu }, { id, tabs, selected, onSelect, labelSize }) {
  const metrics = kit.metrics ?? menuMetrics(menu), { TARGET_MIN, TARGET_GAP } = metrics;
  labelSize ??= metrics.TEXT_MIN;
  if ((kit.profile ?? metrics.id) !== 'mobile' || tabs.length < 2) return [];
  const layout = kit.layout ?? menuLayout(menu, { profile: kit.profile });
  const n = tabs.length, sectionY = layout.centre.top + NARROW.sectionH / 2;
  const step = Math.max(TARGET_MIN + TARGET_GAP, Math.min(184, (layout.centre.w - NARROW.inner * 2 + TARGET_GAP) / n));
  const w = step - TARGET_GAP;
  const section = kit.add({ kind: 'panel', name: `${id}-tabs-bg`, x: layout.centre.x, y: sectionY, w: layout.centre.w, h: NARROW.sectionH,
    depth: 1.8, draw: (g, W, H) => fillPanel(g, W, H) });
  return [section, ...tabs.map(({ key, label }, i) => kit.add({ kind: 'plate', noMat: true, name: `${id}-tab-${key}`,
    x: layout.centre.x + (i - (n - 1) / 2) * step, y: sectionY, w, h: TARGET_MIN, depth: 1.8, switcherTab: key,
    draw: (g, W, H) => T(g, label, W / 2, H / 2 + labelSize * 0.36, { size: labelSize, align: 'center', color: key === selected ? palette.highlightText : palette.text, max: W - 18 }),
    onSelect: () => onSelect?.(key) }))];
}

const tooltips = new WeakMap();

// The normal word wrapper can leave one long token wider than the tooltip.
// This remains local to the existing tooltip's full-copy measurement path.
function tooltipLines(g, value, width, size) {
  const lines = [];
  for (const line of String(value).split(/\r?\n/).flatMap(paragraph => wrapLines(g, paragraph, width, { size, weight: 700 }))) {
    g.font = `700 ${size}px ${FONT}`;
    let chunk = '';
    for (const char of Array.from(line)) {
      if (chunk && g.measureText(chunk + char).width > width) { lines.push(chunk); chunk = ''; }
      chunk += char;
    }
    if (chunk) lines.push(chunk);
  }
  return lines;
}

/** Register hover text. One floating, non-interactive tooltip is reused per kit. */
export function hoverTip(kit, part, textOrFunction, opts = {}) {
  const metrics = kit.metrics ?? menuMetrics(kit.menu), { TEXT_MIN } = metrics;
  // Informational plates use native flat/XR hover without gaining a selection action.
  if (!part.target) part.target = kit.menu.addTarget(part.id, part.root, { onSelect: () => {} });
  let tips = tooltips.get(kit);
  if (!tips) {
    tips = { entries: new Map(), alpha: 0, text: '', source: null, lines: [], size: TEXT_MIN,
      measure: document.createElement('canvas').getContext('2d') };
    tips.part = kit.add({ kind: 'plate', name: 'v2-tooltip', x: 800, y: 500, w: 360, h: 2 * TEXT_MIN * 1.3 + 24,
      depth: 1.1, order: 500, noMat: true, keep: true, hidden: true, panel: false, overlay: true,
      draw: (g, W, H) => {
        rr(g, 0, 0, W, H, 16); g.fillStyle = palette.tooltipFill; g.fill();
        const stroke = strokeWidth(2, metrics);
        rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 15); g.strokeStyle = palette.tooltipOutline; g.lineWidth = stroke; g.stroke();
        const { lines, size } = tips;
        lines.forEach((line, i) => T(g, line, W / 2, H / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.3,
          { size, align: 'center', color: palette.tooltipText, max: W - 48 }));
      } });
    // The kit update runs first; the overlay then positions/fades independently.
    tooltips.set(kit, tips);
    const updateHandler = dt => updateV2Common(kit, dt);
    kit.menu.app.on('update', updateHandler);
    kit.onDispose(() => {
      kit.menu.app.off('update', updateHandler);
      tips.entries.clear();
      tooltips.delete(kit);
    });
  }
  tips.entries.set(part, { text: textOrFunction, opts });
  return part;
}

/** Automatically called once per frame after the first hoverTip registration. */
export function updateV2Common(kit, dt) {
  const metrics = kit.metrics ?? menuMetrics(kit.menu);
  const { TEXT_MIN, TARGET_GAP } = metrics;
  const size = metrics.id === 'vr' ? metrics.BODY : TEXT_MIN;
  const tips = tooltips.get(kit);
  if (!tips) return;
  let source = null, registration = null;
  for (const [part, entry] of tips.entries) {
    if (!part.alive) { tips.entries.delete(part); continue; }
    if (!part.removing && !part.hidden && !part.disabled && part.show >= 0.99 && part.want === 1
      && part.target?.live) {
      const pointer = entry.opts.pointerHelp && part.id && kit.menu.hands?.pointerTargetName === part.id;
      // Touch has no hover: a host may show a part's tip for a while after a tap (part.tipUntil, performance.now() ms).
      const pinned = part.tipUntil > performance.now();
      if (pointer || (!source && (part.target.hover || pinned))) { source = part; registration = entry; }
      if (pointer) break;
    }
  }
  // Redraw opt-in canvas ink only when the active target changes, not on each frame.
  const focused = registration?.opts.focusOutline ? source : null;
  if (tips.focused !== focused) {
    const previous = tips.focused;
    tips.focused = focused;
    if (previous?.alive) { previous.tipFocused = false; previous.redraw(); }
    if (focused) { focused.tipFocused = true; focused.redraw(); }
  }
  const it = tips.part;
  if (source) {
    const { opts } = registration;
    const value = String(typeof registration.text === 'function' ? registration.text(source) : registration.text);
    // Preserve the wrap budget when VR uses body text on the floating plate.
    const baseWidth = opts.width ?? 360;
    const width = metrics.id === 'vr' ? 48 + Math.ceil((baseWidth - 48) * size / TEXT_MIN) : baseWidth;
    if (value !== tips.text || it.w !== width || tips.size !== size) {
      tips.lines = tooltipLines(tips.measure, value, width - 48, size);
    }
    const padding = 2 * (opts.paddingY ?? 12);
    const height = Math.max(opts.height ?? (2 * size * 1.3 + padding), tips.lines.length * size * 1.3 + padding);
    if (value !== tips.text || it.w !== width || it.h !== height || tips.size !== size) {
      tips.text = value; tips.size = size; it.w = width; it.h = height;
      it.plateSize = [width, height]; it.plate.setLocalScale(width, height, 1); it.redraw();
    }
    const depth = Math.min(opts.depth ?? 1.1, (source.depth ?? 1.75) - 0.1);
    it.depth = depth; it.px = kit.ctx.pxAt(depth); tips.gap = opts.gap ?? TARGET_GAP;
    // Keep hover on the control, but allow a whole group to stay clear during hover and fade.
    source = opts.anchor ?? source;
    tips.insideTopRight = opts.insideTopRight;
    tips.side = opts.side;
    if (!placeTooltip(kit, it, source, width, height, tips)) {
      source = null; tips.alpha = 0; // The overlay plane is outside the camera's view.
    }
  } else if (tips.alpha > 0 && tips.source?.alive) {
    // A moving camera must not clip the last visible frames of the normal fade.
    if (!placeTooltip(kit, it, tips.source, it.w, it.h, tips)) tips.alpha = 0;
  }
  tips.source = source ?? (tips.alpha > 0 ? tips.source : null);
  const step = Math.max(0, Math.min(0.1, dt)) / 0.08;
  tips.alpha = source ? Math.min(1, tips.alpha + step) : Math.max(0, tips.alpha - step);
  it.show = 1; it.want = 1; it.fade = tips.alpha;
  it.hidden = tips.alpha <= 0.001; it.root.enabled = !it.hidden;
  it.root.setPosition(it.base);
  for (const material of it.mats) material.setParameter('uAlpha', tips.alpha);
}

/** Live selectable controls other than the source, as design rectangles relative to the frame centre. */
function coveredControls(kit, tip, source) {
  const sw = source.w / 2, sh = (source.h ?? source.w) / 2, out = [];
  for (const it of kit.items ?? []) {
    if (it === tip || it === source || !it.alive || it.removing || it.hidden || !it.target || it.target.disabled || it.disabled) continue;
    const w = it.w / 2, h = (it.h ?? it.w) / 2;
    // Parts drawn inside the source (its own ink) are not other controls.
    if (it.x - w >= source.x - sw && it.x + w <= source.x + sw && it.y - h >= source.y - sh && it.y + h <= source.y + sh) continue;
    out.push({ left: it.x - w - 800, right: it.x + w - 800, top: it.y - h - 500, bottom: it.y + h - 500 });
  }
  return out;
}

/** Fit the informational plate inside the camera viewport. */
function placeTooltip(kit, tip, source, width, height, { gap, insideTopRight, side: preferredSide }) {
  const { ctx, pc } = kit, origin = ctx.worldAt(800, 500, tip.depth);
  const right = ctx.worldAt(801, 500, tip.depth).sub(origin);
  const down = ctx.worldAt(800, 501, tip.depth).sub(origin);
  const offsets = [];
  for (const x of [-width / 2, width / 2]) for (const y of [-height / 2, height / 2]) {
    offsets.push(right.clone().mulScalar(x).add(down.clone().mulScalar(y)));
  }
  // VR (gtj6w.3): top-nav tips go below their control, every other tip above; never over it.
  const vr = kit.metrics?.id === 'vr', L = kit.layout;
  const side = vr ? (L && source.y <= L.headerY + L.headerH / 2 ? 'below' : 'above') : null;
  // Phones have little room beside controls: cover as little of the others as possible (qbk9u).
  const avoid = kit.metrics?.id === 'mobile' ? coveredControls(kit, tip, source) : null;
  const fit = fitTooltip(ctx, pc, source, tip.depth, origin, offsets, gap, insideTopRight, avoid, preferredSide ?? side);
  if (!fit) return false;
  tip.root.setLocalScale(tip.px * fit.scale, tip.px * fit.scale, tip.px * fit.scale);
  tip.base.copy(fit.position);
  // On an angled side panel, turn with the panel instead of facing the camera.
  alignToSourcePanel(kit, tip, source);
  return true;
}

/** Paint a scrolling row/list on an existing content-only canvas (no panel ink).
 * viewport is the main, fully interactive window in local canvas coordinates.
 * offset/contentSize/peek/edge use design pixels, not row indices. Hidden content
 * may peek up to `peek` pixels beyond that window; reserve that space in layout.
 * draw(g, state) paints content from (0,0), already translated by the clamped
 * offset. Repaint through the host's existing scroll callback/tween.
 * Use state.inputViewport for native hit clipping (partial/busy rows must remain
 * disabled, as with movingPart); the larger state.viewport is artwork only.
 * No targets, parts, listeners or resources are created; host disposal is unchanged.
 */
export function scrollViewport(g, W, H, viewport, {
  axis = 'y', offset = 0, contentSize = axis === 'x' ? viewport.w : viewport.h,
  peek = 18, edge = 18,
} = {}, draw) {
  const length = axis === 'x' ? viewport.w : viewport.h;
  const limit = Math.max(0, contentSize - length);
  offset = Math.max(0, Math.min(limit, offset));
  const before = Math.min(Math.max(0, peek), offset);
  const after = Math.min(Math.max(0, peek), limit - offset);
  const clip = axis === 'x'
    ? { x: viewport.x - before, y: viewport.y, w: viewport.w + before + after, h: viewport.h }
    : { x: viewport.x, y: viewport.y - before, w: viewport.w, h: viewport.h + before + after };
  const state = { viewport: clip, inputViewport: { ...viewport }, offset, limit,
    start: offset > before, end: limit - offset > after };
  if (viewport.w <= 0 || viewport.h <= 0) return state;
  g.save();
  try {
    g.beginPath(); g.rect(clip.x, clip.y, clip.w, clip.h); g.clip();
    g.save();
    try {
      g.translate(viewport.x - (axis === 'x' ? offset : 0), viewport.y - (axis === 'y' ? offset : 0));
      draw?.(g, state);
    } finally { g.restore(); }
    scrollFadeMask(g, W, H, clip, { axis, edge, start: state.start, end: state.end });
  } finally { g.restore(); }
  return state;
}

/** Fade painted content at a clipped viewport's local canvas edges.
 * Call after painting/clipping; changes pixels only, never hit regions.
 * axis x = left/right, y = top/bottom; start/end can disable a limit's fade.
 */
export function scrollFadeMask(g, W, H, viewport, { axis = 'y', edge = 18, start = true, end = true } = {}) {
  const cover = TEXT_BOX.current?.cover;
  if (cover) {
    // Fade the composed face once, not just the transparent ink on top.
    const { x, y, w, h } = viewport, i = axis === 'x' ? 0 : 1;
    const width = Math.min(edge, .49 * (i ? h : w));
    cover.uClip = [x, y, x + w, y + h];
    cover.uFade[i] = start ? width : 0;
    cover.uFade[i + 2] = end ? width : 0;
    return;
  }
  if ((!start && !end) || edge <= 0) return;
  const { x, y, w, h } = viewport, length = axis === 'x' ? w : h;
  if (length <= 0) return;
  const band = Math.min(0.49, edge / length);
  const gradient = axis === 'x' ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
  gradient.addColorStop(0, start ? 'rgba(0,0,0,0)' : '#000');
  gradient.addColorStop(band, '#000'); gradient.addColorStop(1 - band, '#000');
  gradient.addColorStop(1, end ? 'rgba(0,0,0,0)' : '#000');
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = gradient;
  g.fillRect(0, 0, W, H); g.restore();
}
