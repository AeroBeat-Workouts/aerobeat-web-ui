// @ts-check
/**
 * Host-supplied milestones only; no defaults, progress or unlock grants.
 * selected is the linked/highlight display state, not an inferred achievement.
 * animate requests a brief brightness pulse inside the selected card's rounded
 * background, using the existing native kit flash phase/duration, initially or
 * on a false-to-true selected/animate transition. Identical updates do not replay
 * it. Cards stay flat; the pulse does not change badge/text ink or earned truth.
 * Cards are informational and have no selection action. Only earned === true
 * paints a check; absent/null is unknown, never inferred from highlight.
 * @typedef {Readonly<{id:string,title:string,detail:string,selected:boolean,animate:boolean,earned?:boolean|null}>} AchievementDisplay
 * @typedef {Readonly<{achievements:ReadonlyArray<AchievementDisplay>,focusId?:string|null,showBack?:boolean,backDisabled?:boolean}>} AchievementsModel
 * focusId (Settings > Achievements only) names the card a theme's View achievement
 * link opened: that card gets the selected/animate pulse and the list scrolls to it.
 * An unknown ID changes nothing.
 * @typedef {Readonly<{back?:(part:object,input:unknown)=>void}>} AchievementsActions
 * Stable IDs preserve native card identity for display-only updates. Arbitrary
 * rows retain the native clipped scrolling path when they overflow the band.
 * showBack opts into standalone Back; persistent shared chrome is external.
 */
export {};
