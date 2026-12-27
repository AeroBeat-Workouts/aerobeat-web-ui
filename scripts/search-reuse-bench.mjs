// @ts-check
// 806ya micro-benchmark over a synthetic engine: canvases made, and what is still held after 10 Search replace() updates.
// usage: node --expose-gc scripts/search-reuse-bench.mjs [web-ui checkout ...]
import { resolve } from 'node:path';
import { createHarness } from './search-reuse-harness.mjs';

const roots = process.argv.slice(2);
const mb = bytes => +(bytes / 1048576).toFixed(1);
for (const root of roots.length ? roots : [undefined]) {
  const rows = [];
  // New rows each time (results replaced), then also one extra tag (filters replaced too).
  for (const [label, next] of [['new results', (h, i) => h.model(`r${i}`)], ['new results + tag count', (h, i) => h.model(`t${i}`, { tags: 4 + i % 2 })]]) {
    const h = await createHarness(root && resolve(root));
    const screen = h.screen(h.model('warm'));
    const held = async () => {
      await new Promise(done => setImmediate(done)); globalThis.gc?.();
      const spare = h.spares();
      return { textures: h.live.size, 'texture MB': mb([...h.live].reduce((sum, t) => sum + t.bytes, 0)),
        'spare canvases': spare.length, 'spare MB': mb(spare.reduce((sum, c) => sum + c.width * c.height * 4, 0)) };
    };
    const open = await held(), before = h.snapshot();
    const made = [];
    for (let i = 0; i < 10; i++) { const at = h.counts.canvases; screen.update(next(h, i)); h.tick(40); made.push(h.counts.canvases - at); }
    const after = await held();
    rows.push({ case: label, 'canvases / 10': h.since(before).canvases, 'first replace': made[0], 'last replace': made[9],
      'textures at open': open.textures, ...after });
    screen.remove(); h.tick(40);
    const closed = await held();
    rows.push({ case: `${label}: closed`, ...closed });
    h.kit.dispose();
  }
  console.log(root ?? 'this checkout'); console.table(rows);
}
