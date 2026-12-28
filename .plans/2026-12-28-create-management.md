# Manage playlists and uploads in Create

In progress · aerobeat-web-ui-9n43 · pico/session-c5fe8402-4064-4112-8ebd-ea22b18862a6 · Maximum safe integer

Decision: reuse the builder and six existing panels on Latest fef4afd. No mockups. Next: exercise selection, save, cancel and confirmed delete against the host contract. ddfe owns server changes; bb75 relays Derrick’s feedback and gives GO; 81cf installs.

1. Check ownership, baseline, API and prior Create work (8qdh, pqbf). Preserve phone layout and Guest behavior.
2. Update create-draft.js, authoring.js and live hosts. Only owner items; never replace a saved playlist with a new copy. Confirm the named item before either delete. Keep failed edits recoverable.
3. Run draft tests and actual local desktop/phone flows, compare with baseline, incorporate feedback and get fresh review.
4. After GO and installation, check Latest Game and UI. One real upload on Latest, test account 3 only. If full, report to bb75, no account switch. Use only task-created data for mutations.
5. Check README and host docs, push owned changes, verify upstream and close after acceptance.

Dec 28: 35d5 owns the single-panel phone dropdown in 1xlc. Integrate that branch before combined captures. Draft coder 92450d2d-d510-47b0-bdfc-d62ca422585b verified running on kl7k (model and tests only). Presenter syntax passed; host and browser checks pending. Include IWER alongside desktop and phone. Chip slot 2 under bb75’s lock, 3G cap, one browser. Account 3 through stdin, sign out afterwards. Server release needs Derrick via a647.

12:06 PM ET: #513 confirmed. kl7k done, phone dropdown merged through 29f3b3f. Assembly aa62d31e1 built with the proposed server contract (37/37 music tests). Local browser files staged on Chip pending the quiet window and 35d5’s checks. Clear stale operation feedback when changing categories and hide pending uploads that have no editable ID. Next: repin UI and run actual browser flows. No hosted writes.

12:31 PM ET: Local Game bf3357d3f and UI 929eb4f passed desktop and phone owner edit, cancel and confirmed delete flows with synthetic data. IWER timed out in calibration before Create. Retry with the integration runner’s settling delay before squeezing. a1c9 confirms deployed baseline already supports visibility. Server branch 4f216dd advertises canEditSongDetails; show coming soon without it and keep deletes available. Next: rebuild, verify both API states, review and request GO. No real login or upload yet.

Session tracker keys: edit-playlist, delete-playlist, edit-song, delete-song, upload. Reference: Dec 28 ticket and Dec 17 Create plan. No new release gates.
