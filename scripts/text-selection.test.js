// uv0tj: a selection in the focused native input is painted behind the field's text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bindMenuTheme, createTextEntry, drawTextSelection, palette, SIZE_PROFILES } from '../src/menu-kit/index.js';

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
