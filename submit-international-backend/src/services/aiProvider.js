// Emma-i inference through OpenRouter (https://openrouter.ai). Default model is a named
// zero-cost model; when it is unavailable the request falls back through the other free
// models (never the openrouter/free router). The API key is entered by an admin in Settings → AI Assistant and
// stored AES-256-GCM encrypted; OPENROUTER_API_KEY in the environment is a fallback.
import crypto from 'node:crypto';
import db from '../config/database.js';

export const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
export const DEFAULT_MODEL = 'google/gemma-4-31b-it:free';
// Older installs stored the free router as the model; treat it as the default free model.
const LEGACY_MODELS = new Set(['openrouter/free', 'openrouter/auto']);
const effectiveModel = (model) => (!model || LEGACY_MODELS.has(model) ? DEFAULT_MODEL : model);
const isFreeModel = (model) => /:free$/.test(model);
const APP_URL = 'https://github.com/wernerbotha199-cmyk/submit-international';
const APP_TITLE = 'SubMIT International';

export const SYSTEM_PROMPT = 'You are Emma-i, the compliance assistant inside SubMIT International. Be clear, concise and cautious. Never invent legal requirements, filing dates, rates, company records, evidence, scores or compliance status. Distinguish user-provided facts from assumptions. State when information is missing and advise verification against current official sources. You provide operational assistance, not legal advice.';

function encryptionKey() {
  const secret = process.env.AI_SETTINGS_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('The server secret is not configured, so AI keys cannot be stored securely.');
    error.status = 503;
    throw error;
  }
  return crypto.createHash('sha256').update(`submit-ai-settings:${secret}`).digest();
}

export function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), data.toString('base64')].join(':');
}

export function decryptSecret(stored) {
  if (!stored) return null;
  try {
    const [version, iv, tag, data] = String(stored).split(':');
    if (version !== 'v1') return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64'));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8');
  } catch {
    return null; // Secret rotated or value corrupted: treat as not configured.
  }
}

async function readRow() {
  return (await db.oneOrNone('SELECT * FROM ai_provider_settings WHERE id = 1')) || {};
}

// Public view of the settings: never includes the key itself.
export async function getAiSettings() {
  const row = await readRow();
  const storedKey = decryptSecret(row.api_key_encrypted);
  const envKey = process.env.OPENROUTER_API_KEY || null;
  return {
    provider: 'openrouter',
    model: effectiveModel(row.model),
    temperature: row.temperature ?? 0.2,
    maxTokens: row.max_tokens ?? 1200,
    configured: Boolean(storedKey || envKey),
    keySource: storedKey ? 'settings' : (envKey ? 'environment' : null),
    keyHint: storedKey ? row.api_key_hint : (envKey ? `…${envKey.slice(-4)}` : null),
    updatedAt: row.updated_at || null,
  };
}

const MODEL_ID = /^[a-z0-9~][a-z0-9._~/-]{1,120}(:[a-z0-9-]+)?$/i;

export async function updateAiSettings({ apiKey, clearApiKey, model, temperature, maxTokens }, userId) {
  const row = await readRow();
  const next = {
    model: effectiveModel(row.model),
    temperature: row.temperature ?? 0.2,
    maxTokens: row.max_tokens ?? 1200,
    encrypted: row.api_key_encrypted || null,
    hint: row.api_key_hint || null,
  };
  if (model !== undefined) {
    const value = effectiveModel(String(model || '').trim());
    if (!MODEL_ID.test(value)) throw Object.assign(new Error(`Model must be an OpenRouter model id, e.g. ${DEFAULT_MODEL}.`), { status: 400 });
    next.model = value;
  }
  if (temperature !== undefined) {
    const value = Number(temperature);
    if (!(value >= 0 && value <= 2)) throw Object.assign(new Error('Temperature must be between 0 and 2.'), { status: 400 });
    next.temperature = value;
  }
  if (maxTokens !== undefined) {
    const value = Number(maxTokens);
    if (!Number.isInteger(value) || value < 64 || value > 8000) throw Object.assign(new Error('Max tokens must be a whole number between 64 and 8000.'), { status: 400 });
    next.maxTokens = value;
  }
  if (clearApiKey) {
    next.encrypted = null;
    next.hint = null;
  } else if (apiKey !== undefined && String(apiKey).trim()) {
    const key = String(apiKey).trim();
    if (key.length < 20 || key.length > 300 || /\s/.test(key)) throw Object.assign(new Error('That does not look like an OpenRouter API key (they start with sk-or-).'), { status: 400 });
    next.encrypted = encryptSecret(key);
    next.hint = `…${key.slice(-4)}`;
  }
  await db.run(`UPDATE ai_provider_settings SET model = $1, temperature = $2, max_tokens = $3,
    api_key_encrypted = $4, api_key_hint = $5, updated_by = $6, updated_at = NOW() WHERE id = 1`,
  [next.model, next.temperature, next.maxTokens, next.encrypted, next.hint, userId || null]);
  return getAiSettings();
}

async function resolveConfig() {
  const row = await readRow();
  return {
    apiKey: decryptSecret(row.api_key_encrypted) || process.env.OPENROUTER_API_KEY || null,
    model: effectiveModel(row.model),
    temperature: row.temperature ?? 0.2,
    maxTokens: row.max_tokens ?? 1200,
  };
}

function headers(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': APP_URL,
    'X-Title': APP_TITLE,
  };
}

function notConfigured() {
  return Object.assign(new Error('Emma-i is not connected yet. An administrator can add a free OpenRouter API key in Settings → AI Assistant.'), { status: 424, code: 'AI_NOT_CONFIGURED' });
}

// messages: [{ role: 'user'|'assistant', content }]. Returns { text, model }.
export async function generate(messages, { system = SYSTEM_PROMPT, override = {} } = {}) {
  const config = { ...(await resolveConfig()), ...override };
  config.model = effectiveModel(config.model);
  if (!config.apiKey) throw notConfigured();
  if (!isFreeModel(config.model) || override.model) return callModel(config, messages, system);
  // Free models come and go and are often busy: try the chosen one, then the other free models.
  let candidates = [config.model];
  let firstError = null;
  for (let i = 0; i < candidates.length && i < 6; i += 1) {
    try {
      return await callModel({ ...config, model: candidates[i] }, messages, system);
    } catch (error) {
      if (!error.retryable) throw error;
      firstError = firstError || error;
      if (i === 0) {
        const free = await listFreeModels().catch(() => []);
        candidates = [config.model, ...free.map((m) => m.id).filter((id) => isFreeModel(id) && id !== config.model)];
      }
    }
  }
  throw firstError;
}

async function callModel(config, messages, system) {
  let response;
  try {
    response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: headers(config.apiKey),
      signal: AbortSignal.timeout(90000),
      body: JSON.stringify({
        model: config.model,
        temperature: config.temperature,
        max_tokens: config.maxTokens,
        messages: [{ role: 'system', content: system }, ...messages],
      }),
    });
  } catch (error) {
    throw Object.assign(new Error(`Could not reach OpenRouter: ${error.message}. Check the internet connection and retry.`), { status: 503 });
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.error?.message || `HTTP ${response.status}`;
    const status = response.status === 401 ? 401 : response.status === 429 ? 429 : 502;
    if (response.status === 429 && /per-day/i.test(detail)) {
      throw Object.assign(new Error('Emma-i has used today\'s free OpenRouter allowance (50 requests/day). It resets daily; adding $10 of OpenRouter credit raises it to 1,000 free requests/day.'), { status, code: 'AI_DAILY_LIMIT' });
    }
    // Account-level privacy settings (Zero Data Retention / "no training") exclude every free
    // endpoint, because free providers may log prompts. A request cannot relax an account
    // policy, so tell the administrator exactly which OpenRouter setting to change.
    if (/guardrail|data policy|ZDR|zero data retention|No endpoints found matching your data policy/i.test(detail)) {
      throw Object.assign(new Error('OpenRouter blocked every free model because your OpenRouter account requires Zero Data Retention. '
        + 'Free models are only offered by providers that may log prompts. To fix it: open https://openrouter.ai/settings/privacy, '
        + 'turn OFF "ZDR Endpoints Only" and turn ON "Enable free endpoints that may publish prompts" (and allow providers that may train on inputs), '
        + 'save, then retry. Alternatively add OpenRouter credit and choose a paid model that supports ZDR in Settings → AI Assistant.'), { status: 424, code: 'AI_PRIVACY_BLOCKED', retryable: true });
    }
    const hint = response.status === 401 ? ' The API key was rejected; update it in Settings → Emma-i AI assistant.'
      : response.status === 429 ? ' The free model is busy; wait a moment and retry.' : '';
    const retryable = [404, 408, 429, 500, 502, 503].includes(response.status) || /no endpoints|unavailable|overloaded/i.test(detail);
    throw Object.assign(new Error(`OpenRouter error: ${detail}${hint}`), { status, retryable });
  }
  const text = payload?.choices?.[0]?.message?.content || '';
  if (!text.trim()) throw Object.assign(new Error('OpenRouter returned an empty response; please retry.'), { status: 502, retryable: true });
  return { text: text.trim(), model: payload.model || config.model };
}

export async function generateText(prompt, options) {
  return generate([{ role: 'user', content: prompt }], options);
}

export async function aiStatus() {
  const settings = await getAiSettings();
  return { provider: 'openrouter', configured: settings.configured, model: settings.model, keySource: settings.keySource };
}

// Verify a key (the stored one, or a candidate typed in Settings) with a tiny request.
export async function testConnection({ apiKey, model } = {}) {
  const started = Date.now();
  const override = {};
  if (apiKey && String(apiKey).trim()) override.apiKey = String(apiKey).trim();
  if (model) override.model = String(model).trim();
  override.maxTokens = 16;
  const result = await generate([{ role: 'user', content: 'Reply with the single word: ready' }], { system: 'You are a connectivity check. Answer with one word.', override });
  return { ok: true, model: result.model, latencyMs: Date.now() - started };
}

let modelCache = { at: 0, models: [] };
// Free models currently offered by OpenRouter (public endpoint, cached for an hour).
export async function listFreeModels() {
  if (Date.now() - modelCache.at < 3600000 && modelCache.models.length) return modelCache.models;
  const response = await fetch(`${OPENROUTER_BASE_URL}/models`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Object.assign(new Error(`Could not load the OpenRouter model list (HTTP ${response.status}).`), { status: 502 });
  const { data = [] } = await response.json();
  const free = data
    .filter((m) => !LEGACY_MODELS.has(m.id) && (m.architecture?.output_modalities || ['text']).includes('text'))
    .filter((m) => m.id === DEFAULT_MODEL || (Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0))
    .map((m) => ({ id: m.id, name: m.name || m.id, contextLength: m.context_length || null }))
    .sort((a, b) => (a.id === DEFAULT_MODEL ? -1 : b.id === DEFAULT_MODEL ? 1 : a.name.localeCompare(b.name)));
  modelCache = { at: Date.now(), models: free };
  return free;
}

export function safeText(value, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, 12000) : fallback;
}
