# Playlist of the Day: large Home art

Keep the existing `cover` thumbnail. The optional `coverLarge` object contains public HTTPS `webp` and `ktx2` URLs for the same opening map version. Allow anonymous cross-origin reads from the game. Never pass an archive URL to the menu.

Only the selected hero requests the larger image, after two animation callbacks. Its thumbnail remains usable until replacement. The card samples the image separately from the title and progress canvas, so the canvas resolution does not limit cover detail. A centered crop preserves the source proportions.

On devices that support ASTC (a GPU texture format), the menu uploads the precomputed 4×4 blocks directly from KTX2. This avoids a runtime transcoder. These are sRGB image values; the menu shader expects display values just like the RGBA8 canvas. Other devices decode WebP. Failed downloads fall back to WebP or the normal thumbnail. Switching cards or removing Home discards the old texture.

## Preparing an opener

1. Match the daily's opening map ID and version hash. In the pinned archive, use the image named by `_coverImageFilename` or `coverImageFilename` in `Info.dat`, not the preview thumbnail. Do this offline, never during Home loading.
2. Apply EXIF orientation. Convert to RGB and fit within 1024×1024 with Pillow's Lanczos thumbnail filter. Do not enlarge. Convert supported embedded profiles to sRGB; otherwise use decoded RGB. Strip metadata and write the prepared RGB image as a temporary PNG and a WebP (quality 93, method 5).
3. With Khronos KTX-Software 4.4.2, create the second variant and validate it:

```sh
ktx create --format ASTC_4x4_SRGB_BLOCK --generate-mipmap --threads 1 original.png cover.ktx2
ktx validate cover.ktx2
```

4. Keep the full mip chain without supercompression. Check dimensions, byte counts and SHA-256 for both outputs. Hand them to the catalog owner with playlist ID, opening map ID and version hash. Recheck opener identity before publication. Leave small tiles and unrelated playlists unchanged.

Run `node --test scripts/cover-texture.test.js` for the parser and selection lifecycle. Use the game integration build with the matching UI supplier to check Guest Home, not just a UI fixture. Test delayed and unavailable responses as well as the normal path. A desktop browser or simulated headset does not establish physical Quest frame time.
