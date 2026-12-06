import { Router } from 'express';
import { generateLocal, ollamaStatus, safeText } from '../services/ollama.js';
import { buildJurisdictionContext } from '../services/africaComplianceCatalogue.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);
async function jurisdictionContext(req, message = '') {
  const code = String(req.body?.countryCode || 'ZA').toUpperCase();
  const locale = safeText(req.body?.locale, 'en-ZA');
  return buildJurisdictionContext(code, locale, message);
}

router.get('/health', async (req, res) => {
  const status = await ollamaStatus();
  res.status(status.available && status.modelReady ? 200 : 503).json({
    success: status.available && status.modelReady,
    provider: 'ollama-local',
    ...status,
  });
});

// The frontend uses this endpoint to identify the configured runtime.
router.get('/providers', async (req, res) => {
  const status = await ollamaStatus();
  res.json({
    providers: [{
      id: 'ollama-local',
      name: 'Ollama (Local AI)',
      status: status.available && status.modelReady ? 'active' : 'unavailable',
      isDefault: true,
      model: status.model,
      models: status.models || [],
      reason: status.reason || (!status.modelReady ? `Model ${status.model} is not installed` : null),
    }],
  });
});

// Emma-i chat endpoint consumed by the desktop frontend.
router.post('/chat', async (req, res) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const history = messages.slice(-12).map((item) => ({
      role: item?.role === 'assistant' ? 'assistant' : 'user',
      content: safeText(item?.content),
    })).filter((item) => item.content);
    if (!history.length) {
      return res.status(400).json({ status: 'error', message: 'Enter a message to start a conversation.' });
    }
    const jurisdiction = await jurisdictionContext(req, history.filter((item) => item.role === 'user').at(-1)?.content || '');
    const prompt = `${jurisdiction}\n\nSafety: This is informational assistance, not legal advice. Cite only sources explicitly present in supplied material; never fabricate citations. If source support is missing, say so.\n\n` + history.map((item) => `${item.role === 'assistant' ? 'Emma-i' : 'User'}: ${item.content}`).join('\n\n');
    const result = await generateLocal(prompt);
    res.json({ status: 'success', provider: 'Ollama (Local)', message: result.text, model: result.model });
  } catch (error) {
    res.status(error.status || 500).json({ status: 'error', message: error.message, provider: 'Ollama (Local)' });
  }
});

async function run(req, res, prompt, outputKey) {
  try {
    const jurisdiction = await jurisdictionContext(req, prompt);
    const result = await generateLocal(`${jurisdiction}\n\n${prompt}`);
    const value = outputKey === 'insights'
      ? [{ title: 'Emma-i recommendations', description: result.text, priority: 'info' }]
      : result.text;
    res.json({ success: true, provider: 'ollama-local', [outputKey]: value, model: result.model });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, provider: 'ollama-local', error: error.message });
  }
}

router.post('/insights', (req, res) => run(req, res,
  'No company records were supplied. Provide three practical recommendations for connecting company data and preparing a compliance workspace. Do not claim a compliance status.', 'insights'));

router.post('/risk-analysis', (req, res) => run(req, res,
  `Assess only the supplied information. Do not infer missing facts. Identify potential risks, unknowns, and evidence needed.\n${JSON.stringify(req.body || {}).slice(0, 12000)}`, 'analysis'));

router.post('/audit-narrative', (req, res) => run(req, res,
  `Draft an audit narrative using only supplied facts. Mark missing evidence and placeholders; do not state compliance is achieved without proof.\n${JSON.stringify(req.body || {}).slice(0, 12000)}`, 'narrative'));

router.post('/maturity-advice', (req, res) => run(req, res,
  `Give practical next-step maturity advice. Current maturity level: ${safeText(req.body?.currentLevel, 'not provided')}. Do not assign a score or claim certification.`, 'advice'));

router.post('/filing-guidance', (req, res) => run(req, res,
  `Give general process guidance for filing type: ${safeText(req.body?.filingType, 'not specified')}. Do not invent deadlines, fees, or legal requirements. Tell the user to verify current official authority guidance.`, 'guidance'));

router.post('/document-categorize', (req, res) => run(req, res,
  `Suggest a document category from filename and description. Return a concise category and rationale. Do not infer unseen contents. Filename: ${safeText(req.body?.filename, 'not supplied')}\nDescription: ${safeText(req.body?.description, 'not supplied')}`, 'categorization'));

router.get('/', (req, res) => res.json({ success: true, provider: 'ollama-local', model: process.env.OLLAMA_MODEL || 'qwen2.5:1.5b' }));

export default router;
