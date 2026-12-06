// Real built public-leaf Canvas2D regression; no alternate renderer or expected art.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { build } from 'vite';
import { chromium } from 'playwright';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const evidence = resolve(repo, '.tmp/transition-signs-zrd');
const fixture = resolve(evidence, 'browser-build');
const original = resolve(process.env.TRANSITION_V6_HTML || resolve(repo, '../.mixed-direction-plan/.plans/mockups/transition-cue-v6.html'));
await mkdir(fixture, { recursive: true });
await writeFile(resolve(fixture, 'index.html'), `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><title>Built transition-signs API regression</title><style>body{margin:0;background:#161a23;color:white;font:16px Arial}h1{font-size:22px;height:40px;margin:0;padding:10px;box-sizing:border-box}#sheet{display:grid;grid-template-columns:repeat(5,320px)}figure{margin:0;text-align:center;height:320px}canvas{width:300px;height:290px;display:block;margin:auto}figcaption{height:30px}</style><h1>Actual built public transition signs · five kinds × three themes</h1><div id="sheet"></div><script type="module">import * as api from '@aerobeat/web-ui/transition-signs';window.api=api;</script>`);
// Vite resolves the package's actual public export, not a src alias.
const built = await build({ configFile: false, root: repo, logLevel: 'warn', build: { outDir: resolve(fixture, 'dist'), emptyOutDir: true, rollupOptions: { input: resolve(fixture, 'index.html') } } });
const outputs = (Array.isArray(built) ? built : [built]).flatMap(item => item.output || []);
assert(outputs.some(item => item.type === 'chunk'), 'Vite emitted no browser chunk');
assert(outputs.filter(item => item.type === 'chunk').every(item => !/playcanvas|customElements\.define/.test(item.code)), 'Engine/component runtime leaked into public leaf');
const htmlOutput = outputs.find(item => item.fileName.endsWith('.html'));
assert(htmlOutput, 'Vite emitted no HTML');
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const path = pathname === '/reference' ? original : pathname === '/' ? resolve(fixture, 'dist', htmlOutput.fileName) : resolve(fixture, 'dist', `.${pathname}`);
    if (pathname !== '/reference' && !path.startsWith(resolve(fixture, 'dist') + '/')) throw Error('Outside fixture');
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' })[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch (error) { res.statusCode = 404; res.end(String(error)); }
});
await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
const url = `http://127.0.0.1:${server.address().port}`;
let browser;
const errors = [], referenceErrors = [];
const captureErrors = (page, target) => {
  page.on('pageerror', e => target.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') target.push(msg.text()); });
};
try {
  browser = await chromium.launch({ args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage(), reference = await context.newPage();
  captureErrors(page, errors); captureErrors(reference, referenceErrors);
  await page.goto(url); await page.waitForFunction(() => Boolean(window.api));
  await reference.goto(`${url}/reference?frame=0`);
  await reference.waitForFunction(() => typeof window.drawSign === 'function');
  await Promise.all([page.evaluate(() => document.fonts.ready), reference.evaluate(() => document.fonts.ready)]);
  const samples = ['aqua', 'winter', 'newyear'].flatMap(theme => ['flow', 'boxing', 'left', 'right', 'stance'].flatMap(kind => [0, ({ flow: .85, boxing: .12, left: .5, right: .5, stance: .75 })[kind]].map(phase => ({ theme, kind, phase }))));
  // Read original lexical constants on the original normal browser page, never copy expected artwork.
  const expectedTokens = await reference.evaluate(() => ({ palettes, labels, labelInk, labelOutline, labelOutlineWidth: (()=>{const g=document.createElement('canvas').getContext('2d');g.lineWidth=labelOutlineWidth;return g.lineWidth;})(), labelBacking, layers: ['aqua','winter','newyear'].map(t => { const n=t==='winter'?6:t==='newyear'?4:72, rotation=t==='winter'?Math.PI/6:0, palette=palettes[t].map(rgb);return {theme:t,layers:[{radius:4.2,z:-21,depth:.65,color:tint(palette[0],.65)},{radius:3.93,z:-20.62,depth:.12,color:palette[2]},{radius:3.72,z:-20.53,depth:.04,color:tint(palette[0],.3)},{radius:3.64,z:-20.49,depth:.04,color:palette[2]}].map(layer=>({...layer,sides:n,rotation}))}; }) }));
  const originals = await reference.evaluate(samples => samples.map(sample => {
    const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d');g.setTransform(40,0,0,-40,160,160);g.lineJoin='round';g.lineCap='round';window.drawSign(g,sample.kind,sample.phase,sample.theme);return c.toDataURL();
  }), samples);
  const comparison = await page.evaluate(async ({samples, originals, expectedTokens}) => {
    const api=window.api, size=320, cols=10, rows=3;
    const make=()=>{const c=document.createElement('canvas');c.width=cols*size;c.height=rows*size;return c;};
    const refSheet=make(), actualSheet=make(), diffSheet=make();
    const tokens=[];
    const token=(property,expected,actual)=>tokens.push({property,expected,actual,tolerance:'exact',pass:JSON.stringify(expected)===JSON.stringify(actual)});
    token('palettes',expectedTokens.palettes,api.transitionPalettes);token('labels',expectedTokens.labels,api.transitionLabels);
    // z arithmetic differs by binary rounding only; compare each descriptor numerically.
    for(const row of expectedTokens.layers){const actual=api.transitionFrameLayers(row.theme);row.layers.forEach((layer,i)=>{for(const key of Object.keys(layer)){const expected=key==='z'?layer[key]-(-20.2):layer[key], value=actual[i][key];tokens.push({property:`${row.theme}.frame[${i}].${key}`,expected,actual:value,tolerance:key==='z'?'1e-12':'exact',pass:key==='z'?Math.abs(expected-value)<1e-12:JSON.stringify(expected)===JSON.stringify(value)});}});}
    const results=[];
    for(let i=0;i<samples.length;i++){
      const sample=samples[i], c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.setTransform(40,0,0,-40,160,160);g.lineJoin='round';g.lineCap='round';
      // Observe native Canvas2D calls while forwarding to the real implementation.
      const nativeStrokeText=g.strokeText, nativeFillText=g.fillText;
      g.strokeText=function(...args){token(`${sample.theme}.${sample.kind}.${sample.phase}.labelOutline`,expectedTokens.labelOutline,this.strokeStyle);token(`${sample.theme}.${sample.kind}.${sample.phase}.labelOutlineWidth`,expectedTokens.labelOutlineWidth,this.lineWidth);return nativeStrokeText.apply(this,args);};
      g.fillText=function(...args){token(`${sample.theme}.${sample.kind}.${sample.phase}.labelInk`,expectedTokens.labelInk,this.fillStyle);token(`${sample.theme}.${sample.kind}.${sample.phase}.labelText`,expectedTokens.labels[sample.kind],args[0]);return nativeFillText.apply(this,args);};
      api.paintTransitionSign(g,sample.kind,sample.phase,sample.theme,2400);
      const image=new Image();image.src=originals[i];await image.decode();const r=document.createElement('canvas');r.width=r.height=size;const rg=r.getContext('2d');rg.drawImage(image,0,0);
      const a=g.getImageData(0,0,size,size).data,b=rg.getImageData(0,0,size,size).data,d=new ImageData(size,size);let different=0,visible=0,whiteLabel=0,outline=0;
      for(let p=0;p<a.length;p+=4){const differs=a[p]!==b[p]||a[p+1]!==b[p+1]||a[p+2]!==b[p+2]||a[p+3]!==b[p+3];if(differs)different++;if(a[p+3])visible++;if(p/4/size>200&&a[p]===255&&a[p+1]===255&&a[p+2]===255&&a[p+3]===255)whiteLabel++;if(p/4/size>200&&a[p]===5&&a[p+1]===8&&a[p+2]===12&&a[p+3]===255)outline++;d.data.set(differs?[255,0,80,255]:[0,0,0,0],p);}
      const x=i%cols*size,y=Math.floor(i/cols)*size;refSheet.getContext('2d').drawImage(r,x,y);actualSheet.getContext('2d').drawImage(c,x,y);diffSheet.getContext('2d').putImageData(d,x,y);
      results.push({...sample,visible,whiteLabel,outline,differentPixels:different,percent:100*different/(size*size),pass:visible>200&&whiteLabel>10&&outline>10&&different/(size*size)<=.05});
    }
    const composite=document.createElement('canvas');composite.width=cols*size*3;composite.height=rows*size;[refSheet,actualSheet,diffSheet].forEach((c,i)=>composite.getContext('2d').drawImage(c,i*cols*size,0));
    return {tokens,results,images:{'native-reference':refSheet.toDataURL(),'native-actual':actualSheet.toDataURL(),'native-diff':diffSheet.toDataURL(),'native-composite':composite.toDataURL()}};
  }, { samples, originals, expectedTokens });
  for(const [name,data] of Object.entries(comparison.images)) await writeFile(resolve(evidence, `${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
  delete comparison.images;
  const behavior = await page.evaluate(() => {
    const api=window.api, checks=[];
    const draw=(kind,time,theme='aqua',options={})=>{const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');api.drawTransitionSign(g,kind,time,theme,options);return c.toDataURL();};
    const check=(name,pass)=>checks.push({name,pass});
    for(const kind of ['flow','boxing','left','right','stance']){
      const period=kind==='stance'?2:kind==='left'||kind==='right'?.6:2.4;
      const start=draw(kind,0), moving=draw(kind,kind==='boxing'?.288:kind==='stance'?.75:period/2);
      check(`${kind}: visible motion`,start!==moving);check(`${kind}: pause`,moving===draw(kind,kind==='boxing'?.288:kind==='stance'?.75:period/2));
      check(`${kind}: seek/restart`,start===draw(kind,0));check(`${kind}: default loop`,start===draw(kind,period));
      check(`${kind}: one-shot holds`,draw(kind,3, 'aqua',{loop:false})===draw(kind,9,'aqua',{loop:false}));
      check(`${kind}: custom duration`,draw(kind,.1,'aqua',{durations:{flow:400,boxing:400,arrow:400,stance:400}})===draw(kind,kind==='stance'?.25:kind==='left'||kind==='right'?.15:.6));
    }
    check('stance: both directions',draw('stance',0,'aqua',{targetStance:'left_front'})!==draw('stance',0,'aqua',{targetStance:'right_front'}));
    const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.translate(12,17);g.globalAlpha=.7;g.fillStyle='#112233';const before=[g.getTransform().toString(),g.globalAlpha,g.fillStyle];api.drawTransitionSign(g,'boxing',.288);check('caller graphics state restored',JSON.stringify(before)===JSON.stringify([g.getTransform().toString(),g.globalAlpha,g.fillStyle]));
    for(const theme of ['aqua','winter','newyear'])for(const kind of ['flow','boxing','left','right','stance']){const figure=document.createElement('figure'),caption=document.createElement('figcaption'),canvas=document.createElement('canvas');caption.textContent=`${theme} · ${api.transitionLabels[kind]}`;canvas.width=300;canvas.height=290;api.drawTransitionSign(canvas.getContext('2d'),kind,kind==='boxing'?.288:kind==='stance'?.75:kind==='flow'?2.04:.3,theme);const pixels=canvas.getContext('2d').getImageData(0,0,300,290).data;let painted=0,field=0;const background=api.transitionPalettes[theme][2].slice(1).match(/../g).map(v=>parseInt(v,16));for(let p=0;p<pixels.length;p+=4){if(pixels[p+3])painted++;if(pixels[p]===background[0]&&pixels[p+1]===background[1]&&pixels[p+2]===background[2]&&pixels[p+3]===255)field++;}check(`${theme}.${kind}: full frame visible with exact field color`,painted>20000&&field>10000);figure.append(canvas,caption);document.querySelector('#sheet').append(figure);}
    return checks;
  });
  await page.screenshot({path:resolve(evidence,'full-sign-sheet.png')});
  const report={evidenceLevel:'local-built',build:'genuine Vite public @aerobeat/web-ui/transition-signs leaf',viewport:{width:1600,height:1000,deviceScaleFactor:1},reference:original,referenceRevision:'8a155b34',capture:'same Chromium context/host; fixed phases; actual Canvas2D; native sheets transparent at 320px, transform(40,0,0,-40,160,160)',normalTolerancePercent:5,artifacts:{reference:resolve(evidence,'native-reference.png'),actual:resolve(evidence,'native-actual.png'),diff:resolve(evidence,'native-diff.png'),composite:resolve(evidence,'native-composite.png'),fullSignSheet:resolve(evidence,'full-sign-sheet.png')},pixelDiff:{percent:comparison.results.reduce((sum,r)=>sum+r.percent,0)/comparison.results.length,regions:comparison.results.map((r,i)=>({theme:r.theme,kind:r.kind,phase:r.phase,x:i%10*320,y:Math.floor(i/10)*320,width:320,height:320,percent:r.percent}))},verdict:comparison.results.every(r=>r.pass)&&comparison.tokens.every(r=>r.pass)&&behavior.every(r=>r.pass)&&!errors.length&&!referenceErrors.length?'PASS':'FAIL',...comparison,behavior,errors,referenceErrors,residualDeltas:[{class:'below-tier',description:'Full canvas frame is a flat front recipe; no 3D projection, slab depth, perspective or lighting. Native ink comparisons exclude the frame and cannot establish pixel-identical original 3D world output.'}],gaps:['No installed consumer, HUD, VR or physical-headset acceptance.','Reference-dependent migration checks run through dedicated check:transition-signs and check:transition-signs:browser commands.']};
  await writeFile(resolve(evidence,'browser-results.json'),JSON.stringify(report,null,2)+'\n');
  assert.deepEqual(errors,[],'Built page errors');assert.deepEqual(referenceErrors,[],'Original page errors');
  assert(comparison.tokens.every(t=>t.pass),'Exact token parity failed; see browser-results.json');
  assert(comparison.results.every(r=>r.pass),'Native visible ink/white outlined label/fidelity failed; see browser-results.json');
  assert(behavior.every(r=>r.pass),'Built motion/clock contract failed; see browser-results.json');
  console.log(`PASS built browser: ${comparison.results.length} V6 native-ink comparisons; ${comparison.tokens.length} token checks; ${behavior.length} behavior checks. Evidence: ${evidence}`);
} finally {
  if(browser) await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
