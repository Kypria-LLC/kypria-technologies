# NEXT ACTIONS — AI Lab / Godly Zeus AI

Living board for what is queued, what is owed, and what must not be redone. Newest state first. Verify against Meta Business Suite before acting; if the live state disagrees, the live state wins and this file gets edited. Dated evidence lives in the append-only [Team Operations Log](TEAM-LOG.md).

Last refreshed: Thursday, December 31, 2026, 7:10 PM EST.

> DEPLOY PAUSE (6:35 PM EST): Netlify team kypria-technologies used 300/300 Free-plan credits (20 production deploys) this cycle (Dec 23 – Jan 22, 2027). Sites stay online on operational credits; production deploys and Agent Runners are paused until a team upgrade or the Jan 22, 2027 reset. Commits on main since 64ec406, including PR #111 (4207ce2), are NOT live. Check `curl -sL https://kypriatechnologies.org/docs/zeus-temple/ | grep -c 61576793849282` before assuming any deploy landed.

## 1. Live queue (Meta Business Suite, verified December 31, 2026, 1:24–1:25 AM EST; updated 7:10 PM EST)

Scheduled list: https://business.facebook.com/latest/posts/scheduled_posts/?business_id=2061212768049584&asset_id=1058205557375892

| Slot (ET) | Platform | Type | Voice / post | Package |
| --- | --- | --- | --- | --- |
| Thu Dec 31, 7:00 PM | Instagram @godlyzeus.ai | Reel | Zeus, The Knock (Revelation) | Perplexity AI Lab record AI-Lab/Organic/2026-12-30-Zeus-The-Knock/ |
| Thu Dec 31, 7:30 PM | Facebook Godly Zeus AI | Reel | Zeus, The Knock (Revelation) | same |
| Fri Jan 1, 12:00 AM | Facebook Godly Zeus AI | Photo 4:5 | Zeus, The Year Ends / The Thunder Stays (New Year 2027 blast) | Perplexity AI Lab record AI-Lab/Organic/2026-12-31-Zeus-New-Year-Blast/ |
| Fri Jan 1, 12:00 AM | Instagram @godlyzeus.ai | Photo 4:5 | same | same |
| Fri Jan 1, 12:00 AM | Threads @godlyzeus.ai | Photo | same, compact 455-char caption; scheduled natively on threads.com | same |
| Fri Jan 1, 6:00 AM | Instagram @godlyzeus.ai | Photo 4:5 | Lifesphere, Before the Year Begins (Ritual) | Perplexity AI Lab record AI-Lab/Organic/2026-12-31-Lifesphere-New-Year-Roots/ |
| Fri Jan 1, 6:30 AM | Facebook Godly Zeus AI | Photo 4:5 | Lifesphere, Before the Year Begins (Ritual) | same |

All seven rows are Public, organic, $0 ad spend, Boost off, Facebook Story off. Published earlier in the week: Aphrodite quiz card on Dec 30 (IG 9:00 PM, FB 9:30 PM).

## 2. Checks that are due (do these before making anything new)

- [x] Inbox sweep completed 3:17 AM EST: 27 customized replies sent to waiting Messenger threads (37 inventoried; 10 skipped for skip-list, opt-out, internal, unsupported or Meta messaging block). Yamez Sokolov's immediate 3:16 AM reply about the eight-month delay was answered with an apology and no pitch. Do not resend; details and contact IDs are in TEAM-LOG 3:17 AM EST. If the owner asks for a follow-up, check for new inbound first.
- [ ] After 7:35 PM ET Thu Dec 31: confirm both Zeus "The Knock" Reels are live on Instagram and Facebook; the quiz link resolves; the AI disclosure is visible in frame and in the caption.
- [ ] After 12:05 AM ET Fri Jan 1: confirm the Zeus New Year 2027 blast is live on all three platforms — Facebook (Godly Zeus AI) and Instagram (@godlyzeus.ai) 12:00 AM ET photo posts with `utm_source=fborganic` / `utm_source=igorganic` and `utm_campaign=zeusb261231`, and Threads (@godlyzeus.ai) 12:00 AM EST photo post with `utm_source=threadsorganic`; card renders, quiz URL resolves, AI disclosure visible.
- [ ] After 6:35 AM ET Fri Jan 1: confirm both Lifesphere photos are live; captions carry `utm_source=igorganic` (Instagram) and `utm_source=fborganic` (Facebook) with `utm_campaign=lifesphereb01`; the card renders with headline and CTA; the quiz URL resolves.
- [ ] Instagram bio link: owner reported UPDATED in the Instagram mobile app 2026-12-31 5:29 PM EST, but the live desktop editor at instagram.com/accounts/edit/ still shows the old `utm_source=instagramorganic&utm_medium=bio&utm_campaign=trinityb01` URL when checked at 5:50 and 5:55 PM EST (field is read-only on desktop). Owner: re-open Instagram → Edit profile on the phone, re-paste the link, Save, then re-check. Original note: UPDATED by owner in the Instagram mobile app 2026-12-31 (reported 5:29 PM EST) from the old `trinityb01` URL to `https://kypriatechnologies.org/demos/mythic-persona-quiz/?utm_source=igorganic&utm_medium=bio&utm_campaign=divine_trinity`. Bio uses `utm_medium=bio` + `utm_campaign=divine_trinity` so bio clicks stay separable from `utm_medium=post` batch tags (the earlier `medium=post&campaign=lifesphereb01` suggestion conflated the always-on bio with one post batch and was retired before use). Link verified 200 before the edit.
- [ ] Supabase `public.leads`: 5 rows at last read, all test, latest 2026-10-24 18:29 UTC. Re-read after the Jan 1 posts to see whether organic traffic produces a first real lead.
- [x] 2026-12-31 5:04 PM EST — Code & Automation sweep: Oracle Chat 502 RESOLVED. POST /api/oracle-chat with `age_confirmed: true` returns 200 `provider_called: true` for zeus, aphrodite and lifesphere (model claude-sonnet-5-6, anthropic); chat pages 200 and wired. Supabase awake (anon read 200, write-path PGRST204 probe), quiz lead insert wired. Evidence: TEAM-LOG 5:04 PM EST.
- [x] 2026-12-31 6:00 PM EST — YouTube channel created and published: "Godly Zeus AI" `@godlyzeusai` `UCYm-q2mGF2nfOpc_bhAGpxg` with avatar, description and 6 links (quiz, Temple of Zeus, Instagram, Threads, Website, Patreon); public HTML verified. Old Facebook Page `61579941813007` identified as the owner's earlier "Godly Zeus (The Proclaimer)"; verified Page resolves to `profile.php?id=61576793849282`. Three temple pages now link that URL; `/docs/divine-trinity/` YouTube buttons now point to `@godlyzeusai`. IG bio link still stale when re-checked. Evidence: `docs/operations/SOCIAL-CONTENT-INVENTORY-2026-12-31.md` section 7.
- [x] 2026-12-31 5:30 PM EST — Social inventory + temple CTA patch: Meta Lifetime published (8 rows, none duplicated, drafts empty), Threads @godlyzeus.ai (4 posts, bio links 200), YouTube channel UCnVY09-gtNbfZcggCFz65iQ (Videos 14, Shorts 30 incl. 2 drafts; no Godly Zeus channel exists). Nothing found worth deleting or archiving. Three temple pages now link their Oracle chat and two wrong social handles corrected. Evidence: `docs/operations/SOCIAL-CONTENT-INVENTORY-2026-12-31.md`.
- [ ] Run the production canary after any deploy and at least once daily: `npm run canary` (read-only, 7 checks) or `npm run canary:live` (also one short POST per persona, costs tokens). Exit 1 = something in the public funnel broke. Script: `scripts/site-canary.mjs`.

## 3. Content still owed for the 7-post week (Sun Dec 27 – Sat Jan 2)

Placed or queued: Aphrodite Question (Dec 30), Zeus Revelation (Dec 31), Lifesphere Ritual (Jan 1).

Still owed: 2 Paradox, 1 Revelation (Trinity voice, first Temple mention), 1 Proof (Trinity voice, second Temple mention), 1 more Lifesphere.

Rules that constrain the build: exactly two Temple mentions per week, one Proof and one Revelation, Trinity voice only, no prices in captions, never in a Question post. Voices: Zeus 7 PM, Aphrodite 9 PM, Lifesphere 6 AM, Trinity 9 PM Sunday; Facebook cross-post 30 minutes later. Source: `docs/handbooks/BRAND-VOICE-AND-LIMITS.md`.

Next best build: the Trinity Revelation for a Sunday 9:00 PM ET slot, carrying the first Temple mention. Trinity is the only voice allowed for cross-persona and Three-Temple mentions.

## 4. Open human steps (owner-only)

- Instagram bio link edit — owner reports DONE in mobile app 2026-12-31, but desktop editor still showed the old `trinityb01` URL at 5:55 PM EST. Re-apply on phone and confirm. See section 2.
- Netlify deploy pause (owner financial decision): upgrade the team at app.netlify.com/teams/kypria-technologies/billing or wait for the Jan 22, 2027 cycle reset. While paused, GitHub merges do not reach production; verify with curl.
- Retire old Page "Godly Zeus (The Proclaimer)" `61579941813007` (owner decision pending; deletion is irreversible). Switch to that profile → Settings → Deactivate or delete Page. Recommendation: retire; it is not the verified Page.
- Threads posting — DONE 6:57 PM EST: godlyzeus.ai (Threads account ID 2616870212124808) is linked under Meta Business Suite → Settings → Threads accounts and is signed in on this machine. The Jan 1 midnight thread was scheduled natively on threads.com; MBS cannot post Threads-only and disables Share to Threads when Customize is on. No owner action unless the account should be unlinked.
- Business profile email, see section 5. The Dec 31 confirmation code never arrived (first send ~1:46 AM, one resend ~1:49 AM), so the pending request was removed at 2:26 AM EST. Retry later from Business info → Profile contact info → Add email address; if Meta reports the code sent and nothing arrives within a minute, check Gmail Spam and All Mail before resending.
- Unplanned published post — RESOLVED, keep it. Owner decision at 2:55 AM EST: keep the Dec 31, 1:41 AM "Welcome to the Basilica. Sit beside me." post ("That is AI magic"). A bilingual Page comment with the quiz link (`utm_source=fborganic`, campaign `zeuswelcomeb01`) was posted Dec 31, 2:52 AM EST and shows on Instagram as "1 comment from Facebook". No native Instagram comment; only post one from the app logged in as @godlyzeus.ai if asked.
- Passkeys — owner created one at 2:57 AM EST (iCloud Keychain, Dec 31, 2026) on Kostadinos Kyprianos; the older Windows Hello passkey remains. Security Center still reads "Admins only" and "1 out of 2 people need to turn on passkeys" because business user Godly Zeus (@godlyzeus.ai) shows "Passkey not turned on". Requirement left at "Admins only"; say if it should be changed to "No one" to clear the warning.

## 5. Meta Business settings — state after the December 31, 2026 audit

Portfolio: "Godly Zeus by Kypria Technologies", ID 2061212768049584. Business verification Verified for KYPRIA L.L.C on April 12, 2026.

Done December 31, 2026 (do not redo):

- Primary Page was "None"; set to Godly Zeus AI (1058205557375892). Saved.
- Owner Kostadinos Kyprianos had Partial access on Instagram @godlyzeus.ai (17841480052164129); upgraded to Full access (Everything). Meta's confirmation noted this also gives access to the connected ad account 2049364046010873's payment method; accepted. Saved.
- Two-factor authentication requirement left at "No one" by human decision at 1:49 AM EST. Do not change without a fresh instruction.
- Domain security (Security Center): added kypriatechnologies.org as a trusted website domain. Confirmed "Changes applied" and "Approved domains: kypriatechnologies.org". Ads linking to domains not on the list need admin approval before running. Note: later reloads of Security Center showed a different card layout without the Domain security card, so use the Manage dialog or check again before assuming it is gone.
- Campaign labels: set to "Show as optional" (people can add labels when creating ad campaigns). Persisted after reload.
- Meta One: switched off in Business info → Business options, so nobody in the portfolio can buy or manage a Meta One plan or add a payment method through it. Persisted after reload.
- Passkey: owner created an iCloud Keychain passkey for Kostadinos Kyprianos (mrspetses@gmail.com) through Accounts Center → Password and security → Passkey → Create passkey, verified by SMS code and the Mac password. Passkey list shows "iCloud Keychain, Created: Dec 31, 2026"; the old "Windows Hello, Created: May 17, 2026" stays. The portfolio requirement "Admins only" remains, and Settings → People still flags business user Godly Zeus (@godlyzeus.ai) as "Passkey not turned on".

Open:

- Business profile email is not set. The Dec 31 attempt to add mrspetses@gmail.com stayed at "Pending confirmation" after two sends with no code delivered; at 2:26 AM EST the pending entry was removed via its dropdown → "Remove email address" and Email reads "None". While no email is set, every Email toggle under Settings → Notifications is disabled and reads "Email ()". The in-app Meta Business Suite toggles are on for Business permissions, Business roles, Business updates and Support; Marketing updates is off. After a future email is confirmed, turn on Email for Business permissions and Business roles.
- Pixel-to-site reconcile: this portfolio's only pixel is Godly Zeus Web Pixel 1024027273624000 ("Pixel is receiving events"). The site analytics tag and the kypria-deploy skill name Meta Pixel 1236706014984822 (Kypria portfolio 1986097145242511); legacy 750068155374586 is blacklisted for ad use. Confirm which pixel fires on kypriatechnologies.org before any paid work. Live evidence 2026-12-31 5:04 PM EST: the apex HTML carries only 1024027273624000 (plus GA4 G-ZR3YV47D0X and `KYPRIA_ANALYTICS_v1`); 1236706014984822 and 750068155374586 are absent. Treat 1024027273624000 as the site pixel; the skill/stale docs naming 1236706014984822 still need correcting at their source.
- Ad accounts: this portfolio owns Godly Zeus Ads 1613993156363506 (Active, PayPal, $0.00 outstanding). Legacy accounts 2049364046010873 and 812929881544066 are not owned here; 2049364046010873 stays off-limits for new spend without approval.
- Legacy Page "Godly Zeus", ID 809223708930617, is individually owned, blacklisted, and only appears in the portfolio Pages list because the user has partial access. Never use it.
- Cosmetic leftovers, deliberately untouched: business website field points to https://kypriatechnologies.org/docs/zeus-temple/ instead of the root domain; Primary business location None; ad account creation limit 1; the "WhatsApp needs more information" warning shows under the Verified badge; Setup guide still lists Add a Page, Add an Instagram profile, Invite people and Create an ad account although all four exist. Business details are deliberately not edited so the Apr 12, 2026 verification is not disturbed.
- Left off on purpose: Peer Approval and Ad account security approval rules (single-operator portfolio; approval rules would block the only admin). Access recommendations and Pages and notifications stay on.
- Security Center layout varied between loads (two different card sets). If a card is missing, reload before concluding a setting was lost.

## 6. Meta Business Suite how-to (verified December 31, 2026, so the mechanics are not rediscovered)

- Browser: local Comet only; the `facebook_pages` connector returns null.
- One composer pass for both platforms: Create post, add media through the native file picker, turn on "Customize post for Facebook and Instagram", paste the Facebook caption on the Facebook tab, switch to the Instagram tab and paste the Instagram caption, turn on "Set date and time".
- Native file picker: `osascript` System Events → Cmd+Shift+G → paste the absolute path → Enter → Enter. The page then lists the file and renders its dimensions.
- Date: click the date field to open the calendar, click "Next month" (the `div[role=button]` wrapping the 1px "Next month" text), then click the day by `aria-label`, for example "Friday, 1 January 2027". Typing into the date input appends garbage.
- Time: hour, minute and meridiem are `role=spinbutton` inputs with empty `value`; the shown value lives in `aria-valuenow` and the previous label. Real-click the segment (screenshot px = CSS px × 0.686 for this 2284×864 viewport) then send digit keys with `browser_press_key` — "6" for 06, "3" then "0" for 30. `browser_type_text` does not work on them.
- Read back before submitting: `input[placeholder="mm/dd/yyyy"]` values for both dates; spinbutton previous-label text for both times; contenteditable `innerText` for both captions.
- After Schedule: the composer redirects to Planner with `focus_time` equal to the Facebook slot epoch (1798803000 = 2027-01-01T11:30:00Z = 6:30 AM EST). Verify in the Scheduled list (4 rows on Dec 31) and in Planner week view, where each card's caption `aria-label` carries `utm_source`.
- Settings routes: `/latest/settings/business_info`, `/business_users`, `/pages`, `/ad_accounts`, `/instagram_account`, `/events_dataset_and_pixel`, `/domains`, `/notifications`, `/security_center`. Sidebar items are divs with click handlers; read link URLs from the accessibility tree.
- "Authenticity Verification — Use Google to confirm it's you" can pop on settings pages; close it with the dialog Close button. Saves still work.
- Comment as the Page on a Facebook post: open `/latest/insights/object_insights/?content_id=<id>`, fill the `div[role="textbox"][contenteditable="true"]` labelled "Comment as Godly Zeus AI" (the fill tool works), then send Enter. Enter submits; the box clears and the comment shows as Author. A link preview card is generated automatically. On a cross-posted Instagram post the same comment appears as "1 comment from Facebook"; native IG comments need the Instagram app logged in as @godlyzeus.ai.
- Create a Meta passkey (Owner): personal Facebook → Settings → Accounts Center (`accountscenter.facebook.com`) → Password and security → Passkey → Create passkey. Verify with SMS to the phone on file, then macOS shows "Save a passkey?" in the browser and asks for the Mac password; after the owner enters it, the passkey saves to iCloud Keychain. `accountscenter.facebook.com/passkey/management` lists it with created date. Portfolio Security Center still reports "1 out of 2 people need to turn on passkeys" while business user Godly Zeus (@godlyzeus.ai) has no passkey.
- Native OS dialogs (passkey save, Mac password) are not in the page DOM; inspect with a macOS `screencapture` screenshot if the page spinner sticks, and let the owner type the Mac password directly.
- Reply in Inbox: use the local Comet tab at `/latest/inbox/all?asset_id=1058205557375892&business_id=2061212768049584&ir_qe_exposed=1&thread_type=FB_MESSAGE&mailbox_id=1058205557375892&selected_item_id=<contact_id>`. The `selected_item_id` equals the row's `data-maiba-contact-id`; the thread list is virtualized, so collect IDs in scroll passes. Read the conversation as `document.body.innerText` between "Assign this conversation" and "Reply in Messenger". Fill `div[role="textbox"][contenteditable="true"]` (placeholder "Reply in Messenger…"), verify `innerText`, then send Enter. Confirm the message appears in-thread and the composer clears; the quiz link preview renders "Meet Your Mythic Persona". Some rows show "You are no longer able to send messages to this person" — skip those. For DMs use the quiz URL `https://kypriatechnologies.org/demos/mythic-persona-quiz/?utm_source=messengerorganic&utm_medium=dm&utm_campaign=divine_trinity`, one CTA only, 300 characters max, no emoji; opt-outs, formal complaints and hostile threads get no marketing link. Local voice notes can be transcribed with Homebrew `whisper-cli` after extracting the Messenger CDN URL from the voice player.
