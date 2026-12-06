import { Router } from 'express';
import { ollamaStatus } from '../services/ollama.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { unavailable } from '../middleware/unavailable.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);

// Build 001.2 currently supports a local Ollama runtime. Keep the settings
// contract explicit until encrypted, per-user provider persistence is added.
router.get('/catalog', async (req, res) => {
  const status = await ollamaStatus();
  res.json({
    providers: [{
      id: 'ollama-local',
      name: 'Ollama — Local AI',
      tier: 'free',
      description: status.available
        ? (status.modelReady ? 'Local inference is available on this device.' : `Ollama is running, but ${status.model} is not installed.`)
        : 'Install and start Ollama to enable private, on-device AI.',
      recommendedModel: status.model,
      models: (status.models || []).map((name) => ({ id: name, name, tier: 'free', contextWindow: 4096 })),
      apiBase: 'http://127.0.0.1:11434',
    }],
    runtime: status,
  });
});

router.get('/', unavailable('AI preferences persistence'));
router.put('/preferences', unavailable('AI preferences persistence'));

router.get('/health', async (req, res) => {
  const runtime = await ollamaStatus();
  res.json({ status: 'ready', module: 'aiSettings', runtime });
});

export default router;
