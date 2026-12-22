// Style sheet for czdn4: new Birds and Marine art beside friends.js and the animals they join.
import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const here = name => fileURLToPath(new URL(name, import.meta.url));
const [bundle] = await build({ configFile: false, publicDir: false, logLevel: 'warn',
  build: { write: false, lib: { entry: here('sheet.js'), formats: ['es'] } } });
const script = bundle.output.find(item => item.isEntry).code;
await writeFile(here('birds-marine-sheet.html'), `<!doctype html><html lang="en"><meta charset="utf-8">
<title>AeroBeat • Birds and Marine icon art (czdn4)</title>
<style>body{margin:0;padding:20px 28px;font:15px/1.4 system-ui,sans-serif;background:linear-gradient(155deg,#a4e2ef,#418ab0 50%,#0b4566);color:#06263d}
h1{margin:0 0 4px;font-size:22px} h2{margin:22px 0 6px;font-size:18px} .row{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap}
figure{margin:0;text-align:center;font-size:12px} figcaption{margin-top:4px} .new figcaption{font-weight:700}
.tier{font-size:12px;color:#fff;background:#0b4566;border-radius:9px;padding:1px 7px;display:inline-block;margin-top:2px}</style>
<h1>Birds and Marine — new icon art next to existing animals</h1>
<div>Bold labels are new art. Each row shows 50 px (the in-game size) and 160 px.</div>
<main id="sheet"></main><script type="module">${script.replace(/<\/script/gi, '<\\/script')}</script></html>\n`);
