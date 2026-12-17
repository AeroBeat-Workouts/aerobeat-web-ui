# Preview v3 repaired-pair independent artifact review

Reviewed December 17, 2026, 11:40 AM ET. Scope: hqvv / #207, SDK `5d7e777`, Demo `c615a363`, paired bundle `index-BiQoL07J`.

## Outcome

No demonstrated usability regression requiring another product repair was found in the supplied repaired-state captures and relevant runner evidence. The repaired empty sentence is fully visible, selectable AeroBeat choices are readable, BeatSaver is visibly Coming and its difficulty cells are disabled/inert, and modifiers retain two columns at both widths.

**Exact fidelity remains INVALID, not PASS or FAIL.** The required token parity table, diff/composite, metric and complete residual-delta assessment are absent. Original capture viewport/DPR/fixture protocol is unavailable per `../preview-v3-design-reference/capture-notes.md`. Visual inspection is not a substitute for those artifacts. This review does not approve publication, installed acceptance or the overall Latest surface.

The existing local-built run ends `825 passed, 0 failed` (`run.log:845`). This is one scoped `--preview35-content-only` run with repeated checkpoints, not 825 independent feature acceptances. I did not rerun the browser, build, install or publish anything. I independently ran the existing host choice tests: `node --test design/menu-layouts/tools/preview-choice.test.mjs` in the Demo worktree; exit 0, 3 passed / 0 failed. Those three tests are source-only, not browser proof.

## Checks and evidence

| Check | Observed result and limitation |
|---|---|
| Settings, desktop and phone | Inspected `shots/preview35-desktop-settings-top.png` and `shots/preview35-phone-settings.png`. Combined Difficulty/provider row is readable without clipping. Modifiers have two columns, including One-handed / Seated and Video / Lane Changes. Bottom fade and paging are intentional scroll presentation, also present in the originals; partially faded subsequent rows do not independently demonstrate a defect. |
| Native sizes and gaps | Desktop metrics are TARGET_MIN 56, TARGET_HAND 64, TARGET_GAP 16; mobile metrics are 75, 80, 16 (`run.log:3,506`). Desktop Coming cell h56 and mobile h75, disabled:true / interactive:false (`:399,474,641,715`). The run reports profile text/target/gap/stroke checks passing at both widths (`:368,501,579`). These are native kit units, not screenshot CSS-pixel sizes or inferred original tokens. No same-protocol original size parity is claimed. |
| Playlist picker | Inspected desktop and phone `settings-picker.png` and `settings-picker-coming.png` captures. AeroBeat Auto/Easy/Medium/Hard/Expert/Expert+ are readable in two columns. BeatSaver has a visible Coming label and dimmed difficulty cells; desktop native paging exposes whole Coming cells. Phone initially fits those cells, so the Coming image need not have a different scroll offset. |
| Song picker | Inspected desktop and phone `song-picker.png` and `song-picker-coming.png`. Same provider/choice structure and disabled treatment as playlist picker. `pickDifficulty` physically presses a fully exposed disabled BeatSaver Medium cell and asserts unchanged preferences/overrides plus an open picker (`e2e.mjs:2782–2806`); all four calls pass (`run.log:409,484,651,725`). Other BeatSaver cells are checked noninteractive, not all physically pressed. |
| Atomic choice | The runner selects an AeroBeat choice and checks the combined displayed label (`e2e.mjs:2808–2810`). Playlist model publication is also checked (`run.log:495`). Phone Hard song override preserves playlist Easy (`:735–737`). Independent host tests verify one publication for playlist choice, no legacy split callbacks, inert invalid/BeatSaver requests, and song/athlete/playlist isolation. The browser label assertion alone would not prove one-callback atomicity; the host tests supply that narrower source-level check. |
| Song editor and override | Inspected `preview35-desktop-song-editor.png`, `preview35-phone-song-editor.png`, and `preview35-phone-song-override.png`. Difficulty/provider, Play Song / Skip Song, Close and the phone Reset row are readable. Phone override shows Hard • AeroBeat, distinct from playlist Easy. Desktop initial editor is paged before its Reset row; that screenshot is not evidence that Reset is missing. |
| Reset | Existing browser flow presses Reset on desktop and phone (`e2e.mjs:4667,4710`) and continues without failures. It does not directly assert cleared override / restored effective choice immediately after Reset in this selected journey. The independent source test does assert override deletion and restored inheritance (`preview-choice.test.mjs:92–95`). Thus reset has passing host regression plus exercised browser action, but no dedicated post-reset browser-state assertion or screenshot here. |
| Personal complete | Inspected `preview35-scoreboard-sample-morning-mix.png` and `preview35-phone-scoreboard.png`. Complete check, Personal Best, score 48,900 and supporting detail are visible and unclipped. Actual fixture supplies different values from the approved Alex example; the review does not invent the absent name/date/count. |
| Personal empty | Inspected `preview35-scoreboard-recommended.png`. Full sentence reads “Your last and best scores will appear here.” across two lines. No truncation or spill is visible. `run.log:800` records both drawn lines and completed:false. This is a desktop generic-progress empty fixture, not a phone-empty capture or the original scores-empty ring fixture. |

## Demonstrated defects versus remaining evidence gaps

### Demonstrated usability defects

None found in the repaired states reviewed. In particular, the prior undersized picker header/cell geometry and cut empty sentence are not reproduced by the supplied repaired evidence. No extra product mechanism or speculative hardening is recommended.

### Evidence gaps and reference deltas — not a fidelity disposition

1. **Exact-tier artifact contract is incomplete (INVALID).** Approved references were preserved, but exact comparison cannot be claimed from these differently sized images. Do not infer original DPR, scale references into a purported exact comparison, or credit local-built screenshots as installed results.
2. **Phone empty Personal is not captured in this set.** The phone Scoreboard image is complete. Desktop `recommended` exercises generic progress copy; SDK `preview.js:408–434` deliberately distinguishes generic progress from scores/empty progress. The original `empty-personal.webp` shows an empty ring, name and “No results yet / Finish this playlist to score.” That exact data branch is not demonstrated by this actual empty screenshot. This is a coverage/fixture gap, not evidence that the existing branch is broken.
3. **Reference residuals need reconciliation in the fidelity work.** Original `mobile-settings.webp` puts Flow/Boxing on the first row and Mix below; actual phone puts Flow/Mix/Boxing on one row. Original complete Personal includes athlete name and completion count; actual fixture omits them. Original modifier wording is “Use Videos”; actual is “Video”. Account/lock/crown differences also involve Guest versus premium fixtures. These are visible differences to record, not silently pass or automatically call functional defects without matching fixture/approved-delta evidence.
4. **Reset boundary assertion is weaker than the host test.** A future affected-boundary check can assert the override disappears and the editor inherits the current playlist choice immediately after the real Reset press. No new framework is needed; extend the existing journey when that boundary is next exercised.
5. **Latest/installed proof is outside this review.** No Guest IWER, game binding, published Demo or installed-surface verdict was reached. Source and local capture evidence do not waive those owner-held checks.

BeatSaver selection is an approved deferred capability: Coming/disabled is expected, even though the original mockup displays available choices. It must not be counted as a missing selectable feature in this AeroBeat-only slice.

## Images actually inspected

Actuals under `shots/`: desktop Settings; desktop completed and empty Scoreboard; phone Settings and completed Scoreboard; desktop and phone playlist picker initial/Coming; desktop and phone song picker initial/Coming; desktop and phone song editor; phone song override (16 actual PNGs).

Approved originals under `../preview-v3-design-reference/`: `full.webp`, `full-mods-crop.webp`, `full-personal.webp`, `empty-personal.webp`, `mobile-settings.webp`, `phone-picker.webp`, `editor-crop.webp`. Inspected directly with `read_image`; no image synthesis or comparison metrics were created.

## Plain visible differences for the parent’s side-by-side page

Coordinator clarification at 11:42 AM ET: the original capture protocol is gone. Do not reconstruct a pixel-diff protocol. The parent will prepare a simple original-versus-actual page for Derrick. A replacement for the exact gate has not been approved; exact fidelity remains INVALID.

- **Phone mode layout:** original has Flow and Boxing side by side, with Mix beneath. Actual puts Flow, Mix and Boxing in one row. Compare `mobile-settings.webp` with `shots/preview35-phone-settings.png`.
- **Completed Personal card:** original says “Alex • Personal Best”, 98,420, “Dec 12”, “4 completions”. Actual says “Personal Best”, 48,900 and “94% · this week”, without a name or completion count. These are different supplied data fixtures, not demonstrated lost data. Compare `full-personal.webp` with `shots/preview35-scoreboard-sample-morning-mix.png`.
- **Desktop empty card:** original has an empty ring, “Alex • Personal Best”, “No results yet” and “Finish this playlist to score.” Actual has no ring and says “Not played yet / Your last and best scores will appear here.” The actual sentence is complete. The supplied generic-progress fixture takes a different renderer branch. Compare `empty-personal.webp` with `shots/preview35-scoreboard-recommended.png`.
- **Modifier label:** original says “Use Videos”; actual says “Video”. Both show two-column modifiers. Original Guest crowns/dimmed options differ from the actual premium account, so do not treat those account-dependent differences as lost lock behavior.
- **Picker availability:** original BeatSaver choices look available. Actual adds “Coming” and dims/disables its choices. This is the approved AeroBeat-only scope change, not a regression. Actual AeroBeat heading also uses a peach square logo rather than the original small waveform treatment.
- **Phone editor footer:** original editor crop stacks paging arrows above a full-width Close button. Actual phone editor puts arrows to the left of a narrower Close button on the same row. Compare `editor-crop.webp` with `shots/preview35-phone-song-override.png`; the original is not a matched phone capture, so describe the difference without claiming viewport parity.

**Uncaptured states, not visible defects:** phone empty Personal; a fully scrolled modifier panel showing the remaining controls at either width; and a dedicated scrolled desktop editor image exposing Reset. Phone editor/override images do show Reset, but do not establish a complete editor-scroll journey. Do not use the initial partially faded rows as stand-ins for those missing states. No post-reset screenshot or immediate browser-state assertion is supplied.

## Next executable step

Return this review to the owning Lead and integration467. The parent can use the plain differences above for its original-versus-actual page without reconstructing the lost protocol. No further product repair is justified solely by the supplied usability evidence. Continue the already-planned paired Latest Guest IWER and phone check after explicit browser CLEAR, honoring the parent’s noon–12:30 PM ET browser restriction. At the next affected-state exercise, cover the uncaptured states and assert Reset’s effective result; keep missing evidence separate from the successful current run. Retain exact-fidelity rows as INVALID: the proposed human replacement gate is not yet approved. Do not publish or mark exact/installed acceptance complete on this review alone.

Only this report was created. Product files, approved reference bytes, existing captures/logs, Beads, parent plan and acceptance tracker were not modified. No commits or Pico writes were made.
