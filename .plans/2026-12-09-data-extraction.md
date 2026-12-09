# Data, account rights and policy extraction

Date: 2026-12-09. Bead: aerobeat-web-ui-lij. Worker: Lead92-DataCore. Parent: Lead92. Approved owning plan: `.plans/2026-12-08-shared-menu-screens.md`, next source slice03:55.

## Reference mapping recorded before product edits

Read canonical readonly `../aerobeat-web-assembly-menu-layouts/design/menu-layouts/src/screens-multiplayer.js:56–180,365–452`. Current active route chain is multiplayerScreens448–451 → screens-account861 → screens399 → main14, as registered in the owning plan. This is the current More/rights/policy family, not device capture/region settings or the separate account-sharing Privacy presenter.

Inspected original critic-R2 shots in `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/`:

| Original anchor | Observed structure | Producer mapping |
| --- | --- | --- |
| `163-home-v2-settings-data-flat.jpg` (1600×1000) | One wide More page; Legal left, Your data right; three full-width controls each; muted note below. | `view:more`; host title/subtitle/headings, ordered legal/personal entries and note. |
| `163-home-v2-settings-data-vr.jpg` (1280×800) | Same two columns in the live VR centre; persistent external bars. | Same body using live profile/layout; no world, camera or chrome. |
| `165-home-v2-data-delete-confirm-flat.jpg` (1600×1000) | Narrower centred rights card, title/subtitle, filled two-paragraph explanation, deletion confirmation below, primary Keep my account at card bottom. | `view:delete-confirm`; host explanation, confirm control and done control. |
| `165-home-v2-data-delete-confirm-vr.jpg` (1280×800) | Rights fills wider VR centre; same explanation/confirm/Keep arrangement. | Rights width uses live centre in VR/mobile; desktop authored760. |

Historical anchors do not prove present served pixels. Existing structural tier and token/diff/metric/residual/human/physical gates stay unchanged. No fidelity verdict is made here.

Additional source mappings:
- More371–399: desktop authored1300 page,24px insets, live TARGET_GAP, Legal then Your data columns; mobile list is Your data first, then Legal, then the note, clipped with bottom Up/Down controls.
- Rights401–422: download explanation plus Done; deletion review→confirmation is a host-published view. Supplied unavailable/status copy is distinct from the explanation; Keep account remains primary at the panel bottom. Source uses mobile30px prose; use max(live BODY,30) for mobile and live BODY elsewhere, never below floors.
- Policy428–440: paragraphs are individually wrapped plates in a clipped list above full-policy/Done actions. Wide action pair is right-grouped with Done last; single actions are centred. Mobile labels come from host display records, not renderer-derived text.
- Helpers67–163: panel title H2 (H3 when too long), up to two TEXT_MIN subtitle lines, content starts96 or130(+32 per extra subtitle); controls TARGET_MIN tall and BODY→TEXT_MIN fitting; text1.32 line pitch; filled explanation18px top/bottom padding; clipped movingPart/scrollMotion with scoped ticker; action row at panel bottom minus24.

## Boundaries and exact API

Only new `src/screens/menu/data.js`, `src/screens/menu/data-contracts.js` and this record are owned. Preview848660e and all sibling/parent files are untouched. Public constructor: `createDataScreen({kit,menu=kit.menu},{model,actions})` returns readonly parts plus reveal/update/remove.

The host supplies arbitrary stable control/paragraph IDs, all title/subtitle/headings/note/paragraph/status copy, explicit `available:true` capability facts, disabled guards and one view: more, download, delete-review, delete-confirm or policy. More entries identify a display intent (legal, policy, sharing, download, deletion), dispatched through corresponding named synchronous callbacks with the supplied ID and actual native part/input. Rights controls request review/confirmation/done only; the presenter never advances the view or invents a status. No legal URLs, POLICY assertions, account fixtures, default unavailability or canned outcomes enter the producer. Missing/unknown capability or missing callback disables the existing authored control. Omitted controls are omitted rather than replaced with invented actions. Host retains services, account/age/consent/confirmation policy, actual legal opening/download/deletion, persistence, routes and persistent chrome.

## Implementation and checks

Implement ordinary native parts and existing kit painters, movingPart/scrollMotion/attachScrollTicker. Matching measured topology retains parts/targets and repaints only changed display records; wrapping/topology/profile/view changes stage a replacement, reveal it first when already revealed, then retire prior owned parts. Failed allocation/reveal removes candidate allocations and preserves prior body/offsets. Teardown is scoped and idempotent.

Parent owns exports/types/README, genuine affected public-entry build and one combined existing native QA. Worker runs only node --check on owned JS and owned whitespace checks; no children, runner, browser, server, hardware, Vite, full native suite or commit.

Next acceptance boundary: parent wires the public export and builds it promptly, then existing QA checks all views/profiles, arbitrary IDs, explicit capabilities/guards, host-only state changes, retained updates, scrolling, full footer targets, staged rollback and cleanup. Host813 later drives the actual routes and supplies fresh structural fidelity artifacts. Unknown: actual served adoption, rendered-font wrapping, fidelity metrics and physical headset readability.

## Simplicity note

The canonical helper imports global Search scroll registries for unrelated rights/policy pages. Reusing the existing kit scroll helpers with a screen-local motion/part Set avoids that hidden cross-screen dependency; tradeoff is a small local list layout routine. No new shared abstraction or unrelated registry refactor is needed.

## Delivery result

Delivered212 lines in `data.js` and54 lines in `data-contracts.js`. The body covers all five supplied views, authentic ID/native part/input forwarding, explicit availability and missing-action guards, host-published explanation/status, wide/mobile layouts and scoped clipped lists. It contains no legal URL, fixed policy paragraph or canned account outcome. Product-ready was reported as soon as the files could be wired. Subsequent final source inspection restored canonical disabled-ink compensation and ensured unchanged clipped rows do not get re-enabled/redrawn on identical publications. Last runtime edit was04:04:06 ET; any public build started before that edit needs the parent's normal affected-entry rebuild.

Allowed commands completed successfully: `node --check src/screens/menu/data.js`; `node --check src/screens/menu/data-contracts.js`; explicit Node trailing-whitespace/final-newline checks on all three owned files. Inspected scoped new-file diffs with `git diff --no-index -- /dev/null <owned-file>` (expected new-file difference status1 accepted by the wrapper; command completed0). No product/native/visual result is claimed from syntax/whitespace. Parent/sibling README/index/active-plan/Safety changes and `:memory:.ses` remain untouched.

No children, jobs, browser, server, hardware, builds, public/native suite or commits were started by this worker. Bead returns normally to Lead92/in_progress; source ownership is ready for parent integration. Next executable boundary remains final genuine public entry, then one combined existing QA and actual host/fidelity/physical checks. No further worker product edit is planned.
