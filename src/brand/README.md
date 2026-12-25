# AeroBeat selected brand assets

Selected by Derrick, relayed by Coordinator434 on December10,2026 at08:25ET. This is the shared source for UI branding and logo/text repaints on3D assets. Do not recreate the SVG or choose a substitute font in a host.

## Exact files

| Use | Repository-relative path | Font role |
|---|---|---|
| Wrist mountain-pulse logo, monochrome | `src/brand/01-wrist-trace.svg` | unchanged selected01 wrist trace;256×256/currentColor |
| AEROBEAT wordmark | `src/brand/fonts/michroma/Michroma-Regular.ttf` | normal400, explicitly simulated-12°slant |
| FLOW/BOXING/game-mode label | `src/brand/fonts/exo2/Exo2-Italic[wght].ttf` | native italic, weight600 from100–900 variable face |
| Additional/subtitle text (the small grey line under a page title) | none: the normal menu font | normal400 |

Derrick chose the menu font for subtitles on December 25, 2026 because it is easier to read. It replaces Barlow Light, which was removed. Do not give subtitles a font of their own.

Every font folder includes its complete copyright-bearing `OFL.txt`. These are unchanged local font binaries copied from the choice board. CSS family names are aliases only; no outlines or internal font metadata are changed. Keep the corresponding full licence with font redistribution. SIL OFL1.1 permits commercial use and self-hosted embedding under its terms; fonts do not become MIT. Project branding/artwork remains under the project's CC BY-NC4.0 policy.

## UI use

The public module is `@aerobeat/web-ui/brand`. It exports frozen `BRAND_TYPOGRAPHY` records (`title`, `mode`, `subtitle`), `BRAND_FONT_URLS`, `BRAND_LOGO_URL` and `loadBrandFonts(document)`. It is also re-exported by `menu-kit`. Await the loader **before first native text measurement or screen creation**. It loads/registers both local faces, shares one promise per document and propagates load errors. Importing alone has no browser/global-style side effects.

`T`/`text` and `fitText` accept `{role:'title'|'mode'|'subtitle'}`; `wrapLines` and `textFont` accept the same role for matching measurement. Title painting explicitly shears upright Michroma about the baseline, never claiming native italic. Roles keep existing sizes and colors. The subtitle role keeps the bound theme FONT at weight 400. Omit role for ordinary body/UI text; the bound theme FONT is unchanged. `title` is the AEROBEAT wordmark, not a generic screen heading.

DOM hosts may import `@aerobeat/web-ui/brand/fonts.css` and opt into `.aerobeat-brand-title` and `.aerobeat-brand-mode`. These selectors disable font synthesis. There is no body selector or automatic global font replacement. Use either this CSS or the native loader as appropriate; both reference the same bundled font files.

The raw logo export is `@aerobeat/web-ui/brand/logo.svg`. For a bundler-resolved image use `BRAND_LOGO_URL`. Inline SVG can inherit currentColor; an external SVG image defaults to black and does not inherit its parent element's color. Set the artwork color explicitly when rasterizing/repainting rather than altering its geometry.

## Limits

The old six-option board is historical choice output. Only01 and the roles listed above are selected. Source integrity and the board's prior16/32px samples do not establish actual host adoption, physical Quest legibility, fidelity/golden acceptance or game-release permission. Those results belong to the affected build and its existing acceptance process.
