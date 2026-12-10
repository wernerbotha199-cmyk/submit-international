// Emma-i inference through any OpenAI-compatible provider. An administrator saves one or
// more provider keys in Settings → AI Assistant; the primary provider answers first and the
// others are tried in order when it is rate-limited (429), down (5xx) or unreachable.
// Keys are stored AES-256-GCM encrypted and are never returned to clients.
// Free-tier volume (2026-12): Google AI Studio Gemma ~14,400 requests/day per model,
// Groq ~1,000/day per model, NVIDIA build ~40/min, OpenRouter 50/day (1,000 with credit).
import crypto from 'node:crypto';
import db from '../config/database.js';

// The desktop app ships its own llama.cpp server and model (Reasoning-0.5b GGUF) and passes its
// loopback address in LOCAL_AI_URL. It needs no key, has no daily limit and keeps data on the PC.
const localUrl = () => String(process.env.LOCAL_AI_URL || '').replace(/\/+$/, '');
const localKey = () => process.env.LOCAL_AI_KEY || 'local';
export const LOCAL_MODEL = 'reasoning-0.5b';
// The desktop app can swap the bundled model for a larger one downloaded during setup; the
// running llama-server reports its model under /v1/models, cached here for display and requests.
let localModelName = null;
let localModelCheckedAt = 0;
export const currentLocalModel = () => localModelName || LOCAL_MODEL;
export async function refreshLocalModel(force = false) {
  const url = localUrl();
  if (!url) return currentLocalModel();
  if (!force && Date.now() - localModelCheckedAt < 15000) return currentLocalModel();
  localModelCheckedAt = Date.now();
  try {
    const response = await fetch(`${url}/models`, { headers: { Authorization: `Bearer ${localKey()}` }, signal: AbortSignal.timeout(2500) });
    if (response.ok) {
      const body = await response.json();
      const id = body?.data?.[0]?.id;
      if (id) localModelName = String(id);
    }
  } catch { /* still loading or restarting: keep the last known name */ }
  return currentLocalModel();
}

export const PROVIDERS = {
  local: {
    id: 'local',
    name: 'Emma-i Local (built-in)',
    baseUrl: '',
    get defaultModel() { return currentLocalModel(); },
    backupModels: [],
    keyUrl: null,
    keyPattern: /^$/,
    keyExample: 'No key needed',
    priority: 0,
    noKey: true,
    note: 'Built into SubMIT: runs on this computer, free and unlimited, no API key, and your data never leaves the PC. Cloud providers below are optional extras for harder questions.',
  },
  gemini: {
    id: 'gemini',
    name: 'Google AI Studio (Gemini / Gemma)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemma-4-31b-it',
    backupModels: ['gemma-4-26b-a4b-it'],
    keyUrl: 'https://aistudio.google.com/apikey',
    keyPattern: /^AIza[0-9A-Za-z_-]{20,}$/,
    keyExample: 'AIza…',
    priority: 10,
    note: 'Recommended. Free, no card needed, about 14,400 requests a day per Gemma model. On the free tier Google may use prompts to improve its products, so do not paste confidential or personal data into Emma-i.',
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'openai/gpt-oss-120b',
    backupModels: ['qwen/qwen3.8-27b'],
    keyUrl: 'https://console.groq.com/keys',
    keyPattern: /^gsk_[0-9A-Za-z]{20,}$/,
    keyExample: 'gsk_…',
    priority: 20,
    note: 'Fast, free, about 1,000 requests a day per model. Does not train on your data.',
  },
  nvidia: {
    id: 'nvidia',
    name: 'NVIDIA build (NIM)',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    defaultModel: 'nvidia/nemotron-3-ultra-550b-a55b',
    backupModels: ['nvidia/nemotron-3.5-lightning-30b-a3b'],
    keyUrl: 'https://build.nvidia.com/settings/api-keys',
    keyPattern: /^nvapi-[0-9A-Za-z_-]{20,}$/,
    keyExample: 'nvapi-…',
    priority: 30,
    note: 'Free trial API (about 40 requests a minute). Intended for evaluation; best kept as a fallback.',
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemma-4-31b-it:free',
    backupModels: [],
    keyUrl: 'https://openrouter.ai/settings/keys',
    keyPattern: /^sk-or-[0-9A-Za-z_-]{20,}$/,
    keyExample: 'sk-or-v1-…',
    priority: 40,
    note: 'Free models allow only 50 requests a day (1,000 after adding $10 credit). Free endpoints need "free endpoints that may publish prompts" enabled in OpenRouter privacy settings.',
  },
  custom: {
    id: 'custom',
    name: 'Custom OpenAI-compatible endpoint',
    baseUrl: '',
    defaultModel: '',
    backupModels: [],
    keyUrl: null,
    keyPattern: /^\S{8,300}$/,
    keyExample: 'API key',
    priority: 50,
    note: 'Any OpenAI-compatible /v1 endpoint, for example a local Ollama (http://127.0.0.1:11434/v1) or a paid provider.',
  },
};
export const PROVIDER_IDS = Object.keys(PROVIDERS);
export const DEFAULT_PROVIDER = 'local';
export const DEFAULT_MODEL = LOCAL_MODEL;
export const localAvailable = () => Boolean(localUrl());

const APP_URL = 'https://github.com/wernerbotha199-cmyk/submit-international';
const APP_TITLE = 'SubMIT International';
const CACHE_TTL_MS = 12 * 3600 * 1000;

export const SYSTEM_PROMPT = 'You are Emma-i, the compliance assistant inside SubMIT International. Be clear, concise and cautious. Never invent legal requirements, filing dates, rates, company records, evidence, scores or compliance status. Distinguish user-provided facts from assumptions. State when information is missing and advise verification against current official sources. You provide operational assistance, not legal advice.';

const err = (message, status, extra = {}) => Object.assign(new Error(message), { status, ...extra });

// ── Key encryption ────────────────────────────────────────────────────────────
function encryptionKey() {
  const secret = process.env.AI_SETTINGS_SECRET || process.env.JWT_SECRET;
  if (!secret) throw err('The server secret is not configured, so AI keys cannot be stored securely.', 503);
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

// ── Settings ──────────────────────────────────────────────────────────────────
async function readGlobal() {
  return (await db.oneOrNone('SELECT * FROM ai_provider_settings WHERE id = 1')) || {};
}

async function readKeys() {
  const rows = await db.any('SELECT * FROM ai_provider_keys');
  return Object.fromEntries(rows.map((row) => [row.provider, row]));
}

const primaryOf = (global) => (PROVIDERS[global.provider] ? global.provider : DEFAULT_PROVIDER);
const baseUrlOf = (id, row = {}) => (id === 'local' ? localUrl() : id === 'custom' ? (row.base_url || '') : PROVIDERS[id].baseUrl);

function providerView(id, row = {}, primary) {
  const def = PROVIDERS[id];
  const key = def.noKey ? null : decryptSecret(row.api_key_encrypted);
  const cooldown = cooldowns.get(id);
  return {
    id,
    name: def.name,
    configured: def.noKey ? localAvailable() : Boolean(key && (id !== 'custom' || row.base_url)),
    noKey: Boolean(def.noKey),
    keyHint: key ? row.api_key_hint : null,
    model: def.noKey ? def.defaultModel : (row.model || def.defaultModel),
    defaultModel: def.defaultModel,
    baseUrl: id === 'custom' ? (row.base_url || '') : def.baseUrl,
    enabled: row.enabled === undefined ? true : Boolean(row.enabled),
    primary: id === primary,
    keyUrl: def.keyUrl,
    keyExample: def.keyExample,
    note: def.note,
    requestsToday: usageToday(id),
    coolingDownUntil: cooldown && cooldown.until > Date.now() ? new Date(cooldown.until).toISOString() : null,
    lastError: cooldown?.reason || null,
  };
}

export async function getAiSettings() {
  await refreshLocalModel();
  const [global, keys] = await Promise.all([readGlobal(), readKeys()]);
  const primary = primaryOf(global);
  const providers = PROVIDER_IDS.map((id) => providerView(id, keys[id], primary));
  const active = providers.find((p) => p.primary);
  return {
    provider: primary,
    model: active.model,
    temperature: global.temperature ?? 0.2,
    maxTokens: global.max_tokens ?? 1200,
    configured: providers.some((p) => p.configured && p.enabled),
    keySource: active.configured ? (active.noKey ? 'built-in' : 'settings') : null,
    keyHint: active.keyHint,
    providers,
    updatedAt: global.updated_at || null,
  };
}

const MODEL_ID = /^[a-z0-9~][a-z0-9._~/:-]{1,160}$/i;

function validateKey(id, key) {
  if (key.length < 8 || key.length > 300 || /\s/.test(key)) throw err('That API key has spaces or the wrong length.', 400);
  if (!PROVIDERS[id].keyPattern.test(key)) {
    throw err(`That does not look like a ${PROVIDERS[id].name} key (expected ${PROVIDERS[id].keyExample}).`, 400);
  }
}

// payload: { provider (primary), temperature, maxTokens,
//            providers: { [id]: { apiKey, clearApiKey, model, enabled, baseUrl } },
//            legacy: apiKey / clearApiKey / model apply to the primary provider }
export async function updateAiSettings(payload = {}, userId) {
  const global = await readGlobal();
  const keys = await readKeys();
  let primary = primaryOf(global);
  if (payload.provider !== undefined) {
    if (!PROVIDERS[payload.provider]) throw err('Unknown AI provider.', 400);
    primary = payload.provider;
  }
  let temperature = global.temperature ?? 0.2;
  let maxTokens = global.max_tokens ?? 1200;
  if (payload.temperature !== undefined) {
    temperature = Number(payload.temperature);
    if (!(temperature >= 0 && temperature <= 2)) throw err('Temperature must be between 0 and 2.', 400);
  }
  if (payload.maxTokens !== undefined) {
    maxTokens = Number(payload.maxTokens);
    if (!Number.isInteger(maxTokens) || maxTokens < 64 || maxTokens > 8000) throw err('Max tokens must be a whole number between 64 and 8000.', 400);
  }

  const changes = { ...(payload.providers || {}) };
  if (payload.apiKey !== undefined || payload.clearApiKey || payload.model !== undefined) {
    changes[primary] = { ...(changes[primary] || {}), apiKey: payload.apiKey, clearApiKey: payload.clearApiKey, model: payload.model };
  }

  const upsert = [];
  for (const [id, change] of Object.entries(changes)) {
    if (!PROVIDERS[id] || !change) continue;
    const row = keys[id] || {};
    const next = {
      encrypted: row.api_key_encrypted || null,
      hint: row.api_key_hint || null,
      model: row.model || null,
      baseUrl: row.base_url || null,
      enabled: row.enabled === undefined ? 1 : row.enabled,
    };
    if (PROVIDERS[id].noKey) {
      // The built-in model has no key, fixed model and fixed address; only on/off applies.
    } else if (change.clearApiKey === true) {
      next.encrypted = null;
      next.hint = null;
    } else if (change.apiKey !== undefined && String(change.apiKey).trim()) {
      const key = String(change.apiKey).trim();
      validateKey(id, key);
      next.encrypted = encryptSecret(key);
      next.hint = `…${key.slice(-4)}`;
    }
    if (change.model !== undefined && !PROVIDERS[id].noKey) {
      const model = String(change.model || '').trim();
      if (model && !MODEL_ID.test(model)) throw err('That model id is not valid.', 400);
      next.model = model && model !== PROVIDERS[id].defaultModel ? model : null;
    }
    if (change.baseUrl !== undefined && id === 'custom') {
      const url = String(change.baseUrl || '').trim().replace(/\/+$/, '');
      if (url && !/^https?:\/\/[^\s]+$/i.test(url)) throw err('The endpoint must be an http(s) URL ending in /v1.', 400);
      next.baseUrl = url || null;
    }
    if (change.enabled !== undefined) next.enabled = change.enabled ? 1 : 0;
    upsert.push([id, next.encrypted, next.hint, next.model, next.baseUrl, next.enabled, PROVIDERS[id].priority, userId || null]);
    cooldowns.delete(id);
  }

  await db.tx(async (tx) => {
    for (const values of upsert) {
      await tx.run(`INSERT INTO ai_provider_keys (provider, api_key_encrypted, api_key_hint, model, base_url, enabled, priority, updated_by, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        ON CONFLICT(provider) DO UPDATE SET api_key_encrypted = excluded.api_key_encrypted, api_key_hint = excluded.api_key_hint,
          model = excluded.model, base_url = excluded.base_url, enabled = excluded.enabled, updated_by = excluded.updated_by, updated_at = excluded.updated_at`, values);
    }
    await tx.run(`UPDATE ai_provider_settings SET provider = $1, temperature = $2, max_tokens = $3, updated_by = $4, updated_at = NOW() WHERE id = 1`,
      [primary, temperature, maxTokens, userId || null]);
  });
  return getAiSettings();
}

// ── Rate-limit state (in memory; resets when the app restarts) ───────────────
const cooldowns = new Map(); // provider -> { until, reason }
const usage = new Map(); // `${provider}:${YYYY-MM-DD}` -> count

const today = () => new Date().toISOString().slice(0, 10);
function usageToday(id) { return usage.get(`${id}:${today()}`) || 0; }
function countUse(id) { const k = `${id}:${today()}`; usage.set(k, (usage.get(k) || 0) + 1); }

function coolDown(id, response, detail) {
  const retryAfter = Number(response?.headers?.get?.('retry-after'));
  const daily = /per[- ]day|daily|quota|exhausted|RPD/i.test(detail || '');
  const ms = daily ? 60 * 60 * 1000 : (Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 3600) * 1000 : 60 * 1000);
  cooldowns.set(id, { until: Date.now() + ms, reason: daily ? 'Daily free allowance used up' : 'Rate limited' });
}

// ── Inference ─────────────────────────────────────────────────────────────────
async function resolveChain(override = {}) {
  const [global, keys] = await Promise.all([readGlobal(), readKeys()]);
  const primary = override.provider && PROVIDERS[override.provider] ? override.provider : primaryOf(global);
  const base = {
    temperature: override.temperature ?? global.temperature ?? 0.2,
    maxTokens: override.maxTokens ?? global.max_tokens ?? 1200,
  };
  const chain = [];
  const ordered = [primary, ...PROVIDER_IDS.filter((id) => id !== primary).sort((a, b) => PROVIDERS[a].priority - PROVIDERS[b].priority)];
  for (const id of ordered) {
    const row = keys[id] || {};
    const isPrimary = id === primary;
    const noKey = PROVIDERS[id].noKey;
    const apiKey = noKey ? localKey() : ((isPrimary && override.apiKey) || decryptSecret(row.api_key_encrypted));
    if (!apiKey) continue;
    if (!isPrimary && row.enabled === 0) continue;
    const baseUrl = id === 'custom' ? (override.baseUrl || row.base_url) : baseUrlOf(id, row);
    if (!baseUrl) continue;
    const model = noKey ? PROVIDERS[id].defaultModel : ((isPrimary && override.model) || row.model || PROVIDERS[id].defaultModel);
    const models = [model, ...(override.model ? [] : PROVIDERS[id].backupModels.filter((m) => m !== model))];
    chain.push({ ...base, provider: id, apiKey, baseUrl, models });
    if (override.onlyPrimary) break;
  }
  return chain;
}

function notConfigured() {
  return err('Emma-i is not available: the built-in local AI is not running. Restart SubMIT, or an administrator can add a cloud provider key in Settings → AI Assistant.', 424, { code: 'AI_NOT_CONFIGURED' });
}

function headersFor(provider, apiKey) {
  const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
  if (provider === 'openrouter') Object.assign(headers, { 'HTTP-Referer': APP_URL, 'X-Title': APP_TITLE });
  return headers;
}

// The built-in AI can be loading (first launch, model upgrade, or an automatic restart after a
// crash). Wait for its /health instead of failing the request straight away.
async function waitLocalReady(timeoutMs = 120000) {
  const health = `${localUrl().replace(/\/v1$/, '')}/health`;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(health, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch { /* starting */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function callModel(cfg, model, messages, system) {
  const name = PROVIDERS[cfg.provider].name;
  let response;
  countUse(cfg.provider);
  if (cfg.provider === 'local') {
    await waitLocalReady();
    model = await refreshLocalModel();
  }
  try {
    response = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: headersFor(cfg.provider, cfg.apiKey),
      // The built-in model runs on the customer's CPU/GPU; allow long analyses to finish.
      signal: AbortSignal.timeout(cfg.provider === 'local' ? 300000 : 60000),
      body: JSON.stringify({
        model,
        temperature: cfg.temperature,
        max_tokens: cfg.maxTokens,
        messages: [{ role: 'system', content: system }, ...messages],
      }),
    });
  } catch (error) {
    const hint = cfg.provider === 'local' ? 'The built-in AI may still be starting; retry in a moment.' : 'Check the internet connection and retry.';
    throw err(`Could not reach ${name}: ${error.message}. ${hint}`, 503, { retryable: true, provider: cfg.provider });
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const raw = payload?.error?.message || (Array.isArray(payload) && payload[0]?.error?.message) || `HTTP ${response.status}`;
    const detail = String(raw).slice(0, 400);
    if (response.status === 401 || response.status === 403 || (response.status === 400 && /api[ _-]?key/i.test(detail))) {
      throw err(`${name} rejected the API key (${detail}). Update it in Settings → AI Assistant.`, 424, { code: 'AI_KEY_REJECTED', retryable: true, provider: cfg.provider });
    }
    if (/guardrail|data policy|ZDR|zero data retention|No endpoints found matching your data policy/i.test(detail)) {
      throw err('OpenRouter blocked its free models because the account requires Zero Data Retention. Open https://openrouter.ai/settings/privacy, turn off "ZDR Endpoints Only" and enable free endpoints, or use Google AI Studio instead.', 424, { code: 'AI_PRIVACY_BLOCKED', retryable: true, provider: cfg.provider });
    }
    if (response.status === 429) {
      coolDown(cfg.provider, response, detail);
      throw err(`${name} is rate-limited: ${detail}`, 429, { code: 'AI_RATE_LIMITED', retryable: true, provider: cfg.provider, modelLevel: true });
    }
    const retryable = response.status === 404 || response.status === 408 || response.status >= 500;
    throw err(`${name} error: ${detail}`, 502, { retryable, provider: cfg.provider, modelLevel: response.status === 404 });
  }
  // Reasoning models may emit their working in <think> tags; users see only the answer.
  const raw = payload?.choices?.[0]?.message?.content || '';
  const text = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^[\s\S]*<\/think>/i, '').trim() || raw;
  if (!text.trim()) throw err(`${name} returned an empty response.`, 502, { retryable: true, provider: cfg.provider });
  return { text: text.trim(), model: payload.model || model, provider: cfg.provider };
}

// messages: [{ role: 'user'|'assistant', content }]. Returns { text, model, provider }.
// Each provider gets one attempt per model in its short list; a rate-limited provider is
// skipped until its cool-down ends, so a busy primary costs at most one call.
export async function generate(messages, { system = SYSTEM_PROMPT, override = {} } = {}) {
  const chain = await resolveChain(override);
  if (!chain.length) throw notConfigured();
  const errors = [];
  for (const cfg of chain) {
    const cooling = cooldowns.get(cfg.provider);
    if (cooling && cooling.until > Date.now() && !override.ignoreCooldown) {
      errors.push(err(`${PROVIDERS[cfg.provider].name}: ${cooling.reason.toLowerCase()}, retry after ${new Date(cooling.until).toLocaleTimeString()}`, 429, { code: 'AI_RATE_LIMITED' }));
      continue;
    }
    for (const model of cfg.models) {
      try {
        const result = await callModel(cfg, model, messages, system);
        if (cooldowns.get(cfg.provider)?.until <= Date.now()) cooldowns.delete(cfg.provider);
        return result;
      } catch (error) {
        errors.push(error);
        if (!error.retryable) throw error;
        // A model-level problem (not found, model busy) may clear with the next model on the
        // same key; a key/network/daily-limit problem moves on to the next provider.
        if (!error.modelLevel || /daily|per[- ]day|quota/i.test(error.message)) break;
      }
    }
  }
  const last = errors.find((e) => e.code === 'AI_KEY_REJECTED' || e.code === 'AI_PRIVACY_BLOCKED') || errors.at(-1);
  if (errors.every((e) => e.status === 429)) {
    throw err(`Every connected AI provider is rate-limited right now. ${last.message}. Add a second provider key in Settings → AI Assistant for automatic fallback.`, 429, { code: 'AI_RATE_LIMITED' });
  }
  throw last;
}

const cacheKey = (parts) => crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex');

// Single-prompt generation with a 12-hour answer cache. Pass { cache: false } to bypass.
export async function generateText(prompt, options = {}) {
  const { cache = true, ...rest } = options;
  const system = rest.system || SYSTEM_PROMPT;
  const key = cache ? cacheKey([system, prompt]) : null;
  if (key) {
    const hit = await db.oneOrNone('SELECT response_text, model, provider, created_at FROM ai_response_cache WHERE cache_key = $1', [key]);
    if (hit && Date.now() - Date.parse(hit.created_at) < CACHE_TTL_MS) {
      return { text: hit.response_text, model: hit.model, provider: hit.provider, cached: true };
    }
  }
  const result = await generate([{ role: 'user', content: prompt }], rest);
  if (key) {
    await db.run(`INSERT INTO ai_response_cache (cache_key, response_text, model, provider, created_at) VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT(cache_key) DO UPDATE SET response_text = excluded.response_text, model = excluded.model, provider = excluded.provider, created_at = excluded.created_at`,
    [key, result.text, result.model, result.provider]);
    await db.run("DELETE FROM ai_response_cache WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days')");
  }
  return result;
}

export async function aiStatus() {
  const settings = await getAiSettings();
  return {
    provider: settings.provider,
    configured: settings.configured,
    model: settings.model,
    keySource: settings.keySource,
    providers: settings.providers.filter((p) => p.configured).map((p) => ({ id: p.id, name: p.name, model: p.model, primary: p.primary, enabled: p.enabled, coolingDownUntil: p.coolingDownUntil })),
  };
}

// Verify a key by listing models: this does not use the daily chat allowance.
export async function testConnection({ provider, apiKey, model, baseUrl } = {}) {
  const global = await readGlobal();
  const id = PROVIDERS[provider] ? provider : primaryOf(global);
  if (PROVIDERS[id].noKey) {
    const url = localUrl();
    if (!url) throw err('The built-in local AI is not running. Restart SubMIT.', 503);
    const started = Date.now();
    try {
      const response = await fetch(`${url}/models`, { headers: headersFor(id, localKey()), signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      throw err(`The built-in local AI did not answer: ${error.message}`, 503);
    }
    return { ok: true, provider: id, model: await refreshLocalModel(true), modelAvailable: true, latencyMs: Date.now() - started };
  }
  const keys = await readKeys();
  const row = keys[id] || {};
  const key = (apiKey && String(apiKey).trim()) || decryptSecret(row.api_key_encrypted);
  if (!key) throw err(`No ${PROVIDERS[id].name} key is saved yet. Paste one first.`, 400);
  if (apiKey) validateKey(id, key);
  const url = id === 'custom' ? String(baseUrl || row.base_url || '').replace(/\/+$/, '') : PROVIDERS[id].baseUrl;
  if (!url) throw err('Enter the endpoint URL for the custom provider.', 400);
  const started = Date.now();
  const modelsUrl = id === 'openrouter' ? `${url}/key` : `${url}/models`;
  let response;
  try {
    response = await fetch(modelsUrl, { headers: headersFor(id, key), signal: AbortSignal.timeout(15000) });
  } catch (error) {
    throw err(`Could not reach ${PROVIDERS[id].name}: ${error.message}`, 503);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.error?.message || (Array.isArray(payload) && payload[0]?.error?.message) || `HTTP ${response.status}`;
    throw err(`${PROVIDERS[id].name} rejected the key: ${detail}`, response.status === 429 ? 429 : 424);
  }
  const chosen = model || row.model || PROVIDERS[id].defaultModel;
  const ids = (payload?.data || []).map((m) => String(m.id || '').replace(/^models\//, ''));
  const modelAvailable = id === 'openrouter' || !ids.length || ids.includes(chosen);
  return { ok: true, provider: id, model: chosen, modelAvailable, latencyMs: Date.now() - started };
}

const modelCache = new Map(); // provider -> { at, models }
// Models a provider offers. OpenRouter lists only zero-cost models; others need the saved key.
export async function listFreeModels(provider) {
  const global = await readGlobal();
  const id = PROVIDERS[provider] ? provider : primaryOf(global);
  const cached = modelCache.get(id);
  if (cached && Date.now() - cached.at < 3600000) return cached.models;
  const def = PROVIDERS[id];
  const fallback = [def.defaultModel, ...def.backupModels].filter(Boolean).map((m) => ({ id: m, name: m, contextLength: null }));
  if (def.noKey) return fallback;
  const keys = await readKeys();
  const key = decryptSecret(keys[id]?.api_key_encrypted);
  const base = id === 'custom' ? keys[id]?.base_url : def.baseUrl;
  if (!base || (!key && id !== 'openrouter' && id !== 'nvidia')) return fallback;
  try {
    const response = await fetch(`${base}/models`, { headers: key ? headersFor(id, key) : {}, signal: AbortSignal.timeout(15000) });
    if (!response.ok) return fallback;
    const { data = [] } = await response.json();
    let models = data
      .filter((m) => (m.architecture?.output_modalities || ['text']).includes('text'))
      .map((m) => ({ id: String(m.id).replace(/^models\//, ''), name: m.name || m.display_name || String(m.id).replace(/^models\//, ''), contextLength: m.context_length || m.context_window || null, pricing: m.pricing }));
    if (id === 'openrouter') models = models.filter((m) => m.id === def.defaultModel || (Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0));
    if (id === 'gemini') models = models.filter((m) => /gemma|gemini/i.test(m.id) && !/embedding|image|tts|audio|live/i.test(m.id));
    models = models.map(({ pricing, ...m }) => m)
      .sort((a, b) => (a.id === def.defaultModel ? -1 : b.id === def.defaultModel ? 1 : a.id.localeCompare(b.id)));
    if (!models.length) return fallback;
    modelCache.set(id, { at: Date.now(), models });
    return models;
  } catch {
    return fallback;
  }
}

export function safeText(value, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, 12000) : fallback;
}
