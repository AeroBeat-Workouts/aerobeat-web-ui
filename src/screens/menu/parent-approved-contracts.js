// @ts-check
/**
 * @typedef {Readonly<{text:string|null,role:'body'|'note',tone:'text'|'muted'}>} ParentApprovedParagraph
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,paragraphs:ReadonlyArray<ParentApprovedParagraph>,
 * showBadge:boolean|null,celebrate:boolean|null
 * }>} ParentApprovedModel
 *
 * Informational supplied mock body only, not approval/consent/account truth.
 * Hosts supply every explanatory/permission sentence; no default copy, filtering,
 * permission list, saved-workout claim or outcome is inferred. Null text stays
 * absent. BODY paragraphs emphasize source feature copy; note uses TEXT_MIN;
 * tone is explicit. Only showBadge===true displays the canonical check. Null
 * badge facts do not turn into approval. celebrate===true explicitly requests
 * only the existing visual burst: initial reveal or a false-to-true request,
 * no identical-update/profile-replacement replay or once-only policy meaning.
 * The450ms reveal settling and existing800ms burst are UI-only. A false/null
 * request cancels pending settling, not a policy operation. An already-playing
 * native burst may finish; replacement/removal retires its native part normally.
 * No actions: Next/Let's go/tracker/Back/routes are host shell. Real game routes,
 * services, consent/permission/readiness/persistence remain outside this body.
 */
export {};
