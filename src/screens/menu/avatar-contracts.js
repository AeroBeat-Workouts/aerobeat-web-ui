// @ts-check
/**
 * Approved artwork keys are display styles, never catalogue IDs or entitlement facts.
 * @typedef {object} AvatarIcon
 * @property {string} id Host stable arbitrary ID.
 * @property {string} label
 * @property {string} art Approved cat/dog/bolt/star/orb/diamond/leaf/flower/rocket/planet/wave/flame/heart/moon/medal style.
 * @property {string} [badge] Medal display copy.
 * @property {string} [detail] Achievement date or requirement, supplied verbatim.
 * @property {boolean} [earned] Only explicit true permits an achievement choice.
 * @property {boolean} [selected]
 * @property {boolean} [locked] Premium lock, separate from achievement earning.
 * @property {boolean} [disabled]
 */
/**
 * @typedef {object} AvatarModel
 * @property {ReadonlyArray<{id:string,label:string,style:'male'|'female',selected?:boolean,disabled?:boolean}>} models
 * @property {ReadonlyArray<{id:string,label:string,options:ReadonlyArray<{id:string,label:string,color:string,selected?:boolean,disabled?:boolean}>}>} colours Ordered supplied suit/accent/glow option groups; IDs are arbitrary.
 * @property {ReadonlyArray<{id:string,label:string,kind:'free'|'paid'|'achievements',note?:string,icons:ReadonlyArray<AvatarIcon>}>} sections Host supplies the ordered free/paid/achievement sections, including labels and Premium note.
 * @property {{style:'male'|'female',suit:string,accent:string,glow:string}|null} figure Explicit approved display style and colours; null omits figure.
 * @property {number|null} previewTime Explicit seconds in approved decorative fixed loop; null omits figure. No live tracking capability is implied.
 * @property {string} [ghostTitle]
 * @property {string} [ghostCaption] Host owns any claims about live behaviour.
 * @property {{title?:string,name?:string,tier?:string,icon?:AvatarIcon,glow?:string,stats:ReadonlyArray<{id:string,label:string}>,activityTitle?:string,activity:ReadonlyArray<{id:string,title:string,detail?:string}>,status?:string}} profile
 * @property {boolean} [disabled]
 */
/**
 * @typedef {object} AvatarActions
 * @property {(id:string,part:object,input:string)=>void} [chooseModel]
 * @property {(groupId:string,id:string,part:object,input:string)=>void} [chooseColour]
 * @property {(id:string,part:object,input:string)=>void} [chooseIcon]
 */
export {};
