// @ts-check
import { createTransitionCueTimeline, paintTransitionSign } from '../../menu-kit/transition-signs.js';

// The Preview button supplies its own caption and background.
export const modeDurations = createTransitionCueTimeline([]).durations;
export function drawPreviewModeIcon(g, kind, cx, cy, size, phase) {
  g.save();
  g.translate(cx, cy + size * .1);
  g.scale(size / 7, -size / 7);
  paintTransitionSign(g, kind, phase, 'aqua', modeDurations.boxing, false);
  g.restore();
}
