# Phone menus on Latest Game

In progress · phone/home-dec24 · maximum rounds: Maximum safe integer

Derrick authorized direct phone testing on Latest Game at 5:29 PM ET, replacing the mockup step. Next: exercise portrait Home and its menu at Moto and narrow iPhone sizes. Owner and acceptance tracker: pico/session-35d53c5f-53f6-4d0f-b3d0-355ef2e23814. Dependencies: UI Lead's touch scroll and current publisher pins. Never publish Demo, RC or Live.

1. aerobeat-web-assembly-p1yzv: isolate current UI, coordinate pins and maintain the existing desktop and VR baseline.
2. aerobeat-web-assembly-pxfit: compose Home from shared parts in one full-width phone scroll. p1yzv: give phones a logo and hamburger with both bars' actions. Leave other sizes, gameplay and XR unchanged.
3. p1yzv: test the real game, compare matched flat desktop and emulated headset before/after pixels, obtain fresh reviewer GO and Coordinator GO. Tracker keys home, menu, desktop, iwer, latest. Phone images are candidates, not approved mockups.
4. p1yzv: queue this step alone with publisher 81cf; test installed Latest Game as guest and tell bb75 what to try.
5. Document behavior in README, update results and push. Repeat separately for Search and detail screens.

Home coder 68ba9522-8b5a-41e6-b604-ce106a41679d finished the stack in 5c51c7f. Lead integrated header, popup and viewport in 0f96646. Coordinator specified before UI 802b2454 (touch + pre-shell) and after 5949b7f4; both on publisher glove assembly bf09d329. Cookie slot 1 only; publisher owns slot 2. Guarded build and guest checks queued at /mnt/dsh-scratch/p1yzv-35d5. Next: inspect glove.guard and results for phone touch, desktop and IWER left eye. No review, publication or installed proof yet.

References: assembly verification standard (Nov 30), release process (Dec 1), UI approved-baseline. No new framework or feature flag.
