# Replace the old AeroBeat swish

Active · aerobeat-web-ui-5vep · GitHub #426 · session-28e9355b-48f4-48bc-aee9-b7527c358fa6 · Maximum safe integer

Derrick requested replacement on December 17. Next: browser slot requested from 467 for desktop and phone checks. Inventory sent to bb75 before changes. Use isolated SD topic branches only. No rollout until Derrick approves.

1. Linked and claimed the tickets.
2. Inventory game, Demo, SDK, website, email and app icons. Website/email research ad8b2e88-a72b-4fa5-8348-f1f447ce70ee confirmed running. Preview Chart belongs to 06f3.
3. Replace only old marks using shared src/brand artwork. Preserve prior releases, review baselines, other providers and current validation gates. Update affected README and asset references.
4. Check real local game and Demo as Guest on desktop and phone after 467 clears the browser. Compare loaded icons to approved art; save PNG/WebM to Cookie for independent review. Acceptance tracker in owner session: game, demo, site. No installed claim.
5. Record results and push verified topics to bb75 for integration. Latest remains separate.

References: web-ui src/brand/README.md, assembly verification standard and release process. No layout change or new mockup.

## Results · swish-5vep-r1

The site root and Latest game both served the same old favicon (SHA-256 prefix 5e8ac126). Website research finished: ops/deploy.sh takes this file directly from the game. Email already has the approved yellow trace. No independent app manifest or legacy loading/XR mark found. Correction to the initial inventory: Demo 6cc437ca explicitly suppresses the tab icon with data:, rather than inheriting the root. Its provider file already matches SDK 90147e31. No Demo or selector change needed. Historical releases and original art remain unchanged.

Branding f64ff8d on branding/replace-swish-5vep renders the existing provider SVG without changing geometry or color. All four sizes decode. npm run check passed. Assembly 1573dde9 on branding/5vep-game replaces the served copy and keeps all hash/length checks. Provenance check passed. Integration and menu-layouts builds passed and their local HTTP responses matched the approved files. Initial game build failed because shallow SDK history lacked 93b14df; fetched that object and rebuilt with private snapshots. Notified 467 of incomplete generated cache from the initial shared link. Local browser evidence and review pending. No deployment.
