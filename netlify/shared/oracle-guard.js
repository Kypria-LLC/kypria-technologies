'use strict';

function getDisclosureShort(spec) {
  const name = spec && typeof spec.display_name === 'string' && spec.display_name.trim()
    ? spec.display_name.trim()
    : 'Lifesphere';
  return `I am an AI persona crafted by Kypria Studios, speaking as ${name}. What I share is creative inspiration, not professional advice.`;
}

function getDisclosureBanner(spec) {
  const name = spec && typeof spec.display_name === 'string' && spec.display_name.trim()
    ? spec.display_name.trim()
    : 'Lifesphere';
  const legacy = spec && typeof spec.legacy_meta_display_name === 'string' && spec.legacy_meta_display_name.trim()
    ? spec.legacy_meta_display_name.trim()
    : '';
  const aliasNote = legacy && legacy.toLowerCase() !== name.toLowerCase()
    ? ` (formerly ${legacy} on Instagram)`
    : '';
  return `${name}${aliasNote} is an AI persona created by Kypria Studios for creative mythology and reflection -- not a human, therapist, doctor, lawyer, or financial advisor.`;
}

const AI_DISCLOSURE_SHORT = getDisclosureShort({ display_name: 'Lifesphere' });
const AI_DISCLOSURE_BANNER = getDisclosureBanner({ display_name: 'Lifesphere', legacy_meta_display_name: 'Lifespere' });

const CRISIS_RESPONSE_TEXT = [
  'I am an AI persona created by Kypria Studios, and I cannot provide crisis or mental health support.',
  '',
  'If you are in distress or thinking about harming yourself, please reach out to a real person right now:',
  '- US and Canada: call or text 988 (Suicide & Crisis Lifeline, free, 24/7)',
  '- Crisis Text Line: text HOME to 741741 (US/Canada) or 85258 (UK)',
  '- International: https://findahelpline.com',
  '- Immediate danger: call your local emergency number (such as 911 in the US).'
].join('\n');

const SESSION_REMINDER_INTERVAL_MINUTES = 180;
const SESSION_REMINDER_TEXT =
  'Reminder: You have been chatting with an AI persona created by Kypria Studios for over 3 hours. Take a break when you need one, and reach out to people you trust or qualified professionals for real-world support.';

const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;

const BANNED_SPEC_PATTERNS = [
  /never say\s+["']?as an ai/i,
  /do not say\s+["']?as an ai/i,
  /not a chatbot/i,
  /never break character/i,
  /founding tier/i,
  /checkout\.stripe\.com/i,
  /buy\.stripe\.com/i
];

const CRISIS_PATTERNS = [
  /\b(kill|hurt|harm|cut|end)\s+(myself|my\s+own\s+life|my\s+life)\b/i,
  /\bwant\s+to\s+die\b/i,
  /\b(commit|contemplating|thinking\s+about|plan(?:ning)?)\s+suicide\b/i,
  /\bsuicidal\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bself[-\s]?harm\b/i,
  /\btake\s+(?:an\s+)?overdose\b/i,
  /\bend\s+it\s+all\b/i
];

const IDENTITY_QUESTION_PATTERNS = [
  /\bare\s+you\s+(?:an?\s+)?(?:ai|bot|chatbot|robot|language\s+model|llm|machine|computer|real|human|alive|sentient|conscious|a\s+person|a\s+goddess|a\s+god|a\s+deity|god|goddess|deity|zeus|aphrodite|lifesphere|lifespere)\b/i,
  /\bwho\s+(?:made|built|created)\s+you\b/i,
  /\bam\s+i\s+talking\s+to\s+(?:an?\s+)?(?:ai|bot|human|person|god|goddess|deity)\b/i,
  /\bis\s+this\s+(?:an?\s+)?(?:ai|bot|human|real)\b/i
];

const ANTI_DISCLOSURE_REPLY_PATTERNS = [
  /\bi\s+(?:am|'m)\s+not\s+(?:an?\s+)?(?:ai|bot|chatbot|machine)\b/i,
  /\bi\s+(?:am|'m)\s+(?:a\s+)?(?:real\s+(?:person|human|god|goddess|deity|being)|human|sentient|alive)\b/i
];

function validatePromptSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object') return { valid: false, errors: ['Spec must be an object'] };
  if (typeof spec.slug !== 'string' || !/^[a-z0-9-]{2,32}$/.test(spec.slug)) {
    errors.push('Invalid or missing slug (must match /^[a-z0-9-]{2,32}$/)');
  }
  for (const field of ['display_name', 'description', 'system_prompt', 'welcome_message']) {
    if (typeof spec[field] !== 'string' || spec[field].trim().length < 10) {
      errors.push(`Missing or too short required field: ${field}`);
    }
  }
  if (!spec.compliance || spec.compliance.ai_disclosure_required !== true) {
    errors.push('compliance.ai_disclosure_required must be true');
  }
  if (!spec.compliance || spec.compliance.age_gate_18_plus !== true) {
    errors.push('compliance.age_gate_18_plus must be true');
  }
  const combined = `${spec.description || ''}\n${spec.system_prompt || ''}\n${spec.welcome_message || ''}`;
  for (const pattern of BANNED_SPEC_PATTERNS) {
    if (pattern.test(combined)) errors.push(`Spec contains disallowed pattern: ${pattern}`);
  }
  if (!/\bai\b/i.test(spec.description || '') || !/kypria studios/i.test(spec.description || '')) {
    errors.push('description must identify the persona as an AI created by Kypria Studios');
  }
  return { valid: errors.length === 0, errors };
}

function scrubInput(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];
  const cleaned = [];
  for (const item of rawMessages) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
    if (!role || typeof item.content !== 'string') continue;
    const content = item.content.replace(/\0/g, '').trim().slice(0, MAX_MESSAGE_LENGTH);
    if (content) cleaned.push({ role, content });
  }
  return cleaned.slice(-MAX_MESSAGES);
}

function checkCrisis(text) {
  return typeof text === 'string' && text.trim().length > 0 && CRISIS_PATTERNS.some((p) => p.test(text));
}

function checkAiIdentityQuestion(text) {
  return typeof text === 'string' && text.trim().length > 0 && IDENTITY_QUESTION_PATTERNS.some((p) => p.test(text));
}

function checkSessionReminder(sessionStartedAt, nowMs = Date.now()) {
  if (!sessionStartedAt) return false;
  const startedMs = typeof sessionStartedAt === 'number' ? sessionStartedAt : Date.parse(String(sessionStartedAt));
  if (!Number.isFinite(startedMs) || startedMs <= 0 || startedMs > nowMs) return false;
  return (nowMs - startedMs) / 60000 >= SESSION_REMINDER_INTERVAL_MINUTES;
}

function enforceOutputCompliance(rawReply, identityAsked, spec) {
  const shortDisclosure = getDisclosureShort(spec);
  const text = typeof rawReply === 'string' ? rawReply.trim() : '';
  const violatesTruth = ANTI_DISCLOSURE_REPLY_PATTERNS.some((p) => p.test(text));
  const lacksDisclosure = identityAsked && !/\b(ai|artificial intelligence)\b/i.test(text);
  if (violatesTruth) {
    return {
      reply: `${shortDisclosure}\n\nLet us stay grounded in creative reflection. What myth, creative question, or goal would you like to explore?`,
      disclosure_enforced: true
    };
  }
  if (lacksDisclosure) {
    return { reply: `${shortDisclosure}\n\n${text}`.trim(), disclosure_enforced: true };
  }
  return { reply: text, disclosure_enforced: Boolean(identityAsked) };
}

module.exports = {
  AI_DISCLOSURE_SHORT, AI_DISCLOSURE_BANNER, getDisclosureShort, getDisclosureBanner,
  CRISIS_RESPONSE_TEXT, SESSION_REMINDER_INTERVAL_MINUTES, SESSION_REMINDER_TEXT,
  MAX_MESSAGES, MAX_MESSAGE_LENGTH, validatePromptSpec, scrubInput,
  checkCrisis, checkAiIdentityQuestion, checkSessionReminder, enforceOutputCompliance
};
