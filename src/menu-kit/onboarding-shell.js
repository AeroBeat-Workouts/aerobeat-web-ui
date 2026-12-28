// @ts-check
// Onboarding uses the same Home v2 frames and live palette as the shared menu kit.
import { C, FONT, T, rr, glyph, sunPill, wrapLines } from './kit.js';
import { palette, fillPanel } from './palette.js';
import { hoverTip, isNarrow } from './v2-common.js';
import { headerToast, showMenuToast } from './bars.js';
import { menuMetrics, menuLayout, strokeWidth } from './metrics.js';
import { drawCalibrationArt } from './calibration-art.js';

/**
 * Structural presentation-only contract; the host owns the kit and input targets.
 * @typedef {{ disabled?: boolean, hover?: boolean, arm?: number }} HitTarget
 * @typedef {{ xr: { active: boolean }, hands: { targets: Array<HitTarget & { name: string }> } }} Menu
 * @typedef {(g: CanvasRenderingContext2D, width: number, height: number, item: Part) => void} Draw
 * @typedef {object} PartOptions
 * @property {string} kind
 * @property {string} name
 * @property {number} x
 * @property {number} y
 * @property {number} w
 * @property {number} [h]
 * @property {number} [depth]
 * @property {number} [order]
 * @property {number} [canvasScale]
 * @property {number} [progress]
 * @property {boolean} [noMat]
 * @property {boolean} [hidden]
 * @property {boolean} [selected]
 * @property {boolean} [disabled]
 * @property {boolean} [v2Centre]
 * @property {string} [stepState]
 * @property {string} [obLabel]
 * @property {boolean} [obSelected]
 * @property {string} [hoverText]
 * @property {number} [burst]
 * @property {Draw} [draw]
 * @property {(item: Part, input: unknown) => void} [onSelect]
 * @typedef {PartOptions & {
 *   id: string, alive: boolean, removing?: boolean, disabled?: boolean,
 *   target?: HitTarget, enabledAt?: number, redraw: () => void, syncTargetDisabled: (explicit?: boolean) => void,
 *   glassMats: Array<{ setParameter: (name: string, value: number) => void }>,
 *   accent?: boolean, manualProg?: boolean, armSm?: number, done?: boolean,
 *   flash?: number, calibrationPanel?: boolean, celebratedAt?: number, fade?: number, show: number, want: number
 * }} Part
 * @typedef {{ menu: Menu, profile?: string, metrics?: ReturnType<typeof menuMetrics>, layout?: ReturnType<typeof menuLayout>, add: (options: PartOptions) => Part }} Kit
 * @typedef {{ kit: Kit, menu: Menu }} ShellContext
 * @typedef {{ kit: Kit, state: { input: string } }} CalibrationContext
 * @typedef {{ narrow: boolean, w: number, homeCentre: { w: number }, headerH: number, trackerY: number, panelY: number, panelH: number, navY: number }} Geometry
 */

export const ONBOARDING_STEPS = Object.freeze([
  { id: 'camera', label: 'Camera' },
  { id: 'calibrate', label: 'Calibrate' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'country', label: 'Country' },
  { id: 'multiplayer', label: 'Multiplayer' },
]);
/** First-run only; re-entry retains its own chrome.
 * @param {{ from?: unknown, then?: unknown }} [params]
 */
export const firstRunOnly = (params = {}) => !params.from && !params.then;
const INNER = 24;

/** @param {Menu} menu
 * @param {Parameters<typeof menuLayout>[1]} [options]
 */
export function onboardingGeometry(menu, options) {
  return geometryFromLayout(menu, menuLayout(menu, options));
}
/** @param {Menu} menu @param {ReturnType<typeof menuLayout>} layout */
function geometryFromLayout(menu, layout) {
  return { ...layout, narrow: isNarrow(menu), w: layout.centre.w,
    trackerY: layout.headerY, panelY: layout.centre.y, panelH: layout.centre.h,
    navY: layout.footerY };
}
/** @param {Kit} kit */
function kitGeometry(kit) {
  return geometryFromLayout(kit.menu, kit.layout ?? menuLayout(kit.menu, { profile: kit.profile }));
}
/** @param {Kit} kit */
const kitMetrics = kit => kit.metrics ?? menuMetrics(kit.menu, kit.profile);

/** @param {Kit} kit @param {string} name @param {number} x @param {number} y
 * @param {number} w @param {number} h @param {Draw|null} [draw]
 * @param {Partial<PartOptions>} [extra]
 */
function surface(kit, name, x, y, w, h, draw = null, extra = {}) {
  return kit.add({ kind: 'panel', name, x, y, w, h, depth: 1.8,
    draw: (g, W, H, it) => { fillPanel(g, W, H); draw?.(g, W, H, it); }, ...extra });
}
/** Enable/disable both the part and its native hit target.
 * @param {Kit} kit @param {Part} it @param {boolean} enabled
 */
function syncOnboardingEnabled(kit, it, enabled) {
  it.disabled = !enabled;
  it.syncTargetDisabled(true);
  if (!enabled && it.target) { it.target.hover = false; it.target.arm = 0; }
  if (enabled && !it.enabledAt) it.enabledAt = performance.now();
}
/** Enable/disable a live button, preserving its normal repaint.
 * @param {Kit} kit @param {Part} it @param {boolean} enabled
 */
export function setOnboardingEnabled(kit, it, enabled) {
  syncOnboardingEnabled(kit, it, enabled);
  it.redraw();
}
/** @param {string} color @returns {number[]} */
function rgb(color) {
  const value = color.trim();
  if (value.startsWith('#')) {
    const hex = value.length === 4 ? value.slice(1).split('').map(c => c + c).join('') : value.slice(1, 7);
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  }
  return (value.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
}
/** @param {string} color */
function luminance(color) {
  const [r, g, b] = rgb(color).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** @param {string} ink @param {string} fill */
function contrast(ink, fill) {
  const a = luminance(ink), b = luminance(fill);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
/** @param {Kit} kit @param {string} name @param {number} x @param {number} y
 * @param {number} w @param {number} h @param {string} label
 * @param {((item: Part) => void)|null} onSelect
 * @param {{ primary?: boolean, outline?: boolean, icon?: string|null, iconSide?: string, enabled?: boolean, depth?: number, labelSize?: number, fit?: boolean }} [options]
 */
export function onboardingButton(kit, name, x, y, w, h, label, onSelect, { primary = false, outline = false, icon = null, iconSide = 'left', enabled = true, depth = 1.69, labelSize = kitMetrics(kit).BODY, fit = false } = {}) {
  const metrics = kitMetrics(kit), { TEXT_MIN, TARGET_MIN } = metrics;
  if (fit && !Number.isFinite(labelSize)) throw new RangeError('onboardingButton fit labelSize must be finite');
  const it = kit.add({ kind: 'plate', noMat: true, name, x, y, w: Math.max(TARGET_MIN, w), h: Math.max(TARGET_MIN, h), depth, obLabel: label, disabled: !enabled,
    draw: (g, W, H, item) => {
      // These styles own their disabled paint; cancel the kit's whole-part 45% fade.
      if (primary || outline) item.fade = item.disabled ? 1 / 0.45 : 1;
      const radius = Math.min(H / 2, 20);
      let ink = item.disabled ? palette.disabled : palette.text;
      if (primary) {
        const cta = rgb(palette.cta), panel = rgb(palette.panelFill);
        const fill = item.disabled ? `rgb(${cta.map((v, i) => Math.round((v + panel[i]) / 2)).join(',')})` : palette.cta;
        rr(g, 0, 0, W, H, radius); g.fillStyle = fill; g.fill();
        ink = item.disabled && contrast(palette.text, fill) > contrast(palette.ctaText, fill) ? palette.text : palette.ctaText;
      } else if (outline) {
        const stroke = strokeWidth(3, metrics);
        rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, radius - stroke / 2); g.lineWidth = stroke; g.strokeStyle = palette.text; g.stroke();
        ink = palette.text;
      } else {
        rr(g, 0, 0, W, H, radius); g.fillStyle = palette.rowFill; g.fill();
      }
      const text = item.obLabel ?? label;
      let size = fit ? Math.max(TEXT_MIN, labelSize) : labelSize;
      g.font = `700 ${size}px ${FONT}`;
      let showIcon = icon && (fit || g.measureText(text).width <= W - 96);
      if (fit) {
        // Keep the baseline tied to the fitted size, and reserve the icon first.
        const fitTo = (max) => {
          size = Math.max(TEXT_MIN, labelSize);
          while (true) {
            g.font = `700 ${size}px ${FONT}`;
            if (g.measureText(text).width <= max || size === TEXT_MIN) break;
            size = Math.max(TEXT_MIN, size - 1);
          }
        };
        fitTo(W - (showIcon ? 96 : 24));
        if (showIcon && g.measureText(text).width > W - 96) {
          showIcon = null;
          fitTo(W - 24);
        }
      }
      const shift = showIcon ? (iconSide === 'left' ? 14 : -14) : 0;
      if (showIcon) glyph(g, icon, iconSide === 'left' ? 34 : W - 34, H / 2, 10, ink);
      T(g, text, W / 2 + shift, H / 2 + size * 0.36, { size, align: 'center', color: ink, max: W - (showIcon ? 96 : 24) });
    }, onSelect: () => { if (!it.disabled) onSelect?.(it); } });
  // The eager first draw already used the final state; only sync the new target.
  syncOnboardingEnabled(kit, it, enabled);
  return it;
}

/** Draws the caller's ordered step records; earlier entries are completed.
 * @param {Kit} kit @param {Geometry} geo @param {string} step
 * @param {ReadonlyArray<{ id: string, label: string }>} [steps=ONBOARDING_STEPS]
 */
export function stepTracker(kit, geo, step, steps = ONBOARDING_STEPS) {
  const metrics = kitMetrics(kit), { TEXT_MIN } = metrics;
  const { homeCentre: { w }, headerH, trackerY: y } = geo, n = steps.length;
  const index = steps.findIndex(s => s.id === step);
  const cell = (w - INNER * 2) / n, left = 800 - w / 2 + INNER, cy = 38 + (headerH - 102) / 2;
  const toast = headerToast(kit, w, headerH, metrics);
  const bar = surface(kit, 'ob-tracker', 800, y, w, headerH, (g) => {
    if (toast.draw(g)) return;
    g.lineWidth = strokeWidth(2, metrics); g.lineCap = 'round';
    for (let i = 0; i < n - 1; i++) {
      g.beginPath(); g.moveTo(INNER + cell * (i + 0.5) + 25, cy); g.lineTo(INNER + cell * (i + 1.5) - 25, cy);
      g.strokeStyle = i < index ? palette.highlight : palette.divider; g.stroke();
    }
    if (geo.narrow && index >= 0) T(g, `Step ${index + 1} of ${n} · ${steps[index].label}`, w / 2, 86,
      { size: TEXT_MIN, align: 'center', color: palette.highlightText, max: w - 48 });
  }, { pitchDegrees: 45 });
  const stepParts = steps.map((s, i) => {
    const stepState = i < index ? 'done' : i === index ? 'current' : 'todo';
    return kit.add({ kind: 'plate', noMat: true, name: `ob-step-${s.id}`, x: left + cell * (i + 0.5), y, w: cell, h: headerH, depth: 1.78, canvasScale: 3, stepState,
      draw: (g, W) => {
        const cx = W / 2;
        g.beginPath(); g.arc(cx, cy, 17, 0, Math.PI * 2);
        if (stepState === 'done') {
          g.fillStyle = palette.highlight; g.fill();
          g.strokeStyle = palette.panelFill; g.lineWidth = strokeWidth(2.5, metrics); g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(cx - 5, cy); g.lineTo(cx - 1, cy + 4); g.lineTo(cx + 6, cy - 5); g.stroke();
        } else {
          g.lineWidth = strokeWidth(2.5, metrics); g.strokeStyle = stepState === 'current' ? palette.highlight : palette.disabled; g.stroke();
          T(g, String(i + 1), cx, cy + 8, { size: TEXT_MIN, align: 'center', color: stepState === 'current' ? palette.highlightText : palette.mutedText });
        }
        if (!geo.narrow) T(g, s.label, cx, cy + 44, { size: TEXT_MIN, align: 'center', max: W - 8,
          color: stepState === 'current' ? palette.highlightText : stepState === 'done' ? palette.text : palette.mutedText });
      } });
  });
  const parts = [bar, ...stepParts];
  toast.bind(parts);
  return parts;
}

/** Builds the top tracker and Back/Next bar. A null step omits the tracker.
 * Caller-provided steps supply ordered IDs and labels; omitted steps retain the default flow.
 * @param {ShellContext} ctx
 * @param {{ step?: string|null, steps?: ReadonlyArray<{ id: string, label: string }>, canNext?: boolean, onBack?: (() => void)|null,
 * onNext?: (() => void)|null, nextLabel?: string|null, backLabel?: string, hideBack?: boolean,
 * activeHand?: 'left'|'right'|null, selectHand?: ((value:'left'|'right'|null,part:Part,input:unknown)=>void)|null,
 * handEnabled?: boolean }} [options]
 * Callable selectHand adds the acknowledged hand selector; null activeHand means Two-handed.
 * Uses the centre footer slot without Back, or the vacant right action slot beside Back.
 */
export function buildOnboarding(ctx, { step, steps = ONBOARDING_STEPS, canNext = false, onBack = null, onNext = null, nextLabel = 'Next', backLabel = 'Back', hideBack = false, activeHand = null, selectHand = null, handEnabled = true } = {}) {
  const { kit } = ctx, geo = kitGeometry(kit), metrics = kitMetrics(kit);
  const top = step ? stepTracker(kit, geo, step, steps) : [];
  const compact = geo.narrow && !hideBack && typeof selectHand === 'function';
  const vr = metrics.id === 'vr', bw = vr ? 340 : compact ? 112 : geo.narrow ? 200 : 220;
  const bh = vr ? 150 : metrics.TARGET_MIN, labelSize = vr ? metrics.H2 : metrics.BODY;
  const dx = geo.w / 2 - INNER - bw / 2;
  const bar = surface(kit, 'ob-nav', 800, geo.navY, geo.w, geo.footerH, null, { pitchDegrees: -45 });
  const back = hideBack ? null : onboardingButton(kit, 'ob-back', 800 - dx, geo.navY, bw, bh, backLabel, () => onBack?.(), { labelSize, outline: true, icon: 'back', iconSide: 'left', enabled: Boolean(onBack) });
  const next = nextLabel === null ? null
    : onboardingButton(kit, 'ob-next', 800 + dx, geo.navY, bw, bh, nextLabel, () => onNext?.(), { labelSize, icon: 'next', iconSide: 'right', primary: true, enabled: Boolean(canNext) });
  let hand = activeHand === 'left' || activeHand === 'right' ? activeHand : null;
  const modes = /** @type {const} */ ([
    [null, 'Two Handed', 'Calibrate with both arms out'],
    ['left', 'Left', 'Calibrate with only your left arm'],
    ['right', 'Right', 'Calibrate with only your right arm'],
  ]);
  const gap = metrics.TARGET_GAP, reserved = back ? bw + gap : 0;
  const width = Math.min(vr ? 980 : 552, geo.w - 2 * INNER - reserved - (next ? bw + gap : 0));
  let edge = back ? 800 + geo.w / 2 - INNER - width : 800 - width / 2;
  const handChoices = typeof selectHand !== 'function' ? [] : modes.map(([value, label, hoverText]) => {
    const w = (width - 2 * gap) * (value === null ? .48 : .26);
    const part = kit.add({ kind: 'plate', noMat: true, name: `ob-hand-${value ?? 'two'}`,
      x: edge + w / 2, y: geo.navY, w, h: vr ? bh : metrics.TARGET_MIN,
      depth: 1.69, obLabel: label, obSelected: hand === value, hoverText, disabled: handEnabled !== true,
      draw: (g, W, H, it) => {
        rr(g, 0, 0, W, H, 18); g.fillStyle = it.obSelected ? palette.cta : palette.rowFill; g.fill();
        const size = compact ? metrics.TEXT_MIN : metrics.BODY;
        T(g, label, W / 2, H / 2 + size * .36,
          { size, max: W - 10, weight: 700, align: 'center', color: it.obSelected ? palette.ctaText : palette.text });
      }, onSelect: (it, input) => {
        if (!it.alive || it.removing || it.hidden || it.disabled || it.target?.disabled
          || it.show < .9 || it.want < 1 || handEnabled !== true || hand === value) return;
        selectHand(value, it, input);
      } });
    edge += w + gap;
    syncOnboardingEnabled(kit, part, handEnabled === true);
    hoverTip(kit, part, hoverText, { pointerHelp: true, side: 'above' });
    return part;
  });
  return {
    parts: [...top, bar, ...(back ? [back] : []), ...(next ? [next] : []), ...handChoices], tracker: top[0] ?? null, back, next, handChoices, geometry: geo,
    /** @param {'left'|'right'|null} value */
    setActiveHand(value) {
      const normalized = value === 'left' || value === 'right' ? value : null;
      if (hand === normalized) return;
      hand = normalized;
      handChoices.forEach((part, i) => {
        const selected = modes[i][0] === hand;
        if (!part.alive || part.removing || part.obSelected === selected) return;
        part.obSelected = selected; part.redraw();
      });
    },
    /** @param {boolean} enabled */
    setHandEnabled(enabled) {
      handEnabled = enabled === true;
      for (const part of handChoices) {
        if (part.alive && !part.removing && part.disabled === handEnabled) setOnboardingEnabled(kit, part, handEnabled);
      }
    },
    /** @param {string} message */
    toast(message) { if (top.length) showMenuToast(kit, message); },
    /** @param {boolean} enabled */
    setCanNext(enabled) { if (next?.alive && !next.removing && next.disabled === Boolean(enabled)) setOnboardingEnabled(kit, next, Boolean(enabled)); },
  };
}

/** A selectable tile inside the centre panel.
 * @param {Kit} kit @param {string} name @param {number} x @param {number} y
 * @param {number} w @param {number} h
 * @param {{ icon?: string, label: string, sub?: string, selected?: boolean, onSelect?: () => void }} options
 */
export function onboardingChoice(kit, name, x, y, w, h, { icon, label, sub, selected = false, onSelect }) {
  const metrics = kitMetrics(kit), { TEXT_MIN, H3, TARGET_MIN } = metrics;
  return kit.add({ kind: 'plate', noMat: true, name, x, y, w: Math.max(TARGET_MIN, w), h: Math.max(TARGET_MIN, h), depth: 1.7, selected,
    draw: (g, W, H, it) => {
      rr(g, 0, 0, W, H, 20); g.fillStyle = it.selected ? palette.selectedFill : palette.rowFill; g.fill();
      if (it.selected) { const stroke = strokeWidth(3, metrics); rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 19); g.strokeStyle = palette.highlight; g.lineWidth = stroke; g.stroke(); }
      if (icon) glyph(g, icon, W / 2, H * 0.38, 34, it.selected ? palette.highlight : palette.text);
      T(g, label, W / 2, H * 0.38 + 92, { size: H3, align: 'center', color: palette.text, max: W - 48 });
      if (sub) T(g, sub, W / 2, H * 0.38 + 126, { size: TEXT_MIN, weight: 400, align: 'center', color: palette.mutedText, max: W - 48 });
    }, onSelect });
}

/** The Home centre frame; v2Centre prevents proportional refitting by the host.
 * @param {Kit} kit @param {string} name @param {Draw|null} draw
 * @param {{ title?: string, subtitle?: string }} [options]
 */
export function onboardingPanel(kit, name, draw, { title, subtitle } = {}) {
  const geo = kitGeometry(kit), { panelY, panelH } = geo;
  const w = name === 'setup-panel' || name === 'calibration-panel' ? geo.homeCentre.w : geo.w;
  const { TEXT_MIN, H3 } = kitMetrics(kit);
  return kit.add({ kind: 'panel', name, x: 800, y: panelY, w, h: panelH, depth: 1.8, v2Centre: true,
    draw: (g, W, H, it) => {
      fillPanel(g, W, H);
      if (title) T(g, title, 40, 62, { size: H3, color: palette.text, max: W - 80 });
      if (subtitle) wrapLines(g, subtitle, W - 80, { size: TEXT_MIN, role: 'subtitle' }).slice(0, 2)
        .forEach((line, i) => T(g, line, 40, 100 + i * 32, { size: TEXT_MIN, role: 'subtitle', color: palette.mutedText, max: W - 80 }));
      draw?.(g, W, H, it);
    } });
}

/** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} s @param {string} color */
function sparkle(g, x, y, s, color) {
  g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fillStyle = color; g.fill();
}
/** Short visual-only celebration; hidden until play().
 * Pass label:false to omit only the pill; burst artwork and timing are unchanged.
 * @param {Kit} kit @param {string} name @param {number} x @param {number} y @param {string|false} label
 */
export function celebrationBurst(kit, name, x, y, label) {
  const metrics = kitMetrics(kit), { TEXT_MIN } = metrics;
  const burst = kit.add({ kind: 'plate', noMat: true, name, x, y, w: 400, h: 400, depth: 1.66, hidden: true, burst: 0,
    draw: (g, W, H, it) => {
      const p = it.burst ?? 0, cx = W / 2, cy = H / 2, ease = 1 - (1 - p) ** 3;
      g.save(); g.globalAlpha = 1 - p;
      g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(2 + 6 * (1 - p), metrics);
      g.beginPath(); g.arc(cx, cy, 140 + 50 * ease, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.3, r = 112 + 72 * ease;
        sparkle(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9 * (1 - p * 0.6), i % 2 ? palette.highlight : palette.cta);
      }
      g.restore();
      g.save(); g.globalAlpha = Math.min(1, p * 4) * (p > 0.8 ? (1 - p) / 0.2 : 1);
      if (label !== false) sunPill(g, label, cx, 12, TEXT_MIN, { align: 'center', fill: palette.cta });
      g.restore();
    } });
  /** @type {ReturnType<typeof setInterval>|undefined} */
  let animation;
  /** @param {(() => void)} [onDone] */
  const play = (onDone) => {
    if (animation !== undefined) clearInterval(animation);
    burst.burst = 0;
    burst.hidden = false; burst.celebratedAt = performance.now();
    const start = performance.now();
    animation = setInterval(() => {
      if (!burst.alive || burst.removing) { clearInterval(animation); return; }
      const p = Math.min(1, (performance.now() - start) / 800);
      burst.burst = p; burst.redraw();
      if (p >= 1) { clearInterval(animation); burst.hidden = true; onDone?.(); }
    }, 33);
  };
  return Object.assign(burst, { play });
}

/** Host-driven calibration presentation. Progress is a fraction (0..1), not a timer.
 * Only a false-to-true setLocked transition flashes/celebrates and invokes onLock.
 * onLock runs immediately; onCelebrated runs after that burst finishes, if still locked.
 * @param {CalibrationContext} ctx
 * caption:false omits in-ring status and the lock-burst text pill when the host presents its own status.
 * @param {{ name?: string, title?: string, subtitle?: string, caption?: boolean, ringSize?: number, activeHand?: 'left'|'right'|null, onLock?: () => void, onCelebrated?: () => void }} [options]
 */
export function calibrationPanel(ctx, { name = 'ob-panel', title = 'Calibrate', subtitle, caption = true, ringSize = 340, activeHand = null, onLock, onCelebrated } = {}) {
  const { kit, state: st } = ctx;
  const metrics = kitMetrics(kit), { TEXT_MIN } = metrics;
  subtitle ??= st.input === 'vr' ? 'Arms out to the sides. You only need to do this once.' : 'Upper body only. Head, both shoulders and playing arms in view.';
  const panel = onboardingPanel(kit, name, null, { title, subtitle });
  panel.calibrationPanel = true;
  const ringY = kitGeometry(kit).panelY + 25;
  const ring = kit.add({ kind: 'plate', noMat: true, x: 800, y: ringY, w: ringSize, h: ringSize,
    order: 160, canvasScale: 3, name: 'tpose-ring', progress: 0, draw: (g, W, H, it) => {
    const r = W / 2, tube = W * 0.068, start = -Math.PI / 2;
    g.lineWidth = tube * 2; g.lineCap = 'butt';
    g.beginPath(); g.arc(r, r, r - tube, 0, Math.PI * 2);
    g.strokeStyle = palette.progressTrack; g.stroke();
    if (it.progress > 0) {
      g.beginPath(); g.arc(r, r, r - tube, start, start + Math.PI * 2 * it.progress);
      g.strokeStyle = palette.highlight; g.stroke();
    }
    // Preserve the old 70%-width centre artwork/caption inside the same footprint.
    const disc = W * 0.7, cr = disc / 2;
    g.beginPath(); g.arc(r, r, cr - 1.5, 0, Math.PI * 2); g.fillStyle = palette.panelFill; g.fill();
    g.save(); g.translate((W - disc) / 2, (H - disc) / 2);
    const icon = 156 * W / 340;
    drawCalibrationArt(g, cr - icon / 2, caption ? 5 : cr - icon / 2, icon, palette.text, activeHand);
    if (caption) T(g, it.done ? 'Calibrated' : activeHand ? `Hold ${activeHand} arm out` : 'Hold a T-pose', cr, disc - 40, { size: TEXT_MIN, align: 'center', color: palette.text, max: disc * 0.8 });
    g.restore();
  } });
  ring.accent = false;
  ring.manualProg = true;
  const burst = celebrationBurst(kit, 'ob-celebrate', 800, ringY, caption ? 'Locked!' : false);
  let locked = false;
  /** @param {number} progress */
  function setProgress(progress) {
    if (!ring.alive || ring.removing) return;
    const bounded = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    if (ring.progress !== bounded) {
      ring.progress = bounded;
      ring.redraw();
    }
    ring.armSm = 0;
  }
  /** @param {boolean} value */
  function setLocked(value) {
    if (!ring.alive || ring.removing || locked === value) return;
    locked = value;
    ring.done = locked;
    ring.redraw();
    if (locked) {
      ring.flash = 1;
      burst.play(() => { if (locked && ring.alive && !ring.removing) onCelebrated?.(); });
      onLock?.();
    } else {
      ring.flash = 0;
    }
  }
  /** @param {'left'|'right'|null} value */
  function setActiveHand(value) {
    const next = value === 'left' || value === 'right' ? value : null;
    if (activeHand === next || !ring.alive || ring.removing) return;
    activeHand = next; ring.redraw();
  }
  setProgress(0);
  return { parts: [panel, ring, burst], panel, ring, burst, setProgress, setLocked, setActiveHand };
}

/** Finish panel, celebration and Continue action.
 * @param {{ kit: Kit }} ctx
 * @param {{ name?: string, title?: string, subtitle?: string, continueLabel?: string, celebrationLabel?: string|false, onContinue?: () => void }} [options]
 */
export function readyPanel(ctx, { name = 'ob-panel', title = "You're ready", subtitle = 'Your setup is complete. Time to move.', continueLabel = 'Continue', celebrationLabel = 'All set!', onContinue } = {}) {
  const { kit } = ctx;
  const metrics = kitMetrics(kit), geo = kitGeometry(kit);
  const badgeY = geo.panelY;
  const panel = onboardingPanel(kit, name, null, { title, subtitle });
  const badge = kit.add({ kind: 'plate', noMat: true, name: 'ob-ready-badge', x: 800, y: badgeY, w: 200, h: 200, depth: 1.72, draw: (g, W, H) => {
    g.beginPath(); g.arc(W / 2, H / 2, 88, 0, Math.PI * 2); g.fillStyle = palette.highlight; g.fill();
    g.strokeStyle = palette.panelFill; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(W / 2 - 38, H / 2 + 2); g.lineTo(W / 2 - 10, H / 2 + 30); g.lineTo(W / 2 + 42, H / 2 - 28); g.stroke();
  } });
  const burst = celebrationBurst(kit, 'ob-ready-celebrate', 800, badgeY, celebrationLabel);
  setTimeout(() => { if (burst.alive && !burst.removing) { badge.flash = 1; burst.play(); } }, 450);
  const go = onboardingButton(kit, 'ob-ready-continue', 800 + geo.w / 2 - INNER - 300 / 2, geo.navY, 300, metrics.TARGET_MIN, continueLabel, () => onContinue?.(), { primary: true, icon: 'next', iconSide: 'right' });
  return { parts: [panel, badge, burst, go], panel, badge, burst, continue: go };
}
