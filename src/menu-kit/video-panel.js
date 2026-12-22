// @ts-check
// Engine-free leaf: the in-game song video sits inside the theme's common panel.
// The renderer owns the mesh, textures and vertex shader; this file owns the look.
import { frameMode, paintFrame } from './theme-materials.js';

/** Panel size in common-UI design pixels: the shared 18 px corner and a 16:9 content opening. */
export const VIDEO_PANEL = Object.freeze({ width: 512, height: 302, radius: 18, inset: 16, contentRadius: 10 });

/** Gameplay theme ids map to the same panel style the menu uses for that world. */
const STYLES = Object.freeze({
  aqua: Object.freeze({ border: 'glass-bubble', fill: '#0B4566', edge: '#F6F9FC' }),
  winter: Object.freeze({ border: 'christmas-lights', fill: '#123E8C', edge: '#EEF4FF' }),
  newyear: Object.freeze({ border: 'gold-sparkle', fill: '#F7EED9', edge: '#E9B949' }),
});

/** @param {'aqua'|'winter'|'newyear'|string} theme */
export function videoPanelStyle(theme) {
  const style = STYLES[theme] ?? STYLES.aqua;
  return { ...style, mode: frameMode(style.border) };
}

/**
 * Pure layout in panel pixels (y down). The content rect is the rounded opening inside the rim;
 * the video keeps its own aspect and is letterboxed or pillarboxed inside it.
 * @param {number} videoWidth @param {number} videoHeight
 */
export function videoPanelLayout(videoWidth, videoHeight) {
  const { width, height, radius, inset, contentRadius } = VIDEO_PANEL;
  const content = { x: inset, y: inset, width: width - inset * 2, height: height - inset * 2, radius: contentRadius };
  const aspect = videoWidth > 0 && videoHeight > 0 ? videoWidth / videoHeight : content.width / content.height;
  const fitWidth = Math.min(content.width, content.height * aspect), fitHeight = fitWidth / aspect;
  const video = { x: content.x + (content.width - fitWidth) / 2, y: content.y + (content.height - fitHeight) / 2, width: fitWidth, height: fitHeight };
  return { width, height, radius, content, video };
}

/** Signed distance to a rounded rect centred at the origin (negative inside). Mirrors the shader.
 * @param {number} x @param {number} y @param {number} halfWidth @param {number} halfHeight @param {number} r */
export function roundedRectDistance(x, y, halfWidth, halfHeight, r) {
  const qx = Math.abs(x) - halfWidth + r, qy = Math.abs(y) - halfHeight + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
}

/** True when a panel pixel shows video: inside the rounded content opening and the fitted frame.
 * @param {ReturnType<typeof videoPanelLayout>} layout @param {number} x @param {number} y */
export function videoPanelShowsVideo(layout, x, y) {
  const { content, video } = layout;
  const inside = roundedRectDistance(x - content.x - content.width / 2, y - content.y - content.height / 2, content.width / 2, content.height / 2, content.radius) <= 0;
  return inside && x >= video.x && x <= video.x + video.width && y >= video.y && y <= video.y + video.height;
}

/**
 * Paint the static panel background once per theme: the panel fill plus the theme's common rim.
 * Canvas pixels may be any multiple of VIDEO_PANEL; drawing is in panel pixels.
 * @param {CanvasRenderingContext2D} g @param {'aqua'|'winter'|'newyear'|string} theme @param {number} [pixelScale]
 */
export function paintVideoPanel(g, theme, pixelScale = 1) {
  const { width, height, radius } = VIDEO_PANEL, style = videoPanelStyle(theme);
  g.save(); g.setTransform(pixelScale, 0, 0, pixelScale, 0, 0); g.clearRect(0, 0, width, height);
  g.beginPath(); g.roundRect(0, 0, width, height, radius); g.fillStyle = style.fill; g.fill();
  paintFrame(g, width, height, style.border, style.edge);
  g.restore();
}

/**
 * One-draw fragment shader: themed panel paint, rounded outer edge, the video letterboxed in the
 * rounded content rect, and the seasonal twinkle from the common frame shader. Premultiplied output.
 * vUv0 is the mesh UV used to sample both images. The content and video rects are vertically
 * centred, so the result is upright whichever way the mesh maps texture rows.
 */
export const VIDEO_PANEL_FS = `precision highp float;
uniform sampler2D uPanel; uniform sampler2D uVideo;
uniform vec2 uSize; uniform vec4 uContent; uniform vec4 uVideoRect;
uniform float uRadius; uniform float uContentRadius; uniform float uMode; uniform float uTime; uniform float uAlpha;
varying vec2 vUv0;
float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main(){
 vec2 p=vUv0*uSize;
 float outer=sd(p-uSize*.5,uSize*.5,uRadius);
 float edge=1.-smoothstep(-.75,.75,outer);
 if(edge<=0.)discard;
 vec3 c=texture2D(uPanel,vUv0).rgb;
 // The rim is the same 10 px ring the common panel paints; only it twinkles.
 bool rim=sd(p-uSize*.5,uSize*.5-10.,8.)>0.;
 if(rim&&uMode>.5){
  float side=min(p.x,uSize.x-p.x),end=min(p.y,uSize.y-p.y);bool vertical=side<end;
  float along=vertical?p.y:p.x;
  if(uMode<1.5){
   float i=floor((along-20.)/27.+.5);
   float bulb=smoothstep(.43,.55,max(c.r,c.g));
   float tw=.5+.5*sin(uTime*3.6+i*2.4+(vertical?1.:0.));float flash=tw*tw*tw;
   c=mix(c,c*(.42+.85*flash)+vec3(.22*flash),bulb);
  }else{
   float tw=pow(.5+.5*sin(uTime*2.1+floor(along/25.)*2.7+(vertical?0.:1.)),5.);
   float glint=smoothstep(.84,.98,min(c.r,min(c.g,c.b)));
   c=mix(c,c*(.48+tw*.95)+vec3(.12)*tw,glint);
  }
 }
 vec2 cc=uContent.xy+uContent.zw*.5;
 float inContent=1.-smoothstep(-.75,.75,sd(p-cc,uContent.zw*.5,uContentRadius));
 vec2 v=(p-uVideoRect.xy)/uVideoRect.zw;
 if(inContent>0.&&v.x>=0.&&v.x<=1.&&v.y>=0.&&v.y<=1.)c=mix(c,texture2D(uVideo,v).rgb,inContent);
 float a=uAlpha*edge;
 gl_FragColor=vec4(c*a,a);
}`;
