// @ts-check
// Home-v2 scrolling artwork and hit-region rules, without screen-owned registries.
import { disableTarget } from './bars.js';
import { scrollFadeMask } from './v2-common.js';

// Registrations belong to the existing motion/owner lifetime, not another loop.
const REGIONS = new WeakMap();

/** Live eligible native scroll regions, smallest viewport first for nested routing.
 * Host converts wheel/stick/drag input to design-frame pixels and calls scrollBy.
 * Positive deltas move content up/left. Choose the innermost hovered area once
 * and consume its input even when scrollBy returns false (at an end or zero range).
 * A false result means no travel, never permission to chain to a parent/page.
 */
export function getScrollRegions(menu) {
  const entries = REGIONS.get(menu);
  if (!entries) return [];
  const result = [];
  for (const entry of entries) {
    if (entry.expired()) { entry.region.cancelDrag(); entries.delete(entry); }
    else if (entry.active() && entry.region.viewports.length) result.push(entry.region);
  }
  const area = r => Math.min(...r.viewports.map(v => v.w * v.h));
  return result.sort((a, b) => area(a) - area(b));
}

/** Mount once per flat canvas. toDesign converts viewport CSS coordinates to live design pixels.
 * @param {object} menu
 * @param {{canvas:HTMLCanvasElement,toDesign:(clientX:number,clientY:number)=>{x:number,y:number}|null,enabled?:()=>boolean}} options
 */
export function mountScrollInput(menu, { canvas, toDesign, enabled = () => true }) {
  const win = canvas.ownerDocument.defaultView;
  const listeners = new AbortController();
  const capture = { capture: true, signal: listeners.signal };
  let hover = null, drag = null, suppress = null;
  // One finger scrolls like a mouse drag. Without this the browser takes the gesture for the page.
  canvas.style?.setProperty('touch-action', 'none');
  const drags = e => e.pointerType === 'mouse' || (e.pointerType === 'touch' && e.isPrimary !== false);
  const slop = e => e.pointerType === 'touch' ? 10 : 6;
  const editing = el => el?.isContentEditable || el?.matches?.('input,textarea,select');
  const allowed = e => enabled() && !e.defaultPrevented && !editing(e.target) && !editing(canvas.ownerDocument.activeElement);
  // A finger scrolls even while a search field keeps its focus and keyboard.
  const canDrag = e => e.pointerType === 'touch' ? enabled() && !e.defaultPrevented && !editing(e.target) : allowed(e);
  const hit = point => point && getScrollRegions(menu).find(r => r.contains(point.x, point.y));
  const consume = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  function cancel() {
    hover = null;
    if (!drag) return;
    const { region, id, moved } = drag;
    drag = null;
    if (moved) region.cancelDrag();
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  canvas.addEventListener('wheel', e => {
    if (!allowed(e) || e.ctrlKey || e.metaKey || drag) return;
    const point = toDesign(e.clientX, e.clientY), region = hit(point);
    if (!region) return;
    consume(e);
    const horizontal = region.axis === 'x';
    const delta = horizontal ? (e.shiftKey && e.deltaY || e.deltaX || e.deltaY) : e.deltaY;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (horizontal ? canvas.clientWidth : canvas.clientHeight) : 1;
    const next = toDesign(e.clientX + Number(horizontal), e.clientY + Number(!horizontal));
    if (next) region.scrollBy(delta * unit * (next[region.axis] - point[region.axis]));
  }, { ...capture, passive: false });
  win.addEventListener('keydown', e => {
    if (!hover || drag || !allowed(e) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
    const region = hit(toDesign(hover.x, hover.y));
    if (!region) return;
    const keys = region.axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (!keys.includes(e.key)) return;
    consume(e); region.step(e.key === keys[0] ? -1 : 1);
  }, capture);
  canvas.addEventListener('pointerdown', e => {
    if (!drag) suppress = null;
    if (!drags(e) || e.button !== 0 || drag || !canDrag(e)) return;
    const start = toDesign(e.clientX, e.clientY), region = hit(start);
    if (region) drag = { id: e.pointerId, region, start, x: e.clientX, y: e.clientY, moved: false, time: e.timeStamp };
  }, capture);
  canvas.addEventListener('pointermove', e => {
    if (!drags(e)) return;
    if (e.pointerType === 'mouse') hover = { x: e.clientX, y: e.clientY };
    if (drag?.id !== e.pointerId) return;
    const { id } = drag, regions = getScrollRegions(menu);
    if (!canDrag(e) || !(e.buttons & 1) || !regions.includes(drag.region)) return cancel();
    if (!drag.moved) {
      const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
      if (Math.hypot(dx, dy) < slop(e)) return;
      // A touch starting on a carousel can still scroll its enclosing page.
      // Pick once, at the drag threshold, never chain at a list boundary.
      if (e.pointerType === 'touch' && dx !== dy) {
        const axis = dx > dy ? 'x' : 'y';
        if (drag.region.axis !== axis) drag.region = regions.find(r => r.axis === axis && r.contains(drag.start.x, drag.start.y)) ?? drag.region;
      }
      drag.moved = true; suppress = id;
      canvas.setPointerCapture(id);
      drag.region.beginDrag(drag.time);
    }
    consume(e);
    const point = toDesign(e.clientX, e.clientY);
    if (!point) return cancel();
    const { region } = drag;
    region.dragBy(drag.start[region.axis] - point[region.axis], e.timeStamp);
    drag.start = point;
  }, capture);
  canvas.addEventListener('pointerleave', () => { hover = null; if (!drag?.moved) cancel(); }, capture);
  win.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    const { moved, region } = drag;
    drag = null;
    if (moved) {
      if (canDrag(e)) region.endDrag(e.timeStamp); else region.cancelDrag();
    }
  }, capture);
  canvas.addEventListener('click', e => {
    if (suppress !== null && e.detail && (!('pointerId' in e) || e.pointerId === suppress)) { suppress = null; consume(e); }
  }, capture);
  for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, e => {
    if (drag && e.pointerId === drag.id) cancel();
  }, capture);
  win.addEventListener('blur', cancel, capture);
  return () => { listeners.abort(); cancel(); };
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
  const eligible = () => !expired() && motion.limit() >= 0 && !(owner &&
    (owner.disabled || owner.hidden || owner.menuMasked || owner.removing || owner.want === 0 || owner.show < .99));
  motion.eligible = eligible;
  const active = () => {
    if (eligible()) return true;
    motion.cancelDrag(true); return false;
  };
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
    step(direction) {
      if (!active()) return false;
      if (config.snap || stops) return motion.scrollTo(Math.round(motion.target) + direction);
      return region.scrollBy(direction * 100);
    },
    scrollBy(delta) {
      if (!active() || !Number.isFinite(delta) || delta === 0) return false;
      return motion.scrollTo(toValue(toPixels(motion.target) + delta));
    },
    // Positive deltas are design-pixel scroll travel, NOT pointer movement.
    // Hosts own pointer/XR capture, event times and gesture cleanup.
    beginDrag(now = performance.now()) {
      return active() && motion.beginDrag(now, toPixels, toValue);
    },
    dragBy(deltaPixels, now = performance.now()) {
      return active() && motion.dragBy(deltaPixels, now);
    },
    endDrag(now = performance.now()) { return active() && motion.endDrag(now); },
    cancelDrag() { return motion.cancelDrag(!eligible()); },
  });
  let entries = REGIONS.get(menu);
  if (!entries) REGIONS.set(menu, entries = new Set());
  // Quiet hosts still replace screens: do not retain every retired body until
  // the next wheel/stick/drag asks for regions. Reuse the existing lifetime test.
  for (const entry of entries) if (entry.expired()) { entry.region.cancelDrag(); entries.delete(entry); }
  entries.add({ region, expired, active });
  return region;
}

/** Crop a moving plate to fixed viewports. Partially visible plates cannot select.
 * The optional Set belongs to the host's own layout/resize lifecycle.
 */
export function movingPart({ menu }, it, viewports, scrollParts) {
  // Keep viewport records live: Search/Preview move the same window on tab changes.
  viewports = Array.isArray(viewports) ? viewports : [viewports];
  const ctx = menu.context;
  const draw = it.draw, origin = { x: it.x, y: it.y, base: ctx.worldAt(it.x, it.y, it.depth) };
  let lastCrop = null;
  // One viewport can crop in the shader (same clip and fade, no repaint while scrolling).
  const shader = Boolean(it.setCrop) && viewports.length === 1;
  const dx = ctx.worldAt(it.x + 1, it.y, it.depth).sub(origin.base), dy = ctx.worldAt(it.x, it.y + 1, it.depth).sub(origin.base);
  it.draw = shader ? draw : (g, W, H, item) => {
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
    const panel = it.panelProjected && it.containingPanel;
    if (panel) {
      // Match the live cockpit plane, not the child's authored camera depth.
      // A projected base subtracted from worldAt(child.depth) invents Z travel.
      it.base.set(x - panel.x, panel.y - y, 0);
      panel.root.getWorldTransform().transformVector(it.base, it.base);
      it.base.add(panel.base);
    } else {
      it.base.set(origin.base.x + dx.x * ox + dy.x * oy, origin.base.y + dx.y * ox + dy.y * oy, origin.base.z + dx.z * ox + dy.z * oy);
    }
    const left = x - it.w / 2, top = y - it.h / 2;
    it.hidden = absent || !viewports.some(v => left < v.x + v.w && left + it.w > v.x && top < v.y + v.h && top + it.h > v.y);
    const full = viewports.some(v => left >= v.x - 0.01 && left + it.w <= v.x + v.w + 0.01 && top >= v.y - 0.01 && top + it.h <= v.y + v.h + 0.01);
    disableTarget(menu, it, busy || !full || it.hidden);
    // Disabled hit regions must not dim scrolling artwork.
    it.fade = (it.disabled ? 1 / 0.45 : 1) * (it.baseFade ?? 1);
    if (shader) {
      const v = viewports[0], l = v.x - left, t = v.y - top;
      const fx = Math.min(18, .49 * v.w), fy = Math.min(18, .49 * v.h);
      const cut = [left < v.x - 0.01, top < v.y - 0.01, left + it.w > v.x + v.w + 0.01, top + it.h > v.y + v.h + 0.01];
      // Uncut sides clip past the plate, so its anti-aliased edge survives.
      it.setCrop([cut[0] ? l : -4, cut[1] ? t : -4, cut[2] ? l + v.w : it.w + 4, cut[3] ? t + v.h : it.h + 4],
        [cut[0] ? fx : 0, cut[1] ? fy : 0, cut[2] ? fx : 0, cut[3] ? fy : 0]);
    }
    const crop = shader || full ? 'full' : viewports.map(v => [Math.max(0, v.x - left), Math.max(0, v.y - top), Math.min(it.w, v.x + v.w - left), Math.min(it.h, v.y + v.h - top)].join(',')).join(';');
    if (!it.hidden && crop !== lastCrop) {
      // Budgeted parts coming back into view repaint through the queue, like first paints.
      if (lastCrop === null && shader && it.budgeted && it.tex) it.queued = true;
      // A deferred first paint has not happened yet; it uses this draw and place when it does.
      else if (lastCrop === null && it.pendingPaint && !it.tex) { /* painted on a later update */ }
      else it.redraw();
    }
    // A shader-clipped page can retain the full texture across viewport exits.
    lastCrop = it.hidden && !(shader && viewports[0].reuseTexture) ? null : crop;
    it.root.enabled = !it.hidden && !((it.queued || it.pendingPaint) && !it.tex) && it.show > 0.001;
    if (it.show >= 0.99) it.root.setPosition(it.base);
  };
}

/** One motion per viewport, at most50ms progress per stalled frame.
 * Host calls tick(now), owns its optional Set and commits offsets through commit(next).
 * Region options snap:true and onSettled(value) opt into rounded/index resting
 * positions and a final presentation callback. Neither construction nor reset
 * notifies. Wheel/retarget retains its70ms ease; arrow travel remains300ms.
 * Drag velocity is sampled in design px/ms (capped at3), recent release <=80ms
 * uses analytic220ms exponential decay, stopping at .02px/ms or1200ms elapsed.
 * No event listeners, independent ticker, timers or domain state are created.
 */
export function scrollMotion(menu, initial, limit, commit, apply, scrollMotions, owner, region) {
  let pending = false, sampleTime = 0, velocity = 0, throwTime = 0, muted = false;
  let toPixels = value => value, toValue = pixels => pixels;
  // Keep travel continuous across the seam; the carousel maps positions to cards.
  const wraps = region?.wrap === true;
  const clamp = value => wraps ? value : Math.max(0, Math.min(m.limit(), value));
  const eligible = () => m.eligible ? m.eligible() : !(owner &&
    (owner.alive === false || owner.disabled || owner.hidden || owner.menuMasked || owner.removing || owner.want === 0));
  const m = { owner, region: null, eligible: null, dragging: false, throwing: false,
    continuous: false, value: initial, target: initial, busy: false, arrows: [], start: 0, lastTick: 0, from: initial,
    limit: typeof limit === 'function' ? limit : () => limit,
    paint(mute = false) {
      muted = mute;
      apply(m.value, m.busy || mute);
      const lim = m.limit();
      m.arrows.forEach((it, i) => {
        const disabled = mute || m.busy || (!wraps && (i === 0 ? m.target <= 0 : m.target >= lim));
        if (disableTarget(menu, it, disabled)) it.redraw();
      });
    },
    // Cancellation never snaps/notifies. Invalid owners retain muted hit targets.
    cancelDrag(mute = false) {
      const wasBusy = m.busy || m.dragging || m.throwing;
      const prior = m.target;
      m.dragging = m.throwing = m.busy = m.continuous = false;
      pending = false; velocity = 0; m.target = m.value = clamp(m.value);
      if (prior !== m.target) commit(m.target);
      if (wasBusy) m.paint(mute);
      return wasBusy;
    },
    reset(value) {
      m.value = m.target = m.from = Number.isFinite(value) ? clamp(value) : 0;
      m.busy = m.continuous = m.dragging = m.throwing = false;
      pending = false; velocity = 0; commit(m.target); m.paint();
    },
    // One callback after actual completed travel, never construction/reset/cancel.
    complete(now) {
      m.dragging = m.throwing = false; velocity = 0;
      const snapped = region?.snap === true ? clamp(Math.round(m.value)) : m.value;
      if (Math.abs(snapped - m.value) > .001) {
        m.target = snapped; m.continuous = m.busy = true;
        m.lastTick = now; pending = true; commit(snapped); m.paint(); return;
      }
      m.value = m.target = snapped; m.busy = m.continuous = false;
      m.paint();
      if (pending) { pending = false; region?.onSettled?.(m.value); }
    },
    // Continuous input may retarget in flight; arrows keep their existing tween.
    scrollTo(value) {
      if (!eligible()) { m.cancelDrag(true); return false; }
      if (!Number.isFinite(value)) return false;
      const next = clamp(value);
      if (next === m.target) return false;
      const now = performance.now();
      if (!m.busy || m.dragging || m.throwing) m.lastTick = now;
      m.dragging = m.throwing = false; velocity = 0;
      m.target = next; m.continuous = true; m.busy = m.value !== next;
      pending = true; commit(next);
      if (m.busy) m.paint(); else m.complete(now);
      return true;
    },
    move(delta) {
      if (!eligible()) { m.cancelDrag(true); return; }
      if (m.busy || !Number.isFinite(delta)) return;
      const next = clamp(m.target + delta);
      if (next === m.target) return;
      m.from = m.value; m.target = next; m.lastTick = m.start = performance.now();
      m.busy = true; m.continuous = false; pending = true;
      commit(next); m.paint();
    },
    beginDrag(now, pixels, value) {
      if (!eligible() || !(m.limit() > 0) || !Number.isFinite(now)) return false;
      toPixels = pixels; toValue = value;
      m.dragging = m.busy = true; m.throwing = m.continuous = false;
      m.target = m.value; velocity = 0; sampleTime = m.lastTick = now;
      commit(m.target); m.paint(); return true;
    },
    dragBy(deltaPixels, now) {
      if (!m.dragging || !eligible() || !Number.isFinite(deltaPixels) || !Number.isFinite(now) || now < sampleTime) return false;
      const previous = toPixels(m.value), next = clamp(toValue(previous + deltaPixels));
      const travelled = toPixels(next) - previous, dt = now - sampleTime;
      // Long/zero-time samples cannot invent an instantaneous release flick.
      velocity = dt > 0 && dt <= 80 ? Math.max(-3, Math.min(3, travelled / dt)) : 0;
      sampleTime = now; m.lastTick = now;
      if (next === m.value) return false;
      m.value = m.target = next; pending = true; commit(next); m.paint(); return true;
    },
    endDrag(now) {
      if (!m.dragging || !eligible() || !Number.isFinite(now) || now < sampleTime) return false;
      m.dragging = false;
      if (now - sampleTime <= 80 && Math.abs(velocity) >= .02) {
        m.throwing = m.busy = true; throwTime = 0; m.lastTick = now;
      } else m.complete(now);
      return true;
    },
    tick(now) {
      if (!eligible()) { m.cancelDrag(true); return; }
      // A temporarily hidden/disabled owner can return; release its one-shot
      // gesture mute once, without restarting travel or emitting settlement.
      if (muted) m.paint();
      if (!m.busy || m.dragging || !Number.isFinite(now) || now <= m.lastTick) return;
      const dt = Math.min(50, now - m.lastTick);
      if (m.throwing) {
        m.lastTick = now; throwTime += dt;
        const decay = Math.exp(-dt / 220), pixels = toPixels(m.value);
        const next = clamp(toValue(pixels + velocity * 220 * (1 - decay)));
        m.value = m.target = next; velocity *= decay; commit(next);
        if ((!wraps && (next === 0 || next === m.limit())) || Math.abs(velocity) < .02 || throwTime >= 1200) m.complete(now);
        else m.paint();
        return;
      }
      if (m.continuous) {
        m.lastTick = now;
        m.value += (m.target - m.value) * (1 - Math.exp(-dt / 70));
        if (Math.abs(m.target - m.value) < .001) { m.value = m.target; m.complete(now); }
        else m.paint();
        return;
      }
      // Preserve visible travel after a render stall; ordinary frame timing is unchanged.
      m.start += Math.max(0, now - m.lastTick - 50);
      m.lastTick = now;
      const p = Math.min(1, Math.max(0, (now - m.start) / 300)), ease = p * p * (3 - 2 * p);
      m.value = m.from + (m.target - m.from) * ease;
      if (p === 1) m.complete(now); else m.paint();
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
      if (motion.owner && !motion.owner.alive) { motion.cancelDrag?.(true); motions.delete(motion); }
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
