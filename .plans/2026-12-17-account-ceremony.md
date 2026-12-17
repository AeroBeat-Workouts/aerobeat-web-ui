# Account setup after email verification

In progress · aerobeat-web-ui-agyb · session-ca2d209b-d492-4504-a922-a6e7b474f997 · goal cap: Maximum safe integer

Decision: prepare a local candidate only. All six previous journeys passed. Review found faint guidance. Rebuilt 92097829 + abfe59b; all 19 onboarding tests passed. All three corrected candidate journeys passed. Fresh review found no actionable product issue. Sent to the Coordinator for Derrick’s decision. Cookie review now includes refreshed baseline VR. Await Derrick’s design decision through the Coordinator. No real accounts, changes to age or consent policy, RC or Live. Derrick decides before 467 integrates.

## Work and references
1. Confirm shared type and approved pre-shell style. Research worker ee3d8ea4-1ee6-46a1-94f3-56f726285e84 verified running: compare plans, Beads and code. Steward 839 linked UI #420. The worker found no post-code golden. Use the Setup hierarchy from xqm.37.41.12 (#259), metrics.js and setup.js: desktop/phone/VR H1 40/44/55, H2 32/34/45, BODY 24/28/38. Keep secondary detail at least 18/22/25. Hide the empty field and disabled voice/keyboard when the host offers only suggestions. Present each name as a full-width choice.
2. Record the existing flow on the Latest pins supplied by 467 (assembly 92097829, UI 90147e31). Use the browser queue.
3. Use shared menu screens and controls to give each step a clear question, readable choices and visible actions. Keep the progress cue, confirmation, guest exit and explicit consent. No new authentication flow.
4. Run focused tests and compare before/after desktop, phone and Guest IWER. Document candidate captures locally under review/account-ceremony, not in Git. Obtain independent review. Tracker keys: birthday, handle, rights, journey. Follow assembly verification standard (Nov 30); candidate images are not accepted goldens.
5. After approval only, verify both Latest surfaces with 467. Update documentation, tickets and topic branch. Never merge shared main here.

## First local build and test diagnosis
467 refreshed Latest to 92097829 with UI 90147e31. Built that pair and the candidate c98d368. All 19 assembly onboarding tests passed. Browser queued with 467.

Problem: npm run check:menu-kit fails in validate-menu-kit-api.js:5191.
Observed symptom: AssertionError [ERR_ASSERTION], + 40, - 28; same white color, centered at 355.
Root cause: createAgeNoticeScreen now wraps and paints at Setup H1, but the assertion expects legacy H3. The expected instruction size also uses the old midpoint instead of BODY.
Evidence: desktop metrics map H1 to 40 and H3 to 28. Wrong-profile and positioning explanations are unlikely because the observed value and unchanged geometry match the new desktop contract exactly.
Failed approaches: restoring the missing renderer dependency enabled the test; it was not the size failure.
Corrective action: check the new H1/BODY sizes and matching wrap pitch without removing geometry, overflow or disposal checks.
Verification test: rerun npm run check:menu-kit across all three profiles, then inspect actual game captures.
Related files/components: age-notice.js, metrics.js and validate-menu-kit-api.js.
Result: the full menu-kit check passed with the corrected age notice sizes and a new desktop, mobile and VR regression for three full-width Handle choices. It checks spacing, IDs, hidden fourth target and return to entry mode. This is source-only evidence.

## Local game runs, 11:24 AM ET
Desktop 1366×768 and touch 390×844 completed both builds, including More and return to Home. The local API recorded exactly one successful save per step. Age was not saved before Yes. Continue became selectable only after checking the statement. Local captures: review/account-ceremony/{before,after}. No real email, accounts or deployment.

Desktop used Account → Sign in with a synthetic provider. The Opening sign-in notice stayed over the tracker because the fixture does not navigate away. On phone, Setup needed multiple down taps. The profile tap did not leave Home, so the successful phone runs used the verified-token hook at Home and do not prove explicit sign-in or tracker appearance. Some captures show the reveal animation. These are not approved goldens.

## Contrast review and restart point
Reviewer 95470290-5794-48dc-9a55-6c46090eeeaf inspected 20 flat captures and both Setup references. No clipping or lost controls. The date and consent guidance looked faint on phone. UI 86abd9f uses bright bold BODY for the notice detail and primary ink for consent guidance. Menu validation first expected muted #BFE3FF rather than the new #FFFFFF at the same size. Corrected that color assertion; full menu checks and assembly onboarding tests passed. Rebuilt 92097829 + 86abd9f. Prior captures and functional pass apply to c98d368 only.

## Guest IWER, 11:56 AM ET
The local game (92097829 + 86abd9f) completed signup in emulated VR with a synthetic verified user. Controller selections reached Home. Age, handle and rights each saved once successfully. No age save before confirmation or rights save before consent. This is functional evidence only, not a headset test.

The browser screenshots were black during VR because the eye views render to a separate WebXR layer. The local runner now uses assembly’s captureVrSmokeFrame helper to save left-eye and stereo images. Syntax and helper extraction passed. Actual capture remains unverified.

## Local comparison, 1:06 PM ET
With 467 clearance, ran `bash scripts/ceremony-run-local.sh <before|after> <iwer|desktop|phone>` from /media/derrick/gambit-sdxc/aerobeat-ceremony/aerobeat-web-assembly. Released the browser after six successful runs. All six returned Home and saved each step once. Left-eye and stereo images now show the real WebXR layer. The desktop synthetic provider notice still overlaps the tracker. Phone and VR start from a verified identity, not an email redirect.

`node scripts/ceremony-compare-local.cjs desktop phone iwer` compares 90147e31 to 86abd9f on assembly 92097829. Full-frame changed percentages for Birthday, confirmation, Handle, rights and checked rights respectively: desktop 0.54/2.53/18.41/15.29/15.56; phone 1.69/1.98/10.90/1.75/1.55; IWER 7.65/10.30/13.73/11.65/12.40. Changes include animated water, moving objects, random names and intended redesign. Values above 5% require inspection, not automatic acceptance. No approved post-code golden exists.

Fresh QA c0ebc4fc-b382-4a6d-9352-776cab8943e0 verified running: inspect real before/after images, Setup references and logs for contrast, distortion, usable actions and consent. Reviewed all 30 states and Setup references. No clipping or distortion. The helper text was faint, especially in VR. UI abfe59b uses white body text for suggestion help, the rights caption and required guidance. The menu suite passed. The local harness now points the controller away before screenshots and checks for no rights save between checking and continuing. The optional day and phone arrow observations concern unchanged controls. The synthetic tracker limitations above remain; these runs do not prove the provider redirect.

## Corrected candidate, 2:07 PM ET
All three candidate runs completed through Home. The new assertion confirmed no rights write between checking the box and choosing Continue. VR now shows the action labels without the pointer over them. Fresh QA 90b4f36e-2dbd-4aec-b94a-2639b76e9100 verified running to review all 15 candidate states for readability, controls and clipping against Setup and prior screenshots.

Against 90147e31 the new full-frame percentages in the same order are desktop 4.67/11.92/20.31/15.57/15.92 and phone 2.38/2.99/12.60/5.18/5.42. QA inspected all 15 candidate screenshots and confirmed no clipping, distortion or remaining in-scope defect. More was pressed, but the refresh itself and Cancel/Change were not tested. On Cookie, open `/home/derrick/aerobeat-review/account-ceremony/index.html`. All 55 copied files matched by SHA-256, including the comparison page with 30 screenshot references. Review files stay outside Git.

## Refreshed baseline VR, 3:10 PM ET
With 467 clearance the baseline completed through Home again. Browser released. Save, Yes, Change, Cancel and More are unobscured in the refreshed images. Against abfe59b, the five full-frame changes are 17.21/18.58/22.06/17.79/19.66%. These compare two different designs in a moving scene, not an approved golden. Updated the Cookie baseline images and verified all 55 files again. Next: await Derrick’s decision. If approved, confirm pins with 467 and exercise both latest-ui and latest-game.
