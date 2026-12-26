// @ts-check
// 806ya micro-benchmark: what one Search replace() allocates, 12 tiles, synthetic engine.
// usage: node scripts/search-reuse-bench.mjs [web-ui checkout ...]
import { resolve } from 'node:path';
import { createHarness } from './search-reuse-harness.mjs';

const roots = process.argv.slice(2);
for (const root of roots.length ? roots : [undefined]) {
  const h = await createHarness(root && resolve(root));
  const screen = h.screen(h.model('warm'));
  screen.update(h.model('warm2')); h.tick(40);
  const rows = [];
  // New rows each time (results replaced, filters refreshed), then one extra tag (both replaced).
  for (const [label, next] of [['new results', i => h.model(`r${i}`)], ['new results + tag count', i => h.model(`t${i}`, { tags: 4 + i % 2 })]]) {
    const before = h.snapshot(), n = 20;
    for (let i = 0; i < n; i++) { screen.update(next(i)); h.tick(40); }
    const used = h.since(before);
    rows.push({ case: label, ...Object.fromEntries(Object.entries(used).map(([k, v]) => [k, v / n])) });
  }
  console.log(root ?? 'this checkout'); console.table(rows);
  screen.remove(); h.tick(40); h.kit.dispose();
}
