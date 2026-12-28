// @ts-check
import { createSearchScreen } from './search.js';
import { stationResults } from './station.js';

const feeds = [
  ['recent', 'Recent', 'Songs, playlists and stations you played recently.'],
  ['bookmarks', 'Bookmarks', 'Songs and playlists you saved for later.'],
  ['daily', 'Daily', 'Today’s playlist and past daily playlists.'],
  ['popular', 'Popular', 'Playlists popular with other athletes.'],
  ['for-you', 'For You', 'Workout mixes made for you.'],
  ['radio-stations', 'Radio Stations', 'Stations for continuous music workouts.'],
  ['your-workouts', 'Your Workouts', 'Playlists you created in My Music.'],
];
const proFeeds = new Set(['for-you', 'radio-stations']);

/** Library uses Search's field, single-choice list, grid and scrolling phone page. */
export function createLibraryScreen(context, { model, actions }) {
  // draft is the field text; a hidden VR keyboard keeps it (like Search) until the host query changes.
  let current = model, draft = null, typing = false, removed = false;
  const locked = () => proFeeds.has(current.filter) && current.proRequired === true;
  const snapshot = () => ({
    query: draft ?? current.query, typing, initialFilter: 'library', initialRow: current.row,
    libraryFilter: current.filter, failed: current.failed, retrying: current.retrying,
    results: locked() ? [] : current.filter === 'radio-stations' ? stationResults(current.stations ?? []) : current.results,
    proRequired: locked(),
    feed: current.loading ? { status: 'loading' } : current.error ? { status: 'error', detail: current.error } : { status: 'ready' },
    filters: { library: { options: feeds.filter(([id]) => id !== 'radio-stations' || current.stations)
      .map(([id, label, tip]) => ({ id, label, tip, selected: id === current.filter,
        locked: current.proLocked === true && proFeeds.has(id) })) } },
  });
  function requestQuery(value, part, input) {
    let closed = false, cleanup;
    const close = (keep = false) => {
      if (closed) return;
      closed = true; typing = false; if (!keep) draft = null; cleanup?.();
      if (!removed) screen.update(snapshot());
    };
    draft = value; typing = true; screen.update(snapshot());
    try {
      const end = actions.requestQuery({ value, part, input,
        // VR: the keyboard readout shows the text; the list stays put until Enter.
        onChange(next) { if (!closed) { draft = next.slice(0, 256); if (!(context.menu ?? context.kit.menu)?.xr?.active) screen.update(snapshot()); } },
        onSubmit(next) { if (!closed) { const query = (next ?? draft).slice(0, 256); close(); actions.setQuery(query); } },
        onCancel(next) { if (!closed) { draft = (next ?? draft).slice(0, 256); close(true); } } });
      if (typeof end === 'function') { if (closed) end(); else cleanup = end; }
    } catch (error) { close(); throw error; }
    return close;
  }
  const screen = createSearchScreen(context, { model: snapshot(), actions: {
    requestQuery: actions.requestQuery && actions.setQuery ? requestQuery : undefined,
    selectFilter: actions.setFilter && ((_, id) => actions.setFilter(id)),
    rememberPosition: (_, row) => actions.rememberPosition?.(current.filter, row),
    openResult: actions.openResult, retry: actions.retry,
  } });
  return { get parts() { return screen.parts; }, reveal: screen.reveal,
    update(next) { if (!typing && next.query !== current.query) draft = null; current = next; screen.update(snapshot()); },
    remove() { removed = true; screen.remove(); } };
}
