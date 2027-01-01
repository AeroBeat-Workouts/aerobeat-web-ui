import { paintAvatarIcon } from './icons-r3/art.js';
import { profileIcon } from './icons-r3/categories.js';
import { part, rowBackground, text } from './bars.js';
import { crown, glyph, rr, textFont } from './kit.js';
import { palette } from './palette.js';

// Keep handles intact when possible, then wrap even unbroken names at the floor.
function handleLines(g, label, width, size, floor) {
  g.font = textFont({ size });
  while (size > floor && g.measureText(label).width > width) {
    g.font = textFont({ size: --size });
  }
  const lines = [''];
  for (const char of label) {
    const i = lines.length - 1;
    if (g.measureText(lines[i] + char).width > width) lines.push(char);
    else lines[i] += char;
  }
  return { lines, size };
}

export function athleteCard({ kit, menu }, { id, x, y, w, h, athlete, onSelect }) {
  const { BODY, TEXT_MIN: unit, STROKE_MIN } = kit.metrics;
  return part(kit, id, x, y, w, h, (g, W, H, it) => {
    g.save();
    rowBackground(g, W, H);
    const cx = W / 2, gap = unit * .4;
    const { lines, size } = handleLines(g, athlete.label, W - unit, BODY, unit);
    const lineH = size * 1.2, badgeH = unit * 1.5;
    const copyH = lines.length * lineH + badgeH + unit * 1.2 + gap * 3;
    const radius = Math.min(W * .29, (H - copyH - unit * 1.2) / 2);
    const top = (H - copyH) / 2 - radius;
    const cy = top + radius;
    if (athlete.premiumIcon) {
      it.nativePlateMat.setParameter('uIcon', [cx / W, cy / H, W / radius, H / radius]);
      g.beginPath(); g.arc(cx, cy, radius, 0, Math.PI * 2);
      g.strokeStyle = '#ffcd53'; g.lineWidth = Math.max(STROKE_MIN, radius * .065); g.stroke();
    }
    const iconRadius = radius * (athlete.premiumIcon ? .91 : 1);
    // Public IDs are already filtered for the athlete's entitlement by the service.
    if (athlete.profileIconId) profileIcon(athlete.profileIconId, true).draw(g, cx, cy, iconRadius);
    else paintAvatarIcon(g, athlete, cx, cy, iconRadius);
    if (athlete.muted) {
      const r = unit * .72, mx = W - unit * 1.5, my = unit * 1.5;
      glyph(g, 'mic', mx, my, r, palette.highlight);
      g.beginPath(); g.moveTo(mx - r, my - r); g.lineTo(mx + r, my + r);
      g.strokeStyle = palette.rowFill; g.lineWidth = STROKE_MIN + 5; g.stroke();
      g.strokeStyle = palette.highlight; g.lineWidth = STROKE_MIN + 1; g.stroke();
    }
    let cursor = top + radius * 2 + gap;
    for (const line of lines) {
      text(g, line, cx, cursor + lineH / 2 + size * .35, { size, align: 'center' });
      cursor += lineH;
    }
    cursor += gap;
    g.font = textFont({ size: unit });
    const badges = athlete.friend ? [athlete.tier, 'Friend'] : [athlete.tier];
    const crownSpace = label => label === 'Pro' ? unit * 1.4 : 0;
    const widths = badges.map(label => g.measureText(label).width + unit + crownSpace(label));
    let left = (W - widths.reduce((a, b) => a + gap + b)) / 2;
    badges.forEach((label, i) => {
      const accent = label !== 'Free';
      rr(g, left, cursor, widths[i], badgeH, badgeH / 2);
      g.fillStyle = accent ? palette.selectedFill : palette.rowFill; g.fill();
      if (label === 'Pro') crown(g, left + unit * 1.04, cursor + badgeH * .51, unit * .57);
      text(g, label, left + (widths[i] + crownSpace(label)) / 2, cursor + badgeH / 2 + unit * .35,
        { size: unit, align: 'center', color: accent ? palette.highlightText : palette.text });
      left += widths[i] + gap;
    });
    text(g, `Level ${athlete.level}`, cx, cursor + badgeH + gap + unit * .95,
      { size: unit, align: 'center', color: palette.mutedText });
    g.restore();
  }, onSelect, { kind: 'plate', noMat: true, depth: 1.72, sparkle: athlete.premiumIcon });
}
