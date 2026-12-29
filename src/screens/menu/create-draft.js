// Without a live host, saves are local Guest/Demo previews only.
const themes = ['Frutiger Aqua', 'Frutiger Aero', 'Winter Holidays', "New Year's"];

export function createDraft({ catalog, playlists, textEntry, cover, refresh, live }) {
  const newMix = { page: 'songs', query: '', provider: 'all', name: 'My new mix', visibility: 'Private',
    saved: false, songs: [], coverIndex: 1, theme: themes[0], dirty: false };
  let state = newMix, task = 0, selection = null, busy = false, cancelEntry = null;

  function current(id) {
    if (!live || id == null || id === '') return;
    if (task === 1 || task === 2) return playlists.find(p => p.id === id);
    if (task === 4 && !live.canEditSongDetails) return;
    if (task === 4 || task === 5) return live.uploads.find(s => s.id === id);
  }

  function clearSelection() {
    removeScreen();
    selection = null;
    state = newMix;
  }

  async function mutate(send) {
    if (busy || !selection || !current(selection.id)) return false;
    removeScreen();
    busy = true;
    refresh();
    try {
      if (await send() !== true) return false;
      clearSelection();
      return true;
    } catch {
      return false; // The live host owns the error message.
    } finally {
      busy = false;
      refresh();
    }
  }

  function track({ id, title, artist, source, mapper }) {
    const provider = source === 'beatsaver' ? 'BeatSaver' : 'AeroBeat';
    return { id, title, artist, sourceLabel: mapper ? `${provider} · Mapped by ${mapper}` : provider };
  }

  function samples() {
    if (task === 0) return [];
    if (task <= 2) return playlists.map(p => ({ ...(live ? { id: p.id } : {}), title: p.name, subtitle: `${p.songs.length} songs` }));
    if (live && task >= 4) return live.uploads.filter(item => item.id).map(item => ({ id: item.id, title: item.title, subtitle: item.artist }));
    if (task === 3) return live ? [] : [
      { title: 'harbour-run.mp3' },
      { title: 'morning-tide.wav' },
    ];
    const mine = playlists.flatMap(p => p.songs).filter(s => s.source !== 'beatsaver');
    return [...new Map(mine.map(s => [s.id, s])).values()].map(s => ({ title: s.title, subtitle: s.artist }));
  }

  function model() {
    const { songs, dirty, coverIndex, ...fields } = state;
    const query = state.query.trim().toLowerCase();
    const results = catalog.filter(t => (state.provider === 'all' || state.provider === t.source)
      && `${t.title} ${t.artist} ${t.mapper ?? ''}`.toLowerCase().includes(query))
      .map(t => ({ ...track(t), added: songs.some(s => s.id === t.id) }));
    const draft = { ...fields, task, results, songs: songs.map(s => ({ ...s })), cover: cover(coverIndex), samples: samples() };
    if (live) {
      draft.selection = selection && { ...selection };
      draft.busy = busy;
      const status = (selection || (task === 0 && dirty)) && /^saved\b/i.test(live.status) ? '' : live.status;
      draft.live = { status, canEditSongDetails: live.canEditSongDetails === true, uploads: live.uploads.map(item => ({ ...item })) };
    }
    return draft;
  }

  function changed() {
    state.dirty = true;
    state.saved = false;
    refresh();
  }

  function removeScreen() {
    cancelEntry?.();
    cancelEntry = null;
  }

  function edit(field, label, maxLength, target = state) {
    removeScreen();
    const end = () => { cancelEntry = null; };
    cancelEntry = textEntry.requestQuery({ value: target[field], label, maxLength, onSubmit: end, onCancel: end,
      onChange(value) {
        if (busy || (target !== state && target !== selection) || target[field] === value) return;
        target[field] = value;
        if (field === 'name') changed(); else refresh();
      },
    });
  }

  const actions = {
    task(index) {
      if (busy || !Number.isInteger(index) || index < 0 || index > 5) return;
      clearSelection();
      live?.clearStatus?.();
      task = index;
      // Close returns to the upload history, including any failed songs to retry.
      if (task === 3 && live) return live.upload();
      refresh();
    },
    page(page) {
      if (!['songs', 'playlist', 'details'].includes(page)) return;
      removeScreen();
      state.page = page;
      refresh();
    },
    search: () => edit('query', 'Search songs', 24),
    rename: () => edit('name', 'Playlist name', 28),
    provider(source) {
      if (!['all', 'aerobeat', 'beatsaver'].includes(source)) return;
      state.provider = source;
      refresh();
    },
    add(id) {
      const { songs } = state;
      const index = songs.findIndex(s => s.id === id);
      if (index >= 0) return actions.remove(index);
      const song = catalog.find(t => t.id === id);
      if (!song) return;
      songs.push({ ...track(song), video: false });
      changed();
    },
    move(index, delta) {
      const { songs } = state;
      const to = index + delta;
      if (!songs[index] || !songs[to] || index === to) return;
      songs.splice(to, 0, songs.splice(index, 1)[0]);
      changed();
    },
    remove(index) {
      const { songs } = state;
      if (!songs[index]) return;
      songs.splice(index, 1);
      changed();
    },
    video(index) {
      const { songs } = state;
      if (!songs[index]) return;
      songs[index].video = !songs[index].video;
      changed();
    },
    cover() { state.coverIndex = state.coverIndex % 8 + 1; changed(); },
    theme() { state.theme = themes[(themes.indexOf(state.theme) + 1) % themes.length]; changed(); },
    visibility(value) {
      if (!['Private', 'Unlisted', 'Public'].includes(value) || state.visibility === value) return;
      state.visibility = value;
      changed();
    },
    save() {
      if (task === 4) {
        if (!selection?.title.trim()) return false;
        const { id, title, artist } = selection;
        return mutate(() => live.updateSong(id, { title: title.trim(), artist: artist.trim() }));
      }
      if (task !== 0 && !(task === 1 && selection)) return false;
      const { songs, name, visibility, theme, coverIndex } = state;
      if (!songs.length || !name.trim()) return false;
      removeScreen();
      state.dirty = false;
      if (live) {
        const payload = { name: name.trim(), visibility, songs: songs.map(({ id, video }) => ({ id, video })), theme, coverIndex };
        if (task === 1) return mutate(() => live.updatePlaylist(selection.id, payload));
        return live.save(payload);
      }
      state.saved = true;
      refresh();
    },
    removeScreen,
  };
  if (live) {
    actions.select = id => {
      const item = current(id);
      if (busy || !item) return;
      clearSelection();
      live.clearStatus?.();
      selection = task <= 2 ? { id, title: item.name } : { id, title: item.title, artist: item.artist ?? '' };
      if (task === 1) {
        state = { page: 'details', query: '', provider: 'all', saved: false, dirty: false,
          name: item.name, visibility: item.visibility ?? 'Private', theme: item.theme ?? themes[0],
          coverIndex: item.coverIndex ?? 1, songs: item.songs.map(s => ({ ...track(s), video: !!s.video })) };
      }
      refresh();
    };
    actions.cancel = () => {
      if (busy) return;
      clearSelection();
      refresh();
    };
    actions.editSong = field => {
      if (busy || task !== 4 || !selection || !['title', 'artist'].includes(field)) return;
      edit(field, field === 'title' ? 'Title' : 'Artist', 128, selection);
    };
    actions.confirmDelete = () => {
      if (task === 2) return mutate(() => live.deletePlaylist(selection.id));
      if (task === 5) return mutate(() => live.deleteSong(selection.id));
      return false;
    };
    actions.retry = id => {
      if (live.uploads.some(item => item.id === id && item.state === 'failed')) return live.retry(id);
    };
  }
  return { model, actions };
}
