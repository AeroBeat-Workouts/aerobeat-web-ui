# Athlete profile and Account: missing screens and features (proposal)

Status: **Proposal — Derrick answered the first decisions at 4:56 PM ET on Dec 26 (via bb75).** Nothing here is approved for implementation yet, and no visible UI may be added without Derrick's OK.
Owner: Task Lead `pico/session-a1c97aca-5cce-42c1-8dc0-ce3a2c467bdb` for Coordinator `pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1` (bb75).
Requested by Derrick at 10:08 AM ET on Dec 26: "missing a few options.. Edit Username, Change Password, Subscribe To Pro, etc."
Epic Bead: `aerobeat-web-ui-bfbg`. Every item Bead (bfbg.1–21, .23, .28 and .30–.32) is open and labeled `needs-design`. bfbg.22 (server-branch fix) is closed: merged to main, source only; bfbg.29 is a Stripe payout check for Derrick (`needs-derrick`).

## Derrick's answers (4:56 PM ET, Dec 26, via bb75)

Verbatim: "Let's call it Pro, to stick with the workout vibe. Monthly is fine, I wasn't aware of a free trial we designed. I wanted stripe to be live, let me know if it's not and if it isn't we need a ticket to walk through making it live and connected to my bank account for Gambit. We sell web only for now. I would like to keep everything in the app as much as possible. Change email and password should be done now. Apple and meta sign in can come later, we already support sso from Google. We don't currently ask athletes for their weight, should we for accurate calorie tracking or no? aerobeat.workouts@gmail.com is the support email."

What that changes:
- **Name:** "Pro" everywhere. Today the app and the Stripe product say "Premium" (new item 28).
- **Plan:** $5/month only. No annual plan.
- **Store:** web only through Stripe. A store app (item 21) stays later.
- **Flows:** in the app wherever possible, not hosted pages. Password (item 5) becomes an in-app form; change email (item 11) is also in-app.
- **Now:** change email (11) and change password (5) are in the Launch tier.
- **Later:** Apple and Meta sign-in (item 13). Google sign-in already works.
- **Support:** aerobeat.workouts@gmail.com (item 7).

### Where the free trial came from

It is the friend referral reward, not a general trial. On Dec 1 the Friends design (`aerobeat-web-assembly/.plans/2026-12-01-friends-design.md` §6) added a two-sided referral. A friend who joins through an invite gets their first 30 days free. The inviter earns a $5 credit after that friend's first paid month. The server sets the 30 days (`aerobeat-bsgen-service/src/domain/referrals.js`, `referral.trialDays: 30`, commit e545dec) and passes them to Stripe checkout per athlete. The Stripe price itself has no trial. Nobody else gets a trial. **Derrick (5:12 PM ET, verbatim):** "Yes keep it, that was a legit design decision, we just have no way for an athlete to generate a share code from the current athlete menu system, and no way to share their friend code, I think that might have been in settings. But perhaps the account page is the better spot. Thoughts?"

The referral month stays. Sharing is the missing piece (item 32):
- **Today:** the friend code shows on the Account card but cannot be shared. Settings → Friends only lists friends (remove, block, report). An older Friends screen with Invite, New code and a QR code still exists in source, but no current menu opens it.
- **Server:** already makes invite links (`POST /v1/friends/invites` → `https://www.aerobeat-workouts.com/f/<token>`, valid 7 days, 10 uses). The client library has `friends.invite()` and `friends.rotateCode()`.
- **Gap:** `https://www.aerobeat-workouts.com/f/...` returns 403 today, so a shared link would go nowhere. It needs a landing route that opens sign-up and sends the friend request.
- **bb75's recommendation:** an "Invite friends" row on the Account page with the code and a Share button (share sheet on phones, copy link on desktop and VR), linked from the Friends screen.

### Stripe live check (read-only, Dec 26)

- **Stripe is live.** The server uses a live restricted key (`rk_live_` prefix, stored in AWS Secrets Manager `aerobeat-stripe`), and its config says `mode: live`.
- The price is live and active: "AeroBeat Premium", $5.00 USD per month, no trial on the price.
- The payment webhook is enabled, live, and points at `api.aerobeat-workouts.com`.
- There is already **1 completed live checkout and 1 active live subscription**. Who it belongs to was not checked.
- **Payouts confirmed:** Derrick checked the Stripe dashboard and confirmed the payout bank account (8:32 PM ET Dec 26, verbatim: "Yep. That bank account is correct, thanks."). Item 29 is closed. The server key cannot read payout details, which is correct.

### Stripe product rename (Derrick approved, 8:30 PM ET Dec 26)

Verbatim: "I'm not seeing where stripe sets the bank account used, I do see AeroBeat premium setup on stripe, we should update it to AeroBeat Pro and the description to our latest since it's from earlier in production."

- **Product today:** `prod_Vizjbpr7kpomcs`, name "AeroBeat Premium", old description about songs on demand and YouTube songs. Statement descriptor "AEROBEAT" (unchanged by the rename).
- **New name:** AeroBeat Pro.
- **New description:** "Every AeroBeat workout: Boxing, Mixed and all workout modifiers, plus fixed difficulty. Add your own music, share playlists, race friend ghosts, and track your full stats, rating history and trends."
- **Safe to rename:** no code matches the product name or product ID. Checkout and cancel match the price ID only, which a rename does not change.
- **Who does it:** Derrick, in the dashboard (Product catalog → AeroBeat Premium → Edit product). The server key is restricted; it can read the product, but write access cannot be checked without writing, and the server should not need it.
- **Bank account:** dashboard Settings → Business → Bank accounts and currencies. Derrick confirmed it is correct (item 29, closed).
- The in-app "Premium" text (server lock messages, lock tips, tier label) is separate and stays in item 28.

### Weight and calories (Derrick: add weight, stored on the account)

Today calories are a rough estimate that assumes everyone weighs 70 kg and works at 5 METs (metabolic equivalent: how hard an activity is compared with sitting still), scaled by how many moves you hit (`phone-signed-host/src/activity-calories.js`). Calories are directly proportional to weight, so the 70 kg default is off by the ratio 70 ÷ your weight. For a 55 kg athlete the number is about 27% too high; for a 95 kg athlete it is about 26% too low. The fixed 5 METs is an even bigger source of error, so calories stay labelled as an estimate even with weight.

**Derrick's decisions (Dec 26, verbatim):**
- 4:59 PM ET: "Add weight to the plan, it will need to be a step in the account creation ceremony as well as in the athlete profile options to edit it"
- 5:10 PM ET: "Weight should be an account stored personal detail, that is more setup on our end to deal with properly, but not that different then the birthday information we already deal with"

So weight is an optional personal detail stored on the account, handled like birthday. It gets a sign-up step (item 30) and a profile edit (item 31).

How birthday works today (server `main`), and what weight copies:
- **Storage:** birthday month and day live on the athlete's private social profile record (`aerobeat-bsgen-service/src/domain/friends.js`). Weight goes on the same record.
- **Who sees it:** only the athlete, through `GET /v1/me`. It is never sent to friends, leaderboards, the feed or the profile card.
- **Edit and delete:** birthday is set and corrected through `PUT /v1/me/age`. Weight gets the same kind of call, plus clearing it back to the 70 kg default.
- **Download and delete:** Download my data exports the whole profile record (`src/domain/account-data.js`), and Delete my account removes it. Weight comes along automatically.
- **Ages:** birthday is collected from everyone 13 and older, teens included; under-13s get no account. Weight follows the same rule.
- **Optional:** a Skip choice on the sign-up step; skipped means the 70 kg default. Entry in kg or lb (item 14 adds the wider units setting).

**Where weight needs more than birthday has** (Bead note on item 30, for bb75): weight is health data and birthday is not. Washington's My Health My Data Act (and similar laws in Nevada and Connecticut) requires a separate, clear consent before collecting it, a published consumer health data privacy policy, and no selling or sharing without more consent. Birthday has no consent step today. So item 30 needs:
- one plain consent line on the weight step ("Used only to estimate calories. Private to you. Delete anytime."), with the acceptance recorded like the SMS consent record;
- a short health data section in the Privacy Policy;
- a check that existing analytics or logs never receive the value.

Teens raise no extra rule beyond this consent, because birthday already includes teens and nothing is shared.

## Decision needed now

Derrick picks which items to design first. The recommendation is the ten **Launch** items. Start with Subscribe to Pro and Manage subscription, because Latest (the review build at aerobeat-workouts.com/review/latest-game) already shows Premium (soon Pro) locks whose Upgrade button does nothing.

Server-branch finding: **merged to main (source only)** on Dec 26 (bfbg.22 closed). Deploys stay held until the parity check `aerobeat-web-ui-bfbg.26` passes.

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

**Backend does not support:** change password while signed in, change email, sign out everywhere, a list of signed-in devices, a restore or re-sync of Pro, listing or linking sign-in methods, a display name separate from the handle, body weight or units, a support contact route, a record of which Terms version was accepted, or multi-factor sign-in. Sign-in methods are email/password and Google only.

### Finding: the live API runs code that is not on the server's main branch

Download my data (`GET /v1/me/data`) and Delete my account (`DELETE /v1/me`) work on the live API. Their code exists only on `aerobeat-bsgen-service` branch `review/under13-retention` (Dec 5, with matching `aerobeat-vendor-aws` branch `review/under13-erasure-vendor`), not on `main`. A future deploy from `main` would silently remove both. Its plan (`.plans/2026-12-05-account-metrics-and-data-rights.md` on that branch) also says account deletion cancels the Stripe subscription, which `main` does not do. **Recommendation: fix now** — merge those branches to `main` before any account work. Likelihood is high on the next normal deploy; the outcome would be broken delete/export and subscriptions left billing after deletion.

**Update, Dec 26:** done. The Coordinator verified the reviewed service, AWS and Cognito code on remote `main` (service 83d66b3, AWS 4ca64d9, Cognito 12a20f5), source only. Deploys are held in the READMEs and `ops/deploy.sh` until `aerobeat-web-ui-bfbg.26` (parity and packaging check) passes. No production change was made.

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
| 1 | Subscribe to Pro | Wire the dead Upgrade button, and add a "Get Pro" row to Account, to Stripe checkout ($5/month). Handle the `?billing=success` and `?billing=cancelled` returns. Checkout itself is a Stripe page, because cards must be entered there. | Yes | S–M | A plan/benefits screen before checkout; keep the referral free month? |
| 2 | Manage subscription | For Pro athletes: plan, renewal date and a "Manage or cancel" button to the Stripe portal. | Portal yes; renewal date no (small server add) | S–M | Portal settings (cancel at period end, invoices), renewal reminder emails |
| 4 | Edit username | Make the profile card tappable, opening the existing handle step from signup. Show the 30-day cooldown. | Yes | S–M | Where it lives (profile card, Account row, or both) |
| 5 | Change / forgot password | In-app forms (Derrick: "in the app as much as possible"). Change needs the current and new password; forgot sends a code by email. Hide for Google-only accounts. | No; the browser client gets Cognito tokens from the hosted page and has no password calls | M | Who checks the Cognito console settings (the pool is not in code) |
| 6 | Show email and sign-in method | Show "Signed in as you@example.com with Google" on Account, so athletes know which account they are in. | Email yes; sign-in method is a small server add | S | None |
| 7 | Help and support | A Help row with the support email aerobeat.workouts@gmail.com and an FAQ. | No route needed for a link | S | Help/FAQ page: does one exist, or should we write it? |
| 11 | Change email | In-app: enter a new address, confirm a code sent to it, then update the athlete record. Hide for Google-only accounts, whose email comes from Google. | No; the stored email is never updated | L | None |
| 30 | Weight step in sign-up | An optional "Your weight" step in the account creation flow (after birthday and handle), in kg or lb, with Skip (70 kg default). Includes a one-line health data consent, recorded like SMS consent. Stored on the account like birthday. | Partly: birthday-style profile storage, export and delete exist; weight field, consent record and Privacy Policy section are new | M | None (decided Dec 26) |
| 31 | Edit weight in profile | A Weight option in the athlete profile options: view, change or clear back to the default. | Same as item 30 | S–M | Where it sits in profile options (same question as Edit username) |
| 32 | Invite friends | An "Invite friends" row on Account: shows the friend code and a Share button (phone share sheet; copy link on desktop and VR), with a link from Friends. Also a landing page for `/f/` links. | Invite links yes; the `/f/` landing page is missing (403) | M, plus S–M for the landing | Desktop and VR visuals need Derrick's OK; phone does not |

Item 3 is under Should-have.

### Should-have

| # | Item | What it is | Backend | Size | Needs Derrick |
|---|---|---|---|---|---|
| 3 | Restore / refresh Pro | A button that re-checks Stripe when Pro does not appear after paying. No failure has been observed yet; it is insurance against a missed payment notice from Stripe. | No | M | None |
| 8 | Notification preferences | Email switches per event next to SMS. | Yes | S–M | Which events are shown |
| 9 | Profile visibility | Control who can see your profile and activity beyond the existing leaderboard switch (for example friends only or hidden). Today friend share switches exist but are scattered. | Mostly (share switches) | S–M | Which visibility levels |
| 10 | Blocked users list | List blocked athletes by name with Unblock. Extends gc1s.11 (Friends). | Partly; the list returns IDs without names | S–M | None |
| 12 | Sign out everywhere | Sign out every browser and headset. | No; headset tokens cannot be revoked today | M–L | None |
| 14 | Units and body stats | Metric or imperial everywhere, plus height or other body stats beyond weight. Weight itself is items 30 and 31. | No (stored body metrics are calibration geometry only) | M | Collect anything beyond weight? |
| 28 | Rename Premium to Pro | Change every "Premium" label in the app (tier label, lock tip, "Premium trends") to "Pro". Rename the Stripe product shown on checkout and receipts. | Copy only; the Stripe rename is a dashboard change | S | Derrick or an approved agent renames the Stripe product |

Items 3, 8–10 and 28 come first (P2); items 12 and 14 come later (P3).

### Nice-to-have

| # | Item | What it is | Backend | Size | Needs Derrick |
|---|---|---|---|---|---|
| 13 | Sign-in methods and account linking | Apple and Meta sign-in (Derrick: later). Show linked methods, and stop Google and email sign-ins with the same address becoming two accounts. | No | L | None now |
| 15 | Connected services | Apple Health or Health Connect, Strava, heart-rate straps. | No | L | Which services; browser support on Quest is uncertain |
| 16 | Signed-in devices | List headsets and browsers, with sign-out per device. Depends on 12. | No | L | None |
| 17 | Display name | A friendly name separate from the handle. | No | M | Is the handle enough? (Recommendation: yes, skip) |
| 18 | Two-step sign-in (MFA) | Optional authenticator app. | No | M | None |
| 19 | Terms acceptance record | Store which Terms and Privacy version each athlete accepted. | No | M | None |
| 20 | Language | Choose the app language. | No | L | Which languages |
| 21 | Store purchase path | Meta, Apple or Google billing if AeroBeat ships a store app. | No | L | Whether and when to ship store apps; pricing parity |
| 23 | Redeem a code | A "Redeem code" entry for promo or gift codes. Checkout already accepts promo codes; gift codes do not exist. | Promo yes; gifts no | S–M | Sell gift codes? |

Item 22 is the server-branch fix (see the finding above and Beads). Item 29 asks Derrick to confirm Stripe payouts reach the Gambit bank account.

Left out on purpose: pausing a subscription (Peloton offers it; Stripe's portal does not without custom work). Invoices and card changes are covered by the Stripe portal in item 2.

## Overlap with other work

- **h5phi Account phone restyle (GitHub #2371, queued separately by bb75)** restyles the same Account card and row list (`app.js` Account rows near line 3796). Items 1, 2, 4, 5, 6, 7, 11, 31 and 32 add rows there. Item 30 adds a step to the account creation flow (`aerobeat-web-ui` plan `2026-12-17-account-ceremony.md`), so build them after h5phi lands or coordinate with its owner.
- **Settings recovery (`aerobeat-web-ui-gc1s` and children)** already covers Achievements, Goal, Icon, Avatar, Family, Multiplayer, Friends (report and block) and More (Account data). Item 10 extends gc1s.11. Nothing in gc1s covers the Launch items.
- **`aerobeat-web-ui-dys`** (Pro-locked utility states) owns the lock visuals. Item 1 only connects the Upgrade button.

## Decisions for Derrick

Answered on Dec 26 (see above): name (Pro), plan ($5/month only), Stripe live (yes), selling (web only), password (in-app), change email (now), Apple and Meta sign-in (later), support email.

Still open:
1. **Invite placement:** Derrick leans toward the Account page (item 32); bb75 recommends Account plus a link from Friends.
2. **Stripe payouts:** confirm in the Stripe dashboard that payouts go to the Gambit bank account (item 29).
3. **Weight:** decided: an optional account detail handled like birthday (see the weight section). No question left for Derrick; item 30 notes the extra consent and Privacy Policy work.
4. **Help page:** link an existing FAQ, or write one?
5. **Launch item details:** a plan/benefits screen before checkout (item 1); Stripe portal settings and renewal reminder emails, which California law requires (item 2); where Edit username lives (item 4); and who checks the Cognito console settings, since the sign-in pool is not in code (items 5 and 11).

## Tasks

1. [complete] Map current UI, backend and Latest bundle. Files: none changed.
2. [complete] Competitor and store-rule survey.
3. [complete] Write this plan and file Beads.
4. [complete] Record Derrick's Dec 26 answers, trial origin, Stripe live check, weight options and his weight decision (items 30, 31).
5. [pending] Derrick answers the open decisions and picks items. Then each picked item gets its own design (mockup) and plan before any code.
6. [pending] Documentation: when items ship, update the `aerobeat-web-ui` README Account section and `aerobeat-docs` account docs.

## Beads

Filed in `aerobeat-web-ui`, all open and labeled `profile-gaps`. Item Beads also carry `needs-design`:

- Epic: `aerobeat-web-ui-bfbg`
- Item N in the tables is Bead `aerobeat-web-ui-bfbg.N` (1–21, 23, 28 and 30–32). Priority: P1 for the Launch items (1, 2, 4–7, 11 and 30–32), P2 for 3, 8–10 and 28, P3 for 12 and 14, P4 for 13, 15–21 and 23.
- `aerobeat-web-ui-bfbg.22`: the server-branch finding. Closed Dec 26: merged to main, source only. Its deploy follow-ups are bfbg.24–.27 (owned by the backend lead).
- `aerobeat-web-ui-bfbg.29`: Derrick confirms Stripe payouts reach the Gambit bank account (`needs-derrick`).
- Dependency: item 16 (devices list) depends on item 12 (sign out everywhere).
