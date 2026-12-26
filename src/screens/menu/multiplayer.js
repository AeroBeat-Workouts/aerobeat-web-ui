import { T, rr, toggle, wrapLines, palette, part, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24;
const OPTIONS = [
  ['presence', 'Presence', 'Friends see you online and activity.'],
  ['movement', 'Avatar', 'Show your avatar in multiplayer'],
  ['friendsCanJoin', 'Join Workouts', 'Friends and anyone in their lobby can join'],
  ['voice', 'Voice', 'Your voice is shared in lobbies'],
];
let measure;
const wrap = (text, width, size, weight = 400) => wrapLines(measure ??= document.createElement('canvas').getContext('2d'), text, width, { size, weight });

/** Shared rows for the signup draft and immediate Settings preferences. */
export function multiplayerOptionItems({ kit, menu = kit.menu }, { read, setPreference, busy = false }) {
  const { BODY, TEXT_MIN, TARGET_MIN } = kit.metrics;
  const sw = 1.4 * BODY / 38, name0 = BODY + 14, step = Math.round(BODY * 1.21);
  const subGap = Math.round(TEXT_MIN * 1.44), subStep = Math.round(TEXT_MIN * 1.28);
  const room = w => w - PAD * 3 - 54 * sw;
  return OPTIONS.map(([key, label, sub]) => {
    const names = w => wrap(label, room(w), BODY, 700);
    const lines = w => wrap(sub, w - PAD * 2, TEXT_MIN);
    const subTop = w => name0 + (names(w).length - 1) * step + subGap;
    return {
      h: w => Math.max(TARGET_MIN, subTop(w) + (lines(w).length - 1) * subStep + PAD),
      make(x, y, w, h) {
        const it = kit.add({ kind: 'plate', noMat: true, name: 'multiplayer-' + key, x, y, w, h, depth: 1.72, disabled: busy,
          draw(g, W, H) {
            rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
            names(W).forEach((line, i) => T(g, line, PAD, name0 + i * step, { size: BODY, color: palette.text, max: room(W) }));
            lines(W).forEach((line, i) => T(g, line, PAD, subTop(W) + i * subStep, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - PAD * 2 }));
            toggle(g, W - PAD - 54 * sw, name0 - BODY * 0.34 - 15 * sw, read(key), { scale: sw });
          }, onSelect(nativePart, input) {
            if (!busy && !it.disabled && !it.hidden) setPreference(key, !read(key), it, input);
          } });
        disableTarget(menu, it, busy);
        return it;
      },
    };
  });
}

/** Controlled Settings body. Hosts persist each change and update with the resulting snapshot. */
export function createMultiplayerScreen({ kit, menu = kit.menu }, { model, actions = {} }) {
  const ctx = { kit, menu }, phoneWindow = kit.metrics.phonePortrait ? globalThis.window : null;
  let parts = [], rows = [], offset = 0, stop, removed = false, revealed = false, revealOptions;
  const allowed = s => s.signedIn === true && ['adult', 'teen'].includes(s.ageBand);
  const read = key => typeof model.preferences?.[key] === 'boolean' ? model.preferences[key] : model.ageBand === 'adult';
  const blocked = () => !!model.busy || typeof actions.setPreference !== 'function';
  function clear() {
    stop?.(); stop = null;
    for (const it of parts) { disableTarget(menu, it, true); kit.remove(it); }
    parts = []; rows = [];
  }
  function build() {
    if (!allowed(model)) return;
    const m = kit.metrics, L = kit.layout, gap = m.TARGET_GAP, narrow = m.id === 'mobile';
    const c = m.phonePortrait ? { ...L.centre, bottom: L.bottom - L.inset } : L.homeCentre;
    const width = c.w, inner = width - 2 * PAD;
    const subtitle = model.ageBand === 'teen' ? wrap('Start with everything off. Turn on only what you want to use.', inner, m.TEXT_MIN) : [];
    const top = c.top + (subtitle.length ? 130 + (subtitle.length - 1) * 32 : 96);
    const panel = part(kit, 'multiplayer-panel', c.x, (c.top + c.bottom) / 2, width, c.bottom - c.top, g => {
      T(g, 'Multiplayer Options', PAD, 66, { size: m.H2, color: palette.text, max: inner });
      subtitle.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: inner }));
    }, undefined, { v2Centre: true });
    parts.push(panel);
    const items = multiplayerOptionItems(ctx, { read, busy: blocked(), setPreference(key, value, it, input) {
      if (!removed && allowed(model) && !blocked() && rows.includes(it)) actions.setPreference(key, value, it, input);
    } });
    const cols = narrow ? 1 : 2, w = (inner - gap * (cols - 1)) / cols;
    const tops = [], heights = [];
    let total = 0;
    for (let i = 0; i < items.length; i += cols) {
      const h = Math.max(...items.slice(i, i + cols).map(item => item.h(w)));
      tops.push(total); heights.push(h); total += h + gap;
    }
    total -= gap;
    items.forEach((item, i) => {
      const r = Math.floor(i / cols), x = c.x - inner / 2 + w / 2 + i % cols * (w + gap);
      const it = item.make(x, top + tops[r] + heights[r] / 2, w, heights[r]);
      it.panel = panel; rows.push(it); parts.push(it);
    });
    let bottom = c.bottom - PAD;
    if (model.error) {
      const lines = wrap('Could not save. Tap the option again to retry.', inner, m.TEXT_MIN, 700);
      const step = m.TEXT_MIN * 1.32, h = lines.length * step;
      const error = kit.add({ kind: 'plate', noMat: true, name: 'multiplayer-save-error', x: c.x, y: bottom - h / 2, w: inner, h, depth: 1.72,
        draw: g => lines.forEach((line, i) => T(g, line, 0, m.TEXT_MIN + i * step, { size: m.TEXT_MIN, color: palette.name === 'light' ? '#B3261E' : '#FF8A80', max: inner })) });
      error.panel = panel; parts.push(error); bottom -= h + gap;
    }
    if (total <= bottom - top) { offset = 0; return; }
    const h = bottom - top - (m.phonePortrait ? 0 : gap + m.TARGET_MIN);
    const viewport = { x: c.x - inner / 2, y: top, w: inner, h };
    const moving = new Set(), motions = new Set();
    const places = rows.map(it => { it.scrollViewports = [viewport]; return movingPart(ctx, it, viewport, moving); });
    let limit = 0;
    while (limit < tops.length - 1 && total - tops[limit] > h + 0.5) limit++;
    offset = Math.min(offset, limit);
    const motion = scrollMotion(menu, offset, limit, n => { offset = n; }, (v, busy) => {
      const i = Math.floor(v), shift = i >= limit ? tops[limit] : tops[i] + (tops[i + 1] - tops[i]) * (v - i);
      rows.forEach((it, j) => {
        const r = Math.floor(j / cols), y = top + tops[r] - shift;
        places[j](it.x, y + heights[r] / 2, busy);
        disableTarget(menu, it, blocked() || busy || it.hidden || y < top - 0.01 || y + heights[r] > top + h + 0.01);
      });
    }, motions, panel, { axis: 'y', viewports: [viewport], stops: tops.slice(0, limit + 1), owner: panel, depth: rows[0].depth });
    const dx = Math.max(55, (m.TARGET_MIN + gap) / 2);
    if (!m.phonePortrait) motion.arrows = ['up', 'down'].map((dir, i) => {
      const it = homeV2Chevron(ctx, `multiplayer-list-${dir}`, c.x + (i ? dx : -dx), bottom - m.TARGET_MIN / 2, dir, false,
        () => { if (!removed && parts.includes(it) && !it.disabled) motion.move(i ? 1 : -1); });
      it.panel = panel; moving.add(it); parts.push(it); return it;
    });
    motion.reset(offset);
    stop = attachScrollTicker(menu, motions, moving);
  }
  function rebuild() {
    clear(); build(); if (revealed) kit.reveal(parts, revealOptions);
  }
  build();
  phoneWindow?.addEventListener('resize', rebuild);
  return {
    get parts() { return parts; },
    reveal(options) { if (!removed) { revealed = true; revealOptions = options; kit.reveal(parts, options); } },
    update(next) {
      if (removed) return;
      const changed = allowed(next) !== allowed(model) || next.ageBand !== model.ageBand || !!next.busy !== !!model.busy || !!next.error !== !!model.error;
      model = next;
      if (changed) rebuild();
      else rows.forEach(it => it.redraw());
    },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', rebuild); clear(); } },
  };
}
