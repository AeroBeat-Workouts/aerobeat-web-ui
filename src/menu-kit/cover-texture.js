// The Home plate keeps its text and controls on the usual canvas. Sample the
// cover independently so the card's canvas size never limits image detail.
export const COVER_FACE = `
uniform sampler2D uTex, uCover;
uniform float uAlpha, uRadius;
uniform vec2 uSize, uCrop;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec4 ink = texture2D(uTex, uv);
  if (uCrop.x > 0.0) {
    vec2 q = max(abs(uv - 0.5) * uSize - uSize * 0.5 + uRadius, 0.0);
    float edge = uRadius - length(q);
    vec3 art = texture2D(uCover, (uv - 0.5) * uCrop + 0.5).rgb;
    ink = vec4(mix(art, ink.rgb, ink.a), smoothstep(0.0, max(fwidth(edge), 0.01), edge));
  }
  float a = ink.a * uAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(ink.rgb * a, a);
}`;

// Only our native, non-supercompressed ASTC 4x4 sRGB KTX2 files. The menu
// shader samples display values like its RGBA8 canvas, so use the linear enum.
export function astcLevels(buffer) {
  const view = new DataView(buffer);
  const word = offset => view.getUint32(offset, true);
  const width = word(20), height = word(24), count = word(40);
  if (word(0) !== 0x58544bab || word(4) !== 0xbb303220 || word(8) !== 0x0a1a0a0d ||
      word(12) !== 158 || word(28) || word(32) || word(36) !== 1 || word(44) ||
      !width || !height || Math.max(width, height) > 1024 || count !== 1 + Math.floor(Math.log2(Math.max(width, height)))) {
    throw new Error('Unsupported cover texture');
  }
  const levels = Array.from({ length: count }, (_, i) => {
    const index = 80 + 24 * i;
    const blocks = n => Math.ceil(Math.max(1, n >> i) / 4);
    const length = blocks(width) * blocks(height) * 16;
    if (word(index + 4) || word(index + 8) !== length || word(index + 12)) throw new Error('Invalid cover mip');
    return new Uint8Array(buffer, word(index), length);
  });
  return { width, height, levels };
}

async function loadCover(pc, device, urls, signal) {
  const options = { addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE, mipmaps: true };
  if (device.extCompressedTextureASTC && urls.ktx2) {
    try {
      const response = await fetch(urls.ktx2, { signal, priority: 'low' });
      if (!response.ok) throw new Error('Cover unavailable');
      const data = astcLevels(await response.arrayBuffer());
      signal.throwIfAborted();
      return new pc.Texture(device, { ...options, ...data, format: pc.PIXELFORMAT_ASTC_4x4 });
    } catch { signal.throwIfAborted(); } // A stale or unsupported texture still has a WebP sibling.
  }
  if (!urls.webp) throw new Error('No fallback cover');
  const image = new Image();
  image.crossOrigin = 'anonymous'; image.fetchPriority = 'low'; image.src = urls.webp;
  const cancel = () => image.removeAttribute('src');
  signal.addEventListener('abort', cancel, { once: true });
  try { await image.decode(); }
  finally { signal.removeEventListener('abort', cancel); }
  signal.throwIfAborted();
  const texture = new pc.Texture(device, { ...options, format: pc.PIXELFORMAT_RGBA8 });
  texture.setSource(image);
  return texture;
}

export function updateCover(it, pc, device, urls) {
  if (it.coverUrls?.webp === urls?.webp && it.coverUrls?.ktx2 === urls?.ktx2) return;
  it.coverUrls = urls;
  it.coverRequest?.abort();
  it.coverTexture?.destroy();
  it.coverTexture = null;
  if (!urls?.webp && !(urls?.ktx2 && device.extCompressedTextureASTC)) return;
  const controller = it.coverRequest = new AbortController();
  const { signal } = controller;
  // Never gate initial Home paint or selection on the larger download.
  requestAnimationFrame(() => requestAnimationFrame(async () => {
    if (signal.aborted) return;
    let texture;
    try { texture = await loadCover(pc, device, urls, signal); }
    catch { return; } // Keep the current thumbnail.
    if (signal.aborted || !it.alive) { texture.destroy(); return; }
    it.coverTexture = texture;
    it.redraw();
  }));
}
