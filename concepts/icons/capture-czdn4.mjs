// Run on Spark D under browser-slot. Serves this folder over file:// (offline), captures stills.
import { chromium } from 'playwright';
const [dir, out] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu', '--use-gl=swiftshader'] });
const errors = [], result = {};
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(`file://${dir}/birds-marine-sheet.html`); await page.waitForSelector('body[data-ready="1"]');
await page.screenshot({ path: `${out}/sheet-full.png`, fullPage: true });
result.sheetTiles = await page.$$eval('canvas', cs => cs.map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n / (c.width * c.height); }));
for (const [key, name] of [['birdsRow', 'birds'], ['marineRow', 'marine'], ['friends', 'friends']]) {
  const p = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  p.on('pageerror', e => errors.push(`${key}: ${e}`));
  await p.goto(`file://${dir}/panel.html?${key}`); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/panel-${name}.png` });
  await p.close();
}
console.log(JSON.stringify({ errors, minCoverage: Math.min(...result.sheetTiles), tiles: result.sheetTiles.length }));
await browser.close();
