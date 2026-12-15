// @ts-check
/**
 * Theme display DTOs only. Hosts filter/order eligible IDs, including admin
 * variants, and enforce actual account, entitlement and playlist-theme policy.
 * decodedCover is already-decoded artwork, never a URL or loader/service.
 * Null or unusable artwork keeps the existing kit's safe cover fallback.
 * @typedef {Readonly<{id:string,label:string,decodedCover:CanvasImageSource|null,description?:string,focusY?:number,fallbackColors?:Readonly<[string,string]>,selected:boolean,current:boolean,disabled?:boolean}>} ThemeRecord
 * selected is the host's browsed/previewed row; current is the actual applied
 * theme. Browsing must not optimistically change current or apply a theme.
 * description, normalized focusY and two-stop fallbackColors are optional
 * host-supplied display facts. No per-theme art metadata lives here.
 * @typedef {Readonly<{themes:ReadonlyArray<ThemeRecord>,disabled?:boolean,switchDisabled:boolean,switchLocked:boolean,switchRestriction?:string,reactive?:Readonly<{value:boolean|null,enabled:boolean|null,description?:string}>|null,showBack?:boolean,backDisabled?:boolean,message?:string|null,error?:string|null}>} ThemeModel
 * switchDisabled/switchLocked are real host policy flags, never inferred from
 * account identity here. Only Switch can be Premium-locked; all rows remain
 * free to browse/preview. A guest cannot override playlist-defined auto-themes;
 * that authorization and automatic switching remain entirely host-owned.
 * Optional reactive is a host-owned preference/capability fact. Missing/null
 * whole fact omits the preview control and its short description. Unknown value paints an em dash, not
 * Off. Only known value + enabled===true + setReactive + existing global/native
 * guards can request !value. HOST initializes/persists its true default; C19
 * owns the music signal. No optimistic flip, loading or readiness reset here.
 * Optional message/error are literal host outcome copy, never local success.
 * Both remain readable through native status paging in either pane; error is
 * first in the shared error color, followed by message. Absent/null/empty
 * preserves the original layout. No status text changes a control's guards.
 * showBack opts into the retained standalone Back; shared chrome is external.
 * @typedef {Readonly<{selectTheme?:(id:string,part:object,input:unknown)=>void,switchTheme?:(id:string,part:object,input:unknown)=>void,setReactive?:(next:boolean,part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void}>} ThemeActions
 * selectTheme is only a free browse/preview intent. switchTheme is the separate
 * explicit apply intent. Both run synchronously with actual native part/input.
 * Missing callbacks and supplied disabled flags gate their own targets. The
 * Switch control alone uses the kit Premium prompt and host onUpgrade when
 * locked, never protected switchTheme. Hosts own world/environment/palette/
 * reskin, persistence, fades, XR, playlist overrides and return routing.
 */
export {};
