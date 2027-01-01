// @ts-check
import { palette } from '../../menu-kit/palette.js';
import { createTransitionCueTimeline, paintTransitionSign } from '../../menu-kit/transition-signs.js';

// The Preview button supplies its own caption and background.
export const modeDurations = createTransitionCueTimeline([]).durations;
export function drawPreviewModeIcon(g, kind, cx, cy, size, phase, strokeMin) {
  g.save();
  g.translate(cx, cy + size * .1);
  g.scale(size / 7, -size / 7);
  // Convert the menu profile's pixel floor into the sign's local units.
  // Keep the compact sign geometry; the menu theme supplies both hand fills.
  paintTransitionSign(g, kind, phase, 'aqua', modeDurations.boxing, false, strokeMin * 7 / size, palette.text);
  g.restore();
}
