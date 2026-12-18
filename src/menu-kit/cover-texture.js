// One borrowed opaque cover behind the plate's canvas ink. Coordinates match
// coverRect and scrollFadeMask (top-left design pixels, not backing pixels).
export const COVER_FACE = `
uniform sampler2D uTex, uCover;
uniform float uAlpha, uRadius;
uniform vec2 uSize, uCrop;
uniform vec4 uRect, uClip, uFade;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 p = uv * uSize;
  vec2 local = p - uRect.xy - 0.5 * uRect.zw;
  vec2 q = abs(local) - 0.5 * uRect.zw + uRadius;
  float edge = uRadius - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  float mask = smoothstep(-0.5, 0.5, edge / max(fwidth(edge), 0.01));
  vec3 art = texture2D(uCover, local / uRect.zw * uCrop + 0.5).rgb;
  vec4 ink = texture2D(uTex, uv);
  vec4 distanceToClip = vec4(p - uClip.xy, uClip.zw - p);
  vec4 fade = clamp(distanceToClip / max(uFade, vec4(0.0001)), 0.0, 1.0);
  float alpha = uAlpha * fade.x * fade.y * fade.z * fade.w;
  float behind = mask * (1.0 - ink.a);
  if ((ink.a + behind) * alpha < 0.01) discard;
  gl_FragColor = vec4(ink.rgb * ink.a + art * behind, ink.a + behind) * alpha;
}`;

export function coverLayer(image, x, y, w, h, radius, plate) {
  const aspect = (w / h) / (image.width / image.height);
  return {
    uCover: image.coverTexture, uRect: [x, y, w, h], uRadius: radius,
    uCrop: [Math.min(1, aspect), Math.min(1, 1 / aspect)],
    uSize: [plate.w, plate.h], uClip: [0, 0, plate.w, plate.h], uFade: [0, 0, 0, 0],
  };
}
