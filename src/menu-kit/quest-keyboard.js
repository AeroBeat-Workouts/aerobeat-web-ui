// @ts-check

import { menuMetrics, menuLayout, strokeWidth } from './metrics.js';
import { rr, T, textFont } from './kit.js';

// A floating clone of the Quest system keyboard, drawn with normal kit parts.
// Call contract: onKey(ch | 'back'), onDone(value), onHide(value), mode, doneName (the hide key).
// The keyboard also keeps its own readout value; Enter calls onDone(value).
const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm,.'];
const HINTS = ['1234567890', '@#$&*()\'"', '%-+=/;:!?'];
const SYMBOL_EDGES = ['_', '~'];
const COLORS = Object.freeze({
  slabTop: '#2e3440', slabBottom: '#1f2a30', readout: 'rgba(255,255,255,0.07)',
  key: '#3b4450', hover: '#4c5665', press: '#5f6a7b', text: '#eef1f5', hint: '#9ba5b1',
  enter: '#0064e0', enterHover: '#1a77f2', enterPress: '#3b8cf7',
});
const DOUBLE_SHIFT_MS = 400;
// Where the Quest system keyboard appears: in front of and below the eyes, tilted up toward them.
const WORLD_AHEAD = 0.45, WORLD_BELOW = 0.35;
const PRESS_MS = 120;
// n96wl: a grip-grab moves the VR keyboard; its pose relative to the head is saved here.
export const KEYBOARD_POSE_KEY = 'aerobeat.vrKeyboardPose';
// A saved pose further than this from the eyes (or not in front of them) is out of reach.
const REACH_MIN = 0.2, REACH_MAX = 1.0, AHEAD_MIN = 0.1;

/**
 * Bounds use centre coordinates: {x,y,w,h,depth?,inner?}; inner (default 24) is an inset on every edge.
 * Returns the slab plus every key part; remove them all to dismiss.
 * Optional value seeds the readout; maxLength caps it (onKey still fires).
 * world: true (VR) floats it in world space below the real head, independent of the panels; bounds are ignored.
 * float: true keeps a flat keyboard off every panel and over the rest of the menu (webcam).
 * In world mode a squeeze (grip) on the slab grabs it: it follows the controller ray while the grip
 * is held, keeps facing the eyes, and its pose relative to the head is saved locally on release and
 * reused the next time (the default pose when nothing is saved or the saved one is out of reach).
 */
export function questKeyboard(kit, { x, y, bounds, mode = 'query', value = '', maxLength = Infinity,
  onKey, onDone, onHide, doneName = 'keyboard-done', world = false, float = world } = {}) {
  const metrics = kit.metrics ?? menuMetrics({}, kit.profile ?? 'vr');
  const panel = world ? { x: 800, y: 500, w: Infinity, h: Infinity, inner: 0, depth: WORLD_AHEAD }
    : bounds ?? kit.layout?.centre ?? menuLayout({}, { profile: metrics.id }).centre;
  const cx = x ?? panel.x, cy = y ?? panel.y;
  const { w, h, inner = 24, depth = kit.layout?.centre?.depth ?? 1.8 } = panel;
  const k = metrics.TARGET_MIN, gap = metrics.TARGET_GAP, pitch = k + gap;
  const pad = gap, readH = Math.round(k * 0.9);
  const rowW = 11 * k + 10 * gap;
  const slabW = rowW + 2 * pad, slabH = pad + readH + gap + 4 * k + 3 * gap + pad;
  if (![cx, cy, inner, depth].every(Number.isFinite) || !world && ![w, h].every(Number.isFinite) || inner < 0 || depth <= 0) {
    throw new RangeError('Keyboard bounds require finite x/y/w/h, nonnegative inner and positive depth');
  }
  if (w < slabW + 2 * inner || h < slabH + 2 * inner) {
    throw new RangeError(`Keyboard bounds insufficient: requires at least ${slabW + 2 * inner}×${slabH + 2 * inner} design pixels including ${inner}px inner inset; received ${w}×${h} (${metrics.id})`);
  }
  const stroke = (u) => strokeWidth(u, metrics);
  let text = Array.from(String(value)).slice(0, maxLength).join('');
  let page = 'letters';
  /** @type {'off'|'once'|'lock'} */
  let shift = 'off';
  let lastShift = -Infinity;

  // World parts are never projected onto a menu panel and draw over everything.
  const own = float ? { panel: false, overlay: true } : {}, order = float ? 900 : 151;
  // Key faces are copied into row plates right away, so the keyboard never waits for a page's paint budget.
  const budget = kit.paintBudget;
  if (budget) kit.paintBudget = null;
  const slab = kit.add({ kind: 'plate', noMat: true, name: 'keyboard-slab', x: cx, y: cy, w: slabW, h: slabH,
    depth, order, text, draw: drawSlab, ...own });
  const keys = [];
  const left = cx - rowW / 2, top = cy - slabH / 2;
  const rowY = (ri) => top + pad + readH + gap + k / 2 + ri * pitch;
  const add = (name, face, px, ri, width, onSelect) => {
    const key = kit.add({ kind: 'plate', noMat: true, name, x: px + width / 2, y: rowY(ri), w: width, h: k,
      size: metrics.BODY, depth, order: order + 1, ...own, ...face, draw: drawKey,
      onSelect: (part, input) => { press(key); onSelect(part, input); } });
    key.root?.tags?.add('ray-overlay');
    keys.push(key);
    return key;
  };
  const col = (c) => left + c * pitch;
  const span = (n) => n * k + (n - 1) * gap;

  // Rows 1–3: letters, with digits/symbols as corner hints.
  const slots = [];
  LETTERS.forEach((row, ri) => [...row].forEach((ch, ci) => {
    const px = ri === 1 ? col(ci) + pitch / 2 : col(ci + (ri === 2 ? 1 : 0));
    const key = add('key-' + ch, {}, px, ri, k, () => type(key.label));
    key.slot = [ri, ci];
    slots.push(key);
  }));
  add('key-back', { icon: 'back' }, col(10), 0, k, () => emit('back'));
  const enterX = col(9) + pitch / 2;
  add('key-enter', { icon: 'enter', tone: 'enter' }, enterX, 1, left + rowW - enterX, () => onDone?.(text));
  const shifts = [add('key-shift', {}, col(0), 2, k, () => shiftKey(0)),
    add('key-shift-right', {}, col(10), 2, k, () => shiftKey(1))];
  // Row 4: !123, space (with email helpers) and keyboard-hide.
  const toggle = add('key-symbols', { small: true }, col(0), 3, k, () => { page = page === 'letters' ? 'symbols' : 'letters'; relabel(); });
  const email = mode === 'email';
  if (email) add('key-email-at', { label: '@' }, col(1), 3, k, () => emit('@'));
  add('key-space', { label: '' }, col(email ? 2 : 1), 3, span(email ? 7 : 9), () => emit(' '));
  if (email) add('key-email-dot', { label: '.' }, col(9), 3, k, () => emit('.'));
  add(doneName, { icon: 'hide' }, col(10), 3, k, () => (onHide ?? onDone)?.(text));
  relabel();
  // Keep native ray targets, but draw the key faces in four rows on the same plane.
  const rows = [];
  if (metrics.id === 'vr' && kit.menu?.app?.on && keys.every(key => key.plate?.render && key.canvas)) {
    for (let ri = 0; ri < 4; ri++) {
      const members = keys.filter(key => key.y === rowY(ri));
      for (const key of members) {
        for (const mesh of key.plate.render.meshInstances) mesh.visible = false;
      }
      const row = kit.add({ kind: 'plate', panel: false, noMat: true, name: `keyboard-row-${ri}`,
        x: cx, y: rowY(ri), w: rowW, h: k, depth, order: order + 1, ...own,
        draw(g) {
          for (const key of members) {
            g.drawImage(key.canvas, key.x - left - key.w / 2, 0, key.w, k);
            key.paintedCanvas = key.canvas;
          }
        } });
      rows.push({ row, members });
    }
  }
  if (budget) kit.paintBudget = budget;
  const parts = [slab, ...keys, ...rows.map(({ row }) => row)];
  const pose = world ? worldPose(kit, parts, cx, cy, depth, slabW, slabH) : null;

  function relabel() {
    const letters = page === 'letters';
    for (const key of slots) {
      const [ri, ci] = key.slot, ch = LETTERS[ri][ci];
      key.set({ label: letters ? (shift === 'off' ? ch : ch.toUpperCase()) : HINTS[ri][ci], hint: letters ? HINTS[ri][ci] : '' });
    }
    shifts.forEach((key, i) => key.set(letters ? { icon: 'shift', shift, label: '' } : { icon: null, label: SYMBOL_EDGES[i] }));
    toggle.set({ label: letters ? '!123' : 'ABC' });
  }
  function emit(ch) {
    if (ch === 'back') text = Array.from(text).slice(0, -1).join('');
    else if (Array.from(text).length < maxLength) text += ch;
    slab.set({ text });
    // A host typing at its own caret returns the resulting text for the readout.
    const typed = onKey?.(ch);
    if (typeof typed === 'string' && typed !== text) { text = typed; slab.set({ text }); }
  }
  function type(ch) {
    emit(ch);
    if (shift === 'once' && page === 'letters') { shift = 'off'; relabel(); }
  }
  function shiftKey(i) {
    if (page !== 'letters') { emit(SYMBOL_EDGES[i]); return; }
    const now = Date.now();
    shift = shift === 'lock' ? 'off' : shift === 'once' && now - lastShift < DOUBLE_SHIFT_MS ? 'lock' : shift === 'once' ? 'off' : 'once';
    lastShift = now;
    relabel();
  }
  function press(key) {
    key.set({ pressed: true });
    setTimeout(() => { if (key.alive !== false) key.set({ pressed: false }); }, PRESS_MS);
  }

  // Hover is a brighter key: follow the host's native target hover each frame.
  // Detach exactly once, when the keys are gone or the kit is disposed.
  const app = kit.menu?.app;
  let attached = Boolean(app?.on), unregister = null;
  let offSqueeze = pose && kit.menu?.xr?.onGrab ? kit.menu.xr.onGrab((o, d, source) => pose.grab(o, d, source)) : null;
  const detach = () => {
    if (attached) { attached = false; app.off?.('update', onUpdate); }
    pose?.release(); offSqueeze?.(); offSqueeze = null;
    unregister?.(); unregister = null;
  };
  const onUpdate = () => {
    if (keys.every(key => key.alive === false)) { detach(); return; }
    pose?.follow(kit.menu.xr.ray?.(pose.source));
    for (const key of keys) {
      const hot = Boolean(key.target?.hover && !key.target?.disabled);
      if (hot !== Boolean(key.hot)) key.set({ hot });
    }
    for (const { row, members } of rows) {
      if (row.alive && members.some(key => key.paintedCanvas !== key.canvas)) row.redraw();
    }
  };
  if (attached) app.on('update', onUpdate);
  unregister = kit.onDispose?.(detach) ?? null;

  function drawSlab(g, sw, sh, it) {
    const r = k * 0.42;
    g.save(); rr(g, 0, 0, sw, sh, r); g.clip();
    const fill = g.createLinearGradient(0, 0, 0, sh);
    fill.addColorStop(0, COLORS.slabTop); fill.addColorStop(1, COLORS.slabBottom);
    g.fillStyle = fill; g.fillRect(0, 0, sw, sh);
    g.fillStyle = COLORS.readout; g.fillRect(0, 0, sw, pad + readH);
    // Readout: the typed text, tail kept visible, then a caret.
    const size = metrics.BODY, baseline = (pad + readH) / 2 + size * 0.36, x0 = pad + k * 0.25, max = sw - 2 * x0;
    g.font = textFont({ size, weight: 400 });
    let shown = String(it.text ?? '');
    if (g.measureText(shown).width > max) {
      while (shown.length > 1 && g.measureText('…' + shown).width > max) shown = shown.slice(1);
      shown = '…' + shown;
    }
    const tw = shown ? T(g, shown, x0, baseline, { size, weight: 400, color: COLORS.text }) : 0;
    g.fillStyle = COLORS.text;
    g.fillRect(x0 + tw + size * 0.12, baseline - size * 0.82, stroke(2), size * 1.05);
    g.restore();
  }

  function drawKey(g, kw, kh, it) {
    const enter = it.tone === 'enter';
    const fill = it.pressed ? (enter ? COLORS.enterPress : COLORS.press)
      : it.hot ? (enter ? COLORS.enterHover : COLORS.hover) : (enter ? COLORS.enter : COLORS.key);
    const s = it.pressed ? 0.93 : 1;
    g.save();
    g.translate(kw / 2, kh / 2); g.scale(s, s); g.translate(-kw / 2, -kh / 2);
    rr(g, 0, 0, kw, kh, k * 0.2); g.fillStyle = fill; g.fill();
    const u = k * 0.2, ink = COLORS.text;
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = stroke(u * 0.22); g.lineJoin = 'round'; g.lineCap = 'round';
    const at = (px, py) => [kw / 2 + px * u, kh / 2 + py * u];
    const path = (pts, close = true) => { g.beginPath(); pts.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](...at(px, py))); if (close) g.closePath(); };
    if (it.icon === 'back') {
      path([[-1.25, 0], [-0.6, -0.75], [1.2, -0.75], [1.2, 0.75], [-0.6, 0.75]]); g.fill();
      g.strokeStyle = fill; g.lineWidth = stroke(u * 0.2);
      path([[-0.05, -0.35], [0.65, 0.35]], false); g.stroke(); path([[0.65, -0.35], [-0.05, 0.35]], false); g.stroke();
    } else if (it.icon === 'shift') {
      path([[0, -1.05], [1.0, 0], [0.45, 0], [0.45, 0.8], [-0.45, 0.8], [-0.45, 0], [-1.0, 0]]);
      if (it.shift === 'off') g.stroke(); else g.fill();
      if (it.shift === 'lock') { path([[-0.45, 1.2], [0.45, 1.2]], false); g.stroke(); }
    } else if (it.icon === 'enter') {
      g.lineWidth = stroke(u * 0.24);
      path([[-0.85, 0], [0.85, 0]], false); g.stroke(); path([[0.25, -0.6], [0.85, 0], [0.25, 0.6]], false); g.stroke();
    } else if (it.icon === 'hide') {
      g.lineWidth = stroke(u * 0.18);
      rr(g, ...at(-1.1, -0.95), 2.2 * u, 1.35 * u, u * 0.2); g.stroke();
      for (const [px, py] of [[-0.6, -0.55], [-0.2, -0.55], [0.2, -0.55], [0.6, -0.55], [-0.6, -0.15], [0.6, -0.15]]) {
        g.beginPath(); g.arc(...at(px, py), u * 0.1, 0, Math.PI * 2); g.fill();
      }
      path([[-0.3, -0.15], [0.3, -0.15]], false); g.stroke();
      path([[-0.45, 0.75], [0, 1.15], [0.45, 0.75]], false); g.stroke();
    }
    if (it.label) {
      const size = it.small ? metrics.TEXT_MIN : metrics.BODY;
      T(g, it.label, kw / 2, kh / 2 + size * 0.36, { size, weight: 600, align: 'center', color: ink, max: kw - 8 });
    }
    if (it.hint) T(g, it.hint, kw - k * 0.14, k * 0.33, { size: metrics.TEXT_MIN, weight: 400, align: 'right', color: COLORS.hint });
    g.restore();
  }

  return parts;
}

/** Rotation that turns the slab face (+z) toward the eyes from centre c: heading, then tilt. */
function faceEyes(pc, c, head) {
  const v = head.clone().sub(c);
  const yaw = Math.atan2(v.x, v.z) * 180 / Math.PI, tilt = Math.atan2(v.y, Math.hypot(v.x, v.z)) * 180 / Math.PI;
  return new pc.Quat().mul2(new pc.Quat().setFromEulerAngles(0, yaw, 0), new pc.Quat().setFromEulerAngles(-tilt, 0, 0));
}

/** The saved head-relative offset {right, up, ahead} (metres), or null when absent or out of reach. */
export function readKeyboardPose(storage = globalThis.localStorage) {
  let p = null;
  try { p = JSON.parse(storage?.getItem(KEYBOARD_POSE_KEY) ?? 'null'); } catch { return null; }
  if (!p || ![p.right, p.up, p.ahead].every(Number.isFinite)) return null;
  const reach = Math.hypot(p.right, p.up, p.ahead);
  return reach >= REACH_MIN && reach <= REACH_MAX && p.ahead >= AHEAD_MIN ? { right: p.right, up: p.up, ahead: p.ahead } : null;
}

/**
 * Pose every part rigidly around one centre near the real head: the saved offset when it is in
 * reach, else ahead of and below the eyes. Returns the grab controller for a grip drag.
 */
function worldPose(kit, parts, cx, cy, depth, slabW, slabH) {
  const ctx = kit.ctx, pc = kit.pc;
  const headNow = () => ctx.headPosition ?? ctx.cameraPosition ?? ctx.camera.getPosition();
  const heading = () => {
    const f = ctx.camera.forward ?? ctx.cameraRotation?.transformVector(new pc.Vec3(0, 0, -1), new pc.Vec3()) ?? new pc.Vec3(0, 0, -1);
    const r = Math.hypot(f.x, f.z) > 1e-6 ? Math.atan2(-f.x, -f.z) : 0;
    return { ahead: new pc.Vec3(-Math.sin(r), 0, -Math.cos(r)), right: new pc.Vec3(Math.cos(r), 0, -Math.sin(r)) };
  };
  const s = ctx.pxAt(depth);
  // Keys sit 1 mm proud of the slab.
  const local = parts.map((part, i) => new pc.Vec3((part.x - cx) * s, -(part.y - cy) * s, i ? 0.001 : 0));
  const half = { x: slabW * s / 2, y: slabH * s / 2 };
  let centre = new pc.Vec3(), rotation = new pc.Quat();
  function place(c) {
    centre = c; rotation = faceEyes(pc, c, headNow());
    const offset = new pc.Vec3();
    parts.forEach((part, i) => {
      rotation.transformVector(local[i], offset);
      part.base = centre.clone().add(offset);
      part.root.setPosition(part.base); part.root.setRotation(rotation);
    });
  }
  const at = (offset) => {
    const head = headNow(), h = heading();
    return head.clone().add(h.right.clone().mulScalar(offset.right)).add(h.ahead.clone().mulScalar(offset.ahead)).add(new pc.Vec3(0, offset.up, 0));
  };
  place(at(readKeyboardPose() ?? { right: 0, up: -WORLD_BELOW, ahead: WORLD_AHEAD }));

  let drag = null;
  const api = {
    get source() { return drag?.source; },
    /** A squeeze whose ray meets the slab grabs it at that point. */
    grab(o, d, source) {
      if (drag || parts.every(part => part.alive === false)) return false;
      const n = rotation.transformVector(new pc.Vec3(0, 0, 1), new pc.Vec3()), dn = d.dot(n);
      if (Math.abs(dn) < 1e-6) return false;
      const t = centre.clone().sub(o).dot(n) / dn;
      if (!(t > 0)) return false;
      const hit = d.clone().mulScalar(t).add(o);
      const p = rotation.clone().invert().transformVector(hit.clone().sub(centre), new pc.Vec3());
      if (Math.abs(p.x) > half.x || Math.abs(p.y) > half.y) return false;
      drag = { source, distance: t, hold: new pc.Vec3(p.x, p.y, 0) };
      return true;
    },
    /** While the grip is held the grabbed point stays on the ray; the slab keeps facing the eyes. */
    follow(ray) {
      if (!drag) return;
      if (!ray?.squeezing) { api.release(); return; }
      const point = ray.d.clone().mulScalar(drag.distance).add(ray.o);
      const turn = faceEyes(pc, point, headNow());
      place(point.sub(turn.transformVector(drag.hold, new pc.Vec3())));
    },
    /** Ends a grab and saves the pose relative to the head, when it is in reach. */
    release() {
      if (!drag) return;
      drag = null;
      const head = headNow(), h = heading(), v = centre.clone().sub(head);
      const offset = { right: v.dot(h.right), up: v.y, ahead: v.dot(h.ahead) };
      const reach = Math.hypot(offset.right, offset.up, offset.ahead);
      if (reach < REACH_MIN || reach > REACH_MAX || offset.ahead < AHEAD_MIN) return;
      try { globalThis.localStorage?.setItem(KEYBOARD_POSE_KEY, JSON.stringify(offset)); } catch { /* storage unavailable: keep the session pose only */ }
    },
  };
  return api;
}
