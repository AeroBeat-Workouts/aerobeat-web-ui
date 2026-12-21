# Settings icon controls

In progress — Derrick's Dec 21 requests, aerobeat-web-assembly-gxulv and aerobeat-web-assembly-ccrwk. Lead session-dd3b5131-dceb-44e7-a05a-ef9ac29c3702 owns tracker stick, grip, preview-flat and preview-xr. Goal cap: Maximum safe integer.

1. Trace missing VR input and reuse existing list handling in icon-selector.js. Preserve arrow controls and selection.
2. Remove Avatar and both counters from the preview. For aerobeat-web-assembly-bkn8a reuse that card for the personal profile with real player data. The selected icon must reach top navigation immediately and on reload (tracker nav, personal). Use synthetic auth only.

Added aerobeat-web-assembly-4e84r (tracker achievements-xr): apply the same flat center placement to Achievements as Avatar without flattening the side panels. Verified running: f0343cad-5bb4-4465-b4ba-431c7f9c2e3b owns personal profile, f52e796e-1621-4493-8762-5f25729b8ec0 surveys placement, 800a18ac-94d9-47c4-b950-c3370f4874bf prepares panel journeys. Installed checks: latest-game and latest-demo.
3. Compare frozen Latest (UI e0c6229, Game 4acb3fdc, Demo 7a1b3200) to local builds on Cookie. Use menu-kit checks and Guest browser journeys in both hosts, flat and stereo IWER, with real thumbstick and grip input and before/after captures. Obtain independent artifact review. Check docs for affected guidance.
4. Hold handoff until bb75 clears the freeze. Then integrate through 81cf, repeat on both Latest hosts, document results, push and close.

Added aerobeat-web-assembly-pmkxy (tracker categories): only the 35 approved categories are browsable. Keep old icons available to draw saved selections. Coder 40e5397f-8669-40fc-a07b-da5358a022de verified running, completed preview-only patch, diff reviewed. QA 6606c82f-7efa-42b9-ae9c-84c1b500ed53 verified running, adapting existing journey for all three requests.

Added aerobeat-web-assembly-xu93u (tracker settings): remove only the Theme collection entry from settings.js. Keep Theme, saved choices and unrelated routes intact. Verify the end of Settings in both modes on each host.

Added aerobeat-web-assembly-ntlkc (tracker camera-flat and camera-xr): use the Goal panel's solo width for Camera Menu Controls, preserve text and controls without clipping. Check both hosts.

Added aerobeat-web-assembly-8dowf (tracker avatar-xr): Avatar center faces directly forward in VR; retain side yaw and control alignment. Camera coder 89f75daf-75ad-4dc5-92fd-6ab26bbcb670 handles reflow only.

Added aerobeat-web-assembly-2o3pg (tracker audio and survey): use Goal width for Audio, audit remaining Settings widths and rotations; report other offenders before changing them. Avatar coder a52433da-3428-41f5-b1c9-27d43953f771 and camera coder verified running.

## Expanded width scope — 2o3pg

Survey reported to bb75 at 1:20 PM ET before edits. At 1:21 PM ET bb75 approved all surveyed solo widths, using Goal’s homeCentre. Preserve split widths, side yaw and existing behavior. Privacy/Sharing (Game too narrow in VR, Demo too wide), More, Privacy Policy, Info and download/delete steps: 6a08e5e5-ee01-4b02-a30a-0304cdeddebd. Multiplayer adult, child and age gate plus Birthday: 46537a46-9304-48c5-bb6b-d7c07ce37b6c. Family list/confirmations and Friends safety: f52e796e-1621-4493-8762-5f25729b8ec0. Guest and signed-in Account: f0343cad-5bb4-4465-b4ba-431c7f9c2e3b. All verified running. Inspect legal copy and button reachability, then deliver before/after contact sheet. Tracker keys solo-privacy, solo-age, solo-family, solo-account.

Frozen Game and Demo captured on Cookie in flat and IWER. Both stereo journeys reproduced unchanged category labels on stick and grip, ending in Classics, Nature and Achievements. Shared kit uses the existing frontFacing flag for right-offset main panels; setting it on Avatar and Settings Achievements only keeps the left columns angled.

## Diagnosis — gxulv
Problem: Settings > Icon left list. Observed symptom: “not scrollable using the thumbstick or the grips in VR”. Expected: point at rows, move stick or squeeze and drag to browse without selecting. Root cause: the host routes rays to getScrollRegions, but buildList only mutates offset inside the two arrow callbacks. No scrollMotion region exists for the host to hit. Evidence: icon-selector.js buildList versus country.js lines 121–139 and scroll.js registerRegion. Failed approaches: no prior input fix; trigger-only catalogue checks never exercised gestures. Alternative host mapping or side-panel ray errors are secondary, since even a correct ray lacks a region. Verification test: compare painted rows on frozen and patched builds after each gesture, then select; check stops and teardown. Corrective action: reuse country’s movingPart, scrollMotion and ticker with the left panel as owner, one entering row and snapped stops. Related components: menu-kit/scroll.js and icon-selector.js. Remaining uncertainty: real controller feel beyond emulation.

References: assembly verification standard and release process; no new mockup or layout proposal.

## Cookie verification checkpoint

Latest freeze lifted by bb75 at 1:39 PM ET. Once verified, send one batch to 81cf, then send comparison sheets to bb75. UI 02a970e, Game 49a7e514 and Demo 12771c05 pushed to ui92/icons21, ui92/icons21-game and ui92/icons21-demo respectively. Cookie scratch UI 9e8f473 has identical src tree 7711347; only the integrator should repin the hosts. No scratch pins in topic commits.

The menu-kit suite passed. Game EIKe8Han and initial Demo passed flat and stereo Settings and guest icon journeys. Independent reviewer 23f6f9d7 inspected 116 panel captures, including direct visual review of 19 originals. No layout changes requested. All six Camera options reachable; activated right wrist and changed Music, not every setting permutation. Signed QA caught Demo using a pre-final Account wrapper (1300 instead of 760). Rebuilt Demo BrPx8xhi against the final supplier. Rechecked both Demo modes, signed icon crops, safety navigation and rights. All 17 local-built rows pass. Reviewers 13bc1429 and 191b5583 confirmed Guest gestures, trimmed previews and signed profile artwork. The Game XR reload reuses calibration and jumps to active Home; detecting this restored path fixed a runner timeout. Reopened card and header match the selected sunset. Guest Game exposes Sign in; Guest Demo goes directly to Sign in, not an Account wrapper. Per-athlete selection persists in this browser, not across devices. No live account writes. Reviewer 047cbc3d found no clipping or inaccessible enabled controls in sampled rights states. Reviewer c351a962 checked 28 family states and 36 enabled targets per mode. Repeated at 2880×1440 with the pointer away from fine print. Tests hovered destructive controls and canceled without submission. The original Demo flat privacy comparison crossed a Latest rebuild; use candidate logs for acceptance, not the moving baseline. Review files are under /home/derrick/.dsh/projects/aerobeat/.review/ui92-410/icons21/evidence. No installed candidate or physical headset result yet. Reviewer 00df1cbe confirmed the HD legal text and Game XR signed reload. The original batch went to 81cf at 2:07 PM ET (UI 4e26768); bb75 has the sheets. Await installation before checking both Latest hosts.

## Follow-up: account icons — aerobeat-web-assembly-4dmr8

Derrick at 2:12 PM ET: “Your icon selection should be saved to your profile, same thing as when an avatar choice is made. That's part of how other athletes will see you in multiplayer”. This is a separate client change after the nine fixes. In the pinned Game, Avatar only sets vertical.avatar; there is no API call at that control. bb75 assigned backend ownership to a647, including public projections. Backend writes and deployment remain outside this lane.

1. Traced by 3dfb0884 and 6c7e38fd. Agreed with a647: GET /v1/me supplies prefs.profileIconId and prefs.avatar. PUT /v1/me/prefs echoes submitted fields only. Avatar saves style, helmet, shoes, pads, color and effect, not preview mode. Public profileIconId eligibility is determined by the service for the subject. Lobby is still Coming Soon; test actual Friends and leaderboard views, not an invented roster.
2. Save a signed-in choice to the athlete account, load on a fresh device, and render the subject’s icon wherever existing public athlete data is visible. Keep guests local. Preserve entitlement, privacy and sign-out boundaries.
3. Verify on Cookie with synthetic identities, two isolated browser contexts, a failed save, Guest isolation, public multiplayer and leaderboard views, flat and stereo. Tracker keys profile-save, profile-device, profile-guest, profile-public, profile-board and profile-installed. Review actual screenshots independently. Document the confirmed contract and any gaps before separate integration and Latest checks.

2:33 PM ET restart checkpoint: 2e5b1402 verified installed Guest 14/14 on Game 3ad0baae and Demo 25020b3e, UI 6d6c58cc. Flat and stereo, 92 comparable images within 1.2% of local. Evidence icons21/evidence/latest-guest. No signed tests on frozen Latest. 81cf notified. 9c3ff55a and e5941080 implemented Friends and board rendering, 19e5f1a2 supplied profile journey. Combined Cookie Game CT6r2yDK built. Menu kit and 3 profile tests passed. 42/43 existing Game checks passed; missing state in integration-friends.test.js:477 reproduced on untouched 49a7e514. Cookie /tmp/ui92-icons-x9JICP: collect profile-out, peers-out, boards-out and *-run.log from bash-111 and bash-118 after restart; retry interrupted journeys under /tmp/aerobeat-cookie-browser.lock. No live accounts.

## Remove top-nav Back — aerobeat-web-assembly-7anbt

Derrick at 2:32 PM ET on Quest 3: “In the personal settings there are still a back button listed in the top nav when there should never be a back button in the top now”. Trace the shared header and all callers in Game and Demo. Remove Back only from top navigation everywhere. Add regression checks, compare before and after in flat and IWER, review independently and queue for 81cf. Tracker header-flat, header-xr, header-regression, header-installed. Latest is frozen.
