# Lifesphere Oracle Revival Runbook

Self-hosted replacement for the retiring Instagram AI Studio character `Lifespere` (`1146433393752885`, Meta shutdown `2027-01-18`).

## Architecture

```mermaid
flowchart LR
  User["Visitor (18+ gate)"] --> UI["docs/divine-trinity/lifesphere-chat/index.html"]
  UI -->|"GET/POST /api/oracle-chat"| Fn["netlify/functions/oracle-chat.js"]
  Fn --> Guard["netlify/shared/oracle-guard.js"]
  Fn --> Spec["docs/divine-trinity/personas/lifesphere.json"]
  Guard -->|"Crisis phrase"| Help["988 / 741741 response (no LLM call)"]
  Guard -->|"Compliant request"| Provider["Configured LLM API (ORACLE_PROVIDER)"]
```

## Key Decisions

- Keeps the quiz direct insert to `public.leads` completely untouched (`docs/FUNNEL-CONTRACT.md`).
- Zero buy links or Stripe URLs on the chat page (buy links stay on the quiz result page only).
- Zero writes to Supabase and zero Meta Pixel tracking on the private chat surface.
- Enforces `docs/meta-ai-studio-policy-template.md` Rule 1 (third-person AI description) and Rule 2 (explicit AI disclosure) at load time and output time.
- Uses no hardcoded retired model IDs; fails closed with HTTP `503` until `ORACLE_API_KEY` and `ORACLE_MODEL` are configured.
- Replaces the two dead `https://ig.me/m/lifespere` links in `docs/divine-trinity/index.html` and `docs/shrine-launch/index.html` with `/docs/divine-trinity/lifesphere-chat/`.

## Activation Steps (Netlify)

1. Set environment variables in Netlify Site Configuration -> Environment Variables (never commit values):
   - `ORACLE_PROVIDER` (`anthropic` recommended; `openai` supported)
   - `ORACLE_API_KEY` (`REDACTED`, mark **Contains secret values** in Netlify)
   - `ORACLE_MODEL` (recommended primary: `claude-sonnet-5-6`; OpenAI runner-up: `gpt-6.1-terra`; avoid retiring `gpt-4o`/`gpt-4.1` families shutting down `2027-01-14`)
   - `ORACLE_EFFORT` (Anthropic Claude 5/5.5/5.6/Opus 4.6: `low` default for interactive latency and cost; accepts `low`/`medium`/`high`/`xhigh`/`max`)
   - `ORACLE_MAX_TOKENS` (default `2048`, clamped `256`-`4096`; protects against adaptive-thinking token starvation)
   - Optional: `ORACLE_REASONING_EFFORT` (OpenAI GPT-5/GPT-6/o-series: defaults to `none` on `gpt-6.1-terra`, `gpt-6-sol`, `gpt-6-luna` and `low` on reasoning-only models like `gpt-6.3-astra`; `temperature` is automatically omitted when reasoning effort is not `none`)
   - Optional: `ORACLE_API_BASE` (custom OpenAI-compatible or Anthropic-compatible endpoint)
   - Optional: `ORACLE_RATE_LIMIT_PER_MIN` (default `20`, per-instance in-memory cap)
2. Deploy after merging to `main`.
3. Confirm `GET https://kypriatechnologies.org/api/oracle-chat` returns `"configured": true` along with expected `model`, `effort`, and `max_tokens`.

## Model Compatibility Notes (Verified 2026-12-27)

- **Anthropic Claude 5.5 / 5.6:** adaptive thinking is always on and counts toward `max_tokens`. Setting `max_tokens: 512` risks empty text blocks (`502 upstream_error`), and passing `thinking: { type: "disabled" }` returns `400` on Sonnet 5.6 / Opus 5.6. Use `output_config: { effort: "low" }` with `anthropic-version: 2026-10-21` and `max_tokens >= 2048`.
- **OpenAI GPT-6 / GPT-5:** `max_tokens` is deprecated in favor of `max_completion_tokens`, and `temperature` returns HTTP `400` unless `reasoning_effort` is `"none"` (supported on `gpt-6.1-terra`, `gpt-6-sol`, `gpt-6-luna`; unsupported on `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-sol`, `gpt-6-astra`). Legacy `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, and `gpt-4.1-mini` shut down `2027-01-14`.

## Merging Original Blocks If Export Arrives

The five original March 26, 2026 Instagram AI Studio instruction blocks (3,129 chars total) are not yet recovered from the `@mrspetses` export. If they arrive:

1. Archive the raw export outside the public repo.
2. Merge non-conflicting voice/canon guidance into `docs/divine-trinity/personas/lifesphere.json`.
3. Do NOT re-introduce `"never say as an AI"`, `"not a chatbot"`, or stale Patreon dollar tier names.
4. Run `node --test tests/oracle-revival.test.js` before committing.

## Verify

```powershell
node --test tests/oracle-revival.test.js
npm run build
```

```powershell
Invoke-RestMethod -Uri "https://kypriatechnologies.org/api/oracle-chat" -Method GET
```

## Rollback

Revert the merge commit on `main`. No database migrations or Stripe objects are modified by this feature.