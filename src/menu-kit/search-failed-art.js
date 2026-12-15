// SVG paths in a 96 × 96 viewBox: a broken pulse inside a search lens.
let lens, pulse;
export function paintSearchFailed(g, x, y, size, ink, accent) {
  lens ??= new Path2D('M73 40 A33 33 0 1 1 7 40 A33 33 0 1 1 73 40 M64 64 L88 88');
  pulse ??= new Path2D('M17 42 H26 L32 27 L39 54 L45 39 M51 35 L63 47 M63 35 L51 47');
  g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 96, size / 96);
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = ink; g.lineWidth = 6; g.stroke(lens);
  g.strokeStyle = accent; g.lineWidth = 4; g.stroke(pulse);
  g.restore();
}
