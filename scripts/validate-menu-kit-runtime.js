// @ts-check
// Actual kit lifecycle with explicit synthetic engine adapters. Source-only: no GPU/pixel/Quest proof.
import assert from 'node:assert/strict';
import { bindMenuTheme } from '../src/menu-kit/theme-bindings.js';
import { createKit, glyph, hairline, toggle } from '../src/menu-kit/kit.js';
import { SIZE_PROFILES, menuLayout } from '../src/menu-kit/metrics.js';
import { setTheme } from '../src/menu-kit/themes.js';
import { buildHomeV2Bars, button as barButton, part, disableTarget } from '../src/menu-kit/bars.js';
import { modalPopup } from '../src/menu-kit/controls.js';
import { keyboard } from '../src/menu-kit/text-entry.js';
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
const strokes = [], dashes = [], fills = [], arcs = [], tracks = [];
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect(...v) { tracks.push(v); }, fill() {}, arc(...v) { arcs.push(v); }, moveTo() {}, lineTo() {}, closePath() {},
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

  //37.8: exercise the actual native kit Premium lifetime and public refresh helper.
  let guardedSelections = 0;
  const guarded = kit.add({ kind: 'plate', name: 'guarded-cta', x: 800, y: 500, w: 100, h: 80,
    disabled: false, onSelect() { guardedSelections++; } });
  const initiallyDisabled = kit.add({ kind: 'plate', name: 'initially-disabled-cta', x: 800, y: 600, w: 100, h: 80,
    disabled: true, onSelect() { guardedSelections++; } });
  const lockedSource = kit.add({ kind: 'plate', name: 'locked-boxing', x: 700, y: 400, w: 100, h: 80,
    locked: true, onSelect() { throw new Error('Locked source cannot request protected action'); } });
  tick();
  lockedSource.target.onSelect('click');
  assert.ok([...kit.items].some(it => it.key === 'premium-tip' && !it.removing));
  assert.equal(guarded.disabled, false); assert.equal(guarded.target.disabled, true, 'Premium owns physical mute, not logical disabled');
  disableTarget(menu, guarded, false);
  assert.equal(guarded.target.disabled, true, 'Unrelated logical refresh cannot clear Premium mute');
  guarded.target.onSelect('click'); assert.equal(guardedSelections, 0, 'Muted native dispatch cannot invoke CTA');
  disableTarget(menu, guarded, true); disableTarget(menu, guarded, false);
  assert.equal(guarded.target.disabled, true, 'Logical true-to-false remains muted until close');
  initiallyDisabled.set({ disabled: false });
  assert.equal(initiallyDisabled.target.disabled, true, 'Initially disabled target cannot escape an open Premium modal');
  kit.showTip(lockedSource); // Reopening the same active tip must not stack a mute.
  kit.hideTip(); kit.hideTip();
  assert.equal(guarded.target.disabled, false); assert.equal(initiallyDisabled.target.disabled, false, 'Idempotent close restores current enabled state');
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
  // Both existing modal owners may close in either order without releasing the other.
  const outerMore = modalPopup({ kit, menu }, { name: 'guard-more-outer', rows: [{ key: 'one', label: 'One' }], keepTargets: [lockedSource.id] });
  lockedSource.target.onSelect('click');
  assert.equal(outerMore.parts[1].target.disabled, true, 'Premium mutes existing More control');
  outerMore.close();
  assert.equal(guarded.target.disabled, true, 'Closing More first retains Premium ownership');
  disableTarget(menu, guarded, true); disableTarget(menu, guarded, false);
  kit.hideTip(); assert.equal(guarded.target.disabled, false, 'Last modal close restores current enabled state');
  lockedSource.target.onSelect('click');
  const innerMore = modalPopup({ kit, menu }, { name: 'guard-more-inner', rows: [{ key: 'one', label: 'One' }] });
  kit.hideTip();
  assert.equal(guarded.target.disabled, true, 'Closing Premium first retains More ownership');
  disableTarget(menu, guarded, true); innerMore.close();
  assert.equal(guarded.target.disabled, true, 'Last nested close preserves current disabled state');
  disableTarget(menu, guarded, false);
  guarded.target.disabled = true;
  const externallyMuted = modalPopup({ kit, menu }, { name: 'guard-external', rows: [{ key: 'one', label: 'One' }] });
  externallyMuted.close(); assert.equal(guarded.target.disabled, true, 'Existing independent physical mute survives modal close');
  guarded.set({ disabled: false });
  lockedSource.target.onSelect('click');
  disableTarget(menu, guarded, true); kit.hideTip();
  assert.equal(guarded.target.disabled, true, 'Close preserves newly logical-disabled owner');
  disableTarget(menu, guarded, false);
  lockedSource.target.onSelect('click'); guarded.hidden = true; kit.hideTip();
  assert.equal(guarded.target.disabled, true, 'Close does not resurrect hidden owner');
  guarded.hidden = false; guarded.set({ disabled: false });
  lockedSource.target.onSelect('click'); kit.remove(guarded); kit.hideTip();
  assert.equal(guarded.target.disabled, true, 'Close does not resurrect removing owner');
  tick(); assert.equal(menu.hands.targets.some(t => t.name === guarded.id), false);
  lockedSource.target.onSelect('click'); kit.remove(initiallyDisabled); tick(); kit.hideTip();
  assert.equal(menu.hands.targets.some(t => t.name === initiallyDisabled.id), false, 'Close skips destroyed native registration');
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
  const centre = kit.add({ kind: 'panel', name: 'centre', x: 800, y: 500, w: 400, h: 600, depth: 1.8 });
  const centred = kit.add({ kind: 'plate', name: 'centre-child', x: 800, y: 500, w: 80, h: 80, depth: 1.7, onSelect() {} });
  const calibration = kit.add({ kind: 'plate', name: 'art', noMat: true, x: 800, y: 440, w: 150, h: 150, depth: 1.79, draw() {} });
  const corner = kit.add({ kind: 'pill', name: 'corner', corner: true, x: 800, y: 640, w: 120, h: 80, depth: 1.7, onSelect() {} });
  const ring = kit.add({ kind: 'ring', name: 'ring', x: 1300, y: 500, w: 120 });
  tick(); assertPolicy(); after(child, panel); after(centred, centre); after(calibration, centre);
  menu.xr.active = true; tick();
  assert.equal(kit.profile, 'vr'); assert.equal(kit.metrics, SIZE_PROFILES.VR); assert.equal(kit.layout.width, 2400);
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
  const delta = new Vec3(child.base.x - panel.base.x, child.base.y - panel.base.y, child.base.z - panel.base.z);
  assert.ok(Math.abs(delta.x * Math.sin(angle) + delta.z * Math.cos(angle)) < 1e-10, 'Side target remains on native yawed plane');
  assert.equal(child.px, panel.px); assert.equal(centred.base.z, centre.base.z); assert.equal(calibration.base.z, centre.base.z);
  const rootBefore = child.root, targetBefore = child.target, planeBefore = child.base.clone();
  const geometryBefore = [...kit.items].flatMap(it => it.renders.map(row => row.instance.mesh));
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
  const keys = keyboard(kit, { bounds: { x: 800, y: 500, w: 760, h: 500, depth: 1.8 }, onKey() {}, onDone() {} });
  hoverTip(kit, settingsRow, 'Settings');
  const popup = modalPopup({ kit, menu }, { name: 'more', rows: [{ key: 'one', label: 'One' }], onSelect() {} });
  tick(); assertPolicy(); after(settingsRow, settings); after(sibling, settings); assert.notEqual(minOrder(settingsRow), minOrder(sibling));
  popup.close(); tick(); assertPolicy();
  const place = movingPart({ menu }, settingsRow, { x: 500, y: 400, w: 600, h: 200 });
  for (const y of [450, 390, 200, 450]) { place(800, y); tick(); assertPolicy(); }
  settingsRow.set({ disabled: true }); tick(); settingsRow.set({ disabled: false }); tick(); assertPolicy();
  settingsRow.locked = true; settingsRow.target.onSelect('click'); tick();
  assert.ok([...kit.items].some(it => it.key === 'premium-tip'));
  // The complete native Premium envelope must fit, not only its panel face.
  const premiumMove = movingPart({ menu }, settingsRow, { x: 0, y: 0, w: 1600, h: 1000 });
  for (const stereo of [false, true]) {
    camera.setLocalEulerAngles(...(stereo ? [8, 12, 5] : [0, 0, 0]));
    const nativeCamera = camera.camera.camera;
    nativeCamera.xrViews = stereo ? [-.032, .032].map(x => ({ projMat: nativeCamera.projectionMatrix,
      viewOffMat: new Mat4().mul2(new Mat4().setTranslate(-x, 0, 0), nativeCamera.viewMatrix) })) : null;
    const views = stereo ? nativeCamera.xrViews : [{ projMat: nativeCamera.projectionMatrix, viewOffMat: nativeCamera.viewMatrix }];
    for (const [x, y] of [[800, 450], [180, 64], [1420, 64], [180, 936], [1420, 936]]) {
      premiumMove(x, y); for (let i = 0; i < 5; i++) tick();
      const group = [...kit.items].filter(it => ['premium-tip', 'premium-close', 'premium-upgrade'].includes(it.key));
      assert.equal(group.length, 3);
      for (const view of views) {
        const m = new Mat4().mul2(view.projMat, view.viewOffMat).data;
        for (const member of group) {
          assert.equal(member.root.enabled, true, 'A fitting Premium group stays visible');
          if (member.target) assert.equal(member.target.entity, member.root, 'Fit moves the actual native hit root');
        }
        for (const member of group) for (const { instance } of member.renders) {
          const { center: c, halfExtents: h } = instance.aabb;
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
            const p = new Vec3(c.x + sx * h.x, c.y + sy * h.y, c.z + sz * h.z);
            const w = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15];
            for (const axis of [0, 1, 2]) {
              const projected = m[axis] * p.x + m[axis + 4] * p.y + m[axis + 8] * p.z + m[axis + 12];
              assert.ok(w > 0 && Math.abs(projected) <= w + 1e-5,
                `${member.key} full native mesh stays inside ${stereo ? 'both tracked eyes' : 'flat viewport'}`);
            }
          }
        }
      }
      assertPolicy();
    }
  }
  camera.camera.camera.xrViews = null; camera.setLocalEulerAngles(0, 0, 0); premiumMove(800, 450); tick();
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
