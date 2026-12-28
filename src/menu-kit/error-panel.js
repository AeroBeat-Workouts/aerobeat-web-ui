// @ts-check
import { part, button, text, disableTarget, wrapLines, INNER } from './index.js';

// The caller owns the results surface and any scrolling around it.
export function errorPanel({ kit, menu, x, top, bottom, width, header, onRetry, busy }) {
  const y = (top + bottom) / 2;
  const { H2, BODY, TARGET_MIN: hit, phonePortrait } = kit.metrics;
  const height = 6 * H2 + hit + 48;
  if (!phonePortrait) {
    const baseline = bottom - top >= 620 ? 54 : 36;
    part(kit, 'search-error-heading', x, top + (baseline + INNER) / 2, width, baseline + INNER,
      (g, W) => text(g, header, W / 2, baseline, { size: H2, align: 'center' }), undefined,
      { kind: 'plate', noMat: true, depth: 1.75 });
  }
  const message = part(kit, 'search-error', x, y, width, height, (g, W) => {
    const center = { size: H2, align: 'center', max: W };
    if (phonePortrait) text(g, header, W / 2, H2 + 12, center);
    text(g, "Can't connect", W / 2, 3 * H2 + 12, center);
    const body = { ...center, size: BODY, weight: 400 };
    const lines = wrapLines(g, 'Check your connection, then press Retry.', W - 24, body);
    lines.forEach((line, i) => text(g, line, W / 2, 3 * H2 + 12 + (i + 1) * BODY * 1.25, body));
  }, undefined, { kind: 'plate', noMat: true, depth: 1.7, paintOnShow: phonePortrait });
  const label = busy ? 'Retrying…' : 'Retry';
  const retry = button(kit, 'search-retry', x, y + height / 2 - hit / 2 - 16, Math.min(width, 320), hit, label,
    (p, input) => { if (!busy && !p.disabled) onRetry?.(p, input); }, false, false,
    { labelSize: BODY, cropInShader: phonePortrait });
  retry.label = label;
  disableTarget(menu, retry, busy || !onRetry);
  return { message, retry };
}
