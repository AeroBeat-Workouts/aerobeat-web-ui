# Preview v3 installed artifact review

**Disposition: GO for the observed layout/removal corrections and logged navigation only. Not an unqualified installed presentation GO: the game's picker shows missing provider artwork.**

Reviewed December 17, 2026, approximately 2:05 PM ET. Parent06f3 retains aerobeat-web-ui-hqvv / #207 and all acceptance records. No browser, server, source changes, Pico writes or commits performed.

## Evidence inspected

Read SDK README and `.plans/2026-12-17-preview-v3-port.md`. Applied the December 17 12:53 PM ET eyes-on approval and 1:27 PM ET phone-spacing correction. The historical exact-parity gate is superseded; no token/pixel fidelity verdict is claimed.

Opened all 12 installed PNGs:
- `/media/derrick/gambit-sdxc/aerobeat-467/rc0112/v3-1797533923956/`: `game-{desktop,phone}-{preview,choices,editor}.png`.
- `/media/derrick/gambit-sdxc/aerobeat-467/rc0112/v3-1797533522036/`: `demo-{desktop,phone}-{preview,choices,editor}.png`.

Desktop captures are 1600×1000; phone captures are 390×844. Logs identify Game7b195811, Demo70440b9f and UIe3307663. Also opened corrected local phone editor, override and Settings-picker captures, and preserved original `editor-crop.webp`.

## Concrete finding

**Game provider artwork is absent in both picker captures.** In `game-desktop-choices.png` and `game-phone-choices.png`, the AeroBeat and BeatSaver headings each have a solid cyan square instead of their logos. Demo's equivalent captures and the corrected local picker show the outlined AeroBeat mark on dark backing and the pink BeatSaver mark. This is an observable installed-game presentation mismatch, not speculative complexity or exact-parity drift. The required approved AeroBeat logo backing cannot be accepted from a square placeholder. Restore/supply the real provider art and recapture the affected game picker states; these artifacts alone do not establish the cause or persistence after waiting.

## Supported GO scope

- No Coming text in either consumer's captured pickers.
- No Reset action in any of the four captured song editors.
- Both phone editors pack artwork/actions, Play Song/Skip Song and Difficulty at the top with compact consistent gaps; surplus remains below Difficulty, above the fixed Close footer. No return of the distributed-whitespace defect is visible. Installed song has no description, unlike the local reference; that content difference is not a defect.
- Visible controls have readable labels and no demonstrated overlapping or cut-off actionable face. Desktop lower lists use fading/paging; their unseen content is not credited.
- Demo picker shows the corrected dark AeroBeat backing, not tan. Exact #0B4566 pixel equality was not measured.
- `latest-v3-game2.log` lines15/34 report PASS for game desktop/phone navigation through Preview, choices, song editor and Close. `latest-v3.log` lines37/52 report PASS for Demo desktop/phone only. Earlier game failures in that log remain failures, not a whole-log pass; the later game log supplies the successful rerun.

## Limits

This is fresh screenshot/log review, not independent interaction execution. Ordinary Guest navigation qualifies as athlete use for this assignment; signed-in use is not a requirement or gate. The logs support the listed opening/Back/Close navigation, not every control's outcome. BeatSaver tiles are disabled in the captured phone states; desktop BeatSaver levels are below the captured picker viewport. No selection, audio, gameplay, stored-map playback, signed-in scores, persistence or full modifier scrolling is credited. Installed phone override-with-description is not pictured. No demonstrated avoidable implementation complexity can be inferred from these artifacts.
