// @ts-check
/**
 * Account BODY display records only; hosts own identity, entitlement, routing,
 * auth/payment, fixtures and real guards. No domain objects or service handles.
 * @typedef {Readonly<{id:string,label:string,sub?:string|null,value?:string|null,disabled:boolean,locked:boolean,category?:string|null}>} AccountRow
 * category places the row in one AccountCategory when the host supplies categories (default 'profile').
 * @typedef {Readonly<{id:string,label:string}>} AccountCategory
 * @typedef {Readonly<{handle:string|null,initial:string|null,tierLabel:string|null,friendCode:string|null,scoreLabel:string|null,avatar:object|null,icon?:{draw:Function}}>} AccountDisplay
 * avatar is an already-decoded CanvasImageSource, never a URL; initial is the
 * truthful no-avatar fallback. scoreLabel is the recommended difficulty label beside the card's
 * 'Recommended difficulty' line, including any host age restriction copy.
 * @typedef {Readonly<{lifetimeWorkoutMinutes:number|null,completedWorkouts:number|null,estimatedCalories:number|null,recommendedDifficulty:string|null,favoriteMode:string|null,currentStreakDays?:number|null,bestStreakDays?:number|null,weeklyMinutes:ReadonlyArray<number|null>|null,trendsLocked:boolean,trendsUnavailable?:boolean,disabled:boolean}>} AccountProgress
 * bfbg.36 "Your progress": Home-style stat tiles (five, seven with streaks; bfbg.47) and a weekly workout-time bar chart.
 * lifetimeWorkoutMinutes: lifetime workout minutes (GET /v1/me progress.lifetimeWorkoutMinutes), shown as TIME "4h:29m".
 * completedWorkouts: completed workouts (GET /v1/me/achievements completedWorkouts), shown as WORKOUTS.
 * estimatedCalories: estimated lifetime kcal, shown as EST. CALORIES; the server total when known, else the host's best estimate.
 * recommendedDifficulty: the chart auto difficulty starts on, exactly 'Easy', 'Medium', 'Hard', 'Expert' or 'Expert+'
 *   (targetLevel of GET /v1/rating `blended`), shown as RECOMMENDED DIFFICULTY (bfbg.47).
 * favoriteMode: the most-played mode over 30 days, 'Flow' or 'Boxing' (GET /v1/rating playSeconds30d), shown as FAVORITE MODE.
 * currentStreakDays/bestStreakDays: local-day streaks (GET /v1/me/stats). Omit both to hide the two streak tiles;
 * null shows an em dash. With them the card shows six tiles and the streak pair stays adjacent.
 * weeklyMinutes: workout minutes per week, oldest first, ending with the current week (GET /v1/me/stats for every
 * athlete, else Pro GET /v1/me/trends; zero-filled for weeks without workouts). Null means not loaded or unavailable. An array of only zeros shows the
 * honest empty state. trendsLocked shows the Pro crown instead (free athletes); trendsUnavailable says the read failed.
 * Null, negative or non-finite facts stay unknown (em dash); no fixture curve, default zeros or fake progress.
 * Without actions.openProgress the progress card is display-only (no target, full strength).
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
