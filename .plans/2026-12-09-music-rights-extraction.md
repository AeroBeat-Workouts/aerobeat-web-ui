# Shared Music rights body

Owner: Lead92. Bead: aerobeat-web-ui-xqm.17. Parent: shared-menu plan/xqm.

## Before editing product code

The real integration host registers `rights` in `src/integration/onboarding-v2.js:8`. Its current body is at160–171: onboarding frame/title/subtitle, a full-row checkbox, wrapped acknowledgement, supporting text/error, and host Continue plus shell navigation. This is the Music rights account step, not the SDK Data/account-rights pages. The mock has no equivalent registered onboarding route; this extraction does not introduce one.

Extract only the display body. Every heading, acknowledgement and guidance sentence is supplied. The SDK receives nullable checked truth and explicit availability/busy/disabled facts, and synchronously requests a changed boolean with the actual native part/input. It never changes checked truth itself. Legal interpretation, rights policy, authentication, saving, errors, Continue, Next/Back, step chrome, routes and actual outcomes remain host-owned. No default legal sentence, implicit acknowledgement or readiness result is allowed.

Use the existing native onboarding frame, plate, typography and scrolling primitives. Preserve the source checkbox/row appearance. Use live profile BODY/TEXT_MIN/target/gap/stroke floors and full wrapping rather than the old hard-coded23/18 fonts or three-line truncation. Overflow can use the existing native pager; a long row retains a whole native target independently from its readable copy. Compatible fact changes retain native parts/targets; identical snapshots upload nothing. Replace geometry with the existing reveal-before-retire lifecycle and scoped cleanup.

The existing `menu-kit/controls.js:108–127` checkbox is not a controlled display primitive:122 mutates its internal checked state and redraws before notifying, while120 caps a single label line. Wrapping it with a state reset would add optimistic paint and redundant uploads, contrary to this presenter contract. Do not alter that unrelated helper or add a new generic wrapper. Draw this existing screen's checkbox directly with existing kit primitives. A future controlled-helper cleanup is not a release requirement.

## Bounded outputs

- `src/screens/menu/music-rights-contracts.js`
- `src/screens/menu/music-rights.js`
- This record

These were initially unexported and excluded from the Parent Approved/Child Options/Dashboard publication879aa88. The factory and types are now in the working public entry. Genuine public build416 passed after all three next-screen finals. The same existing QA worker's first chain460 then correctly caught a missing explicit statement ink: the shared text primitive defaults to navy, while this dark row requires palette.text white. Root persisted the diagnosis before changing only that local colour option; the existing white regression expectation was not weakened. Normal17 return was verified before the edit. Final runtime14:18:30.317908 preceded genuine affected public463 at14:18:44:61 modules,165ms,714239 bytes, EXIT0. The same worker reclaimed17 and ran chain466. Its complete new three-profile block passed, including the unchanged white-ink regression, but the whole suite exhausted the256MiB heap in later Safety/Data cases. Numeric diagnosis479 showed the live-resource baseline returning correctly while complete recorder histories grew near the limit. Root selected a value-preserving deduplication of repeated fill payloads; every event and resource history remains recorded. Corrected whole-chain488 COLLECTED PASS EXIT0 at14:58: entire native256MiB suite/all older assertions, JSDoc/no-escape, public imports and cached/tracked whitespace. Complete ordered fill history463757 events,1338 shared cacheable values; end-resource heap248990864bytes, not a peak or product-memory proof. Checks STOPPED; normal15/16/17 returns independently verified. Fixture final14:56:14.965896250/48add14delete fully reviewed by Root. Genuine public463 remains unchanged; actual staged whitespace of the new files and publication are next. Actual host/font/fidelity/installed/human/physical acceptance and game freeze stay open. No new runner, helper framework, proof layer, validation gate or cap increase.

## Validation boundary

Owned runtime syntax and exact-path whitespace first. Untracked contents are not covered by an ordinary Git diff; the parent staged check must include them. Public build/native synthetic cases do not establish actual browser-font, legal policy, host saving, fidelity, installed or physical acceptance. All53 actual gates and the game freeze remain unchanged.
