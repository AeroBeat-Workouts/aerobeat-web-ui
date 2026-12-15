// Run from this folder in a reserved CPU browser slot.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const browser=await chromium.launch({args:['--disable-gpu']});
try {
  const page=await browser.newPage({deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(!/^\/(icons|selection)\/[\w.-]+\.(js|html|png)$/.test(path))return route.abort();
    return route.fulfill({path:`..${path}`});
  });
  const states=['desktop-free','desktop-next','desktop-premium','vr','phone360','phone390','categories','avatar-desktop','avatar-vr','avatar360','avatar390'];
  for(const key of states){
    const [width,height]=key.endsWith('390')?[390,844]:key.endsWith('360')||key==='categories'?[360,780]:[1600,1000];
    await page.setViewportSize({width,height});
    await page.goto(`https://mock.invalid/selection/frame.html?${key}`);
    assert.deepEqual(errors,[]);
    const issues=await page.evaluate(()=>{
      const panels=[...document.querySelectorAll('header,section,nav')].map(p=>p.getBoundingClientRect());
      const faults=[];
      for(const [i,p] of panels.entries()){
        if(p.x<0||p.y<0||p.right>innerWidth||p.bottom>innerHeight)faults.push(['bounds',i,p.toJSON()]);
        for(const q of panels.slice(i+1))if(!(p.right<q.x||p.bottom<q.y||q.right<p.x||q.bottom<p.y))faults.push(['touch',i]);
      }
      if(panels.length<3||[...document.images].some(im=>!im.naturalWidth))faults.push('missing');
      return faults;
    });
    assert.deepEqual(issues,[],key+JSON.stringify(issues));
    await page.screenshot({path:key+'.png'});
    console.log(key,width,height);
  }
  await import('./gallery.mjs');
  const html=readFileSync('index.html','utf8');
  assert(!/<script/i.test(html));
  const offline=await browser.newPage({javaScriptEnabled:false});
  await offline.context().setOffline(true);
  await offline.goto(new URL('./index.html',import.meta.url).href);
  for(const width of [360,390,1280]){
    await offline.setViewportSize({width,height:844});
    assert(await offline.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.images.length===11 && [...document.images].every(i=>i.naturalWidth>0&&i.src.startsWith('data:image/webp;base64,'))));
  }
  console.log('Offline, scripts disabled: all images decoded, no horizontal overflow');
} finally { await browser.close(); }
