# Search information rows — rus diagnosis

## Observed and expected

813 reports grey song facts when the host has no `selectDetailItem` action. Parent personally viewed current actual shared-host shots166 and169 flat under `/home/derrick/.dsh/projects/aerobeat/.review/shared-hsp-r3/shots/`. Shot166 has no description popup and still shows the grey title/artist/duration rows. Shot169 also has a popup, so that image alone would not distinguish modal muting from the reported defect. Expected: a settled informational row has normal text and existing full-title hover. Explicit disabled data, global disable, partial/moving rows and modal muting must remain guarded. No selection service is invented.

## Execution path and root cause

`createSearchScreen` builds detail songs through search.js234–241. A missing callback already makes the row's `onSelect` undefined at239. But240 also treats that same missing callback as disabled data. The shared list motion94–96 calls `disableTarget` with this result. kit.js728 multiplies disabled parts by0.45. Thus supplied normal text is rendered dim even though there is no unavailable action to advertise. Existing hoverTip is intentionally usable for informational plates (v2-common46–47), but its update ignores disabled sources, so this also suppresses the normal full-title hover. The two independent conditions—no action and disabled presentation—were conflated.

## Alternatives, previous fixes and uncertainty

Popup muting explains169 but not166 or the unconditional source predicate. An explicit item/global disabled flag could produce the same appearance; those remain separate guards and will not be removed. There has been no prior repair for rus. No actual updated host capture, browser-font comparison or installed result is yet available. The source path proves the missing-callback behavior; normal813 intake must verify the corrected actual route.

## Minimal reproduction and verification

Supply one ordinary detail item, clear all supplied disabled flags, omit `selectDetailItem`, settle the native list with no popup. The current row is disabled/dim. With the same item and a callback it is not. Existing native QA should compare these states after the repair: absent callback keeps normal informational paint and can show its existing hover but never calls a host action; an explicit item/global disable and popup/motion/clip conditions still gate their corresponding targets. A supplied callback still receives exact detail/item IDs and native part/input. Retained updates must repaint on actual disabled changes. Parent will build the genuine public entries after product changes, run the one existing native chain and hand off a new pin for actual813 captures.

## Recommended minimal repair

Remove only `!actions.selectDetailItem` from the detail-list disabled predicate. Keep conditional action creation and all existing native callbacks/guards. Clarify the existing contract comment: informational rows do not require a selection action to retain normal appearance. No new list API, visual control, data policy, fallback action, opacity override or callback shim is needed.

Problem: informational Search facts dim without a selection service.
Observed symptom: actual166 normal detail rows are grey;169 is also modal-muted.
Root cause: missing action is redundantly treated as disabled data after action creation is already conditional.
Evidence: search.js94–96,234–241; kit.js728; v2-common46–47,83–84; actual166/169.
Failed approaches: none for this defect.
Corrective action: remove only the redundant callback-disabled term; clarify comment.
Verification test: existing native readonly-versus-disabled/action guard case; genuine affected public build; normal813 actual capture.
Related files/components: search.js, search-contracts.js, existing native fixture.
Remaining uncertainty: corrected host rendering/fidelity/installed evidence remains open.
