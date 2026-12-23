# Shared Personal scoreboard

Derrick via bb75 Dec 23 10:47 AM ET. aerobeat-web-ui-xd0i #458. Owner session-1916e207-b959-47b5-9d19-a0b68fb43901. Maximum safe integer rounds. UI 4b3ee983, fix/board458-1916.

Diagnosis: titled song uses a separate compact Best/Latest renderer with its own empty text and date plates. Playlist also says No results yet on installed b6cf62dc. No prior fix attempt in this slice.

1. Remove the split Personal layout. Use playlist award, explicit Fever, legacy check, label, points, date and count for both song providers. Preserve social and error states. Derrick via bb75 at 10:56 AM ET superseded the draft: keep the existing unplayed playlist layout and copy, using the song noun on a song. Show Fever only when kept for at least half of the song. Send flat and IWER captures to bb75.
2. Run menu validation and compare paired Game before/after on Spark D slot 2 after 11 AM ET. Tracker song-flat and song-xr. Use approved playlist revision 4 award reference and confirmed empty design. Compare board geometry and content with real captures; document residual differences and independent review.
3. Update docs, commit and push isolated pins to 81cf and bb75. Verify installed through publisher (song-latest). No live or account access by Lead.

## Dec 23 local check and scope correction

UI 932dd19e and Game 5fdb2af5 + 74685ff8 produced Cu9AgvHc. Flat and emulated Quest Fever song boards are byte-identical to the baseline CMMoiVBq playlist boards. Empty Personal retains the muted ring, heading and prompt with the song noun. Screens in `/tmp/preview1916/results458/`. This first pair is superseded, not release approval.

At 11:41 AM ET bb75 requested blank Friends and Global when there are no results, as on station bf560d5. Both social tabs share the row background with no fallback sentence. Preserve distinct sign-in, disabled, failure and loading messages. The Game adapter must also stop supplying empty social captions. This does not change the approved Personal state. Game 85786740 and UI 412e74d1 produced CVnvjASr. With grade, accuracy and Fever absent, both flat and IWER showed the gold check, 46,650, Dec 12, 2026 and 4 completions. See `/tmp/preview1916/logs458/results/` flat-old-final-song.png and xr-old-final-song.png. Local synthetic data only. Independent QA a1641df6-65e3-474f-a460-7bc5c3dbd1a6 verified running: inspect both Preview diffs, Personal screenshots and legacy fallback; complete social and token comparison review after Radio releases Spark D slot 2.
