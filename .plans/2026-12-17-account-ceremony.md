# Account setup after email verification

Verified · aerobeat-web-ui-agyb · session-ca2d209b-d492-4504-a922-a6e7b474f997 · goal cap: Maximum safe integer

Decision: Derrick at 6:13 PM ET via bb75: “Account creation is good to go.” Steward recorded approval on #420, comment 7824241816. e5a4 confirmed backend rollout at 6:35 PM ET. Both installed desktop journeys passed (tracker keys latest-demo and latest-game). Demo stayed at 5ccd7870. Game aad9a7d753d65b5bb6c0c27520762edf0124e976 on SDK e478e8e3 now uses signed-in state for non-edit signup instead of a transient click flag. Only Game required a rerun. Local phone and emulated VR results belong to the approved review build, not the installed retest.

At 7:06 PM ET the third free synthetic signup reproduced the case conflict (409). The top bar showed “Handle taken. Try another.” then restored step 2 with the draft intact. A distinct first save succeeded (200). Explicit consent succeeded (200) and reached Home. Both sign-outs verified. Browser released; no fresh slots remain. Independent reviewer 564efb3a checked all eight captures and the log with no actionable feedback. Evidence: /media/derrick/gambit-sdxc/aerobeat-ceremony/installed-retest and installed-retest.log. No hosted email redirect, physical keyboard, exact toast timing or unchecked Game click claim. The earlier diagnosis below is resolved. Steward owns external closure.

Installed diagnosis: two free synthetic signups reached Home after explicit consent. Case-only conflict returned 409 and kept the draft but showed no message. Both local and global sign-outs verified per session. Direct token entry bypasses signIn, and app.js:1389 gates accountCreation on an in-memory explicitSignIn flag, initially false. SDK onboarding-shell.js:241 drops feedback without a tracker. This explains the missing top bar across steps, rather than a transient toast timing issue or server failure. Prior local Game used an explicit click instead. Real redirect persistence is unproven. Recommend signed, non-edit signup detection and retest with a fresh account. Evidence under /media/derrick/gambit-sdxc/aerobeat-ceremony/installed-game and installed-demo with sibling logs. Fresh QA 8acb8f63-fc46-48bd-9404-81cce465a1c1 verified running, reviewed 17 screenshots plus both logs and confirmed Demo PASS, Game partial. No Game tracker or conflict feedback visible. Direct synthetic entry does not establish a failure on the explicit Account route. Capture immediate rejection, tracker restoration, checked consent and Home in the retest.

Demo: 467 requested a separate adapter on menu-layouts 70440b9f. Pushed review/agyb-demo420 5ccd7870 and sent entry steps. New account alone uses the Game adapter and birthday helpers from 088ccd3b. Returning and edit are unchanged. Demo built against UI 7e4599f and again on narrowed SDK e478e8e3. All 27 existing Node tests passed on each. Local Pico desktop passed under 467 CLEAR; lock released. Standalone used the existing test picker opener, then actual clicks from Guest through New account, three native date choices, Back retention, suggestion, format/reserved/taken rejection and Sky_7#4821. Disabled Continue had no projected target, so the runner clicked its visible centre and verified no advance. Explicit consent reached Home. Evidence: /media/derrick/gambit-sdxc/aerobeat-ceremony/demo-pass and demo-final.log. Fresh desktop capture QA 8e7c2482-60c3-4ebd-83f4-09202ed436cb verified running, then found no actionable mismatch in 10 captures and the journey log. The log alone omits date equality and the unchecked click; the passing runner asserts both. Demo tested suggestion selection then custom save, not suggestion-only save.

Derrick’s 5:00 PM ET corrections (quotes in agyb) are built and exercised on assigned Spark-D. Fresh QA 480ee7f7-d043-4a85-aedc-e7a7cd9c9658 verified running, then returned GO after 24 captures and three journeys. The disabled Back is faint during XR typing and tracker labels are small but intact. No blocking mismatch. The tracker returned after top notices. Cookie R2 refreshed with 55 image links and 59 checksum-verified files. Spark scratch removed (427 MiB).

Both coders returned. Isolated review/agyb-ceremony UI 7e4599f and assembly 088ccd3b pushed and verified. API 56116f0 remained local. Menu-kit checks, 20/20 adapter tests and integration build passed. The preserved account guard fixed test 5. Desktop and phone opened all three native selectors. Desktop retained date on Back and handled reserved 400 and taken 409 before saving Sky_7. Phone rejected Bad! locally and saved rapid_river. Guest IWER focused Handle, committed native composition and submitted Sky_7 only after Confirm. All three returned Home after explicit music consent. See /media/derrick/gambit-sdxc/aerobeat-ceremony/r3-final.log. No physical headset check. The 12 full-frame R1 differences span 10.25–33.99%, above 5%; intentional redesign, animated scenery and random handles mean these are diagnostic only, not approved golden matches.

Problem: Handle has small preview text, inline feedback and a drawn VR keyboard. Reproduce by editing a custom handle and confirming a taken name.
Root cause: app.js sets view.error and onboarding-v2 translates it to inline status. The SDK header registers toasts but the ceremony uses stepTracker instead. requestName selects a drawn keyboard in XR. Prior contrast work addressed opacity, not size or input choice. Server rejection works; the route, not the response, determines placement.
Verification: check field font against Setup, invalid and rejected name feedback replacing and restoring the tracker, native input focus and composition/change in IWER. Actual Quest OS keyboard display cannot be inferred from IWER.
Action: reuse 953cbf6 from 5621577e for the tracker and 77ae440 from 94d71c0 for native entry. Coder e9a18608-3582-4120-ac74-42f9501cb5e3 (preview and body) and 509afca8-a637-4abf-820e-5b04f58ee511 (native adapter) verified running. Parent owns toast, integration and review.

Adapter regression: test 5 expected no ob-tracker for firstRun without accountCreation but found a live bar. A flat Handle fixture reaches buildChrome with no sign-in; the attempted unconditional route check bypasses the explicit account guard. No toast or XR input is present, ruling out those paths. Restore the original guard and retest this fixture, real signed-in feedback and Guest IWER. Whether the real tracker restores after four seconds still needs browser verification.

After approval: confirm API readiness with e5a4 and current pins with 467 before testing latest-ui and latest-game. Local acceptance keys: birthday, handle, rights, journey. Scope from Derrick via bb75 at 4:14 PM ET. Exact quotes in agyb for #420. Keep age rules, optional day, under-13 guest notice and explicit music consent. No real accounts, shared main, RC or Live. Round one evidence is historical only.

1. Flat web: open native per-field birthday selectors. Remove mobile decade jumps. Keep controller adjustments in immersive VR. Signup uses one Confirm without Cancel or a second confirmation.
2. Handle: allow custom input or a suggestion, then Confirm. Back returns to birthday. Use “Pick a suggestion, or set your own”. Coordinate profanity, reserved names and uniqueness with API owner e5a4.
3. Narrow VR center and footer to desktop proportions and show the progress panel. Parent owns assembly flow, contracts and validation. Verified running: birthday coder a8194edb-7dfc-47f1-b1c8-1a144ab84027, handle coder 209656a7-e0f7-4ed7-9584-6eb2568aec51, VR panels coder c037818c-3c10-4b6a-bb56-5698ff1ded68.
4. Build locally. Test desktop, phone and Guest IWER on assigned Spark-D CPU under ~/aerobeat-captures/.lock. Independently review actual captures. Copy to Cookie /home/derrick/aerobeat-review/account-ceremony-r2/. Update docs and tickets. Only after Derrick approves, coordinate both Latest surfaces with 467.

## R2 local review candidate

UI 45127ba + assembly 50b74e8e + synthetic service 56116f0. No shared changes. Menu-kit passed, adapter suite 19/19, integration build passed. All three CPU journeys reached Home. Desktop Back resubmitted exactly the selected birthday, Admin got 400 and LOCAL_LEGACY got 409 before Sky_7 succeeded. Phone saved a suggestion; XR typed sky with the controller. Both flat profiles opened all three native selectors. VR omitted day. All required explicit consent. Actual captures are in review/account-ceremony-r2/after; 52 review files verified on Cookie. Log: /media/derrick/gambit-sdxc/aerobeat-ceremony/r2-final.log. Fresh QA 4eef18bd-6c0d-498a-b787-fd97db4a89ae inspected 18 final images and the log. No blockers: conflict feedback and VR caret were readable, panels aligned and consent enabled Continue only after checking. Small VR tracker and placeholder, dim inactive Back during typing and generic reserved-name feedback were minor observations. The final run did not exercise under-13, profanity or phone custom typing. A prior guard run covered phone custom typing.

Against round one, full-frame changes for birthday, handle, rights and checked were 13.23/24.50/14.78/15.18% desktop, 19.13/26.36/10.52/10.40% phone, 28.01/35.34/32.35/32.29% VR. Above 5%; not a golden match. Deliberate layout differences, new tracker coverage, randomized names, renderer and moving world contribute. No approved signup golden, hosted email, physical headset or Latest claim.

## R2 fresh review

QA 9986a043-427b-4b9a-a338-87906b80760d verified running, then inspected 17 local screenshots and journey log. UI 1cec157 + assembly 50b74e8e passed all three journeys including native selectors, retained date on Back, 400/409 retry and controller typing. No clipping. Follow-up API 56116f0 rerun started.

Problem: two hard-to-read Handle states.
Observed symptom: dark red desktop conflict and faint text/caret during VR typing.
Root cause: handle.js uses fixed #B3261E on dark blue and disables the field while keyboard owns focus. kit.js applies 45% opacity to disabled parts.
Evidence: desktop-error409 and iwer-keyboard vs iwer-draft. Same font after Done is readable, so this is not a font load issue.
Failed approaches: initial R2 disabled styling mutes input and display together.
Corrective action: preserve target blocking but display active entry at full opacity. Use body ink for signup feedback.
Verification test: rebuild, repeat conflict and controller entry, inspect new screenshots independently.
Related files/components: handle.js, kit.js.
Remaining uncertainty: legibility after rerender.

## R2 browser check

UI 1cec157 and assembly 4e0fa82 pushed to isolated review topics. Local build and adapter rerun succeeded. No shared pins changed.

Problem: Spark-D desktop setup → mouse → Home → top bar did not reach Account.
Observed symptom: “page.waitForFunction: Timeout 25000ms exceeded” at ceremony-local.mjs:86.
Root cause: unconfirmed. Most likely click before the CPU renderer registers hover. A second possibility is that the projected center misses the Guest subregion. An API failure is less likely as no sign-in was attempted.
Evidence: Home still visible with v2-top-bar#13 live. The harness clicked and moved away immediately without checking the target under the pointer.
Failed approaches: R1 harness timing only.
Corrective action: instrument hover before clicking, point at the Guest area if needed. No product change.
Verification test: require actual hovered target before clicking and confirm Account route, then exercise signup.
Related files/components: local harness, Home Guest target.
Result: waiting for actual hover and holding the mouse through a frame reached Account at the unchanged center. All three journeys reached Home with three successful writes. Desktop and phone reported :open for all three native selectors. IWER saved a suggestion. First captures used the previous API.

Problem: desktop tracker obscured, phone tracker missing, and Handle Back would restore January/default year instead of the selection.
Observed symptom: desktop-birthday.png shows “Opening sign-in…” over step 2. phone-handle.png has no steps. ageAction resets the selected date immediately before opening Handle.
Root cause: the synthetic sign-in completes without navigating away, so the zero-timeout notice survives. Phone used token injection instead of Account so explicitSignIn stayed false. Back invokes showAgePlace on the reset draft.
Evidence: say(), explicitSignIn, ageAction and resetBirthdayDraft in app.js. VR already has the tracker; layout is not the cause.
Failed approaches: direct phone token provides no explicit sign-in intent. Waiting cannot clear an indefinite notice.
Corrective action: drive Account on phone, clear the opening notice when sign-in resolves, retain date only in the Handle closure for Back.
Verification test: check unobstructed steps, Back and reconfirm the same date, rejection and retry on synthetic API. Type via XR controller.
Related files/components: app.js and local harness.
Remaining uncertainty: API owner is correcting a concurrent rename issue before integration.

## R2 source diagnosis
Problem: `node --test test/integration-onboarding-v2.test.js` fails tests 15 and 17.
Observed symptom: “age-cancel exists” and “handle-more exists”.
Root cause: the fixtures press obsolete signup targets. Signup now uses one Confirm and Handle uses Back/Confirm. Edit keeps Cancel and confirmation.
Evidence: fixture.press looks up parts by name. buildChrome deliberately excludes those two names in signup. An inactive target would still be found, and the other 17 tests pass.
Failed approaches: none; first R2 run.
Corrective action: check absence on signup and retain edit coverage. Check draft, busy guards, Back and explicit save separately.
Verification test: rerun the adapter suite and then actual integrated flows.
Related files/components: onboarding-v2.js and integration-onboarding-v2.test.js.
Remaining uncertainty: trusted picker gestures, actual XR layout and server responses need built-flow checks.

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
