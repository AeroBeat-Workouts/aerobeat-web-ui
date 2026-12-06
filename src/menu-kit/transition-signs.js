// @ts-check
// Engine-free leaf: renderer/HUD/mock imports must not load the web-ui root.
import { paintTransitionSign, transitionLabels, transitionPalettes } from './transition-sign-art.js';
import { createTransitionCueTimeline, sampleTransitionCue } from './transition-cue-model.js';
import { transitionFrameLayers } from './transition-sign-frame.js';

export * from './transition-sign-art.js';
export * from './transition-cue-model.js';
export { transitionFrameLayers, transitionSignFrameGeometry } from './transition-sign-frame.js';

/** @typedef {import('./transition-cue-model.js').TransitionCueKind} TransitionSignKind */
/** @typedef {import('./transition-cue-model.js').TransitionCueTheme} TransitionSignTheme */
/** @typedef {{width?:number,height?:number,loop?:boolean,durations?:Partial<import('./transition-cue-model.js').TransitionCueDurations>,targetStance?:'left_front'|'right_front'}} TransitionSignDrawOptions */

/** @param {TransitionSignKind} kind @param {TransitionSignDrawOptions} options */
function timelineFor(kind, options) {
  const cue = kind === 'stance'
    ? { id: kind, kind, startMs: 0, endMs: Number.MAX_VALUE, targetStance: options.targetStance ?? 'right_front' }
    : { id: kind, kind, startMs: 0, endMs: Number.MAX_VALUE };
  return createTransitionCueTimeline([cue], { durations: options.durations });
}
const defaultTimelines = new Map(Object.keys(transitionLabels).map(kind => [kind, timelineFor(/** @type {TransitionSignKind} */ (kind), {})]));

/**
 * Draw the approved V6 sign, including its themed front frame, in a canvas rectangle.
 * Time is caller-owned elapsed seconds. Default preview animation loops exactly like V6;
 * loop:false plays once and holds. Pausing/seeking/restarting only changes this argument.
 * No canvas clearing, timers, input, engine imports or animation scheduling are added.
 * Width/height default to raw canvas pixels; a scaled kit draw callback must pass its W/H.
 * Use paintTransitionSign for the native y-up, phase-based ink with a separate 3D frame.
 * @param {CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D} g
 * @param {TransitionSignKind} kind
 * @param {number} tSeconds
 * @param {TransitionSignTheme} [theme]
 * @param {TransitionSignDrawOptions} [options]
 */
export function drawTransitionSign(g, kind, tSeconds, theme = 'aqua', options = {}) {
  if (!Object.hasOwn(transitionLabels, kind)) throw new TypeError('Invalid transition cue kind');
  if (!Object.hasOwn(transitionPalettes, theme)) throw new TypeError('Invalid transition cue theme');
  const timeMs = tSeconds * 1000;
  if (!Number.isFinite(tSeconds) || !Number.isFinite(timeMs) || tSeconds < 0) throw new TypeError('Transition elapsed seconds must be finite and nonnegative');
  const width = options.width ?? g.canvas.width, height = options.height ?? g.canvas.height;
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) throw new TypeError('Transition drawing dimensions must be positive and finite');
  const timeline = options.durations !== undefined || options.targetStance !== undefined
    ? timelineFor(kind, options) : defaultTimelines.get(kind);
  const key = kind === 'left' || kind === 'right' ? 'arrow' : kind;
  const duration = timeline.durations[key];
  let elapsed = timeMs;
  if (options.loop !== false) {
    const cycle = timeMs % (duration * (kind === 'stance' ? 2 : 1));
    elapsed = kind === 'stance' && cycle > duration ? 2 * duration - cycle : cycle;
  }
  const phase = sampleTransitionCue(timeline, elapsed)?.phase ?? (kind === 'stance' && options.targetStance === 'left_front' ? 0 : 1);
  const frame = transitionFrameLayers(theme), scale = Math.min(width, height) / 8.4;
  g.save();
  try {
    g.translate(width / 2, height / 2); g.scale(scale, -scale);
    for (const layer of frame) {
      g.beginPath();
      for (let i = 0; i < layer.sides; i++) {
        const angle = i * Math.PI * 2 / layer.sides;
        const x = layer.radius * Math.sin(angle), y = layer.radius * Math.cos(angle);
        const px = Math.cos(layer.rotation) * x - Math.sin(layer.rotation) * y;
        const py = Math.sin(layer.rotation) * x + Math.cos(layer.rotation) * y;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fillStyle = `rgb(${layer.color.map(channel => channel * 255).join(',')})`; g.fill();
    }
    paintTransitionSign(g, kind, phase, theme, timeline.durations.boxing);
  } finally { g.restore(); }
}
