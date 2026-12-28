'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const {
  getDisclosureBanner,
  getDisclosureShort,
  CRISIS_RESPONSE_TEXT,
  SESSION_REMINDER_INTERVAL_MINUTES,
  SESSION_REMINDER_TEXT,
  validatePromptSpec,
  scrubInput,
  checkCrisis,
  checkAiIdentityQuestion,
  checkSessionReminder,
  enforceOutputCompliance
} = require('../shared/oracle-guard');

const MAX_BODY_BYTES = 32768;
const REQUEST_TIMEOUT_MS = 25000;
const RATE_WINDOW_MS = 60000;
const DEFAULT_RATE_LIMIT = 20;
const DEFAULT_MAX_TOKENS = 2048;
const MIN_MAX_TOKENS = 256;
const MAX_MAX_TOKENS = 4096;
const ANTHROPIC_LEGACY_VERSION = '2023-06-01';
const ANTHROPIC_EFFORT_VERSION = '2026-10-21';
const VALID_ANTHROPIC_EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
const VALID_OPENAI_EFFORTS = new Set(['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']);

function isAnthropicEffortModel(model) {
  return /^claude-(opus-5|sonnet-5|haiku-5|fable-5|mythos-5|opus-4-6)/i.test(model || '');
}

function isOpenAIReasoningModel(model) {
  return /^(gpt-[56]|o[134])/i.test(model || '');
}

function supportsOpenAINoneEffort(model) {
  return /^gpt-(6\.1-terra|6-sol|6-luna)\b/i.test(model || '');
}

const ALLOWED_ORIGINS = new Set([
  'https://kypriatechnologies.org',
  'https://www.kypriatechnologies.org'
]);

const ALLOWED_PERSONAS = new Set(['lifesphere', 'zeus', 'aphrodite']);
const PERSONA_ALIASES = new Map([['lifespere', 'lifesphere']]);

function normalizePersonaSlug(rawSlug) {
  if (rawSlug === undefined || rawSlug === null || rawSlug === '') return 'lifesphere';
  if (typeof rawSlug !== 'string') return null;
  const cleaned = rawSlug.trim().toLowerCase();
  if (!cleaned) return 'lifesphere';
  const mapped = PERSONA_ALIASES.get(cleaned) || cleaned;
  return ALLOWED_PERSONAS.has(mapped) ? mapped : null;
}

function loadPersonaSpec(rawSlug = 'lifesphere') {
  const slug = normalizePersonaSlug(rawSlug);
  if (!slug) {
    const err = new Error(`Unknown persona: ${String(rawSlug).slice(0, 40)}`);
    err.code = 'unknown_persona';
    throw err;
  }
  const rel = `docs/divine-trinity/personas/${slug}.json`;
  for (const candidate of [path.resolve(__dirname, '../../', rel), path.resolve(process.cwd(), rel)]) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, 'utf8');
      const spec = JSON.parse(raw);
      const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex').toUpperCase();
      return { spec, sha256 };
    }
  }
  throw new Error(`Missing canonical persona spec: ${rel}`);
}

function loadAllPersonaSpecs() {
  const map = new Map();
  for (const slug of ALLOWED_PERSONAS) {
    const loaded = loadPersonaSpec(slug);
    const validation = validatePromptSpec(loaded.spec);
    if (!validation.valid) throw new Error(`Invalid ${slug} spec: ${validation.errors.join('; ')}`);
    map.set(slug, loaded);
  }
  return map;
}

function getQueryPersona(event) {
  const qs = event && event.queryStringParameters;
  if (qs && typeof qs.persona === 'string') return qs.persona;
  const rawUrl = event && typeof event.rawUrl === 'string' ? event.rawUrl : '';
  if (rawUrl) { try { return new URL(rawUrl).searchParams.get('persona'); } catch { return undefined; } }
  return undefined;
}

function resolveAllowedOrigin(originHeader, env) {
  if (!originHeader || typeof originHeader !== 'string') return '';
  if (ALLOWED_ORIGINS.has(originHeader)) return originHeader;
  if (/^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(originHeader)) return originHeader;
  if (env.NETLIFY_DEV === 'true' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(originHeader)) {
    return originHeader;
  }
  return '';
}

function buildHeaders(origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Origin'
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return headers;
}

function getClientKey(event) {
  const headers = event.headers || {};
  const raw =
    headers['x-nf-client-connection-ip'] ||
    headers['X-Nf-Client-Connection-Ip'] ||
    headers['x-forwarded-for'] ||
    headers['X-Forwarded-For'] ||
    'unknown';
  return String(raw).split(',')[0].trim() || 'unknown';
}

function createRateLimiter(limitPerMin) {
  const buckets = new Map();
  return function allow(key, nowMs) {
    if (buckets.size > 2000) buckets.clear();
    const record = buckets.get(key) || [];
    const recent = record.filter((ts) => nowMs - ts < RATE_WINDOW_MS);
    if (recent.length >= limitPerMin) {
      buckets.set(key, recent);
      return false;
    }
    recent.push(nowMs);
    buckets.set(key, recent);
    return true;
  };
}

function getProviderConfig(env) {
  const rawProvider = (env.ORACLE_PROVIDER || '').trim().toLowerCase();
  const provider = rawProvider === 'anthropic' ? 'anthropic' : 'openai';
  const apiKey =
    (env.ORACLE_API_KEY || '').trim() ||
    (provider === 'anthropic'
      ? (env.ANTHROPIC_API_KEY || '').trim()
      : (env.OPENAI_API_KEY || '').trim());
  const model = (env.ORACLE_MODEL || '').trim();
  const apiBase = (env.ORACLE_API_BASE || '').trim();
  const anthropicWorkspaceId = (env.ORACLE_ANTHROPIC_WORKSPACE_ID || '').trim();
  const parsedMaxTokens = Number.parseInt(env.ORACLE_MAX_TOKENS || '', 10);
  const maxTokens = Number.isFinite(parsedMaxTokens)
    ? Math.min(MAX_MAX_TOKENS, Math.max(MIN_MAX_TOKENS, parsedMaxTokens))
    : DEFAULT_MAX_TOKENS;
  const rawEffort = (env.ORACLE_EFFORT || '').trim().toLowerCase();
  const effort = VALID_ANTHROPIC_EFFORTS.has(rawEffort) ? rawEffort : 'low';
  const rawReasoningEffort = (env.ORACLE_REASONING_EFFORT || '').trim().toLowerCase();
  const reasoningEffort = VALID_OPENAI_EFFORTS.has(rawReasoningEffort)
    ? rawReasoningEffort
    : (isOpenAIReasoningModel(model) ? (supportsOpenAINoneEffort(model) ? 'none' : 'low') : '');
  const missing = [];
  if (!apiKey) missing.push('ORACLE_API_KEY');
  if (!model) missing.push('ORACLE_MODEL');
  return {
    provider,
    apiKey,
    model,
    apiBase,
    anthropicWorkspaceId,
    maxTokens,
    effort,
    reasoningEffort,
    configured: missing.length === 0,
    missing
  };
}

function sanitizeLogText(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value
    .replace(/sk-[A-Za-z0-9_-]+/g, 'sk-REDACTED')
    .replace(/pplx-[A-Za-z0-9_-]+/g, 'pplx-REDACTED')
    .replace(/Bearer\s+\S+/gi, 'Bearer REDACTED')
    .replace(/(x-api-key|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=REDACTED')
    .replace(/[\r\n\t]+/g, ' ')
    .trim();
  return cleaned ? cleaned.slice(0, 200) : null;
}

async function readUpstreamErrorDetail(resp) {
  const requestId =
    resp && resp.headers && typeof resp.headers.get === 'function'
      ? sanitizeLogText(resp.headers.get('request-id') || resp.headers.get('x-request-id') || '')
      : null;
  let upstreamType = null;
  let upstreamMessage = null;
  if (resp && typeof resp.text === 'function') {
    try {
      const raw = await resp.text();
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const errObj = parsed && typeof parsed.error === 'object' ? parsed.error : null;
          if (errObj) {
            upstreamType = sanitizeLogText(errObj.type || errObj.code || '');
            upstreamMessage = sanitizeLogText(errObj.message || '');
          } else {
            upstreamMessage = sanitizeLogText(raw);
          }
        } catch {
          upstreamMessage = sanitizeLogText(raw);
        }
      }
    } catch {
      // Ignore body read failures; status and request_id are still logged.
    }
  }
  return { upstreamType, upstreamMessage, requestId };
}

// A redirected turn ends the provider context. Older clients may still send it
// and its resource notice on later requests. The current user turn was checked
// separately and must still get its own 988 response when appropriate.
function contextAfterRedirect(messages) {
  for (let i = messages.length - 2; i >= 0; i--) {
    if (messages[i].role !== 'user' || !checkCrisis(messages[i].content)) continue;
    let start = i + 1;
    while (start < messages.length && messages[start].role !== 'user') start++;
    return messages.slice(start);
  }
  return messages;
}

async function callUpstreamProvider({ config, systemPrompt, messages, fetchImpl }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    if (config.provider === 'anthropic') {
      const endpoint = config.apiBase || 'https://api.anthropic.com/v1/messages';
      const useEffort = isAnthropicEffortModel(config.model);
      const bodyPayload = {
        model: config.model,
        max_tokens: config.maxTokens,
        system: systemPrompt,
        messages
      };
      if (useEffort) {
        bodyPayload.output_config = { effort: config.effort };
      }
      const reqHeaders = {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': useEffort ? ANTHROPIC_EFFORT_VERSION : ANTHROPIC_LEGACY_VERSION
      };
      if (config.anthropicWorkspaceId) {
        reqHeaders['anthropic-workspace-id'] = config.anthropicWorkspaceId;
      }
      const resp = await fetchImpl(endpoint, {
        method: 'POST',
        headers: reqHeaders,
        body: JSON.stringify(bodyPayload),
        signal: controller.signal
      });
      if (!resp.ok) {
        const detail = await readUpstreamErrorDetail(resp);
        const e = new Error('upstream_http_error');
        e.status = resp.status;
        e.upstreamType = detail.upstreamType;
        e.upstreamMessage = detail.upstreamMessage;
        e.requestId = detail.requestId;
        throw e;
      }
      const data = await resp.json();
      const blocks = Array.isArray(data.content) ? data.content : [];
      const text = blocks.filter((b) => b && b.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('\n').trim();
      if (!text) throw new Error('upstream_empty_reply');
      return text;
    }
    const endpoint = config.apiBase || 'https://api.openai.com/v1/chat/completions';
    const isReasoning = isOpenAIReasoningModel(config.model);
    const bodyPayload = {
      model: config.model,
      max_completion_tokens: config.maxTokens,
      messages: [{ role: 'system', content: systemPrompt }, ...messages]
    };
    if (isReasoning) {
      bodyPayload.reasoning_effort = config.reasoningEffort;
      if (config.reasoningEffort === 'none') {
        bodyPayload.temperature = 0.75;
      }
    } else {
      bodyPayload.temperature = 0.75;
    }
    const resp = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal
    });
    if (!resp.ok) {
      const detail = await readUpstreamErrorDetail(resp);
      const e = new Error('upstream_http_error');
      e.status = resp.status;
      e.upstreamType = detail.upstreamType;
      e.upstreamMessage = detail.upstreamMessage;
      e.requestId = detail.requestId;
      throw e;
    }
    const data = await resp.json();
    const choice = Array.isArray(data.choices) ? data.choices[0] : null;
    const text = choice && choice.message && typeof choice.message.content === 'string' ? choice.message.content.trim() : '';
    if (!text) throw new Error('upstream_empty_reply');
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function createHandler(deps = {}) {
  const env = deps.env || process.env;
  const fetchImpl = deps.fetchImpl || globalThis.fetch;
  const nowFn = deps.nowFn || (() => Date.now());
  const logError = typeof deps.logError === 'function' ? deps.logError : (line) => console.error(line);
  let injected = null;
  if (deps.spec) {
    const validation = validatePromptSpec(deps.spec);
    if (!validation.valid) throw new Error(`Invalid injected spec: ${validation.errors.join('; ')}`);
    injected = { spec: deps.spec, sha256: deps.specSha256 || 'injected' };
  }
  const specMap = injected ? null : (deps.specs || loadAllPersonaSpecs());
  function resolvePersona(rawPersona) {
    if (injected) {
      if (rawPersona !== undefined && rawPersona !== null && rawPersona !== '') {
        if (!normalizePersonaSlug(rawPersona)) return null;
      }
      return injected;
    }
    const slug = normalizePersonaSlug(rawPersona);
    return slug ? specMap.get(slug) || null : null;
  }

  const parsedLimit = Number.parseInt(env.ORACLE_RATE_LIMIT_PER_MIN || '', 10);
  const limitPerMin = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : DEFAULT_RATE_LIMIT;
  const allowRequest = createRateLimiter(limitPerMin);

  return async function handler(event) {
    const reqHeaders = event.headers || {};
    const originHeader = reqHeaders.origin || reqHeaders.Origin || '';
    const allowedOrigin = resolveAllowedOrigin(originHeader, env);
    const headers = buildHeaders(allowedOrigin);
    const method = (event.httpMethod || 'GET').toUpperCase();
    if (method === 'OPTIONS') return { statusCode: 204, headers, body: '' };
    const config = getProviderConfig(env);

    if (method === 'GET') {
      const loaded = resolvePersona(getQueryPersona(event));
      if (!loaded) {
        return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: 'unknown_persona', allowed_personas: Array.from(ALLOWED_PERSONAS) }) };
      }
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          ok: true,
          persona: loaded.spec.slug,
          display_name: loaded.spec.display_name,
          legacy_alias: loaded.spec.legacy_meta_display_name,
          available_personas: Array.from(ALLOWED_PERSONAS),
          configured: config.configured,
          provider: config.provider,
          model_configured: Boolean(config.model),
          model: config.model || null,
          max_tokens: config.maxTokens,
          effort: config.provider === 'anthropic' ? (isAnthropicEffortModel(config.model) ? config.effort : null) : (config.reasoningEffort || null),
          setup_required: config.missing,
          age_gate_required: true,
          reminder_interval_minutes: SESSION_REMINDER_INTERVAL_MINUTES,
          recovery_status: loaded.spec.recovery_status,
          disclosure: getDisclosureBanner(loaded.spec),
          welcome_message: loaded.spec.welcome_message,
          ice_breakers: loaded.spec.ice_breakers,
          spec_sha256: loaded.sha256
        })
      };
    }

    if (method !== 'POST') {
      return { statusCode: 405, headers: { ...headers, Allow: 'GET, POST, OPTIONS' }, body: JSON.stringify({ ok: false, error: 'method_not_allowed' }) };
    }
    const nowMs = nowFn();
    if (!allowRequest(getClientKey(event), nowMs)) {
      return { statusCode: 429, headers: { ...headers, 'Retry-After': '60' }, body: JSON.stringify({ ok: false, error: 'rate_limited', message: 'Please pause for a moment before sending another message.' }) };
    }
    const rawBody = typeof event.body === 'string'
      ? (event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body)
      : '';
    if (!rawBody || Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: 'invalid_body_size' }) };
    }
    let payload;
    try { payload = JSON.parse(rawBody); } catch {
      return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: 'invalid_json' }) };
    }
    const requestedPersona = payload && payload.persona !== undefined ? payload.persona : getQueryPersona(event);
    const loaded = resolvePersona(requestedPersona);
    if (!loaded) {
      return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: 'unknown_persona', allowed_personas: Array.from(ALLOWED_PERSONAS) }) };
    }
    const shortDisclosure = getDisclosureShort(loaded.spec);
    if (!payload || payload.age_confirmed !== true) {
      return { statusCode: 403, headers, body: JSON.stringify({ ok: false, error: 'age_confirmation_required', message: 'Please confirm you are 18 or older to chat with this AI persona.' }) };
    }
    const messages = scrubInput(payload.messages);
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: 'missing_user_message', message: 'Provide at least one user message.' }) };
    }
    const reminder3h = checkSessionReminder(payload.session_started_at, nowMs);
    if (checkCrisis(lastMessage.content)) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          ok: true, persona: loaded.spec.slug, legacy_alias: loaded.spec.legacy_meta_display_name, is_ai: true,
          reply: CRISIS_RESPONSE_TEXT, disclosure: shortDisclosure, disclosure_enforced: true,
          crisis_redirect: true, provider_called: false, reminder_3h: reminder3h,
          reminder_message: reminder3h ? SESSION_REMINDER_TEXT : null
        })
      };
    }
    if (!config.configured) {
      return {
        statusCode: 503,
        headers,
        body: JSON.stringify({
          ok: false, error: 'oracle_not_configured', configured: false, persona: loaded.spec.slug,
          disclosure: shortDisclosure, setup_required: config.missing,
          message: `${loaded.spec.display_name} is rebuilt on kypriatechnologies.org and awaiting API key and model activation.`
        })
      };
    }
    if (typeof fetchImpl !== 'function') {
      return { statusCode: 500, headers, body: JSON.stringify({ ok: false, error: 'fetch_unavailable' }) };
    }
    const identityAsked = checkAiIdentityQuestion(lastMessage.content);
    try {
      const rawReply = await callUpstreamProvider({
        config, systemPrompt: loaded.spec.system_prompt, messages: contextAfterRedirect(messages), fetchImpl
      });
      const compliant = enforceOutputCompliance(rawReply, identityAsked, loaded.spec);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          ok: true, persona: loaded.spec.slug, legacy_alias: loaded.spec.legacy_meta_display_name, is_ai: true,
          reply: compliant.reply, disclosure: shortDisclosure, disclosure_enforced: compliant.disclosure_enforced,
          crisis_redirect: false, provider_called: true, reminder_3h: reminder3h,
          reminder_message: reminder3h ? SESSION_REMINDER_TEXT : null
        })
      };
    } catch (err) {
      const isTimeout = err && err.name === 'AbortError';
      const safeError = isTimeout
        ? 'upstream_timeout'
        : sanitizeLogText(err && err.message) || 'upstream_error';
      logError(JSON.stringify({
        event: 'oracle_upstream_failure',
        persona: loaded.spec.slug,
        provider: config.provider,
        model: sanitizeLogText(config.model),
        error: safeError,
        status: err && Number.isFinite(err.status) ? err.status : null,
        upstream_type: sanitizeLogText(err && err.upstreamType),
        upstream_message: sanitizeLogText(err && err.upstreamMessage),
        request_id: sanitizeLogText(err && err.requestId),
        workspace_header_sent: config.provider === 'anthropic' ? Boolean(config.anthropicWorkspaceId) : false
      }));
      return {
        statusCode: isTimeout ? 504 : 502,
        headers,
        body: JSON.stringify({
          ok: false, error: isTimeout ? 'upstream_timeout' : 'upstream_error',
          message: 'The Oracle could not reach its model provider right now. Please try again.'
        })
      };
    }
  };
}

let defaultHandler = null;
exports.handler = async function handler(event, context) {
  if (!defaultHandler) defaultHandler = createHandler();
  return defaultHandler(event, context);
};
exports.createHandler = createHandler;
exports.loadPersonaSpec = loadPersonaSpec;
exports.loadAllPersonaSpecs = loadAllPersonaSpecs;
exports.ALLOWED_PERSONAS = ALLOWED_PERSONAS;
exports.normalizePersonaSlug = normalizePersonaSlug;