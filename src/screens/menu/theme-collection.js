import { buildSettingsPage } from './settings-page.js';

export const themeRewardCatalog = [
  { id: 'aqua', title: 'Aqua', requirement: 'Default · no achievement required' },
  { id: 'frutiger-aero', title: 'Aero', requirement: 'Aero · complete 5 workouts' },
  { id: 'winter-holidays', title: 'Winter Holidays', requirement: 'Winter Visitor · any workout Dec 18–26 UTC inclusive' },
  { id: 'new-years', title: 'New Year’s', requirement: 'Midnight Mover · any workout Dec 28–Jan 2 UTC inclusive' },
];
const title = id => themeRewardCatalog.find(t => t.id === id)?.title ?? 'Aqua';

// The host supplies current account awards. Never infer a theme grant from a tier or workout count.
export function buildThemeCollection(ctx, s, choose, back) {
  const ready = s.signedIn && s.collection === 'ready';
  const earned = id => ready && s.earnedThemeIds?.includes(id);
  const allowed = id => id === 'aqua' || (s.paid && earned(id));
  const current = s.currentThemeId ?? (allowed(s.savedThemeId) ? s.savedThemeId : 'aqua');
  const unavailable = s.collection === 'unavailable';
  const identity = !s.signedIn ? 'Signed out' : s.paid ? 'Pro Athlete' : 'Free Athlete';
  const rows = [{ key: 'next-themes-status',
    title: unavailable ? `Current: ${themeRewardCatalog.find(t => t.id === current)?.title ?? current}` : `Current: ${title(current)} · Your choice: ${title(s.savedThemeId)}`,
    detail: [unavailable ? `${identity} · Rewards unavailable` : `${identity} · ${s.collection === 'loading' ? 'Loading rewards…' : s.collection === 'failed' ? 'Unable to load rewards' : 'Your rewards'} · First Steps: ${ready && s.completedWorkouts >= 1 ? 'Earned' : 'Not earned'} (1 workout)`] }];
  for (const { id, title, requirement } of themeRewardCatalog) {
    const label = unavailable ? (current === id ? 'Current theme' : 'Unavailable') : id !== 'aqua' && !earned(id) ? 'Not earned' : !allowed(id) ? 'Earned / Pro required' : current === id ? 'Current theme' : 'Switch theme';
    rows.push({ key: 'next-themes-row-' + id, title, detail: [requirement],
      choices: [{ name: 'next-themes-' + id, label, disabled: !allowed(id) || !choose, accent: current === id,
        onSelect: () => { if (allowed(id)) choose?.(id); } }] });
  }
  const rules = [{ key: 'next-themes-rules', title: 'Annual Return', detail: [
    'Missed a holiday? Earn it in the same UTC window next year.',
    'No paid Vault bypass. Downgrade keeps your saved preference; Aqua is effective while ineligible.',
    'Playlist themes are separate from your personal collection.',
  ] }];
  const tabs = [{ key: 'collection', label: 'Collection' }, { key: 'rules', label: 'Rules' }];
  const tab = ctx.nav.params?.nkTab === 'rules' ? 'rules' : 'collection';
  return buildSettingsPage(ctx, { prefix: 'settings-rewards', title: 'Themes', tabs, tab, back, rows: tab === 'rules' ? rules : rows }).parts;
}
