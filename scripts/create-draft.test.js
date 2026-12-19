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
  actions.upload();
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

test('Preview uses current playlist IDs and song panels use uploads, not playlist references', () => {
  const calls = [], playlists = [{ id: 'p', name: 'Mix', songs: ['upload:abc'] }];
  const live = { uploads: [song], preview(id) { calls.push(id); } };
  const { model, actions } = createDraft({ ...options, playlists, live });
  actions.task(1);
  const row = model().samples[0];
  assert.equal(row.id, 'p');
  actions.preview(row.id);
  for (const task of [4, 5]) {
    actions.task(task);
    assert.deepEqual(model().samples, [{ title: 'One', subtitle: 'A' }]);
  }
  playlists.length = 0;
  actions.task(1);
  actions.preview(row.id);
  assert.deepEqual(calls, ['p']);
  assert.equal(createDraft({ ...options, live: { uploads: [] } }).actions.preview, undefined);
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
  assert.deepEqual(model().samples.map(s => s.title), ['harbour-run.mp3', 'morning-tide.wav']);
  actions.task(0);
  actions.add(song.id);
  actions.save();
  assert.equal(model().saved, true);
  actions.visibility('Public');
  assert.equal(model().saved, false);
});
