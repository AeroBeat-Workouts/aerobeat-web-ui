# Public shared text entry

Status: source implementation delivered; actual Root acceptance pending. Owner: Lead92 under Coordinator434. Bead: `aerobeat-web-ui-jql`, closed implementation-only and Dolt-pushed.

Product source: `3cf948c6ef3f48ba91f9e2be3f6ccb881265856b`, tree `f53282cb250d988257de016323bf8b1f1ce05fb1`; normal main/upstream clean verified18:38. Full pin and public constructor contract sent to Integration467 and Layouts813. Any later plan-record commit does not alter these product bytes or require another consumer build.

Next action is Integration's actual Root desktop/XR entry check, not another producer test run. Stop source edits unless a concrete integration defect returns. No owned jobs or active workers remain; coder2c2fb5b3 settled.

## Current decision

Coordinator434 explicitly approved this promotion December5 18:23 under Derrick's one-kit rule. Actual Root Search has no connected public query-entry service. Promote the existing approved Layouts keyboard and desktop input into the normal menu-kit export, not a private Root copy. Next check: actual shared service exercised by the existing API check and normal Vite bundle. Integration467 owns actual Root desktop/VR interaction and screenshot verification; no browser or deployment in this producer slice.

## Contract and scope

Export `keyboard(kit, options)` with its existing geometry and `createTextEntry(kit, menu)` returning `{requestQuery, dispose}`. `requestQuery({value,onChange,onSubmit,onCancel})` returns an idempotent, silent cleanup function. Keep the existing 32-character query limit. Desktop uses one hidden native input; VR uses the approved world keys and existing Done control in the same kit. Enter/Done submit, Escape cancels; cleanup and kit disposal remove owned inputs, listeners and parts without invoking completion callbacks. Caller owns query/search state, route cleanup, XR transitions and replacing/hiding result rows while VR typing. No new design, world, account, security, network or input loop.

## References and fidelity

Design truth: Layouts commit `fc7e161b`, `design/menu-layouts/src/screens-account.js` lines50–73 and `screens-search-v2.js` lines209–255. Source owner813 confirmed these exact functions and geometry18:34; their worker115c311b is migrating the mockup to this public service, not writing in the producer. Optional caller label/maxLength preserve the existing field contract; defaults remain Search/32. Approval is Coordinator434's explicit December5 promotion of the already approved mockup, not a new keyboard design. Layouts813 source handoff requested.

```yaml
ui_fidelity:
  design_truth:
    repo: /home/derrick/.dsh/projects/aerobeat/aerobeat-web-assembly-menu-layouts
    files: [design/menu-layouts/src/screens-account.js, design/menu-layouts/src/screens-search-v2.js]
    approved: 2026-12-05
    revision: 1
  viewports:
    desktop: {width: 1600, height: 1000}
  states:
    - state: Search world keyboard
      tier: structural
      mockup: {file: design/menu-layouts/src/screens-search-v2.js, anchor: startTyping}
      drive: Actual Root Search field in XR calls the public requestQuery service.
  real_app:
    build: Integration467 normal supplier install and actual Root build, not a standalone preview.
  human_gate: none
```

Live acceptance is in session `session-92c70166-d9d1-4bfd-bc39-71e66ccde096`, tracker keys `menu-text-entry-flat` and `menu-text-entry-world`. Both require actual locally built Root interaction results and screenshots; both remain pending. Existing theme/manual rows are unchanged. This plan is not a second live matrix.

Coverage: key geometry/labels and callbacks are rule/interaction-covered by producer tests. Actual screenshot, token parity, paired diff and residual-delta report remain explicit gaps owned by Integration's real build check. No visual-fidelity verdict from source tests or a bundle. No new comparison framework.

## Tasks

1. DONE (source) — Bounded coder `2c2fb5b3-7675-44b3-ba98-ee77e756c0ab` implements only `src/menu-kit/text-entry.js`, reusing approved sources; direct-child launch verified RUNNING18:28. Prompt: exact existing geometry, desktop/VR requestQuery contract, cleanup and no new design/network/world loop; node syntax/JSDoc checks, no commit. Lead owns exports, existing API regressions, docs and integration.
2. DONE (source) — Coder settled18:30; reviewed the118-line module. Existing API regressions PASS18:33: desktop change/Enter/IME/Escape/blur; real kit targets for VR letters/space/back/digits/Done; request replacement, silent route cleanup and kit disposal. JSDoc/import/diff and in-memory Vite bundle PASS. No engine/browser/pixel verdict. Integration focused review requested before push; no auditor chain.
3. DONE (source delivery; actual Root pending) — Product pin3cf948c delivered and jql closed implementation-only. README documents construction, callbacks, optional caller label/maxLength and cleanup. API/JSDoc/Vite/diff rerun PASS18:36 after the source-owner field options; import-boundary check PASS18:33. Integration independently read the full module/export/five paths and gave normal commit/push GO18:37. Commit/push intentional paths on existing main, verify clean upstream and send full pin to467/813. Close implementation Bead only; actual Root entry remains unpassed until its owner supplies evidence. Their014 common-kit integration continues; no013 driver fix or browser retry in this producer slice.

### Validation diagnosis,18:32

First API run expected digit label1 but saw q. The execution path is requestQuery → kit.reveal → one app update → target callback. The kit caps each update at0.1s and reveals over0.375s, so the test's single tick(1) advances only100ms; the existing visibility guard correctly ignores all early key presses. Expected behavior is activation after reveal, not bypassing it. A broken digits callback is less likely: the promoted function is the original source, and no callback can run before show0.9. No previous fix. Real Root input remains unknown. Minimal reproduction is one tick then pressing a key. Verification/fix: drive four real100ms update callbacks, assert fully revealed, then select through registered native targets; likewise retire grouped keys across four updates. No product timing/visibility code changes.

Same active goal continues. Maximum goal rounds: Maximum safe integer. Earlier theme/manual acceptance remains in its existing plan and tracker; this promotion does not satisfy it.
