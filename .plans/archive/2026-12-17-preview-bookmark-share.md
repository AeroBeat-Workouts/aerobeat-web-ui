# Preview Bookmark and Share

Dec 18 — Latest Guest checks passed 4/4 on Game 65a02659 and Demo 9371326b with UI 2bcbd1dd. Development manifests and status pins matched before and after testing. This result covers #423 only, not overall release health.

1. Complete: replayed Game on 2609a820 and Demo on adb14347 with UI 4a9e8d42 unchanged. Demo coder ae041c3a-deae-4f25-a6ce-e20df96cfa5a finished.
2. Complete: local Guest checks and review; captures on Cookie.
3. Complete: pushed both branches and handed to 467, who queued publication after VR checks.
4. Complete: 467 published latest-game/integration.html and latest-ui/. Notified bb75 after confirming publication.
5. Chip Chromium under the assigned browser lock: desktop Guest found CookedChili’s Vandalize, copied https://beatsaver.com/maps/2FE5F and reached Account with Sign in via Bookmark. Demo desktop and touch-emulated phone copied eight playlist/song Preview links for search-1 and search-4. All four Bookmark checks reached sign-in with the correct return ID and unchanged saves. Clipboard fallback only; no native share sheet or recipient reopening claim.
6. Cookie /home/derrick/aerobeat-review/fd27-dec18/served/ holds checksum-verified logs, 20 PNGs and three journeys. Removed Chip scratch. Fresh QA 35e61a06-01f4-4e24-9dbe-26d6d4864533 verified running, then returned GO on all four installed checks after inspecting both runners, logs, screenshots and recording end frames. No product changes requested. Optional scratch runner improvements for reuse: seed the Game clipboard, assert account-signin directly and keep only one Game video. Parent verified both host pins. No new follow-up needed. Existing za9p remains separate: verify portrait Setup on a physical phone before changing it.

Both assembly topics pushed and sent to 467: fix/fd27-latest-game 79296958 (includes 9cfe7a23; kept provider icons beside the private notice) and fix/fd27-latest-demo 9371326b (kept scoreboard tests and sign-in). Game host and Share 129/129 after including design/integration-research fixtures. Demo preview-choice 11/11. Game default snapshot e3307663 lacked workoutGrade; built locally with 4a9e8d42, leaving the final pin to 467.

Chip local 4/4: integration-DRYAXft9 desktop Guest Search Vandalize copied map 2FE5F and opened Account with Sign in. Demo index-C2wp-Qzg desktop and phone copied eight playlist/song links across both providers and opened sign-in four times without saving. Cookie /home/derrick/aerobeat-review/fd27-dec18/ holds the captures and logs. Reviewer e1f91e7f-56cb-4f34-9cba-8ad0ea6d88b7 verified running, then returned GO on both diffs, Guest logs, 20 PNGs and three videos. No product changes requested. Clipboard reads verify payloads, not native share sheets. No change to user docs or layout.

Local review — aerobeat-web-ui-fd27 / GitHub #423. Owner session-a07bbd2f-006c-4f3f-b7e9-2cfe5bfbd7f1. Goal cap: Maximum safe integer. Tracker keys: game-bookmark, game-share, demo-bookmark, demo-share.

Derrick’s Dec 17, 1:12 PM ET report: as Guest, Search → Vandalize by CookedChili → Preview had two inert actions. Bookmark should open the same sign-in destination as the header. Share should work on public songs and playlists from either provider without requiring an account.

## Delivery

1. Linked the report and isolated topics on Pico SD at /media/derrick/gambit-sdxc/aerobeat-bookmark-share. Preview v3 UI base 7937638, game 6c4c0789, Demo 78a5d085. No layout or Report changes.
2. Pushed assembly fix/fd27-preview-game through d54ef258 (includes b5437805) and fix/fd27-preview-bookmark-share at bb881f9c. Demo coder 8e5ed02e-6425-4fc1-841f-7b066d5a4297 handled Demo source and tests. Parent verified builds and browser journeys.
3. Captured Guest desktop and touch-emulated phone on Spark-D with headless Chromium and software rendering under bb75’s CPU claim. Held the common browser.lock for each run. Copied and checksum-verified 24 PNGs and four journey.webm files in Cookie /home/derrick/aerobeat-review/preview-bookmark-share/ under game-desktop, game-phone, demo-desktop and demo-phone. Removed temporary Spark-D fd27 directory and stopped loopback servers.
4. Independent review passed: 8a52d261-a1ec-4b3b-82f8-1b85e21024eb inspected both diffs, logs, runners, 24 PNGs and samples of all four videos. No actionable product changes. Updated the stale browser status. Game browser coverage is the Search wrapper’s playlist Share; individual game songs and private downloads were tested in source. No deployment. Coordinator owns integration; Latest requires Derrick’s approval.

## Diagnosis and repair

The game created a beatsaver-search wrapper with no public playlist ID. preview-share.js only accepted aerobeat-api. preview-screen-model.js published saved:null and app.js omitted setSaved. SDK preview-content.js disabled both targets. Historical assembly f0a3d3b7 only guarded stale selection.

Guest Bookmark now opens each host’s existing Account action without saving. Signed-in saves are unchanged. The game shares the public map for Search, the provider page for BeatSaver playlists and songs, and the existing Preview link for AeroBeat service content. Private downloads remain unlinked with an explanation. Demo already supported both providers’ Share actions. Stale selections and cancelled shares remain guarded.

## Verification and limits

Game: 123/123 focused host and share tests passed. Local integration-C819zxM1.js: spark-game2.log desktop and spark-phone6.log phone both found CookedChili’s 196-second Vandalize via live Search. Share copied https://beatsaver.com/maps/2FE5F and Bookmark opened Account with Sign in. BeatSaver resolved the uppercase ID to 2fe5f and returned HTTP 200. The first harness expected lowercase; the assertion was corrected after checking the provider. Unrelated AeroBeat catalog and readiness requests failed on loopback. The game’s other provider paths and account variants were covered at source level, not through live signed-in sessions.

Phone Search through Account used 390×844 touch after onboarding at 1366×768. Portrait Setup clipped Mouse during initial attempts. Follow-up aerobeat-web-ui-za9p asks for a physical phone check. No Setup change in this fix.

Demo: 20/20 focused tests passed. Local index-DR0zxBb2.js: spark-demo2.log verified eight clipboard payloads for playlist and first song on both providers and both viewports. Guest Bookmark reached signin with the correct return ID and saved set unchanged four times. Demo uses Harbour Sprint and Neon Fern Rush because Vandalize is absent from its sample catalog. Allowed software rendering to settle before clicks. Browser evidence covers clipboard fallback, not native share sheets. No test accounts, installed acceptance or release.
