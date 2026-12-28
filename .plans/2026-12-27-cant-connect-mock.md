# Connection failure UI — aerobeat-web-assembly-0g89n

Derrick approved V3 on Dec 27. Production UI only on f961e0c (includes Latest pin 6522241 and V3). Document both host contracts, validate existing interactions and compare the local build before handing off to the game owner. No install. Test worker a386f66e-39ad-45a6-8cf0-ce64a03a8932 verified running.

```yaml
ui_fidelity:
  design_truth: {repo: ../phone-proof-driver/0g89n/v3, files: ['*.png'], approved: 2026-12-27, revision: 3}
  viewports: [1600x1000, 412x810, IWER]
  states: [search, library, stations, search-retrying-desktop]
  tier: structural
  selectors: [v2-offline-message, v2-retry]
  drive: capture.cjs screen inputs
  real_app: {build: Vite integration}
  human_gate: none
```

Diagnosis: failed portrait Search with paging but no loadMore still constructs Previous/Next instead of Retry alone. search.js returns early only on wide screens; the phone needs the grid for scrolling, but then installs the ordinary footer and paging handlers. This is independent of arrow visibility in the grid. No prior fix. Check the paged phone fixture for search-page-prev/next; skip paging and footer only for a displayed failure. Verify normal grid parity and phone retry interaction.

## Production checks

Local integration-DRxNG3fW, real game with synthetic screen inputs, not hosted request handling. Native rows search, popular, stations, busy, empty and results under the UI worker for pico/session-35d53c5f-53f6-4d0f-b3d0-355ef2e23814. V3 reference and production PNGs are under ../phone-proof-driver/0g89n/{v3,prod}. Preserve original phone DPR 2. All ten V3 pairs have identical glyph bounds; see .ui-fidelity/evidence/0g89n/comparison.json. Animated sky, water and geometry vary, especially in IWER; no panel band pixels exceed 25 RGB levels. All nine active targets fired once.

Menu validation passed the nine offline cases before the pre-existing between/desktop: between-retry assertion. Parity worker 857f4866-e031-4ec5-b0b9-afcdcb0da0f6 (verified running, completed) compared absent flags against f961e0c. All 18 checks matched byte-for-byte: Search and Popular loading, empty and results on desktop, portrait and VR. Layout SHA-256 b8506224ac48f9091355c15949268c09b6a92dc13b1325e16917409631e47cfd; recorded paint eb912e0113d14b5781d782d935a378a615932d10534f6bc8d49bd1a0836d5459. Fresh visual and code reviewer dbdd4401-c974-439e-af43-13c9a405d4b9 verified running.

Review: GO for code and V3 panel. Reviewer caught stale HTTP 404 detail on the supplemental empty fixture. Replaced the entire feed with a clean empty snapshot and recaptured all profiles. Supplemental reviewer ea2e1584-8b10-4401-bb78-00e66d1dbfc4 verified running. All six local rows passed, 18 screenshots total. Busy target and part were disabled on all profiles. Host networking and Latest verification remain with integration.

## Earlier mock history

Owner: Pico 35d53c5f. Local mock only, based on Home 1825708. No Assembly edits or deployment. Driver worker 6e40e115-1bd8-4582-b53d-5293479e3385 verified running.

V3 replaces V2. Show one H2 line, “No Internet Connection”, with Retry directly below. No title, subtext or pager. Shared errorPanel uses Home's fixed v2-offline-message and v2-retry keys for browser checks. Only scrolling surfaces opt into deferred paint. Shared suite build integration-CRJMCl6S; screenshots under phone-proof-driver/0g89n/v3.

Superseded V2: d730e62, shared suite build integration-9cmfmr31. Chip captured ten images under phone-proof-driver/0g89n/v2. Independent review confirmed Home-aligned headings, centered failure text and Retry, no desktop or VR paging, and no controller tooltip. Portrait retains its existing layout and partial field border at the scroll edge. All nine active presses fired once; busy Search disabled both part and target. Local fixture proof only.

1. Share the results panel across Search, Library and Radio Stations. Preserve filters and genuine empty lists.
2. Check desktop, portrait and IWER for each, plus busy Search. Review the ten captures independently.
3. Document host needs here and push only the mock branch. Product docs deferred until design approval.

Local integration-CA5XPBFU used the real Vite integration config with UI alias redirected in memory to this worktree. The normal supplier snapshot ignores uncommitted changes. The capture driver injected failed/retrying and retry into screen inputs, not Assembly source. All nine active Retry targets fired once. The tenth capture checked both the busy part and its target were disabled. Search, Library Popular and Radio Stations kept the normal navigation and filter layout. The results panel uses Home heading and button sizes without the empty-search art.

Host: signal failed for offline, timeout, 429 and 5xx, including station failures. Keep retrying set while replaying the same request through actions.retry. Keep usable results when present. Successful empty results leave both flags false. No other fields required. Real request handling remains out of scope.

Source validation passed imports and the new Library cases, including genuine empty. The menu suite later fails between/desktop: between-retry on both 1825708 and the mock. Existing files without @ts-check prevent a full JSDoc pass. Visual reviewer 8bbbfd67-7848-46a2-a252-383fefce5620 reviewed all ten images against Home and found no panel defects. The VR controller tooltip partly covers Popular, and the portrait scroll edge crops the top border of the Library field. Neither obscures the proposed panel. All four local evidence keys passed: search, library, stations, busy. UI commit 05ef3ac. No install or Latest handoff.
