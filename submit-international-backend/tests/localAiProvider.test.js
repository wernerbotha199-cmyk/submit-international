import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// The desktop app starts llama-server and passes LOCAL_AI_URL/LOCAL_AI_KEY to the backend.
// A fake OpenAI-compatible server stands in for it here.
describe('Emma-i Local (built-in model) provider', () => {
  let server;
  let seen = [];
  let ai;
  let seed;
  let db;
  let closeConnection;
  let databasePath;

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        seen.push({ url: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
        res.setHeader('Content-Type', 'application/json');
        if (req.url === '/v1/models') return res.end(JSON.stringify({ data: [{ id: 'reasoning-0.5b' }] }));
        return res.end(JSON.stringify({
          model: 'reasoning-0.5b',
          choices: [{ message: { content: '<think>working it out</think>Five days remain.' } }],
        }));
      });
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    process.env.LOCAL_AI_URL = `http://127.0.0.1:${server.address().port}/v1`;
    process.env.LOCAL_AI_KEY = 'per-launch-key';

    databasePath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'submit-localai-')), 'test.sqlite');
    process.env.DATABASE_PATH = databasePath;
    process.env.JWT_SECRET = '0123456789abcdef'.repeat(4);
    ({ default: db, closeConnection } = await import('../src/config/database.js'));
    await db.oneOrNone('SELECT 1');
    seed = await import('../src/config/seed.js');
    seed.seedDatabase(db);
    ai = await import('../src/services/aiProvider.js');
  });

  afterAll(async () => {
    await closeConnection();
    await new Promise((r) => server.close(r));
    fs.rmSync(path.dirname(databasePath), { recursive: true, force: true });
    delete process.env.LOCAL_AI_URL;
    delete process.env.LOCAL_AI_KEY;
  });

  it('is the default primary provider on a fresh install and needs no key', async () => {
    const settings = await ai.getAiSettings();
    expect(settings.provider).toBe('local');
    expect(settings.configured).toBe(true);
    expect(settings.keySource).toBe('built-in');
    const local = settings.providers.find((p) => p.id === 'local');
    expect(local).toMatchObject({ configured: true, noKey: true, primary: true, model: 'reasoning-0.5b' });
  });

  it('answers through the bundled server with the per-launch key and hides <think> output', async () => {
    seen = [];
    const result = await ai.generate([{ role: 'user', content: 'How many days until the 25th if today is the 20th?' }]);
    expect(result).toMatchObject({ provider: 'local', text: 'Five days remain.' });
    // The backend first waits for the built-in server's /health, then sends the chat request.
    expect(seen[0].url).toBe('/health');
    const chat = seen.find((r) => r.url === '/v1/chat/completions');
    expect(chat.auth).toBe('Bearer per-launch-key');
    expect(chat.body.model).toBe('reasoning-0.5b');
  });

  it('checks the built-in server without a key', async () => {
    const check = await ai.testConnection({ provider: 'local' });
    expect(check).toMatchObject({ ok: true, provider: 'local', model: 'reasoning-0.5b' });
  });

  it('ignores key and model changes for the built-in provider', async () => {
    const settings = await ai.updateAiSettings({ providers: { local: { apiKey: 'should-not-save', model: 'other' } } });
    const local = settings.providers.find((p) => p.id === 'local');
    expect(local.keyHint).toBeNull();
    expect(local.model).toBe('reasoning-0.5b');
  });

  it('moves an older install without cloud keys onto the built-in model', async () => {
    db.sqlite.prepare("UPDATE ai_provider_settings SET provider = 'gemini' WHERE id = 1").run();
    seed.seedDatabase(db);
    expect(db.sqlite.prepare('SELECT provider FROM ai_provider_settings WHERE id = 1').get().provider).toBe('local');
  });

  it('reports not configured when the built-in server is absent and no keys exist', async () => {
    const saved = process.env.LOCAL_AI_URL;
    delete process.env.LOCAL_AI_URL;
    try {
      await expect(ai.generate([{ role: 'user', content: 'hi' }])).rejects.toMatchObject({ code: 'AI_NOT_CONFIGURED' });
    } finally {
      process.env.LOCAL_AI_URL = saved;
    }
  });
});
