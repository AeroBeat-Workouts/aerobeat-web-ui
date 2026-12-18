# Quest Search keyboard — aerobeat-web-ui-mj4k

Derrick reports no text or results after typing and pressing Enter on Quest 3. Approved local work only. Owner session-a07bbd2f-006c-4f3f-b7e9-2cfe5bfbd7f1; tracker keys live-query and submit-query. No design changes.

1. Trace Search from the canvas to the focused native search input. SDK e3307663 listens for input, blur, search, beforeinput line breaks and keydown, not composition or change. Actual headset events remain unknown.
2. Cover missing system keyboard events with the existing SDK validator. Preserve regular Enter, cancellation and cleanup.
3. Build with assembly 7d85fec6 on Spark-D. Exercise Guest Search, capture text and results, and review independently.
4. Document the verified scope here and give Derrick headset steps. Do not publish Latest without approval.

## Local result

SDK 77ae440 on fix/mj4k-quest-search previews composition at the current selection and submits the final native value on change. The new XR regression failed before the patch (no “Van” preview). Both validate-menu-kit-api and validate-text-entry-bounds passed after it.

Spark-D built assembly 7d85fec6 with only the private SDK pin changed (integration-BDDNOZM-). The npm lock lacked esbuild; npm install --no-save supplied the local build dependencies. Guest Search focused search-v2-input. Composition without input displayed “Vanda”. Change alone sent “Vandalize”; ordinary typing and Enter sent “Believer”. Both requests ran with the debounce timer frozen. Both returned matching songs. A separate daily playlist fetch failed on loopback. Screens, videos and logs: Cookie /home/derrick/aerobeat-review/vr-search-keyboard/.

Review b96b92a5 accepted the Guest flow and flagged that blur could mask a missing change handler in the unit test. Test-only commit 860fbd4 asserts before and after blur. Both validators passed again. Product source is identical to the captured build. Fresh review 81efd754 checked the revised test, logs and three screenshots: GO for local emulation, no outstanding changes.

After approval and integration, on Quest 3 enter VR as Guest, open Search, select the field and type Vanda. Check each letter appears. Finish Vandalize and press Enter without tapping elsewhere. Check the keyboard closes, the text stays and matching songs appear. Repeat with Believer. The browser test does not establish which events the physical keyboard emits.
