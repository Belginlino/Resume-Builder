/**
 * AI provider configuration.
 * Stored in localStorage because this app runs fully client-side. The key is
 * only ever sent to the provider you choose — never to CareerForge servers.
 */

export const AI_PROVIDERS = {
  offline: {
    id: 'offline',
    label: 'Offline templates (no key needed)',
    defaultModel: '',
    defaultBaseUrl: '',
    docs: ''
  },
  openai: {
    id: 'openai',
    label: 'OpenAI (needs a proxy in browsers)',
    defaultModel: 'gpt-4o-mini',
    defaultBaseUrl: 'https://api.openai.com/v1',
    docs: 'https://platform.openai.com/api-keys'
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (browser-friendly)',
    defaultModel: 'openai/gpt-4o-mini',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    docs: 'https://openrouter.ai/keys'
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    docs: 'https://aistudio.google.com/app/apikey'
  },
  custom: {
    id: 'custom',
    label: 'Custom (OpenAI-compatible)',
    defaultModel: '',
    defaultBaseUrl: '',
    docs: ''
  }
};

const STORAGE_KEYS = {
  provider: 'careerforge_ai_provider',
  apiKey: 'careerforge_ai_api_key',
  model: 'careerforge_ai_model',
  baseUrl: 'careerforge_ai_base_url'
};

const safeRead = (key) => {
  try {
    return localStorage.getItem(key) || '';
  } catch (e) {
    return '';
  }
};

const safeWrite = (key, value) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch (e) {
    // Storage can be unavailable in private browsing; callers fall back to
    // offline templates.
  }
};

export const getAIConfig = () => {
  const storedProvider = safeRead(STORAGE_KEYS.provider);
  const provider = AI_PROVIDERS[storedProvider] ? storedProvider : 'offline';
  const defaults = AI_PROVIDERS[provider];

  return {
    provider,
    apiKey: safeRead(STORAGE_KEYS.apiKey),
    model: safeRead(STORAGE_KEYS.model) || defaults.defaultModel,
    baseUrl: safeRead(STORAGE_KEYS.baseUrl) || defaults.defaultBaseUrl
  };
};

export const saveAIConfig = ({ provider, apiKey, model, baseUrl } = {}) => {
  const resolvedProvider = AI_PROVIDERS[provider] ? provider : 'offline';
  safeWrite(STORAGE_KEYS.provider, resolvedProvider === 'offline' ? '' : resolvedProvider);
  safeWrite(STORAGE_KEYS.apiKey, resolvedProvider === 'offline' ? '' : (apiKey || '').trim());
  safeWrite(STORAGE_KEYS.model, resolvedProvider === 'offline' ? '' : (model || '').trim());
  safeWrite(STORAGE_KEYS.baseUrl, resolvedProvider === 'offline' ? '' : (baseUrl || '').trim());
};

export const isLiveAIEnabled = (config = getAIConfig()) => {
  if (!config || config.provider === 'offline') return false;
  if (!config.apiKey || !config.model) return false;
  if (config.provider === 'custom' && !config.baseUrl) return false;
  return true;
};

export const getAIProviderLabel = (providerId) => (
  AI_PROVIDERS[providerId]?.label || AI_PROVIDERS.offline.label
);
