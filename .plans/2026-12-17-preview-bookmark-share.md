# Preview Bookmark and Share

In progress — aerobeat-web-ui-fd27 / GitHub #423. Owner session-a07bbd2f-006c-4f3f-b7e9-2cfe5bfbd7f1. Goal cap: Maximum safe integer.

Decision: keep Preview v3 layout and Report untouched. Reuse each host’s account action and share only the selected public content. No publication or test accounts. Next check: identify disabled or missing actions on the current game and Demo hosts.

1. Link the report and checkpoint isolated SD topics from UI 7937638 and Demo 78a5d085. Confirm game base with 467.
2. Repair Preview handlers and run focused regressions. Preserve signed-in saves, native target eligibility and stale selection guards.
3. After 467 CLEAR, exercise Guest Search → Vandalize by CookedChili → Preview on desktop and phone, plus Demo. Check sign-in and actual shared content. Capture PNG and WebM for Cookie. Tracker keys: game-bookmark, game-share, demo-bookmark, demo-share; local builds only.
4. Review current evidence independently, document behavior and gaps, push topics and report to bb75. Latest needs Derrick’s separate approval.

References: Derrick’s Dec 17, 1:12 PM ET report in fd27; Preview v3 port #207; historical assembly f0a3d3b7 (Share only).
