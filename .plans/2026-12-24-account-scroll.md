# Signed-in Account scroll edges

In progress. Derrick via bb75 Dec 24, 2:39 PM ET. aerobeat-web-ui-xud3, owner pico/session-1916e207-b959-47b5-9d19-a0b68fb43901. Maximum safe integer rounds. Branch fix/account-scroll-1916 from d1f8201. Publisher 81cf. No manual GitHub issue.

Dec 25, 1:37 AM ET — Latest Game passed. Coordinator bb75 confirmed the signed Demo window waits for the UI Demo refresh after Christmas. Publisher 81cf will capture fractional rest and scroll outcome alongside #457 using the signed Demo preset. Review that evidence before closing #461. No account workflow or documentation change needed.

Assembly e96b7586, UI baf5a816, bundle CnBBojVJ. Rebased fix d10e69d retains the performance and switch changes. Combined tree matched and the menu validator passed. Installed synthetic paid evidence: Pico `.review/account24/account-installed/account-scroll-{flat,xr}.json` and matching fractional-rest PNGs. No failures or page errors in 57 desktop and 47 emulated XR frames. Both show the partial profile above birthday and SMS with a faded lower row. Fresh reviewer 6961de26 checked six images and confirmed all 158 partial rows rejected hits and 67 settled whole action targets accepted hits. No action execution, real identity or physical headset claimed. The tracker’s Latest row covers Game; separate Demo verification remains open.

Source checkpoint, Dec 24, 2:48 PM ET: Account now leaves partial rows to the shared mask. The menu validator checks fractional drag release and both endpoints. No changes to account actions, identity or other menus. QA child df6b651b-1bd6-492d-a64e-5d47787b4aa6 prepared desktop wheel and emulated grip captures. Source and regression pushed as 1ef95db. Steward mirror #461.

Dec 24, 3:37 PM ET: Cookie load and lock prevented staging. Backend3 confirmed Spark A cannot safely run a browser during converter phase changes. On Chip, the menu validator passed and Assembly beb7a474 built both versions (DG0hCs8Y baseline, CjmuP25d candidate). Desktop timed out waiting for measured calibration. Emulated Quest reached Home but timed out waiting for the signed-in Account row set. Neither run captured a scroll frame. Returned the browser window to 992441ca and staged route, camera and row diagnostics. Next: use the next approved window to resolve both waits and capture both builds with synthetic adult data only. Use one browser, up to four cores, nice 19 and MemoryMax 4G. Stop above load 20. Retrieve captures and remove owned scratch. Get fresh independent review and bb75 GO before the 81cf handoff.

## Diagnosis and debugging record

Problem and observed symptom: Derrick reports the upper half disappears at rest partway down, leaving Edit birthday and SMS text alerts. Expected: every intersecting row remains clipped and fades at the viewport edge, even when motion ends.

Execution path and root cause: account.js groupList positions the card, rows and progress in movingPart. Wheel and drag can stop between indices. scrollMotion.complete clears busy and paints the same position. Account line 166 then sets absent for any partial card. scroll.js:226 hides it outright, bypassing the existing crop and gradient at 199–209. This explains why a tall profile can leave a large gap. Missing account data is less likely (the same card draws during motion); a missing shared mask is contradicted by the helper. No prior attempts.

Minimal reproduction and verification: scroll an adult Account by less than one card height and let it settle. Compare partial card visibility and input gating against geometry before and after. Check lower rows too. Exact screenshot offset unknown; use several positions and both directions.

Corrective action: omit the absent override. Shared movingPart already culls outside rows and disables partial hits. Related files: src/screens/menu/account.js and scripts/validate-menu-kit-api.js. No user instructions changed.

## Dec 24, 4:21 PM ET — ready for integration

Both waits resolved in the test driver. Calibrate at 1280×720 with held T-pose before resizing to 1600×1000. Reacquire the active top bar and hold the emulated trigger for three frames. Chip browser returned to 992441ca. Local synthetic adult Game captures and row logs: Pico `/tmp/preview1916/qa461/{before,after}/account-scroll-{flat,xr}*`.

Desktop reproduced 12 visibility failures in 56 baseline frames; IWER reproduced 8 in 46. Candidate: zero failures or page errors across 57 desktop and 47 IWER frames. At fractional rest both retain 210 px of profile, plus 36 px of Download on desktop or 78 px of Delete in IWER. Clipped targets stay disabled. Full actions remain selectable. In paired fractional-rest title, full action and arrow regions, 0% of pixels differed by more than 16 in any RGB channel. Fresh reviewer 23a11c1f inspected 24 captures including motion, reverse and endpoints: GO, no changes.

Dec 24, 4:37 PM ET: bb75 approved. Sent 81cf product 1ef95db as a separate Latest step after the current queue. Rebase onto current UI, retaining performance 0794688e and switch-colour changes if landed first. Rerun the menu validator before publishing. Next: review 81cf’s published pins and signed-in fractional scroll evidence before closure. No physical headset or installed pass claimed.

1. Diagnose the reported blank upper half when only Edit birthday and SMS text alerts remain. Fix the Account renderer and protect it with the existing menu validator.
2. Capture real signed-in synthetic Account at top, intermediate, end and reverse scroll on desktop and emulated Quest. Check continuous rows, both fades, hit areas and arrows. Compare unaffected controls to baseline (5% tolerance). Independent review before publisher handoff.
3. Review Latest Game and UI evidence with 81cf. Record results and any documentation impact, push and close once verified.

References: Derrick’s report and existing AeroBeat scroll views, not a new mockup. Native tracker keys account-scroll-flat, account-scroll-xr, account-scroll-latest. Prior rows unchanged.
