// @ts-check
// Home-v2 scrolling artwork and hit-region rules, without screen-owned registries.
import { disableTarget } from './bars.js';
import { scrollFadeMask } from './v2-common.js';

/** Crop a moving plate to fixed viewports. Partially visible plates cannot select.
 * The optional Set belongs to the host's own layout/resize lifecycle.
 */
export function movingPart({ menu }, it, viewports, scrollParts) {
  // Keep viewport records live: Search/Preview move the same window on tab changes.
  viewports = Array.isArray(viewports) ? viewports : [viewports];
  const draw = it.draw, origin = { x: it.x, y: it.y, base: it.base.clone() };
  let lastCrop = null;
  const ctx = menu.context, dx = ctx.worldAt(it.x + 1, it.y, it.depth).sub(it.base), dy = ctx.worldAt(it.x, it.y + 1, it.depth).sub(it.base);
  it.draw = (g, W, H, item) => {
    g.save(); g.beginPath();
    for (const v of viewports) g.rect(v.x - (item.x - W / 2), v.y - (item.y - H / 2), v.w, v.h);
    g.clip(); draw?.(g, W, H, item);
    const left = item.x - W / 2, top = item.y - H / 2;
    for (const v of viewports) {
      const local = { x: v.x - left, y: v.y - top, w: v.w, h: v.h };
      scrollFadeMask(g, W, H, local, { axis: 'x', start: left < v.x - 0.01, end: left + W > v.x + v.w + 0.01 });
      scrollFadeMask(g, W, H, local, { axis: 'y', start: top < v.y - 0.01, end: top + H > v.y + v.h + 0.01 });
    }
    g.restore();
  };
  scrollParts?.add(it);
  return (x, y, busy = false, absent = false) => {
    it.x = x; it.y = y;
    const ox = x - origin.x, oy = y - origin.y;
    it.base.set(origin.base.x + dx.x * ox + dy.x * oy, origin.base.y + dx.y * ox + dy.y * oy, origin.base.z + dx.z * ox + dy.z * oy);
    const left = x - it.w / 2, top = y - it.h / 2;
    it.hidden = absent || !viewports.some(v => left < v.x + v.w && left + it.w > v.x && top < v.y + v.h && top + it.h > v.y);
    const full = viewports.some(v => left >= v.x - 0.01 && left + it.w <= v.x + v.w + 0.01 && top >= v.y - 0.01 && top + it.h <= v.y + v.h + 0.01);
    disableTarget(menu, it, busy || !full || it.hidden);
    // Disabled hit regions must not dim scrolling artwork.
    it.fade = (it.disabled ? 1 / 0.45 : 1) * (it.baseFade ?? 1);
    const crop = full ? 'full' : viewports.map(v => [Math.max(0, v.x - left), Math.max(0, v.y - top), Math.min(it.w, v.x + v.w - left), Math.min(it.h, v.y + v.h - top)].join(',')).join(';');
    if (!it.hidden && crop !== lastCrop) it.redraw();
    lastCrop = it.hidden ? null : crop;
    it.root.enabled = !it.hidden && it.show > 0.001;
    if (it.show >= 0.99) it.root.setPosition(it.base);
  };
}

/** One 300ms tween per viewport, with at most 50ms progress per stalled frame.
 * Host calls tick(now), owns its optional Set and commits offsets through commit(next).
 */
export function scrollMotion(menu, initial, limit, commit, apply, scrollMotions, owner) {
  const m = { owner, value: initial, target: initial, busy: false, arrows: [], start: 0, lastTick: 0, from: initial,
    limit: typeof limit === 'function' ? limit : () => limit,
    paint() {
      apply(m.value, m.busy);
      const lim = m.limit();
      m.arrows.forEach((it, i) => {
        const disabled = m.busy || (i === 0 ? m.target <= 0 : m.target >= lim);
        if (disableTarget(menu, it, disabled)) it.redraw();
      });
    },
    reset(value) {
      m.value = m.target = m.from = Math.max(0, Math.min(m.limit(), value));
      m.busy = false; commit(m.target); m.paint();
    },
    move(delta) {
      if (m.busy) return;
      const next = Math.max(0, Math.min(m.limit(), m.target + delta));
      if (next === m.target) return;
      m.from = m.value; m.target = next; m.lastTick = m.start = performance.now(); m.busy = true;
      commit(next); m.paint();
    },
    tick(now) {
      if (!m.busy) return;
      // Preserve visible travel after a render stall; ordinary frame timing is unchanged.
      m.start += Math.max(0, now - m.lastTick - 50);
      m.lastTick = now;
      const p = Math.min(1, Math.max(0, (now - m.start) / 300)), ease = p * p * (3 - 2 * p);
      m.value = m.from + (m.target - m.from) * ease;
      if (p === 1) m.busy = false;
      m.paint();
    },
  };
  scrollMotions?.add(m); return m;
}

/** Optional shared Home/Search/Preview ticker. Host owns the Sets and cleanup. */
export function attachScrollTicker(menu, motions, parts) {
  const tick = () => {
    const now = performance.now();
    for (const motion of motions) {
      if (motion.owner && !motion.owner.alive) motions.delete(motion);
      else motion.tick(now);
    }
    // Keep moving planes on clip coordinates, not the kit's hover lift.
    for (const it of parts) {
      if (!it.alive) parts.delete(it);
      else if (it.show >= 0.99) it.root.setPosition(it.base);
    }
  };
  menu.app.on('update', tick);
  return () => menu.app.off('update', tick);
}
