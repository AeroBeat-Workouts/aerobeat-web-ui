// @ts-check
// One borrowed cover behind the plate's canvas ink. Coordinates match
// coverRect and scrollFadeMask (top-left design pixels, not backing pixels).
export const COVER_FACE = `
uniform sampler2D uTex, uCover;
uniform float uAlpha, uRadius, uArtBottom, uMaskExtension;
uniform vec2 uSize, uCrop;
uniform vec4 uRect, uClip, uFade, uInkCut;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 p = uv * uSize;
  vec2 local = p - uRect.xy - 0.5 * uRect.zw;
  vec2 maskSize = uRect.zw + vec2(0.0, uMaskExtension);
  vec2 q = abs(p - uRect.xy - 0.5 * maskSize) - 0.5 * maskSize + uRadius;
  float edge = uRadius - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  float mask = smoothstep(-0.5, 0.5, edge / max(fwidth(edge), 0.01));
  vec4 art = texture2D(uCover, local / uRect.zw * uCrop + 0.5);
  // Stretch only the uniform seam. Labels and badges retain their texel density.
  vec2 cut = clamp(uv - uInkCut.xy, vec2(0.0), uInkCut.zw);
  vec4 ink = texture2D(uTex, (uv - cut) / (1.0 - uInkCut.zw));
  vec4 distanceToClip = vec4(p - uClip.xy, uClip.zw - p);
  vec4 fade = clamp(distanceToClip / max(uFade, vec4(0.0001)), 0.0, 1.0);
  float alpha = uAlpha * fade.x * fade.y * fade.z * fade.w;
  // Filtered caption edges are partly transparent; keep artwork out of them.
  float behind = p.y < uArtBottom ? mask * (1.0 - ink.a) : 0.0;
  vec4 cover = vec4(art.rgb * art.a, art.a);
  vec4 face = vec4(ink.rgb * ink.a, ink.a) + cover * behind;
  if (face.a * alpha < 0.01) discard;
  gl_FragColor = face * alpha;
}`;

// Keep the two painted ends at 1:1 backing resolution. Callers opt in only
// when the intervening rows (or columns) are identical, with a filtering guard.
export function packCoverInk(canvas, cover, bands, spare) {
  const { width: w, height: h } = canvas;
  const horizontal = bands.left != null;
  const axis = horizontal ? 0 : 1, extent = horizontal ? w : h;
  const scale = extent / cover.uSize[axis];
  const first = Math.ceil((bands.left ?? bands.top) * scale);
  const last = Math.ceil((bands.right ?? bands.bottom) * scale);
  const gap = extent - first - last;
  if (gap <= 0) return canvas;
  const width = horizontal ? first + last : w, height = horizontal ? h : first + last;
  const reused = spare?.(width, height);
  const packed = reused ?? document.createElement('canvas');
  if (!reused) { packed.width = width; packed.height = height; }
  const g = packed.getContext('2d');
  if (reused) { if (g.reset) g.reset(); else packed.width = width; }
  if (horizontal) {
    g.drawImage(canvas, 0, 0, first, h, 0, 0, first, h);
    g.drawImage(canvas, w - last, 0, last, h, first, 0, last, h);
  } else {
    g.drawImage(canvas, 0, 0, w, first, 0, 0, w, first);
    g.drawImage(canvas, 0, h - last, w, last, 0, first, w, last);
  }
  cover.uInkCut[axis] = first / extent;
  cover.uInkCut[axis + 2] = gap / extent;
  return packed;
}

export function coverLayer(image, x, y, w, h, radius, plate, maskExtension = 0) {
  const aspect = (w / h) / (image.width / image.height);
  return {
    uMaskExtension: maskExtension,
    uCover: image.coverTexture, uRect: [x, y, w, h], uRadius: radius, uInkCut: [0, 0, 0, 0],
    uCrop: [Math.min(1, aspect), Math.min(1, 1 / aspect)],
    uSize: [plate.w, plate.h], uClip: [0, 0, plate.w, plate.h], uFade: [0, 0, 0, 0],
  };
}
