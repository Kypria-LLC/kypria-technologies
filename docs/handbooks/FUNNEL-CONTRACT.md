# FUNNEL CONTRACT — kypriatechnologies.org Mythic Persona Funnel

> Space: AI Lab. Machine-readable truth of the funnel. No agent redesigns from vibes;
> any change to this contract requires a PR that updates the code AND this file.

| | |
|---|---|
| **Version** | 1.4 — compiled 2026-12-25 (EST) |
| **Status vocabulary** | shared with OPERATIONS-HANDBOOK |
| **Source of record** | PR #83 / #85 / #86 / #87 diffs + live verification on 2026-12-25: direct anon insert active in quiz (`postLeadToSupabase`), `sendBeacon` path removed (blocked by CORS without `Access-Control-Allow-Credentials`), AI Studio links removed (discontinued after 2027-01-18), `read_trinity_leads_for_alert` RLS policy dropped |
| **Repo** | Kypria-LLC/kypria-technologies |
| **Supersedes** | v1.3 (2026-10-24) |

---

## 1. The quiz's public API — VERIFIED 2026-12-25

| Field | Value |
|---|---|
| **Active quiz write path** | Direct `POST https://baizupiweobjkarchsyc.supabase.co/rest/v1/leads` (`anon` key, RLS policy `anon_insert_quiz_leads` requiring `source = 'quiz'`). Saves `quiz_score` alongside UTMs. |
| **Edge function endpoint** | `https://baizupiweobjkarchsyc.supabase.co/functions/v1/capture-lead` (still deployed, no longer called by the quiz) |
| **Method** | `POST` (`OPTIONS` returns 204 preflight; any other non-POST returns 405) |
| **Why `sendBeacon` was removed** | Browser `sendBeacon` sends a credentialed request (`credentials: 'include'`). `capture-lead` returns `Access-Control-Allow-Origin: https://kypriatechnologies.org` without `Access-Control-Allow-Credentials: true`, so the browser blocked every beacon call from the live site (verified 2026-12-25). Re-enable only after adding `fetch(..., { credentials: 'omit', keepalive: true })` or credentials CORS header and verifying in browser logs. |
| **CORS** | `Access-Control-Allow-Origin` only for `https://kypriatechnologies.org`; other origins get `"null"` |
| **Body format** | JSON only; malformed JSON → `400 {"error":"invalid json"}` |
| **JWT** | `verify_jwt = false` (anonymous by design). Defense is the CORS allowlist + RLS INSERT-only, not JWT. |

### Request payload schema

| Field | Type | Server handling |
|---|---|---|
| `email` | string | lowercased, trimmed, max 254, regex `^[^\s@]+@[^\s@]+\.[^\s@]+$` else `400 {"error":"invalid email"}` |
| `archetype` | string | trimmed max 64 → mapped via `ARCHETYPE_TO_PERSONA` → `leads.persona_result` (see §1a) |
| `utm_source` / `utm_medium` / `utm_campaign` / `utm_content` / `utm_term` | string | trimmed max 128 each |
| `referrer` | string | `document.referrer` or null, max 512 |
| `landing_path` | string | `window.location.pathname`, max 512 |

### Response semantics

- **200** `{"ok": true, "lead_id": "<uuid>"}` — row inserted into `public.leads`.
- **400** — invalid JSON or invalid email. Nothing written.
- **405** — wrong method. Nothing written.
- **500** `{"error":"insert failed"}` — DB rejected the insert; see constraint traps.

### 1a. Archetype → persona mapping (the stored layer) — VERIFIED 2026-10-24

The quiz copy advertises 6 archetypes. The stored column `leads.persona_result` holds the **temple persona**, not the raw archetype key. The function maps the key before insert; the map is mirrored between `demos/mythic-persona-quiz/index.html` and `supabase/functions/capture-lead/index.ts` and must be kept in sync.

| Quiz archetype key | Stored `persona_result` (temple) |
|---|---|
| `architect` | `zeus` |
| `visionary` | `zeus` |
| `executor` | `zeus` |
| `analyst` | `lifesphere` |
| `curator` | `lifesphere` |
| `synthesizer` | `aphrodite` |

Any archetype key not in this map stores `NULL` (function default), never an unmapped raw key. If archetypes expand, add the mapping in BOTH files AND migrate the CHECK constraint FIRST, then ship quiz code.

### 1b. Live end-to-end verification (the owed synthetic test) — CLOSED 2026-10-24

Canary submission 2026-10-24 18:29 UTC through the live public path returned `200 {"ok":true,"lead_id":"8ea538b3-…"}`; the row read back with `persona_result='zeus'` (archetype `architect` mapped), `source='quiz'`, and all five `utm_*` fields intact (`utm_source=testorganic`, `utm_medium=post`, `utm_campaign=zeus_b00`, `utm_content=canary2`, `utm_term=2026-10-24`). Closes the v1.1 seam "end-to-end synthetic lead test still owed."

### Idempotency: NONE — VERIFIED in function source

No dedupe key, no unique constraint on `leads.email`. The beacon fires per result render — retakes and refreshes create duplicate rows. Dedupe downstream:

```sql
select email, count(*) from leads group by email having count(*) > 1;
```

Do not fix client-side without a migration; document any change here.

## Database constraint traps — VERIFIED in live schema 2026-10-24

- **`leads.source`** allowed values: `quiz`, `waitlist`, `dm_oracle`, `dm_subscribe`, `dm_mirror`, `comment`, `direct`. Function hardcodes `"quiz"`.
- **`leads.persona_result`** allowed values: `zeus`, `aphrodite`, `lifesphere`, or `NULL`. Only these three persona names will insert; an unmapped value now fails the CHECK constraint and returns 500.
- **`leads.status`** defaults to `'new'`; allowed: `new`, `contacted`, `converted`, `churned`.

**Silent-loss guard:** the client swallows errors by design ("analytics must never block capture"), so a 500 loses the lead silently. The §1a map plus the now-enforcing CHECK constraint (§1c) together prevent silent loss: the map guarantees only valid personas are sent, and the constraint rejects anything that slips through.

### 1c. Constraint integrity — the NULL footgun fix — CHANGED 2026-10-24

On 2026-10-24 a live audit found the original `leads_persona_result_check` placed `NULL::text` inside the `ANY()` array. Because `x = ANY(array_with_null)` never evaluates FALSE under three-valued logic, the constraint passed everything and had guarded nothing since creation. Migration **`fix_leads_persona_result_check_null_footgun`** (2026-10-24) dropped and recreated it:

```sql
CHECK ((persona_result IS NULL) OR (persona_result = ANY (ARRAY['zeus','aphrodite','lifesphere'])))  -- convalidated: true
```

The migration also conformed one pre-mapping canary row (`architect`→`zeus`) and deleted a probe row. Any persona claim about rows dated before 2026-10-24 must be re-checked against this rebuild date: a stored `architect` value from before the fix proves the constraint was vacuous, not that the value was ever valid.

### Function env

`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — read from edge-function secrets, never pasted into dashboards. Verify presence via function behavior (200 vs 500), never print values.

---

## 2. UTM contract (posts → quiz, never Stripe)

Pattern:

```
utm_source=<platform>organic&utm_medium=post&utm_campaign=<archetype><batch>
```

- Quiz URL: `https://kypriatechnologies.org/demos/mythic-persona-quiz/`
- Buy links surface ONLY on the quiz result page. Posts never link Stripe, m.me, or Patreon.
- All five `utm_*` fields flow end-to-end into the leads row. `utm_content` and `utm_term` are pass-through — use them for A/B caption ID and batch date respectively.
- GA4 event `quiz_capture` fires with the archetype and Meta `Lead` fires with `persona` once per successful insert (`postLeadToSupabase`). Both are try/catch-wrapped and must never block capture.
- Launch campaign convention: `utm_campaign=trinityb01` is the first tracked organic batch.

---

## 3. Voice / mapping registry: archetype → temple → Stripe → return

Stripe product map re-verified 2026-12-30 via Stripe API livemode (PRs #81, #82, #100); annual links wired the same day.

| Archetype key | Temple | Stripe | Buy link (canonical) | Status |
|---|---|---|---|---|
| `zeus` | Zeus — $49/mo or $490/yr | monthly: `prod_TVGm7qxwJwd2eU`, `price_1SYGFAADK1uzxo0bLHS82RMu`, `plink_1SlffkADK1uzxo0bBxG4J6Ml`; annual: `price_1TXfDrADK1uzxo0bnk3ab6CG`, `plink_1TXfDzADK1uzxo0bSwsi9gMJ` | monthly `buy.stripe.com/6oUbJ095Bcsfcopd6Z1gs0E`; annual `buy.stripe.com/00w00i2Hd1NB2NPd6Z1gs0R` | VERIFIED 2026-12-30 |
| `aphrodite` | Aphrodite — $79/mo or $790/yr | monthly (quiz): `prod_ULLD9uSHwzaznx`, `price_1TMeXHADK1uzxo0bSj1wnKFi`, `plink_1TMeXLADK1uzxo0by6QHVJ71`; annual (legacy product): `prod_TVGvaVGH5D6422`, `price_1TXfDsADK1uzxo0bWKLzsVwG`, `plink_1TXfDzADK1uzxo0bRPDNgLBt` | monthly `buy.stripe.com/5kQfZg3Lhak73RTgjb1gs0O`; annual `buy.stripe.com/7sYbJ05Tpbobcop8QJ1gs0Q` | VERIFIED 2026-12-30; legacy homepage link only in `docs/shrine-launch/index.html` |
| `lifesphere` | Lifesphere — $149/mo or $1,490/yr | monthly: `prod_TVH0jrAakN4K9E`, `price_1SYGSEADK1uzxo0bwoAZP2XQ`, `plink_1SYGcvADK1uzxo0bML6yyU00`; annual: `price_1TXfDrADK1uzxo0bcU7Ep8CH`, `plink_1TXfDzADK1uzxo0bNpV0nJ0Z` | monthly `buy.stripe.com/3cI28q81xeAnbklff71gs0t`; annual `buy.stripe.com/dRm3cu3Lh3VJ4VX7MF1gs0S` | VERIFIED 2026-12-30 |

Deactivated 2026-05-18 (PR #82), never reactivate: `plink_1SYGWEADK1uzxo0bL3dxioCk`, `plink_1TLN30ADK1uzxo0bX5YhqUiD`, `plink_1TMO03ADK1uzxo0bDPYqiCBo`. Backup metadata: `docs/runbooks/stripe-deprecated-plinks.json`.

### Result-page CTA structure — VERIFIED 2026-12-30

The result page renders exactly **2 primary CTAs**: (1) a single persona-matched **Temple Buy** hero linking the persona's canonical monthly Stripe URL, with a small annual-pricing sub-link beneath it linking the persona's annual Stripe URL, and (2) a **Share Your Archetype** button. Secondary affordances: an "Explore the full Pantheon" link, a dynamic "Visit the Temple" link, and a "Retake the Trial" button. The annual sub-link is the same Temple offer on a yearly term, not a competing offer; the monthly link remains the hero. This supersedes the v1.1 note "4 competing CTAs" and extends the 2026-10-24 single-hero structure (annual wired 2026-12-30).

### Return-URL / branded-copy discipline (the drift lesson)

- Branded copy never hardcodes platform URLs. The registry above is the only place buy links live; templates reference the registry, not string literals.
- Founding $19 tier is RETIRED (2026-05-15). Never mention.
- Any reference to Gumroad in shipped copy is drift: fail pre-flight. (The deployed quiz HTML was probed 2026-10-24 and contains NO Gumroad or Google-Form waitlist strings — this file is clean.)
- Site-wide hygiene probe: search the repo and the deployed HTML for storefront strings after every cache purge (see Operations Handbook Signature C).

---

## 4. The three blocked-then-unblocked checkpoints

| # | Checkpoint | Resolution | Anchor |
|---|---|---|---|
| 1 | Pixel ID correction | Registry said `750068155374586` / `1236706014984822`; a session note cited `759068155374586`; the code actually ships `1024027273624000` | [VERIFIED] repo code search at `153cf039`: `fbq init 1024027273624000` across all HTML pages (28 hits). [OPEN] confirm Events Manager dataset ownership |
| 2 | Email-gate default | Was localStorage-only with a Skip button (lead evaporated on device change) | [VERIFIED] PR #83 (2026-10-23) wired persistence; 2026-12-25 cleanup removed the CORS-blocked `sendBeacon` path so the direct anon insert (`postLeadToSupabase`) is primary and `localStorage` remains fallback |
| 3 | Google-Form bypass | Google Form waitlist was live alongside the gate | [RESOLVED 2026-10-24] legacy Google Form retired; quiz email gate is the sole capture path (corroborated in code: "the legacy Google Form is retired"). The standalone form (ID on file with operator) may still accept stale submissions — treat any that arrive as `source=waitlist` and reconcile via an authorized path, not capture-lead. |

---

## 5. Known seams for next session

- **Result-page CTAs.** Resolved — exactly 2 primary CTAs (Temple Buy + Share). See §3.
- **Synthetic lead test.** CLOSED 2026-10-24 — see §1b. A verified canary row now exists.
- **Google Form.** Standalone form may still exist outside the page even though the on-page bypass is retired. Decide retire vs. reconcile-as-waitlist; must not stay ambiguous.
- **Historical form responses.** Any pre-retirement Google Form responses are PENDING operator export; import as `source=waitlist` via an authorized path (not capture-lead).
- **Stripe price IDs.** `aphrodite` and `lifesphere` price IDs are [OPEN]; re-probe Stripe before edits.
- **Pixel dataset ownership.** Checkpoint 1 sub-item: confirm Events Manager dataset ownership for pixel `1024027273624000`.
- **Edge-cache lag.** Observed post-merge on 2026-10-23: a live text probe still returned the retired Gumroad note at ~03:10 EDT. Purge, re-probe, then close after the next copy change.
- **Pre-2026-10-24 persona data.** Any `persona_result` assertion about rows written before the §1c constraint rebuild must be re-validated; the old constraint was vacuous.

---

## 6. Trinity Messenger Surface + Alert Path — VERIFIED 2026-10-24

### 6a. Messenger surface canon

- **Auto-reply:** Messenger-only (`utm_content=auto_a`); Instagram DMs carry no auto-reply (Meta Business Suite enforces one instant reply per page; channel split ruled not worth ManyChat overhead).
- **Away message:** 24/7, Patreon-free, links the Mythic Persona Quiz with `utm_content=away_a`.
- **Keyword automations:** `kw_subscribe`, `kw_lifesphere`, `kw_mirror` (mirror only), `kw_oracle`, `kw_quiz` (new; quiz re-homed out of `MIRROR`). All quiz copy reads `"60 seconds."`
- **FAQ automation:** RETIRED — blank answers plus duplicate-trigger risk alongside keyword automations.

### 6b. Lead alert path (Supabase RPC + RLS)

- **RPC:** `public.recent_trinity_leads()` (`SECURITY DEFINER`, `STABLE`, `search_path = 'public'`), callable via publishable (`anon`) key.
- **Returned columns (PII-free):** `id`, `persona_result`, `utm_source`, `utm_content`, `created_at` (`WHERE utm_campaign = 'trinityb01' ORDER BY created_at DESC LIMIT 50`) — **no `email` field** is returned by the RPC, preventing PII exposure in downstream alert notifications.
- **RLS policy:** `read_trinity_leads_for_alert` was DROPPED on 2026-12-25 (`drop_anon_trinity_leads_read_policy`) so `anon` cannot read `public.leads` directly; the `SECURITY DEFINER` RPC `public.recent_trinity_leads()` continues to serve PII-free alert rows.

### 6c. `Trinity-Lead-Alert` flow (Power Automate) & OneDrive ledger

- **Pipeline:** Recurrence (`15m`) → HTTP `GET` `/rest/v1/rpc/recent_trinity_leads` (publishable key in headers) → Excel `List rows present in a table` (`watermark`) → `Filter array` (`created_at > watermark`, ISO-8601 string comparison) → `Apply to each` → `Send an email (V2)` to `mrspetses@gmail.com` (`New Trinity lead: {created_at} | {string(items('Apply_to_each'))}`) → `Condition` (`length(body('Filter_array')) > 0`) → `If yes`: `Update a row` (`idColumn = key`, `id = last_seen_created_at`, `item/value = @last(sort(body('Filter_array'),'created_at'))?['created_at']`).
- **The One Rule:** Watermark advances once per batch, and **only after** email delivery succeeds (`If yes` branch). Empty filter results skip `Send an email (V2)` (`⊖`) and never touch `Update a row`.
- **Ledger (`TrinityLeadAlert.xlsx`, OneDrive Business root, driveItem `01KYDG7EEIU6QJUHFFRNDLOVNYN3VBYK3H`):**
  - Table `watermark` (`watermark!A1:B2`): `key = last_seen_created_at`, seeded at `2026-10-24T22:00:00Z` (verified holding after the 22:57 EDT silent-path test run; logged as `Δ-020` for On-then-test sequence).
  - Table `alert_log` (`alert_log!A1:E2`): columns `alerted_at`, `lead_id`, `persona_result`, `utm_content`, `notes` (initialized `2026-10-24T22:00:00Z | — | — | — | ledger initialized; awaiting first stranger`).
- **v1.3 non-blocking follow-ups:**
  1. Name the UTM/persona fields explicitly in the alert email body (`persona_result`, `utm_source`, `utm_content`) instead of dumping `string(items('Apply_to_each'))`.
  2. Reconnect Facebook Pages API token with `pages_manage_posts` + `pages_read_engagement` for automated API metrics.
  3. Ship Instagram three-doors visual asset + bio link.

---

## 7. Divine Trinity Web Oracles (Non-Checkout Surface) — ADDED 2026-12-27

- **Endpoint:** `/api/oracle-chat` (Netlify Function `netlify/functions/oracle-chat.js`), multi-persona allowlist `lifesphere` (default; alias `lifespere`), `zeus`, and `aphrodite`. Unknown or traversal slugs return `400 unknown_persona`.
- **Pages:** `/docs/divine-trinity/lifesphere-chat/`, `/docs/divine-trinity/zeus-chat/`, and `/docs/divine-trinity/aphrodite-chat/`, linked from `/docs/divine-trinity/` alongside each Temple sublink.
- **Funnel isolation:** Zero `leads` table writes, zero Meta Pixel scripts, zero Stripe buy/checkout links, zero Patreon links, and zero changes to the quiz direct-insert lead path (`postLeadToSupabase`).
- **Safety contract:** Explicit Kypria Studios AI disclosure banner and reply-level enforcement (including god/deity identity checks), 18+ age gate (`403`), 180-minute break reminder, and crisis interception returning `988` resources (`200`, `provider_called: false`). Standby fails closed (`503 oracle_not_configured`) until `ORACLE_API_KEY` is configured in Netlify.
- **Provenance:** Canonical specs live under `docs/divine-trinity/personas/{lifesphere,zeus,aphrodite}.json`. See `docs/trinity-revival-runbook.md` for recovery status and owner sign-off items.

---

## Changelog

| Version | Date | Change |
|---|---|---|
| **v1.5** | 2026-12-27 | Added §7 Divine Trinity Web Oracles: multi-persona `/api/oracle-chat` allowlist (`lifesphere`, `zeus`, `aphrodite`), `zeus-chat` and `aphrodite-chat` pages linked from `/docs/divine-trinity/`, god/deity identity disclosure enforcement, zero funnel/leads/Stripe/Pixel coupling. |
| **v1.5** | 2026-12-30 | Wired the three active annual Stripe Payment Links as sub-links beneath the monthly Temple CTA on the quiz result page; re-verified Stripe product/price/payment-link IDs; closed the annual open decision. |
| **v1.4** | 2026-12-25 | Removed the CORS-blocked `sendBeacon` path and unused AI Studio `messenger` fields from the quiz; documented direct anon insert (`postLeadToSupabase`) as primary write path and single `Lead`/`quiz_capture` event firing; removed AI Studio links across 8 HTML files, Stripe test links from `pricing.html`, and buy links from `index.html` and `ai-hub.html`; recorded dropped `read_trinity_leads_for_alert` RLS policy. |
| **v1.3** | 2026-10-24 | Added §6 Trinity Messenger Surface + Alert Path: Messenger auto-reply/away/keyword canon (`kw_quiz` split from `MIRROR`, FAQ retired, "60 seconds" copy rule), PII-free `public.recent_trinity_leads()` RPC + `read_trinity_leads_for_alert` RLS policy, `Trinity-Lead-Alert` 15m Power Automate flow + OneDrive `TrinityLeadAlert.xlsx` watermark/alert_log ledger (`Δ-020`), and v1.3 non-blocking follow-ups. |
| **v1.2** | 2026-10-24 | Added §1a archetype→persona mapping and §1b live end-to-end verification; rewrote constraint traps to reflect the armed CHECK constraint; added §1c NULL-footgun migration record; marked checkpoint 3 RESOLVED; corrected the result-page CTA description to the verified 2-CTA structure (superseding "4 competing CTAs"); confirmed the quiz HTML is free of Gumroad/waitlist strings; added the `trinityb01` launch-campaign convention. |
| **v1.1** | 2026-10-23 | corrected pixel hit-count wording; tightened hygiene probe wording. |
| **v1.0** | 2026-10-23 | initial compile from PR #83 diff + live schema dump. |
