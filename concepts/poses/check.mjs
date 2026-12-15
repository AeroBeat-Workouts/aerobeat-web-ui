import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--disable-gpu']});
try{
 const page=await browser.newPage({javaScriptEnabled:false,offline:true,deviceScaleFactor:2});
 for(const width of [360,820,1280]){
  await page.setViewportSize({width,height:900});await page.goto(new URL('index.html',import.meta.url).href);
  const report=await page.evaluate(async()=>{
   const images=[...document.images];await Promise.all(images.map(i=>i.decode()));
   return [document.scripts.length,document.documentElement.scrollWidth,images.length,images.filter(i=>i.naturalWidth===840&&i.naturalHeight===1080&&i.width<=420&&i.src.startsWith('data:image/webp')).length];
  });console.log(width,report);assert.deepEqual(report,[0,width,34,34]);
  if(width===1280)for(const id of ['fit','flow','boxing'])await page.locator('#'+id).screenshot({path:`.tmp/pose-output/${id}-gallery.png`});
 }
}finally{await browser.close();}
