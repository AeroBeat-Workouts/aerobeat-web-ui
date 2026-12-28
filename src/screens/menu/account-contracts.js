// @ts-check
/**
 * Account BODY display records only; hosts own identity, entitlement, routing,
 * auth/payment, fixtures and real guards. No domain objects or service handles.
 * @typedef {Readonly<{id:string,label:string,sub?:string|null,value?:string|null,disabled:boolean,locked:boolean,category?:string|null}>} AccountRow
 * category places the row in one AccountCategory when the host supplies categories (default 'profile').
 * @typedef {Readonly<{id:string,label:string}>} AccountCategory
 * @typedef {Readonly<{handle:string|null,initial:string|null,tierLabel:string|null,friendCode:string|null,scoreLabel:string|null,avatar:object|null,icon?:{draw:Function}}>} AccountDisplay
 * avatar is an already-decoded CanvasImageSource, never a URL; initial is the
 * truthful no-avatar fallback. scoreLabel includes any host age restriction copy.
 * @typedef {Readonly<{dayStreak:number|null,weekStreak:number|null,totalHours:number|null,totalCalories?:number|null,weekMinutes:number|null,trendPoints:ReadonlyArray<number|null>|null,trendsLocked:boolean,disabled:boolean}>} AccountProgress
 * totalCalories is the estimated total in whole kcal on this browser. Omit or pass null to hide it; zero is known.
 * trendPoints are ordered normalized 0..1 display heights, with null gaps. Null
 * facts stay unknown (em dash); no fixture curve, default zeros or fake progress.
 * @typedef {Readonly<{signedIn:boolean,account:AccountDisplay,progress:AccountProgress,rows:ReadonlyArray<AccountRow>,categories?:ReadonlyArray<AccountCategory>|null,category?:string|null,signInDisabled:boolean,showBack?:boolean,backDisabled?:boolean}>} AccountModel
 * Rows are host-ordered semantic IDs, not route names to execute here. The solo
 * panel shows the account card, every supplied row, then progress at every width.
 * With two or more signed-in categories the body is two-panel: Categories left and the
 * selected category wide on desktop/VR (the wide panel faces front in VR); phone uses one
 * centre view with a category dropdown. Profile shows the card and progress around its rows.
 * category is the initially selected category when the screen is created; selectCategory reports changes.
 * Shared chrome remains outside.
 * showBack opts into the retained standalone Back; omit with shared bars.
 * @typedef {Readonly<{signIn?:(part:object,input:unknown)=>void,selectAccountItem?:(id:string,part:object,input:unknown)=>void,openProgress?:(part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void,selectCategory?:(id:string)=>void}>} AccountActions
 * Callbacks run synchronously with actual native part/input. Missing callbacks
 * and supplied disabled states gate targets. Locked rows notify the host via
 * kit.onPremiumNotice and never invoke protected selection. Hosts re-resolve
 * IDs and enforce actual app auth/age/privacy/rights/capability/entitlement guards.
 */
export {};
