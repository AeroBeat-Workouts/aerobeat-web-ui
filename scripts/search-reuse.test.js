// @ts-check
// 806ya: replacing Search's content reuses tile and row canvases, and never keeps their textures. Source only; no pixels.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { createHarness } from './search-reuse-harness.mjs';

const CANVAS_PIXELS = 600_000, POOL_PIXELS = 4_000_000;
const pixels = list => list.reduce((sum, c) => sum + c.width * c.height, 0);
/** Every live texture belongs to a part on screen, and no spare is over either cap. */
function check(h) {
  const parts = [...h.kit.items].filter(it => it.tex);
  assert.equal(h.live.size, parts.length, 'Removed parts keep no texture');
  assert.ok(parts.every(it => h.live.has(it.tex)));
  assert.equal(h.counts.liveRepaints, 0, 'No canvas was repainted while a texture still held it');
  assert.ok(h.spares().every(c => c.width * c.height <= CANVAS_PIXELS), 'Only tile and row sizes are pooled');
  assert.ok(pixels(h.spares()) <= POOL_PIXELS, 'The pool stays within its pixel budget');
}

for (const [label, budget] of [['budgeted paint', { ms: 1000, parts: 4, pixels: 1.5e6 }], ['paint on add', null]]) {
  test(`a later replace() reuses tile and row canvases (${label})`, async () => {
    const h = await createHarness();
    const screen = h.screen(h.model('a'), budget);
    for (const set of ['b', 'c']) { screen.update(h.model(set)); h.tick(40); }
    for (const set of ['d', 'e']) {
      const before = h.snapshot();
      screen.update(h.model(set)); h.tick(40);
      const used = h.since(before);
      assert.equal(used.canvases, 1, 'Only the full results panel, too big to pool, is new');
      assert.ok(used.paints >= 8, 'The new rows were painted');
      check(h);
    }
    screen.remove(); h.tick(40);
    assert.equal(h.kit.items.size, 1, 'Only the kit-owned tooltip stays');
    h.kit.dispose();
    assert.equal(h.live.size, 0, 'Every texture is freed');
  });
}

test('removed parts lose their textures, and the pool stays within its cap', async () => {
  const h = await createHarness();
  const screen = h.screen(h.model('a'));
  const removed = [...h.kit.items].filter(it => !it.keep).map(it => it.tex).filter(Boolean);
  // Both sections, many times, with changing sizes: more canvases retire than the pool may hold.
  for (let i = 0; i < 12; i++) { screen.update(h.model(`s${i}`, { tags: 3 + i % 4, rows: i % 3 ? 12 : 4 })); h.tick(i % 2 ? 40 : 1); }
  h.tick(40);
  assert.ok(removed.filter(t => t.destroyed).length >= 12, 'The first results’ textures were destroyed');
  assert.ok(h.spares().length > 0, 'Some canvases are kept for reuse');
  check(h);
  screen.remove(); h.kit.dispose();
});

// The newest replaced set may linger until the next one; older ones must not, or their canvases pile up.
test('replaced parts can be garbage collected', async () => {
  setFlagsFromString('--expose-gc');
  const gc = runInNewContext('gc');
  const h = await createHarness();
  const screen = h.screen(h.model('a'));
  const old = [];
  for (const set of ['b', 'c', 'd', 'e']) {
    old.push([...h.kit.items].filter(it => !it.keep).map(it => new WeakRef(it)));
    screen.update(h.model(set, { tags: set < 'd' ? 4 : 5 })); h.tick(40);
  }
  await new Promise(done => setImmediate(done)); gc();
  assert.equal(old.slice(0, -1).flat().filter(ref => ref.deref()?.alive === false).length, 0, 'No earlier destroyed part is still reachable');
  screen.remove(); h.kit.dispose();
});

for (const [label, end] of [['closing Search', (h, screen) => { screen.remove(); h.tick(40); }],
  ['disposing the kit', (h, screen) => { screen.remove(); h.kit.dispose(); }]]) {
  test(`${label} empties the canvas pool`, async () => {
    const h = await createHarness();
    const screen = h.screen(h.model('a'));
    for (const set of ['b', 'c']) { screen.update(h.model(set)); h.tick(40); }
    assert.ok(h.spares().length > 0);
    screen.update(h.model('d')); // Close with the last replace() still fading.
    end(h, screen);
    assert.equal(pixels(h.spares()), 0, 'No spare canvas keeps its backing');
    h.kit.dispose();
    assert.equal(h.live.size, 0);
  });
}
