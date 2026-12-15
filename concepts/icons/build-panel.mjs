import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const here = name => fileURLToPath(new URL(name, import.meta.url));
const [bundle] = await build({
  configFile: false, publicDir: false,
  resolve: { alias: { './avatar-art.js': here('art.js') } },
  build: { write: false, lib: { entry: here('panel.js'), formats: ['es'] } },
});
const script = bundle.output.find(item => item.isEntry).code;
await writeFile(here('panel.html'), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AeroBeat • Athlete icons</title>
<style>
body { margin:0; background:linear-gradient(155deg,#a4e2ef,#418ab0 50%,#0b4566); }
canvas { display:block; width:100vw; height:100vh; touch-action:manipulation; }
</style>
<canvas aria-label="Avatar and athlete icon preview"></canvas>
<script type="module">${script.replace(/<\/script/gi, '<\\/script')}</script></html>\n`);
