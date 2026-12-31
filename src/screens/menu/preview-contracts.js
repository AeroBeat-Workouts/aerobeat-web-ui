// @ts-check
/**
 * Preview BODY only. Complete immutable snapshots, stable IDs and decoded images
 * come from the host. It resolves exact chart/source/availability, effective mode,
 * permissions, preparation, progress and athlete/playlist override persistence.
 * No chart eligibility, ranking, fallback or playback service lives here.
 * Mode `icon` is an optional art key, never a domain ID. Without it the known
 * labels Flow/Boxing/Mix/Mixed select art; unknown labels retain readable text.
 * Flow/Mix/Boxing ordering does not change IDs or host intents. Selection art
 * follows host-selected changes; choosing a different mode is not optimistic.
 * `theme:null`, `available:false` or an empty name omits Use Theme entirely.
 * Legacy theme objects with a nonempty name remain available by default. Hosts
 * with a placeholder name for missing themes must supply available:false.
 * The first Modifiers row retains theme artwork and only the Use Theme label.
 * Locked theme art is Off without mutating host enabled state. Host entitlement
 * still authorizes changes; hover is Use the theme for this playlist : <name>.
 *
 * @typedef {'auto'|1|2|3|4|5} PreviewDifficulty
 * @typedef {'aerobeat'|'beatsaver'} PreviewCharts
 * @typedef {Readonly<{id:string,label:string,selected:boolean,locked:boolean,disabled:boolean,icon?:'flow'|'boxing'|'mix',detail?:string,reason?:string}>} PreviewChoice
 * @typedef {'off'|'90'|'360'} PreviewLane
 * @typedef {Readonly<{value:PreviewLane,disabled:boolean}>} PreviewLaneOption
 * @typedef {PreviewChoice & Readonly<{
 * kind?:'video'|'one-handed'|'lane-changes'|'obstacles'|'no-bombs'|'knee-strikes'|'playback-speed'|'early-spawn',
 * spawn?:'off'|'half'|'full'|null,
 * hand?:'off'|'left'|'right'|null,rate?:1|1.25|0.75|null,
 * lane?:PreviewLane|null,options?:ReadonlyArray<PreviewLaneOption>,scoreLine?:string
 * }>} PreviewModifier
 * @typedef {Readonly<{difficulty:PreviewDifficulty,charts:PreviewCharts,chartsLocked:boolean,beatsaverAvailable?:boolean,beatsaverDifficulties?:ReadonlyArray<number>}>} PreviewSettings
 * @typedef {Readonly<{kind:'aerobeat'|'provider',label:string,mapper:string|null,logo:CanvasImageSource|null}>} PreviewSource
 * @typedef {Readonly<{id:string,label:string,disabled?:boolean}>} PreviewReportOption
 * @typedef {Readonly<{playing:boolean,enabled:boolean,reason?:string|null}>} PreviewAudio
 * @typedef {Readonly<{id:string,title:string,artist:string,length:string|null,source:PreviewSource,settings:PreviewSettings,skipped:boolean,overridden:boolean,playEnabled:boolean,unavailableReason:string|null,artwork?:import('./contracts.js').CoverArtwork|null,largeArtwork?:()=>import('./contracts.js').CoverArtwork|null|undefined,description?:string|null,audioPreview?:PreviewAudio|null,modeScoreLines?:Readonly<Record<string,string>>,playedBefore?:boolean|null,saved?:boolean|null,nowPlaying?:boolean,settingsLimited?:boolean,providerFallback?:Readonly<{level:PreviewDifficulty,requested:'beatsaver'}>|null,reportOptions?:ReadonlyArray<PreviewReportOption>}>} PreviewSong
 * @typedef {Readonly<{id:string,name:string,summary:string,artwork:import('./contracts.js').CoverArtwork|null,largeArtwork?:()=>import('./contracts.js').CoverArtwork|null|undefined,saved:boolean|null,providerIcons?:Partial<Record<PreviewCharts,CanvasImageSource|null>>,shuffled?:boolean|null,unavailableSkippedCount:number,songs:ReadonlyArray<PreviewSong>,creator?:string|null,length?:string|null,description?:string|null,completed?:boolean|null,completedSongCount?:number|null,completedOn?:string|null,reportOptions?:ReadonlyArray<PreviewReportOption>}>} PreviewPlaylist
 * @typedef {Readonly<{enabled:boolean,locked:boolean,name:string,artwork:CanvasImageSource|null,disabled:boolean,available?:boolean,reason?:string|null}>} PreviewTheme
 * @typedef {Readonly<{label:string,value:string|null,detail:string|null}>} PreviewScoreCell
 * @typedef {Readonly<{kind?:'copy',empty?:boolean,label:string,detail:string}>} PreviewProgressCopy
 * @typedef {ReadonlyArray<readonly [string,string,boolean,number?,(string|null)?,string?]>} PreviewRankings
 * @typedef {Readonly<{kind:'scores',name?:string,completions?:string,last:PreviewScoreCell|null,best:PreviewScoreCell|null,friends?:PreviewRankings,global?:PreviewRankings}>} PreviewProgressScores
 * @typedef {(PreviewProgressCopy|PreviewProgressScores) & Readonly<{boardTitle?:string,boardCanCycle?:boolean,playlistBoard?:boolean,award?:Readonly<{grade:string,accuracy:number|null,feverKept:boolean}>|null,completionState?:'completed'|'not-completed'|'loading'|'failed',audienceCopy?:Partial<Record<'personal'|'friends'|'global',PreviewProgressCopy>>}>} PreviewProgress
 * @typedef {Readonly<{label:string,enabled:boolean,reason:string|null}>} PreviewStart
 * @typedef {Readonly<{
 * playlist:PreviewPlaylist,modes:ReadonlyArray<PreviewChoice>,mode:string,
 * modifiers:ReadonlyArray<PreviewModifier>,mouseWorkout?:boolean,settings:PreviewSettings,theme:PreviewTheme|null,
 * progress:PreviewProgress,start:PreviewStart,busy:boolean,message:string|null,
 * initialPanel?:'results'|'workout'|'playlist',initialSongId?:string,selectedSongId?:string|null,
 * station?:import('./station-contracts.js').PreviewStation
 * }>} PreviewModel
 *
 * `station` selects the Radio Stations preview (build it with stationPreviewModel):
 * song rows are read-only with `Now playing` on the nowPlaying row, the toolbar and
 * shuffle are omitted, the difficulty picker offers AeroBeat only and the main
 * button calls onTuneIn(stationId). The Scoreboard shows station.stats (see
 * station-contracts.js): Personal points, accuracy and grade, and Friends/Global
 * point rankings with a Weekly / All-time switch. station.proRequired replaces the
 * main button with the locked Pro control.
 *
 * The free playlist and song pickers send difficulty and provider together.
 * Auto and Easy use AeroBeat. Both pickers show BeatSaver Medium(2) through
 * Expert+(5). Only the individual song picker requires beatsaverAvailable:true
 * to enable BeatSaver.
 * Optional beatsaverDifficulties limits those levels, in either picker, to the supplied numbers:
 * omitted preserves all four, [] disables all, [4] enables only Expert.
 * Missing levels remain visible and native-disabled. The mask never overrides
 * beatsaverAvailable:false or affects AeroBeat, Auto or Easy. It is a host fact,
 * never inferred here, and never starts conversion or network work. The host resolves
 * a playlist BeatSaver preference per song at the exact level, using Flow with
 * incompatible settings skipped for matches and AeroBeat at that level otherwise.
 * No provider eligibility, chart fallback or preference persistence lives here.
 * `playEnabled` and `unavailableReason` are authoritative; the host supplies the
 * effective skipped state, including unavailable defaults, not the presenter.
 * Source is the resolved chart source, not the requested Charts preference.
 * Progress/start copy includes real guest/readiness/error/preparation truth.
 * Legacy progress label/detail (with omitted kind or kind:'copy') is unchanged.
 * boardTitle replaces Scoreboard. Only boardCanCycle:true adds arrows. The host
 * selects the initial board and cycles [Playlist, song one, ...] via onBoardStep(delta)
 * without changing playback or settings. Search supplies a title but no cycling.
 * Titled boards show best and latest values, with score cell detail as hover-only
 * date. Rankings use [name, score, isSelf, rank?, formattedDate?, profileIconId?].
 * The service checks the ranked athlete's icon entitlement. Global shows
 * ten in host order, including ties, even for Guests. Dates are hover-only.
 * Omitted ranks use one-based position for existing three-field display tuples.
 * completionState describes the selected song or playlist independently of scores.
 * Loading or failed completion shows no ring. A known ring survives score errors.
 * Optional audienceCopy supplies independent Personal/Friends/Global messages
 * (detail may be empty). Available scores and ranked rows take precedence.
 * The host supplies authentication, service availability and device-local facts.
 * No sample scores, clock or saved-state inference.
 * Mode detail is hover-only; the Settings panel has no visible mode-detail row.
 * Optional modifier.scoreLine is scorer-owned display copy appended on its own last
 * tooltip line. song.modeScoreLines maps mode IDs to host-computed fairness copy;
 * only the selected song contributes it. selectedSongId identifies the host's
 * displayed song board (null for Playlist); an open song editor takes precedence.
 * Missing metadata omits the line.
 * The presenter never calculates factors or starts chart requests.
 * Theme reason is optional
 * host hover copy, independent of enabled/locked/disabled and entitlement policy.
 * `busy` suppresses domain changes, never fabricates ready/play success.
 * Editor Close or an outgoing editor song change requests the existing
 * setSongPreview(oldSongId,false,part,input), even while playback is pending.
 * The initiating native part/input is forwarded before retiring the editor.
 * Hosts stop/cancel pending playback idempotently and own route/Workout cleanup.
 * No player or audio asset policy lives in the kit.
 * Optional song.audioPreview exposes the SAME host playback in the playlist row
 * and center editor. Missing/null omits the action; unknown playing, enabled!==true,
 * missing setSongPreview or busy disables it. Selection requests !playing through
 * setSongPreview(songId,playing,part,input); only the next host snapshot changes art.
 * Optional audioPreview.reason is host display copy for enabled:false, distinct
 * from the song's chart unavailableReason. Nonempty reason overrides Preview/Stop
 * Preview hover only while unavailable; enabled audio ignores stale reason copy.
 * Known unavailable audio keeps native hover but selectionDisabled rejects before
 * flash or callback. Busy/unknown/missing-action and native visibility/motion/modal
 * guards still mute input. No audio availability or network failure is inferred.
 * Row Preview has its own native target, separated from the edit target by the
 * profile target gap. Very narrow rows put Preview below the metadata instead.
 * Header lengths accept bare minutes or m:ss (shown with min), or host display copy.
 * The Personal scoreboard shows playlist completion, never the playlist cover.
 * Only completed:true fills the circle. The optional completedOn value is a
 * host-formatted date. Never infer completion from individual song history.
 * Optional song.playedBefore is host history, independent of playlist.completed,
 * skipped, overrides and current audio. True paints a checked completion-style
 * circle on the song row/editor cover, false an empty ring; null/missing omits it.
 * Known row history also appears in its Click to change hover. Playback callbacks
 * do not invent played history, completion, rights or readiness.
 * Optional playlist.shuffled is a supplied display fact: only true is pressed.
 * Shuffle appears when its callback exists or a non-null shuffled fact is given;
 * omitting both preserves legacy geometry. Missing callback/busy disables it.
 * songs always preserves HOST order; shuffle is intent only, never randomization
 * or an optimistic state change. Host resets order on Preview reopening and
 * carries current order/overrides into gameplay. Settings/order/shuffled updates
 * never invent loading, a timeout, readiness changes or Workout disablement.
 *
 * The song editor has no Reset to playlist settings control. The optional
 * usePlaylistSettings callback is retained for compatibility but is not invoked.
 * Every callback is optional, synchronous and receives the real native part/input.
 * Missing callbacks disable their domain affordance. No optimistic domain edits;
 * a host action must return state through update(). Song editor and tab/scroll
 * selection are ephemeral presentation state. Persistent chrome stays external.
 * Modifier kind is an explicit UI semantic, NEVER derived from opaque IDs/copy.
 * With mouseWorkout:true, One-handed defaults to Right and cycles Right↔Left only.
 * Otherwise the shared producer owns known titles, hovers, three-state hand appearance and
 * the fixed Off→Left→Right and 1→1.25→0.75 cycles. Host supplies current hand/rate;
 * absent/null/invalid facts are unknown (not Off/1/selected), and inert.
 * Modifier detail is never visible and reserves no layout height. The explicit
 * no-bombs kind owns the hover `No bombs to avoid in your workout`.
 * `selected` still serves ordinary toggles; it NEVER supplies a hand/rate fallback.
 * Kind omitted preserves generic rows.
 * Known hand/speed/lane rows require their named value callback, never selectModifier.
 * Lane Changes is one cycling target with Off/90°/360° appearance and no subtext.
 * A known lane requests only its immediate Off→90→360→Off successor. Missing or
 * invalid lane is unknown/inert, never inferred from selected. Supplied options
 * alone authorize the successor: missing/disabled next options block before native
 * flash, scaling or Premium while retaining the current-value hover. No skipping.
 * Host initializes/displays Off for webcam/free, supplies enabled Off and disables
 * 90/360 unless VR+Pro; the producer never infers entitlement or XR permissions.
 * The locked fact paints a separate crown, not a native Premium gate, so a valid
 * enabled 360→Off intent remains possible while locked. Global row disabled still
 * blocks selection. Busy/missing callbacks and native visibility guards disable
 * hover targets; other disabled kinds remain native-disabled.
 * Host validates every lane intent and preserves the saved preference. The
 * presenter displays only the resulting host snapshot, never an optimistic lane.
 * Host applies options/policy/persistence and publishes the actual result. An
 * 'off' hand intent maps to the host's actual both-hands option (e.g. null), not
 * a guessed bool. The internal/initialPanel 'workout' key remains compatible;
 * its visible panel/tab label is Settings. Mode choices/hover semantics remain.
 * Other modifier IDs resolve to the host's actual knee/options operation;
 * selectModifier is not a generic action bus and carries no inferred toggle value.
 *
 * @typedef {Readonly<{
 * selectMode?:(id:string,part:object,input:unknown)=>void,
 * selectModifier?:(id:string,part:object,input:unknown)=>void,
 * setOneHanded?:(id:string,value:'off'|'left'|'right',part:object,input:unknown)=>void,
 * setLane?:(id:string,value:PreviewLane,part:object,input:unknown)=>void,
 * setEarlySpawn?:(id:string,value:'off'|'half'|'full',part:object,input:unknown)=>void,
 * setPlaybackRate?:(id:string,value:1|1.25|0.75,part:object,input:unknown)=>void,
 * setChoice?:(value:PreviewDifficulty,provider:PreviewCharts,part:object,input:unknown)=>void,
 * setUseTheme?:(enabled:boolean,part:object,input:unknown)=>void,
 * onBoardStep?:(delta:-1|1)=>void,
 * signIn?:(part:object,input:unknown)=>void,
 * setSaved?:(playlistId:string,saved:boolean,part:object,input:unknown)=>void,
 * setSongSaved?:(songId:string,saved:boolean,part:object,input:unknown)=>void,
 * start?:(playlistId:string,part:object,input:unknown)=>void,
 * onTuneIn?:(stationId:string,part:object,input:unknown)=>void,
 * shuffle?:(playlistId:string,part:object,input:unknown)=>void,
 * setSongSkipped?:(songId:string,skipped:boolean,part:object,input:unknown)=>void,
 * setSongChoice?:(songId:string,value:PreviewDifficulty,provider:PreviewCharts,part:object,input:unknown)=>void,
 * usePlaylistSettings?:(songId:string,part:object,input:unknown)=>void,
 * sharePlaylist?:(playlistId:string,part:object,input:unknown)=>void,
 * shareSong?:(songId:string,part:object,input:unknown)=>void,
 * reportPlaylist?:(playlistId:string,optionId:string,part:object,input:unknown)=>void,
 * reportSong?:(songId:string,optionId:string,part:object,input:unknown)=>void,
 * setSongPreview?:(songId:string,playing:boolean,part:object,input:unknown)=>void
 * }>} PreviewActions
 */
export {};
