// @ts-check
/**
 * Preview BODY only. Complete immutable snapshots, stable IDs and decoded images
 * come from the host. It resolves exact chart/source/availability, effective mode,
 * permissions, preparation, progress and athlete/playlist override persistence.
 * No chart eligibility, ranking, fallback or playback service lives here.
 *
 * @typedef {'auto'|1|2|3|4|5} PreviewDifficulty
 * @typedef {'auto'|'aerobeat'|'beatsaver'} PreviewCharts
 * @typedef {Readonly<{id:string,label:string,selected:boolean,locked:boolean,disabled:boolean,detail?:string,reason?:string}>} PreviewChoice
 * @typedef {PreviewChoice & Readonly<{
 * kind?:'one-handed'|'lane-90'|'lane-360'|'obstacles'|'knee-strikes'|'playback-speed',
 * hand?:'off'|'left'|'right'|null,rate?:1|1.25|0.75|null
 * }>} PreviewModifier
 * @typedef {Readonly<{difficulty:PreviewDifficulty,charts:PreviewCharts,chartsLocked:boolean}>} PreviewSettings
 * @typedef {Readonly<{kind:'aerobeat'|'provider',label:string,mapper:string|null,logo:CanvasImageSource|null}>} PreviewSource
 * @typedef {Readonly<{id:string,title:string,artist:string,length:string|null,source:PreviewSource,settings:PreviewSettings,skipped:boolean,overridden:boolean,playEnabled:boolean,unavailableReason:string|null}>} PreviewSong
 * @typedef {Readonly<{id:string,name:string,summary:string,artwork:CanvasImageSource|null,saved:boolean,shuffled?:boolean|null,unavailableSkippedCount:number,songs:ReadonlyArray<PreviewSong>}>} PreviewPlaylist
 * @typedef {Readonly<{enabled:boolean,locked:boolean,name:string,artwork:CanvasImageSource|null,disabled:boolean,reason?:string|null}>} PreviewTheme
 * @typedef {Readonly<{label:string,value:string|null,detail:string|null}>} PreviewScoreCell
 * @typedef {Readonly<{kind?:'copy',label:string,detail:string}>} PreviewProgressCopy
 * @typedef {Readonly<{kind:'scores',last:PreviewScoreCell|null,best:PreviewScoreCell|null}>} PreviewProgressScores
 * @typedef {PreviewProgressCopy|PreviewProgressScores} PreviewProgress
 * @typedef {Readonly<{label:string,enabled:boolean,reason:string|null}>} PreviewStart
 * @typedef {Readonly<{
 * playlist:PreviewPlaylist,modes:ReadonlyArray<PreviewChoice>,mode:string,
 * modifiers:ReadonlyArray<PreviewModifier>,settings:PreviewSettings,theme:PreviewTheme,
 * progress:PreviewProgress,start:PreviewStart,busy:boolean,message:string|null,
 * initialPanel?:'modifiers'|'workout'|'playlist'
 * }>} PreviewModel
 *
 * Settings are already effective values; difficulty is FREE. `chartsLocked` is
 * resolved by the host (Boxing always displays AeroBeat with its exact tooltip).
 * `playEnabled` and `unavailableReason` are authoritative; the host supplies the
 * effective skipped state, including unavailable defaults, not the presenter.
 * Source is the resolved chart source, not the requested Charts preference.
 * Progress/start copy includes real guest/readiness/error/preparation truth.
 * Legacy progress label/detail (with omitted kind or kind:'copy') is unchanged.
 * kind:'scores' keeps supplied Last/Best cells in two columns; the host formats
 * every label/value/detail, including accuracy and time. Null cells or fields
 * omit unknown facts; no parsing, sample scores, clock or saved-state inference.
 * Mode detail is hover-only; the Settings panel has no visible mode-detail row.
 * Theme reason is optional
 * host hover copy, independent of enabled/locked/disabled and entitlement policy.
 * `busy` suppresses domain changes, never fabricates ready/play success.
 * Optional playlist.shuffled is a supplied display fact: only true is pressed.
 * Shuffle appears when its callback exists or a non-null shuffled fact is given;
 * omitting both preserves legacy geometry. Missing callback/busy disables it.
 * songs always preserves HOST order; shuffle is intent only, never randomization
 * or an optimistic state change. Host resets order on Preview reopening and
 * carries current order/overrides into gameplay. Settings/order/shuffled updates
 * never invent loading, a timeout, readiness changes or Workout disablement.
 *
 * Every callback is optional, synchronous and receives the real native part/input.
 * Missing callbacks disable their domain affordance. No optimistic domain edits;
 * a host action must return state through update(). Song editor and tab/scroll
 * selection are ephemeral presentation state. Persistent chrome stays external.
 * Modifier kind is an explicit UI semantic, NEVER derived from opaque IDs/copy.
 * The shared producer owns known titles, hovers, three-state hand appearance and
 * the fixed Off→Left→Right and 1→1.25→0.75 cycles. Host supplies current hand/rate;
 * absent/null/invalid facts are unknown (not Off/1/selected), and inert. Only
 * one-handed retains visible detail. `selected` still serves ordinary toggles;
 * it NEVER supplies a hand/rate fallback. Kind omitted preserves generic rows.
 * Known hand/speed rows require their named value callback, never selectModifier.
 * Disabled lane-90/lane-360 rows stay greyed at 0.5 and native-hoverable for their
 * VR Only hints, but never select, flash or open Premium. Their host-disabled
 * precheck runs before the unchanged native selection handler. Busy/missing
 * callbacks and native visibility guards still disable hover targets; other
 * disabled kinds remain native-disabled.
 * Host applies options/policy/persistence and publishes the actual result. An
 * 'off' hand intent maps to the host's actual both-hands option (e.g. null), not
 * a guessed bool. The internal/initialPanel 'workout' key remains compatible;
 * its visible panel/tab label is Settings. Mode choices/hover semantics remain.
 * Other modifier IDs resolve to the host's actual lane/knee/options operation;
 * selectModifier is not a generic action bus and carries no inferred toggle value.
 *
 * @typedef {Readonly<{
 * selectMode?:(id:string,part:object,input:unknown)=>void,
 * selectModifier?:(id:string,part:object,input:unknown)=>void,
 * setOneHanded?:(id:string,value:'off'|'left'|'right',part:object,input:unknown)=>void,
 * setPlaybackRate?:(id:string,value:1|1.25|0.75,part:object,input:unknown)=>void,
 * setDifficulty?:(value:PreviewDifficulty,part:object,input:unknown)=>void,
 * setCharts?:(value:PreviewCharts,part:object,input:unknown)=>void,
 * setUseTheme?:(enabled:boolean,part:object,input:unknown)=>void,
 * setSaved?:(playlistId:string,saved:boolean,part:object,input:unknown)=>void,
 * start?:(playlistId:string,part:object,input:unknown)=>void,
 * shuffle?:(playlistId:string,part:object,input:unknown)=>void,
 * setSongSkipped?:(songId:string,skipped:boolean,part:object,input:unknown)=>void,
 * setSongDifficulty?:(songId:string,value:PreviewDifficulty,part:object,input:unknown)=>void,
 * setSongCharts?:(songId:string,value:PreviewCharts,part:object,input:unknown)=>void,
 * usePlaylistSettings?:(songId:string,part:object,input:unknown)=>void
 * }>} PreviewActions
 */
export {};
