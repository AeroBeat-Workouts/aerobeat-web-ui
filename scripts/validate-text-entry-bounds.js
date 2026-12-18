import assert from 'node:assert/strict';
import { createTextEntry } from '../src/menu-kit/text-entry.js';
import { questKeyboard } from '../src/menu-kit/quest-keyboard.js';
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
const [VR_W, VR_H] = required(SIZE_PROFILES.VR);
// The routed bounds fit: Search's results column and the Handle panel below the field.
const vrLayout = menuLayout({}, { profile: 'vr' }), column = vrLayout.columns([500, 1020])[1];
const fits = (routed, label) => {
  const k = makeKit(); checkParts(questKeyboard(k, { bounds: routed, onKey() {}, onDone() {} }), routed, k.metrics);
  assert.ok(k.items.size > 0, label);
};
fits({ x: column.x, y: column.y, w: column.w, h: column.h }, 'Search results column');
// The signup Handle panel (1140 wide) routes the keyboard below its field with no extra inset.
fits({ x: 800, w: 1140, y: vrLayout.centre.bottom - 283, h: 566, inner: 0 }, 'Handle panel');
const kit = makeKit(), menu = { xr: { active: true } }, changes = [], submits = [], cancels = [];
const entry = createTextEntry(kit, menu);
const bounds = { x: 1200, y: 600, w: VR_W, h: VR_H, inner: 24, depth: 2.2 };
const key = name => [...kit.items].find(part => part.name === name);
for (const mode of ['name', 'email']) {
  const stop = entry.requestQuery({ mode, bounds, value: 'a', maxLength: 8,
    onChange: v => changes.push(v), onSubmit: v => submits.push(v), onCancel: v => cancels.push(v) });
  checkParts([...kit.items], bounds, kit.metrics);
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
assert.throws(() => entry.requestName({ bounds: { ...bounds, w: VR_W - 1 } }), new RegExp(`requires at least ${VR_W}×${VR_H}`));
assert.throws(() => entry.requestName({ bounds: { ...bounds, h: VR_H - 1 } }), new RegExp(`requires at least ${VR_W}×${VR_H}`));
assert.throws(() => questKeyboard(kit, { bounds: { ...bounds, inner: -1 }, onKey() {} }), /nonnegative inner/);
assert.equal(kit.items.size, 0, 'Fit errors create no targets');
const roomy = { ...bounds, w: 1600, h: 900 };
const oldStop = entry.requestName({ value: 'old', bounds: roomy });
const nextStop = entry.requestName({ value: 'next', bounds: roomy });
oldStop(); assert.equal(kit.items.size, 36);
nextStop(); nextStop(); assert.equal(kit.items.size, 0);
// The hide key closes it with the current value and no submit.
entry.requestName({ value: 'hid', bounds: roomy, onCancel: v => cancels.push(v), onSubmit: v => submits.push(v) });
key('keyboard-hide').onSelect(); assert.deepEqual(cancels, ['hid']); assert.equal(kit.items.size, 0); cancels.length = 0;
entry.requestName({ value: 'dispose', bounds: roomy }); kit.dispose(); entry.dispose();
assert.equal(kit.items.size, 0); assert.equal(submits.length, 2); assert.deepEqual(cancels, []);
assert.throws(() => entry.requestQuery({}), /disposed/);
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
  // gtj6w: XR Search uses the Quest-style keyboard inside its bounds and never a DOM input.
  const xrKit = makeKit(), xrEntry = createTextEntry(xrKit, menu), xrChanges = [], xrSubmits = [];
  assert.throws(() => xrEntry.requestQuery({ mode: 'query', bounds: { ...bounds, w: 1 } }), /Keyboard bounds insufficient/);
  xrEntry.requestQuery({ mode: 'query', bounds, value: 'a', onChange: v => xrChanges.push(v), onSubmit: v => xrSubmits.push(v), onCancel: v => cancels.push(v) });
  assert.equal(inputs.size, 0, 'XR search creates no DOM input');
  checkParts([...xrKit.items], bounds, xrKit.metrics);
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
console.log('PASS text-entry bounds: Quest-style keyboard, 3 profiles × 3 modes; routed Search/Handle bounds, fit rejection, hide, maxlength, native events and silent lifecycle');
