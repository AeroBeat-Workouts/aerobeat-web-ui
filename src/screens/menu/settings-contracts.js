// @ts-check
/**
 * The shared Settings list owns labels, order and selection. Supply callbacks
 * only for available routes. The host enforces account, family and rights policy
 * and remounts on identity changes. Busy snapshots disable all visible rows.
 * @typedef {Readonly<{disabled?:boolean,message?:string|null}>} SettingsModel
 * @typedef {SettingsModel & {readonly entries:ReadonlyArray<{id:string,label:string,disabled:boolean,locked?:boolean}>}} OptionsModel
 * @typedef {'achievements'|'audio'|'avatar'|'camera-menu-controls'|'family'|'friends'|'weekly'|'icon'|'data'|'multiplayer'|'privacy'|'theme'|'themes'} SettingsId
 * @typedef {Readonly<Partial<Record<SettingsId,(part:object,input:unknown)=>void>>>} SettingsActions
 */
export {};
