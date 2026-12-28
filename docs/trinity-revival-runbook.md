# Divine Trinity Web Oracles — Revival Runbook

Self-hosted replacements for the Meta AI custom characters scheduled for deletion on 2027-01-18. All three personas share one Netlify Function (`/api/oracle-chat`) with zero `leads` writes, zero Meta Pixel scripts, and zero Stripe/Patreon buy links.

## Architecture

```mermaid
flowchart LR
  Hub["/docs/divine-trinity/"] --> Z["/docs/divine-trinity/zeus-chat/"]
  Hub --> A["/docs/divine-trinity/aphrodite-chat/"]
  Hub --> L["/docs/divine-trinity/lifesphere-chat/"]
  Z -->|"persona=zeus"| Fn["/api/oracle-chat<br/>(oracle-chat.js)"]
  A -->|"persona=aphrodite"| Fn
  L -->|"default / lifesphere"| Fn
  Fn --> Guard["oracle-guard.js<br/>(18+, 988 crisis, 3h, AI disclosure)"]
  Fn --> Specs["docs/divine-trinity/personas/<br/>{zeus,aphrodite,lifesphere}.json"]
  Fn -->|"ORACLE_API_KEY + ORACLE_MODEL"| LLM["Anthropic / OpenAI API"]
```

## Persona Provenance and Open Decisions

| Persona | Slug | Legacy Meta ID | Source and Recovery Status | Open Decision |
|---|---|---|---|---|
| Godly Zeus | `zeus` | FB `2100327107136263` | `custom_ais.json[12]` (updated `2025-10-16`, Unpublished/Created). Duplicate draft `[13]` (`2025-08-29`) matches verbatim. Public FB link returned Not Available on 2026-12-27. | Confirm whether live Meta Zeus differed from the 2025 unpublished draft before activating. |
| Aphrodite Goddess | `aphrodite` | FB `28476550585324573` | **Option B (default):** approved 2026-03-26 Rule 1 third-person `description` (`custom_ais.json[2]`) + 2026-05-17 Instructions 1-5 and 3 example exchanges (`custom_ais.json[0]`), normalized `Lifespere` -> `Lifesphere`. Omitted unverified `$79/month`, dead `/temples/aphrodite`, `patreon.com/c/Mrspetses`, and anti-disclosure phrases. | Choose **Option B** (merged default) vs **Option A** (May 17 voice description patched for disclosure). |
| Lifesphere | `lifesphere` (alias `lifespere`) | IG `1146433393752885` | Rebuilt from canon; original 5 instruction blocks (3,129 chars) from `@mrspetses` IG export are still missing locally and in GitHub/FB ZIPs. | Export `@mrspetses` Instagram JSON and reconcile the 5 instruction blocks. |

## Activation

One set of Netlify environment variables on `kypria-basilica` activates all three personas simultaneously:

- `ORACLE_PROVIDER` (`anthropic` or `openai`) — already set in Netlify (`anthropic`).
- `ORACLE_MODEL` — already set in Netlify (`claude-sonnet-5-6`).
- `ORACLE_EFFORT` (`low` default for Anthropic effort models) — already set in Netlify.
- `ORACLE_MAX_TOKENS` (`2048` default, clamped `256..4096`) — already set in Netlify.
- `ORACLE_API_KEY` — **still unset** (causes fail-closed `503 oracle_not_configured`). Adding this key activates Zeus, Aphrodite, and Lifesphere together.

Note: OpenAI `gpt-4o` / `gpt-4.1` retire on **2027-01-14**; Meta AI custom characters delete on **2027-01-18**.

## Verify

```powershell
# 1. Unit tests (all 3 specs, routing, safety guardrails, HTML hygiene)
node --test tests/oracle-revival.test.js

# 2. Production build
npm run build

# 3. Live standby probes (post-merge)
foreach ($p in 'lifesphere','zeus','aphrodite') {
  $r = Invoke-RestMethod "https://kypriatechnologies.org/api/oracle-chat?persona=$p"
  "$p -> ok=$($r.ok) configured=$($r.configured) name=$($r.display_name) sha=$($r.spec_sha256.Substring(0,12))"
}
try {
  Invoke-WebRequest "https://kypriatechnologies.org/api/oracle-chat?persona=apollo" -UseBasicParsing
} catch {
  "apollo -> HTTP $([int]$_.Exception.Response.StatusCode)" # expect 400
}
```

## Top 2 Failure Modes

1. **Missing bundled persona JSON in Netlify Lambda:** If `netlify.toml` `[functions."oracle-chat"].included_files` omits `zeus.json` or `aphrodite.json`, local tests pass while live cold-start throws `Missing canonical persona spec` and returns `500` on all personas.
2. **Stale/unconfigured provider key or model mismatch:** Because all three personas share `ORACLE_API_KEY` and `ORACLE_MODEL`, an expired key, invalid model ID, or wrong Anthropic/OpenAI version returns `502`/`503` across all three chats at once (crisis `988` interception still returns `200` with `provider_called: false`).

## Out of Scope / Follow-Ups

- Legacy `docs/divine-trinity/zeus.html` and `docs/divine-trinity/aphrodite.html` retain Meta Pixel `1024027273624000` (lines 20-25); not modified by this runbook.
- `buy.stripe.com/eVqeVc0z5csfdst8QJ1gs0s` remains only on `docs/shrine-launch/index.html` per `FUNNEL-CONTRACT.md` §3.
