// Portrait Settings uses the hamburger header instead of a footer bar.
export function settingsCentre(kit) {
  const { homeCentre: c, bottom, inset } = kit.layout;
  if (!kit.metrics.phonePortrait) return c;
  const edge = bottom - inset;
  return { ...c, bottom: edge, h: edge - c.top, y: (c.top + edge) / 2 };
}
