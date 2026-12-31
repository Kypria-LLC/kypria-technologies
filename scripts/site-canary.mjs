#!/usr/bin/env node
// Kypria production canary — zero dependencies, Node 20+.
// Checks the public funnel end to end: apex, quiz, Supabase lead endpoint,
// Oracle Chat status, and the three persona chat pages.
// Usage:
//   node scripts/site-canary.mjs            # read-only checks
//   node scripts/site-canary.mjs --live     # also POST one tiny message per persona (costs tokens)
//   node scripts/site-canary.mjs --json     # machine-readable report
// Exit code 0 = all checks passed, 1 = at least one failed. No secrets are printed.

const BASE = (process.env.CANARY_BASE || 'https://kypriatechnologies.org').replace(/\/+$/, '');
const LIVE = process.argv.includes('--live');
const JSON_OUT = process.argv.includes('--json');
const TIMEOUT_MS = 30000;

// Expected public identifiers. If one of these changes on purpose, change it here too.
const EXPECT = {
  title: 'Kypria',
  ga4: 'G-ZR3YV47D0X',
  pixel: '1024027273624000', // Godly Zeus Web Pixel (portfolio 2061212768049584)
  analyticsMarker: 'KYPRIA_ANALYTICS_v1',
  supabaseHost: 'baizupiweobjkarchsyc.supabase.co',
  personas: ['lifesphere', 'zeus', 'aphrodite'],
  chatPaths: {
    zeus: '/docs/divine-trinity/zeus-chat/',
    aphrodite: '/docs/divine-trinity/aphrodite-chat/',
    lifesphere: '/docs/divine-trinity/lifesphere-chat/'
  }
};

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
}

async function timedFetch(url, opts = {}) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...opts, signal: ac.signal, redirect: 'follow' });
  } finally {
    clearTimeout(t);
  }
}

async function checkApex() {
  try {
    const res = await timedFetch(`${BASE}/`);
    const html = await res.text();
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '(none)';
    const missing = [];
    if (res.status !== 200) missing.push(`status=${res.status}`);
    if (!title.includes(EXPECT.title)) missing.push(`title="${title}"`);
    if (!html.includes(EXPECT.analyticsMarker)) missing.push('analytics marker');
    if (!html.includes(EXPECT.ga4)) missing.push(`GA4 ${EXPECT.ga4}`);
    if (!html.includes(EXPECT.pixel)) missing.push(`pixel ${EXPECT.pixel}`);
    record('apex', missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : `200 title="${title}" analytics+pixel present`);
  } catch (e) {
    record('apex', false, `fetch error: ${e.message}`);
  }
}

async function fetchQuizHtml() {
  const res = await timedFetch(`${BASE}/demos/mythic-persona-quiz/`);
  const html = await res.text();
  return { status: res.status, html };
}

async function checkQuiz(quiz) {
  const missing = [];
  if (quiz.status !== 200) missing.push(`status=${quiz.status}`);
  if (!quiz.html.includes('rest/v1/leads')) missing.push('lead insert path');
  if (!quiz.html.includes(EXPECT.supabaseHost)) missing.push(`supabase host ${EXPECT.supabaseHost}`);
  record('quiz', missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : `200, lead capture wired to ${EXPECT.supabaseHost}`);
}

async function checkSupabase(quiz) {
  const urlMatch = quiz.html.match(/SUPABASE_URL\s*=\s*'([^']+)'/);
  const keyMatch = quiz.html.match(/SUPABASE_ANON_KEY\s*=\s*'([^']+)'/);
  if (!urlMatch || !keyMatch) {
    record('supabase', false, 'could not extract SUPABASE_URL/ANON_KEY from quiz HTML');
    return;
  }
  const supaUrl = urlMatch[1];
  const anonKey = keyMatch[1];
  try {
    // Read probe: anon RLS returns 200 [] on a healthy project.
    const read = await timedFetch(`${supaUrl}/rest/v1/leads?select=created_at&limit=1`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
    });
    // Write-path probe without writing a row: unknown column -> 400 PGRST204 means PostgREST and the schema cache are alive.
    const write = await timedFetch(`${supaUrl}/rest/v1/leads`, {
      method: 'POST',
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ __canary_probe_nonexistent_column__: 'x' })
    });
    let code = '';
    try { code = (await write.json()).code || ''; } catch { /* ignore */ }
    const ok = read.status === 200 && write.status === 400 && code === 'PGRST204';
    record('supabase', ok, `read=${read.status} write-path=${write.status}${code ? ' ' + code : ''}`);
  } catch (e) {
    record('supabase', false, `fetch error: ${e.message}`);
  }
}

async function checkOracleStatus() {
  try {
    const res = await timedFetch(`${BASE}/api/oracle-chat`);
    const body = await res.json().catch(() => ({}));
    const missing = [];
    if (res.status !== 200) missing.push(`status=${res.status}`);
    if (body.configured !== true) missing.push('configured!=' + body.configured);
    if (!body.model) missing.push('model unset');
    const avail = Array.isArray(body.available_personas) ? body.available_personas : [];
    for (const p of EXPECT.personas) if (!avail.includes(p)) missing.push(`persona ${p} missing`);
    record('oracle-status', missing.length === 0, missing.length ? `problems: ${missing.join(', ')}` : `configured=true provider=${body.provider || '?'} model=${body.model}`);
  } catch (e) {
    record('oracle-status', false, `fetch error: ${e.message}`);
  }
}

async function checkChatPages() {
  for (const [persona, p] of Object.entries(EXPECT.chatPaths)) {
    try {
      const res = await timedFetch(`${BASE}${p}`);
      const html = await res.text();
      const missing = [];
      if (res.status !== 200) missing.push(`status=${res.status}`);
      if (!html.includes('/api/oracle-chat')) missing.push('endpoint ref');
      if (!html.includes('age_confirmed')) missing.push('age gate');
      record(`chat-page:${persona}`, missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : '200, endpoint + age gate present');
    } catch (e) {
      record(`chat-page:${persona}`, false, `fetch error: ${e.message}`);
    }
  }
}

async function checkOracleLive() {
  for (const persona of EXPECT.personas) {
    try {
      const res = await timedFetch(`${BASE}/api/oracle-chat?persona=${persona}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: BASE },
        body: JSON.stringify({
          persona,
          age_confirmed: true,
          messages: [{ role: 'user', content: 'Canary check: reply with one short sentence in character.' }]
        })
      });
      const body = await res.json().catch(() => ({}));
      const ok = res.status === 200 && body.ok === true && body.provider_called === true && typeof body.reply === 'string' && body.reply.length > 0;
      record(`oracle-live:${persona}`, ok, ok ? `200 reply ${body.reply.length} chars` : `status=${res.status} error=${body.error || 'unknown'}`);
    } catch (e) {
      record(`oracle-live:${persona}`, false, `fetch error: ${e.message}`);
    }
  }
}

async function main() {
  let quiz = { status: 0, html: '' };
  await checkApex();
  try {
    quiz = await fetchQuizHtml();
    await checkQuiz(quiz);
    await checkSupabase(quiz);
  } catch (e) {
    record('quiz', false, `fetch error: ${e.message}`);
  }
  await checkOracleStatus();
  await checkChatPages();
  if (LIVE) await checkOracleLive();

  const failed = results.filter(r => !r.ok);
  if (JSON_OUT) {
    console.log(JSON.stringify({ base: BASE, live: LIVE, checkedAt: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results }, null, 2));
  } else {
    console.log(`Kypria canary -> ${BASE}${LIVE ? ' (live POST enabled)' : ''}`);
    for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(24)} ${r.detail}`);
    console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? `, ${failed.length} FAILED` : ''}`);
  }
  process.exit(failed.length ? 1 : 0);
}

main();
