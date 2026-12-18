// @ts-check
// MIT. R3 materials and static edge paint from assembly theme-panel-style@4dcce9ba.
// No renderer lifecycle: the owning kit supplies its native VS, textures and uniforms.
import { strokeWidth, STROKE_MIN } from './metrics.js';

/** Native content coordinates and premultiplied reveal/sinking, clipped to the rim opening. */
export const FACE = `
uniform sampler2D uTex; uniform vec2 uFrameSize; uniform float uInset;
uniform float uAlpha; uniform float uSink; uniform float uFloor;
varying vec2 vUv; varying vec3 vWorld;
float sd(vec2 p, vec2 b, float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main(){
  vec2 p=(vUv-.5)*uFrameSize;
  if(sd(p,uFrameSize*.5-uInset,18.-uInset)>0.)discard;
  vec4 t=texture2D(uTex,vec2(vUv.x,1.-vUv.y));
  float under=clamp((uFloor-vWorld.y)/uSink,0.,1.);
  vec3 c=mix(t.rgb,vec3(0.1804,0.7882,0.8118),min(under*4.,1.)*.6);
  float a=t.a*uAlpha*(1.-under);
  if(a<.01)discard;
  gl_FragColor=vec4(c*a,a);
}`;

export const FRAME = `
varying vec3 vNormal; varying vec3 vLocal; varying vec3 vWorld;
uniform sampler2D uEnv; uniform sampler2D uFace; uniform vec2 uFrameSize; uniform float uInset;
uniform vec3 uColor; uniform float uMode; uniform float uTime;
uniform float uAlpha; uniform float uFloor; uniform float uSink;
float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float ring(vec2 p,float r){return 1.-smoothstep(${(STROKE_MIN / 2).toFixed(1)},${STROKE_MIN.toFixed(1)},abs(length(p)-r));}
void main(){
 vec2 halfSize=uFrameSize*.5;
 // The slab front is ahead of the face: remove its center at every depth.
 if(sd(vLocal.xy,halfSize-uInset,18.-uInset)<0.)discard;
 // Seasonal paint and thin lacquer replace the generic outer glass.
 bool sourceRim=sd(vLocal.xy,halfSize,18.)<=0.;
 if((uInset<10.||(uMode>.5&&uMode<2.5))&&!sourceRim)discard;
 vec2 p=vLocal.xy+halfSize;vec3 N=normalize(vNormal);
 float bevel=pow(1.-abs(N.z),.7);float light=.62+.38*max(dot(N,normalize(vec3(-.4,.7,1.))),0.);
 // Cheap environment sampling, not physical refraction.
 vec3 refl=texture2D(uEnv,clamp(vec2(.5)+N.xy*.35,vec2(.01),vec2(.99))).rgb;
 vec3 c=uColor*light+refl*(.12+.28*bevel)+vec3(pow(max(dot(reflect(normalize(vec3(.4,-.7,-1.)),N),vec3(0.,0.,1.)),0.),36.)*.38);
 // Match native FS_TEX's canvas orientation; preserve pixel-sized ornament spacing.
 vec2 paintUv=clamp(vec2(p.x/uFrameSize.x,1.-p.y/uFrameSize.y),vec2(.001),vec2(.999));
 float side=min(p.x,uFrameSize.x-p.x),end=min(p.y,uFrameSize.y-p.y);bool vertical=side<end;
 float across=vertical?side:end;float along=vertical?p.y:p.x;
 // The entire decoration is evaluated on ONE slab, never one mesh per bubble.
 if(sourceRim){
 if(uMode>4.5){
  c=mix(vec3(.12,.42,.56),refl,.62)+vec3(.40,.72,.79)*pow(abs(N.x)+abs(N.y),1.5);
  float cell=floor(along/19.);float seed=fract(sin(cell*31.7+(vertical?2.:5.))*17342.8);
  vec2 q=vec2(mod(along,19.)-9.5,across-(2.5+seed*4.8));float r=.85+seed*1.65;
  float drop=1.-smoothstep(r-.35,r+.45,length(q));float rim=ring(q,r);
  c=mix(c,refl*.68+vec3(.23,.49,.59),drop*.55);c+=vec3(.64,.91,1.)*rim*.62;
  c+=vec3(.87,.97,1.)*exp(-dot(q-vec2(-.5,.7),q-vec2(-.5,.7))*3.)*drop*.8;
  float flare=pow(.5+.5*sin(uTime*.9+floor(along/137.)*2.3),12.);
  vec2 s=vec2(mod(along-uTime*3.,137.)-68.5,across-5.);
  c+=vec3(.78,.92,1.)*max(exp(-abs(s.x)*.28-abs(s.y)*3.),exp(-abs(s.y)*.7-abs(s.x)*3.))*flare;
 }else if(uMode>3.5){
  float a=sin(along*.018-uTime*.32),b=sin(along*.028+uTime*.21+1.8);
  float r1=exp(-pow((across-(4.5+a*2.4))*1.25,2.));
  float r2=exp(-pow((across-(5.+b*2.8))*.85,2.));
  c=vec3(.025,.14,.26)+vec3(.13,.80,.68)*r1*.85+vec3(.27,.35,1.)*r2*.7;
  c+=vec3(.64,.96,1.)*pow(r1*r2,2.)*.6+refl*.17;
 }else if(uMode>2.5){
  float bands=.5+.5*sin(across*.92-.9);
  c=mix(vec3(.045,.24,.39),vec3(.72,.91,.98),pow(bands,1.7))*light+refl*.22;
  c+=vec3(.10,.43,.60)*(1.-smoothstep(.5,1.5,abs(across-8.)));
  float sweep=pow(.5+.5*sin(along*.008-uTime*.30+(vertical?1.:0.)),20.);
  c+=vec3(.9,.98,1.)*sweep*(.3+.7*bands);
 }else if(uMode>1.5){
  // Once-painted gold filigree/glints, not procedural substitutes.
  vec3 paint=texture2D(uFace,paintUv).rgb;c=paint*light+refl*.055;
  float cell=floor(along/29.);float seed=fract(sin(cell*78.21+(vertical?4.:8.))*43758.5);
  vec2 b;
  if(vertical){float cy=mod(p.y-uTime*(7.+seed*4.)+seed*29.,29.)-14.5;b=vec2(across-(3.+seed*4.),cy);}
  else{b=vec2(mod(along+seed*11.,23.)-11.5,mod(across+uTime*(p.y>halfSize.y?5.:-5.)+seed*10.,12.)-6.);}
  float bubbles=ring(b,1.25+seed*1.2);c=mix(c,vec3(1.,.95,.72),bubbles*.56);
  float gid=floor(along/25.);
  float tw=pow(.5+.5*sin(uTime*2.1+gid*2.7+(vertical?0.:1.)),5.);
  float whiteGlint=smoothstep(.84,.98,min(paint.r,min(paint.g,paint.b)));
  c=mix(c,c*(.48+tw*.95)+vec3(.12)*tw,whiteGlint);
 }else if(uMode>.5){
  // Static texels carry the green wire, colored bulbs and white highlights.
  vec3 paint=texture2D(uFace,paintUv).rgb;
  // Center each phase on the painted bulb, including top-down canvas Y.
  float pos=vertical?uFrameSize.y-p.y:p.x;
  float i=floor((pos-20.)/27.+.5);
  float bulb=smoothstep(.43,.55,max(paint.r,paint.g));
  float tw=.5+.5*sin(uTime*3.6+i*2.4+(vertical?1.:0.));
  float flash=tw*tw*tw;
  c=mix(paint*light,paint*(.42+.85*flash)+vec3(.22*flash),bulb)+refl*.035;
 }else{
  // Nonanimated R3 styles also live on the ring, not the clipped-away face edge.
  c=texture2D(uFace,paintUv).rgb*light+refl*.055;
 }
 }
 float under=clamp((uFloor-vWorld.y)/uSink,0.,1.);
 c=mix(c,vec3(0.1804,0.7882,0.8118),min(under*4.,1.)*.6);
 float a=uAlpha*(1.-under);
 if(a<.01)discard;
 gl_FragColor=vec4(c*a,a);
}`;

/** Border style ID to the shared frame shader's material mode. */
export function frameMode(border) {
  switch (border) {
    case 'christmas-lights': return 1;
    case 'gold-sparkle': return 2;
    case 'aero-bevel': return 3;
    case 'aero-aurora': return 4;
    case 'aero-droplets': return 5;
    default: return 0;
  }
}

const rr = (g, x, y, w, h, r) => {
  g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
};

export const frameInset = border => border === 'white-lacquer' ? 4 : 10;

/** Paint once per content redraw, in actual part pixels. */
export function paintFrame(g, W, H, border, edge = '#F6F9FC') {
  if (frameMode(border) >= 3) return;
  g.save(); rr(g, 0, 0, W, H, 18); g.clip();
  if (border === 'white-lacquer') {
    // Frutiger.js glass/gloss, Biagio Scaglia (see THIRD_PARTY_NOTICES.md).
    // Tint the existing surface, never fill transparent holes or move content.
    const gloss = g.createLinearGradient(0, 0, 0, H);
    gloss.addColorStop(0, edge + '2B'); gloss.addColorStop(.45, edge + '08');
    gloss.addColorStop(1, 'rgba(14,165,233,.06)');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = gloss; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    const width = frameInset(border), inset = width / 2;
    rr(g, inset, inset, W - width, H - width, 18 - inset);
    const bevel = g.createLinearGradient(0, 0, 0, H);
    bevel.addColorStop(0, '#FFFFFF'); bevel.addColorStop(.68, edge); bevel.addColorStop(1, '#DBF2FF');
    g.lineWidth = width; g.strokeStyle = bevel;
    g.shadowColor = edge + '99'; g.shadowBlur = 6; g.stroke();
    g.restore(); return;
  }
  g.beginPath(); g.rect(0, 0, W, H);
  g.roundRect(10, 10, W - 20, H - 20, 8); g.clip('evenodd');
  const rim = (color, width, inset = width / 2) => {
    width = strokeWidth(width); inset = Math.max(inset, width / 2);
    rr(g, inset, inset, W - inset * 2, H - inset * 2, 18 - inset);
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  };
  const gradient = stops => {
    const paint = g.createLinearGradient(0, 0, 0, H);
    stops.forEach(([position, color]) => paint.addColorStop(position, color));
    return paint;
  };
  const ornaments = (spacing, draw) => {
    let index = 0;
    for (let x = 20; x <= W - 20; x += spacing) {
      draw(x, 5, index++, 0); draw(x, H - 5, index++, Math.PI);
    }
    for (let y = 20; y <= H - 20; y += spacing) {
      draw(5, y, index++, -Math.PI / 2); draw(W - 5, y, index++, Math.PI / 2);
    }
  };
  const star = (x, y, radius) => {
    g.beginPath(); g.moveTo(x - radius, y); g.lineTo(x + radius, y);
    g.moveTo(x, y - radius); g.lineTo(x, y + radius); g.stroke();
  };
  switch (border) {
    case 'christmas-lights': {
      rim('#0B522E', 3, 5);
      const bulbs = ['#FF4051', '#61EC78', '#FFD65C'];
      ornaments(27, (x, y, i, angle) => {
        g.save(); g.translate(x, y); g.rotate(angle);
        g.fillStyle = '#18442C'; g.fillRect(-2, -4, 4, 3);
        g.fillStyle = bulbs[i % 3];
        g.beginPath(); g.ellipse(0, 1, 3.6, 4.2, 0, 0, Math.PI * 2); g.fill();
        g.globalAlpha = .7; g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(-1, -.5, 1.1, 0, Math.PI * 2); g.fill(); g.restore();
      });
      break;
    }
    case 'peppermint':
      g.fillStyle = '#FFF7E8'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#D32242'; g.lineWidth = 10;
      for (let x = -H; x < W + H; x += 25) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.stroke();
      }
      rim('#FFFFFF', 1.4, 1.2); rim('#A51A32', 1, 9.3);
      break;
    case 'gold-sparkle':
      rim(gradient([[0, '#FFF0AD'], [.22, '#BC7D1F'], [.5, '#FFE8A0'], [.8, '#C9932E'], [1, '#FFE7A0']]), 9, 5);
      rim('#8C5D18', 1, 9); rim('#FFF4BF', 1, 1.2);
      ornaments(25, (x, y, i) => {
        g.strokeStyle = '#8C5D18'; g.lineWidth = strokeWidth(.9);
        g.beginPath(); g.ellipse(x, y, 6, 2.7, i % 2 ? .45 : -.45, 0, Math.PI * 2); g.stroke();
        if (i % 3 === 0) { g.strokeStyle = '#FFFFFF'; g.lineWidth = strokeWidth(1.3); star(x, y, 4); }
      });
      break;
    case 'confetti': {
      rim('#101B3A', 10, 5);
      const colors = ['#FFD05F', '#F26DAE', '#64DFD2', '#9A9AFF', '#FFFFFF'];
      ornaments(14, (x, y, i, angle) => {
        g.save(); g.translate(x, y); g.rotate(angle + (i % 3 - 1) * .6);
        g.fillStyle = colors[i % colors.length];
        if (i % 4 === 0) {
          g.strokeStyle = colors[i % colors.length]; g.lineWidth = strokeWidth(1.5); star(0, 0, 3.5);
        } else g.fillRect(-2, -3.5, 4, 7);
        g.restore();
      });
      break;
    }
    case 'chrome-cobalt':
      rim('#1647BC', 10, 5);
      rim(gradient([[0, '#FFFFFF'], [.12, '#BBC9DE'], [.24, '#526783'], [.35, '#F4FAFF'], [.49, '#9CADC4'], [.5, '#283F62'], [.61, '#FFFFFF'], [.8, '#8296B2'], [1, '#F8FCFF']]), 6, 4);
      rim('#2156DA', 2.5, 8.5); rim('#DDEAFF', 1, 1);
      break;
    case 'glass-bubble':
    default:
      rim(gradient([[0, '#ECFDFF'], [.18, '#7DBED7'], [.48, '#315F89'], [.73, '#A8ECF5'], [1, '#E4FBFF']]), 10, 5);
      rim('rgba(255,255,255,.9)', 2.2, 2);
      rim('rgba(193,245,255,.6)', 1.5, 8.3);
      g.strokeStyle = '#FFFFFF'; g.lineWidth = strokeWidth(2); g.lineCap = 'round';
      g.beginPath(); g.moveTo(24, 5); g.lineTo(W * .38, 5); g.stroke();
      g.beginPath(); g.moveTo(W - 5, H * .69); g.lineTo(W - 5, H - 24); g.stroke();
      break;
  }
  g.restore();
}
