import { Router } from 'express';
import { getAiSettings, updateAiSettings, testConnection, listFreeModels, DEFAULT_MODEL } from '../services/aiProvider.js';
import { requireAuth, requireOnboardingComplete, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);
const adminOnly = requireRole(['admin', 'owner']);

const send = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message });
  }
};

// Current AI settings (the API key itself is never returned).
router.get('/', send(async (req, res) => {
  res.json({ success: true, settings: await getAiSettings(), defaultModel: DEFAULT_MODEL });
}));

router.put('/', adminOnly, send(async (req, res) => {
  const { apiKey, clearApiKey, model, temperature, maxTokens } = req.body || {};
  const settings = await updateAiSettings({ apiKey, clearApiKey: clearApiKey === true, model, temperature, maxTokens }, req.user?.id);
  res.json({ success: true, settings });
}));

router.get('/models', send(async (req, res) => {
  res.json({ success: true, models: await listFreeModels() });
}));

router.post('/test', adminOnly, send(async (req, res) => {
  const { apiKey, model } = req.body || {};
  res.json({ success: true, result: await testConnection({ apiKey, model }) });
}));

export default router;
