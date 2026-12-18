# Replace the old AeroBeat swish

Latest verified · aerobeat-web-ui-5vep · GitHub #426 · session-28e9355b-48f4-48bc-aee9-b7527c358fa6

## Final verification · December 18

Correction: `/review/latest/` was a legacy route, not the current Game. The current manifest at `/review/latest-game/latest.json` confirmed Game 93459c1b. Demo 1f706b90 shares UI 1c752f17. No RC, Live or historical deployment was changed.

Chip Guest desktop and emulated phone opened `/review/latest-game/integration.html` and `/review/latest-ui/` without page errors. Game linked the exact approved 9151-byte ICO (4039dd3d). Demo loaded the approved SVG (11aa7e45) and suppresses the tab icon. The site supplier matched locally. The tracker records game, demo, site, latest-game and review.

Spark-D captured unmodified Chromium with Webcam, VR and Mouse visible. All 16×16 icon pixels matched the approved preview; two pixels differed outside the icon in the browser frame. Cookie `/home/derrick/aerobeat-review/logo/02-latest-game.png` supersedes the playlist preview. Three PNGs and the revised README passed checksum checks. Evidence retained on Pico under `/media/derrick/gambit-sdxc/aerobeat-logo/r2/` (served.png, served93459/, served93459.log, served-tab.log). Removed owned Chip and Spark-D scratch. Fresh served QA 3e7d727f-492c-41cd-ae54-0e6385408821 was confirmed running and completed independent review of the capture script, logs, both native images and eight Guest PNGs. No branding changes requested. The icon matched all 256 pixels. Phone proof is emulation, not physical phone chrome.

## Review history (superseded by served checks above)

December 18, 1:49 PM ET: Derrick approved the logo review, per bb75. The integration Lead has 84d564bc in the next batch. Independent QA ddd6e40c verified both Chromium crops and all requested sizes pixel for pixel. The full window shows the playlist landing, not Mouse/Webcam/VR setup. Keep the approved review as delivered; it does not prove setup or deployment. Close only after the served checks below.

December 18, 1:43 PM ET: Resumed after the context failure. Re-handed unchanged 84d564bc to 467. Latest still serves the old 5e8ac126 icon and integration-BPSfkvfe.js, the same module captured on Spark-D. Next: when 467 serves 4039dd3d, verify Guest desktop and phone and capture the actual tab without overriding its icon. Report to bb75. Goal cap: Maximum safe integer.

Derrick could not see the tab in the old page-only evidence. Replaced those Cookie copies in /home/derrick/aerobeat-review/logo/ with 01-tabs.png (unscaled Chromium crops), 02-preview.png (Latest initial playlist with only the icon link changed in the test browser), 03-icon-sizes.png (16/32/48 ICO and PNG) and README.txt. All four copies matched checksums. The crops match the original display pixels. This is a preview, not deployed proof. Tracker adds review. Fresh QA ddd6e40c-62fd-4bb1-838b-967a03210a73 confirmed running to inspect these images and instructions.

## Earlier checks

December 18: Latest is the review surface. The integration Lead (467) owns the final SDK pin and serving the game. No RC or Live changes. The December 17 inventory and local results follow below.

Assembly branding/5vep-latest 84d564bc replays only the favicon change on 2609a820. The default SDK e3307663 lacked workoutGrade. Building with the requested 4a9e8d42 pin locally resolved it. The approved branding file, integration output and HTTP response matched exactly (4039dd3d, 9151 bytes). Chip Guest desktop and emulated phone opened the linked icon with no page exceptions. The unrelated local playlist warning remained. Cookie copies verified: /home/derrick/aerobeat-review/logo/5vep-r2/local/. Tracker adds latest-game.

Independent reviewer 835f02a7-0ef1-40d1-b7dc-1e2262cc3e5e inspected the local screenshots and recordings and reproduced the ICO exactly at all four sizes. No changes requested. Both Guest views on served Latest Demo loaded the approved SVG (11aa7e45). Cookie copies verified in 5vep-r2/latest-demo/. At 11:05 AM ET, 467 confirmed that 84d564bc matches the branding file and is queued after the VR and compact panel work, not for the next build. No firm date. Next: when 467 sends the served pins, verify the Latest game on desktop and phone, then report to bb75.

1. Linked and claimed the tickets.
2. Inventory game, Demo, SDK, website, email and app icons. Website/email research ad8b2e88-a72b-4fa5-8348-f1f447ce70ee confirmed running. Preview Chart belongs to 06f3.
3. Replace only old marks using shared src/brand artwork. Preserve prior releases, review baselines, other providers and current validation gates. Update affected README and asset references.
4. Check real local game and Demo as Guest on desktop and phone after 467 clears the browser. Compare loaded icons to approved art; save PNG/WebM to Cookie for independent review. Acceptance tracker in owner session: game, demo, site. No installed claim.
5. Record results and push verified topics to bb75 for integration. Latest remains separate.

References: web-ui src/brand/README.md, assembly verification standard and release process. No layout change or new mockup.

## Results · swish-5vep-r1

The site root and Latest game both served the same old favicon (SHA-256 prefix 5e8ac126). Website research finished: ops/deploy.sh takes this file directly from the game. Email already has the approved yellow trace. No independent app manifest or legacy loading/XR mark found. Correction to the initial inventory: Demo 6cc437ca explicitly suppresses the tab icon with data:, rather than inheriting the root. Its provider file already matches SDK 90147e31. No Demo or selector change needed. Historical releases and original art remain unchanged.

Branding f64ff8d on branding/replace-swish-5vep renders the existing provider SVG without changing geometry or color. All four sizes decode. npm run check passed. Assembly 1573dde9 on branding/5vep-game replaces the served copy and keeps all hash/length checks. Provenance check passed. Integration and menu-layouts builds passed and their local HTTP responses matched the approved files. Initial game build failed because shallow SDK history lacked 93b14df; fetched that object and rebuilt with private snapshots. Notified 467 of incomplete generated cache from the initial shared link. No deployment.

After 467 cleared the slot, Chromium opened the local Welcome screens in fresh unauthenticated contexts at 1280×720 and 390×844 (emulated phone). Opening the game’s linked icon returned the approved ICO in both cases. All four sizes matched the resized approved art pixel for pixel. Demo requested the approved SVG on both loads. No page exceptions. The local game showed a daily playlist fetch warning unrelated to the icon. These checks cover the served files, not browser tab chrome or installed devices.

Cookie: /home/derrick/aerobeat-review/logo-replacement/ contains game-desktop, game-phone, demo-desktop and demo-phone as PNG and WebM, plus each direct asset view as -asset.png. All twelve remote copies matched local checksums. Local originals: /media/derrick/gambit-sdxc/aerobeat-logo/captures/. Independent reviewer a6fb451d-08ff-4bbf-a139-ba461eba3174 launched, confirmed running and finished. The reviewer inspected all PNGs and sampled all recordings. Independent regeneration from the approved SVG matched the built ICO byte for byte. No branding changes requested.
