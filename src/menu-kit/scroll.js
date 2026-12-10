// @ts-check
// Home-v2 scrolling artwork and hit-region rules, without screen-owned registries.
import { disableTarget } from './bars.js';
import { scrollFadeMask } from './v2-common.js';

// Registrations belong to the existing motion/owner lifetime, not another loop.
const REGIONS = new WeakMap();

/** Live eligible native scroll regions, smallest viewport first for nested routing.
 * Host converts wheel/stick/drag input to design-frame pixels and calls scrollBy.
 * Positive deltas move content up/left; false permits boundary bubbling.
 */
export function getScrollRegions(menu) {
  const entries = REGIONS.get(menu);
  if (!entries) return [];
  const result = [];
  for (const entry of entries) {
    if (entry.expired()) entries.delete(entry);
    else if (entry.active() && entry.region.viewports.length) result.push(entry.region);
  }
  const area = r => Math.min(...r.viewports.map(v => v.w * v.h));
  return result.sort((a, b) => area(a) - area(b));
}

/** Register the same axis/pixel mapping already used by a presenter's apply(). */
function registerRegion(menu, motion, motions, config) {
  if (config.axis !== 'x' && config.axis !== 'y') throw new RangeError('Scroll region axis must be x or y');
  const stops = config.stops;
  const pitch = config.pixelsPerUnit;
  if (!(Array.isArray(stops) && stops.length) && !(Number.isFinite(pitch) && pitch > 0))
    throw new RangeError('Scroll region needs its pixel stops or positive pixelsPerUnit');
  const owner = config.owner ?? motion.owner;
  const expired = () => Boolean((motions && !motions.has(motion)) || owner?.alive === false);
  const active = () => !expired() && motion.limit() > 0 && !(owner &&
    (owner.hidden || owner.removing || owner.want === 0 || owner.show < .99));
  const viewports = () => {
    const value = typeof config.viewports === 'function' ? config.viewports() : config.viewports;
    return (value ?? []).filter(v => v && Number.isFinite(v.x) && Number.isFinite(v.y) && v.w > 0 && v.h > 0);
  };
  const toPixels = value => {
    if (!stops) return value * pitch;
    const at = Math.min(stops.length - 1, Math.max(0, Math.floor(value)));
    return at === stops.length - 1 ? stops[at] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
  };
  const toValue = pixels => {
    if (!stops) return pixels / pitch;
    if (pixels <= stops[0]) return 0;
    for (let i = 1; i < stops.length; i++) if (pixels <= stops[i])
      return i - 1 + (pixels - stops[i - 1]) / (stops[i] - stops[i - 1]);
    return stops.length - 1;
  };
  const region = Object.freeze({
    axis: config.axis, owner, depth: config.depth ?? owner?.depth ?? 1.8,
    get viewports() { return active() ? viewports() : []; },
    contains(x, y) { return active() && viewports().some(v => x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h); },
    // The actual panel root includes XR side yaw, camera pose and pixel scale.
    // Intersect its local z=0 face; do not reconstruct a camera-facing plane.
    rayToDesign(ray) {
      if (!active() || !ray?.origin || !ray.direction) return null;
      const world = owner?.root?.getWorldTransform?.();
      if (!world) return null;
      const inverse = world.clone().invert();
      const origin = inverse.transformPoint(ray.origin), direction = inverse.transformVector(ray.direction);
      if (Math.abs(direction.z) <= 1e-6 * Math.hypot(direction.x, direction.y, direction.z)) return null;
      const distance = -origin.z / direction.z;
      if (!Number.isFinite(distance) || distance < 0) return null;
      const x = owner.x + origin.x + direction.x * distance, y = owner.y - origin.y - direction.y * distance;
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
    },
    scrollBy(delta) {
      if (!active() || !Number.isFinite(delta) || delta === 0) return false;
      return motion.scrollTo(toValue(toPixels(motion.target) + delta));
    },
  });
  let entries = REGIONS.get(menu);
  if (!entries) REGIONS.set(menu, entries = new Set());
  // Quiet hosts still replace screens: do not retain every retired body until
  // the next wheel/stick/drag asks for regions. Reuse the existing lifetime test.
  for (const entry of entries) if (entry.expired()) entries.delete(entry);
  entries.add({ region, expired, active });
  return region;
}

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
export function scrollMotion(menu, initial, limit, commit, apply, scrollMotions, owner, region) {
  const m = { owner, region: null, continuous: false, value: initial, target: initial, busy: false, arrows: [], start: 0, lastTick: 0, from: initial,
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
      m.busy = false; m.continuous = false; commit(m.target); m.paint();
    },
    // Continuous input may retarget in flight; arrows keep their existing tween.
    scrollTo(value) {
      const next = Math.max(0, Math.min(m.limit(), value));
      if (!Number.isFinite(next) || next === m.target) return false;
      if (!m.busy) m.lastTick = performance.now();
      m.target = next; m.continuous = true; m.busy = m.value !== next;
      commit(next); m.paint(); return true;
    },
    move(delta) {
      if (m.busy) return;
      const next = Math.max(0, Math.min(m.limit(), m.target + delta));
      if (next === m.target) return;
      m.from = m.value; m.target = next; m.lastTick = m.start = performance.now(); m.busy = true; m.continuous = false;
      commit(next); m.paint();
    },
    tick(now) {
      if (!m.busy) return;
      if (m.continuous) {
        // Retargeted wheel/stick/drag travel keeps a short, frame-rate independent
        // response instead of restarting a 300ms ease on every input sample.
        const dt = Math.min(50, Math.max(0, now - m.lastTick));
        m.lastTick = now;
        m.value += (m.target - m.value) * (1 - Math.exp(-dt / 70));
        if (Math.abs(m.target - m.value) < .001) { m.value = m.target; m.busy = false; }
        m.paint(); return;
      }
      // Preserve visible travel after a render stall; ordinary frame timing is unchanged.
      m.start += Math.max(0, now - m.lastTick - 50);
      m.lastTick = now;
      const p = Math.min(1, Math.max(0, (now - m.start) / 300)), ease = p * p * (3 - 2 * p);
      m.value = m.from + (m.target - m.from) * ease;
      if (p === 1) m.busy = false;
      m.paint();
    },
  };
  scrollMotions?.add(m);
  if (region) m.region = registerRegion(menu, m, scrollMotions, region);
  return m;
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
