# Kypria / Godly Zeus Stripe Product Map — v1.3 (2026-12-30, live-verified)

> **WARNING: livemode = true. All transactions are real money. There is no sandbox here. Every product created, price set, or payment link generated is live.**

---

## Account Snapshot — 2026-12-30 (verified via Stripe API, livemode)

| Field | Value |
|---|---|
| Mode | livemode = true (`acct_1SNypMADK1uzxo0b`, Kypria LLC) |
| Charges (all time) | 0 |
| Payment intents (all time) | 0 |
| Active subscriptions | 0 (none, any status) |
| Checkout sessions | 100 most recent are all `expired` / `unpaid` (has_more: true) |
| Payment links in account | 55 total |
| Products in catalog | 53 |
| Paid products wired on the site | 4: Zeus Temple, Aphrodite Temple, Lifesphere Temple (quiz), MythicAssetCatalog API Access (demo paywall) |

---

## Canonical Product Table (verified 2026-12-30)

| Persona | Product Name | Live Price | Product ID | Price ID | Buy Link(s) on main |
|---|---|---|---|---|---|
| Zeus | Zeus Temple | $49/mo recurring | `prod_TVGm7qxwJwd2eU` | `price_1SYGFAADK1uzxo0bLHS82RMu` | Quiz: https://buy.stripe.com/6oUbJ095Bcsfcopd6Z1gs0E (`plink_1SlffkADK1uzxo0bBxG4J6Ml`) — also `/docs/shrine-launch/` |
| Aphrodite (quiz) | Aphrodite Temple — Monthly | $79/mo recurring | `prod_ULLD9uSHwzaznx` | `price_1TMeXHADK1uzxo0bSj1wnKFi` | Quiz: https://buy.stripe.com/5kQfZg3Lhak73RTgjb1gs0O (`plink_1TMeXLADK1uzxo0by6QHVJ71`) |
| Aphrodite (legacy) | Aphrodite Temple | $79/mo recurring | `prod_TVGvaVGH5D6422` | `price_1SYGNBADK1uzxo0b8DMGlq01` | Only `/docs/shrine-launch/`: https://buy.stripe.com/eVqeVc0z5csfdst8QJ1gs0s (`plink_1SYGa8ADK1uzxo0bKnvrvKjX`) |
| Lifesphere | Lifesphere Temple | $149/mo recurring | `prod_TVH0jrAakN4K9E` | `price_1SYGSEADK1uzxo0bwoAZP2XQ` | Quiz: https://buy.stripe.com/3cI28q81xeAnbklff71gs0t (`plink_1SYGcvADK1uzxo0bML6yyU00`) — also `/docs/shrine-launch/` |
| Persona Engine demo | MythicAssetCatalog API Access | $29/mo recurring | `prod_UAUVrfIfvD1cPa` | `price_1TC9WsADK1uzxo0bSwYbf4YF` | Only `/demos/persona-engine/`: https://buy.stripe.com/aFabJ0chNdwjbkl7MF1gs0I (`plink_1TC9WyADK1uzxo0bXJUMZmpt`) |
| All three (retired) | Founding Member | $19/mo — deactivated | `prod_UVO81vjCKsEdfp` | `price_1TWNLoADK1uzxo0bLyjACyzu` — deactivated | Link `plink_1TWNLvADK1uzxo0bs0ZAA59e` inactive; removed from quiz by `844e68e` (2026-05-15) |

Corrections vs v1.1: Aphrodite and Lifesphere are **monthly subscriptions**, not one-time. The quiz Lifesphere link sells `prod_TVH0jrAakN4K9E` (Lifesphere Temple), not `prod_TjrqhMKSxlZ8hH` (Dream Decoder - Premium Tier). The Founding Member tier is retired, not shipped.

---

## Annual Prices — active, wired on the quiz result page (2026-12-30)

All three annual Payment Links are active in Stripe, created 2026-12-18. PR #93 removed the homepage annual buy links and replaced them with quiz CTAs. On 2026-12-30 the three annual links were wired as sub-links beneath the monthly Temple CTA on the quiz result page (`demos/mythic-persona-quiz/index.html`); the monthly link remains the primary button.

| Persona | Annual Price | Price ID | Product ID | Payment Link |
|---|---|---|---|---|
| Zeus | $490/yr | `price_1TXfDrADK1uzxo0bnk3ab6CG` | `prod_TVGm7qxwJwd2eU` | https://buy.stripe.com/00w00i2Hd1NB2NPd6Z1gs0R (`plink_1TXfDzADK1uzxo0bSwsi9gMJ`) |
| Aphrodite | $790/yr | `price_1TXfDsADK1uzxo0bWKLzsVwG` | `prod_TVGvaVGH5D6422` (legacy product) | https://buy.stripe.com/7sYbJ05Tpbobcop8QJ1gs0Q (`plink_1TXfDzADK1uzxo0bRPDNgLBt`) |
| Lifesphere | $1,490/yr | `price_1TXfDrADK1uzxo0bcU7Ep8CH` | `prod_TVH0jrAakN4K9E` | https://buy.stripe.com/dRm3cu3Lh3VJ4VX7MF1gs0S (`plink_1TXfDzADK1uzxo0bNpV0nJ0Z`) |

Note: the Aphrodite annual price is attached to the legacy product (`prod_TVGvaVGH5D6422`), not the quiz product (`prod_ULLD9uSHwzaznx`). Both still map to the same Aphrodite Temple subscription offer on the result page.

---

## Off-funnel buy links still live (PR #93 follow-ups)

- `docs/shrine-launch/index.html` lines 615, 633, 651 — Zeus, legacy Aphrodite, Lifesphere monthly links (no quiz UTM, no `client_reference_id`).
- `demos/persona-engine/index.html` lines 969, 1047 — `$29/mo` MythicAssetCatalog API Access link. The quiz result page's "Explore the Pantheon" link and `docs/zeus-temple/index.html` both send visitors to this demo.
- Checkout sessions show the persona-engine `$29/mo` link was hit 2026-12-28 (2 expired/unpaid sessions); all other recent sessions are the quiz links with expired/unpaid status.

---

## Deprecated Payment Links (Zeus Temple dupes)

These 3 Payment Links resolved to `prod_TVGm7qxwJwd2eU` / `price_1SYGFAADK1uzxo0bLHS82RMu` ($49/mo recurring) with zero references on the site. Inventoried May 17 2026 (see `stripe-deprecated-plinks.json`).

| Payment Link ID | Buy URL | Status |
|---|---|---|
| `plink_1SYGWEADK1uzxo0bL3dxioCk` | `https://buy.stripe.com/cNiaEW2Hd0JxfABff71gs0r` | deactivated 2026-05-18 |
| `plink_1TLN30ADK1uzxo0bX5YhqUiD` | `https://buy.stripe.com/14A3cu6XteAn7450kd1gs0K` | deactivated 2026-05-18 |
| `plink_1TMO03ADK1uzxo0bDPYqiCBo` | `https://buy.stripe.com/9B6cN481xbobfABff71gs0N` | deactivated 2026-05-18 |

Canonical kept Payment Link: `plink_1SlffkADK1uzxo0bBxG4J6Ml` → `https://buy.stripe.com/6oUbJ095Bcsfcopd6Z1gs0E`.

---

## Persona-to-Product Mapping (Stripe Welcome Email Cron 4c04e762 — PAUSED)

Aligned with `netlify/shared/meta-capi.js` (verified 2026-12-30).

| Product ID | Persona Voice |
|---|---|
| `prod_TVGm7qxwJwd2eU` (Zeus Temple) | Zeus |
| `prod_ULLD9uSHwzaznx` (Aphrodite Temple — Monthly) | Aphrodite |
| `prod_TVGvaVGH5D6422` (Aphrodite Temple, legacy) | Aphrodite |
| `prod_TVH0jrAakN4K9E` (Lifesphere Temple) | Lifesphere |
| `prod_TjrqhMKSxlZ8hH` (Dream Decoder - Premium Tier, legacy) | Lifesphere |
| `prod_UVO81vjCKsEdfp` (Founding Member, retired) | Quiz result metadata persona; default Zeus if unavailable |
| `prod_UAUVrfIfvD1cPa` (MythicAssetCatalog API Access) | Zeus (default) |

The cron reads the product ID from the completed payment and assigns the persona voice. Do not resume the cron manually.

---

## Quiz Result → Buy Link Routing

| Quiz Result | Buy Link |
|---|---|
| Zeus | https://buy.stripe.com/6oUbJ095Bcsfcopd6Z1gs0E |
| Aphrodite | https://buy.stripe.com/5kQfZg3Lhak73RTgjb1gs0O |
| Lifesphere | https://buy.stripe.com/3cI28q81xeAnbklff71gs0t |

Always use the quiz-specific Aphrodite link (ending `gjb1gs0O`), not the legacy `eVqeVc0z5csfdst8QJ1gs0s`, from the quiz result page.

The result page collapses to ONE persona-matched Stripe Buy hero + share. The $19 Founding Member anchor was retired 2026-05-15 (`844e68e`) — do not re-add it.

---

## Founding Member Tier (RETIRED 2026-05-15, commit `844e68e`)

| Field | Value |
|---|---|
| Product ID | `prod_UVO81vjCKsEdfp` (deactivated) |
| Price ID | `price_1TWNLoADK1uzxo0bLyjACyzu` (deactivated) |
| Payment Link | `plink_1TWNLvADK1uzxo0bs0ZAA59e` — inactive |
| Quiz page state | CTA removed; "Founding $19/mo tier retired" comment at `demos/mythic-persona-quiz/index.html:1735` |

---

## Active Cron Summary

| Cron ID | Name | Status | Notes |
|---|---|---|---|
| 4c04e762 | Stripe Welcome Email | PAUSED | First paying subscriber not yet reached (0 subscriptions, 0 charges). Do not resume manually. |

---

## Pitfalls

| Pitfall | Details |
|---|---|
| livemode vs test mode | This account is livemode only. Confirm livemode before creating any resource. |
| Duplicate products | The catalog holds 53 products, including two Aphrodite Temple products. Always list products before creating a new one. |
| Forgetting to update this file | Update the Canonical Product Table and Persona-to-Product Mapping immediately after any Stripe change. |
| Calling stripe.connect from cron | The Stripe Welcome Email cron (4c04e762) silences the connect call. Do not add `stripe.connect` inside cron logic. |
| Wrong Aphrodite link | The quiz link (`5kQfZg3Lhak73RTgjb1gs0O`) sells `prod_ULLD9uSHwzaznx`; the legacy link (`eVqeVc0z5csfdst8QJ1gs0s`) sells `prod_TVGvaVGH5D6422`. Do not mix them. |
| Liveness-checking `buy.stripe.com` with curl | Active and inactive Payment Links both return HTTP 200 with the same client-rendered shell (675 KB). Check the Stripe API `active` flag, not the URL status. |

---

## Change Log

| Version | Date | Notes |
|---|---|---|
| v1.0 | May 12 2026 | Initial canonical map. |
| v1.1 | May 12 2026 | Founding Member tier shipped; quiz anchor wired (commit `0d99ce7`). |
| v1.2 | 2026-12-30 | Live-verified against Stripe API: zero subscriptions, charges, or payment intents; Aphrodite and Lifesphere corrected to monthly; correct product/price IDs; annual links added (active, unwired); Founding Member marked retired; off-funnel links listed; crawl-liveness pitfall added. |
| v1.3 | 2026-12-30 | Annual links wired on the quiz result page as sub-links beneath each monthly Temple CTA (Zeus $490/year, Aphrodite $790/year, Lifesphere $1,490/year). Product decision closed. |
