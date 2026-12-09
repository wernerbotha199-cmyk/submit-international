import { Router } from 'express';
import { getAiSettings, updateAiSettings, testConnection, listFreeModels, DEFAULT_MODEL, DEFAULT_PROVIDER } from '../services/aiProvider.js';
import { requireAuth, requireOnboardingComplete, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);
const adminOnly = requireRole(['admin', 'owner']);

const send = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (error) {
    res.status(error.status || 500).json({ success: false, code: error.code, message: error.message });
  }
};

// Current AI settings for every provider (keys themselves are never returned).
router.get('/', send(async (req, res) => {
  res.json({ success: true, settings: await getAiSettings(), defaultModel: DEFAULT_MODEL, defaultProvider: DEFAULT_PROVIDER });
}));

router.put('/', adminOnly, send(async (req, res) => {
  const { provider, providers, apiKey, clearApiKey, model, temperature, maxTokens } = req.body || {};
  const settings = await updateAiSettings({
    provider, providers, apiKey, clearApiKey: clearApiKey === true, model, temperature, maxTokens,
  }, req.user?.userId || req.user?.id);
  res.json({ success: true, settings });
}));

router.get('/models', send(async (req, res) => {
  res.json({ success: true, models: await listFreeModels(req.query.provider) });
}));

// Checks the key against the provider's model list; it does not use the daily chat allowance.
router.post('/test', adminOnly, send(async (req, res) => {
  const { provider, apiKey, model, baseUrl } = req.body || {};
  res.json({ success: true, result: await testConnection({ provider, apiKey, model, baseUrl }) });
}));

export default router;
