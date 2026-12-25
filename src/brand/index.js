// @ts-check
/**
 * Selected brand roles only; ordinary UI text keeps its bound theme font.
 * Families are CSS aliases, not edits to the bundled OFL font metadata.
 * @typedef {Readonly<{family: string|null, weight: number, style: 'normal'|'italic', skewDegrees: number, simulatedSlant: boolean}>} BrandTypographyRole
 */

/** @type {Readonly<{title: BrandTypographyRole, mode: BrandTypographyRole, subtitle: BrandTypographyRole}>} */
export const BRAND_TYPOGRAPHY = Object.freeze({
  // Michroma is upright: consumers explicitly transform by -12°, never fake italic.
  title: Object.freeze({ family: 'AeroBeat Michroma', weight: 400, style: 'normal', skewDegrees: -12, simulatedSlant: true }),
  mode: Object.freeze({ family: 'AeroBeat Exo 2', weight: 600, style: 'italic', skewDegrees: 0, simulatedSlant: false }),
  // Subtitles use the normal menu font (Derrick, December 25, 2026): null keeps the bound theme FONT.
  subtitle: Object.freeze({ family: null, weight: 400, style: 'normal', skewDegrees: 0, simulatedSlant: false }),
});

/** URL of the unchanged selected monochrome wrist-trace SVG. */
export const BRAND_LOGO_URL = new URL('./01-wrist-trace.svg', import.meta.url).href;

/** Provider-only white selected mark on a high-contrast rounded-square backing. */
export const BRAND_PROVIDER_LOGO_URL = new URL('./provider-wrist-trace.svg', import.meta.url).href;

/** Immutable role-to-URL record for the two unchanged local TrueType binaries. */
export const BRAND_FONT_URLS = Object.freeze({
  title: new URL('./fonts/michroma/Michroma-Regular.ttf', import.meta.url).href,
  mode: new URL('./fonts/exo2/Exo2-Italic[wght].ttf', import.meta.url).href,
});

/** @type {WeakMap<Document, Promise<void>>} */
const fontLoads = new WeakMap();

/**
 * Explicitly load and register all brand faces in one document, once per document.
 * Concurrent/repeated calls share the same promise. Failed loads may be retried.
 * No browser work occurs on import. Does not alter body styles or theme FONT.
 * The title's simulated skew remains the renderer's responsibility.
 * @param {Document} [document=globalThis.document] Target document.
 * @returns {Promise<void>} Resolves after both faces load and are registered.
 */
export function loadBrandFonts(document = globalThis.document) {
  const FontFaceClass = document?.defaultView?.FontFace ?? globalThis.FontFace;
  if (!document?.fonts || !FontFaceClass) {
    return Promise.reject(new Error('Brand fonts require FontFace and document.fonts.'));
  }
  const existing = fontLoads.get(document);
  if (existing) return existing;

  const loading = Promise.resolve().then(async () => {
    const faces = await Promise.all(Object.entries(BRAND_FONT_URLS).map(([key, url]) => {
      const role = BRAND_TYPOGRAPHY[/** @type {keyof typeof BRAND_TYPOGRAPHY} */ (key)];
      return new FontFaceClass(role.family, `url(${JSON.stringify(url)})`, {
        style: role.style,
        weight: key === 'mode' ? '100 900' : String(role.weight),
        display: 'swap',
      }).load();
    }));
    for (const face of faces) document.fonts.add(face);
  }).catch(error => {
    fontLoads.delete(document);
    throw error;
  });
  fontLoads.set(document, loading);
  return loading;
}
