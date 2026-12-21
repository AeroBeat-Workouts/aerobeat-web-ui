import { collections, paintAvatarIcon } from './art.js';

// Picker order and tier split are shared by the Game and Demo hosts.
const labels = {
  tide: 'Tide', orbit: 'Orbit', male: 'Style A', female: 'Style B', workout: 'Flow & Boxing',
  animals: 'Animals', breeds: 'Cats & Dogs', friends: 'Animal Friends', entertainment: 'Entertainment',
  food: 'Food', flags: 'Race Flags', winter: 'Winter Holiday', newyear: 'New Year’s Eve', aqua: 'Aqua / Aero',
  pets: 'More Cats & Dogs', dayone: 'New Year’s Day', mlk: 'MLK Day', valentine: 'Valentine’s Day',
  presidents: 'Presidents’ Day', patrick: 'St. Patrick’s Day', easter: 'Easter', memorial: 'Memorial Day',
  independence: 'Independence Day', labor: 'Labor Day', halloween: 'Halloween', veterans: 'Veterans Day',
  thanksgiving: 'Thanksgiving', christmas: 'Christmas', genres: 'Music Genres', moods: 'Moods',
  sports: 'Team & Ball Sports', space: 'Space', arcade: 'Retro Arcade', weather: 'Weather', milestones: 'Milestones',
};

export const avatarIconCategories = Object.entries(labels).map(([key, label]) => {
  const icons = collections[key].map(art => ({
    id: `${key}-${art.toLowerCase()}`,
    draw: (g, x, y, r) => paintAvatarIcon(g, { art }, x, y, r),
  }));
  return { label, free: icons.slice(0, 3), premium: icons.slice(3) };
});

const byId = icons => new Map(icons.map(icon => [icon.id, icon]));
const free = byId(avatarIconCategories.flatMap(category => category.free));
const paid = byId(avatarIconCategories.flatMap(category => category.premium));

// Resolve saved IDs against today's catalogue and entitlement, not stored tier flags.
export function profileIcon(id, premium) {
  return free.get(id) ?? (premium ? paid.get(id) : null) ?? avatarIconCategories[0].free[0];
}
