import { paintAvatarIcon, collections } from './art.js';
const fresh = new Set([...collections.birds, ...collections.marine]);
const rows = [
  ['Birds row (proposed picker order: 3 Free, then 3 Premium)', collections.birdsRow, true],
  ['Marine row (proposed picker order: 3 Free, then 3 Premium)', collections.marineRow, true],
  ['Reference: Animal Friends (friends.js)', collections.friends, false],
];
const main = document.getElementById('sheet');
function tile(art, size) {
  const c = document.createElement('canvas'), d = 2; c.width = c.height = size * d; c.style.width = c.style.height = size + 'px';
  const g = c.getContext('2d'); g.scale(d, d); paintAvatarIcon(g, { art }, size / 2, size / 2, size / 2 - 1); return c;
}
for (const [title, names, tiers] of rows) for (const size of [50, 160]) {
  const h = document.createElement('h2'); h.textContent = `${title} — ${size} px`; main.append(h);
  const row = document.createElement('div'); row.className = 'row'; row.dataset.size = size; main.append(row);
  names.forEach((art, i) => {
    const f = document.createElement('figure'); if (fresh.has(art)) f.className = 'new';
    f.append(tile(art, size)); const cap = document.createElement('figcaption'); cap.textContent = art;
    if (tiers) { const t = document.createElement('div'); t.className = 'tier'; t.textContent = i < 3 ? 'Free' : 'Premium'; cap.append(document.createElement('br'), t); }
    f.append(cap); row.append(f);
  });
}
document.body.dataset.ready = '1';
