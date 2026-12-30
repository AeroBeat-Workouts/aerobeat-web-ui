# Athlete profile and Account: missing screens and features (proposal)

Status: **Proposal, partly delivered.** Items not listed under "Delivered" below still need Derrick's review, and no visible UI may be added without his OK.
Owner: Task Lead `pico/session-a1c97aca-5cce-42c1-8dc0-ce3a2c467bdb` for Coordinator `pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1` (bb75).
Requested by Derrick at 10:08 AM ET on Dec 26: "missing a few options.. Edit Username, Change Password, Subscribe To Pro, etc."
Epic Bead: `aerobeat-web-ui-bfbg`. Every item Bead (bfbg.1–21 and bfbg.23) is open and labeled `needs-design`. bfbg.22 is the server-branch fix, labeled `fix-now`.

## Decision needed now

Derrick picks which items to design first. The recommendation is the six **Launch** items. After the server merge (decision 9), start with Subscribe and Manage subscription, because Latest (the review build at aerobeat-workouts.com/review/latest-game) already shows Premium locks whose Upgrade button does nothing.

Also urgent: approve merging the live delete/export server code to `main` (see the finding below and decision 9).

Answers needed to build the Launch items, plus a few later ones, are in "Decisions for Derrick" at the end. Smaller per-item asks are in the tables.

## How this was checked

- Source review of the Latest phone stack (`phone-signed-host`, `phone-signed-stack`), `aerobeat-web-ui`, `aerobeat-web-api` (browser client), `aerobeat-bsgen-service` (server), `aerobeat-vendor-aws`, `aerobeat-vendor-stripe` and the Cognito vendors.
- The shipped Latest Game bundle (0.0.153) was downloaded and searched for screen labels and API paths. No sign-in was used and no browser was opened.
- Unauthenticated requests to `https://api.aerobeat-workouts.com` confirmed which routes exist (a real route returns 401 "sign in"; a missing one returns 400 "no route").
- Competitor and store-rule research from official help pages and policies (not hands-on).
- Not covered: the Family, Multiplayer, Privacy, Goal and Friends screen bodies were not read line by line.

## What exists today

**Profile.** There is no separate profile screen. The Account card at the top shows the avatar or initial, handle, tier (Guest, Free, Premium, Admin), friend code and athlete score. A "Your progress" card shows streaks, time, calories and a trend, with a crown and "Premium trends" when locked. Neither card can be tapped.

**Account, Guest.** A Sign in button (QR device code on headsets) and a short note.

**Account, signed in.** Five rows: Edit birthday, SMS text alerts (adults), Download my data, Delete my account (teens and adults), Sign out.

**Settings.** Achievements, Audio, Avatar, Camera Menu Controls, Family, Friends, Goal, Icon, More, Multiplayer, Privacy, Theme. More holds Download my data, Delete my account, Sharing and privacy, DMCA, Info, Privacy Policy and Terms.

**Premium.** Locked items (non-Flow modes, some VR modifiers, difficulty, four icons, trends, theme picker) show a crown. Tapping one shows a "Part of AeroBeat Premium" toast, and its tip has an **Upgrade** button that does nothing, because no handler is set. Nothing in the game calls checkout or the billing portal, although the client library already has both calls.

**Backend already supports, but the UI does not use:**
- Stripe checkout (`POST /v1/billing/checkout`, $5/month "AeroBeat Premium", promo codes, 30-day trial for referred friends) and the Stripe billing portal (`POST /v1/billing/portal`: cancel, change card).
- Handle change after signup (`PUT /v1/friends/me`: 3–16 characters, word filter, 30-day cooldown, 409 when taken). The UI sets the handle only during first-time setup.
- Email notification switches (`/v1/notify/me`). The UI shows only SMS.
- The signed-in email address (returned by `GET /v1/me`, never shown).
- Referral invites and the friend trial are already shown in Friends.
- The leaderboard opt-in is already a "Global leaderboard" switch in Privacy (adults only).

**Backend does not support:** change password while signed in, change email, sign out everywhere, a list of signed-in devices, a restore or re-sync of Premium, listing or linking sign-in methods, a display name separate from the handle, body weight or units, a support contact route, a record of which Terms version was accepted, or multi-factor sign-in. Sign-in methods are email/password and Google only.

### Finding: the live API runs code that is not on the server's main branch

Download my data (`GET /v1/me/data`) and Delete my account (`DELETE /v1/me`) work on the live API. Their code exists only on `aerobeat-bsgen-service` branch `review/under13-retention` (Dec 5, with matching `aerobeat-vendor-aws` branch `review/under13-erasure-vendor`), not on `main`. A future deploy from `main` would silently remove both. Its plan (`.plans/2026-12-05-account-metrics-and-data-rights.md` on that branch) also says account deletion cancels the Stripe subscription, which `main` does not do. **Recommendation: fix now** — merge those branches to `main` before any account work. Likelihood is high on the next normal deploy; the outcome would be broken delete/export and subscriptions left billing after deletion.

## Competitor baseline (short)

Supernatural, FitXR and Peloton are the closest models, because they run their own accounts. Beat Saber and Synth Riders lean on the Meta account. Nearly all offer: editable name, email login with password reset, a visible manage or cancel path, a free trial, in-app account deletion, body stats for calories, heart-rate input, health-app sync, and help and legal links. Leaderboard and profile privacy controls are weak everywhere, so they could set AeroBeat apart. Sign out everywhere and data export are rare.

Rules that shape the list:
- **Quest Browser (today):** a WebXR site is just a website, so Stripe on our own site is allowed.
- **Meta Horizon Store app (future):** must use Meta billing, cannot link out to cheaper web pricing, and must match prices. Store web apps (PWAs) cannot sell subscriptions at all yet. Letting existing web subscribers sign in may be allowed, but only if Meta accepts it.
- **Apple / Google (if we ship phone apps):** US apps may now link to web checkout. Both require starting account deletion inside the app. Apple usually requires Sign in with Apple when Google sign-in is offered.
- **California auto-renewal law:** online signup needs online cancellation, a visible cancel button next to any retention offer, and renewal reminders.
- **COPPA, GDPR, CCPA:** the existing under-13 block, Download my data and Delete my account already cover the baseline.

## Prioritized list

Size: **S** about a day, **M** two to four days, **L** one to two weeks. "Backend" means the server already does it.

### Launch (must-have)

| # | Item | What it is | Backend | Size | Needs Derrick |
|---|---|---|---|---|---|
| 1 | Subscribe to Premium | Wire the dead Upgrade button, and add a "Get Premium" row to Account, to Stripe checkout. Handle the `?billing=success` and `?billing=cancelled` returns. | Yes | S–M | Name ("Pro" or "Premium"), price, trial for everyone or referrals only, annual plan, a plan/benefits screen before checkout |
| 2 | Manage subscription | For Premium athletes: plan, renewal date and a "Manage or cancel" button to the Stripe portal. | Portal yes; renewal date no (small server add) | S–M | Portal settings (cancel at period end, invoices), renewal reminder emails |
| 4 | Edit username | Make the profile card tappable, opening the existing handle step from signup. Show the 30-day cooldown. | Yes | S–M | Where it lives (profile card, Account row, or both) |
| 5 | Change / forgot password | For email-password accounts, send to Cognito's hosted reset page. Hide for Google accounts. | Hosted reset exists but is untested; no in-app change | S (hosted) or M (in-app) | Hosted page or in-app form; who checks the Cognito console settings (the pool is not in code) |
| 6 | Show email and sign-in method | Show "Signed in as you@example.com with Google" on Account, so athletes know which account they are in. | Email yes; sign-in method is a small server add | S | None |
| 7 | Help and support | A Help row: FAQ page and a contact email. | No route needed for a link | S | Support email address and help page URL |

Item 3 is under Should-have.

### Should-have

| # | Item | What it is | Backend | Size | Needs Derrick |
|---|---|---|---|---|---|
| 3 | Restore / refresh Premium | A button that re-checks Stripe when Premium does not appear after paying. No failure has been observed yet; it is insurance against a missed payment notice from Stripe. | No | M | None |
| 8 | Notification preferences | Email switches per event next to SMS. | Yes | S–M | Which events are shown |
| 9 | Profile visibility | Control who can see your profile and activity beyond the existing leaderboard switch (for example friends only or hidden). Today friend share switches exist but are scattered. | Mostly (share switches) | S–M | Which visibility levels |
| 10 | Blocked users list | List blocked athletes by name with Unblock. Extends gc1s.11 (Friends). | Partly; the list returns IDs without names | S–M | None |
| 11 | Change email | Change the address with re-verification, and update the athlete record. | No | L | Whether to allow it at all |
| 12 | Sign out everywhere | Sign out every browser and headset. | No; headset tokens cannot be revoked today | M–L | None |
| 13 | Sign-in methods and account linking | Show linked methods, and stop Google and email sign-ins with the same address becoming two accounts. Possibly add Apple. | No | L | Add Apple or Meta sign-in? (Apple, or an equivalent private login, is usually required for a future iOS app) |
| 14 | Units and body stats | Metric or imperial, and optional weight for better calorie estimates. | No (stored body metrics are calibration geometry only) | M | Collect weight at all (health data, teens, Washington health-data law) |

Items 3 and 8–10 come first (P2); items 11–14 come later (P3).

### Nice-to-have

| # | Item | What it is | Backend | Size | Needs Derrick |
|---|---|---|---|---|---|
| 15 | Connected services | Apple Health or Health Connect, Strava, heart-rate straps. | No | L | Which services; browser support on Quest is uncertain |
| 16 | Signed-in devices | List headsets and browsers, with sign-out per device. Depends on 12. | No | L | None |
| 17 | Display name | A friendly name separate from the handle. | No | M | Is the handle enough? (Recommendation: yes, skip) |
| 18 | Two-step sign-in (MFA) | Optional authenticator app. | No | M | None |
| 19 | Terms acceptance record | Store which Terms and Privacy version each athlete accepted. | No | M | None |
| 20 | Language | Choose the app language. | No | L | Which languages |
| 21 | Store purchase path | Meta, Apple or Google billing if AeroBeat ships a store app. | No | L | Whether and when to ship store apps; pricing parity |
| 23 | Redeem a code | A "Redeem code" entry for promo or gift codes. Checkout already accepts promo codes; gift codes do not exist. | Promo yes; gifts no | S–M | Sell gift codes? |

Item 22 is the server-branch fix (see the finding above and Beads).

Left out on purpose: pausing a subscription (Peloton offers it; Stripe's portal does not without custom work). Invoices and card changes are covered by the Stripe portal in item 2.

## Overlap with other work

- **h5phi Account phone restyle (GitHub #2371, queued separately by bb75)** restyles the same Account card and row list (`app.js` Account rows near line 3796). Items 1, 2, 4, 5, 6 and 7 add rows there, so build them after h5phi lands or coordinate with its owner.
- **Settings recovery (`aerobeat-web-ui-gc1s` and children)** already covers Achievements, Goal, Icon, Avatar, Family, Multiplayer, Friends (report and block) and More (Account data). Item 10 extends gc1s.11. Nothing in gc1s covers the Launch items.
- **`aerobeat-web-ui-dys`** (Pro-locked utility states) owns the lock visuals. Item 1 only connects the Upgrade button.

## Decisions for Derrick

1. **Name:** the app says "Premium"; your note says "Pro". Which one?
2. **Price and plans:** keep $5/month only, or add an annual plan? Free trial for everyone, or only for referred friends? Adding a price is a paid/public Stripe change.
3. **Live billing:** is Stripe in live mode and approved to charge real athletes once item 1 ships? Wiring the button is itself a paid, public step.
4. **Selling on Quest:** keep selling only on the web through Stripe for now? A future Meta Store app would need Meta billing and matching prices.
5. **Password:** use Cognito's hosted reset page (fast) or build an in-app form?
6. **Change email and Apple or Meta sign-in:** worth doing before launch, or later?
7. **Weight and body stats:** collect them (better calories, more privacy work), or skip?
8. **Support:** which contact email and help page?
9. **Server branch fix:** OK to merge the live delete/export server code to `main` (the finding above)?
10. **Launch item details:** a plan/benefits screen before checkout (item 1); Stripe portal settings and renewal reminder emails, which California law requires (item 2); where Edit username lives (item 4); and who checks the Cognito console settings, since the sign-in pool is not in code (item 5).

## Delivered (Dec 28–29)

Each item below was asked for by Derrick, reviewed fresh, checked on Chip on desktop, phone and VR (IWER) with a test account, then installed to Latest by the Latest publisher (81cf) after the Coordinator's GO. Server changes were deployed by a647 with a rollback ZIP.

| Bead | What athletes get | Installed |
|---|---|---|
| `bfbg.47` | Account → Profile: Recommended difficulty and Favorite mode tiles; Icon and Avatar rows moved into Profile; Weight typed as a text field. | Dec 28 |
| `bfbg.49` | Athlete rating: never drops below Easy, ignores near-zero songs, caps how far one song can move it. | Dec 28 (server) |
| `bfbg.50` | Workout history under Account → Profile. One row per playlist run with its songs grouped, search, filters and paging. Open goes to the playlist's Preview. A red trash can removes a run after a confirmation. Removing a run takes it out of rating, boards and the Friends summary; earned badges and themes stay, and a resent upload can't bring it back. | Server 10:37 AM ET, app 1:04 PM ET, Dec 29 (assembly 9a7fd9661, UI 11c4ba9). Installed check passed 51/51. |
| `8ok2` | Bookmarks live on the athlete's profile on the server and follow them between devices. Each browser's existing bookmarks upload once on the first sign-in after the update. Bookmarks that seemed lost show again: playlists that rotated out of the lists, and songs saved without a version. | Server ~11:10 AM ET, display fix 11:41 AM ET, sync 1:22 PM ET, Dec 29 (assembly e2838f02c, UI 11c4ba9). Installed two-device check passed 38/38. |
| `bfbg.4` (`ftdy`), `e47l` | Account → Profile: change your username (with the 30-day cooldown shown). Song Preview has its own bookmark button. | Dec 29 restack (assembly 57e5f69, UI 3e9149c). Installed check passed. |
| `kp69`, `7ok0`, `m7t8`, `1qjn` | Workout history: an AR input filter, and AR runs are recorded as AR. Rows show real playlist and song names, a cover, and mode and input; anything unknown says "Unknown playlist" or "Unknown song", never a raw id. Bookmarks upload once per sign-in (they were resent about every 40 s when the upload failed). | GO Dec 29 9:04 PM ET; with 81cf to install (assembly `feat/hist-billing-combined` 38741395f, UI 457477a). Staged check 53/53. |
| `bfbg.1`, `bfbg.2` | Billing: the Premium tip on a locked item has Upgrade (checkout; a guest signs in first). Admins can subscribe and manage. Stripe returns to the game, which says what happened (Pro unlocked, cancelled, or back from billing). | Same install as the row above. Server returnPath deployed 7:43 PM ET Dec 29. Staged checks: guest 41/41, account 53/53. Still needs Derrick to try Manage billing on his own admin account. |

Lessons from the Chip checks (both were real app bugs that source tests missed):
- A new menu screen must be in every route list in `app.js` (`sharedRoutes` too), or it is built with the old kit and fails silently. Bead `9vpw` proposes one shared list.
- On a row that is itself a target, register its buttons first: hit testing takes the first registered target.

Follow-up Beads, none blocking: `wbkh`, `juy9`, `awia`, `el45`, `z7r1`, `yx2t`, `ss6o`, `jhbj`, `44w5`, `pxbh`, `9vpw`, `z5zr`, `qfo6`, `zlx1` (test harness, owned by 4e22). From the Dec 29 evening items: `pymk`, `e7vt`, `hk2a`, `wlds`, `vp4w`, `l8wf`, `iqcm`, `s95j`, `yb9x`, `t21x`, `zwgm`, `z9cy`.

## Tasks

1. [complete] Map current UI, backend and Latest bundle. Files: none changed.
2. [complete] Competitor and store-rule survey.
3. [complete] Write this plan and file Beads.
4. [pending] Derrick reviews and picks items. Then each picked item gets its own design (mockup) and plan before any code.
5. [pending] Documentation: when items ship, update the `aerobeat-web-ui` README Account section and `aerobeat-docs` account docs.

## Beads

Filed in `aerobeat-web-ui`, all open and labeled `profile-gaps`. Item Beads also carry `needs-design`:

- Epic: `aerobeat-web-ui-bfbg`
- Item N in the tables is Bead `aerobeat-web-ui-bfbg.N` (1–21 and 23). Priority: P1 for the Launch items (1, 2, 4–7), P2 for 3 and 8–10, P3 for 11–14, P4 for 15–21 and 23.
- `aerobeat-web-ui-bfbg.22`: the server-branch finding (fix now; needs a backend owner from the Coordinator). It is a merge, not a design item, so it is labeled `fix-now` instead.
- Dependency: item 16 (devices list) depends on item 12 (sign out everywhere).
