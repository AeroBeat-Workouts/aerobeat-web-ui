import assert from 'node:assert/strict';
import { createTextEntry } from '../src/menu-kit/text-entry.js';
import { questKeyboard, readKeyboardPose, KEYBOARD_POSE_KEY } from '../src/menu-kit/quest-keyboard.js';
import { SIZE_PROFILES, menuLayout } from '../src/menu-kit/metrics.js';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

// Real PlayCanvas math for the world-space pose; the kit itself is a stub.
const previousPC = globalThis.pc;
const rendererRequire = createRequire(new URL('../../aerobeat-web-renderer/package.json', import.meta.url));
await import(pathToFileURL(rendererRequire.resolve('playcanvas')).href);
const pc = globalThis.pc;
if (previousPC === undefined) delete globalThis.pc; else globalThis.pc = previousPC;
const DESIGN_TAN = Math.tan(20 * Math.PI / 180);

function makeKit(metrics = SIZE_PROFILES.VR) {
  const items = new Set(), disposers = new Set();
  // The athlete stands at (0.3, 1.6, 0.2) looking 30° to the left and 20° down.
  const yaw = 30 * Math.PI / 180, look = 20 * Math.PI / 180;
  const ctx = { headPosition: new pc.Vec3(0.3, 1.6, 0.2), cameraPosition: new pc.Vec3(0, 1.6, 0),
    camera: { forward: new pc.Vec3(-Math.sin(yaw) * Math.cos(look), -Math.sin(look), -Math.cos(yaw) * Math.cos(look)) },
    pxAt: d => 2 * d * DESIGN_TAN / 1000 };
  const root = () => ({ position: null, rotation: null, setPosition(p) { this.position = p.clone(); }, setRotation(q) { this.rotation = q.clone(); } });
  return { metrics, layout: menuLayout({}, { profile: metrics.id }), items, ctx, pc,
    add(options) { const key = { ...options, base: new pc.Vec3(), root: root(), set(patch) { Object.assign(this, patch); } }; items.add(key); return key; },
    remove(key) { key.alive = false; items.delete(key); }, reveal() {},
    onDispose(fn) { disposers.add(fn); return () => disposers.delete(fn); },
    dispose() { for (const fn of disposers) fn(); },
  };
}
function checkParts(parts, bounds, metrics) {
  const inset = bounds.inner ?? 24;
  for (const [i, key] of parts.entries()) {
    assert.equal(key.depth, bounds.depth ?? 1.8);
    assert.ok(key.x - key.w / 2 >= bounds.x - bounds.w / 2 + inset, key.name + ' left');
    assert.ok(key.x + key.w / 2 <= bounds.x + bounds.w / 2 - inset, key.name + ' right');
    assert.ok(key.y - key.h / 2 >= bounds.y - bounds.h / 2 + inset, key.name + ' top');
    assert.ok(key.y + key.h / 2 <= bounds.y + bounds.h / 2 - inset, key.name + ' bottom');
    if (key.name === 'keyboard-slab') continue;
    assert.ok(key.w >= metrics.TARGET_MIN && key.h >= metrics.TARGET_MIN, key.name);
    for (const other of parts.slice(i + 1)) if (other.name !== 'keyboard-slab') assert.ok(
      Math.abs(key.x - other.x) + 1e-9 >= (key.w + other.w) / 2 + metrics.TARGET_GAP
      || Math.abs(key.y - other.y) + 1e-9 >= (key.h + other.h) / 2 + metrics.TARGET_GAP,
      `${key.name}/${other.name} gap`);
  }
}
// The Quest-style keyboard needs 11 key columns and a readout plus 4 rows, inside a 24 px inset.
const required = m => [11 * m.TARGET_MIN + 10 * m.TARGET_GAP + 2 * m.TARGET_GAP + 48,
  Math.round(m.TARGET_MIN * 0.9) + 4 * m.TARGET_MIN + 4 * m.TARGET_GAP + 2 * m.TARGET_GAP + 48];
for (const metrics of Object.values(SIZE_PROFILES)) {
  for (const mode of ['query', 'name', 'email']) {
    const kit = makeKit(metrics), [minW, minH] = required(metrics);
    // A narrow panel must report insufficiency, never shrink/overflow.
    if (kit.layout.centre.w < minW || kit.layout.centre.h < minH) {
      assert.throws(() => questKeyboard(kit, { mode, onKey() {}, onDone() {} }), /Keyboard bounds insufficient/);
      assert.equal(kit.items.size, 0);
    }
    const bounds = { ...kit.layout.centre, w: Math.max(minW, kit.layout.centre.w), h: Math.max(minH, kit.layout.centre.h) };
    const parts = questKeyboard(kit, { bounds, mode, onKey() {}, onDone() {} });
    assert.equal(parts.length, mode === 'email' ? 38 : 36, 'slab + 28 letters + 7 utility keys (+ @ and . for email)');
    checkParts(parts, bounds, metrics);
  }
}
// gtj6w.1: in VR the keyboard floats in world space 0.45 m ahead of and 0.35 m below the real
// head, turned with the head and tilted toward the eyes, independent of the menu panels.
function checkWorld(parts, kit) {
  const head = kit.ctx.headPosition, slab = parts.find(p => p.name === 'keyboard-slab');
  const centre = slab.base, rotation = slab.root.rotation;
  assert.ok(Math.abs(centre.y - (head.y - 0.35)) < 1e-6, 'slab centre is 0.35 m below the eyes');
  assert.ok(Math.abs(Math.hypot(centre.x - head.x, centre.z - head.z) - 0.45) < 1e-6, 'slab centre is 0.45 m ahead');
  const heading = new pc.Vec3(centre.x - head.x, 0, centre.z - head.z).normalize();
  assert.ok(heading.dot(new pc.Vec3(-Math.sin(Math.PI / 6), 0, -Math.cos(Math.PI / 6))) > 0.9999, 'in front of the head heading');
  // Its face normal points back at the eyes.
  const normal = rotation.transformVector(new pc.Vec3(0, 0, 1), new pc.Vec3());
  const toEye = head.clone().sub(centre).normalize();
  assert.ok(normal.dot(toEye) > 0.9999, 'tilted to face the eyes');
  const s = kit.ctx.pxAt(0.45), width = slab.w * s;
  assert.ok(width > 0.3 && width < 0.45, `about Quest keyboard width (${width.toFixed(3)} m)`);
  for (const part of parts) {
    assert.equal(part.panel, false, `${part.name} is never projected onto a menu panel`);
    assert.ok(part.root.rotation.equals(rotation), `${part.name} shares the slab rotation`);
    // Rigid: each part sits at its design offset on the slab plane (keys 1 mm proud).
    const local = rotation.clone().invert().transformVector(part.base.clone().sub(centre), new pc.Vec3());
    assert.ok(Math.abs(local.x - (part.x - slab.x) * s) < 1e-6 && Math.abs(local.y + (part.y - slab.y) * s) < 1e-6, `${part.name} offset`);
    assert.ok(Math.abs(local.z - (part === slab ? 0 : 0.001)) < 1e-6, `${part.name} depth`);
  }
}
const kit = makeKit(), menu = { xr: { active: true } }, changes = [], submits = [], cancels = [];
const entry = createTextEntry(kit, menu);
const key = name => [...kit.items].find(part => part.name === name);
for (const mode of ['name', 'email']) {
  const stop = entry.requestQuery({ mode, value: 'a', maxLength: 8,
    onChange: v => changes.push(v), onSubmit: v => submits.push(v), onCancel: v => cancels.push(v) });
  checkWorld([...kit.items], kit);
  assert.equal(key('keyboard-slab').text, 'a', 'Readout starts from the value');
  key('key-symbols').onSelect(); key('key-shift').onSelect();
  assert.equal(changes.at(-1), 'a_');
  if (mode === 'email') { key('key-email-at').onSelect(); key('key-email-dot').onSelect(); }
  key('key-q').onSelect(); key('key-back').onSelect();
  key('key-symbols').onSelect(); assert.equal(key('key-q').label, 'q');
  for (let i = 0; i < 20; i++) key('key-q').onSelect();
  assert.equal(changes.at(-1).length, 8);
  key('key-enter').onSelect();
  stop(); stop(); assert.equal(kit.items.size, 0);
}
assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
assert.throws(() => questKeyboard(kit, { bounds: { x: 800, y: 500, w: 1600, h: 900, inner: -1 }, onKey() {} }), /nonnegative inner/);
assert.equal(kit.items.size, 0, 'Fit errors create no targets');
const oldStop = entry.requestName({ value: 'old' });
const nextStop = entry.requestName({ value: 'next' });
oldStop(); assert.equal(kit.items.size, 36);
nextStop(); nextStop(); assert.equal(kit.items.size, 0);
// The hide key closes it with the current value and no submit.
entry.requestName({ value: 'hid', onCancel: v => cancels.push(v), onSubmit: v => submits.push(v) });
key('keyboard-hide').onSelect(); assert.deepEqual(cancels, ['hid']); assert.equal(kit.items.size, 0); cancels.length = 0;
entry.requestName({ value: 'dispose' }); kit.dispose(); entry.dispose();
assert.equal(kit.items.size, 0); assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
assert.throws(() => entry.requestQuery({}), /disposed/);
// n96wl: a grip on the slab grabs the VR keyboard; it follows the ray, keeps facing the eyes, and
// its head-relative pose is saved on release and reused next time (default when out of reach).
{
  const store = new Map(), previousStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
  try {
    const grabs = new Set(), ray = { o: null, d: null, squeezing: true };
    const updates = new Set();
    const gKit = makeKit();
    gKit.menu = { app: { on: (e, fn) => updates.add(fn), off: (e, fn) => updates.delete(fn) },
      xr: { active: true, onGrab: fn => { grabs.add(fn); return () => grabs.delete(fn); }, ray: () => ray } };
    const tick = () => { for (const fn of [...updates]) fn(); };
    const gEntry = createTextEntry(gKit, gKit.menu);
    const slabOf = () => [...gKit.items].find(p => p.name === 'keyboard-slab');
    gEntry.requestQuery({ value: '' });
    const head = gKit.ctx.headPosition, start = slabOf().base.clone();
    assert.equal(grabs.size, 1, 'the open keyboard listens for a grip');
    // A grip that misses the slab is not taken.
    const o = head.clone().add(new pc.Vec3(0.1, -0.3, 0));
    assert.equal([...grabs][0](o, new pc.Vec3(0, 1, 0), 'right'), false, 'a grip off the slab is ignored');
    const d = start.clone().sub(o).normalize();
    assert.equal([...grabs][0](o, d, 'right'), true, 'a grip on the slab grabs it');
    // Move the hand: the grabbed point follows the ray at the same distance.
    const dist = start.distance(o), target = head.clone().add(new pc.Vec3(0.25, -0.1, -0.4));
    ray.o = o; ray.d = target.clone().sub(o).normalize(); tick();
    const moved = slabOf().base;
    assert.ok(moved.distance(target.clone().sub(o).normalize().mulScalar(dist).add(o)) < 1e-6, 'the grabbed point follows the ray');
    const normal = slabOf().root.rotation.transformVector(new pc.Vec3(0, 0, 1), new pc.Vec3());
    assert.ok(normal.dot(head.clone().sub(moved).normalize()) > 0.9999, 'still faces the eyes while held');
    for (const part of gKit.items) assert.ok(part.root.rotation.equals(slabOf().root.rotation), `${part.name} moves rigidly`);
    ray.squeezing = false; tick();
    const saved = JSON.parse(store.get(KEYBOARD_POSE_KEY));
    assert.ok([saved.right, saved.up, saved.ahead].every(Number.isFinite), 'the pose is saved on release');
    gEntry.requestQuery({ value: '' }); tick(); // reopen; the old keyboard's listener goes on the next frame
    assert.ok(slabOf().base.distance(moved) < 1e-6, 'reopened at the saved pose');
    assert.equal(grabs.size, 1, 'exactly one grip listener per open keyboard');
    // Out of reach: the default placement comes back.
    store.set(KEYBOARD_POSE_KEY, JSON.stringify({ right: 0, up: 0, ahead: 3 }));
    assert.equal(readKeyboardPose(), null, 'a pose 3 m away is out of reach');
    store.set(KEYBOARD_POSE_KEY, '{bad');
    assert.equal(readKeyboardPose(), null, 'corrupt storage is ignored');
    gEntry.requestQuery({ value: '' });
    assert.ok(slabOf().base.distance(start) < 1e-6, 'default placement when the saved pose is unusable');
    gKit.dispose(); gEntry.dispose();
    assert.equal(grabs.size, 0, 'closing the keyboard drops its grip listener');
  } finally { if (previousStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = previousStorage; }
}
// Exercise the unchanged native event/privacy contract without launching a browser.
const originalDocument = globalThis.document, inputs = new Set();
class UnitInput extends EventTarget {
  constructor() { super(); this.style = {}; this.value = ''; this.attributes = {}; }
  setAttribute(name, value) { this.attributes[name] = value; }
  focus() { globalThis.document.activeElement = this; }
  remove() { inputs.delete(this); }
}
try {
  globalThis.document = { createElement() { return new UnitInput(); }, body: { appendChild(input) { inputs.add(input); } } };
  // gtj6w: XR Search uses the world-space Quest-style keyboard and never a DOM input.
  const xrKit = makeKit(), xrEntry = createTextEntry(xrKit, menu), xrChanges = [], xrSubmits = [];
  xrEntry.requestQuery({ mode: 'query', value: 'a', onChange: v => xrChanges.push(v), onSubmit: v => xrSubmits.push(v), onCancel: v => cancels.push(v) });
  assert.equal(inputs.size, 0, 'XR search creates no DOM input');
  checkWorld([...xrKit.items], xrKit);
  const xrKey = name => [...xrKit.items].find(part => part.name === name);
  xrKey('key-space').onSelect(); xrKey('key-b').onSelect();
  assert.equal(xrChanges.at(-1), 'a b', 'Search space bar enters a space');
  xrKey('key-enter').onSelect(); assert.deepEqual(xrSubmits, ['a b']);
  assert.equal(xrKit.items.size, 0); xrKit.dispose();
  assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
  const desktopKit = makeKit(SIZE_PROFILES.DESKTOP), native = createTextEntry(desktopKit, { xr: { active: false } });
  const submitted = [], canceled = [];
  const event = (input, key, isComposing = false) => input.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key, isComposing }));
  for (const [mode, type, label] of [['query', 'search', 'Search'], ['name', 'text', 'Name'], ['email', 'email', 'Email']]) {
    const stop = native.requestQuery({ mode, value: 'seed', maxLength: 3,
      bounds: { w: 1 }, onSubmit: v => submitted.push(v), onCancel: v => canceled.push(v) });
    const input = [...inputs][0];
    assert.equal(input.type, type); assert.equal(input.attributes['aria-label'], label);
    assert.equal(input.value, 'see'); assert.equal(desktopKit.items.size, 0, 'Mouse/touch native input shows no drawn keyboard');
    if (mode === 'email') assert.equal(input.inputMode, 'email');
    input.value = 'abcd'; input.dispatchEvent(new Event('input')); assert.equal(input.value, 'abc');
    event(input, 'Enter', true); assert.equal(inputs.size, 1);
    let stopped = 0;
    const typed = new Event('keyup'); typed.stopPropagation = () => stopped++;
    input.dispatchEvent(typed); assert.equal(stopped, 1, 'Typing stays within native entry');
    event(input, 'Enter'); stop(); stop(); assert.equal(inputs.size, 0); assert.equal(submitted.at(-1), 'abc');
  }
  native.requestQuery({ value: 'cancel', onCancel: v => canceled.push(v) }); event([...inputs][0], 'Escape');
  assert.deepEqual(canceled, ['cancel']);
  native.requestQuery({ value: 'blur', onSubmit: v => submitted.push(v) }); [...inputs][0].dispatchEvent(new Event('blur'));
  assert.equal(submitted.at(-1), 'blur');
  const prior = native.requestQuery({}); native.requestQuery({}); prior(); assert.equal(inputs.size, 1);
  desktopKit.dispose(); assert.equal(inputs.size, 0);
  // gtj6w.1 webcam: tracked wrists (any camera menu control but mouse-only) also get the
  // drawn keyboard, floating over the bottom of the frame; its keys type into the native input.
  const camKit = makeKit(SIZE_PROFILES.DESKTOP), camMenu = { xr: { active: false }, hands: { tracking: true } };
  const cam = createTextEntry(camKit, camMenu), camChanges = [], camSubmits = [];
  cam.requestQuery({ value: 'ab', onChange: v => camChanges.push(v), onSubmit: v => camSubmits.push(v) });
  const camInput = [...inputs][0], camKey = name => [...camKit.items].find(part => part.name === name);
  assert.equal(camKit.items.size, 36, 'webcam shows the drawn keyboard'); assert.ok(camInput, 'beside the native input');
  for (const part of camKit.items) {
    assert.equal(part.panel, false, `${part.name} floats off the panels`); assert.equal(part.overlay, true);
    assert.ok(part.y + part.h / 2 <= camKit.layout.centre.bottom + 1e-9 && part.y - part.h / 2 >= camKit.layout.centre.top, `${part.name} inside the frame`);
  }
  assert.ok(camKey('keyboard-slab').y > 500, 'along the bottom of the frame');
  camKey('key-c').onSelect(); assert.deepEqual(camChanges, ['abc']); assert.equal(camInput.value, 'abc', 'keys type into the native input');
  camKey('key-enter').onSelect(); assert.deepEqual(camSubmits, ['abc']); assert.equal(camKit.items.size, 0); assert.equal(inputs.size, 0);
  camMenu.hands.tracking = false;
  const plain = cam.requestQuery({}); assert.equal(camKit.items.size, 0, 'mouse-only shows no drawn keyboard'); plain(); camKit.dispose();
} finally { globalThis.document = originalDocument; }
console.log('PASS text-entry bounds: Quest-style keyboard, 3 profiles × 3 modes; VR world-space pose, grip grab + saved pose, webcam overlay, fit rejection, hide, maxlength, native events and silent lifecycle');
