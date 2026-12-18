const TURN = 2 * Math.PI;
const waves = [[.045, -.32, .039], [.121, 1, .046], [.205, -.55, .043], [.435, .25, .09], [.865, .18, .064]];

/** @param {number} phase */
function ecg(phase) {
  let value = 0;
  for (const [center, height, spread] of waves) {
    value += height * Math.exp(-(((phase - center) / spread) ** 2));
  }
  return value;
}

/** @param {number|null} seconds Host clock at 120 BPM; null holds the resting pose. */
export function pulse(seconds) {
  return seconds == null ? 0 : (1 - (Math.max(0, seconds) * 2) % 1) ** 4;
}

/** @param {CanvasGradient} gradient @param {number} span */
function spectrum(gradient, span) {
  for (let i = 0; i <= 12; i++) gradient.addColorStop(span * i / 12, `hsl(${325 - i * 26},98%,69%)`);
  return gradient;
}

/** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} width */
export function rainbow(g, x, y, width) {
  return spectrum(g.createLinearGradient(x, y, x + width, y), 1);
}

/**
 * One visible Fever interval, clockwise from noon on the current rank turn.
 * @param {CanvasRenderingContext2D} g
 * @param {{cx:number, cy:number, radius:number, width:number, start:number, end:number, seconds:number|null}} options
 */
export function drawFeverArc(g, { cx, cy, radius, width, start, end, seconds }) {
  const span = end - start;
  if (!(span > 0 && span <= 1 && radius > 0 && width > 0)) return;
  const angle = TURN * (start - .25);
  const beat = pulse(seconds);
  g.save();
  g.lineCap = 'butt';
  g.lineJoin = 'round';
  g.beginPath();
  g.arc(cx, cy, radius, angle, angle + TURN * span);
  g.lineWidth = width;
  g.strokeStyle = spectrum(g.createConicGradient(angle, cx, cy), span);
  g.shadowColor = '#62F4F6';
  g.shadowBlur = width * beat;
  g.stroke();

  // Anchor the waveform to the interval start so advancing the fill never stretches it.
  const cycles = span * 8;
  const samples = Math.ceil(cycles * 64);
  g.beginPath();
  g.moveTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
  for (let i = 1; i <= samples; i++) {
    const t = Math.min(i / 64, cycles);
    const fade = Math.min(1, t * 20, (cycles - t) * 20);
    const amplitude = width * (.7 + .5 * beat) * fade * fade * (3 - 2 * fade);
    const r = radius + amplitude * ecg(t % 1);
    const a = angle + TURN * t / 8;
    g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  g.shadowBlur = 0;
  g.strokeStyle = '#101638';
  g.lineWidth = Math.max(4, width / 3);
  g.stroke();
  g.restore();
}
