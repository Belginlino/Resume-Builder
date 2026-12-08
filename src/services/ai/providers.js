/**
 * Provider adapters for live AI text generation.
 * Supports OpenAI, Google Gemini, and any OpenAI-compatible endpoint.
 */

const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1';
const DEFAULT_GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const REQUEST_TIMEOUT_MS = 25000;

const trimTrailingSlashes = (value) => String(value || '').replace(/\/+$/, '');

const readJson = async (response) => {
  try {
    return await response.json();
  } catch (e) {
    return null;
  }
};

const errorMessage = (data, status) => {
  const message = data?.error?.message || data?.message || data?.error;
  if (typeof message === 'string' && message.trim()) return message.trim();
  return `AI provider returned HTTP ${status}`;
};

const fetchJson = async (url, options) => {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  try {
    const response = await fetch(url, {
      ...options,
      ...(controller ? { signal: controller.signal } : {})
    });
    const data = await readJson(response);

    if (!response.ok) {
      throw new Error(errorMessage(data, response.status));
    }

    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('AI provider timed out. Try again or switch to offline templates.');
    }
    if (err instanceof TypeError) {
      const networkError = new Error('Could not reach the AI provider. Check the API key, base URL, and CORS support.');
      networkError.isNetworkError = true;
      throw networkError;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

export const buildOpenAIRequest = ({ baseUrl, apiKey, model, system, user, temperature = 0.5, maxTokens = 600 }) => {
  const root = trimTrailingSlashes(baseUrl || DEFAULT_OPENAI_BASE);
  const url = root.endsWith('/chat/completions') ? root : `${root}/chat/completions`;

  return {
    url,
    options: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ],
        temperature,
        max_tokens: maxTokens
      })
    }
  };
};

export const parseOpenAIResponse = (data) => {
  const content = data?.choices?.[0]?.message?.content;

  if (Array.isArray(content)) {
    return content.map((part) => part?.text || '').join('').trim();
  }

  return typeof content === 'string' ? content.trim() : '';
};

export const buildGeminiRequest = ({ baseUrl, apiKey, model, system, user, temperature = 0.5, maxTokens = 600 }) => {
  const root = trimTrailingSlashes(baseUrl || DEFAULT_GEMINI_BASE);
  const cleanModel = String(model || 'gemini-2.5-flash').replace(/^models\//, '');
  const url = `${root}/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  return {
    url,
    options: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { temperature, maxOutputTokens: maxTokens }
      })
    }
  };
};

export const parseGeminiResponse = (data) => {
  const blocked = data?.promptFeedback?.blockReason;
  if (blocked) {
    throw new Error(`Gemini blocked the request (${blocked}). Try different wording.`);
  }

  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts.map((part) => part?.text || '').join('').trim();
};

export const requestAIText = async ({ config, system, user, temperature, maxTokens }) => {
  const provider = config?.provider;

  try {
    if (provider === 'gemini') {
      const request = buildGeminiRequest({
        baseUrl: config.baseUrl,
        apiKey: config.apiKey,
        model: config.model,
        system,
        user,
        temperature,
        maxTokens
      });
      const data = await fetchJson(request.url, request.options);
      return parseGeminiResponse(data);
    }

    const request = buildOpenAIRequest({
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      model: config.model,
      system,
      user,
      temperature,
      maxTokens
    });
    const data = await fetchJson(request.url, request.options);
    return parseOpenAIResponse(data);
  } catch (err) {
    if (err?.isNetworkError && provider === 'openai') {
      throw new Error('OpenAI blocks direct browser requests (CORS). Use OpenRouter or Gemini, or point the Custom provider at your own proxy.');
    }
    throw err;
  }
};
