// Without a live host, saves are local Guest/Demo previews only.
const themes = ['Frutiger Aqua', 'Frutiger Aero', 'Winter Holidays', "New Year's"];

export function createDraft({ catalog, playlists, textEntry, cover, refresh, live }) {
  const state = { task: 0, page: 'songs', query: '', provider: 'all', name: 'My new mix', visibility: 'Private', saved: false };
  const songs = [];
  let dirty = false;
  let coverIndex = 1, themeIndex = 0, cancelEntry = null;

  function track({ id, title, artist, source, mapper }) {
    const provider = source === 'beatsaver' ? 'BeatSaver' : 'AeroBeat';
    return { id, title, artist, sourceLabel: mapper ? `${provider} · Mapped by ${mapper}` : provider };
  }

  function samples() {
    if (state.task === 0) return [];
    if (state.task <= 2) return playlists.map(p => ({ ...(live ? { id: p.id } : {}), title: p.name, subtitle: `${p.songs.length} songs` }));
    if (live && state.task >= 4) return live.uploads.map(item => ({ title: item.title, subtitle: item.artist }));
    if (state.task === 3) return live ? [] : [
      { title: 'harbour-run.mp3' },
      { title: 'morning-tide.wav' },
    ];
    const mine = playlists.flatMap(p => p.songs).filter(s => s.source !== 'beatsaver');
    return [...new Map(mine.map(s => [s.id, s])).values()].map(s => ({ title: s.title, subtitle: s.artist }));
  }

  function model() {
    const query = state.query.trim().toLowerCase();
    const results = catalog.filter(t => (state.provider === 'all' || state.provider === t.source)
      && `${t.title} ${t.artist} ${t.mapper ?? ''}`.toLowerCase().includes(query))
      .map(t => ({ ...track(t), added: songs.some(s => s.id === t.id) }));
    const draft = { ...state, results, songs: songs.map(s => ({ ...s })), cover: cover(coverIndex), theme: themes[themeIndex], samples: samples() };
    if (live) {
      const status = dirty && /^saved\b/i.test(live.status) ? '' : live.status;
      draft.live = { status, uploads: live.uploads.map(item => ({ ...item })) };
    }
    return draft;
  }

  function changed() {
    dirty = true;
    state.saved = false;
    refresh();
  }

  function removeScreen() {
    cancelEntry?.();
    cancelEntry = null;
  }

  function edit(field, label, maxLength) {
    removeScreen();
    const end = () => { cancelEntry = null; };
    cancelEntry = textEntry.requestQuery({ value: state[field], label, maxLength, onSubmit: end, onCancel: end,
      onChange(value) {
        if (state[field] === value) return;
        state[field] = value;
        if (field === 'name') changed(); else refresh();
      },
    });
  }

  const actions = {
    task(index) {
      if (!Number.isInteger(index) || index < 0 || index > 5) return;
      removeScreen();
      state.task = index;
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
      const index = songs.findIndex(s => s.id === id);
      if (index >= 0) return actions.remove(index);
      const song = catalog.find(t => t.id === id);
      if (!song) return;
      songs.push({ ...track(song), video: false });
      changed();
    },
    move(index, delta) {
      const to = index + delta;
      if (!songs[index] || !songs[to] || index === to) return;
      songs.splice(to, 0, songs.splice(index, 1)[0]);
      changed();
    },
    remove(index) {
      if (!songs[index]) return;
      songs.splice(index, 1);
      changed();
    },
    video(index) {
      if (!songs[index]) return;
      songs[index].video = !songs[index].video;
      changed();
    },
    cover() { coverIndex = coverIndex % 8 + 1; changed(); },
    theme() { themeIndex = (themeIndex + 1) % themes.length; changed(); },
    visibility(value) {
      if (!['Private', 'Unlisted', 'Public'].includes(value) || state.visibility === value) return;
      state.visibility = value;
      changed();
    },
    save() {
      if (!songs.length || !state.name.trim()) return;
      removeScreen();
      dirty = false;
      if (live) return live.save({ name: state.name.trim(), visibility: state.visibility,
        songs: songs.map(({ id, video }) => ({ id, video })), theme: themes[themeIndex], coverIndex });
      state.saved = true;
      refresh();
    },
    removeScreen,
  };
  if (live) {
    if (typeof live.preview === 'function') actions.preview = id => {
      if (state.task === 1 && id != null && id !== '' && playlists.some(p => p.id === id)) return live.preview(id);
    };
    actions.upload = () => live.upload();
    actions.retry = id => {
      if (live.uploads.some(item => item.id === id && item.state === 'failed')) return live.retry(id);
    };
  }
  return { model, actions };
}
