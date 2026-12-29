# Direct Upload Song — aerobeat-web-ui-3ar6

In progress. Owner pico/session-c5fe8402-4064-4112-8ebd-ea22b18862a6. Goal cap: Maximum safe integer.
Derrick via bb75, 8:36 PM ET: implement directly on Latest. Next: select Upload Song once and see the form. No mockups. Depend on bfbg.47 shared Search/Weight field from a1c9.

1. Base on UI 5078723 and Assembly 9019815b2. Keep the existing upload form and account checks; remove the extra launch button in authoring and use the shared painter in upload-v2. Preserve category navigation and library entry.
2. Check draft and music tests and run real desktop, portrait phone and emulated VR journeys. Capture initial field, focused caret, input and dismissal. No upload or save. Compare unaffected layout against baseline. Tracker keys desktop, phone, iwer and latest under owner above. No change to existing gates.
3. Fresh artifact review, bb75 GO and installer handoff. Verify both Latest surfaces, account 3 read-only on assigned slot, sign out. Document results and affected instructions, push both branches and close.

QA helper 62603fa5-5b6e-4620-852d-1445e041139e verified running: adapt the prior desktop, touch and IWER driver without submission. Runner returned, syntax checked, staged on Chip. Parent runs and verifies it.

Diagnostic: UI 0f42464 passes 8 draft tests. `validate-menu-kit-api.js:4349` fails “desktop shows the task list and Uploads together”. Its mock discards all uploads and checks the removed create-upload button as the rotation marker. This cannot distinguish rotation loss from the intended removal. No prior fixes. Supply one history item, assert it persists without a launcher through both rotations, and rerun the same validator. The validator passed after this change. Real category-to-form behavior remains a browser check. 4e22 confirmed no pending rights patch to stack; both live.upload and library openUpload are preserved.

References: Assembly verification standard and release process, Search in menu/search.js, prior Create 9n43. Assembly plan of same name covers host edits.
