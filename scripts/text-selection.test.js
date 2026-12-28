// uv0tj: a selection in the focused native input is painted behind the field's text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bindMenuTheme, createTextEntry, drawTextSelection, textCaret, palette, SIZE_PROFILES } from '../src/menu-kit/index.js';

bindMenuTheme({ C: { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' }, FONT: 'Unit Test Font',
  VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh() {}, torusMesh() {}, roundedBox() {} });

test('select-all paints a highlight; typing, caret moves and closing clear it', () => {
  const previous = globalThis.document;
  let input;
  class UnitInput extends EventTarget {
    constructor() { super(); this.style = {}; this.value = ''; this.selectionStart = this.selectionEnd = 0; }
    setAttribute() {}
    focus() {}
    remove() {}
  }
  globalThis.document = { createElement: () => (input = new UnitInput()), body: { appendChild() {} } };
  try {
    const rects = [];
    const g = { save() {}, restore() {}, measureText: s => ({ width: s.length * 10 }),
      fillRect(...r) { rects.push({ r, color: this.fillStyle, alpha: this.globalAlpha }); } };
    let selected, redraws = 0;
    const item = { alive: true, redraw() { redraws++; paint(); } };
    let query = 'hello';
    const paint = () => { rects.length = 0; selected = drawTextSelection(g, item, { value: query, x: 60, y: 50, size: 32 }); };
    const entry = createTextEntry({ metrics: SIZE_PROFILES.DESKTOP, onDispose: () => () => {} }, { xr: { active: false } });
    const stop = entry.requestQuery({ value: query, onChange: v => { query = v; } });
    const select = (start, end, type) => {
      Object.assign(input, { selectionStart: start, selectionEnd: end });
      input.dispatchEvent(new Event(type));
    };
    const selectAll = () => select(0, input.value.length, 'select');
    paint(); assert.equal(selected, false); assert.equal(rects.length, 0);

    selectAll();
    assert.equal(redraws, 1); assert.equal(selected, true);
    assert.deepEqual(rects, [{ r: [60, 32, 50, 36], color: palette.highlight, alpha: 0.3 }]);

    input.value = 'x'; select(1, 1, 'input');
    assert.equal(query, 'x'); paint(); assert.equal(selected, false); assert.equal(rects.length, 0);

    selectAll(); assert.equal(selected, true);
    select(1, 1, 'selectionchange'); assert.equal(selected, false, 'moving the caret clears it'); assert.equal(rects.length, 0);

    input.value = query = 'hello';
    select(2, 4, 'keyup'); // Shift+arrows
    assert.deepEqual(rects[0].r, [80, 32, 20, 36]);

    stop(); assert.equal(selected, false, 'closing the field clears it'); assert.equal(rects.length, 0);
  } finally { globalThis.document = previous; }
});

// rzofy: the drawn caret follows the native caret, and clicks place it.
function fields({ hands } = {}) {
  const previous = { document: globalThis.document, window: globalThis.window };
  const inputs = [];
  class UnitInput extends EventTarget {
    constructor() { super(); this.style = {}; this._value = ''; this.selectionStart = this.selectionEnd = 0; }
    get value() { return this._value; }
    set value(v) { this._value = String(v); this.selectionStart = this.selectionEnd = this._value.length; }
    setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
    setAttribute() {}
    focus() {}
    remove() {}
  }
  globalThis.document = Object.assign(new EventTarget(), { createElement: () => { const i = new UnitInput(); inputs.push(i); return i; }, body: { appendChild() {} } });
  return { inputs, restore: () => Object.assign(globalThis, previous) };
}
const g = { save() {}, restore() {}, fillRect() {}, measureText: s => ({ width: s.length * 10 }) };
/** The browser's own editing at the native caret. */
function edit(input, text, type = 'input') {
  let { selectionStart: start, selectionEnd: end, value } = input;
  if (text === null) { if (start === end) start = Math.max(0, start - 1); text = ''; }
  input.value = value.slice(0, start) + text + value.slice(end);
  input.setSelectionRange(start + text.length, start + text.length);
  input.dispatchEvent(new Event(type));
}
const key = (input, name) => input.dispatchEvent(Object.assign(new Event('keydown'), { key: name }));
const tick = () => new Promise(done => setTimeout(done, 5));

test('arrows, Home and End move the drawn caret; typing and Backspace edit there', async () => {
  const { inputs, restore } = fields();
  try {
    let query = 'abcdef', caret, painted;
    const item = { alive: true, redraw() { paint(); } };
    const paint = () => {
      painted = { value: query, x: 60, y: 50, size: 32 };
      drawTextSelection(g, item, painted);
      caret = textCaret(g, painted)?.x ?? query.length * 10;
    };
    const entry = createTextEntry({ metrics: SIZE_PROFILES.DESKTOP, onDispose: () => () => {} }, { xr: { active: false } });
    const stop = entry.requestQuery({ value: query, onChange: v => { query = v; paint(); } });
    const input = inputs[0];
    paint(); assert.equal(caret, 60);
    // A held arrow repeats keydown only; the caret is read after it moves.
    for (let i = 0; i < 3; i++) { key(input, 'ArrowLeft'); input.setSelectionRange(5 - i, 5 - i); }
    await tick(); assert.equal(caret, 30);
    edit(input, 'X'); assert.equal(query, 'abcXdef'); assert.equal(caret, 40);
    edit(input, null); assert.equal(query, 'abcdef'); assert.equal(caret, 30);
    key(input, 'Home'); input.setSelectionRange(0, 0); await tick(); assert.equal(caret, 0);
    input.setSelectionRange(6, 6); document.dispatchEvent(new Event('selectionchange')); assert.equal(caret, 60, 'End');
    // A clipped field keeps the caret at the edge of the painted text.
    input.setSelectionRange(5, 5); input.dispatchEvent(new Event('keyup'));
    assert.equal(textCaret(g, { value: query, shown: 'abc…', x: 60, y: 50, size: 32, width: 40 }).x, 30);
    stop(); assert.equal(textCaret(g, painted), null, 'closed fields paint at the end');
  } finally { restore(); }
});

test('a click on the text places the caret, on opening and while focused', () => {
  const window = new EventTarget(), prior = globalThis.window;
  globalThis.window = window;
  const { inputs, restore } = fields();
  try {
    // The host's field: a 400x40 canvas part projected one to one at (100, 200).
    const vec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { Object.assign(this, { x: a, y: b, z: c }); return this; }, clone() { return vec(this.x, this.y, this.z); } });
    const mesh = { mesh: { aabb: { getMin: () => vec(-200, -20), getMax: () => vec(200, 20) } },
      node: { getPosition: () => vec(), getWorldTransform: () => ({ transformPoint: p => p }) } };
    const menu = { xr: { active: false }, app: { graphicsDevice: { canvas: { getBoundingClientRect: () => ({ left: 100, top: 200 }) } } },
      context: { camera: { camera: { worldToScreen: (p, out) => out.set(p.x + 200, p.y + 20, 1) } } } };
    let query = 'abcdef', caret;
    const item = { alive: true, plateSize: [400, 40], plate: { render: { meshInstances: [mesh] } }, redraw() { paint(); } };
    const paint = () => {
      const options = { value: query, x: 60, y: 20, size: 32 };
      drawTextSelection(g, item, options);
      caret = textCaret(g, options)?.x ?? query.length * 10;
    };
    const at = (type, x) => {
      const event = Object.assign(new Event(type, { cancelable: true }), { clientX: 100 + x, clientY: 220 });
      window.dispatchEvent(event);
      return event;
    };
    // Importing again picks up this window.
    return import('../src/menu-kit/text-entry.js?click').then(module => {
      const entry = module.createTextEntry({ metrics: SIZE_PROFILES.DESKTOP, onDispose: () => () => {} }, menu);
      const show = () => { const options = { value: query, x: 60, y: 20, size: 32 }; module.drawTextSelection(g, item, options); caret = module.textCaret(g, options)?.x ?? query.length * 10; };
      item.redraw = show;
      at('click', 60 + 21); // the opening tap
      const stop = entry.requestQuery({ value: query, onChange: v => { query = v; show(); } });
      show();
      assert.equal(inputs[0].selectionStart, 2); assert.equal(caret, 20);
      assert.equal(at('mousedown', 60 + 42).defaultPrevented, true, 'a press on the text keeps focus');
      at('click', 60 + 42);
      assert.equal(inputs[0].selectionStart, 4); assert.equal(caret, 40);
      edit(inputs[0], 'X'); assert.equal(query, 'abcdXef'); assert.equal(caret, 50);
      at('click', 390); assert.equal(inputs[0].selectionStart, query.length, 'past the text is the end');
      assert.equal(at('mousedown', 50).defaultPrevented, true); at('click', 50); assert.equal(inputs[0].selectionStart, 0, 'left of the text is the start');
      assert.equal(at('mousedown', 500).defaultPrevented, false, 'a press elsewhere still blurs');
      stop();
    }).finally(() => { restore(); globalThis.window = prior; });
  } catch (error) { restore(); globalThis.window = prior; throw error; }
});

test('webcam keyboard keys insert and delete at the native caret', () => {
  const { inputs, restore } = fields();
  try {
    const items = new Set();
    const kit = { items, metrics: SIZE_PROFILES.DESKTOP, profile: 'desktop', onDispose: () => () => {}, reveal() {}, remove: p => items.delete(p),
      layout: { centre: { bottom: 1000, top: 0, x: 800, y: 500, w: 1600, h: 1000, depth: 1.8 } },
      add: o => { const p = { ...o, alive: true, set(v) { Object.assign(p, v); } }; items.add(p); return p; } };
    const changes = [];
    const entry = createTextEntry(kit, { xr: { active: false }, hands: { tracking: true } });
    const stop = entry.requestQuery({ value: 'abcdef', onChange: v => changes.push(v) });
    const press = name => [...items].find(p => p.name === name).onSelect();
    const input = inputs[0], readout = () => [...items].find(p => p.name === 'keyboard-slab').text;
    input.setSelectionRange(3, 3);
    press('key-x'); press('key-y');
    assert.equal(changes.at(-1), 'abcxydef'); assert.equal(input.selectionStart, 5); assert.equal(readout(), 'abcxydef');
    press('key-back'); assert.equal(changes.at(-1), 'abcxdef'); assert.equal(input.selectionStart, 4); assert.equal(readout(), 'abcxdef');
    input.setSelectionRange(1, 4); press('key-z'); assert.equal(changes.at(-1), 'azdef'); assert.equal(input.selectionStart, 2);
    stop();
  } finally { restore(); }
});
