// @ts-check
// Actual kit lifecycle with explicit synthetic engine adapters. Source-only: no GPU/pixel/Quest proof.
import assert from 'node:assert/strict';
import { bindMenuTheme } from '../src/menu-kit/theme-bindings.js';
import { createKit, glyph, hairline } from '../src/menu-kit/kit.js';
import { SIZE_PROFILES, menuLayout } from '../src/menu-kit/metrics.js';
import { setTheme } from '../src/menu-kit/themes.js';
import { buildHomeV2Bars, button as barButton, part } from '../src/menu-kit/bars.js';
import { modalPopup } from '../src/menu-kit/controls.js';
import { keyboard } from '../src/menu-kit/text-entry.js';
import { hoverTip } from '../src/menu-kit/v2-common.js';
import { movingPart } from '../src/menu-kit/scroll.js';
class ShaderMaterial {
  constructor() { this.params = new Map(); this.depthBias = 0; this.slopeDepthBias = 0; this.depthTest = true; this.depthWrite = true; }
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
  clone() { return new Vec3(this.x, this.y, this.z); }
  set(x, y, z) { Object.assign(this, { x, y, z }); return this; }
  sub(v) { return this.set(this.x - v.x, this.y - v.y, this.z - v.z); }
  add(v) { return this.set(this.x + v.x, this.y + v.y, this.z + v.z); }
  mulScalar(v) { return this.set(this.x * v, this.y * v, this.z * v); }
}
class Entity {
  constructor(name) { this.name = name; this.children = []; this.yaw = 0; }
  addChild(child) { this.children.push(child); }
  setPosition(x, y, z) { this.position = typeof x === 'object' ? new Vec3(x.x, x.y, x.z) : new Vec3(x, y, z); }
  getPosition() { return this.position; }
  setRotation() { this.yaw = 0; }
  rotateLocal(_x, y) { this.yaw += y; }
  setLocalEulerAngles() {}
  setLocalPosition(...v) { this.localPosition = v; }
  setLocalScale(...v) { this.scale = v; }
  getLocalScale() { return { x: this.scale[0], y: this.scale[1], z: this.scale[2] }; }
  destroy() { this.destroyed = true; }
}
let nextLayerId = 1;
class Layer {
  constructor(options = {}) { Object.assign(this, options); this.id = nextLayerId++; }
}
const mesh = () => ({ refCount: 0, incRefCount() { this.refCount++; }, decRefCount() { this.refCount--; }, destroy() {} });
bindMenuTheme({ C: { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' }, FONT: 'Test',
  VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh: mesh, torusMesh: mesh, roundedBox: () => ({ mesh: mesh() }) });
const strokes = [], dashes = [], fills = [];
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect() {}, fill() {}, arc() {}, moveTo() {}, lineTo() {}, closePath() {},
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
const menu = { xr: { active: false }, hands: { tracking: false, targets: [] }, context: {
  quad: mesh(), mesh: {}, camera, worldLayer, cameraRotation: {}, pxAt: depth => depth * pxPerDepth,
  worldAt: (x, y, depth) => new Vec3((x - 800) * depth * pxPerDepth, (500 - y) * depth * pxPerDepth, -depth),
  addRender(entity, geometry, material, order, layer) {
    assert.ok(layer instanceof Layer, 'Every kit mesh supplies its dedicated layer');
    entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order, get transparent() { return this.material.blendType === pc.BLEND_PREMULTIPLIED; } }] };
  }, texture() { uploads++; return { destroy() {} }; },
}, app: { root, scene: { layers },
  on(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
  off(type, fn) { assert.ok(listeners.get(type)?.delete(fn)); if (!listeners.get(type).size) listeners.delete(type); } },
  addTarget(name, entity, handlers) { const target = { name, entity, ...handlers, live: true, arm: 0 }; this.hands.targets.push(target); return target; },
  removeTarget(name) { const i = this.hands.targets.findIndex(t => t.name === name); if (i >= 0) { this.hands.targets.splice(i, 1); removed++; } },
};
const pc = { Entity, Vec3, ShaderMaterial, Color, Layer, SORTMODE_MANUAL: 1,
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
  kit = createKit(menu, pc);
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
  button.target.arm = .9; tick(); assert.equal(button.holdProgress ?? 0, 0, 'Mouse never shows hold feedback');
  button.target.onSelect('dwell'); assert.equal(selections.length, 0, 'Mouse dwell cannot select');
  button.target.onSelect('click'); assert.deepEqual(selections, ['click']);
  menu.hands.tracking = true; tick();
  assert.equal(button.holdProgress, .9); assert.ok(dashes.at(-1)[0] > 0); assert.ok(button.inner.scale[0] > 1, 'Pre-click webcam bump');
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['click', 'dwell']); assert.equal(button.inner.scale[0], 1.06);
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
  button.target.onSelect('dwell'); assert.deepEqual(selections, ['click', 'dwell']);
  button.target.onSelect('ray'); assert.deepEqual(selections, ['click', 'dwell', 'ray']);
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
  bars.dispose?.(); kit.dispose(); assert.equal(listeners.size, 0); assert.equal(menu.hands.targets.length, 0); assert.ok(removed > 0);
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
