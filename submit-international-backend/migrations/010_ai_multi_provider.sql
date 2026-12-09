-- Emma-i multi-provider support. One row per OpenAI-compatible provider (Google AI Studio,
-- Groq, NVIDIA, OpenRouter, custom). Keys are AES-256-GCM encrypted (see aiProvider.js).
-- ai_provider_settings.provider now names the primary provider; the others are fallbacks
-- tried in priority order when the primary is rate-limited or down.
CREATE TABLE IF NOT EXISTS ai_provider_keys (
  provider TEXT PRIMARY KEY,
  api_key_encrypted TEXT,
  api_key_hint TEXT,
  model TEXT,
  base_url TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  priority INTEGER NOT NULL DEFAULT 100,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Carry an existing OpenRouter key over from the single-provider table.
INSERT OR IGNORE INTO ai_provider_keys (provider, api_key_encrypted, api_key_hint, model, priority)
SELECT 'openrouter', api_key_encrypted, api_key_hint,
  CASE WHEN model IN ('openrouter/free', 'openrouter/auto') THEN NULL ELSE model END, 40
FROM ai_provider_settings WHERE id = 1 AND api_key_encrypted IS NOT NULL;

-- Cached answers for repeatable prompts (dashboard insights, guidance, analyses) so page
-- visits do not spend the free daily request allowance.
CREATE TABLE IF NOT EXISTS ai_response_cache (
  cache_key TEXT PRIMARY KEY,
  response_text TEXT NOT NULL,
  model TEXT,
  provider TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
