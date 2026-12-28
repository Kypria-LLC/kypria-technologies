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
   - `ORACLE_PROVIDER` (`openai` or `anthropic`)
   - `ORACLE_API_KEY` (`REDACTED`)
   - `ORACLE_MODEL` (explicit active model ID)
   - Optional: `ORACLE_API_BASE` (custom OpenAI-compatible or Anthropic-compatible endpoint)
   - Optional: `ORACLE_RATE_LIMIT_PER_MIN` (default `20`)
2. Deploy after merging to `main`.
3. Confirm `GET https://kypriatechnologies.org/api/oracle-chat` returns `"configured": true`.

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