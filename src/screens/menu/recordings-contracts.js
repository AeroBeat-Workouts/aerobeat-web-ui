// @ts-check
/**
 * Root reviewed/released this display contract after restart on December 9.
 * All facts are already formatted/supplied; no capture, storage or media service.
 * @typedef {Readonly<{id:string,recordingId:string|null,title:string,detail:string|null,selected:boolean,disabled?:boolean}>} RecordingSlot
 * @typedef {Readonly<{id:string,label:string,ratingLabel:string|null}>} RecordingFeedback
 * @typedef {Readonly<{id:string,timeLabel:string|null,detail:string,disabled?:boolean}>} RecordingMoment
 * @typedef {Readonly<{id:string,title:string,detail:string|null,viewsLabel:string|null,scoreLabel:string|null,feedback:ReadonlyArray<RecordingFeedback>,moments:ReadonlyArray<RecordingMoment>,frame:CanvasImageSource|null,positionLabel:string|null,durationLabel:string|null,progress:number|null,playing:boolean|null,watchDisabled:boolean,playDisabled:boolean,seekDisabled:boolean,deleteDisabled:boolean}>} RecordingDetail
 * @typedef {Readonly<{title:string,detail:string,confirmLabel:string}>} RecordingDeleteConfirmation
 * @typedef {Readonly<{capability:'available'|'unavailable'|'unknown',status:'ready'|'loading'|'empty'|'error'|'unavailable',disabled:boolean,tab:'library'|'playback',slots:ReadonlyArray<RecordingSlot>,selected:RecordingDetail|null,slotsLabel:string|null,emptyTitle:string|null,emptyDetail:string|null,manageTitle:string,manageDetail:string|null,deleteConfirmation:RecordingDeleteConfirmation|null,initialLibraryPanel?:'slots'|'summary'|'manage',initialPlaybackPanel?:'info'|'watch'|'moments'}>} RecordingsModel
 * @typedef {Readonly<{selectSlot?:(slotId:string,part:object,input:unknown)=>void,changeTab?:(tab:'library'|'playback',part:object,input:unknown)=>void,openPlayback?:(recordingId:string,part:object,input:unknown)=>void,requestDelete?:(recordingId:string,part:object,input:unknown)=>void,cancelDelete?:(recordingId:string,part:object,input:unknown)=>void,confirmDelete?:(recordingId:string,part:object,input:unknown)=>void,togglePlayback?:(recordingId:string,part:object,input:unknown)=>void,seekBy?:(recordingId:string,seconds:number,part:object,input:unknown)=>void,selectMoment?:(recordingId:string,momentId:string,part:object,input:unknown)=>void}>} RecordingsActions
 * Optional intents reflect current mock controls, NOT a claim that each real host
 * exposes them. Missing callback/capability/readiness/current native guards disable
 * the corresponding target. The selected workout-recordings service supplies
 * actual host capabilities; motion Capture Data is a separate feature.
 * Null remains unknown. No seed slots, scores, movement figures, ghost, form
 * ratings or timestamps are invented. frame is already decoded, not a URL/video.
 * Hosts own media/playback/clamping/files/delete confirmation outcomes, selection,
 * service permission/auth, persistence, routes and all asynchronous outcomes.
 */
export {};
