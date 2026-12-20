# Score-factor hover text

Status: in progress; approved by Coordinator bb75, December 20, 2026, 11:54 AM ET.
Bead: aerobeat-web-ui-wv8t. Owner: pico/session-06f3d9d1-7928-4bf7-9598-040351850733.
Coordinator: pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.
Publisher: pico/session-81cfd4e4-cb92-4d8b-81e1-1457b99971a5.

## Current decision and next check

Append score information to existing tooltip copy, without changing controls, placement, or scoring policy. Read factors from the same implementation used by the scorer. Next check: settle the shared scorer export and selected-song metadata contract, then exercise real Preview tooltips.

Approved baseline: UI 5daa926, Game 4a67a8f6. Preserve published AR utility tooltip behavior. Stay out of kit.js and the keyboard Lead's tooltip-placement.js / v2-common placement blocks.

## Goal and scope

Derrick's words, relayed by bb75 at 11:52 AM ET: "For each modifier and game mode that effects the score, add a new line on the hover text that shows the '#x score'."

- Slow speed: 0.7× score; fast: 1.08× score; Normal: no line.
- Ghost Notes: 1.11× score; obstacles off: 0.95× score; Flow bombs off: 0.9× score.
- Early Spawn: 0.9× score only if separately approved and live. Currently omitted.
- Mirror, handedness and seated: no score line.
- Selected-song Flow/Mix/Boxing: song fairness factor rounded to two decimals. No selected song: no line. Backend3 notes adaptive final-span factors cannot be known before play; only genuine available selected-package metadata may support a starting estimate. Never start a pick merely to populate a tooltip.
- No copied numeric factor table in presenters or demo.

## Tasks

1. In progress: coordinate shared files, record Bead and source baseline, establish scorer-owned table/factor contract.
2. Pending: minimal content/model plumbing and focused existing regression tests.
3. Pending: CPU-only Spark-C build and actual desktop plus straight-on/angled IWER tooltip journeys; capture real artifacts.
4. Pending: fresh independent artifact review, documentation, push coherent commits, publisher handoff, and verify both Latest surfaces before closure.

## Validation and boundaries

Use existing Preview/menu source tests and real game/demo routes. Confirm factor is the last visible tooltip line, follows current speed/state/song selection, and disappears for Normal/no-effect/no-song. Check no clipping or placement regression at desktop and straight/angled emulated Quest views. Keep source-only, local-built, installed and physical-device evidence distinct.

Assigned Spark-C CPU-only claim a783a362f8754f7c91a8687fc321441a verified live December20 at11:55AMET. Serialize browser/build with flock -w 180 /tmp/aerobeat-sparkc-browser.lock. Do not run builds or browsers on Pico. Reuse .review/ui92-410/metrics20 recipe, adapting scratch fingerprint to exact source; use vite.integration.config.js, not build:friend-game.

No design mockup is newly declared: this is the approved additive text change to existing tooltips. Existing surrounding design and layout remain unchanged. No new framework, release gate, scoring policy or speculative cleanup.

## Dependencies and ownership

- Backend3: current scorer uses additive percentage points, not multiplicative modifier stacking; fairness is straight-ahead Flow scheduled targets / selected scheduled targets for matching spans and levels.
- Publisher81cf: scorer export extraction ownership and Game baseline; Latest publication.
- AR1d13: bars content clear; preserve live tip patch keys and removed Show Surroundings override.
- Keyboard9d8: content/model clear; avoid placement code and rotation changes.

## Results

No product edits or acceptance claimed yet. Existing completed Preview/Scoreboard/provider delivery remains closed and is not reopened by this assignment.
