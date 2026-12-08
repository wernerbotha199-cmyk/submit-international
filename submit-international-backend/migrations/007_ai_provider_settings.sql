-- AI provider settings (OpenRouter). Single workspace-wide row; the API key is stored
-- AES-256-GCM encrypted (see src/services/aiProvider.js) and is never returned to clients.
CREATE TABLE IF NOT EXISTS ai_provider_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  provider TEXT NOT NULL DEFAULT 'openrouter',
  model TEXT NOT NULL DEFAULT 'openrouter/free',
  api_key_encrypted TEXT,
  api_key_hint TEXT,
  temperature REAL NOT NULL DEFAULT 0.2 CHECK (temperature BETWEEN 0 AND 2),
  max_tokens INTEGER NOT NULL DEFAULT 1200 CHECK (max_tokens BETWEEN 64 AND 8000),
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO ai_provider_settings (id) VALUES (1);
