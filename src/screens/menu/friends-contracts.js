// @ts-check
/**
 * Friends BODY only. All records are host display truth, not stores/services.
 * Section IDs preserve the approved mock; game adapters map feed→activity.
 * @typedef {'activity'|'you'|'code'|'add'|'requests'|'list'|'referrals'} FriendsSection
 * @typedef {Readonly<{id:string,label:string,disabled?:boolean}>} FriendsSectionDisplay
 * @typedef {Readonly<{id:string,emoji:string,count:number|null,selected:boolean,disabled:boolean}>} FriendsReaction
 * @typedef {Readonly<{id:string,who:string,what:string,when:string,isYou:boolean,reactedBy:ReadonlyArray<string>,reactions:ReadonlyArray<FriendsReaction>,profileIconId?:string|null,avatar?:CanvasImageSource|null,disabled?:boolean}>} FriendsActivity
 * Activity IDs resolve to the host's owner/workout ID pair. Reaction IDs are host
 * reaction keys, never emoji positions. Ordering is supplied newest-first.
 * @typedef {Readonly<{id:string,handle:string,last:string|null,profileIconId?:string|null,avatar?:CanvasImageSource|null,disabled:boolean,removeDisabled?:boolean,blockDisabled?:boolean,reportDisabled?:boolean}>} FriendsPerson
 * @typedef {Readonly<{id:string,text:string,profileIconId?:string|null,disabled:boolean,acceptDisabled?:boolean,declineDisabled?:boolean}>} FriendsRequest
 * Request IDs are the real request IDs, not handles or array indexes.
 * @typedef {Readonly<{dayStreak:number|null,weekStreak:number|null,weekMinutes:number|null,days:ReadonlyArray<boolean|null>}>} FriendsProgress
 * days are the last seven days, today last. Null is unknown, not an off day.
 * @typedef {Readonly<{value:string|null,qr:CanvasImageSource|null,disabled:boolean,inviteDisabled?:boolean,newCodeDisabled?:boolean}>} FriendsCode
 * QR and avatars are already decoded host artwork, never URLs or QR vendors.
 * @typedef {Readonly<{value:string,disabled:boolean,sendDisabled:boolean,findHandleVisible:boolean,findHandleDisabled?:boolean}>} FriendsAdd
 * The host owns code entry, validation and actual request outcomes. The authored
 * 31-character keypad's six-key page is ephemeral screen presentation state.
 * @typedef {Readonly<{signedIn:boolean,section:FriendsSection,sections:ReadonlyArray<FriendsSectionDisplay>,disabled:boolean,restriction?:string|null,message?:string|null,signInDisabled:boolean,summary:string|null,activity:ReadonlyArray<FriendsActivity>,yourActivity:ReadonlyArray<FriendsActivity>,progress:FriendsProgress,code:FriendsCode,add:FriendsAdd,requests:ReadonlyArray<FriendsRequest>,friends:ReadonlyArray<FriendsPerson>,referral:Readonly<{title:string|null,body:string|null}>,showBack?:boolean,backDisabled?:boolean}>} FriendsModel
 * Supply truthful loading/empty/error/unavailable copy in message; unknown facts
 * remain null. A restriction gates domain input without a Premium prompt.
 * Sections are ordered host-eligible subsets of the seven authored sections.
 * @typedef {Readonly<{guestSignIn?:(part:object,input:unknown)=>void,selectSection?:(id:string,part:object,input:unknown)=>void,react?:(activityId:string,reactionId:string,part:object,input:unknown)=>void,invite?:(part:object,input:unknown)=>void,newCode?:(part:object,input:unknown)=>void,enterCodeKey?:(key:string,part:object,input:unknown)=>void,deleteCodeKey?:(part:object,input:unknown)=>void,sendRequest?:(code:string,part:object,input:unknown)=>void,findByHandle?:(part:object,input:unknown)=>void,acceptRequest?:(id:string,part:object,input:unknown)=>void,declineRequest?:(id:string,part:object,input:unknown)=>void,removeFriend?:(id:string,part:object,input:unknown)=>void,blockFriend?:(id:string,part:object,input:unknown)=>void,reportFriend?:(id:string,part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void}>} FriendsActions
 * Named callbacks are synchronous intents carrying the actual native part/input.
 * Missing callbacks disable targets. Invite/report/block/remove confirmations are
 * host routes/policies. No optimistic reactions, accepted requests or success UI.
 * Optional standalone Back is omitted with host persistent bars.
 */
export {};
