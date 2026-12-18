import assert from 'node:assert/strict';
import { keyboard, createTextEntry } from '../src/menu-kit/text-entry.js';
import { SIZE_PROFILES, menuLayout } from '../src/menu-kit/metrics.js';

function makeKit(metrics = SIZE_PROFILES.VR) {
  const items = new Set(), disposers = new Set();
  return { metrics, layout: menuLayout({}, { profile: metrics.id }), items,
    add(options) { const key = { ...options, set(patch) { Object.assign(this, patch); } }; items.add(key); return key; },
    remove(key) { items.delete(key); }, reveal() {},
    onDispose(fn) { disposers.add(fn); return () => disposers.delete(fn); },
    dispose() { for (const fn of disposers) fn(); },
  };
}
function checkParts(parts, bounds, metrics) {
  const inset = bounds.inner ?? 24;
  for (const [i, key] of parts.entries()) {
    assert.ok(key.w >= metrics.TARGET_MIN && key.h >= metrics.TARGET_MIN, key.name);
    assert.equal(key.depth, bounds.depth ?? 1.8);
    assert.equal(key.size, metrics.BODY);
    assert.ok(key.x - key.w / 2 >= bounds.x - bounds.w / 2 + inset, key.name + ' left');
    assert.ok(key.x + key.w / 2 <= bounds.x + bounds.w / 2 - inset, key.name + ' right');
    assert.ok(key.y - key.h / 2 >= bounds.y - bounds.h / 2 + inset, key.name + ' top');
    assert.ok(key.y + key.h / 2 <= bounds.y + bounds.h / 2 - inset, key.name + ' bottom');
    for (const other of parts.slice(i + 1)) assert.ok(
      Math.abs(key.x - other.x) + 1e-9 >= (key.w + other.w) / 2 + metrics.TARGET_GAP
      || Math.abs(key.y - other.y) + 1e-9 >= (key.h + other.h) / 2 + metrics.TARGET_GAP,
      `${key.name}/${other.name} gap`);
  }
}
for (const metrics of Object.values(SIZE_PROFILES)) {
  for (const mode of ['query', 'name', 'email']) {
    const kit = makeKit(metrics);
    // A narrow panel must report insufficiency, never shrink/overflow.
    const minimumWidth = 10 * metrics.TARGET_MIN + 9 * metrics.TARGET_GAP + 48;
    if (kit.layout.centre.w < minimumWidth) {
      assert.throws(() => keyboard(kit, { mode, onKey() {}, onDone() {} }), /Keyboard bounds insufficient/);
      assert.equal(kit.items.size, 0);
    }
    const bounds = { ...kit.layout.centre, w: Math.max(minimumWidth, kit.layout.centre.w) };
    const parts = keyboard(kit, { bounds, mode, onKey() {}, onDone() {} });
    assert.equal(parts.length, mode === 'email' ? 32 : 30);
    checkParts(parts, bounds, metrics);
  }
}
const kit = makeKit(), menu = { xr: { active: true } }, changes = [], submits = [], cancels = [];
const entry = createTextEntry(kit, menu);
const bounds = { x: 1200, y: 600, w: 1023, h: 423, inner: 24, depth: 2.2 };
const key = name => [...kit.items].find(part => part.name === name);
for (const mode of ['name', 'email']) {
  const stop = entry.requestQuery({ mode, bounds, value: 'a', maxLength: 8,
    onChange: v => changes.push(v), onSubmit: v => submits.push(v), onCancel: v => cancels.push(v) });
  checkParts([...kit.items], bounds, kit.metrics);
  key('key-_').onSelect();
  assert.equal(changes.at(-1), 'a_');
  if (mode === 'email') { key('key-@').onSelect(); key('key-.').onSelect(); }
  key('key-digits').onSelect(); assert.equal(key('key-q').label, '1');
  key('key-q').onSelect(); key('key-back').onSelect();
  key('key-digits').onSelect(); assert.equal(key('key-q').label, 'q');
  for (let i = 0; i < 20; i++) key('key-q').onSelect();
  assert.equal(changes.at(-1).length, 8);
  key(mode + '-keyboard-done').onSelect();
  stop(); stop(); assert.equal(kit.items.size, 0);
}
assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
assert.throws(() => entry.requestName({ bounds: { ...bounds, w: 1022 } }), /requires at least 1023×423/);
assert.throws(() => entry.requestName({ bounds: { ...bounds, h: 422 } }), /requires at least 1023×423/);
assert.throws(() => keyboard(kit, { bounds: { ...bounds, inner: -1 }, onKey() {} }), /nonnegative inner/);
assert.equal(kit.items.size, 0, 'Fit errors create no targets');
const oldStop = entry.requestName({ value: 'old' });
const nextStop = entry.requestName({ value: 'next' });
oldStop(); assert.equal(kit.items.size, 30);
nextStop(); nextStop(); assert.equal(kit.items.size, 0);
entry.requestName({ value: 'dispose' }); kit.dispose(); entry.dispose();
assert.equal(kit.items.size, 0); assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
assert.throws(() => entry.requestQuery({}), /disposed/);
// Structural/legacy kit fakes still use the same common layout, not old fixed positions.
const bare = makeKit(); delete bare.metrics; delete bare.layout;
checkParts(keyboard(bare, { onKey() {}, onDone() {} }), menuLayout({}, { profile: 'vr' }).centre, SIZE_PROFILES.VR);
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
  // gtj6w: XR Search uses the world key panel inside its bounds and never a DOM input.
  const xrKit = makeKit(), xrEntry = createTextEntry(xrKit, menu), xrChanges = [], xrSubmits = [];
  assert.throws(() => xrEntry.requestQuery({ mode: 'query', bounds: { ...bounds, w: 1 } }), /requires at least 1023×423/);
  xrEntry.requestQuery({ mode: 'query', bounds, value: 'a', onChange: v => xrChanges.push(v), onSubmit: v => xrSubmits.push(v), onCancel: v => cancels.push(v) });
  assert.equal(inputs.size, 0, 'XR search creates no DOM input');
  checkParts([...xrKit.items], bounds, xrKit.metrics);
  const xrKey = name => [...xrKit.items].find(part => part.name === name);
  xrKey('key-_').onSelect(); xrKey('key-b').onSelect();
  assert.equal(xrChanges.at(-1), 'a b', 'Search _ key enters a space');
  assert.equal(xrKey('search-keyboard-done').label, 'Search');
  xrKey('search-keyboard-done').onSelect(); assert.deepEqual(xrSubmits, ['a b']);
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
    assert.equal(input.value, 'see'); assert.equal(desktopKit.items.size, 0, 'Native input ignores world bounds');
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
} finally { globalThis.document = originalDocument; }
console.log('PASS text-entry bounds: 3 profiles × 3 modes; explicit bounds/depth, fit rejection, semantics, maxlength, native events and silent lifecycle');
