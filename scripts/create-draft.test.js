import test from 'node:test';
import assert from 'node:assert/strict';
import { createDraft } from '../src/screens/menu/create-draft.js';

const song = { id: 'upload:abc', source: 'aerobeat', title: 'One', artist: 'A' };
const options = { cover: i => i, refresh() {}, catalog: [song], playlists: [] };

test('live Create follows host updates and sends ordered, detached save requests', () => {
  const catalog = [], playlists = [], calls = [];
  const live = { status: '', uploads: [], upload() { calls.push('upload'); },
    retry(id) { calls.push(id); }, save(value) { calls.push(value); } };
  const { model, actions } = createDraft({ ...options, catalog, playlists, live });
  actions.task(3);
  assert.deepEqual(model().samples, []);
  assert.deepEqual(calls, ['upload'], 'choosing the category opens the form immediately');
  assert.equal(model().task, 3, 'Close returns to upload history');
  live.status = 'Conversion failed';
  live.uploads.push({ id: 'abc', title: 'One', state: 'failed', error: 'Timed out' });
  const failed = model().live;
  assert.equal(failed.status, live.status);
  assert.deepEqual(failed.uploads, live.uploads);
  actions.retry('abc');
  live.uploads[0].state = 'ready';
  assert.equal(failed.uploads[0].state, 'failed');
  assert.equal(model().live.uploads[0].state, 'ready');
  catalog.push(song, { ...song, id: 'bs:123', source: 'beatsaver' });
  playlists.push({ name: 'Mine', songs: [song] });
  actions.task(1);
  assert.equal(model().samples[0].title, 'Mine');
  actions.task(0);
  actions.save();
  for (const result of model().results) actions.add(result.id);
  actions.video(1);
  actions.move(1, -1);
  actions.page('details');
  actions.visibility('Unlisted');
  actions.theme();
  actions.cover();
  actions.save();
  assert.equal(model().saved, false);
  actions.retry('abc'); // Already ready; stale retry must not dispatch.
  actions.video(0);
  assert.deepEqual(calls, ['upload', 'abc', { name: 'My new mix', visibility: 'Unlisted',
    songs: [{ id: 'bs:123', video: true }, { id: 'upload:abc', video: false }], theme: 'Frutiger Aero', coverIndex: 2 }]);
  assert.equal(model().saved, false);
  live.status = 'Save failed';
  assert.equal(model().live.status, 'Save failed');
});

function management() {
  const playlists = [{ id: 'p', name: 'Mix', visibility: 'Public', theme: 'Winter Holidays', coverIndex: 4,
    songs: [{ ...song, video: true }] }];
  const calls = [], uploads = [{ ...song, id: 'abc' }];
  let entry, finish;
  const live = { uploads, canEditSongDetails: true };
  for (const key of ['save', 'updatePlaylist', 'updateSong', 'deletePlaylist', 'deleteSong']) {
    live[key] = (...args) => new Promise(resolve => { calls.push([key, ...args]); finish = resolve; });
  }
  const textEntry = { requestQuery(opts) { entry = opts; return () => opts.onCancel(); } };
  return { ...createDraft({ ...options, playlists, live, textEntry }), playlists, uploads, calls,
    type: value => entry.onChange(value), finish: ok => finish(ok) };
}

test('playlist edit prefills an independent builder and retries an update without creating a copy', async () => {
  const { actions, model, playlists, calls, finish, type } = management();
  assert.equal(actions.preview, undefined);
  actions.add(song.id);
  const original = model();
  actions.task(1);
  actions.select(model().samples[0].id);
  assert.deepEqual(model().selection, { id: 'p', title: 'Mix' });
  assert.equal(model().name, 'Mix');
  assert.equal(model().cover, 4);
  assert.equal(model().songs[0].video, true);
  actions.rename();
  type(' Remix ');
  actions.video(0);
  assert.equal(playlists[0].songs[0].video, true);
  const pending = actions.save();
  assert.equal(model().busy, true);
  actions.save();
  actions.task(0);
  actions.cancel();
  assert.deepEqual(calls, [['updatePlaylist', 'p', { name: 'Remix', visibility: 'Public', theme: 'Winter Holidays',
    coverIndex: 4, songs: [{ id: song.id, video: false }] }]]);
  finish(false);
  assert.equal(await pending, false);
  assert.equal(model().busy, false);
  assert.equal(model().name, ' Remix ');
  const retry = actions.save();
  finish(true);
  assert.equal(await retry, true);
  assert.equal(model().selection, null);
  assert.equal(model().task, 1);
  actions.save();
  assert.equal(calls.length, 2);
  actions.task(0);
  assert.deepEqual(model(), original);
});

test('song edit uses only current upload IDs and keeps metadata detached until save', async () => {
  const { actions, model, uploads, calls, finish, type } = management();
  actions.task(4);
  actions.select(song.id);
  assert.equal(model().selection, null);
  assert.deepEqual(model().samples, [{ id: 'abc', title: 'One', subtitle: 'A' }]);
  actions.select('abc');
  actions.editSong('title');
  type('  ');
  actions.save();
  type('Two');
  actions.editSong('artist');
  type('B');
  assert.deepEqual(model().selection, { id: 'abc', title: 'Two', artist: 'B' });
  assert.equal(uploads[0].title, 'One');
  actions.confirmDelete();
  const pending = actions.save();
  assert.deepEqual(calls, [['updateSong', 'abc', { title: 'Two', artist: 'B' }]]);
  finish(true);
  await pending;
  assert.equal(model().selection, null);
  actions.select('abc');
  uploads.length = 0;
  await actions.save();
  assert.equal(calls.length, 1);
});

for (const [task, id, method] of [[2, 'p', 'deletePlaylist'], [5, 'abc', 'deleteSong']]) {
  test(`${method} requires a current, confirmed item and ignores duplicate submissions`, async () => {
    const { actions, model, calls, finish, playlists, uploads } = management();
    actions.task(task);
    actions.select(id);
    assert.equal(model().selection.title, task === 2 ? 'Mix' : 'One');
    actions.cancel();
    await actions.confirmDelete();
    actions.select(id);
    actions.save();
    assert.deepEqual(calls, []);
    const pending = actions.confirmDelete();
    actions.confirmDelete();
    assert.equal(model().busy, true);
    finish(true);
    await pending;
    assert.equal(model().selection, null);
    actions.select(id);
    (task === 2 ? playlists : uploads).length = 0;
    await actions.confirmDelete();
    assert.deepEqual(calls, [[method, id]]);
  });
}

test('management hides pending uploads without an ID and clears feedback from other tasks', () => {
  const live = { uploads: [{ id: '', title: 'Fetching' }, { ...song, id: 'abc' }], status: 'Playlist deleted',
    clearStatus() { this.status = ''; } };
  const { model, actions } = createDraft({ ...options, live });
  actions.task(4);
  assert.equal(model().live.status, '');
  assert.deepEqual(model().samples.map(s => s.id), ['abc']);
  assert.equal(model().live.canEditSongDetails, false);
  actions.select('abc');
  assert.equal(model().selection, null);
  actions.task(5);
  actions.select('abc');
  assert.equal(model().selection.id, 'abc');
  actions.task(4);
  live.canEditSongDetails = true;
  assert.equal(model().live.canEditSongDetails, true);
  live.status = 'Song updated';
  actions.select('abc');
  assert.equal(model().live.status, '');
});

test('edits hide stale and late Saved confirmations until another save', () => {
  const live = { uploads: [], status: '', save() { this.status = 'Saved · My new mix'; } };
  const { model, actions } = createDraft({ ...options, live });
  actions.add(song.id);
  actions.save();
  assert.equal(model().live.status, live.status);
  actions.visibility('Public');
  assert.equal(model().live.status, '');
  assert.equal(live.status, 'Saved · My new mix');
  live.status = 'Saving…';
  assert.equal(model().live.status, live.status);
  live.status = 'Saved';
  assert.equal(model().live.status, '');
  actions.save();
  assert.equal(model().live.status, 'Saved · My new mix');
});

test('Guest and Demo keep sample uploads and local draft confirmation', () => {
  const { model, actions } = createDraft(options);
  actions.task(3);
  assert.equal(model().live, undefined);
  for (const key of ['select', 'editSong', 'cancel', 'confirmDelete', 'preview']) assert.equal(actions[key], undefined);
  assert.deepEqual(model().samples.map(s => s.title), ['harbour-run.mp3', 'morning-tide.wav']);
  actions.task(0);
  actions.add(song.id);
  actions.save();
  assert.equal(model().saved, true);
  actions.visibility('Public');
  assert.equal(model().saved, false);
});
