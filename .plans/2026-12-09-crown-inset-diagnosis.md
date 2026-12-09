# Shared crown clearance diagnosis

Date: 2026-12-09. Owner: Lead92-CrownInset. Bead: aerobeat-web-ui-afd.
Approved scope: kit rectangular lock geometry and Preview clearance only; independent Avatar producer consumes the same helper. Diagnosis persisted before product edits. Parent owns public builds, existing native QA, README/API documentation and integration.

## Exact observed failure

Inspected original critic-R2 JPEGs `216-home-v2-preview-free-vr.jpg`, `220-home-v2-avatar-icons-flat.jpg` and `220-home-v2-avatar-icons-vr.jpg` under `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/`. Preview crowns crowd the mode/switch area. Avatar paid crowns visibly cover the upper portion of the artwork, most clearly in flat mode. These historical screenshots are observations, not captures of today's producer worktree or a current fidelity verdict.

Current source independently demonstrates intersecting geometry. At height75 the rectangular native badge has centre(w-26,26), radius18. Its white disc stroke extends another1px in flat profiles and2px in VR. Preview's centred caption max(w-50) permits ink through w-25; the badge begins at w-45 flat or w-46 VR. The54×30 theme toggle spans x[w-74,w-20], y[12,42], intersecting the badge. Canonical Avatar paid artwork uses centre(w/2-5,h/2+6), radius21 without deriving clearance from badge bounds.

## Expected behavior

The unchanged native crown and custom content must not obscure each other. Shared painting and callers need one geometric authority, including the actual profile stroke envelope. Preserve full target sizes, artwork/style, profile floors, native input/Premium policy and lifecycle. Preserve supplied selected/enabled/locked/disabled/busy facts independently. Locked ON is valid: canonical mock screens-preview-v2.js35–36 requires playlist themes for free accounts, and133 supplies enabled and locked independently. Do not force OFF or infer entitlement/applied state.

## Execution path

1. The host supplies Preview mode/theme snapshots to the public createPreviewScreen; its current mock adapter already imports the producer. Served adoption remains unverified.
2. Preview buildBody reads live kit.metrics; its bindings pass the supplied lock to the native part and repaint on host publication.
3. createKit.add.redraw establishes DRAW_CONTEXT with actual metrics, then drawContent paints the custom callback.
4. kit.js593 appends the rectangular crown after that callback. crownBadge228–230 fills/strokes a white disc and paints the crown. The later lock dim preserves this composition; it does not resolve overlap.
5. Preview139 fits BODY captions centred over the whole target with a guessed symmetric locked width. Preview148–150 puts copy and switch in the badge's corner. These do not reserve the badge's actual asymmetric envelope.
6. Registered canonical Avatar route home-v2-avatar uses screens-avatar-v2.js184–192 paid tiles. Its manually offset radius21 artwork is still under the later kit badge. The independent Avatar owner will correct its actual artwork geometry using this contract, not this worker.
7. Native kit target dispatch521–530 already guards disabled/busy lifetime and routes locked pointer/XR to Premium without protected selection; passive webcam does not open it. This assignment changes no dispatch.

## Most likely root cause

Two independent owners choose overlapping pixels: the kit adds a badge after custom drawing, but callers cannot obtain its actual occupied bounds. Symmetric caption subtraction and hand-offset icons treat a right-corner occlusion as a generic size issue. Source geometry and historical pixels agree. The missing shared layout contract, not badge colour/lighting or global font size, is the cause addressed here.

## Alternative hypotheses (ranked)

1. Actual host profile/font/framing/settled opacity may worsen legibility; plausible but cannot explain the independently intersecting design-space geometry. Host captures/metrics resolve it.
2. Mode BODY size caused the collision: larger type exposes it, but the earlier minimum-role caption also allowed its right edge inside the badge. Shrinking globally would not repair the contract.
3. Lighting/material defect: prior wsq found already-unlit FS_TEX/FACE and compliant VR25 floor/BODY38; no new evidence justifies a shader/profile patch.
4. Theme ON is an entitlement defect: contradicted by the explicit free-account playlist-theme policy. Lock and enabled are separate facts.

## Why previous fixes failed

The prior Preview leaf pass correctly changed the primary caption to BODY/fitText and passed locked styling to toggle. Those repair hierarchy and lock presentation, not position. Its max(w-50) remains centred and its switch remains in the corner. No prior shared geometry fix was attempted here. Canonical Avatar's fixed -5/+6 artwork offset similarly guesses space instead of reserving the actual badge shape.

## Unknowns

Current built/served output, bound XR/font/projected sizes and settled opacity remain unknown. Parent must build the actual affected public entries immediately after source readiness, then run one focused existing native QA. Host owners must capture ordinary free/paid Preview and Avatar states. Token parity, real reference/actual/diff/composite metrics/residuals and physical Quest readability remain open; syntax cannot establish them.

## Minimal reproduction

Use normal Preview with three modes, Boxing/Mixed locked, theme enabled=true and locked=true. At the current native row sizes the caption allowance and theme toggle overlap the appended badge. Unlocked controls have no badge and must retain their original layout. In canonical Avatar Icon view, a free account's paid icon tiles reproduce the artwork occlusion in both flat and VR.

## Proposed verification

Parent's existing native fixture should compare the public helper to actual kit-painted badge cx/cy/r and white disc stroke bounds in desktop/mobile/VR, including a short-height case. Verify locked mode fitted caption bounds stay left of the badge envelope, and locked theme switch/copy stay clear in enabled true/false states. Check unlocked coordinates remain unchanged, native IDs/dimensions/targets and lock/disabled/busy input behavior remain intact, host updates repaint lock changes, and cleanup remains scoped. Then normal host screenshots distinguish geometric repair from the alternative host legibility hypothesis. No new runner or fabricated installed proof is needed.

## Recommended smallest fix

Export lockBadgeLayout(w,h,metrics) from kit.js via the existing menu-kit index star export. Preserve the exact existing rectangular cx/cy/r formula. Compute bounds with radius plus strokeWidth(1.6,metrics)/2; omitted metrics retain strokeWidth's current-draw/desktop fallback. Make the native rectangular painter use that same helper. Preview locked modes fit within the remaining left content interval with existing12px inner clearance. Locked Theme moves its unchanged54×30 toggle left of the actual badge bounds with12px clearance and fits copy before the toggle. Unlocked geometry remains byte-for-byte equivalent in behavior. No art, badge shrinking, global caller sweep, validation/provenance/logging framework or host policy change.

Nonblocking simplicity finding: callers' guessed badge reserves duplicate implicit kit layout. This small shared helper replaces that duplication for the observed callers. A general content-layout framework would add complexity without another demonstrated need; leave it out. Tradeoff: custom callers still choose their own shape-specific clearance rather than obtaining a universal layout engine.

## Debugging record

Problem: locked custom content intersects shared crown.
Observed symptom: Preview modes/switch crowded; Avatar paid art covered.
Root cause: post-custom-paint badge lacks shared occupied-bounds contract.
Evidence: inspected216 VR/220 flat+VR; kit.js228–230/569–593; Preview139/148–150; canonical Avatar184–192; strokeWidth119–120.
Failed approaches: fixed symmetric caption reserve and fixed Avatar offset cannot describe asymmetric stroked corner badge.
Corrective action: one unchanged badge geometry authority, actual stroke bounds and bounded observed caller clearance.
Verification test: parent genuine public build, one existing native QA pass, then host flat/VR free/paid captures.
Related files/components: kit.js; menu-kit public star export; preview.js; independent Avatar producer.
Remaining uncertainty: actual host/fidelity/physical acceptance; no such pass claimed.

## Source delivery and checks

Implemented the recommended helper and the two locked-only Preview reservations. Existing menu-kit/index.js7 already exports every kit.js export, so no redundant explicit export or index edit was needed. Round/bubble badge geometry and all other callers remain unchanged. Existing prior Preview BODY and locked-track edits were preserved.

Early product-ready report sent to parent immediately after source edits so the genuine affected public build and Avatar consumption can start. Allowed worker checks passed: node --check on kit.js, index.js and preview.js; git diff --check on those owned product paths; explicit trailing-whitespace/final-newline check on this diagnosis. Reviewed the scoped product diff; no input, target, lifecycle, material, global font/profile or host-state path changed. No public build, native tests, browser, server, hardware, child, background job or commit was started here. Parent owns the one focused existing native QA and real affected public build; historical1259 predates this patch and is not evidence for it. Actual host/fidelity/physical gaps above remain open.
