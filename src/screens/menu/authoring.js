import { createDualPanelScreen } from './search.js';
import { text, rr, palette, clipped, strokeWidth, coverRect } from '../../menu-kit/index.js';

const tasks = ['Create Playlist', 'Edit Playlist', 'Delete Playlist', 'Upload Songs', 'Edit Songs', 'Delete Songs'];
const taskLabel = (_, id) => tasks[id];
const pages = [['songs', 'Songs'], ['playlist', 'Playlist'], ['details', 'Details']];
const access = { Private: 'Only you. Sharing is off.', Unlisted: 'Anyone with the link can open it.', Public: 'Anyone can find and share it.' };

// Controlled presenter. The host supplies the catalog, text entry and draft lifetime.
export function createAuthoringScreen(context, { model, actions }) {
  let start = 0, previousList, screen;
  const adapt = draft => ({ draft, initialPanel: 'filters', initialFilter: 'library', libraryFilter: true,
    filters: { library: { options: tasks.map((_, id) => ({ label: taskLabel(draft, id), id, selected: draft.task === id })) } } });
  function render({ kit, x, width, first, pitch, hit, gap, bottom, plate, snapshot }) {
    const s = snapshot.draft, m = kit.metrics, size = Math.max(m.TEXT_MIN, 30);
    const count = m.phonePortrait ? Infinity : Math.floor((bottom - first + hit / 2 + gap) / pitch);
    let row = 0;
    function cell(key, label, fn, { on = false, left = 0, span = width, image, align = 'center', heading = false } = {}) {
      const y = first + row * pitch;
      plate(`create-${key}`, x - width / 2 + left + span / 2, y, span, (g, W, H) => {
        if (fn) {
          rr(g, 2, 2, W - 4, H - 4, 18);
          g.fillStyle = on ? palette.selectedFill : palette.rowFill; g.fill();
          g.strokeStyle = on ? palette.highlight : palette.divider; g.lineWidth = strokeWidth(2, m); g.stroke();
        }
        const inset = image ? H + 10 : 16;
        if (image) coverRect(g, image, 8, 8, H - 16, H - 16, 12);
        const font = heading ? m.H3 : size, room = W - inset - 12;
        const lines = label.split('\n');
        lines.forEach((value, i) => text(g, clipped(g, value, room, font), align === 'center' ? W / 2 : inset,
          H * (i + .5) / lines.length + font * .35,
          { size: font, weight: heading || on ? 700 : 400, align, max: room, color: on ? palette.highlight : palette.text }));
      }, fn, () => !fn && (!m.phonePortrait || key === 'save' || /^(up|down)-/.test(key)), () => [],
        m.phonePortrait ? { paintOnShow: true } : {});
    }
    function choices(items, selected, select) {
      const compactAll = kit.profile === 'mobile' && items[0][0] === 'all';
      const step = (width + gap) / (compactAll ? 2.6 : items.length);
      let left = 0;
      items.forEach(([key, label]) => {
        const span = (compactAll && key === 'all' ? step * .6 : step) - gap;
        cell(key, label, () => select(key), { span, left, on: selected === key });
        left += span + gap;
      });
      row++;
    }
    function line(key, label, fn, options) { cell(key, label, fn, options); row++; }
    function paged(items, list, stride, renderItem) {
      if (previousList !== list) start = 0;
      previousList = list;
      const fits = Math.floor((count - row) / stride);
      const limit = items.length > fits ? Math.max(1, Math.floor((count - row - 1) / stride)) : fits;
      start = Math.min(start, Math.max(0, items.length - limit));
      items.slice(start, start + limit).forEach((item, i) => renderItem(item, start + i));
      if (items.length <= limit) return;
      const jump = delta => { start = Math.max(0, start + delta * limit); screen.update(snapshot); };
      const span = (width - gap) / 2;
      cell('previous', 'Previous', start ? () => jump(-1) : null, { span });
      cell('next', 'Next', start + limit < items.length ? () => jump(1) : null, { left: span + gap, span });
    }
    const editingPlaylist = s.task === 1 && s.selection;
    if (s.busy) {
      line('pending', s.task === 2 || s.task === 5 ? 'Deleting…' : 'Saving…', null);
      return;
    }
    if (s.live && s.task !== 0 && !editingPlaylist) {
      if (!m.phonePortrait) line('title', taskLabel(s, s.task), null, { heading: true, align: 'left' });
      if (s.task === 3) line('upload', 'Upload Songs', actions.upload);
      if (s.live.status) line('status', s.live.status, null, { align: 'left' });
      if (s.task === 4 && !s.live.canEditSongDetails) {
        line('unavailable', 'Saving song details is coming soon.', null, { align: 'left' });
        return;
      }
      if (s.task === 3) paged(s.live.uploads, 'uploads', 1, (item, n) => {
        const failed = item.state === 'failed', span = Math.max(150, hit);
        const label = `${item.state} · ${item.title}${item.error ? `\n${item.error}` : ''}`;
        cell(`upload-${n}`, label, null, { align: 'left', span: failed && !m.phonePortrait ? width - span - gap : width });
        if (failed && m.phonePortrait) row++;
        if (failed) cell(`retry-${n}`, 'Retry', () => actions.retry(item.id), m.phonePortrait ? {} : { left: width - span, span });
        row++;
      });
      else if (s.selection) {
        const { title, artist } = s.selection;
        if (s.task === 4) {
          line('song-title', `Title: ${title}`, () => actions.editSong('title'), { align: 'left' });
          line('song-artist', `Artist: ${artist || ''}`, () => actions.editSong('artist'), { align: 'left' });
          line('save', 'Save changes', title.trim() ? actions.save : null);
          line('cancel', 'Cancel', actions.cancel);
        } else {
          const warning = m.phonePortrait ? 'Delete song from\nlibrary and playlists?' : 'Delete song from library and playlists?';
          line('question', s.task === 2 ? 'Delete this playlist?' : warning, null);
          line('selected', artist ? `${title}\n${artist}` : title, null);
          line('cancel', 'Cancel', actions.cancel);
          line('confirm-delete', s.task === 2 ? 'Delete playlist' : 'Delete song', actions.confirmDelete);
        }
      } else if (!s.samples.length) line('empty', s.task <= 2 ? 'No playlists yet' : 'No uploads yet', null);
      else paged(s.samples, `task-${s.task}`, 1, (item, i) => {
        const label = item.subtitle ? `${item.title}\n${item.subtitle}` : item.title;
        line(`item-${i}`, label, () => actions.select(item.id), { align: 'left' });
      });
      return;
    }
    if (editingPlaylist) {
      const span = Math.max(160, hit);
      cell('title', s.live.status || s.name, null, { align: 'left', span: width - span - gap });
      line('cancel', 'Cancel', actions.cancel, { left: width - span, span });
    } else if (s.live?.status) line('status', s.live.status, null, { align: 'left' });
    else if (!m.phonePortrait) line('title', tasks[s.task], null, { heading: true, align: 'left' });
    if (s.task !== 0 && !editingPlaylist) {
      const hints = ['', 'Choose a playlist to edit', 'Choose a playlist to delete', 'Audio, cover art and song details', 'Choose a song to edit', 'Choose a song to delete'];
      line('hint', hints[s.task], null, { align: 'left' });
      line('sample', s.task === 3 ? 'Uploads are not available yet.' : 'Sample only · Changes are off', null, { align: 'left' });
      s.samples.slice(0, count - row).forEach((item, i) => line(`sample-${i}`, item.subtitle ? `${item.title}  ·  ${item.subtitle}` : item.title, null, { align: 'left' }));
      return;
    }
    choices(pages, s.page, actions.page);
    if (s.page === 'details') {
      line('rename', `Rename: ${s.name}`, actions.rename, { align: 'left' });
      if (!s.live) {
        const coverWidth = (width - gap) * .38;
        cell('cover', 'Cover', actions.cover, { image: s.cover, span: coverWidth, align: 'left' });
        line('theme', kit.profile === 'mobile' ? s.theme : `Theme: ${s.theme}`, actions.theme,
          { left: coverWidth + gap, span: width - coverWidth - gap });
      }
      line('visibility', 'Visibility', null, { align: 'left' });
      choices(Object.keys(access).map(key => [key, key]), s.visibility, actions.visibility);
      line('access', access[s.visibility], null, { align: 'left' });
      const saveLabel = s.live ? 'Save playlist' : s.saved ? 'Draft saved · Not published' : 'Save draft';
      line('save', s.songs.length ? saveLabel : 'Add a song to save', s.songs.length ? actions.save : null);
      return;
    }
    const catalog = s.page === 'songs';
    if (catalog) {
      line('search', s.query || 'Search songs', actions.search, { align: 'left' });
      choices([['all', 'All'], ['aerobeat', 'AeroBeat'], ['beatsaver', 'BeatSaver']], s.provider, actions.provider);
    } else line('name', s.name, actions.rename, { align: 'left' });
    const items = catalog ? s.results : s.songs;
    const list = [s.page, s.query, s.provider].join(':');
    if (!items.length) line('empty', catalog ? 'No matching songs' : 'Add tracks from Songs', null);
    paged(items, list, catalog ? 1 : 2, (item, n) => {
      const span = Math.max(150, hit);
      const label = `${item.title} · ${item.artist}${kit.profile === 'mobile' ? '\n' : ' · '}${item.sourceLabel}`;
      cell(`track-${n}`, label, null, { align: 'left', span: catalog && !m.phonePortrait ? width - span - gap : width });
      if (catalog && m.phonePortrait) row++;
      if (catalog) line(`add-${n}`, item.added ? 'Remove' : 'Add', () => actions.add(item.id),
        { ...(m.phonePortrait ? {} : { left: width - span, span }), on: item.added });
      else {
        row++;
        const step = (width + gap) / (s.live ? 3 : 5);
        const control = (i, key, label, fn) => cell(`${key}-${n}`, label, fn, { left: i * step, span: (i === 3 ? 2 : 1) * step - gap });
        control(0, 'up', '↑', n ? () => actions.move(n, -1) : null);
        control(1, 'down', '↓', n + 1 < items.length ? () => actions.move(n, 1) : null);
        control(2, 'remove', '×', () => actions.remove(n));
        if (!s.live) control(3, 'video', item.video ? 'Video on' : 'Video off', () => actions.video(n));
        row++;
      }
    });
  }
  function renderCategory({ plate, x, first, width, snapshot, folded, toggle }) {
    const m = context.kit.metrics, draft = snapshot.draft;
    plate('create-category', x, first, width, (g, W, H) => {
      rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.rowFill; g.fill();
      text(g, taskLabel(draft, draft.task), 24, H / 2 + m.BODY * .35, { size: m.BODY, weight: 700, max: W - 96 });
      text(g, folded ? '▼' : '▲', W - 48, H / 2 + m.TEXT_MIN * .35, { size: m.TEXT_MIN, align: 'center' });
    }, toggle, () => false, () => []);
  }
  screen = createDualPanelScreen(context, { model: adapt(model), actions: { selectFilter: (_, id) => actions.task(id) } },
    { tabs: [{ key: 'filters', label: 'Create' }, { key: 'results', label: 'Workspace' }], render, renderCategory });
  const phoneWindow = (context.menu ?? context.kit.menu).xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  const resize = () => screen.update(adapt(model));
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return screen.parts; }, reveal: screen.reveal, update(next) { model = next; screen.update(adapt(next)); },
    remove() { phoneWindow?.removeEventListener('resize', resize); screen.remove(); actions.removeScreen?.(); } };
}
