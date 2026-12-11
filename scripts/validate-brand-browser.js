// Built public-brand/Canvas boundary regression, not mock/game/Quest acceptance.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
// Build on the SDK host; optionally run that exact built output on an assigned browser host.

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Source-only asset/export checks also run before the existing built/browser path.
const brand = await import('@aerobeat/web-ui/brand');
assert.equal(brand.BRAND_LOGO_URL, new URL('../src/brand/01-wrist-trace.svg', import.meta.url).href);
assert.equal(brand.BRAND_PROVIDER_LOGO_URL, new URL('../src/brand/provider-wrist-trace.svg', import.meta.url).href);
const original = await readFile(new URL(brand.BRAND_LOGO_URL), 'utf8');
assert.equal(original, await readFile(resolve(repo, 'design/assets/brand-mountain-pulse/01-wrist-trace.svg'), 'utf8'), 'Original selected SVG bytes remain unchanged');
const provider = await readFile(new URL(brand.BRAND_PROVIDER_LOGO_URL), 'utf8');
assert.match(provider, /viewBox="0 0 256 256"/);
const selectedPath = original.match(/<path\b[^>]*\/>/g), providerPath = provider.match(/<path\b[^>]*\/>/g);
assert.equal(selectedPath?.length, 1); assert.equal(providerPath?.length, 1);
assert.equal(providerPath[0], selectedPath[0].replace('stroke="currentColor"', 'stroke="#FFFFFF"'), 'Provider preserves exact selected path geometry/stroke parameters and makes white explicit');
assert.match(provider, /<rect x="0" y="0" width="256" height="256" rx="48" fill="#0B4566"\/>/, 'Bounded rounded-square backing uses existing dark ink');
assert.deepEqual(brand.BRAND_TYPOGRAPHY, {
  title: { family: 'AeroBeat Michroma', weight: 400, style: 'normal', skewDegrees: -12, simulatedSlant: true },
  mode: { family: 'AeroBeat Exo 2', weight: 600, style: 'italic', skewDegrees: 0, simulatedSlant: false },
  subtitle: { family: 'AeroBeat Barlow', weight: 300, style: 'normal', skewDegrees: 0, simulatedSlant: false },
});
for (const [role, path] of Object.entries({ title: 'michroma/Michroma-Regular.ttf', mode: 'exo2/Exo2-Italic[wght].ttf', subtitle: 'barlow/Barlow-Light.ttf' })) {
  assert.equal(brand.BRAND_FONT_URLS[role], new URL(`../src/brand/fonts/${path}`, import.meta.url).href);
}
assert.match(await readFile(resolve(repo, 'src/menu-kit/index.js'), 'utf8'), /export \{[^}]*\bBRAND_PROVIDER_LOGO_URL\b[^}]*\} from '\.\.\/brand\/index\.js';/, 'Existing menu-kit entry re-exports provider URL');
console.log('PASS brand source assets: provider URL, exact selected white path, bounded rounded-square backing; original SVG URL/bytes and typography/font URLs unchanged (source-only).');
if (process.env.BRAND_SOURCE_ONLY === '1') process.exit(0);
const evidence = resolve(process.env.BRAND_EVIDENCE || resolve(repo, '.tmp/brand-browser'));
const fixture = resolve(repo, '.tmp/brand-browser-build');
const prebuilt = process.env.BRAND_BUILT_DIR;
await mkdir(evidence, { recursive:true });
let htmlFileName;
if (prebuilt) {
  assert(process.env.BRAND_BUILT_HTML, 'Prebuilt run requires the build-reported BRAND_BUILT_HTML entry');
  htmlFileName = process.env.BRAND_BUILT_HTML;
} else {
await mkdir(fixture, { recursive: true });
// The reference is the selected, unchanged choice-board asset, not recreated art.
await writeFile(resolve(fixture, 'reference.svg'), await readFile(resolve(repo, 'design/assets/brand-mountain-pulse/01-wrist-trace.svg')));
await writeFile(resolve(fixture, 'index.html'), `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><title>Built brand API regression</title><style>body{margin:24px;background:#152432;color:white;font:18px Arial}canvas{display:block;margin:12px 0;border:1px solid #607080}h1{font-size:22px}p{max-width:900px}</style><h1>Selected brand · actual built Canvas API</h1><p>This is a producer-boundary test, not a game screenshot or physical-legibility claim.</p><div id="samples"></div><script type="module">import * as kit from '@aerobeat/web-ui/menu-kit';import * as brand from '@aerobeat/web-ui/brand';import reference from './reference.svg?url';window.api={kit,brand,reference};</script>`);
const { build } = await import('vite');
const built = await build({ configFile:false, root:repo, logLevel:'warn', build:{ outDir:resolve(fixture,'dist'), emptyOutDir:true, rollupOptions:{input:resolve(fixture,'index.html')} } });
const outputs = (Array.isArray(built) ? built : [built]).flatMap(item => item.output || []);
const htmlOutput = outputs.find(item => item.fileName.endsWith('.html'));
assert(htmlOutput, 'No built HTML');
htmlFileName = htmlOutput.fileName;
}
const root = resolve(prebuilt || resolve(fixture, 'dist'));
if (process.env.BRAND_BUILD_ONLY === '1') {
  console.log(JSON.stringify({built:root,htmlFileName}));
  process.exit(0);
}
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const path = pathname === '/' ? resolve(root, htmlFileName) : resolve(root, `.${decodeURIComponent(pathname)}`);
    if (!path.startsWith(root + '/')) throw Error('Outside fixture');
    res.setHeader('Content-Type', ({'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.ttf':'font/ttf'})[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch (error) { res.statusCode=404; res.end(String(error)); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
let browser;
const errors=[], requests=[];
try {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined, args:['--disable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--renderer-process-limit=2'] });
  const page = await browser.newPage({ viewport:{width:1100,height:1000}, deviceScaleFactor:1 });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type()==='error') errors.push(message.text()); });
  page.on('requestfailed', request => errors.push(`${request.url()}: ${request.failure()?.errorText}`));
  page.on('request', request => requests.push(request.url()));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(() => Boolean(window.api));
  const result = await page.evaluate(async () => {
    const { kit, brand, reference }=window.api, bodyBefore=getComputedStyle(document.body).fontFamily;
    // Synthetic theme binding isolates the real public text/font contract. No engine is simulated as acceptance.
    kit.bindMenuTheme({ C:{ink:'#ffffff',cloud:'#ffffff',sun:'#ffee00',lagoon:'#00aabb'}, FONT:'Arial', VS:'fixture', FS_GLASS_TINT:'fixture', FS_TEX:'fixture', sphereMesh(){},torusMesh(){},roundedBox(){} });
    const p1=brand.loadBrandFonts(), p2=brand.loadBrandFonts();
    const samePromise=p1===p2; await p1; await document.fonts.ready;
    const records=[];
    const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;document.querySelector('#samples').append(c);return c;};
    for(const [role,copy] of [['title','AEROBEAT'],['mode','FLOW / BOXING'],['subtitle','LIGHTSABER / TURNAROUND']]) {
      const c=make(1000,100), g=c.getContext('2d'), size=role==='subtitle'?32:45;
      let paint, bounds;
      const original=g.fillText;
      g.fillText=function(...args){paint={font:this.font,matrix:[this.getTransform().a,this.getTransform().b,this.getTransform().c,this.getTransform().d]};return original.apply(this,args);};
      kit.T(g,copy,32,66,{size,role,color:'#ffffff',max:920,onBounds:value=>{bounds=value;}});
      const font=kit.textFont({size,role});g.font=font;const canonicalFont=g.font,width=g.measureText(copy).width;
      g.font=`${size}px monospace`;const fallbackWidth=g.measureText(copy).width;
      const pixels=g.getImageData(0,0,c.width,c.height).data;let ink=0,edge=0;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]){ink++;const x=(i-3)/4%c.width,y=Math.floor((i-3)/4/c.width);if(x===0||y===0||x===c.width-1||y===c.height-1)edge++;}
      records.push({role,copy,font,canonicalFont,paint,bounds,width,fallbackWidth,loaded:document.fonts.check(font),ink,edge});
    }
    const body=make(1000,90), bg=body.getContext('2d');let bodyPaint;
    bg.font=kit.textFont({size:38});const expectedBodyFont=bg.font;
    const fill=bg.fillText;bg.fillText=function(...args){bodyPaint=this.font;return fill.apply(this,args);};
    kit.T(bg,'Ordinary body / UI keeps the theme font',32,60,{size:38,color:'#ffffff'});
    const image=async url=>{const img=new Image();img.src=url;await img.decode();return img;};
    const [actualLogo,referenceLogo]=await Promise.all([image(brand.BRAND_LOGO_URL),image(reference)]);
    const logos=[];
    for(const size of [16,32]){
      const strip=make(600,70), g=strip.getContext('2d');
      for(const [index,background] of ['#ffffff','#101820','#526d79'].entries()){
        const ref=document.createElement('canvas'),actual=document.createElement('canvas');ref.width=actual.width=size;ref.height=actual.height=size;
        ref.getContext('2d').drawImage(referenceLogo,0,0,size,size);actual.getContext('2d').drawImage(actualLogo,0,0,size,size);
        const a=actual.getContext('2d').getImageData(0,0,size,size).data,b=ref.getContext('2d').getImageData(0,0,size,size).data;
        let ink=0,different=0;for(let i=0;i<a.length;i+=4){if(a[i+3])ink++;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])different++;}
        const x=16+index*190;g.fillStyle=background;g.fillRect(x,8,170,50);if(index)g.filter='invert(1)';g.drawImage(actual,x+12,12,size,size);g.filter='none';
        logos.push({size,background,ink,differentPixels:different,percent:100*different/(size*size)});
      }
    }
    return {samePromise,records,logos,bodyBefore,bodyAfter:getComputedStyle(document.body).fontFamily,bodyPaint,expectedBodyFont,boundFont:kit.FONT,faces:[...document.fonts].map(face=>({family:face.family,weight:face.weight,style:face.style,status:face.status})),dpr:devicePixelRatio,viewport:[innerWidth,innerHeight]};
  });
  result.browser=browser.version();result.errors=errors;result.requests=requests;
  await page.screenshot({path:resolve(evidence,'built-brand-candidate.png'),fullPage:true});
  await writeFile(resolve(evidence,'result.json'),JSON.stringify(result,null,2)+'\n');
  assert.equal(result.samePromise,true);
  assert.equal(result.faces.length,3);assert.ok(result.faces.every(face=>face.status==='loaded'));
  for(const row of result.records){assert.equal(row.loaded,true);assert.ok(row.ink>0);assert.equal(row.edge,0);assert.notEqual(row.width,row.fallbackWidth);assert.equal(row.paint.font,row.canonicalFont);assert.ok(row.bounds.left>=0&&row.bounds.right<=1000&&row.bounds.top>=0&&row.bounds.bottom<=100);assert.ok(Math.abs(row.paint.matrix[2]-(row.role==='title'?Math.tan(-12*Math.PI/180):0))<1e-7,'Canvas float matrix round-trip preserves selected slant');}
  assert.equal(result.bodyBefore,result.bodyAfter);assert.equal(result.boundFont,'Arial');assert.equal(result.bodyPaint,result.expectedBodyFont);
  for(const row of result.logos){assert.ok(row.ink>0);assert.equal(row.differentPixels,0);}
  assert.ok(requests.every(url=>url.startsWith(`http://127.0.0.1:${server.address().port}/`)||url.startsWith('data:')));
  assert.deepEqual(errors,[]);
  console.log('PASS built public brand boundary:3 real loaded local faces, actual Canvas roles/slant/ink/bounds, body retention,6 original-SVG16/32 comparisons=0%; no errors/external requests. Candidate only; actual mock/game/physical/family fidelity remain separate.');
  console.log(JSON.stringify(result,null,2));
} finally {await browser?.close();await new Promise(done=>server.close(done));}
