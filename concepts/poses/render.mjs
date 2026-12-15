// Run from the UI repo with the local sibling worktrees described in README.
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const out='.tmp/pose-output';await mkdir(out,{recursive:true});
const roots={src:'.ghosts-renderer/src',fixture:'.ghosts-renderer/test/fixtures/ghost-layered',art:'.ghosts-runtime-candidate/design/ghosts/evidence/meshy-review-fixes-001/fitted',pc:'aerobeat-web-assembly-menu-integration/node_modules/playcanvas/build',contracts:'aerobeat-web-contracts/src'};
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing']});
try {
 const page=await browser.newPage({viewport:{width:420,height:540},deviceScaleFactor:2});
 page.on('console',m=>console.log(m.text().slice(0,450)));page.on('pageerror',console.error);
 await page.route('**/*',async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path==='/')return route.fulfill({contentType:'text/html',body:`<script type="importmap">{"imports":{"playcanvas":"/pc/playcanvas.mjs","@aerobeat/web-contracts/equipment-contracts":"/contracts/equipment-contracts.js","@aerobeat/web-contracts/equipment-pose-contracts":"/contracts/equipment-pose-contracts.js"}}</script><canvas width="840" height="1080"></canvas>`});
  const [,key,...rest]=path.split('/');
  try{const body=await readFile(resolve('..',roots[key],...rest));return route.fulfill({body,contentType:path.endsWith('js')?'application/javascript':'application/octet-stream'});}catch{console.log('missing',path);return route.abort();}
 });
 await page.goto('http://localhost/');
 await page.evaluate(async()=>{
  const pc=await import('playcanvas'),{GhostActor}=await import('/src/ghost-actor.js');
  const cv=document.querySelector('canvas'),app=new pc.Application(cv,{graphicsDeviceOptions:{antialias:true,preserveDrawingBuffer:true}});
  console.log(pc.version,app.graphicsDevice.unmaskedRenderer);
  const cam=new pc.Entity('camera');app.root.addChild(cam);cam.addComponent('camera',{projection:pc.PROJECTION_ORTHOGRAPHIC,clearColor:new pc.Color(.0745,.1137,.18),nearClip:.01,farClip:100});
  const get=async path=>new Uint8Array(await (await fetch(path)).arrayBuffer());
  window.load=async(style,mode)=>{
   window.actor?.destroy();const a=window.actor=new GhostActor();
   const art=(suffix,dir='')=>get(`/art/${dir}ghost-${style}-${suffix}.glb`);
   const props=mode==='flow'?['left','right'].flatMap(side=>[art(side+'-saber','saber/'),art(side+'-pad','gear/')]):[art('headgear','gear/'),...['left','right'].flatMap(side=>[art(side+'-glove','gloves/'),art(side+'-pad','gear/')])];
   a.setLayeredBody(await art('meshy-001'),await Promise.all(['shirt','shorts','shoes'].map(s=>art(s+'-meshy-001'))),await Promise.all(props));
   a.create(app,app.root);a.setStyle('textured');console.log(JSON.stringify(await a.body.mapsReady));
   const {frames}=await (await fetch(`/fixture/recording-xr-${mode}.json`)).json();
   let cursor=0;
   window.pose=end=>{
    for(;cursor<=(end?frames.length-1:0);cursor++){
     const {frame,songMs}=frames[cursor];if(frame)a.setFrame(app,app.root,{...frame,opacity:1});a.setEffectTime(songMs);
    }
    const b=a.bodyInstance.aabb;console.log(style,mode,cursor,b.center.toString(),b.halfExtents.toString(),JSON.stringify(a.body.propRatios));
   };
   window.shot=(angle,detail)=>{
    const box=a.bodyInstance.aabb,center=box.center.clone(),half=box.halfExtents;
    if(detail){
     const helmet=a.body.propInstances[0];helmet.visible=detail!=='bare';
     const pivot=style==='male'?[-.00367,3.27047,.06606]:[.01032,3.26958,.03067];
     const fitted=detail==='after',B=style==='female';
     const scl=B?[.84,.9,.87]:[.87,.92,.95];
     const shift=B?[0,-.012,-.048]:[0,-.01,-.012];
     const shell=a.layered.props[0].positions;
     helmet.mesh.setPositions(fitted?shell.map((v,i)=>{
      const axis=i%3,chin=Math.max(0,Math.min(1,(3.2-shell[i-axis+1])/.13))*Math.max(0,Math.min(1,-shell[i-axis+2]/.1));
      return pivot[axis]+(v-pivot[axis])*scl[axis]+shift[axis]-chin*[0,.014,B?.034:.012][axis];
     }):shell);helmet.mesh.update();
     // Approximate a tucked hairstyle under the guard, not a smaller head bone.
     const hair=a.surface.positions.slice(),ramp=x=>Math.min(1,Math.max(0,x));
     if(fitted)for(let i=0;i<hair.length;i+=3){
      const x=hair[i],y=hair[i+1],z=hair[i+2];if(y<3.01)continue;
      const top=ramp((y-3.36)/.13),rear=ramp((z-.11)/.15)*ramp((y-3.01)/.2);
      hair[i+1]-=top*(B?.06:.042);
      hair[i+2]-=rear*(B?.122:.024);
      if(B){const lock=ramp((Math.abs(x)-.07)/.07)*ramp((y-3.08)/.12)*ramp((.01-z)/.1);hair[i]*=1-.18*lock;hair[i+2]+=.046*lock;}
     }
     a.body.meshes[0].setPositions(hair);a.body.meshes[0].update();
     const j=a.surface.standardRig.names.indexOf('Head'),mat=a.boneWorldMatrices;center.set(...mat.slice(16*j+12,16*j+15));center.y+=half.y*.02;}
    const rad=angle*Math.PI/180;
    cam.camera.orthoHeight=detail?half.y*.42:1.06*Math.max(half.y,(Math.abs(Math.cos(rad))*half.x+Math.abs(Math.sin(rad))*half.z)*1080/840);
    cam.setPosition(center.x+10*Math.sin(rad),center.y,center.z-10*Math.cos(rad));cam.lookAt(center);app.render();return cv.toDataURL().split(',')[1];
   };
  };
 });
 for(const style of ['male','female'])for(const mode of ['boxing','flow']){
  await page.evaluate(([s,m])=>load(s,m),[style,mode]);
  if(!process.env.FIT)for(const end of [false,true]){
   await page.evaluate(e=>pose(e),end);
   for(const angle of [0,40]){
    const data=await page.evaluate(a=>shot(a,false),angle);
    await writeFile(`${out}/${style}-${mode}-${end?'end':'start'}-${angle}.png`,Buffer.from(data,'base64'));
   }
  }
  if(mode==='boxing'){
   await page.evaluate(()=>{pose(false);actor.body.setRetarget(null);actor.body.setBodyPose(null);actor.body.setPropMode('boxing');});
   for(const angle of [0,40,145])for(const detail of ['bare','before','after']){
    const data=await page.evaluate(([a,d])=>shot(a,d),[angle,detail]);
    await writeFile(`${out}/${style}-${detail}-${angle}.png`,Buffer.from(data,'base64'));
   }
  }
 }
} finally {await browser.close();}
