// @ts-check
/**
 * Theme display DTOs only. Hosts filter/order eligible IDs, including admin
 * variants, and enforce actual account, entitlement and playlist-theme policy.
 * decodedCover is already-decoded artwork, never a URL or loader/service.
 * Null or unusable artwork keeps the existing kit's safe cover fallback.
 * @typedef {Readonly<{achievementId:string,name:string,howTo:string,progress?:string|null,signIn?:boolean}>} ThemeLock
 * The host's real award record for a theme the athlete has not earned yet:
 * achievement name, how to earn it (for example "Complete 5 workouts"),
 * optional progress copy ("3 of 5") and signIn:true for guests ("Sign in to earn").
 * @typedef {Readonly<{id:string,label:string,decodedCover:CanvasImageSource|null,description?:string,focusY?:number,fallbackColors?:Readonly<[string,string]>,selected:boolean,current:boolean,disabled?:boolean,lock?:ThemeLock,proLocked?:boolean}>} ThemeRecord
 * selected is the host's browsed/previewed row; current is the actual applied
 * theme. Browsing must not optimistically change current or apply a theme.
 * description, normalized focusY and two-stop fallbackColors are optional
 * host-supplied display facts. No per-theme art metadata lives here.
 * lock (achievement) and proLocked (Pro needed to equip) darken the title bar in
 * every layout. The gold Pro crown keeps the right slot; the lagoon padlock badge
 * always sits to its left, vertically centred with the name. Hovering (mouse or
 * VR ray) the padlock shows its hint; tapping/clicking the padlock or a
 * lock row opens the unlock notice and never calls selectTheme or switchTheme.
 * proLocked alone keeps the existing Premium behaviour (portrait rows and Switch
 * send kit.onPremiumNotice). The current theme is never shown locked.
 * @typedef {Readonly<{themes:ReadonlyArray<ThemeRecord>,disabled?:boolean,switchDisabled:boolean,switchLocked:boolean,switchRestriction?:string,showBack?:boolean,backDisabled?:boolean,message?:string|null,error?:string|null}>} ThemeModel
 * switchDisabled/switchLocked are real host policy flags, never inferred from
 * account identity here. Only Switch can be Premium-locked; all rows remain
 * free to browse/preview. A guest cannot override playlist-defined auto-themes;
 * that authorization and automatic switching remain entirely host-owned.
 * Optional message/error are literal host outcome copy, never local success.
 * Both remain readable through native status paging in either pane; error is
 * first in the shared error color, followed by message. Absent/null/empty
 * preserves the original layout. No status text changes a control's guards.
 * showBack opts into the retained standalone Back; shared chrome is external.
 * @typedef {Readonly<{selectTheme?:(id:string,part:object,input:unknown)=>void,switchTheme?:(id:string,part:object,input:unknown)=>void,viewAchievement?:(achievementId:string)=>void,back?:(part:object,input:unknown)=>void}>} ThemeActions
 * viewAchievement is the unlock notice's View achievement button; the host opens
 * Settings > Achievements with that focusId. Absent, the notice offers only Close.
 * selectTheme is only a free browse/preview intent. switchTheme is the separate
 * explicit apply intent. Both run synchronously with actual native part/input.
 * Missing callbacks and supplied disabled flags gate their own targets. The
 * Switch control alone notifies the host via kit.onPremiumNotice when
 * locked, never protected switchTheme. Hosts own world/environment/palette/
 * reskin, persistence, fades, XR, playlist overrides and return routing.
 */
export {};
