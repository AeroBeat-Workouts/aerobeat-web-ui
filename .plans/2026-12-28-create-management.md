# Manage playlists and uploads in Create

Complete · aerobeat-web-ui-9n43 (#513) · pico/session-c5fe8402-4064-4112-8ebd-ea22b18862a6

3:20 PM ET: Latest 572e297f4 / a1b7375 (De-NOeF5) passed all five installed checks. Account 3 kept the original playlist ID and track after rename. The one upload took longer than the four-minute test window. On the next sign-in the same file was ready, and the updated title and artist persisted. Both named confirmations allowed cancel without a write. Confirming removed only the two test items. Sign-out verified after each run. Captures: .review/create9/out-live. 35d5 verified all six phone categories and rotation on Latest (1xlc). No further upload needed. e9xe remains optional polish.

## Earlier checkpoints

2:56 PM ET: Fresh review elxj (#526) gave GO with existing e9xe follow-ups. All four runs passed. The runner and the staged browser emulator competed for controller positions. Using only the runner’s emulated controllers restored native calibration and the full Create flow. No product edits. Evidence: .review/create9/staged-572e297f. Optional taskLabel simplification can wait for related work. 81cf has the result. Await installation before notifying 35d5 or using account 3.

2:51 PM ET: 81cf staged Game 572e297f / UI a1b7375 (De-NOeF5). Both patches match the approved changes apart from the UI pin. 81cf confirmed 37 music tests, 12 draft and selection tests, and menu-kit validation passed. Phone, desktop and missing-capability flows passed locally. First emulated VR run timed out during calibration before Create; observe released inputs in active XR before posing. Fresh QA child 91ea6883-aa76-41c9-9a45-e86accad4c34 verified running on elxj to review staged captures and request records for both edits and confirmed deletes. Next: give the verdict to 81cf for installation, then run the account 3 checks. Server release 2 is live.

Decision: reuse the builder and six existing panels on Latest fef4afd. No mockups. a1c9 supplies song metadata support; a647 handles the server release with Derrick’s approval. bb75 gives GO; 81cf installs.

12:53 PM ET: Game 9a580983c and UI bda8570 built CKGCvchC. Desktop and emulated XR passed both edits and both cancel/confirm deletes with a synthetic library. Waiting for the controller pose to settle before squeezing fixed the XR test. See .review/create9/CKGCvchC in the AeroBeat workspace for captures and request records. Next: phone and missing-flag checks, then fresh review. Installed acceptance pending. Per bb75, defer the single account 3 upload until server release 2 is live. Use the same upload for edit and delete if enabled. Otherwise check that editing is unavailable and test delete.

1. Check ownership, baseline, API and prior Create work (8qdh, pqbf). Preserve phone layout and Guest behavior.
2. Update create-draft.js, authoring.js and live hosts. Only owner items; never replace a saved playlist with a new copy. Confirm the named item before either delete. Keep failed edits recoverable.
3. Run draft tests and actual local desktop/phone flows, compare with baseline, incorporate feedback and get fresh review.
4. After GO and installation, check Latest Game and UI. One real upload on Latest, test account 3 only. If full, report to bb75, no account switch. Use only task-created data for mutations.
5. Check README and host docs, push owned changes, verify upstream and close after acceptance.

Dec 28: 35d5 owns the single-panel phone dropdown in 1xlc. Integrate that branch before combined captures. Draft coder 92450d2d-d510-47b0-bdfc-d62ca422585b verified running on kl7k (model and tests only). Presenter syntax passed; host and browser checks pending. Include IWER alongside desktop and phone. Chip slot 2 under bb75’s lock, 3G cap, one browser. Account 3 through stdin, sign out afterwards. Server release needs Derrick via a647.

12:06 PM ET: #513 confirmed. kl7k done, phone dropdown merged through 29f3b3f. Assembly aa62d31e1 built with the proposed server contract (37/37 music tests). Local browser files staged on Chip pending the quiet window and 35d5’s checks. Clear stale operation feedback when changing categories and hide pending uploads that have no editable ID. Next: repin UI and run actual browser flows. No hosted writes.

12:31 PM ET: Local Game bf3357d3f and UI 929eb4f passed desktop and phone owner edit, cancel and confirmed delete flows with synthetic data. IWER timed out in calibration before Create. Retry with the integration runner’s settling delay before squeezing. a1c9 confirms deployed baseline already supports visibility. Server branch 4f216dd advertises canEditSongDetails; show coming soon without it and keep deletes available. Next: rebuild, verify both API states, review and request GO. No real login or upload yet.

12:57 PM ET: Phone passed all four local actions with the single-panel category selector. With the flag omitted, desktop showed coming soon, hid song editing controls and still allowed both confirmed deletes. Fresh QA crlf, child 61e85d79-a82a-4c4c-b319-ad97053cbc42 verified running, is inspecting the four capture sets and request records for these behaviors. bb75 confirmed Derrick approved song editing for server release 2. Wait for that deployment and Latest before uploading. Verify both edit and delete on the same upload.

12:59 PM ET: crlf confirmed the functional flows. At 412×810 the single-line song removal warning clipped at “playli…”. The presenter clips each line independently, so split the warning across two lines on portrait phones. Save captures also caught transitions; wait for the list to return before capturing. Next: rebuild, recapture and get fresh review.

1:09 PM ET: UI 48a632d and Game a7be398dd built MbiwpvFF. Menu validation passed. All four local runs passed again, including the missing-capability case. The phone shows the full removal warning on two lines. Fresh reviewer 61d4d085-fae0-4a05-84f1-ad21e2cf5f58 verified running on ggy2 to inspect the updated screenshots and requests under .review/create9/MbiwpvFF. No installed credit yet.

1:14 PM ET: ggy2 gave local GO; bb75 approved 81cf integrating the reviewed commits after 3vjb2. If restacked, check the staged build and get fresh review. Return any changed diff to bb75. On installation notify 35d5 for phone verification and immediately check a new private playlist with a catalog track on account 3. After release 2 use the one real upload for both song actions. Sign out after each session. Nonblocking e9xe covers singular count copy and checking XR warning contrast.

Session tracker keys: edit-playlist, delete-playlist, edit-song, delete-song, upload. Reference: Dec 28 ticket and Dec 17 Create plan. No new release gates.
