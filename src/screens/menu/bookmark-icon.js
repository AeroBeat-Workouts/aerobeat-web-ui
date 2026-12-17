// @ts-check
export function drawBookmark(g, cx, cy, selected) {
  g.beginPath(); g.moveTo(cx - 10, cy - 14); g.lineTo(cx + 10, cy - 14);
  g.lineTo(cx + 10, cy + 14); g.lineTo(cx, cy + 6); g.lineTo(cx - 10, cy + 14); g.closePath();
  g.stroke(); if (selected) g.fill();
}
