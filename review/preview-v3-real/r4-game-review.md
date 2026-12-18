# R4 installed Game audience review

**Verdict: GO for the supplied Guest audience/tab states only.** No actionable in-scope visible mismatch found in the six screenshots. This does not close full Scoreboard acceptance.

Reviewed December 17, 2026, at 7:41 PM ET for Preview/Scoreboard `aerobeat-web-ui-1l3p/#436`. Build reviewed: Game `f1290cc2145de9dec6419ed0b0300a28dee31b80`, SDK `c8d188ba01662996be3b5a0ab1c519e708ed7615`. This is the pre-Global-service pin, not a later Global build.

## Visible findings

| State | Desktop 1600×1000 and phone 390×844 |
| --- | --- |
| Personal | Personal is highlighted and underlined. “Personal Best,” “No results yet,” and “Finish this playlist to score.” are visible. No fabricated score or completion appears. |
| Friends | Friends is highlighted and underlined. “Friends” and “Sign in to see friend scores.” replace the Personal content. |
| Global | Global is highlighted and underlined. “Global” and “Global scores are unavailable.” appear, appropriate to the supplied pre-Global pin. |

All three states keep the Guest header. Audience text is readable and contained within its panel, with no observed overlap, clipping, or navigation occlusion. Desktop retains separate Scoreboard, Settings, and playlist columns plus the bottom navigation. Phone retains the Scoreboard/Settings/Playlist switcher and Home/Search/Library/Lobby/More navigation. Selected audience styling agrees with displayed content in every frame.

No demonstrated avoidable implementation complexity can be inferred from these artifacts; no cleanup or additional gate is proposed.

## Inspected evidence

Opened each original PNG directly:

- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/desktop-personal.png`
- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/desktop-friends.png`
- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/desktop-global.png`
- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/phone-personal.png`
- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/phone-friends.png`
- `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-game/phone-global.png`

Read the parent run evidence in `/media/derrick/gambit-sdxc/aerobeat-06f3/r4-native-queued.log`, lines 1–18. Build entries identify the same Game/SDK pin for both profiles. Entries show Personal→Friends→Global→Personal native targets; lines 9 and 17 report native tab dispatch PASS, and line 18 reports `GAME_EXIT=0`. Long desktop target-map lines were tool-truncated; this review does not assert inspection of their omitted tails. Context: repository README and active `.plans/2026-12-17-preview-v3-port.md`.

## Scope and remaining gaps

This is an independent visual review of existing installed-run artifacts, supported by the parent’s native-dispatch log; no new browser run was performed. Human eyes-on replaces the exact-fidelity gate for this assignment. No pixel matcher, mockup parity metric, or independent runner verification is claimed.

These empty-state screenshots do **not** prove scored completion, saved-score refresh, persistence after reentry/restart, playlist 570 playback, signed-in social data, later Global-service behavior, physical hardware behavior, disabled-choice interaction, or installed Demo behavior. The separately owned installed completion run and parent acceptance tracker remain authoritative for those checks. No product source, Bead ownership, acceptance rows, or publication state was changed.
