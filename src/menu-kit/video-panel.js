// @ts-check
// The renderer supplies the decoded texture and world transform. The kit owns the whole panel.
import { FACE } from './theme-materials.js';
import { PANEL_FRAME_OUTSET } from './metrics.js';

/** Largest panel in common-UI design pixels, the shared 18 px corner, and the kit frame's outset beyond the
 * panel edge. 8542l: the actual panel shrinks to the video's aspect inside this box, and unlike other common
 * panels the video player has no inner margin: the video runs to the panel edge (inset 0) with the panel's
 * own corner radius, so the theme frame borders the video directly. */
export const VIDEO_PANEL = Object.freeze({ width: 512, height: 302, radius: 18, inset: 0, contentRadius: 18, frameOutset: PANEL_FRAME_OUTSET });

// Resolve the live kit for this app, not the transition sign's narrower set of art styles.
const factories = new WeakMap();
export function bindVideoPanel(app, factory) {
  // A temporary preview kit can share the gameplay app and be disposed first.
  const active = factories.get(app) ?? new Set();
  active.add(factory);
  factories.set(app, active);
  return () => active.delete(factory);
}
/** @param {{width:number,height:number}} [size] Panel size in design pixels, from videoPanelLayout. */
export function createVideoPanel(app, parent, layer, texture, size = VIDEO_PANEL) {
  const factory = factories.get(app)?.values().next().value;
  if (!factory) throw new Error('Song video requires the active menu kit');
  return factory(parent, layer, texture, { width: size.width, height: size.height });
}

/**
 * Pure layout in panel pixels (y down). 8542l: the panel takes the video's aspect ratio and the video fills
 * the whole panel up to the frame, so no panel background shows. The panel is the largest rectangle of that
 * aspect inside VIDEO_PANEL, so it is never larger than before. Missing dimensions (metadata not loaded) use 16:9.
 * @param {number} videoWidth @param {number} videoHeight
 */
export function videoPanelLayout(videoWidth, videoHeight) {
  const { width: maxWidth, height: maxHeight, radius, inset, contentRadius } = VIDEO_PANEL;
  const openWidth = maxWidth - inset * 2, openHeight = maxHeight - inset * 2;
  const aspect = videoWidth > 0 && videoHeight > 0 ? videoWidth / videoHeight : 16 / 9;
  const fitWidth = Math.min(openWidth, openHeight * aspect), fitHeight = fitWidth / aspect;
  const width = fitWidth + inset * 2, height = fitHeight + inset * 2;
  const content = { x: inset, y: inset, width: fitWidth, height: fitHeight, radius: contentRadius };
  const video = { x: inset, y: inset, width: fitWidth, height: fitHeight };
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

// Composite into the kit face draw. The kit's slab handles reflection and seasonal lighting.
export const VIDEO_PANEL_FS = `#define main paintFace
${FACE}
#undef main
uniform sampler2D uVideo;
uniform vec4 uContent; uniform vec4 uVideoRect; uniform float uContentRadius;
void main(){
  paintFace();
  vec2 p=vec2(vUv.x,1.-vUv.y)*uFrameSize;
  vec2 cc=uContent.xy+uContent.zw*.5;
  float mask=1.-smoothstep(-.75,.75,sd(p-cc,uContent.zw*.5,uContentRadius));
  vec2 v=(p-uVideoRect.xy)/uVideoRect.zw;
  if(mask>0.&&v.x>=0.&&v.x<=1.&&v.y>=0.&&v.y<=1.)
    gl_FragColor=mix(gl_FragColor,vec4(texture2D(uVideo,v).rgb,1.)*uAlpha,mask);
}`;
