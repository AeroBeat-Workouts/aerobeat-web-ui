// @ts-check
// Fixed panel geometry and motion; only the active token set changes on redraw.
import { C, onMenuThemeBound } from './theme-bindings.js';
import { theme, themeTokens, onThemeChange } from './themes.js';
import { strokeWidth } from './metrics.js';

export const TOKEN_SETS = {};
// Cover artwork always uses a dark scrim with light text, in both palettes.
export const COVER_SCRIM = Object.freeze({ fill: '#0B4566', alpha: 0.75, strip: '#0B4566', text: '#F6F9FC', mutedText: '#B4C5CF', check: '#FFD978', checkOff: '#A6BAC6' });
/** The active token set. Theme-dependent values initialize only after binding. */
export const palette = { name: 'dark', cover: COVER_SCRIM };
/** Kit sub-text colour, re-exported live by kit.js. */
export let SOFT;

onMenuThemeBound(() => {
  Object.assign(TOKEN_SETS, {
    dark: {
      label: 'Dark',
      panelMaterial: 'glass',
      panelFill: C.ink,
      panelOutline: null,
      text: C.cloud,
      mutedText: '#B4C5CF',
      highlight: C.sun,
      cta: C.sun,
      ctaText: C.ink,
      disabled: '#708392',
      rowFill: 'rgba(78,122,147,0.25)',
      selectedFill: 'rgba(255,255,255,0.14)',
      divider: 'rgba(255,255,255,0.18)',
      progressTrack: '#385360',
      avatarFill: '#31596B',
      cardFill: '#234859',
      badgeOff: '#A6BAC6',
      heart: '#FF78B0',
      error: '#FF9B91',
      tooltipFill: C.ink,
      tooltipOutline: C.sun,
      tooltipText: C.cloud,
      kitSubText: '#4E7A93',
    },
    light: {
      label: 'Light',
      panelMaterial: 'glass',
      panelFill: C.cloud,
      panelOutline: 'rgba(11,69,102,0.55)',
      text: C.ink,
      mutedText: '#41657B',
      highlight: '#00687F',
      cta: C.sun,
      ctaText: C.ink,
      disabled: '#9AABB6',
      rowFill: 'rgba(78,122,147,0.14)',
      selectedFill: 'rgba(11,69,102,0.10)',
      divider: 'rgba(11,69,102,0.16)',
      progressTrack: '#D3E2EB',
      avatarFill: '#CFE0EA',
      cardFill: '#E4EDF2',
      badgeOff: '#9AABB6',
      heart: '#D6337F',
      error: '#B3261E',
      tooltipFill: '#FFFFFF',
      tooltipOutline: C.ink,
      tooltipText: C.ink,
      kitSubText: '#41657B',
    },
  });
  setPalette(palette.name);
});

export function setPalette(name) {
  const set = TOKEN_SETS[name];
  if (!set || (name !== 'dark' && name !== 'light')) return false;
  const tokens = themeTokens(name);
  const base = tokens ? TOKEN_SETS[theme.baseId === 'new-years' || (theme.baseId === 'frutiger-aero' && name === 'light') ? 'light' : 'dark'] : set;
  Object.assign(palette, base, { name, cover: COVER_SCRIM });
  if (tokens) Object.assign(palette, {
    panelFill: tokens.surface, text: tokens.text, mutedText: tokens.muted,
    highlight: tokens.accent, disabled: tokens.muted,
    tooltipFill: tokens.backing, tooltipOutline: tokens.border, tooltipText: tokens.text,
    kitSubText: tokens.muted,
  });
  // Keep champagne gold for artwork; it is too faint for text on cream.
  palette.highlightText = tokens && theme.baseId === 'new-years' ? '#896100' : palette.highlight;
  // Keyboard/tooltip focus outline: cyan on dark panels, readable highlight ink on light ones (New Year's cream).
  palette.focus = base === TOKEN_SETS.light ? palette.highlightText : '#7EF4F4';
  SOFT = palette.kitSubText;
  return true;
}
onThemeChange(() => setPalette(palette.name));

/** Shared panel background. Geometry is fixed by the caller. */
export function fillPanel(g, W, H, r = 18) {
  g.beginPath(); g.roundRect(0, 0, W, H, r); g.fillStyle = palette.panelFill; g.fill();
  if (palette.panelOutline) {
    const stroke = strokeWidth(1.6), inset = stroke / 2;
    g.beginPath(); g.roundRect(inset, inset, W - stroke, H - stroke, Math.max(0, r - inset));
    g.lineWidth = stroke; g.strokeStyle = palette.panelOutline; g.stroke();
  }
}
