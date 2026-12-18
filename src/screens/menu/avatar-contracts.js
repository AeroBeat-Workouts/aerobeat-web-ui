// @ts-check
/**
 * @typedef {object} AvatarValue
 * @property {'A'|'B'} style
 * @property {boolean} helmet
 * @property {boolean} shoes
 * @property {boolean} pads Knee pads.
 * @property {string} color Six-digit hex colour including the leading #.
 * @property {'none'|'dots'|'wireframe'} effect
 */
/** @typedef {'flow'|'boxing'} AvatarMode */
/**
 * @typedef {object} AvatarModel
 * @property {AvatarValue} value Current editor choices. Profile icons use the separate Icon selector.
 * @property {AvatarMode} mode
 * @property {boolean} [disabled] Prevent changes to appearance and mode.
 */
/**
 * The screen owns one preview while the figure is visible and destroys it on removal.
 * @typedef {object} AvatarPreview
 * @property {(value: AvatarValue, mode: AvatarMode) => void} update
 * @property {(nowMs: number) => void} tick
 * @property {(deltaRadians: number) => void} rotate
 * @property {() => void} destroy
 */
/**
 * @typedef {object} AvatarActions
 * @property {(value: AvatarValue, mode: AvatarMode) => void} [change] Commit each edit immediately. Omit for read-only controls.
 * @property {(onFrame: (frame: HTMLCanvasElement) => void) => AvatarPreview} [createPreview] Host renderer binding for the draggable figure.
 */
export {};
