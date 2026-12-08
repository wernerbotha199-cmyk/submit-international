import { Router } from 'express';
import { generate, generateText, aiStatus, safeText, SYSTEM_PROMPT } from '../services/aiProvider.js';
import { buildJurisdictionContext } from '../services/africaComplianceCatalogue.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { languageInstruction } from '../services/languages.js';

const PROVIDER = 'openrouter';
const router = Router();
router.use(requireAuth, requireOnboardingComplete);

async function jurisdictionContext(req, message = '') {
  const code = String(req.body?.countryCode || req.user?.preferredCountryCode || 'ZA').toUpperCase();
  const locale = safeText(req.body?.locale, req.user?.preferredLocale || 'en-ZA');
  return `${await buildJurisdictionContext(code, locale, message)}

${languageInstruction(locale)}`;
}

router.get('/health', async (req, res) => {
  const status = await aiStatus();
  res.status(status.configured ? 200 : 503).json({
    success: status.configured,
    ...status,
    reason: status.configured ? null : 'No OpenRouter API key is configured. Add one in Settings → AI Assistant.',
  });
});

router.get('/providers', async (req, res) => {
  const status = await aiStatus();
  res.json({
    providers: [{
      id: PROVIDER,
      name: 'OpenRouter',
      status: status.configured ? 'active' : 'unconfigured',
      isDefault: true,
      model: status.model,
      reason: status.configured ? null : 'Add an OpenRouter API key in Settings → AI Assistant.',
    }],
  });
});

// Emma-i chat endpoint consumed by the frontend.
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
    const system = `${SYSTEM_PROMPT}\n\n${jurisdiction}\n\nSafety: This is informational assistance, not legal advice. Cite only sources explicitly present in supplied material; never fabricate citations. If source support is missing, say so.`;
    const result = await generate(history, { system });
    res.json({ status: 'success', provider: PROVIDER, message: result.text, model: result.model });
  } catch (error) {
    res.status(error.status || 500).json({ status: 'error', code: error.code, message: error.message, provider: PROVIDER });
  }
});

async function run(req, res, prompt, outputKey) {
  try {
    const jurisdiction = await jurisdictionContext(req, prompt);
    const result = await generateText(`${jurisdiction}\n\n${prompt}`);
    const value = outputKey === 'insights'
      ? [{ title: 'Emma-i recommendations', description: result.text, priority: 'info' }]
      : result.text;
    res.json({ success: true, provider: PROVIDER, [outputKey]: value, model: result.model });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, provider: PROVIDER, code: error.code, error: error.message });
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

router.get('/', async (req, res) => {
  const status = await aiStatus();
  res.json({ success: true, provider: PROVIDER, model: status.model, configured: status.configured });
});

export default router;
