# Phone menus on Latest Game

In progress · phone/home-dec24 · maximum rounds: Maximum safe integer

Derrick authorized direct phone testing on Latest Game at 5:29 PM ET, replacing the mockup step. Home and Search passed installed Guest verification. Next: Search keyboard (6ddo6), revised Moto navigation and resize (hh7sf), then Preview as separate Latest Game steps. Owner and acceptance tracker: pico/session-35d53c5f-53f6-4d0f-b3d0-355ef2e23814. Dependencies: UI Lead's touch scroll and current publisher pins. Never publish Demo, RC or Live.

1. aerobeat-web-assembly-p1yzv: isolate current UI, coordinate pins and maintain the existing desktop and VR baseline.
2. aerobeat-web-assembly-pxfit: compose Home from shared parts in one full-width phone scroll. p1yzv: give phones a logo and hamburger with both bars' actions. Leave other sizes, gameplay and XR unchanged.
3. p1yzv: test the real game, compare matched flat desktop and emulated headset before/after pixels, obtain fresh reviewer GO and Coordinator GO. Tracker keys home, menu, desktop, iwer, latest. Phone images are candidates, not approved mockups.
4. p1yzv: queue this step alone with publisher 81cf; test installed Latest Game as guest and tell bb75 what to try.
5. Document behavior in README, update results and push. Repeat separately for Search and detail screens.

Home coder 68ba9522-8b5a-41e6-b604-ce106a41679d finished the stack in 5c51c7f. Lead integrated header, popup and viewport in 0f96646. On the first build, vertical swipes starting over a horizontal strip got stuck. df4facb0 chooses the matching axis after the touch threshold. README updated in 8eaab79.

Chip built assembly bf09d329 with UI 802b2454 before and df4facb0 after. Chromium touch at 412×810 and 320×568 passed 9/9 each (not physical devices or Safari). A multi-playlist fixture passed 4/4: sideways swipe changed selection, vertical swipe scrolled without activation, then tap opened preview. The PlayCanvas runtime checks and inverse nesting probe passed. Independent reviewer 75b977fe-9595-4f3f-9a9e-d2d0911ddecb gave GO with no required changes.

Moving scenery varied between captures. With native reduced motion, desktop and repeated headset left-eye captures matched all 1,600,000 pixels. The first headset candidate varied by one green level on two goal numeral edges. See phone-proof-driver/{retest,multi,runtime,still,variance,again}.log and results under the AeroBeat workspace. At 6:17 PM ET bb75 gave GO; sent 81cf the separate Latest-only step after gloves. Waiting on publication; do not treat local fixtures as installed proof.

Publisher 81cf requested a new base. The current Home candidate is ae117c9b after 6ddo6 Search (cb68af8f), not df4facb0. On assembly 08ac1ec2, both widths again passed 9/9 and multi-playlist gestures passed 4/4. Desktop and the repeated headset frame matched exactly. The initial headset diff showed only active pointer rays. See stack.log and stack-repeat.log. Reviewer 6a95cfb1-088a-4c7c-910b-874f8ee1942e gave GO. The offline fixture proves Search navigation only, not results. At 6:26 PM ET bb75 approved and 81cf received the revised queue request. The publisher combined the approved phone steps on Latest Game 9144c5b2 with UI ae117c9b. At 9:19 PM ET Cookie slot 1 passed the installed Guest test in 412×810 Chromium: Setup, workout, swipe to stats and community, menu dismiss/reopen and Search with live results. See phone-proof-driver/installed-9144c5b2. Moto steps sent. Closed p1yzv and pxfit; physical phone feedback remains welcome.

## Moto feedback (Derrick, 10:29 PM ET)

In progress: aerobeat-web-assembly-hh7sf. After Search, ship the account header, dedicated menu and orientation rule together before Preview. Replace the wordmark with the desktop-style avatar, name and subtext. Hide center content while the menu is open. Show utility icons, spacing and a divider above navigation links. Outside XR use portrait only when taller than wide; landscape uses desktop. Cardboard detection belongs to 9d8e. Verify Moto and 320 px portrait, Moto landscape, matched desktop and IWER, independent review, Coordinator GO and installed Guest through 81cf. Tracker keys moto-header, moto-menu, moto-landscape, moto-flat, moto-xr, moto-latest.

Orientation coder 29d1f5e0-ed37-46a9-a60c-6922f2be7afd finished f18afe5. Lead integrated the shared account header, dedicated menu, render and touch masking and README in 834d84ea. Chip built da9d9ad6 with that UI. The menu kit and runtime command exited successfully; the next run overwrote the build log. Both touch widths passed 18/18 on Home and Search, including rotation both ways, hiding and disabling the underlying body, dismiss, navigation, simulated keyboard resize and result selection. Search desktop and IWER each matched all 1,600,000 pixels. See phone-proof-driver/mototest.log and moto-proof/. Fresh QA 6d66dbe6-ab65-401e-873f-59a1fc092d88 was verified running and returned GO after inspecting 12 phone and four desktop/IWER captures. No actionable mismatch. At 11:01 PM ET requested bb75 GO for the separate 81cf Latest step. Installed Guest verification is pending.

## Next screens (bb75, 9:19 PM ET)

- Complete: aerobeat-web-assembly-d2v83 Search. Reuse the Home header and hamburger, remove the phone footer and stack filters and results in a single scroll. Preserve the keyboard fixes, access to actions and result loading. Compare against UI ae117c9b on 9144c5b2. Tracker keys search-phone, search-flat, search-xr, search-latest.
  - Search body 10559b5 and header bcbde42 needed one fix. Resizing for the keyboard left an old scroll handler reading removed filters. 8f4e54ba stops that handler. Chip rebuilt with assembly 9144c5b2. The fixture needed a matching map detail response to open Preview. Both widths then passed 10/10, including typing through simulated keyboard resize, swiping without activation and a deliberate tap to Preview. See phone-proof-driver/searchcards.log and fixed/. Desktop and repeated IWER matched all pixels (first IWER frame differed by 32,823 pixels). XR capture used the registered Search handler, not controller interaction. See d2v83-fixed.log and searchretry.log.
  - Reviewer 84731dab gave GO. At 9:50 PM ET bb75 approved and 81cf received the separate Latest request. At 10:35 PM ET installed Guest passed on Cookie slot 1, assembly da9d9ad6, UI 8f4e54ba, integration-CDeU3okV.js. The Time filter and swipe exposed live results and artwork. See phone-proof-driver/installed-da9d9ad6. Physical keyboard feedback stays with 6ddo6.
- Pending: aerobeat-web-assembly-be65s song detail/Preview. After Search ships, repeat with Preview's own panels and actions against that baseline. Tracker keys preview-phone, preview-flat, preview-xr, preview-latest.
- For each screen, test real builds at Moto and 320 px, match desktop and headset pixels, obtain a fresh review and Coordinator GO, then queue a separate Latest step with 81cf. Verify installed Guest, document results, update README and push. No other channels.

References: assembly verification standard (Nov 30), release process (Dec 1), UI approved-baseline. No new framework or feature flag.

## Dec 24, 11:14 PM ET — supersedes earlier Moto candidate

Derrick requested explicit Search only and normal typing. Start from da9d9ad6 and UI 8f4e54ba. Tracker: keys-phone, keys-flat, keys-xr, keys-latest. Keep aerobeat-web-assembly-6ddo6 open for physical feedback. After that, hh7sf must choose phone for all flat portrait windows and narrow landscape by measured desktop fit, never XR. Expand the account header down over the unchanged page for about 200 ms. Put icon and label links before tools, mark current, dim below, close with X, outside tap or navigation. Only overflow in the menu scrolls. Do not publish 834d84ea. At 11:28 PM ET Derrick waived advance screenshot sign-off. Keep local proof, fresh review and bb75 GO for each Latest step. After hh7sf, before Preview, aerobeat-web-assembly-ghtoh keeps the hero, removes phone roulette chevrons and shows two or three larger covers plus a peek. Stack remaining sections for thumb use without dropping data. Profile redraws, uploads and layout while scrolling at Moto size under 4–6× Chromium CPU throttling on Chip; address measured waste. Tracker: sections-phone, sections-scroll, sections-flat, sections-xr, sections-latest.

### 6ddo6 debugging report

- Exact Observed Failure: Derrick reports newer letters appearing before older ones on his phone. Pausing starts a search.
- Expected Behavior: boxing reads boxing; only an explicit action submits.
- Execution Path: Search field → createTextEntry native input → renderSearchV2 draft → search action. The menu paints a separate caret at the end.
- Most Likely Root Cause: confirmed 1500 ms timer and changed-blur submission. Reversal hypothesis: native selection differs from the painted caret on focus or composition. No per-key assignment on ordinary input in the adapter.
- Alternative Hypotheses: stale composition prefix, replaced input on resize, or platform keyboard positioning within the 1 px input.
- Why Previous Fixes Failed: preserving focus and ignoring unchanged blur addressed other symptoms. Quick typing did not test IME selection or idle behavior.
- Unknowns: actual handset selection and events. Emulation cannot prove Gboard behavior.
- Minimal Reproduction: Guest → Search → tap field → type boxing one letter at a time, wait two seconds, reopen and append. Repeat using composition.
- Proposed Verification: trace selection, input identity, rendered text and requests. Exercise edits, composition, blur, explicit submission, swipe, desktop and IWER parity, then installed Guest.
- Recommended Fix: remove the timer and implicit dispatch; reconcile native selection with displayed editing behavior without rewriting composed text.
- Debugging Record: Problem: Search editing. Observed symptom: reversal and unsolicited results. Root cause: idle timer confirmed, selection pending trace. Evidence: search-v2.js requestQuery and menu-kit/text-entry.js. Failed approaches: fast typing and resize alone. Corrective action: explicit submit and native caret correction. Verification test: boxing with idle and IME. Related files/components: Search adapter, screen, native text entry. Remaining uncertainty: handset-specific composition.

Chip trace on da9d9ad6 with explicit 8f4e54ba override (the source pin alone is ae117c9b): six native insertText commits yielded gnixob with selection 0. Changing width alone from 1 to 320 px gave boxing with selection 6. Changing only height or appearance did not. Composition also ended at 0 before and 6 after. Hardware keys alone always passed. See keystyles.log. The first candidate passed idle and changed blur but reopening after simulated keyboard resize lost the draft: framing.js calls nav.refresh after editing ends, and Search rebuilt from the last submitted query. Preserve only the current route's draft through that rebuild and repeat. The XR paint test must inspect search-face now that the two independent hit targets no longer paint.

### 11:41 PM ET — 6ddo6 approved for Latest, installed check pending

Assembly e8438c77 and UI b15f5de passed Chip keyfinal.log: 24/24 suite, 28/28 each Moto Enter, 320 magnifier and desktop Enter, 10/10 gestures. Blur and idle made no requests. Reopening kept boxing gym and composition committed boxing at caret 6. Desktop and IWER Search matched every pixel against da9d9ad6 with 8f4e54ba (keydiff.log). This is emulated typing and XR presentation, not Gboard or controller typing. Fresh reviewer 4839e4fe-cdd2-4d37-9b6d-7754422809f1 inspected both changes and 12 captures and found no actionable issues. bb75 approved the standalone step; 81cf owns Latest and Cookie slot 1 Guest proof. Keep #2299 open for physical feedback.

hh7sf now includes the reviewed typing changes (22ab5c8). QA worker 29101a41-3a19-4fc9-a943-3dd11dc9c746 verified running: measure landscape fit on the keyboard build with desktop UA and no touch. Parent owns the expanding overlay and final breakpoint. The account replaces the title, so sm00j owns pre-shell font loading.
