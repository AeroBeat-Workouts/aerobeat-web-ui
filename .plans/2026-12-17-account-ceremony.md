# Account setup after email verification

In progress · aerobeat-web-ui-agyb · session-ca2d209b-d492-4504-a922-a6e7b474f997 · goal cap: Maximum safe integer

Decision: prepare a local candidate only. Next: exercise Birthday, Handle and Music rights from the real game with synthetic responses. No real accounts, changes to age or consent policy, RC or Live. Derrick decides before 467 integrates.

## Work and references
1. Confirm shared type and approved pre-shell style. Research worker ee3d8ea4-1ee6-46a1-94f3-56f726285e84 verified running: compare plans, Beads and code. Steward 839 linked UI #420. The worker found no post-code golden. Use the Setup hierarchy from xqm.37.41.12 (#259), metrics.js and setup.js: desktop/phone/VR H1 40/44/55, H2 32/34/45, BODY 24/28/38. Keep secondary detail at least 18/22/25. Hide the empty field and disabled voice/keyboard when the host offers only suggestions. Present each name as a full-width choice.
2. Record the existing flow on the Latest pins supplied by 467 (assembly 1bd396c6, UI 90147e31). Use the browser queue.
3. Use shared menu screens and controls to give each step a clear question, readable choices and visible actions. Keep the progress cue, confirmation, guest exit and explicit consent. No new authentication flow.
4. Run focused tests and compare before/after desktop, phone and Guest IWER. Document candidate captures locally under review/account-ceremony, not in Git. Obtain independent review. Tracker keys: birthday, handle, rights, journey. Follow assembly verification standard (Nov 30); candidate images are not accepted goldens.
5. After approval only, verify both Latest surfaces with 467. Update documentation, tickets and topic branch. Never merge shared main here.

## First local build and test diagnosis
467 refreshed Latest to 92097829 with UI 90147e31. Built that pair and the candidate c98d368. All 19 assembly onboarding tests passed. Browser queued with 467.

Problem: npm run check:menu-kit fails in validate-menu-kit-api.js:5191.
Observed symptom: AssertionError [ERR_ASSERTION], + 40, - 28; same white color, centered at 355.
Root cause: createAgeNoticeScreen now wraps and paints at Setup H1, but the assertion expects legacy H3. The expected instruction size also uses the old midpoint instead of BODY.
Evidence: desktop metrics map H1 to 40 and H3 to 28. Wrong-profile and positioning explanations are unlikely because the observed value and unchanged geometry match the new desktop contract exactly.
Failed approaches: restoring the missing renderer dependency enabled the test; it was not the size failure.
Corrective action: check the new H1/BODY sizes and matching wrap pitch without removing geometry, overflow or disposal checks.
Verification test: rerun npm run check:menu-kit across all three profiles, then inspect actual game captures.
Related files/components: age-notice.js, metrics.js and validate-menu-kit-api.js.
Result: the full menu-kit check passed with the corrected age notice sizes and a new desktop, mobile and VR regression for three full-width Handle choices. It checks spacing, IDs, hidden fourth target and return to entry mode. This is source-only evidence.

Next: run the synthetic journey on 92097829 plus 90147e31 and c98d368 once 467 clears browser use. Inspect line breaks, target visibility and consent in the game.
