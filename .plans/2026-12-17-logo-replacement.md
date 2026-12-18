# Replace the old AeroBeat swish

Latest verification in progress · aerobeat-web-ui-5vep · GitHub #426 · session-28e9355b-48f4-48bc-aee9-b7527c358fa6

December 18: Latest is the review surface. The integration Lead (467) owns the final SDK pin and serving the game. No RC or Live changes. The December 17 inventory and local results follow below.

Assembly branding/5vep-latest 84d564bc replays only the favicon change on 2609a820. The default SDK e3307663 lacked workoutGrade. Building with the requested 4a9e8d42 pin locally resolved it. The approved branding file, integration output and HTTP response matched exactly (4039dd3d, 9151 bytes). Chip Guest desktop and emulated phone opened the linked icon with no page exceptions. The unrelated local playlist warning remained. Cookie copies verified: /home/derrick/aerobeat-review/logo/5vep-r2/local/. Handed to 467. Next: check both served Latest pages, review evidence independently and report to bb75. Tracker adds latest-game.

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
