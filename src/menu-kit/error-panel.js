// @ts-check
import { part, button, text, disableTarget } from './index.js';

// The caller owns the surface and any scrolling around it.
export function errorPanel({ kit, menu, x, top, bottom, width, onRetry, busy = false, scrolling = false }) {
  const y = (top + bottom) / 2;
  const { H2, BODY, TARGET_MIN: hit } = kit.metrics;
  const height = H2 + hit + 64;
  const message = part(kit, 'v2-offline-message', x, y, width, height, (g, W) => {
    text(g, 'No Internet Connection', W / 2, H2 + 16, { size: H2, align: 'center', max: W });
  }, undefined, { kind: 'plate', noMat: true, depth: 1.7, paintOnShow: scrolling });
  const label = busy ? 'Retrying…' : 'Retry';
  const retry = button(kit, 'v2-retry', x, y + height / 2 - hit / 2 - 16, Math.min(width, 320), hit, label,
    (p, input) => { if (!busy && !p.disabled) onRetry?.(p, input); }, false, false,
    { labelSize: BODY, cropInShader: scrolling });
  retry.label = label;
  disableTarget(menu, retry, busy || !onRetry);
  // The phone scroller cancels dimming for temporarily blocked targets.
  if (scrolling && retry.disabled) retry.baseFade = 0.45;
  return { message, retry };
}
