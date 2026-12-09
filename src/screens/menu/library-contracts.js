// @ts-check
/**
 * Library BODY display records. Hosts supply stable identities, truthful status,
 * row labels and already-decoded artwork; no catalog, place item or service crosses
 * this boundary. Snapshots/arrays are read-only and images are never mutated.
 * A host may map an ID to its existing place-item action (including admission or
 * navigation); selectLibraryItem is an intent, not a promise of Preview or playback.
 * Missing game suppliers must remain empty/unavailable, not synthetic saved rows.
 *
 * @typedef {'three-rows'|'two-rows'} LibraryView
 * @typedef {'ready'|'loading'|'empty'|'error'|'unavailable'} LibraryStatus
 * @typedef {Readonly<{id:string,title:string,length:string|null}>} LibrarySong
 * @typedef {Readonly<{summary:string|null,songs:ReadonlyArray<LibrarySong>}>} LibraryHover
 * @typedef {Readonly<{id:string,name:string,artwork:CanvasImageSource|null,completed:boolean|null,disabled:boolean,hover:LibraryHover|null}>} LibraryPlaylist
 * @typedef {Readonly<{id:string,label:string,cards:ReadonlyArray<LibraryPlaylist>}>} LibraryRow
 * @typedef {Readonly<{status:LibraryStatus,title?:string,detail?:string}>} LibraryFeed
 * @typedef {Readonly<{rows:ReadonlyArray<LibraryRow>,feed:LibraryFeed,view?:LibraryView}>} LibraryModel
 *
 * `completed:null` means unknown, displayed with the unfilled completion circle.
 * `hover:null` means no song metadata; unknown summary/length is an em dash, not
 * an invented song count or duration. Empty ready data renders the empty state.
 * `view` chooses the authored tile/row geometry; scroll/hover state stays local.
 * Complete replacement snapshots update changed fields without replaying actions.
 *
 * Actions run synchronously with the actual native part/input. The host resolves
 * IDs and owns entitlements, routes, service mapping and authoritative outcomes.
 * Missing callbacks disable their affordances. Retry never changes status locally.
 * Persistent bars and their account/navigation/input-mode actions are host-owned.
 *
 * @typedef {Readonly<{
 * selectLibraryItem?:(id:string,part:object,input:unknown)=>void,
 * retry?:(part:object,input:unknown)=>void
 * }>} LibraryActions
 */
export {};
