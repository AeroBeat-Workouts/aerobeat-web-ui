// @ts-check
// 806ya: replacing Search's content must not allocate canvases again. Source only; no pixels.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHarness } from './search-reuse-harness.mjs';

for (const [label, budget] of [['budgeted paint', { ms: 1000, parts: 4, pixels: 1.5e6 }], ['paint on add', null]]) {
  test(`a second replace() reuses canvases (${label})`, async () => {
    const h = await createHarness();
    const screen = h.screen(h.model('a'), budget);
    screen.update(h.model('b')); h.tick(40);
    for (const set of ['c', 'd']) {
      const before = h.snapshot();
      screen.update(h.model(set)); h.tick(40);
      const used = h.since(before);
      assert.equal(used.canvases, 0, 'No makeCanvas call allocated a canvas');
      assert.ok(used.paints >= 8, 'The new rows were painted');
    }
    const before = h.snapshot();
    screen.update(h.model('d', { tags: 5 })); h.tick(40);
    assert.ok(h.since(before).canvases <= 1, 'Only the added option row may need a canvas');
    screen.remove(); h.tick(40);
    assert.equal(h.kit.items.size, 1, 'Only the kit-owned tooltip stays');
    h.kit.dispose();
    assert.equal(h.live.size, 0, 'Every texture is freed');
  });
}

test('leaving the screen empties the canvas pool', async () => {
  const h = await createHarness();
  const screen = h.screen(h.model('a'));
  screen.update(h.model('b', { rows: 2 })); h.tick(40);
  screen.remove();
  assert.ok(h.made.some(c => c.width === 0), 'Spare canvases are released');
  h.kit.dispose();
});

test('desktop Search updates its plates in place; no plate keeps stale state', async () => {
  const h = await createHarness();
  const screen = h.screen(h.model('a'));
  const named = () => new Map(screen.parts.map(it => [it.name, it]));
  const before = named(), roots = new Map([...before].map(([name, it]) => [name, it.root]));
  const targets = h.menu.hands.targets.length, oldId = before.get('search-result-0').id;
  screen.update(h.model('b', { rows: 8 })); h.tick(40);
  const after = named();
  for (const name of ['search-result-0', 'search-result-7', 'search-radio-0', 'search-field', 'search-tab-tag']) {
    assert.equal(after.get(name).root, roots.get(name), `${name} keeps its entity`);
  }
  assert.notEqual(after.get('search-result-0').id, oldId, 'A taken-over tile has a new native target id');
  assert.equal(after.get('search-result-0').readPlaylist().name, 'b song 0');
  assert.equal(after.has('search-result-8'), false);
  assert.equal(h.menu.hands.targets.length, targets - 4, 'Dropped tiles lose their targets, taken ones are registered once');
  assert.equal(h.menu.hands.targets.filter(t => t.name.startsWith('search-result-')).length, 8);
  screen.remove(); h.tick(40); h.kit.dispose();
  assert.equal(h.live.size, 0); assert.equal(h.menu.hands.targets.length, 0);
});
