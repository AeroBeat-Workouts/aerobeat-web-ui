// @ts-check
// Focused createKit service regression, using the existing API test's synthetic engine pattern.
// Source-only: real rendering, ray hit alignment and Quest review remain consumer checks.
import assert from 'node:assert/strict';
import { bindMenuTheme } from '../src/menu-kit/theme-bindings.js';
import { createKit, glyph, hairline } from '../src/menu-kit/kit.js';
import { SIZE_PROFILES } from '../src/menu-kit/metrics.js';
import { setTheme } from '../src/menu-kit/themes.js';
// Material defaults mirror the separately inspected PlayCanvas API. This fixture
// tests producer state only; it neither imports a sibling engine nor renders pixels.
class ShaderMaterial {
  constructor() {
    this.params = new Map(); this.depthBias = 0; this.slopeDepthBias = 0;
    this.depthTest = true; this.depthWrite = true;
  }
  setParameter(key, value) { this.params.set(key, value); }
  update() {}
  destroy() {}
}
class Color {
  fromString(hex) { [this.r, this.g, this.b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return this; }
}

class Vec3 {
  constructor(x = 0, y = 0, z = 0) { Object.assign(this, { x, y, z }); }
  copy(v) { Object.assign(this, v); return this; }
}
class Entity {
  constructor(name) { this.name = name; this.children = []; this.yaw = 0; }
  addChild(child) { this.children.push(child); }
  setPosition(x, y, z) { this.position = typeof x === 'object' ? new Vec3(x.x, x.y, x.z) : new Vec3(x, y, z); }
  setRotation() { this.yaw = 0; }
  rotateLocal(_x, y) { this.yaw += y; }
  setLocalEulerAngles() {}
  setLocalPosition(...v) { this.localPosition = v; }
  setLocalScale(...v) { this.scale = v; }
  destroy() { this.destroyed = true; }
}
const mesh = () => ({ refCount: 0, incRefCount() { this.refCount++; }, decRefCount() { this.refCount--; }, destroy() {} });
bindMenuTheme({ C: { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' }, FONT: 'Test',
  VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh: mesh, torusMesh: mesh, roundedBox: () => ({ mesh: mesh() }) });
const strokes = [], dashes = [], fills = [];
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect() {}, fill() {}, arc() {}, moveTo() {}, lineTo() {}, closePath() {},
  stroke() { strokes.push(this.lineWidth); }, setLineDash(v) { dashes.push(v); }, fillRect(...v) { fills.push(v); },
  measureText(value) { return { width: String(value).length * 8 }; }, fillText() {} };
const oldDocument = globalThis.document;
globalThis.document = { createElement() { return { getContext: () => g }; } };
const listeners = new Map();
let uploads = 0, removed = 0;
const root = new Entity('root');
root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: null }; } } }] } });
const menu = { xr: { active: false }, hands: { tracking: false, targets: [] }, context: {
  quad: mesh(), mesh: {}, cameraRotation: {}, pxAt: depth => depth / 1000,
  worldAt: (x, y, depth) => new Vec3((x - 800) * depth / 1000, (500 - y) * depth / 1000, -depth),
  addRender(entity, geometry, material, order) { entity.render = { meshInstances: [{ mesh: geometry, material, drawOrder: order }] }; },
  texture() { uploads++; return { destroy() {} }; },
}, app: { root, on(type, fn) { listeners.set(type, fn); }, off(type, fn) { assert.equal(listeners.get(type), fn); listeners.delete(type); } },
  addTarget(name, entity, handlers) { const target = { name, entity, ...handlers, live: true, arm: 0 }; this.hands.targets.push(target); return target; },
  removeTarget(name) { const i = this.hands.targets.findIndex(t => t.name === name); if (i >= 0) { this.hands.targets.splice(i, 1); removed++; } },
};
const pc = { Entity, Vec3, ShaderMaterial, Color,
  CULLFACE_NONE: 'none', CULLFACE_BACK: 'back', BLEND_PREMULTIPLIED: 'premultiplied' };
const tick = () => listeners.get('update')(.1);
let kit, explicit;
try {
  kit = createKit(menu, pc);
  assert.equal(kit.profile, 'desktop'); assert.equal(kit.metrics, SIZE_PROFILES.DESKTOP);
  const selections = [];
  const button = kit.add({ kind: 'plate', x: 800, y: 500, w: 10, h: 10, noMat: true, onSelect: (_part, input) => selections.push(input),
    draw(g) { glyph(g, 'plus', 20, 20, 4); hairline(g, 0, 0, 30); } });
  assert.equal(button.w, 44); assert.equal(button.h, 44); assert.equal(strokes.at(-1), 2); assert.equal(fills.at(-1)[3], 2);
  tick(); const idleUploads = uploads; tick(); assert.equal(uploads, idleUploads, 'Idle feedback does not upload textures');
  button.target.arm = .9; tick(); assert.equal(button.holdProgress ?? 0, 0, 'Mouse never shows hold feedback');
  button.target.onSelect('dwell'); assert.equal(selections.length, 0, 'Mouse dwell cannot select');
  button.target.onSelect('click'); assert.deepEqual(selections, ['click']);
  menu.hands.tracking = true; tick();
  assert.equal(button.holdProgress, .9); assert.ok(dashes.at(-1)[0] > 0); assert.ok(button.inner.scale[0] > 1, 'Pre-click webcam bump');
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['click', 'dwell']);
  assert.equal(button.inner.scale[0], 1.06);
  menu.hands.tracking = false; tick(); assert.equal(button.holdProgress, 0); assert.equal(button.inner.scale[0], 1);
  menu.xr.active = true;
  assert.equal(kit.profile, 'vr'); assert.equal(kit.metrics, SIZE_PROFILES.VR); assert.equal(kit.layout.width, 2400);
  const panel = kit.add({ kind: 'panel', x: 300, y: 500, w: 500, h: 600, depth: 1.8 });
  const child = kit.add({ kind: 'plate', x: 380, y: 470, w: 90, h: 90, depth: 1.69, noMat: true, onSelect() {} });
  const centre = kit.add({ kind: 'panel', x: 800, y: 500, w: 400, h: 600, depth: 1.8 });
  const centred = kit.add({ kind: 'plate', x: 800, y: 500, w: 80, h: 80, depth: 1.7, onSelect() {} });
  tick(); assert.equal(child.containingPanel, panel); assert.equal(child.target.entity, child.root);
  assert.equal(panel.root.yaw, 16); assert.equal(child.root.yaw, 16); assert.equal(centre.root.yaw, 0);
  const angle = 16 * Math.PI / 180;
  const delta = new Vec3(child.base.x - panel.base.x, child.base.y - panel.base.y, child.base.z - panel.base.z);
  assert.ok(Math.abs(delta.x * Math.sin(angle) + delta.z * Math.cos(angle)) < 1e-10, 'Side target lies on yawed panel plane');
  assert.equal(child.px, panel.px); assert.equal(centred.base.z, centre.base.z);
  const plateOrder = part => part.plate.render.meshInstances[0].drawOrder;
  const assertBiased = part => {
    assert.equal(part.plateMat.depthBias, -2); assert.equal(part.plateMat.slopeDepthBias, -1);
    assert.equal(part.plateMat.depthTest, true); assert.equal(part.plateMat.depthWrite, true);
    assert.ok(plateOrder(part) > Math.max(...part.containingPanel.renders.map(row => row.instance.drawOrder)), 'Child ink draws after parent shell');
  };
  assertBiased(child); assertBiased(centred);
  assert.equal(panel.plateMat.depthBias, 0); assert.equal(panel.plateMat.depthTest, true); assert.equal(panel.plateMat.depthWrite, true);
  assert.equal(panel.nativeFrameMat.depthWrite, false, 'Projected transparent glass cannot hide coplanar canvas');
  assert.equal(panel.nativeFrameMat.depthTest, true, 'World geometry can still occlude transparent shells');
  const calibration = kit.add({ kind: 'plate', noMat: true, x: 800, y: 440, w: 150, h: 150, depth: 1.79, draw() {} });
  const corner = kit.add({ kind: 'pill', corner: true, x: 800, y: 640, w: 120, h: 80, depth: 1.7, onSelect() {} });
  tick(); assertBiased(calibration); assert.equal(calibration.base.z, centre.base.z);
  assert.equal(corner.plateMat.depthTest, false); assert.equal(corner.plateMat.depthWrite, false); assert.equal(corner.plateMat.depthBias, 0);
  assert.ok(plateOrder(corner) > corner.renders.find(row => row.instance.material !== corner.plateMat).instance.drawOrder, 'Corner ink remains after its own shell');
  const rootBefore = child.root, targetBefore = child.target, planeBefore = new Vec3().copy(child.base);
  setTheme('frutiger-aero--aero-aurora'); tick();
  assert.ok(centre.frameMat instanceof ShaderMaterial, 'Reskin allocates materials covered by the same render policy');
  assert.equal(centre.plateMat, centre.framedPlateMat); assert.equal(centre.frameMat.depthTest, true);
  assert.equal(centre.frameMat.depthWrite, true, 'Opaque themed rims retain depth occlusion');
  assert.equal(centre.framedPlateMat.depthBias, 0); assertBiased(child); assertBiased(calibration);
  assert.equal(child.root, rootBefore); assert.equal(child.target, targetBefore); assert.deepEqual(child.base, planeBefore);
  setTheme('frutiger-aqua'); tick(); assertBiased(child); assert.equal(panel.nativeFrameMat.depthWrite, false);
  child.target.hover = true; child.target.arm = 1; tick(); assert.deepEqual(child.root.position, child.base, 'VR hover/arm does not leave plane');
  assert.equal(child.holdProgress ?? 0, 0);
  button.redraw(); assert.equal(strokes.at(-1), 4); assert.equal(fills.at(-1)[3], 4, 'Glyph/hairline follow current draw profile');
  const modal = kit.add({ kind: 'panel', x: 800, y: 500, w: 250, h: 250, depth: 1.3, order: 480 });
  const modalRow = kit.add({ kind: 'plate', x: 800, y: 500, w: 100, h: 80, depth: 1.25, order: 490, onSelect() {} });
  tick(); assert.equal(modalRow.containingPanel, modal); assert.equal(modalRow.base.z, -1.3); assert.equal(modal.base.z, -1.3);
  assert.equal(centre.base.z, -1.8, 'Modal panel never flattens onto page');
  assertBiased(modalRow); assert.equal(modal.plateMat.depthBias, 0, 'A modal owns its unbiased depth plane');
  const nested = kit.add({ kind: 'panel', x: 800, y: 500, w: 180, h: 180, depth: 1.1, order: 500 });
  const nestedRow = kit.add({ kind: 'plate', x: 800, y: 500, w: 80, h: 80, depth: 1.05, order: 500, noMat: true });
  tick(); assert.equal(nestedRow.containingPanel, nested); assert.equal(nestedRow.base.z, -1.1); assertBiased(nestedRow);
  const overlay = kit.add({ kind: 'panel', x: 1000, y: 500, w: 120, h: 120, depth: 1.2, order: 510,
    draw(_g, _w, _h, it) { for (const mat of it.mats) { mat.depthTest = false; mat.depthWrite = false; } } });
  setTheme('frutiger-aero--aero-aurora'); tick();
  for (const mat of overlay.mats) { assert.equal(mat.depthTest, false); assert.equal(mat.depthWrite, false); assert.equal(mat.depthBias, 0); }
  assertBiased(modalRow); assertBiased(nestedRow);
  const close = kit.add({ kind: 'bubble', panel: modal, x: 970, y: 350, w: 75, depth: 1.2, onSelect() {} });
  tick(); assert.equal(close.containingPanel, modal); assert.equal(close.base.z, -1.3); assert.deepEqual(close.plate.localPosition, [0, 0, 0]);
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['click', 'dwell']);
  button.target.onSelect('ray'); assert.deepEqual(selections, ['click', 'dwell', 'ray']);
  const lastUploads = uploads; tick(); assert.equal(uploads, lastUploads);
  menu.xr.active = false; tick(); assert.equal(kit.profile, 'desktop'); assert.equal(child.base.z, -1.69); assert.equal(child.root.yaw, 0);
  // The adopted host's canonical origins use the same single callback path.
  let count = selections.length;
  button.target.onSelect('webcam'); assert.equal(selections.length, count, 'Non-webcam host cannot dwell-select');
  button.target.onSelect('pointer'); assert.equal(selections.at(-1), 'pointer');
  menu.hands.tracking = true; tick();
  button.target.onSelect('webcam'); assert.equal(selections.at(-1), 'webcam'); assert.equal(button.inner.scale[0], 1.06);
  menu.xr.active = true; tick(); count = selections.length;
  button.target.onSelect('webcam'); assert.equal(selections.length, count, 'XR cannot webcam-dwell-select');
  button.target.onSelect('xr'); assert.equal(selections.at(-1), 'xr');
  menu.xr.active = false; menu.hands.tracking = false; tick();
  for (const part of [child, centred, calibration, modalRow, nestedRow]) {
    assert.equal(part.base.z, -part.depth, 'XR exit restores authored native plane');
    for (const { instance, order } of part.renders) assert.equal(instance.drawOrder, order, 'XR exit restores authored draw order');
    for (const mat of part.mats) { assert.equal(mat.depthBias, 0); assert.equal(mat.slopeDepthBias, 0); }
  }
  assert.equal(panel.nativeFrameMat.depthWrite, true, 'Flat native glass policy restored');
  assert.equal(centre.frameMat.depthWrite, true); assert.equal(centre.framedPlateMat.depthTest, true);
  assert.equal(corner.plateMat.depthTest, false); assert.equal(corner.plateMat.depthWrite, false);
  for (const mat of overlay.mats) { assert.equal(mat.depthTest, false); assert.equal(mat.depthWrite, false); }
  setTheme('frutiger-aqua');
  kit.dispose(); assert.equal(listeners.size, 0); assert.equal(menu.hands.targets.length, 0); assert.ok(removed > 0);
  explicit = createKit(menu, pc, { profile: 'vr', vrScale: { width: 2, height: 1, sideYawDegrees: 24 } });
  assert.equal(explicit.profile, 'vr'); assert.equal(explicit.layout.width, 3200); assert.equal(explicit.layout.sideYawDegrees, 24);
  explicit.dispose();
  assert.throws(() => createKit(menu, pc, { profile: 'invalid' }), /Unknown/);
  console.log('Menu kit runtime source regressions passed (profiles, strokes, host-origin feedback, panel planes, yaw, modal ownership, cleanup).');
} finally { kit?.dispose(); explicit?.dispose(); if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument; }
