// @ts-check
/**
 * @typedef {object} SafetyText
 * @property {string} text Supplied truthful status/history/explanation, never inferred by the presenter.
 * @property {'body'|'small'|'title'} [role] Default body; small uses TEXT_MIN and title H2.
 * @property {'text'|'muted'|'highlight'|'error'} [tone]
 * @property {number} [weight] Default400.
 */
/**
 * @typedef {object} SafetyControl
 * @property {string} label Host supplies Mute/Unmute, Block/Unblock, Report, Cancel or confirmation copy.
 * @property {boolean} [enabled] Only explicit true permits the action, independently of missing callbacks/busy/disabled.
 */
/**
 * @typedef {object} SafetyModel
 * @property {'manage'|'report'|'confirm'} view Host drives all domain view transitions.
 * @property {string} title
 * @property {string} [subtitle]
 * @property {ReadonlyArray<{id:string,label:string,enabled?:boolean}>} athletes Host-owned catalogue, no default athlete.
 * @property {{id:string,label:string,muted:boolean|null,blocked:boolean|null,status?:string}|null} selected Supplied identity and known facts; null remains unknown.
 * @property {ReadonlyArray<{id:string,label:string,enabled?:boolean}>} reasons Host-owned reason catalogue.
 * @property {string|null} reasonId Host-selected confirmation reason, not a local draft.
 * @property {'block'|'unblock'|'report'|null} operation Host-owned confirmation operation.
 * @property {ReadonlyArray<SafetyText>} history Truthful help/history/error copy on management page.
 * @property {ReadonlyArray<SafetyText>} confirmation Supplied confirmation explanation, including athlete/reason copy when appropriate.
 * @property {string} [emptyMessage] Omitted copy paints nothing; no synthetic empty/error state.
 * @property {{mute?:SafetyControl,block?:SafetyControl,report?:SafetyControl,cancel?:SafetyControl,confirm?:SafetyControl}} controls
 * @property {boolean} [busy]
 * @property {boolean} [disabled]
 */
/**
 * @typedef {object} SafetyActions
 * @property {(athleteId:string,part:object,input:string)=>void} [chooseAthlete]
 * @property {(athleteId:string,muted:boolean,part:object,input:string)=>void} [setMuted] Request only; no optimistic mutation.
 * @property {(athleteId:string,operation:'block'|'unblock',part:object,input:string)=>void} [requestBlock]
 * @property {(athleteId:string,part:object,input:string)=>void} [requestReport]
 * @property {(athleteId:string,reasonId:string,part:object,input:string)=>void} [chooseReason]
 * @property {(athleteId:string|null,part:object,input:string)=>void} [cancel]
 * @property {(athleteId:string,operation:'block'|'unblock',part:object,input:string)=>void} [confirmBlock]
 * @property {(athleteId:string,reasonId:string,part:object,input:string)=>void} [sendReport]
 */
export {};
