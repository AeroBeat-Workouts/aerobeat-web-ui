# Direct Upload Song — aerobeat-web-ui-3ar6

Complete. Signed-in Latest Game integration-uqVjgSoM.js passed direct entry, focus, 28-character input, Enter and Close at 10:10 PM ET. No music writes. Sign-out verified. Owner pico/session-c5fe8402-4064-4112-8ebd-ea22b18862a6. Goal cap: Maximum safe integer.
Derrick via bb75, 8:36 PM ET: implement directly on Latest. Next: select Upload Song once and see the form. No mockups. Depend on bfbg.47 shared Search/Weight field from a1c9.

1. Base on UI 5078723 and Assembly 9019815b2. Keep the existing upload form and account checks; remove the extra launch button in authoring and use the shared painter in upload-v2. Preserve category navigation and library entry.
2. Check draft and music tests and run real desktop, portrait phone and emulated VR journeys. Capture initial field, focused caret, input and dismissal. No upload or save. Compare unaffected layout against baseline. Tracker keys desktop, phone, iwer and latest under owner above. No change to existing gates.
3. Fresh artifact review, bb75 GO and installer handoff. Verify both Latest surfaces, account 3 read-only on assigned slot, sign out. Document results and affected instructions, push both branches and close.

QA helper 62603fa5-5b6e-4620-852d-1445e041139e verified running: adapt the prior desktop, touch and IWER driver without submission. Runner returned, syntax checked, staged on Chip. Parent runs and verifies it.

Diagnostic: UI 0f42464 passes 8 draft tests. `validate-menu-kit-api.js:4349` fails “desktop shows the task list and Uploads together”. Its mock discards all uploads and checks the removed create-upload button as the rotation marker. This cannot distinguish rotation loss from the intended removal. No prior fixes. Supply one history item, assert it persists without a launcher through both rotations, and rerun the same validator. The validator passed after this change. Real category-to-form behavior remains a browser check. 4e22 confirmed no pending rights patch to stack; both live.upload and library openUpload are preserved.

### Local verification and rollout decision
UI 50119bb includes shared Search painter 4a1007d. Assembly 1fd98d69f built integration-DYR6Jynn.js. Source validator and staged desktop, portrait and IWER journeys passed. Fresh reviewer 7dc9dbb3-9584-4ad6-a436-1acf17eb279c reviewed all 15 candidate images against the original field, driver and logs. No actionable mismatch: one category selection, outlined field, visible flat caret, VR xy entry, Enter retained text, Close returned to Test Track history. No writes. This covers scripted phone typing and emulated VR, not a native phone keyboard or physical headset. See Assembly plan for evidence paths and separate baseline guard issue wrytn. bb75 approved rollout at 9:28 PM ET. 81cf owns both merges and installation. 81cf cleared a staging mismatch and confirmed installation at 9:46 PM ET. Latest UI demo index-ClPyy0EJ.js and Latest Game integration-uqVjgSoM.js both passed Guest Create. The demo bundle is unchanged; only the Game check identifies the new integrated build. The signed-in result above completes all four required checks.

References: Assembly verification standard and release process, Search in menu/search.js, prior Create 9n43. Assembly plan of same name covers host edits.
