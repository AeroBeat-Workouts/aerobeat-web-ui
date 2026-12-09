// @ts-check
/**
 * Native swap note copy only. The host supplies the actual theme title and
 * optional flat/XR transition wording; no completion or timing is inferred.
 * @typedef {Readonly<{title:string,subtitle?:string}>} ThemeSwapModel
 * @typedef {Readonly<{}>} ThemeSwapActions
 * No action controls. Hosts own the actual fade/world/environment/palette/
 * reskin/duration/XR transition and return route. No timers or DOM fade here.
 */
export {};
