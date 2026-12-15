import { createKit, bindMenuTheme, setPalette } from '../../src/menu-kit/index.js';
import { createAvatarScreen } from '../../src/screens/menu/avatar.js';
import { collections } from './art.js';

// Flat desktop host: composite the kit's own painted faces instead of uploading
// them to a GPU. No scene, shader, network or account service is needed.
const noop = () => {};
const mesh = () => ({ incRefCount: noop });
bindMenuTheme({ C: { ink:'#0B4566', cloud:'#F6F9FC', lagoon:'#29A8B5', sun:'#FFD978' },
  FONT: 'system-ui, sans-serif', VS:'canvas', FS_TEX:'canvas', FS_GLASS_TINT:'canvas',
  sphereMesh:mesh, torusMesh:mesh, roundedBox:() => ({ mesh:mesh() }) });
setPalette('light');
class Entity {
  addChild() {} setPosition() {} setRotation() {} setLocalScale() {} setLocalPosition() {} destroy() {}
  setLocalEulerAngles(x,y,z) { this.angle = -z * Math.PI / 180; }
}
class Vec3 {
  constructor(x,y,z) { this.set(x,y,z); }
  set(x,y,z) { return Object.assign(this,{ x,y,z }); }
  sub(v) { return this.set(this.x-v.x,this.y-v.y,this.z-v.z); }
  copy(v) { return Object.assign(this,v); }
}
const pc = { Entity, Vec3, Layer: class {}, ShaderMaterial: class { setParameter() {} update() {} destroy() {} },
  Color: class { fromString(hex) { const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255); return { r,g,b }; } } };
const worldLayer = {}, targets = [], updates = new Set();
const menu = {
  hands:{ targets }, addTarget(name, root, options) { const t = { name,...options }; targets.push(t); return t; },
  app:{ on:(_,fn) => updates.add(fn), off:(_,fn) => updates.delete(fn),
    scene:{ layers:{ layerList:[worldLayer], insert:noop } },
    root:{ addChild:noop, findByName:() => ({ render:{ meshInstances:[{ material:{ getParameter:noop } }] } }) } },
  context:{ worldLayer, camera:{ camera:{ layers:[] } }, pxAt:d => d/1000, worldAt:(x,y,z) => new Vec3(x,y,z),
    mesh, quad:mesh(), texture:() => ({ destroy:noop }), addRender(entity) { entity.render = { meshInstances:[{}] }; } },
};
const kit = createKit(menu, pc, { profile:'desktop', isReducedMotion:() => true });
const query = new URLSearchParams(location.search);
const collection = Object.keys(collections).find(key => query.has(key)) ?? 'tide';
const names = collections[collection];
let selected = 0, style = collection === 'female' ? 'female' : 'male';
function sample() {
  const icons = names.map((art,id) => ({ id:String(id), label:art, art, selected:id === selected }));
  const figure = { style, suit:'#2074A3', accent:'#FFBC45', glow:'#33CFCC' };
  return {
    models:['male','female'].map((id,i) => ({ id, style:id, label:i ? 'Female' : 'Male', selected:id === style })), colours:[],
    sections:[{ id:'free', kind:'free', label:'Free', icons:icons.slice(0,3) },
      { id:'premium', kind:'paid', label:'Premium', icons:icons.slice(3) }],
    ghostTitle:'Ghost preview', ghostCaption:'Your workout avatar', previewTime:0.7, figure,
    profile:{ title:'Profile preview', name:'Avery', tier:'Premium', icon:icons[selected], glow:figure.glow,
      stats:[{ label:'24 sessions' },{ label:'7 day streak' }], activityTitle:'Recent activity',
      activity:[{ title:'Morning Flow', detail:'Today · 18 min' },{ title:'Sunset Beats', detail:'Yesterday · 24 min' }] },
  };
}
const avatar = createAvatarScreen({ kit, menu }, { model:sample(), actions:{
  chooseIcon(id) { selected = Number(id); avatar.update(sample()); },
  chooseModel(id) { style = id; avatar.update(sample()); },
} });
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
// Advance the kit's capped reveal ticks before accepting pointer input.
function settle() {
  for (let i = 0; i < 12; i++) for (const update of updates) update(1/30);
}
avatar.reveal({ delay:0 });
settle();
avatar.parts.find(p => p.name === 'avatar-tab-icon').target.onSelect('click');
function render() {
  settle();
  const { width, height } = kit.layout;
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  g.scale(canvas.width/width, canvas.height/height);
  g.translate(width/2-800,height/2-500);
  for (const p of [...avatar.parts].sort((a,b) => b.depth-a.depth)) {
    if (p.hidden) continue;
    g.save(); g.translate(p.x,p.y); g.rotate(p.inner.angle || 0);
    const [w,h] = p.canvasSize;
    g.drawImage(p.canvas,-w/2,-h/2,w,h); g.restore();
  }
}
function hit(event) {
  const { width,height } = kit.layout;
  const x = 800 + (event.clientX/innerWidth-.5)*width, y = 500 + (event.clientY/innerHeight-.5)*height;
  return avatar.parts.find(p => p.target && !p.target.disabled && Math.abs(p.x-x)<=p.w/2 && Math.abs(p.y-y)<=p.h/2);
}
canvas.onpointermove = e => { canvas.style.cursor = hit(e) ? 'pointer' : 'default'; };
canvas.onclick = e => { hit(e)?.target.onSelect('click'); render(); };
window.onresize = () => { avatar.update(sample()); render(); };
render();
