# Latest Demo adb14347 independent artifact review

**Verdict: GO for the reviewed Demo audience presentation. No actionable in-scope visible mismatch.** This is not full Scoreboard delivery acceptance or Game/server-ranking proof.

## Inspected
- Repository `preview-v3-sdk/README.md` and active `.plans/2026-12-17-preview-v3-port.md`, including the current decision and superseding human eyes-on approval.
- Opened all six actual PNGs in `/media/derrick/gambit-sdxc/aerobeat-06f3/adb14347-observed/`: `desktop-personal.png`, `desktop-friends.png`, `desktop-global.png`, `phone-personal.png`, `phone-friends.png`, `phone-global.png`.
- Read `/media/derrick/gambit-sdxc/aerobeat-06f3/adb14347-observed.log` (12 lines).
- Assigned build: installed Latest Demo adb14347b46e22693828977c216452e66f5f7407 / UI1128c9a1751842228bcb0d461f0c59a6da9f979a. Each PNG visibly carries adb14347; the full SDK pin comes from the assignment/plan, not the images/log themselves.

## Findings
- Both widths show Personal Best / “No results yet” / “Finish this playlist to score.” Personal does not repeat the former false sign-in/no-save panel copy. The persistent Guest header still says “Log in to save”; that is shared chrome, not the repaired Personal content, and is not treated as a new requirement here.
- Friends shows “Sign in to see Friends scores” and “Friends scores require an account.” Copy is complete and readable at both widths.
- Global visibly shows all ten supplied sample rows with competition ranks **1, 2, 2, 4, 5, 6, 7, 7, 9, 10**. Echo/Luna tie at 96,200; Ember/Flux tie at 91,600. These are deliberately supplied Demo fixtures, not real athlete/server rankings.
- Each captured audience has the matching yellow label, selected background and underline, with distinct content. Desktop retains its three-column layout. Phone retains its screen switcher and bottom navigation; all ten Global rows fit above the footer. No audience copy, rank, name or score is clipped or overlapped. Desktop partially faded lower Settings/song rows are the existing scroll treatment, not an audience-layout defect.
- Log records Personal→Friends→Global→Personal on desktop and phone, with the personal board target restored after Global. This supports dispatch/return, together with the correct Personal image. The log does not independently assert returned copy/highlight, and there is no separately named post-return PNG; do not describe it as a dedicated visual-return assertion.

## Evidence limits and next action
Observation mode omits the obsolete pre-Global empty-copy assertion; that omission is appropriate for the new fixture. Its two “PASS native tab dispatch” lines alone are not acceptance. The visual disposition above comes from opening all six actual images and checking their contents against current requirements.

No product repair is requested from this artifact set. If stronger automated return coverage is claimed later, assert the actual returned Personal copy/highlight in the existing runner rather than counting dispatch alone. No new runner or extra fidelity gate is needed. No concrete avoidable implementation complexity is evident from these artifacts; source design was not audited.

No browser, source edit, commit, Bead reassignment/closure, or runtime test was performed. The repo plan was already dirty and was left untouched. No score completion, save/persistence, signed-in flow, Game acceptance, physical-device, or real Global-service credit is added. Human eyes-on supersedes the historical exact-fidelity gate; this review makes no pixel/token parity claim.
