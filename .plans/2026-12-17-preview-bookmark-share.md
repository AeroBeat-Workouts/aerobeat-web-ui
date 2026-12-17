# Preview Bookmark and Share

In progress — aerobeat-web-ui-fd27 / GitHub #423. Owner session-a07bbd2f-006c-4f3f-b7e9-2cfe5bfbd7f1. Goal cap: Maximum safe integer.

Decision: keep Preview v3 layout and Report untouched. Reuse each host’s account action and share only the selected public content. No publication or test accounts. Next check: waiting for 467 CLEAR. Hold existing .browser.lock with flock -n during each Guest runner. SD root is /media/derrick/gambit-sdxc/aerobeat-bookmark-share. Game on port 4873: from game run node check.mjs desktop phone. Demo on 4874: from root run node demo-check.mjs. Use TMPDIR under SD. Demo uses Harbour Sprint and Neon Fern Rush because Vandalize is not in its sample catalog.

Current game d54ef258 supersedes b5437805. Coordinator confirmed private downloads must remain unlinked. The existing playlist and song descriptions explain why Share is disabled there. 123/123 focused game tests passed; private snapshots rebuilt integration-C819zxM1.js. BeatSaver returned Vandalize by CookedChili as map 2fe5f, 196 seconds, and its public page returned HTTP 200. Browser interaction is still pending.

Pushed assembly game b5437805 (fix/fd27-preview-game), Demo bb881f9c (fix/fd27-preview-bookmark-share). Game tests 122/122 passed and Demo coder delivered 20/20 source checks and a scratch Guest runner. Vite built integration-YUhJdmwP.js and index-DR0zxBb2.js. No browser evidence yet. Game uses the existing Account destination. BeatSaver Search shares its map and catalog playlists use their public provider page. AeroBeat retains its existing Preview links. No new storage or signed-in bookmark behavior. Demo already supported sharing; it now uses the same account destination as its header. No layout change.

1. Link the report and checkpoint isolated SD topics from UI 7937638 and Demo 78a5d085. Confirm game base with 467.
2. Repair Preview handlers and run focused regressions. Preserve signed-in saves, native target eligibility and stale selection guards.
3. After 467 CLEAR, exercise Guest Search → Vandalize by CookedChili → Preview on desktop and phone, plus Demo. Check sign-in and actual shared content. Capture PNG and WebM for Cookie. Tracker keys: game-bookmark, game-share, demo-bookmark, demo-share; local builds only.
4. Review current evidence independently, document behavior and gaps, push topics and report to bb75. Latest needs Derrick’s separate approval.

## Diagnosis (6c4c0789)
Problem: Guest Search → Vandalize → Preview. Observed symptom: Derrick reports both buttons inert. Expected: account screen and a shareable link.
Root cause and evidence: selectSearchResult creates beatsaver-search. preview-share.js returns no callbacks outside aerobeat-api. preview-screen-model.js publishes saved:null and app.js supplies no setSaved. SDK preview-content.js:65 disables both native targets before any browser action. A missing clipboard can separately disable Share; it cannot explain Bookmark. No failed fixes attempted; f0a3d3b7 guards selection but does not lift the source restriction.
Verification test: run focused host checks for Guest vs signed-in eligibility and real link payloads, then click both controls in the built product. Corrective action: use showAccountPlace like the header, preserve current selection checks, and use resolvable provider URLs. Remaining uncertainty: browser behavior and non-service catalog identities.

Demo coder 8e5ed02e-6425-4fc1-841f-7b066d5a4297 verified running: diagnose and repair only Demo handlers and source tests. Parent owns game, builds, browser, review and commits.

References: Derrick’s Dec 17, 1:12 PM ET report in fd27; Preview v3 port #207; historical assembly f0a3d3b7 (Share only).
