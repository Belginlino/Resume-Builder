/**
 * CareerForge Modular AI Service Layer
 * Uses a configured live provider (OpenAI / Gemini / OpenAI-compatible) when an
 * API key is available, and falls back to deterministic offline templates.
 *
 * The offline templates intentionally avoid inventing metrics or employers, so
 * generated content stays truthful. Metrics are only added when the user
 * provides them.
 */

import { getAIConfig, isLiveAIEnabled, getAIProviderLabel } from './ai/aiConfig.js';
import { requestAIText } from './ai/providers.js';
import { buildCoverLetter, buildCoverLetterPrompt } from './coverLetter/letterEngine.js';

const STRONG_VERBS = [
  'Architected', 'Spearheaded', 'Engineered', 'Optimized',
  'Delivered', 'Orchestrated', 'Refactored', 'Accelerated',
  'Implemented', 'Automated', 'Streamlined', 'Pioneered', 'Scaled'
];

const SYSTEM_PROMPT = `You are an expert resume writer and ATS specialist.
Return only the finished resume text — no preamble, no markdown, no quotation marks.
Never invent employers, degrees, dates, tools, or numeric metrics that are not present or clearly implied by the input.
Use concise professional English in the third person and start bullets with strong past-tense action verbs.`;

const PLACEHOLDER_TIP = 'Replace the bracketed placeholder with a real result before exporting.';

// Role-specific bullet templates without fabricated metrics.
const ROLE_BULLET_PATTERNS = {
  frontend: [
    (title, company) => `Engineered responsive, accessible user interfaces using React, TypeScript, and reusable component architecture${company ? ` at ${company}` : ''}.`,
    () => 'Refactored the design system to improve consistency, accessibility, and maintainability across product surfaces.',
    () => 'Optimized rendering and bundle performance, improving Core Web Vitals and reducing unnecessary client-side work.',
    () => 'Collaborated with designers and product managers in agile sprints to ship accessible production features.'
  ],
  backend: [
    (title, company) => `Architected and deployed scalable RESTful and GraphQL services with clear observability and error handling${company ? ` at ${company}` : ''}.`,
    () => 'Optimized database queries and caching layers to reduce response times under production load.',
    () => 'Implemented authentication, rate limiting, and role-based access controls to protect sensitive data.',
    () => 'Automated containerized deployments with CI/CD, improving release reliability.'
  ],
  fullstack: [
    (title, company) => `Engineered end-to-end web platforms using React, Node.js, and cloud services${company ? ` at ${company}` : ''}.`,
    () => 'Redesigned API boundaries and data flows to improve reliability and reduce response times.',
    () => 'Implemented automated testing and CI/CD pipelines to raise coverage and release confidence.',
    () => 'Mentored engineers through design reviews and pair programming.'
  ],
  devops: [
    (title, company) => `Orchestrated cloud infrastructure with Terraform, Kubernetes, and AWS for high availability${company ? ` at ${company}` : ''}.`,
    () => 'Automated zero-downtime deployments with GitHub Actions and infrastructure-as-code.',
    () => 'Configured monitoring and alerting to reduce detection time for production incidents.'
  ],
  general: [
    (title, company) => `Spearheaded development of high-impact features as ${title || 'a Software Engineer'}${company ? ` at ${company}` : ''}.`,
    () => 'Engineered scalable architectures and optimized key system bottlenecks.',
    () => 'Collaborated across engineering, design, and product teams to deliver production releases on schedule.',
    () => 'Automated testing and delivery workflows to improve code quality.'
  ]
};

const getRoleCategory = (jobTitle = '') => {
  const lower = (jobTitle || '').toLowerCase();
  if (lower.includes('front') || lower.includes('react') || lower.includes('ui') || lower.includes('web')) return 'frontend';
  if (lower.includes('back') || lower.includes('api') || lower.includes('data') || lower.includes('node') || lower.includes('python') || lower.includes('java')) return 'backend';
  if (lower.includes('devops') || lower.includes('cloud') || lower.includes('infra') || lower.includes('sre')) return 'devops';
  if (lower.includes('full') || lower.includes('software') || lower.includes('engineer') || lower.includes('developer')) return 'fullstack';
  return 'general';
};

const cleanModelOutput = (value) => String(value || '')
  .trim()
  .replace(/^```[a-z]*\s*/i, '')
  .replace(/```$/i, '')
  .trim()
  .replace(/^["'“”]+/, '')
  .replace(/["'“”]+$/, '')
  .trim();

const pick = (items) => items[Math.floor(Math.random() * items.length)];

// Common past-tense verbs that are not in STRONG_VERBS. Used to avoid awkward
// double verbs such as "Automated built the dashboard".
const PAST_TENSE_VERBS = new Set([
  'built', 'led', 'ran', 'made', 'wrote', 'drove', 'grew', 'won', 'sent',
  'set', 'cut', 'brought', 'taught', 'sold', 'found', 'held', 'kept',
  'began', 'became', 'chose', 'spent', 'took', 'gave', 'got', 'saw', 'said',
  'told', 'thought', 'understood', 'rewrote', 'rebuilt', 'shipped', 'created',
  'managed', 'owned', 'drove', 'scaled', 'launched'
]);

const startsWithVerb = (word = '') => {
  const lower = word.toLowerCase();
  return STRONG_VERBS.some((verb) => verb.toLowerCase() === lower)
    || PAST_TENSE_VERBS.has(lower)
    || /(ed|ing)$/.test(lower);
};

const attemptLive = async ({ system, user, maxTokens = 500 }) => {
  const config = getAIConfig();
  if (!isLiveAIEnabled(config)) {
    return { attempted: false, ok: false };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { attempted: true, ok: false, error: 'You appear to be offline.' };
  }

  try {
    const raw = await requestAIText({
      config,
      system,
      user,
      temperature: 0.4,
      maxTokens
    });
    const text = cleanModelOutput(raw);
    if (!text) {
      return { attempted: true, ok: false, error: 'The provider returned an empty response.' };
    }
    return { attempted: true, ok: true, text, providerLabel: getAIProviderLabel(config.provider) };
  } catch (err) {
    const message = String(err?.message || 'Unknown provider error');
    return {
      attempted: true,
      ok: false,
      error: message.length > 180 ? `${message.slice(0, 177)}...` : message
    };
  }
};

const buildImprovePrompt = ({ text, action, jobContext, jobTitle, company, skills }) => {
  const instructions = {
    add_impact: 'Rewrite the resume bullet so it is ATS-friendly, starts with a strong past-tense action verb, and emphasizes measurable impact. If the input has no metric, do not invent one — use a single [quantify impact] placeholder.',
    make_concise: 'Rewrite the resume bullet concisely (under 24 words) while preserving every factual detail and action verb.',
    action_verb: 'Rewrite the resume bullet so it begins with a strong, varied past-tense action verb.',
    tailor_to_job: 'Rewrite the resume bullet so its language mirrors the target role and job context, without inventing experience.',
    generate: `Write one strong achievement bullet for a ${jobTitle || 'professional'} role. Do not invent employers or numeric metrics.`
  };

  return [
    instructions[action] || instructions.add_impact,
    '',
    `Target role: ${jobTitle || 'Not specified'}`,
    `Company: ${company || 'Not specified'}`,
    `Job context: ${jobContext || 'Not provided'}`,
    `Candidate skills: ${(Array.isArray(skills) ? skills : []).join(', ') || 'Not provided'}`,
    '',
    text ? `Resume text to rewrite:\n${text}` : 'No existing text was provided.',
    '',
    'Return only the rewritten text.'
  ].join('\n');
};

const buildSummaryPrompt = ({ title, experienceYears, topSkills }) => [
  `Write a 2-3 sentence professional summary for a ${title || 'Software Engineer'} with ${experienceYears || 'several'} years of experience.`,
  `Key skills: ${(Array.isArray(topSkills) ? topSkills : []).join(', ') || 'Not provided'}.`,
  'Do not invent employers, degrees, or specific numeric metrics.',
  'Return only the summary.'
].join('\n');

const offlineImprove = ({ text, action, jobContext, jobTitle, company }) => {
  const trimmed = (text || '').trim();

  if (!trimmed) {
    const category = getRoleCategory(jobTitle || jobContext);
    const patterns = ROLE_BULLET_PATTERNS[category] || ROLE_BULLET_PATTERNS.general;
    return {
      improvedText: pick(patterns)(jobTitle, company),
      tip: `Generated an ATS achievement bullet for ${jobTitle || 'your role'} (offline template).`
    };
  }

  if (action === 'make_concise') {
    let concise = trimmed
      .replace(/\b(responsible for|in order to|worked on|helped with|tasked with|assisted in|was involved in)\b/gi, '')
      .replace(/^(I |We |They )/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    concise = concise.charAt(0).toUpperCase() + concise.slice(1);
    if (!concise.endsWith('.')) concise += '.';

    return {
      improvedText: concise,
      tip: 'Removed passive filler phrases for stronger ATS impact.'
    };
  }

  if (action === 'action_verb') {
    const words = trimmed.replace(/^(I |We |They |Was |Have )\b/i, '').split(' ');
    const verb = pick(STRONG_VERBS);
    words[0] = verb;
    let result = words.join(' ');
    if (!result.endsWith('.')) result += '.';

    return {
      improvedText: result,
      tip: `Replaced the opening with the action verb "${verb}".`
    };
  }

  if (action === 'tailor_to_job' && jobContext) {
    return {
      improvedText: `${trimmed.replace(/\.$/, '')} (aligned with ${jobContext.slice(0, 30)} requirements).`,
      tip: 'Tailored terminology to match the target role.'
    };
  }

  let polished = trimmed
    .replace(/\b(responsible for|in order to|worked on|helped with|tasked with|assisted in|was involved in)\b/gi, '')
    .replace(/^(I |We |They |Was )\b/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  const firstWord = polished.split(' ')[0] || '';

  if (!startsWithVerb(firstWord)) {
    const verb = pick(STRONG_VERBS);
    polished = `${verb} ${polished.charAt(0).toLowerCase() + polished.slice(1)}`;
  } else {
    polished = polished.charAt(0).toUpperCase() + polished.slice(1);
  }

  const hasNumber = /\d/.test(polished);
  if (!hasNumber) {
    polished = `${polished.replace(/\.$/, '')}, driving measurable improvements in [quantify impact].`;
    return {
      improvedText: polished,
      tip: `Added a measurable-impact placeholder. ${PLACEHOLDER_TIP}`
    };
  }

  if (!polished.endsWith('.')) polished += '.';
  return {
    improvedText: polished,
    tip: 'Enhanced achievement bullet with an active verb while keeping your existing metric.'
  };
};

const offlineSummary = ({ title, experienceYears, topSkills }) => {
  const roleTitle = title || 'Software Engineer';
  const skillsList = Array.isArray(topSkills) && topSkills.length > 0
    ? topSkills.slice(0, 5).join(', ')
    : 'modern web architecture and cross-functional collaboration';

  return `Results-driven ${roleTitle} with ${experienceYears || '5+'} years of experience building high-performance, scalable applications using ${skillsList}. Known for improving reliability and delivery speed through thoughtful architecture, automated testing, and close collaboration with product and design teams.`;
};

export const aiService = {
  // Polish or generate a bullet point / text section
  improveText: async ({ text = '', action = 'add_impact', jobContext = '', jobTitle = '', company = '', skills = [] }) => {
    const live = await attemptLive({
      system: SYSTEM_PROMPT,
      user: buildImprovePrompt({ text, action, jobContext, jobTitle, company, skills }),
      maxTokens: 450
    });

    if (live.ok) {
      return {
        improvedText: live.text,
        tip: `Rewritten with live AI (${live.providerLabel}).`,
        provider: 'live'
      };
    }

    const offline = offlineImprove({ text, action, jobContext, jobTitle, company });
    return {
      ...offline,
      provider: 'offline',
      ...(live.attempted
        ? { fallback: true, warning: `Live AI unavailable — used an offline template (${live.error}).` }
        : {})
    };
  },

  // AI summary generator assistance
  generateSummary: async ({ title = '', experienceYears = '5+', topSkills = [] }) => {
    const live = await attemptLive({
      system: SYSTEM_PROMPT,
      user: buildSummaryPrompt({ title, experienceYears, topSkills }),
      maxTokens: 350
    });

    if (live.ok) {
      return {
        text: live.text,
        tip: `Summary written with live AI (${live.providerLabel}).`,
        provider: 'live'
      };
    }

    return {
      text: offlineSummary({ title, experienceYears, topSkills }),
      tip: 'Generated with an offline summary template.',
      provider: 'offline',
      ...(live.attempted
        ? { fallback: true, warning: `Live AI unavailable — used the offline summary template (${live.error}).` }
        : {})
    };
  },

  // Truthful, role-tailored cover letter with offline fallback
  generateCoverLetter: async ({ resume = {}, job = {}, tone = 'professional' }) => {
    const live = await attemptLive({
      system: SYSTEM_PROMPT,
      user: buildCoverLetterPrompt({ resume, job, tone }),
      maxTokens: 700
    });

    if (live.ok) {
      return {
        text: live.text,
        provider: 'live',
        providerLabel: live.providerLabel,
        tip: `Cover letter written with live AI (${live.providerLabel}).`,
        wordCount: String(live.text).trim().split(/\s+/).filter(Boolean).length
      };
    }

    const offline = buildCoverLetter({ resume, job, tone });
    return {
      ...offline,
      provider: 'offline',
      tip: 'Generated with the offline letter template.',
      ...(live.attempted
        ? { fallback: true, warning: `Live AI unavailable — used the offline letter template (${live.error}).` }
        : {})
    };
  },

  // Connection check used by Settings. Accepts an unsaved config override.
  testConnection: async (configOverride = null) => {
    const config = configOverride || getAIConfig();
    if (!config || config.provider === 'offline') {
      throw new Error('Choose a live provider before testing.');
    }
    if (!config.apiKey) {
      throw new Error('Add an API key first.');
    }
    if (!config.model) {
      throw new Error('Add a model name first.');
    }
    if (config.provider === 'custom' && !config.baseUrl) {
      throw new Error('Add a base URL for the custom provider.');
    }

    const text = await requestAIText({
      config,
      system: 'You are a connection test.',
      user: 'Reply with the single word OK.',
      temperature: 0,
      maxTokens: 10
    });

    return cleanModelOutput(text) || 'OK';
  },

  getStatus: () => {
    const config = getAIConfig();
    return {
      provider: config.provider,
      live: isLiveAIEnabled(config),
      label: getAIProviderLabel(config.provider),
      model: config.model
    };
  }
};
