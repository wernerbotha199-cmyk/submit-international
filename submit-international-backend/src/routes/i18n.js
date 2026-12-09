// Interface translation: the browser sends the English strings it displays; the server
// returns cached translations and machine-translates missing ones in one batched AI call.
import crypto from 'node:crypto';
import { Router } from 'express';
import db from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { generate } from '../services/aiProvider.js';
import { languageName, LANGUAGES } from '../services/languages.js';

const router = Router();
router.use(requireAuth);
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 32);
const inFlight = new Map();
// After a failed AI translation, wait before trying that language again so page loads do not
// burn the provider's daily allowance on repeated failures.
const failedUntil = new Map();

function cached(locale, strings) {
  const map = {};
  const stmt = db.sqlite.prepare('SELECT translated_text FROM ui_translations WHERE locale = ? AND source_hash = ?');
  for (const text of strings) {
    const row = stmt.get(locale, hash(text));
    if (row) map[text] = row.translated_text;
  }
  return map;
}

async function translateBatch(locale, missing) {
  const name = languageName(locale);
  const numbered = missing.map((text, index) => ({ id: index, text }));
  const result = await generate([{ role: 'user', content: JSON.stringify(numbered) }], {
    system: `You translate user-interface text for a business compliance web application into ${name} (${locale}).
Return ONLY a JSON array of objects {"id": number, "text": string} with the same ids. Keep placeholders like {count} or {name},
product names (SubMIT, Emma-i), country codes, numbers, punctuation and capitalisation style. Keep translations short enough for buttons and menus.`,
    override: { temperature: 0, maxTokens: 6000 },
  });
  const json = result.text.slice(result.text.indexOf('['), result.text.lastIndexOf(']') + 1);
  const parsed = JSON.parse(json);
  const insert = db.sqlite.prepare(`INSERT OR REPLACE INTO ui_translations (locale, source_hash, source_text, translated_text, origin)
    VALUES (?, ?, ?, ?, 'machine')`);
  const save = db.sqlite.transaction((rows) => rows.forEach((row) => insert.run(locale, hash(row.source), row.source, row.text)));
  const rows = parsed
    .filter((item) => Number.isInteger(item?.id) && missing[item.id] && typeof item.text === 'string' && item.text.trim())
    .map((item) => ({ source: missing[item.id], text: item.text.trim() }));
  save(rows);
  return rows.length;
}

router.get('/languages', (_req, res) => res.json({ languages: LANGUAGES }));

router.post('/translate', async (req, res) => {
  const locale = String(req.body?.locale || '');
  const strings = [...new Set((Array.isArray(req.body?.strings) ? req.body.strings : [])
    .filter((s) => typeof s === 'string' && s.trim() && s.length <= 400))].slice(0, 800);
  if (!languageName(locale) || locale.startsWith('en')) return res.json({ locale, translations: {}, complete: true });
  let translations = cached(locale, strings);
  const missing = strings.filter((s) => !translations[s]);
  let error = null;
  if (missing.length && (failedUntil.get(locale) || 0) > Date.now()) {
    error = 'Translation is paused for a few minutes after an AI provider error.';
  } else if (missing.length) {
    const key = `${locale}:${hash(missing.join('\u0001'))}`;
    try {
      if (!inFlight.has(key)) {
        // Batches of 80 keep each response well inside the model's output limit.
        const job = (async () => { for (let i = 0; i < missing.length; i += 80) await translateBatch(locale, missing.slice(i, i + 80)); })();
        inFlight.set(key, job.finally(() => inFlight.delete(key)));
      }
      await inFlight.get(key);
    } catch (e) {
      error = e.message;
      failedUntil.set(locale, Date.now() + (e.status === 424 ? 60 : 10) * 60 * 1000);
    }
    translations = cached(locale, strings);
  }
  const done = strings.filter((s) => translations[s]).length;
  res.json({ locale, translations, complete: done === strings.length, translated: done, total: strings.length, error });
});

export default router;
