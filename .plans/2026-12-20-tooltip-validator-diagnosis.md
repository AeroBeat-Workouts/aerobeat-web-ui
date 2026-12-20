# Tooltip validator diagnosis

## Exact observed failure
Spark-C validator stops at scripts/validate-menu-kit-api.js:1110: `AssertionError: Default hover uses the exact approved name`. Both the working tree and unchanged c200705 baseline fail identically.

## Expected behavior
The AR utility hover should display the approved host-provided name, Show Surroundings.

## Execution path
The test creates a surroundings utility without `tip`, builds bars, hovers its native target and checks recorded Canvas text. bars.js:170–178 only registers known utility names or an explicit host `tip`; Show Surroundings is no longer hardcoded.

## Most likely root cause
The existing fixture still expects the removed SDK name override. It never provides the host-owned copy, so no hover registration exists. Identical baseline failure establishes that the score-newline change did not introduce this failure.

## Alternative hypotheses
1. Newline wrapping broke AR text: contradicted by unchanged baseline failure and unchanged single-paragraph input.
2. Native target setup or timing broke hover: less likely because the utility has no registered tooltip under the current fixture, regardless of timing.

## Why previous fixes failed
First run lacked PlayCanvas. Reusing the existing installed renderer resolved that separate dependency failure and exposed this stale fixture. No speculative product fixes attempted.

## Unknowns
Later assertions and the new score regressions have not executed yet. Run the suite after correcting the fixture.

## Minimal reproduction
Run the existing validator from unchanged c200705 with PlayCanvas available; it fails at the same AR assertion before score tests.

## Proposed verification
Supply the approved name through the fixture's public tip field and rerun the unchanged source path. Existing identity, lock and native action assertions remain intact.

## Recommended fix
Add `tip: 'Show Surroundings'` to the AR test utility and describe its assertion as host-provided. Do not modify bars.js or restore the removed hardcoded name.

## Debugging record
Problem: Existing validator prevents score tests from running.
Observed symptom: AR exact-name hover assertion fails at1110.
Root cause: Fixture omits required host tooltip copy after SDK override removal.
Evidence: bars.js170–178; identical unchanged-baseline failure in baseline-validator.log.
Failed approaches: Initial test run missing installed PlayCanvas; dependency fixed separately.
Corrective action: Supply host tip in test fixture only.
Verification test: Run existing full menu-kit validator on Spark-C.
Related files/components: scripts/validate-menu-kit-api.js; src/menu-kit/bars.js.
Remaining uncertainty: Any later failures remain untested.

## Selected-song failure diagnosis

Observed failure: score regression4515 expected `1.38× score`, observed stale `Other supplied detail`. Expected: a selected song's known fairness factor is usable from Settings. Execution: initialSongId opens the song editor; renderOverlay suspends Settings at preview.js712; mobile Settings tab clears ui.song at733. Root cause: local editor selection cannot be the sole source for a usable mode hover. Evidence: these mutually exclusive presentation states and the failing selected probe. Alternative: dropped song metadata; contradicted by direct immutable model storage. Previous attempts: none; AR fixture correction allowed this new test to execute. Unknown: real Game factor availability; worker owns metadata validation. Minimal reproduction: initialize a song editor then hover a suspended mode. Verification: provide host selectedSongId tied to the displayed song board while Settings remains active; assert factor, live removal and null selection omission. Recommended fix: optional selectedSongId contract, use matching songs map; do not alter modal guards or layout. Correct the source test to exercise that usable host state instead of forcing editor targets. This is display plumbing, not new song selection policy.
