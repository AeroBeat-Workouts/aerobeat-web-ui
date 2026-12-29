// @ts-check
// Additive canvas-texture menu API. No element registration or application boot.
export { TEXT_MIN, BODY, H3, H2, H1, TARGET_MIN, TARGET_HAND, TARGET_GAP,
  STROKE_MIN, PANEL_FRAME_OUTSET, VR_UI_SCALE, SIZE_PROFILES, sizeProfile, menuMetrics, menuLayout, strokeWidth } from './metrics.js';
export { bindMenuTheme } from './theme-bindings.js';
export { collections as avatarIconCollections, paintAvatarIcon } from './icons-r3/art.js';
export { avatarIconCategories, profileIcon } from './icons-r3/categories.js';
export { BRAND_TYPOGRAPHY, BRAND_LOGO_URL, BRAND_PROVIDER_LOGO_URL, BRAND_FONT_URLS, loadBrandFonts } from '../brand/index.js';
export { setTheme, themeList, themeWorlds } from './themes.js';
export * from './kit.js';
export { createTextEntry, drawTextSelection, textCaret, textEntryOpen } from './text-entry.js';
export { paintTextField } from './text-field.js';
export { questKeyboard } from './quest-keyboard.js';
export { TOKEN_SETS, palette, setPalette, fillPanel, COVER_SCRIM } from './palette.js';
export * from './v2-common.js';
export * from './bars.js';
export { athleteCard } from './athlete-card.js';
export * from './scroll.js';
export * from './framing.js';
export * from './onboarding-shell.js';
export { titleLogo, titledKit } from './title-logo.js';
export * from './controls.js';
export { CALIBRATION_SVG, CALIBRATION_PATHS, drawCalibrationArt, CALIBRATION_ICON_SVG, CALIBRATION_ICON_PATHS, drawCalibrationIcon } from './calibration-art.js';
export { FULLSCREEN_ICON_SVG, FULLSCREEN_ICON_PATHS, drawFullscreenIcon } from './fullscreen-art.js';
export { SHOW_SURROUNDINGS_ICON_SVG, SHOW_SURROUNDINGS_ICON_PATHS, drawShowSurroundingsIcon } from './surroundings-art.js';
export * from './transition-signs.js';
export { createWristConfirm } from './wrist-confirm.js';
