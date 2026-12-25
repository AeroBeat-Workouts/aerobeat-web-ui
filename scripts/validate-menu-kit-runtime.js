// @ts-check
// Actual kit lifecycle with explicit synthetic engine adapters. Source-only: no GPU/pixel/Quest proof.
import assert from 'node:assert/strict';
import { bindMenuTheme } from '../src/menu-kit/theme-bindings.js';
import { createKit, glyph, hairline, toggle } from '../src/menu-kit/kit.js';
import { SIZE_PROFILES, menuLayout } from '../src/menu-kit/metrics.js';
import { setTheme } from '../src/menu-kit/themes.js';
import { createVideoPanel, videoPanelLayout } from '../src/menu-kit/video-panel.js';
import { buildHomeV2Bars, header, button as barButton, part, disableTarget } from '../src/menu-kit/bars.js';
import { mock } from 'node:test';
import { showMenuToast, headerUtilities, mountScrollInput } from '../src/menu-kit/index.js';
import { modalPopup } from '../src/menu-kit/controls.js';
import { questKeyboard } from '../src/menu-kit/quest-keyboard.js';
import { hoverTip } from '../src/menu-kit/v2-common.js';
import { movingPart, scrollMotion, getScrollRegions } from '../src/menu-kit/scroll.js';
import { sphereMesh, torusMesh, roundedBox } from '../../aerobeat-theme-frutiger-aqua/src/primitives.js';
// Use installed engine math only: no device, app, renderer or browser is started.
const previousPc = globalThis.pc;
let native;
try {
  await import('../../aerobeat-web-renderer/node_modules/playcanvas/build/playcanvas.js');
  native = globalThis.pc;
} finally {
  if (previousPc === undefined) delete globalThis.pc; else globalThis.pc = previousPc;
}
const { Vec3, Mat4, Quat, GraphNode, BoundingBox } = native;
// Source-only native matrix regression: ray routing uses the rendered face,
// including side yaw, parent camera pose and design-pixel scale (no GPU/Quest).
{
  const menu = {}, motions = new Set(), parent = new GraphNode('scroll-camera-pose');
  parent.setLocalPosition(.4, -.2, .1); parent.setLocalEulerAngles(-5, 18, 3);
  for (const yaw of [-18, 0, 18]) {
    const root = new GraphNode(`scroll-face-${yaw}`); parent.addChild(root);
    root.setLocalPosition(yaw / 30, .5, -2.5); root.setLocalEulerAngles(0, yaw, 0); root.setLocalScale(.0025, .0025, .0025);
    const owner = { root, x: yaw < 0 ? 220 : yaw > 0 ? 1380 : 800, y: 500, alive: true, show: 1, want: 1 };
    const region = scrollMotion(menu, 0, 4, () => {}, () => {}, motions, owner,
      { axis: 'y', viewports: [{ x: owner.x - 100, y: 400, w: 200, h: 200 }], pixelsPerUnit: 60, owner }).region;
    const world = root.getWorldTransform(), point = world.transformPoint(new Vec3(35, -42, 0));
    const normal = world.transformVector(new Vec3(0, 0, 1)).normalize();
    const origin = point.clone().add(normal.clone().mulScalar(1.3)), direction = normal.clone().mulScalar(-1);
    const mapped = region.rayToDesign({ origin, direction });
    assert.ok(mapped && Math.abs(mapped.x - owner.x - 35) < .001 && Math.abs(mapped.y - owner.y - 42) < .001, `Exact native yawed face ${yaw}`);
    assert.ok(region.contains(mapped.x, mapped.y));
    assert.equal(region.rayToDesign({ origin, direction: normal }), null, 'Ray pointing away from face is behind');
    assert.equal(region.rayToDesign({ origin, direction: world.transformVector(new Vec3(1, 0, 0)) }), null, 'Parallel ray has no face hit');
    owner.want = 0; assert.equal(region.rayToDesign({ origin, direction }), null, 'Hidden region cannot map input'); owner.want = 1;
    root.setLocalPosition(yaw / 30 + .2, .5, -2.5);
    const movedPoint = root.getWorldTransform().transformPoint(new Vec3(35, -42, 0));
    const moved = region.rayToDesign({ origin: movedPoint.clone().add(normal), direction });
    assert.ok(moved && Math.abs(moved.x - owner.x - 35) < .001 && Math.abs(moved.y - owner.y - 42) < .001, 'Read live transform, not cached pose');
    owner.alive = false; assert.equal(region.rayToDesign({ origin, direction }), null);
  }
  motions.clear(); assert.equal(getScrollRegions(menu).length, 0);
}
// Native region/motion ABI, deterministic host event times (no DOM/event shim).
{
  const savedPerformance = globalThis.performance;
  let clock = 0;
  globalThis.performance = { now: () => clock };
  try {
    function fixture({ snap = false, initial = 0, limit = 50, stops } = {}) {
      const menu = {}, motions = new Set(), paints = [], commits = [], settled = [];
      const owner = { alive: true, show: 1, want: 1 };
      const motion = scrollMotion(menu, initial, limit, value => commits.push(value),
        (value, busy) => { assert.ok(Number.isFinite(value)); paints.push({ value, busy }); }, motions, owner,
        { axis: 'x', owner, viewports: [{ x: 0, y: 0, w: 500, h: 200 }],
          ...(stops ? { stops } : { pixelsPerUnit: 100 }), snap, onSettled: value => settled.push(value) });
      return { menu, motions, paints, commits, settled, owner, motion, region: motion.region };
    }
    function finish(f, hz = 60) {
      let frames = 0;
      while (f.motion.busy && frames++ < hz * 5) { clock += 1000 / hz; f.motion.tick(clock); }
      assert.equal(f.motion.busy, false, 'Motion always finishes within a finite frame bound');
      assert.ok(frames < hz * 5);
    }
    // Exercise the public router against real registered motions, not a mock region.
    function mountRouter(menu) {
      const win = new EventTarget();
      const canvas = Object.assign(new EventTarget(), { ownerDocument: { defaultView: win, activeElement: null },
        setPointerCapture() {}, hasPointerCapture: () => false });
      const off = mountScrollInput(menu, { canvas, toDesign: (x, y) => ({ x: x * 2, y: y * 2 }) });
      const send = (node, type, values = {}) => !node.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
        { pointerType: 'mouse', pointerId: 7, clientX: 100, clientY: 50, button: 0, buttons: 1, detail: 1, ...values }));
      return { win, canvas, send, off };
    }
    {
      const f = fixture({ snap: true }), { win, canvas, send, off } = mountRouter(f.menu);
      assert.ok(send(canvas, 'wheel', { deltaY: 50 })); assert.equal(f.motion.target, 1);
      send(canvas, 'pointermove'); assert.ok(!send(win, 'keydown', { key: 'ArrowDown' }));
      assert.ok(send(win, 'keydown', { key: 'ArrowRight' })); assert.equal(f.motion.target, 2);
      finish(f);
      send(canvas, 'pointerdown'); send(canvas, 'pointermove', { clientX: 98 }); send(win, 'pointerup');
      assert.ok(!send(canvas, 'click'), 'Small jitter preserves click');
      send(canvas, 'pointerdown'); send(canvas, 'pointermove', { clientX: 50 });
      assert.equal(f.motion.value, 3); send(win, 'pointerup'); assert.ok(send(canvas, 'click'), 'Drag eats click');
      finish(f);
      // One finger: under 10 px is a tap, more is a drag that cancels the tap; a second finger never drags.
      const touch = { pointerType: 'touch', pointerId: 9, isPrimary: true }, rest = f.motion.value;
      send(canvas, 'pointerdown', touch); send(canvas, 'pointermove', { ...touch, clientX: 91 }); send(win, 'pointerup', touch);
      assert.equal(f.motion.value, rest); assert.ok(!send(canvas, 'click', touch), 'Finger jitter stays a tap');
      send(canvas, 'pointerdown', touch); send(canvas, 'pointermove', { ...touch, clientX: 50 });
      assert.equal(f.motion.value, rest + 1, 'One finger scrolls');
      const second = { ...touch, pointerId: 10, isPrimary: false };
      send(canvas, 'pointerdown', second); send(canvas, 'pointermove', { ...second, clientX: 0 }); assert.equal(f.motion.value, rest + 1);
      send(win, 'pointerup', touch); assert.ok(send(canvas, 'click', touch), 'Finger drag cancels the tap');
      finish(f);
      const typing = f.motion.value; canvas.ownerDocument.activeElement = { matches: () => true };
      send(canvas, 'pointerdown', touch); send(canvas, 'pointermove', { ...touch, clientX: 50 }); send(win, 'pointerup', touch);
      assert.equal(f.motion.value, typing + 1, 'One finger scrolls while a field has focus');
      canvas.ownerDocument.activeElement = null;
      off(); assert.ok(!send(canvas, 'wheel', { deltaY: 50 }));
    }
    // The SDK router consumes input at the innermost viewport even without travel.
    {
      const menu = {}, motions = new Set();
      function nested(name, viewport, initial, limit, axis = 'y') {
        const owner = { alive: true, show: 1, want: 1, x: 0, y: 0, root: new GraphNode(name) };
        return scrollMotion(menu, initial, limit, () => {}, () => {}, motions, owner,
          { axis, owner, viewports: [viewport], pixelsPerUnit: 100 });
      }
      const outer = nested('outer', { x: 0, y: 0, w: 500, h: 400 }, 0, 10);
      const fitted = nested('fitted', { x: 130, y: 120, w: 80, h: 60 }, 0, 0);
      const inner = nested('inner-at-end', { x: 100, y: 100, w: 200, h: 150 }, 2, 2);
      const regions = getScrollRegions(menu);
      assert.ok(regions.length === 3 && regions[0] === fitted.region && regions[1] === inner.region && regions[2] === outer.region,
        'Nested discovery is smallest-first, including zero range');
      assert.equal(getScrollRegions(menu).find(r => r.contains(150, 140)), fitted.region, 'Fully fitted innermost area remains the hovered choice');
      const rayPoint = fitted.region.rayToDesign({ origin: new Vec3(150, -140, 1), direction: new Vec3(0, 0, -1) });
      assert.ok(rayPoint && fitted.region.contains(rayPoint.x, rayPoint.y), 'Zero-range native plane remains ray-discoverable');
      assert.equal(fitted.region.scrollBy(100), false);
      const { win, canvas, send, off } = mountRouter(menu);
      const point = { clientX: 75, clientY: 70 }; // design (150, 140) inside all three
      send(canvas, 'pointermove', point);
      assert.ok(send(canvas, 'wheel', { ...point, deltaY: -50 }));
      assert.ok(send(win, 'keydown', { key: 'ArrowUp' }));
      assert.equal(inner.target, 2, 'Fitted viewport consumes reverse input before the movable inner list');
      fitted.owner.hidden = true;
      assert.ok(send(canvas, 'wheel', { ...point, deltaY: 50 }));
      assert.ok(send(win, 'keydown', { key: 'ArrowDown' }));
      assert.equal(outer.target, 0, 'At-end input never chains to the movable outer list');
      assert.equal(getScrollRegions(menu).find(r => r.contains(150, 140)), inner.region, 'An eligible inner area stays discoverable at its end');
      assert.equal(inner.region.scrollBy(100), false);
      assert.equal(inner.busy, false); assert.equal(outer.value, 0); assert.equal(outer.busy, false);
      assert.equal(getScrollRegions(menu).find(r => r.contains(20, 20)), outer.region, 'Outer-only hover remains independently discoverable');
      assert.ok(send(canvas, 'wheel', { ...point, deltaY: -50 }));
      assert.equal(inner.target, 1, 'Reverse wheel reaches the inner list after the fitted owner hides');
      assert.ok(send(canvas, 'wheel', { clientX: 10, clientY: 10, deltaY: 50 }));
      assert.equal(outer.target, 1, 'The same wheel moves the outer list outside both inner areas');
      motions.clear(); assert.equal(getScrollRegions(menu).length, 0, 'Retired nested descriptors are removed');
      const finger = { ...point, pointerType: 'touch', pointerId: 12, isPrimary: true };
      function swipe(dx, dy) {
        send(canvas, 'pointerdown', finger);
        send(canvas, 'pointermove', { ...finger, clientX: point.clientX - dx, clientY: point.clientY - dy });
        send(win, 'pointerup', finger);
        return send(canvas, 'click', finger);
      }
      const page = nested('page', { x: 0, y: 0, w: 500, h: 400 }, 0, 10);
      const strip = nested('carousel', { x: 100, y: 100, w: 200, h: 80 }, 0, 10, 'x');
      assert.ok(!swipe(0, 6), 'A wobble still taps the card');
      assert.ok(swipe(2, 10), 'A vertical drag on the strip cancels the tap');
      assert.deepEqual([page.value, strip.value], [.2, 0], 'Vertical drag reaches the page');
      assert.ok(swipe(25, 3));
      assert.deepEqual([page.value, strip.value], [.2, .5], 'Horizontal drag stays on the strip');
      page.owner.hidden = true;
      assert.ok(swipe(0, 20)); assert.equal(strip.value, .5, 'No vertical fallback outside a page');
      page.owner.hidden = false; strip.owner.hidden = true;
      const list = nested('list', { x: 100, y: 100, w: 200, h: 80 }, 0, 10);
      assert.ok(swipe(0, 25)); assert.deepEqual([page.value, list.value], [.2, .5], 'Same-axis nesting keeps the inner list');
      off(); motions.clear();
    }
    {
      const f = fixture({ limit: 0 });
      const regions = getScrollRegions(f.menu);
      assert.ok(regions.length === 1 && regions[0] === f.region, 'Live zero-range viewport remains discoverable');
      for (const delta of [-100, 100]) assert.equal(f.region.scrollBy(delta), false);
      assert.equal(f.region.beginDrag(0), false, 'No-range drag cannot start a native control mute');
      assert.equal(f.motion.beginDrag(0, n => n, n => n), false, 'Direct motion entry also rejects no-range drag');
      assert.equal(f.region.dragBy(100, 20), false); assert.equal(f.region.endDrag(20), false);
      f.motion.move(1); f.motion.tick(30); assert.equal(f.region.cancelDrag(), false);
      assert.equal(f.motion.value, 0); assert.equal(f.motion.target, 0);
      assert.equal(f.motion.busy, false); assert.equal(f.motion.dragging, false); assert.equal(f.motion.throwing, false);
      assert.deepEqual(f.paints, [], 'Zero-range gestures never paint/busy-mute controls');
      assert.deepEqual(f.commits, []); assert.deepEqual(f.settled, [], 'No travel cannot emit settlement');
    }
    for (const mutation of [f => { f.owner.disabled = true; }, f => { f.owner.hidden = true; },
      f => { f.owner.removing = true; }, f => { f.owner.want = 0; }, f => { f.owner.show = .5; },
      f => { f.owner.alive = false; }, f => { f.motions.clear(); }]) {
      const f = fixture({ limit: 0 }); mutation(f);
      assert.equal(getScrollRegions(f.menu).length, 0, 'Zero range never bypasses owner/lifecycle eligibility');
      assert.equal(f.region.contains(10, 10), false); assert.equal(f.region.viewports.length, 0);
      assert.equal(f.region.beginDrag(0), false); assert.equal(f.region.scrollBy(100), false);
      assert.deepEqual(f.paints, []); assert.deepEqual(f.commits, []); assert.deepEqual(f.settled, []);
    }
    const finishes = [];
    for (const hz of [20, 60, 120]) {
      clock = 0; const f = fixture({ initial: 10 });
      f.motion.reset(10); assert.equal(f.settled.length, 0, 'Reset is not a completed user motion');
      assert.equal(f.region.beginDrag(), true); assert.equal(f.motion.busy, true);
      assert.equal(f.paints.at(-1).busy, true, 'Begin mutes native selection even before travel');
      for (let n = 1; n <= hz / 5; n++) {
        clock = n * 1000 / hz;
        assert.equal(f.region.dragBy(500 / hz, clock), true);
        assert.ok(Math.abs(f.motion.value - (10 + n * 5 / hz)) < 1e-9, 'Drag is direct, not a tween');
        assert.equal(f.paints.at(-1).busy, true);
      }
      assert.equal(f.region.endDrag(clock), true); assert.equal(f.motion.throwing, true);
      finish(f, hz); finishes.push(f.motion.value);
      assert.equal(f.settled.length, 1); assert.equal(f.settled[0], f.motion.value);
      assert.notEqual(f.motion.value, Math.round(f.motion.value), 'Legacy regions retain fractional resting offsets');
      const count = f.paints.length;
      for (let n = 0; n < 10; n++) f.motion.tick(clock += 1000 / hz);
      assert.equal(f.paints.length, count, 'Settled motion has no idle paints/uploads');
    }
    assert.ok(Math.max(...finishes) - Math.min(...finishes) < .012, '20/60/120Hz sampled throw endpoints agree within 1.2 design pixels');
    clock = 0;
    {
      const f = fixture(); f.region.beginDrag(0); f.region.dragBy(50, 20);
      f.region.endDrag(101); assert.equal(f.motion.throwing, false, 'Hold >80ms does not invent a flick');
      assert.equal(f.motion.value, .5); assert.equal(f.settled.length, 1);
      f.region.beginDrag(200); f.region.dragBy(50, 220); f.region.endDrag(300);
      assert.equal(f.motion.throwing, true, 'Exactly80ms release is eligible'); f.region.cancelDrag();
      f.region.beginDrag(400); f.region.dragBy(50, 420); f.region.dragBy(0, 440); f.region.endDrag(440);
      assert.equal(f.motion.throwing, false, 'Zero movement sample cannot replay old velocity');
      f.region.beginDrag(500); f.region.dragBy(50, 600); f.region.endDrag(600);
      assert.equal(f.motion.throwing, false, 'A long sample cannot invent an instantaneous flick');
    }
    {
      const f = fixture({ initial: 2 }); f.region.beginDrag(0); f.region.dragBy(10, 20); f.region.endDrag(20);
      const before = f.motion.value;
      f.motion.tick(10000);
      const expected = before + (.5 * 220 * (1 - Math.exp(-50 / 220))) / 100;
      assert.ok(Math.abs(f.motion.value - expected) < 1e-9, 'Stalled throw advances at most50ms');
      const at = f.motion.value; f.region.cancelDrag(); f.motion.tick(20000);
      assert.equal(f.motion.value, at); assert.equal(f.motion.busy, false); assert.equal(f.settled.length, 0);
    }
    {
      const f = fixture({ limit: 2, stops: [0, 40, 140] });
      f.region.beginDrag(0); f.region.dragBy(90, 20);
      assert.equal(f.motion.value, 1.5, 'Drag uses real nonuniform pixel stop mapping');
      f.region.dragBy(1000, 40); assert.equal(f.motion.value, 2);
      f.region.endDrag(40); clock = 40; finish(f); assert.equal(f.motion.value, 2);
      f.region.beginDrag(clock); f.region.dragBy(-10000, clock + 20); assert.equal(f.motion.value, 0);
      f.region.endDrag(clock + 20); clock += 20; finish(f); assert.equal(f.motion.value, 0);
      assert.equal(f.region.scrollBy(-1), false, 'Boundary reports no travel, not permission to chain');
    }
    for (const snap of [false, true]) {
      clock = 0; const f = fixture({ snap });
      assert.equal(f.settled.length, 0);
      f.region.scrollBy(135); finish(f);
      assert.equal(f.motion.value, snap ? 1 : 1.35, 'Snap is opt-in; wheel retains legacy fractional semantics otherwise');
      assert.deepEqual(f.settled, [f.motion.value]);
      f.motion.scrollTo(2.7); clock += 16; f.motion.tick(clock); f.motion.scrollTo(4.2); finish(f);
      assert.equal(f.motion.value, snap ? 4 : 4.2); assert.equal(f.settled.length, 2, 'Retarget emits only the final settlement');
      f.motion.reset(1.2); assert.equal(f.settled.length, 2, 'Reset never invokes onSettled or automatic snap');
      f.region.beginDrag(clock); f.region.dragBy(51, clock + 20); f.region.endDrag(clock + 101); clock += 101; finish(f);
      assert.equal(f.motion.value, snap ? 2 : 1.71, 'Stale hold still snaps Home, without throwing');
      assert.equal(f.settled.length, 3);
      f.region.beginDrag(clock); f.region.dragBy(50, clock + 20); f.region.endDrag(clock + 20); clock += 20;
      assert.equal(f.motion.throwing, true); finish(f);
      if (snap) assert.equal(f.motion.value, Math.round(f.motion.value), 'Fast drag/throw snaps only after finite release travel');
      assert.equal(f.settled.length, 4);
      f.region.beginDrag(clock); f.region.dragBy(-40, clock + 20); f.region.endDrag(clock + 20); clock += 20;
      assert.equal(f.motion.throwing, true); f.motion.scrollTo(3.4); finish(f);
      assert.equal(f.motion.value, snap ? 3 : 3.4, 'Explicit retarget interrupts the throw without stale release velocity');
      assert.equal(f.settled.length, 5);
    }
    for (const mutation of [f => { f.owner.disabled = true; }, f => { f.owner.hidden = true; },
      f => { f.owner.removing = true; }, f => { f.owner.want = 0; }, f => { f.owner.show = .5; },
      f => { f.owner.alive = false; }, f => { f.motions.clear(); }]) {
      clock = 0; const f = fixture({ snap: true });
      f.region.beginDrag(0); f.region.dragBy(50, 20); mutation(f); f.motion.tick(30);
      assert.equal(f.motion.dragging, false); assert.equal(f.motion.busy, false);
      assert.equal(f.paints.at(-1).busy, true, 'Ineligible owner keeps native hit targets muted');
      assert.equal(f.region.beginDrag(40), false); assert.equal(f.region.dragBy(100, 50), false);
      assert.equal(f.region.endDrag(50), false); assert.equal(f.region.scrollBy(100), false);
      assert.equal(f.region.contains(10, 10), false); assert.equal(f.region.viewports.length, 0);
      assert.equal(getScrollRegions(f.menu).length, 0); assert.equal(f.settled.length, 0, 'Invalidation/cancel cannot promote a Hero');
    }
    {
      const f = fixture(); f.region.beginDrag(0); f.region.dragBy(50, 20);
      f.owner.hidden = true; f.motion.tick(30); f.owner.hidden = false; f.motion.tick(40);
      assert.equal(f.motion.busy, false); assert.equal(f.paints.at(-1).busy, false, 'Returning owner releases only the temporary gesture mute');
      assert.equal(f.settled.length, 0); const count = f.paints.length;
      f.motion.tick(50); assert.equal(f.paints.length, count, 'Recovery unmutes once, never idle paints');
    }
    {
      clock = 0; const f = fixture();
      assert.equal(f.region.beginDrag(NaN), false); assert.equal(f.region.dragBy(10, 10), false);
      f.region.beginDrag(10); assert.equal(f.region.dragBy(NaN, 20), false);
      assert.equal(f.region.dragBy(20, NaN), false); assert.equal(f.region.dragBy(20, 9), false);
      assert.equal(f.region.endDrag(NaN), false); f.region.cancelDrag();
      assert.equal(f.motion.scrollTo(NaN), false); f.motion.tick(NaN);
      assert.equal(f.motion.value, 0); assert.equal(f.settled.length, 0);
      f.motion.move(1); clock = 300; f.motion.tick(clock);
      // A stalled fixed tween also advances only50ms per frame.
      assert.ok(f.motion.value > 0 && f.motion.value < 1); finish(f); assert.equal(f.motion.value, 1);
    }
  } finally { globalThis.performance = savedPerformance; }
}
class ShaderMaterial {
  constructor() { this.params = new Map(); this.depthBias = 0; this.slopeDepthBias = 0; this.depthTest = true; this.depthWrite = true; }
  setParameter(key, value) { this.params.set(key, value); }
  update() {}
  destroy() {}
}
class Color {
  fromString(hex) { [this.r, this.g, this.b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return this; }
}
// Keep observable adapter fields used by the existing assertions, while native
// GraphNodes calculate parented scale/rotation/translation and world matrices.
class Entity {
  constructor(name) { this.name = name; this.children = []; this.yaw = 0; this.node = new GraphNode(name); }
  addChild(child) { this.children.push(child); this.node.addChild(child.node); }
  setPosition(x, y, z) {
    this.position = typeof x === 'object' ? new Vec3(x.x, x.y, x.z) : new Vec3(x, y, z);
    this.node.setPosition(this.position);
  }
  getPosition() { return this.node.getPosition(); }
  setRotation(rotation) { this.yaw = 0; this.node.setRotation(rotation); }
  rotateLocal(x, y, z) { this.yaw += y; this.node.rotateLocal(x, y, z); }
  setLocalEulerAngles(...v) { this.node.setLocalEulerAngles(...v); }
  setLocalPosition(...v) { this.localPosition = v; this.node.setLocalPosition(...v); }
  setLocalScale(...v) {
    this.scale = typeof v[0] === 'object' ? [v[0].x, v[0].y, v[0].z] : v;
    this.node.setLocalScale(...this.scale);
  }
  getLocalScale() { return this.node.getLocalScale(); }
  getWorldTransform() { return this.node.getWorldTransform(); }
  destroy() { this.destroyed = true; }
}
let nextLayerId = 1;
class Layer {
  constructor(options = {}) { Object.assign(this, options); this.id = nextLayerId++; }
}
const mesh = (positions = [-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]) => {
  const aabb = new BoundingBox(); aabb.compute(positions);
  return { aabb, refCount: 0, incRefCount() { this.refCount++; }, decRefCount() { this.refCount--; }, destroy() {} };
};
bindMenuTheme({ C: { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' }, FONT: 'Test',
  VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh, torusMesh, roundedBox });
const strokes = [], dashes = [], fills = [], arcs = [], tracks = [], paths = [];
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect(...v) { tracks.push(v); }, fill(path) { if (path?.data) paths.push(['fill', path.data]); }, arc(...v) { arcs.push(v); }, moveTo() {}, lineTo() {}, closePath() {},
  rect() {}, clip() {}, translate() {}, rotate() {}, ellipse() {}, quadraticCurveTo() {},
  createLinearGradient() { return { addColorStop() {} }; },
  stroke() { strokes.push(this.lineWidth); }, setLineDash(v) { dashes.push(v); }, fillRect(...v) { fills.push(v); },
  measureText(value) { return { width: String(value).length * 8 }; }, fillText() {} };
const oldDocument = globalThis.document, oldPath2D = globalThis.Path2D;
// Same native-call recorder as the API fixture; not SVG rasterization or pixels.
globalThis.Path2D = class { constructor(data) { this.data = data; } };
globalThis.document = { createElement() { return { getContext: () => g }; } };
const listeners = new Map();
let uploads = 0, removed = 0;
const root = new Entity('root');
root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: null }; } } }] } });
const worldLayer = new Layer({ name: 'World' }), hitLayer = new Layer({ name: 'Hit' });
const layers = { layerList: [worldLayer, worldLayer, hitLayer, hitLayer],
  insert(layer, index) { this.layerList.splice(index, 0, layer, layer); },
  remove(layer) { this.layerList = this.layerList.filter(value => value !== layer); } };
const camera = new Entity('camera'); camera.camera = { layers: [worldLayer.id, 999] }; camera.setPosition(0, 0, 0);
let pxPerDepth = .001;
// The same negative-z perspective as worldAt: design edges x=0/1600,
// y=0/1000 map to clip edges at every depth and live pxPerDepth value.
camera.camera.camera = {
  get projectionMatrix() { return new Mat4().setPerspective(2 * Math.atan(500 * pxPerDepth) * 180 / Math.PI, 1.6, .01, 100); },
  get viewMatrix() { return new Mat4().invert(camera.getWorldTransform()); },
};
const menu = { xr: { active: false }, hands: { tracking: false, targets: [] }, context: {
  quad: mesh(), mesh, camera, worldLayer, cameraRotation: new Quat(), pxAt: depth => depth * pxPerDepth,
  worldAt: (x, y, depth) => new Vec3((x - 800) * depth * pxPerDepth, (500 - y) * depth * pxPerDepth, -depth),
  addRender(entity, geometry, material, order, layer) {
    assert.ok(layer instanceof Layer, 'Every kit mesh supplies its dedicated layer');
    entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order,
      get aabb() {
        const bounds = new BoundingBox();
        bounds.setFromTransformedAabb(this.mesh.aabb, entity.getWorldTransform());
        return bounds;
      },
      get transparent() { return this.material.blendType === pc.BLEND_PREMULTIPLIED; } }] };
  }, texture() { uploads++; return { destroy() {} }; },
}, app: { root, scene: { layers },
  on(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
  off(type, fn) { assert.ok(listeners.get(type)?.delete(fn)); if (!listeners.get(type).size) listeners.delete(type); } },
  addTarget(name, entity, handlers) { const target = { name, entity, ...handlers, live: true, arm: 0 }; this.hands.targets.push(target); return target; },
  removeTarget(name) { const i = this.hands.targets.findIndex(t => t.name === name); if (i >= 0) { this.hands.targets.splice(i, 1); removed++; } },
};
const pc = { Entity, Vec3, Mat4, ShaderMaterial, Color, Layer, SORTMODE_MANUAL: 1,
  CULLFACE_NONE: 'none', CULLFACE_BACK: 'back', BLEND_PREMULTIPLIED: 'premultiplied' };
const tick = () => { for (const fn of [...listeners.get('update') ?? []]) fn(.1); };
const descendants = entity => [entity, ...entity.children.flatMap(descendants)];
let kit, explicit;
// Walk actual descendants, not merely the content quad or remembered material list.
function assertPolicy() {
  const orders = [];
  assert.equal(kit.uiLayer.transparentSortMode, pc.SORTMODE_MANUAL);
  assert.equal(kit.uiLayer.opaqueSortMode, pc.SORTMODE_MANUAL);
  for (const it of kit.items) {
    const actual = descendants(it.root).flatMap(entity => {
      if (!entity.render) return [];
      assert.deepEqual(entity.render.layers, [kit.uiLayer.id]);
      return entity.render.meshInstances;
    });
    assert.deepEqual(new Set(actual), new Set(it.renders.map(row => row.instance)), `All descendants registered: ${it.key}`);
    for (const instance of actual) {
      orders.push(instance.drawOrder);
      assert.equal(instance.transparent, true, 'All kit draws share the transparent sublayer');
      assert.equal(instance.material.depthWrite, false);
      assert.equal(instance.material.depthTest, !Boolean(it.overlay || it.corner));
      assert.equal(instance.material.depthBias, 0); assert.equal(instance.material.slopeDepthBias, 0);
    }
    for (const mat of it.mats) {
      assert.equal(mat.depthWrite, false, 'Inactive native/reskin materials obey the policy too');
      assert.equal(mat.depthTest, !Boolean(it.overlay || it.corner));
      assert.equal(mat.depthBias, 0); assert.equal(mat.slopeDepthBias, 0);
    }
    const expected = [...it.renders].sort((a, b) => a.order - b.order).map(row => row.instance);
    assert.deepEqual([...actual].sort((a, b) => a.drawOrder - b.drawOrder), expected, 'Native face/glass or corner glass/ink order preserved');
  }
  assert.equal(new Set(orders).size, orders.length, 'Unique draw orders, including fading/hidden parts');
}
const minOrder = it => Math.min(...it.renders.map(row => row.instance.drawOrder));
const maxOrder = it => Math.max(...it.renders.map(row => row.instance.drawOrder));
const after = (child, parent) => assert.ok(minOrder(child) > maxOrder(parent), `${child.key} follows complete ${parent.key}`);
function sameLayout(actual, expected, message = 'Live layout matches public geometry') {
  const { columns: actualColumns, ...actualData } = actual, { columns: expectedColumns, ...expectedData } = expected;
  assert.deepEqual(actualData, expectedData, message);
  assert.deepEqual(actualColumns([360, 760, 360]), expectedColumns([360, 760, 360]), `${message}: columns`);
}
try {
  let paused = false, reduced = false;
  kit = createKit(menu, pc, { isMotionPaused: () => paused, isReducedMotion: () => reduced });
  assert.equal(kit.profile, 'desktop'); assert.equal(kit.metrics, SIZE_PROFILES.DESKTOP);
  sameLayout(kit.layout, menuLayout(menu), 'Flat live layout keeps nominal geometry');
  assert.deepEqual(layers.layerList, [worldLayer, worldLayer, kit.uiLayer, kit.uiLayer, hitLayer, hitLayer]);
  assert.ok(camera.camera.layers.includes(kit.uiLayer.id));
  assert.equal(kit.uiLayer.clearDepthBuffer, false, 'UI preserves world depth');
  const selections = [];
  const button = kit.add({ kind: 'plate', x: 800, y: 500, w: 10, h: 10, noMat: true, onSelect: (_part, input) => selections.push(input),
    draw(g) { glyph(g, 'plus', 20, 20, 4); hairline(g, 0, 0, 30); } });
  assert.equal(button.w, 56); assert.equal(button.h, 56); assert.equal(strokes.at(-1), 2); assert.equal(fills.at(-1)[3], 2);
  tick(); const idleUploads = uploads; tick(); assert.equal(uploads, idleUploads, 'Idle feedback does not upload textures');
  //37.11: normalized controller press dispatch is synchronous at the SDK boundary.
  // This does not simulate native trigger edges or prove webcam hold duration.
  const pressCalls = []; let dispatchingPress = false;
  const pressPart = kit.add({ kind: 'plate', name: 'single-ray-press-contract', x: 800, y: 500, w: 80, h: 80,
    onSelect(part, input) {
      assert.ok(dispatchingPress, 'Enabled ray callback runs on the same dispatch stack, without a tick/timer');
      pressCalls.push({ part, input });
    } });
  pressPart.show = pressPart.want = 1; pressPart.set({ disabled: false });
  assert.ok(menu.hands.targets.includes(pressPart.target), 'Dispatch uses the actual registered kit target');
  assert.equal(pressPart.target.arm, 0); assert.equal(pressPart.disabled, false); assert.equal(pressPart.target.disabled, false);
  assert.equal(pressCalls.length, 0); dispatchingPress = true;
  try { pressPart.target.onSelect('ray'); } finally { dispatchingPress = false; }
  assert.equal(pressCalls.length, 1, 'One normalized ray press needs no SDK hold/arming threshold');
  assert.ok(pressCalls[0].part === pressPart, 'Callback receives the exact current native part');
  assert.equal(pressCalls[0].input, 'ray', 'Original normalized input is unchanged');
  assert.equal(pressPart.target.arm, 0, 'Dispatch never fabricates arming');
  kit.remove(pressPart);

  // Shared toggle: real kit draw/update/texture lifecycle, not a separate motion model.
  let on = true, second = false, showSecond = true, locked = false, requested = 0;
  const switchPart = kit.add({ kind: 'plate', x: 800, y: 500, w: 180, h: 80, noMat: true,
    onSelect() { requested++; }, draw(g) {
      toggle(g, 10, 20, on, { locked });
      if (showSecond) toggle(g, 80, 10, second, { scale: 2 });
    } });
  const knob = index => arcs.at(index)[0];
  assert.equal(knob(-2), 49, 'Initial ON paints at endpoint, no entrance sweep');
  assert.equal(knob(-1), 110, 'Independent initial OFF scaled slot');
  assert.ok(tracks.some(v => v[0] === 80 && v[2] === 108 && v[3] === 60), 'Scaled track retains approved dimensions');
  tick(); const switchIdle = uploads; tick(); assert.equal(uploads, switchIdle, 'Initial toggle is idle');
  switchPart.target.onSelect('click'); assert.equal(requested, 1);
  assert.equal(switchPart.toggleSlots[0].target, 1, 'Intent alone never changes host-authoritative target');
  on = false; second = true; switchPart.redraw();
  assert.equal(knob(-2), 49, 'Host update starts from displayed value');
  tick(); assert.equal(knob(-2), 37, '200ms smooth tween is at midpoint after 100ms');
  assert.equal(knob(-1), 134, 'Second slot advances independently at supplied scale');
  on = true; switchPart.redraw(); assert.equal(knob(-2), 37, 'Reverse has no jump');
  tick(); assert.equal(knob(-2), 43, 'Reverse interpolates from displayed midpoint');
  tick(); assert.equal(knob(-2), 49, 'Reverse settles exactly ON');
  assert.equal(knob(-1), 158, 'Second slot settles exactly ON');
  const settledUploads = uploads; for (let i = 0; i < 5; i++) tick();
  assert.equal(uploads, settledUploads, 'Settled toggles never redraw endlessly');
  on = false; paused = true; switchPart.redraw(); const pausedUploads = uploads;
  tick(); tick(); assert.equal(uploads, pausedUploads, 'Paused tween does not upload');
  assert.equal(switchPart.toggleSlots[0].value, 1, 'Pause retains displayed position');
  paused = false; tick(); assert.equal(knob(-2), 37, 'Resume continues tween');
  reduced = true; tick(); assert.equal(knob(-2), 25, 'Reduced motion settles active tween');
  on = true; locked = true; switchPart.redraw();
  assert.equal(knob(-2), 49, 'Reduced motion host update snaps, locked ON remains ON');
  assert.equal(switchPart.toggleSlots[0].target, 1, 'Lock does not rewrite supplied state');
  reduced = false; showSecond = false; switchPart.redraw();
  assert.equal(switchPart.toggleSlots.length, 1, 'Omitted drawing slots are released');
  kit.remove(switchPart); tick(); assert.equal(switchPart.toggleSlots.length, 0, 'Removal releases toggle state');
  toggle(g, 0, 0, true, { scale: 2, locked: true });
  assert.deepEqual(arcs.at(-1).slice(0, 3), [78, 30, 24], 'Standalone direct drawing remains immediate and scaled');

  // Native separate-handle bridge: frames/redraws preserve independent modal mutes.
  const addTarget = menu.addTarget;
  let registration;
  menu.addTarget = function (...args) {
    registration = addTarget.apply(this, args);
    return { ...registration, get disabled() { return registration.disabled; }, set disabled(value) { registration.disabled = value; } };
  };
  const bridged = kit.add({ kind: 'plate', x: 800, y: 500, w: 80, h: 80, disabled: true, onSelect() { requested++; },
    draw(g) { toggle(g, 0, 0, on); } });
  menu.addTarget = addTarget;
  assert.equal(registration.disabled, true, 'Initial disabled reaches native registration');
  bridged.target.onSelect('click'); assert.equal(requested, 1, 'Disabled activation remains guarded');
  bridged.set({ disabled: false }); assert.equal(registration.disabled, false, 'Explicit enable reaches bridge');
  registration.disabled = true; on = false; bridged.redraw(); tick(); tick();
  assert.equal(registration.disabled, true, 'Toggle animation does not clear native modal mute');
  bridged.set({ label: 'Unrelated' }); assert.equal(registration.disabled, true, 'Unrelated patch preserves native modal mute');
  bridged.set({ disabled: true }); assert.equal(registration.disabled, true);
  bridged.set({ disabled: false }); assert.equal(registration.disabled, false);
  kit.remove(bridged); tick(); assert.equal(bridged.toggleSlots.length, 0);

  //37.9: the public utility-only composition is the same native header loop.
  for (const profile of ['desktop', 'mobile', 'vr']) {
    const utilityKit = createKit(menu, pc, { profile });
    const nativeBefore = new Set(menu.hands.targets);
    try {
      const events = [], notices = [], utilities = Object.freeze([
        Object.freeze({ id: 'ar', icon: 'show-surroundings', selected: true, onSelect: (...args) => events.push(args) }),
        Object.freeze({ id: 'fullscreen', icon: 'fullscreen', disabled: true, locked: true, onSelect: (...args) => events.push(args) }),
        Object.freeze({ id: 'readonly', icon: 'volume' }),
      ]);
      const only = headerUtilities({ kit: utilityKit }, utilities);
      assert.deepEqual(only.map(it => it.key), ['v2-utility-ar', 'v2-utility-fullscreen', 'v2-utility-readonly']);
      const fullscreenTarget = only[1].target, readonly = only[2], readonlyRoot = readonly.root;
      assert.ok(fullscreenTarget, 'Fullscreen is explicitly interactive from creation');
      assert.ok(readonly.target === undefined, 'Initially display-only utility has NO native target');
      assert.ok([...utilityKit.items].every(it => !['v2-header-bg', 'v2-top-bar'].includes(it.key)), 'Utility-only does not allocate account/background');
      const full = header({ kit: utilityKit }, profile === 'mobile', { account: { label: 'Host' }, utilities });
      const geometry = it => [it.key, it.kind, it.noMat, it.x, it.y, it.w, it.h, it.depth, it.locked];
      assert.deepEqual(only.map(geometry), full.filter(it => it.key.startsWith('v2-utility-')).map(geometry), `${profile}: utility-only geometry equals full header`);
      assert.ok(only.every(it => it.w >= utilityKit.metrics.TARGET_MIN && it.h >= utilityKit.metrics.TARGET_MIN));
      const paint = it => {
        const lists = [strokes, dashes, fills, arcs, tracks, paths], starts = lists.map(list => list.length);
        it.redraw(); return lists.map((list, i) => list.slice(starts[i]));
      };
      for (const [i, it] of only.entries()) assert.deepEqual(paint(it), paint(full[i + 2]), 'Shared selected/SVG native draw calls match');
      utilityKit.reveal(only, { delay: 0, stagger: 0 });
      for (let i = 0; i < 5; i++) tick();
      const ar = only[0], identity = [ar.target, ar.root, ...geometry(ar)];
      ar.target.onSelect('click'); assert.deepEqual(events, [[ar, 'click']], 'Original part/input forwarded without changing host selection');
      const initialPaint = paint(ar), updatedEvents = [];
      const replacement = (...args) => updatedEvents.push(args);
      const patch = Object.freeze({ utilities: Object.freeze([Object.freeze({ id: 'ar', icon: 'fullscreen', selected: false, onSelect: replacement, disabled: true })]) });
      only.update(patch); full.update(patch);
      assert.notDeepEqual(paint(ar), initialPaint, 'Public update changes live SVG and selected outline');
      assert.deepEqual(paint(ar), paint(full[2]), 'Full header delegates the same live utility update');
      assert.equal(ar.target.disabled, true); ar.target.onSelect('ray'); assert.equal(updatedEvents.length, 0, 'Updated disabled reaches native registration');
      assert.equal(utilities[0].selected, true); assert.equal(utilities[0].icon, 'show-surroundings', 'Frozen host display record is unchanged');
      only.update({ utilities: [{ id: 'ar', disabled: false }] });
      ar.target.onSelect('click'); assert.deepEqual(updatedEvents, [[ar, 'click']], 'Updated callback receives the original retained native part/input');
      const mute = modalPopup({ kit: utilityKit, menu }, { rows: [{ key: 'one', label: 'One' }] });
      only.update({ utilities: [{ id: 'ar', disabled: true }] });
      only.update({ utilities: [{ id: 'ar', disabled: false }] });
      ar.target.onSelect('click'); assert.equal(updatedEvents.length, 1, 'Utility update retains modal/native guards through true-to-false');
      mute.close();
      only.update({ utilities: [{ id: 'ar', locked: true, selected: true }] });
      assert.equal(ar.locked, true);
      full.update({ utilities: [{ id: 'ar', locked: true, selected: true }] });
      assert.deepEqual(paint(ar), paint(full[2]), 'Live crown and suppressed selected art match the normal header');
      utilityKit.onPremiumNotice = message => notices.push(message);
      ar.set({ selectionDisabled: true }); ar.target.onSelect('click');
      assert.equal(notices.length, 0, 'Motion/selection guard precedes Premium');
      ar.set({ selectionDisabled: false });
      ar.target.onSelect('dwell');
      assert.equal(notices.length, 0, 'Locked passive dwell never notifies');
      ar.target.onSelect('ray'); assert.equal(updatedEvents.length, 1, 'Locked utility never invokes protected host action');
      assert.deepEqual(notices, ['Part of AeroBeat Premium']);
      only.update({ utilities: [{ id: 'ar', locked: false }] }); ar.target.onSelect('ray'); assert.deepEqual(updatedEvents.at(-1), [ar, 'ray']);
      assert.deepEqual([ar.target, ar.root, ...geometry(ar)], identity, 'Public updates retain native utility identity and geometry');
      assert.equal(only[1].target.disabled, true, 'Initial explicit disabled is retained until patched');
      assert.equal(only[1].locked, true, 'Initial supplied lock is retained until patched');
      const initiallyDisabledEvents = events.length; only[1].target.onSelect('click');
      assert.equal(events.length, initiallyDisabledEvents, 'Initially disabled interactive utility cannot invoke its callback');
      // Initial topology is fixed: replace/null/restore callbacks, never invent a target for display-only copy.
      only.update({ utilities: [{ id: 'fullscreen', disabled: false, locked: false, onSelect: replacement }] });
      assert.ok(only[1].target === fullscreenTarget, 'Callback replacement retains the SAME initially interactive target');
      only[1].target.onSelect('click'); assert.deepEqual(updatedEvents.at(-1), [only[1], 'click'], 'Replacement callback uses the original native registration');
      only.update({ utilities: [{ id: 'fullscreen', onSelect: null }] });
      assert.ok(only[1].target === fullscreenTarget, 'Null callback retains the SAME native target');
      const withoutCallback = updatedEvents.length;
      only[1].target.onSelect('click'); assert.equal(updatedEvents.length, withoutCallback, 'Explicit callback clearing suppresses the previous action');
      only.update({ utilities: [{ id: 'fullscreen', onSelect: replacement }] });
      assert.ok(only[1].target === fullscreenTarget, 'Restored callback retains the SAME native target');
      only[1].target.onSelect('ray'); const restoredEvent = updatedEvents.at(-1);
      assert.ok(restoredEvent?.length === 2 && restoredEvent[0] === only[1] && restoredEvent[1] === 'ray', 'Restored callback receives the actual retained part/input');
      const readonlyTargetCount = menu.hands.targets.length;
      only.update({ utilities: [{ id: 'readonly', onSelect: replacement }] });
      assert.ok(only[2] === readonly && readonly.root === readonlyRoot && readonly.target === undefined, 'Callback publication keeps initial display-only topology and NO native target');
      assert.equal(menu.hands.targets.length, readonlyTargetCount, 'Display-only callback publication creates no lazy native registration');
      const bars = buildHomeV2Bars({ kit: utilityKit, menu }, { utilities });
      const retained = bars.find(it => it.key === 'v2-utility-ar'), previous = [retained, retained.target, retained.root, ...geometry(retained)];
      bars.update({ utilities: [{ id: 'ar', icon: 'fullscreen', selected: false, locked: true, disabled: true, onSelect: replacement }] });
      assert.equal(retained.locked, true); assert.equal(retained.target.disabled, true);
      bars.update({ utilities: [{ id: 'ar', locked: false, disabled: false }] });
      for (let i = 0; i < 5; i++) tick();
      retained.target.onSelect('ray'); assert.deepEqual(updatedEvents.at(-1), [retained, 'ray'], 'Normal bars use the same live callback/disabled binding');
      assert.deepEqual([retained, retained.target, retained.root, ...geometry(retained)], previous, 'Normal bar updates retain target and geometry after extraction');
      mock.timers.enable({ apis: ['setTimeout'] });
      try {
        showMenuToast(utilityKit, 'First'); tick();
        assert.equal(retained.root.enabled, false);
        assert.equal(retained.target.disabled, true, 'A replaced header cannot intercept input');
        mock.timers.tick(3000);
        showMenuToast(utilityKit, 'Second');
        mock.timers.tick(3999); tick();
        assert.equal(retained.root.enabled, false, 'Repeat restarts the four-second timer');
        mock.timers.tick(1);
        for (let i = 0; i < 5; i++) tick();
        assert.equal(retained.root.enabled, true);
        assert.equal(retained.target.disabled, false, 'Header actions return after the toast');
      } finally { mock.timers.reset(); }
      bars.dispose();
      for (const it of [...only, ...full, ...bars]) utilityKit.remove(it);
      for (let i = 0; i < 5; i++) tick();
      assert.ok([...only, ...full, ...bars].every(it => !it.alive && !menu.hands.targets.includes(it.target)), 'Host removal cleans all utility-only/full-header targets');
      const removedUploads = uploads;
      only.update({ utilities: [{ id: 'ar', disabled: false, locked: false }] });
      assert.equal(uploads, removedUploads, 'Updating a removed utility cannot revive or redraw it');
    } finally {
      utilityKit.dispose();
      assert.deepEqual(new Set(menu.hands.targets), nativeBefore, 'Utility kit disposal releases all native targets');
    }
  }

  //37.8: exercise the actual native kit Premium lifetime and public refresh helper.
  let guardedSelections = 0;
  const guarded = kit.add({ kind: 'plate', name: 'guarded-cta', x: 800, y: 500, w: 100, h: 80,
    disabled: false, onSelect() { guardedSelections++; } });
  const initiallyDisabled = kit.add({ kind: 'plate', name: 'initially-disabled-cta', x: 800, y: 600, w: 100, h: 80,
    disabled: true, onSelect() { guardedSelections++; } });
  const lockedSource = kit.add({ kind: 'plate', name: 'locked-boxing', x: 700, y: 400, w: 100, h: 80,
    locked: true, onSelect() { throw new Error('Locked source cannot request protected action'); } });
  tick();
  const notices = [], itemCount = kit.items.size, targetCount = menu.hands.targets.length;
  kit.onPremiumNotice = message => notices.push(message);
  lockedSource.target.onSelect('click');
  assert.deepEqual(notices, ['Part of AeroBeat Premium']);
  assert.equal(kit.items.size, itemCount);
  assert.equal(menu.hands.targets.length, targetCount);
  assert.equal(guarded.target.disabled, false);
  assert.equal(initiallyDisabled.target.disabled, true);
  guarded.target.onSelect('click'); assert.equal(guardedSelections, 1);
  initiallyDisabled.set({ disabled: true });
  let modalSelections = 0;
  const more = modalPopup({ kit, menu }, { name: 'guard-more', rows: [{ key: 'one', label: 'One' }],
    onSelect() { modalSelections++; assert.equal(guarded.target.disabled, false, 'Modal restores owner before selection callback'); } });
  for (let i = 0; i < 5; i++) tick();
  disableTarget(menu, guarded, false);
  guarded.target.onSelect('click'); assert.equal(guardedSelections, 1, 'More mute blocks native dispatch through unrelated refresh');
  disableTarget(menu, guarded, true); disableTarget(menu, guarded, false);
  initiallyDisabled.set({ disabled: false });
  assert.equal(guarded.target.disabled, true); assert.equal(initiallyDisabled.target.disabled, true, 'More keeps changed logical enabled targets muted');
  more.parts[1].target.onSelect('click');
  assert.equal(modalSelections, 1); assert.equal(initiallyDisabled.target.disabled, false);
  more.close(); assert.equal(guarded.target.disabled, false, 'Repeated More close does not corrupt claims');
  const moreDisabled = modalPopup({ kit, menu }, { name: 'guard-more-disabled', rows: [{ key: 'one', label: 'One' }] });
  disableTarget(menu, guarded, true); moreDisabled.close();
  assert.equal(guarded.target.disabled, true, 'More close preserves current logical disabled');
  disableTarget(menu, guarded, false);
  const outerMore = modalPopup({ kit, menu }, { name: 'guard-more-outer', rows: [{ key: 'one', label: 'One' }], keepTargets: [lockedSource.id] });
  lockedSource.target.onSelect('click');
  assert.equal(notices.length, 2);
  assert.equal(outerMore.parts[1].target.disabled, false, 'Premium leaves More usable');
  assert.equal(guarded.target.disabled, true, 'Premium preserves the More mute');
  outerMore.close();
  assert.equal(guarded.target.disabled, false);
  guarded.target.disabled = true;
  const externallyMuted = modalPopup({ kit, menu }, { name: 'guard-external', rows: [{ key: 'one', label: 'One' }] });
  externallyMuted.close(); assert.equal(guarded.target.disabled, true, 'Existing independent physical mute survives modal close');
  guarded.set({ disabled: false });
  const cleanupMore = modalPopup({ kit, menu }, { name: 'guard-cleanup', rows: [{ key: 'one', label: 'One' }] });
  kit.remove(guarded); kit.remove(initiallyDisabled); tick(); cleanupMore.close();
  assert.equal(menu.hands.targets.some(t => t.name === guarded.id || t.name === initiallyDisabled.id), false, 'Close skips destroyed native registrations');
  kit.remove(lockedSource); tick();
  // Combined API363: clearing a direct hidden guard must not become a stale
  // 'external' mute on the next More open/close or Footer teardown.
  const guardViewport = [globalThis.innerWidth, globalThis.innerHeight];
  globalThis.innerWidth = 648; globalThis.innerHeight = 1000; // Native MOBILE overflow exposes More.
  const guardFooter = buildHomeV2Bars({ kit, menu }, { navOption: 'a' });
  kit.reveal(guardFooter, { delay: 0, stagger: 0 });
  for (let i = 0; i < 5; i++) tick();
  const footerHome = guardFooter.find(it => it.key === 'v2-nav-home');
  const footerMore = guardFooter.find(it => it.key === 'v2-nav-more');
  for (const field of ['disabled', 'hidden']) {
    footerMore.target.onSelect('click'); assert.equal(guardFooter.isMoreOpen(), true);
    footerHome[field] = true; guardFooter.closeMore();
    assert.equal(footerHome.target.disabled, true, `More close retains current ${field} guard`);
    footerHome[field] = false; disableTarget(menu, footerHome, false);
    assert.equal(footerHome.target.disabled, false, `Same logical-false refresh clears finished ${field} guard`);
  }
  footerMore.target.onSelect('click');
  assert.equal(footerHome.target.disabled, true);
  guardFooter.dispose(); guardFooter.dispose();
  assert.equal(guardFooter.isMoreOpen(), false);
  assert.equal(footerHome.target.disabled, false, 'Footer teardown restores eligible targets');
  for (const item of guardFooter) kit.remove(item);
  for (let i = 0; i < 5; i++) tick();
  for (const [index, key] of ['innerWidth', 'innerHeight'].entries()) {
    if (guardViewport[index] === undefined) delete globalThis[key]; else globalThis[key] = guardViewport[index];
  }
  tick();

  button.target.arm = .9; tick(); assert.equal(button.holdProgress ?? 0, 0, 'Mouse never shows hold feedback');
  // Approved bd2462e native mouse dwell forwards raw input without camera-only feedback.
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['dwell'], 'Native mouse dwell forwards once'); assert.equal(button.inner.scale[0], 1, 'Mouse dwell has no webcam bump');
  button.target.onSelect('click'); assert.deepEqual(selections, ['dwell', 'click']);
  menu.hands.tracking = true; tick();
  assert.equal(button.holdProgress, .9); assert.ok(dashes.at(-1)[0] > 0); assert.ok(button.inner.scale[0] > 1, 'Pre-click webcam bump');
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['dwell', 'click', 'dwell']); assert.equal(button.inner.scale[0], 1.06);
  menu.hands.tracking = false; tick(); assert.equal(button.holdProgress, 0); assert.equal(button.inner.scale[0], 1);
  const panel = kit.add({ kind: 'panel', name: 'side', x: 300, y: 500, w: 500, h: 600, depth: 1.8 });
  const child = kit.add({ kind: 'plate', name: 'side-child', x: 380, y: 470, w: 90, h: 90, depth: 1.69, noMat: true, onSelect() {} });
  const centre = kit.add({ kind: 'panel', name: 'centre', x: 800 + 1e-13, y: 500, w: 400, h: 600, depth: 1.8 });
  const centred = kit.add({ kind: 'plate', name: 'centre-child', x: 800, y: 500, w: 80, h: 80, depth: 1.7, onSelect() {} });
  const calibration = kit.add({ kind: 'plate', name: 'art', noMat: true, x: 800, y: 440, w: 150, h: 150, depth: 1.79, draw() {} });
  const corner = kit.add({ kind: 'pill', name: 'corner', corner: true, x: 800, y: 640, w: 120, h: 80, depth: 1.7, onSelect() {} });
  const ring = kit.add({ kind: 'ring', name: 'ring', x: 1300, y: 500, w: 120 });
  tick(); assertPolicy(); after(child, panel); after(centred, centre); after(calibration, centre);
  menu.xr.active = true; tick();
  assert.equal(kit.profile, 'vr'); assert.equal(kit.metrics, SIZE_PROFILES.VR); assert.equal(kit.layout.width, 3600);
  const liveBounds = kit.layout;
  sameLayout(liveBounds, menuLayout(menu, { projection: { pxPerDepth } }), 'Live kit supplies real host projection');
  assert.ok(liveBounds.centre.h < menuLayout(menu).centre.h);
  const targetSizes = menu.hands.targets.map(target => { const it = [...kit.items].find(it => it.target === target); return [it.w, it.h]; });
  pxPerDepth = .0005;
  assert.ok(kit.layout.centre.h > liveBounds.centre.h, 'Getter follows live pxAt/depth, not a fixed reserve');
  sameLayout(kit.layout, menuLayout(menu, { projection: { pxPerDepth } }));
  assert.equal(kit.metrics, SIZE_PROFILES.VR);
  assert.deepEqual(menu.hands.targets.map(target => { const it = [...kit.items].find(it => it.target === target); return [it.w, it.h]; }), targetSizes);
  pxPerDepth = .001;
  assert.equal(child.containingPanel, panel); assert.equal(child.target.entity, child.root);
  assert.equal(panel.root.yaw, 16); assert.equal(child.root.yaw, 16); assert.equal(centre.root.yaw, 0);
  const angle = 16 * Math.PI / 180;
  const innerEdge = panel.root.getWorldTransform().transformPoint(new Vec3(panel.w / 2, 0, 0));
  const expectedInnerEdge = menu.context.worldAt(panel.x + panel.w / 2, panel.y, panel.depth);
  assert.ok(Math.hypot(innerEdge.x - expectedInnerEdge.x, innerEdge.y - expectedInnerEdge.y, innerEdge.z - expectedInnerEdge.z) < .000001,
    'The actual native side root hinges at its inner edge on the center-depth plane');
  const delta = new Vec3(child.base.x - panel.base.x, child.base.y - panel.base.y, child.base.z - panel.base.z);
  assert.ok(Math.abs(delta.x * Math.sin(angle) + delta.z * Math.cos(angle)) < 1e-10, 'Side target remains on native yawed plane');
  assert.equal(child.px, panel.px); assert.equal(centred.base.z, centre.base.z); assert.equal(calibration.base.z, centre.base.z);
  // Scrolling must not subtract a projected panel base from an authored-depth
  // camera point. Check the pose before the kit can repair a second writer.
  for (const item of [child, centred]) {
    const owner = item.containingPanel, start = { x: item.x, y: item.y };
    const place = movingPart({ menu }, item, { x: owner.x - owner.w / 2, y: owner.y - owner.h / 2, w: owner.w, h: owner.h });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [20, -20]]) {
      place(start.x + dx, start.y + dy);
      const local = new Mat4().invert(owner.root.getWorldTransform()).transformPoint(item.root.getPosition());
      assert.ok(Math.abs(local.z) < .001 && Math.abs(local.x - (item.x - owner.x)) < .001 && Math.abs(local.y - (owner.y - item.y)) < .001,
        'Horizontal and vertical scrolling stay on the live native panel plane before the kit tick');
      const before = item.root.getPosition().clone(); tick();
      assert.ok(before.distance(item.root.getPosition()) < .000001, 'Kit and scrolling agree on the same pose; no alternating Z writers');
    }
    place(start.x, start.y); tick();
  }
  const rootBefore = child.root, targetBefore = child.target, planeBefore = child.base.clone();
  const geometryBefore = [...kit.items].flatMap(it => it.renders.map(row => row.instance.mesh));
  const sign = new Entity('sign'), texture = {};
  const video = createVideoPanel(menu.app, sign, worldLayer.id, texture);
  {
    // 8542l: a fitted (wide) panel builds its plate and frame at that size.
    const wide = videoPanelLayout(1160, 480), fitted = createVideoPanel(menu.app, sign, worldLayer.id, texture, wide);
    const [fittedFace] = fitted.root.children[0].children;
    assert.deepEqual([fittedFace.getLocalScale().x, fittedFace.getLocalScale().y].map(v => +v.toFixed(6)), [wide.width, wide.height].map(v => +v.toFixed(6)), 'video plate takes the fitted size');
    fitted.destroy();
  }
  const [face, slab] = video.root.children[0].children;
  assert.equal(sign.children[0], video.root);
  assert.deepEqual(face.render.layers, [worldLayer.id]);
  assert.deepEqual(slab.render.layers, [worldLayer.id]);
  for (const [name, inset] of [['winter-holidays', 10], ['new-years', 10], ['frutiger-aero', 0], ['frutiger-aqua', 0]]) {
    setTheme(name); video.update(.6);
    const rim = slab.render.meshInstances[0].material;
    assert.equal(rim.params.get('uMode'), centre.frameEntity.render.meshInstances[0].material.params.get('uMode'), name);
    assert.equal(slab.enabled, centre.frameEntity.enabled, name);
    assert.equal(rim.params.get('uAlpha'), .6);
    assert.equal(video.material.params.get('uInset'), inset, name);
    assert.equal(face.render.meshInstances[0].material.params.get('uVideo'), texture);
    if (name === 'frutiger-aqua') assert.equal(rim.params.get('uBase'), .05, 'Aqua uses real panel glass');
  }
  video.destroy(); assert.ok(video.root.destroyed);
  for (const name of ['frutiger-aero--aero-aurora', 'winter-holidays--christmas-lights', 'frutiger-aqua']) {
    setTheme(name); tick(); assertPolicy(); after(child, panel);
    assert.deepEqual([...kit.items].flatMap(it => it.renders.map(row => row.instance.mesh)), geometryBefore, 'Reskin preserves native mesh identities');
  }
  assert.ok(centre.frameMat instanceof ShaderMaterial);
  assert.equal(child.root, rootBefore); assert.equal(child.target, targetBefore); assert.deepEqual(child.base, planeBefore);
  child.target.hover = true; child.target.arm = 1; tick(); assert.deepEqual(child.root.position, child.base, 'VR hover/arm does not leave plane');
  assert.equal(child.holdProgress ?? 0, 0);
  button.redraw(); assert.equal(strokes.at(-1), 4); assert.equal(fills.at(-1)[3], 4, 'Glyph/hairline follow current draw profile');
  const modal = kit.add({ kind: 'panel', name: 'modal', overlay: true, x: 800, y: 500, w: 250, h: 250, depth: 1.3, order: 480 });
  const modalRow = kit.add({ kind: 'plate', name: 'modal-row', overlay: true, x: 800, y: 500, w: 100, h: 80, depth: 1.25, order: 490, onSelect() {} });
  tick(); assert.equal(modalRow.containingPanel, modal); assert.equal(modalRow.base.z, -1.3); assert.equal(centre.base.z, -1.8);
  after(modalRow, modal); after(modal, centred);
  {
    const footerPopup = kit.add({ kind: 'panel', name: 'footer-popup', frontFacing: true, overlay: true, x: 1400, y: 800, w: 380, h: 123, depth: 1.3, order: 480 });
    const footerRow = kit.add({ kind: 'plate', name: 'footer-popup-row', panel: footerPopup, overlay: true, x: 1400, y: 800, w: 332, h: 75, depth: 1.25, order: 490, onSelect() {} });
    tick();
    assert.equal(footerPopup.root.yaw, 0); assert.equal(footerRow.root.yaw, 0, 'Off-center footer popup children do not acquire cockpit side yaw');
    assert.equal(footerRow.containingPanel, footerPopup); assert.equal(footerRow.base.z, footerPopup.base.z);
    assert.ok(footerPopup.base.distance(menu.context.worldAt(footerPopup.x, footerPopup.y, footerPopup.depth)) < .000001, 'Footer popup uses the native camera-facing projection without a side hinge');
    assert.equal(footerRow.target.entity, footerRow.root, 'The existing native target stays on the same popup plane');
    kit.remove(footerRow); kit.remove(footerPopup); tick();
  }
  const nested = kit.add({ kind: 'panel', name: 'nested', x: 800, y: 500, w: 180, h: 180, depth: 1.3, order: 480 });
  const nestedRow = kit.add({ kind: 'plate', name: 'nested-row', x: 800, y: 500, w: 80, h: 80, depth: 1.05, order: 490, noMat: true });
  tick(); assert.equal(nestedRow.containingPanel, nested); assert.equal(nestedRow.base.z, -1.3); after(nested, modal); after(nestedRow, nested);
  const overlay = kit.add({ kind: 'panel', name: 'overlay', overlay: true, x: 1000, y: 500, w: 120, h: 120, depth: 1.2, order: 510 });
  const close = kit.add({ kind: 'bubble', name: 'outside-close', panel: modal, overlay: true, x: 970, y: 350, w: 75, depth: 1.2, onSelect() {} });
  tick(); assert.equal(close.containingPanel, modal); assert.equal(close.base.z, -1.3); assert.deepEqual(close.plate.localPosition, [0, 0, 0]); after(close, modal);
  setTheme('frutiger-aero--aero-aurora'); tick(); assertPolicy();
  menu.hands.tracking = true; button.target.onSelect('dwell'); assert.deepEqual(selections, ['dwell', 'click', 'dwell'], 'XR rejects stale tracked-camera dwell'); menu.hands.tracking = false;
  button.target.onSelect('ray'); assert.deepEqual(selections, ['dwell', 'click', 'dwell', 'ray']);
  const lastUploads = uploads; tick(); assert.equal(uploads, lastUploads);
  menu.xr.active = false; tick(); assert.equal(kit.profile, 'desktop'); assert.equal(child.base.z, -1.69); assert.equal(child.root.yaw, 0);
  let count = selections.length;
  button.target.onSelect('webcam'); assert.equal(selections.length, count, 'Non-webcam host cannot dwell-select');
  button.target.onSelect('pointer'); assert.equal(selections.at(-1), 'pointer');
  menu.hands.tracking = true; tick(); button.target.onSelect('webcam'); assert.equal(selections.at(-1), 'webcam'); assert.equal(button.inner.scale[0], 1.06);
  menu.xr.active = true; tick(); count = selections.length;
  button.target.onSelect('webcam'); assert.equal(selections.length, count, 'XR cannot webcam-dwell-select'); button.target.onSelect('xr'); assert.equal(selections.at(-1), 'xr');
  menu.xr.active = false; menu.hands.tracking = false; tick();
  for (const it of [child, centred, calibration, modalRow, nestedRow]) assert.equal(it.base.z, -it.depth, 'XR exit restores authored native plane');
  assertPolicy(); after(child, panel); after(centred, centre); after(nested, modal); after(nestedRow, nested);

  // Real shared construction paths: Settings-like equal-depth rows, bars/icons, keyboard and overlays.
  kit.clear(); for (let i = 0; i < 20; i++) tick();
  const settings = part(kit, 'settings', 800, 500, 760, 600);
  const settingsRow = barButton(kit, 'settings-row', 800, 450, 300, 56, 'Settings', () => {});
  const sibling = barButton(kit, 'settings-sibling', 800, 550, 300, 56, 'Audio', () => {});
  const bars = buildHomeV2Bars({ kit, menu }, { utilities: [{ id: 'calibrate', icon: 'calibrate', label: 'Recalibrate', onSelect() {} }], onSelect() {} });
  const keys = questKeyboard(kit, { bounds: { x: 800, y: 500, w: 1300, h: 700, depth: 1.8 }, onKey() {}, onDone() {} });
  hoverTip(kit, settingsRow, 'Settings');
  const popup = modalPopup({ kit, menu }, { name: 'more', rows: [{ key: 'one', label: 'One' }], onSelect() {} });
  tick(); assertPolicy(); after(settingsRow, settings); after(sibling, settings); assert.notEqual(minOrder(settingsRow), minOrder(sibling));
  popup.close(); tick(); assertPolicy();
  const place = movingPart({ menu }, settingsRow, { x: 500, y: 400, w: 600, h: 200 });
  for (const y of [450, 390, 200, 450]) { place(800, y); tick(); assertPolicy(); }
  // Drive the actual moving part/native registration through the new region ABI.
  const dragMotions = new Set();
  const rowMotion = scrollMotion(menu, 0, 2, () => {}, (value, busy) => place(800, 450 - value * 20, busy), dragMotions, settings,
    { axis: 'y', owner: settings, viewports: [{ x: 500, y: 400, w: 600, h: 200 }], pixelsPerUnit: 100 });
  assert.equal(rowMotion.region.beginDrag(0), true);
  assert.equal(settingsRow.disabled, true); assert.equal(settingsRow.target.disabled, true, 'Direct drag mutes the actual native hit registration');
  rowMotion.region.dragBy(100, 20); rowMotion.region.endDrag(101);
  assert.equal(settingsRow.disabled, false); assert.equal(settingsRow.target.disabled, false, 'Stationary fully visible row is eligible again');
  rowMotion.region.beginDrag(200); rowMotion.region.dragBy(100, 220); rowMotion.region.endDrag(301);
  assert.equal(settingsRow.disabled, true); assert.equal(settingsRow.target.disabled, true, 'Settling never enables a partially clipped native row');
  dragMotions.clear(); assert.equal(rowMotion.region.beginDrag(400), false, 'A stale native region cannot restart input');
  place(800, 450);
  settingsRow.set({ disabled: true }); tick(); settingsRow.set({ disabled: false }); tick(); assertPolicy();
  settingsRow.locked = true; settingsRow.target.onSelect('click'); tick();
  assert.equal(notices.length, 3);
  assertPolicy();
  for (const name of ['frutiger-aero--aero-aurora', 'frutiger-aqua']) { setTheme(name); tick(); assertPolicy(); }
  kit.reveal([settings, settingsRow, sibling], { delay: 0, stagger: 0 });
  for (let i = 0; i < 5; i++) tick();
  const incoming = part(kit, 'incoming', 800, 500, 760, 600);
  const incomingRow = barButton(kit, 'incoming-row', 800, 450, 300, 56, 'New', () => {});
  kit.remove(settings); kit.remove(settingsRow); kit.remove(sibling); kit.reveal([incoming, incomingRow]); tick();
  after(incomingRow, incoming); after(incoming, settingsRow); assertPolicy();
  const layer = kit.uiLayer;
  // Host-added camera layers are not erased during kit cleanup.
  camera.camera.layers = [...camera.camera.layers, 12345];
  let disposalOn = false;
  const disposalSwitch = kit.add({ kind: 'plate', x: 800, y: 500, w: 80, h: 80,
    draw(g) { toggle(g, 0, 0, disposalOn); } });
  disposalOn = true; disposalSwitch.redraw(); tick();
  assert.equal(disposalSwitch.toggleSlots[0].value, .5, 'Disposal exercises active midpoint');
  let disposalSelections = 0, disposalClosed = false;
  const disposalTarget = kit.add({ kind: 'plate', name: 'disposal-guard', x: 800, y: 500, w: 100, h: 80,
    onSelect() { disposalSelections++; } });
  tick();
  modalPopup({ kit, menu }, { name: 'disposal-more', rows: [{ key: 'one', label: 'One' }], onClose() {
    disposalClosed = true;
    assert.equal(disposalTarget.target.disabled, true, 'Modal close during disposal cannot enable the native target');
    disposalTarget.target.onSelect('click');
    assert.equal(disposalSelections, 0, 'Native dispatch remains inert inside disposal cleanup');
  } });
  bars.dispose?.(); kit.dispose(); assert.equal(disposalClosed, true);
  assert.equal(disposalSwitch.toggleSlots.length, 0, 'Disposal clears active toggle slots');
  const disposedUploads = uploads; tick(); assert.equal(uploads, disposedUploads, 'Disposed animation has no update listener');
  assert.equal(listeners.size, 0); assert.equal(menu.hands.targets.length, 0); assert.ok(removed > 0);
  assert.ok(!layers.layerList.includes(layer)); assert.deepEqual(camera.camera.layers, [worldLayer.id, 999, 12345]);
  assert.deepEqual(layers.layerList, [worldLayer, worldLayer, hitLayer, hitLayer]);
  explicit = createKit(menu, pc, { profile: 'vr', vrScale: { width: 2, height: 1, sideYawDegrees: 24 } });
  assert.equal(explicit.profile, 'vr'); assert.equal(explicit.layout.width, 3200); assert.equal(explicit.layout.sideYawDegrees, 24);
  sameLayout(explicit.layout, menuLayout(menu, { profile: 'vr', vrScale: { width: 2, height: 1, sideYawDegrees: 24 }, projection: { pxPerDepth } }));
  explicit.dispose();
  explicit = createKit(menu, pc, { profile: 'vr', vrScale: { sideYawDegrees: 0 } });
  sameLayout(explicit.layout, menuLayout(menu, { profile: 'vr', vrScale: { sideYawDegrees: 0 } }), 'Live zero-yaw VR remains unchanged');
  explicit.dispose();
  const beforeInvalid = [...layers.layerList]; assert.throws(() => createKit(menu, pc, { profile: 'invalid' }), /Unknown/); assert.deepEqual(layers.layerList, beforeInvalid);
  console.log('Menu kit runtime source regressions passed (all descendant meshes, uniform layer/depth, complete groups, profiles, glyphs, bars, keyboard, overlays, reskin, scroll, transitions, input and cleanup).');
} finally {
  kit?.dispose(); explicit?.dispose();
  if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
  if (oldPath2D === undefined) delete globalThis.Path2D; else globalThis.Path2D = oldPath2D;
}
