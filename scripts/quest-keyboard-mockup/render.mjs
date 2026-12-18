// Usage: node render.mjs <dir with index.html> <outdir>. Screenshots letters and symbols states.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const [dir, out] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 640 }, deviceScaleFactor: 2 });
  page.on('console', m => console.log('console:', m.text())); page.on('pageerror', e => console.log('pageerror:', e.message));
  for (const state of ['letters', 'symbols']) {
    await page.goto(pathToFileURL(dir + '/index.html').href + '?page=' + state);
    await page.waitForSelector('body[data-ready="1"]', { timeout: 20000 });
    await page.locator('#c').screenshot({ path: `${out}/mockup-${state}.png` });
  }
} finally { await browser.close(); }
