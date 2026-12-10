import { Router } from 'express';
import { generate, generateText, aiStatus, safeText, SYSTEM_PROMPT, PROVIDERS } from '../services/aiProvider.js';
import { buildJurisdictionContext } from '../services/africaComplianceCatalogue.js';
import { getDashboardMetrics } from '../services/complianceService.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { languageInstruction } from '../services/languages.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);

async function jurisdictionContext(req, message = '') {
  const code = String(req.body?.countryCode || req.user?.preferredCountryCode || 'ZA').toUpperCase();
  const locale = safeText(req.body?.locale, req.user?.preferredLocale || 'en-ZA');
  return `${await buildJurisdictionContext(code, locale, message)}

${languageInstruction(locale)}`;
}

// A compact, factual summary of the company's tracked obligations for the model to work from.
async function companyFacts(req) {
  const companyId = req.user?.companyId || req.user?.company_id;
  if (!companyId) return 'No company records are linked to this user.';
  try {
    const m = await getDashboardMetrics(companyId);
    const rows = (v) => (Array.isArray(v) ? v.slice(0, 10) : []);
    const facts = {
      complianceScore: m?.complianceScore ?? null,
      trackedTasks: m?.total ?? 0,
      pendingFilings: m?.pendingFilings ?? 0,
      dueThisMonth: m?.dueThisMonth ?? 0,
      overdueCount: m?.overdue ?? 0,
      completed: m?.allUpToDate ?? 0,
      overdue: rows(m?.overdueItems).map((o) => ({ title: o.title || o.name, module: o.module, daysOverdue: o.daysOverdue, dueDate: o.dueDate || o.due_date })),
      upcoming: rows(m?.upcomingDeadlines).map((o) => ({ title: o.title || o.name, module: o.module, dueDate: o.dueDate || o.due_date || o.date })),
      moduleHealth: m?.moduleHealth || null,
    };
    return `Company compliance records (from SubMIT, the only facts you may rely on):\n${JSON.stringify(facts).slice(0, 6000)}`;
  } catch {
    return 'Company compliance records could not be loaded.';
  }
}

const publicError = (res, error, shape) => res.status(error.status || 500).json({
  success: false, status: 'error', code: error.code, error: error.message, message: error.message, ...(shape || {}),
});

router.get('/health', async (req, res) => {
  const status = await aiStatus();
  res.status(status.configured ? 200 : 503).json({
    success: status.configured,
    ...status,
    reason: status.configured ? null : 'The built-in local AI is not running and no cloud provider key is configured. Restart SubMIT or add a key in Settings → AI Assistant.',
  });
});

router.get('/providers', async (req, res) => {
  const status = await aiStatus();
  res.json({
    providers: Object.values(PROVIDERS).map((p) => {
      const configured = status.providers.find((c) => c.id === p.id);
      return {
        id: p.id,
        name: p.name,
        status: configured ? (configured.coolingDownUntil ? 'rate-limited' : 'active') : 'unconfigured',
        isDefault: p.id === status.provider,
        model: configured?.model || p.defaultModel,
        reason: configured ? null : (p.noKey ? 'The built-in local AI is not running. Restart SubMIT.' : `Add a ${p.name} key in Settings → AI Assistant.`),
      };
    }),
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
    res.json({ status: 'success', provider: result.provider, message: result.text, model: result.model });
  } catch (error) {
    publicError(res, error);
  }
});

// Parse the first JSON object/array in a model reply; returns null when there is none.
function parseJson(text) {
  const cleaned = String(text || '').replace(/```(?:json)?/gi, '');
  const start = cleaned.search(/[[{]/);
  if (start < 0) return null;
  const open = cleaned[start];
  const end = cleaned.lastIndexOf(open === '{' ? '}' : ']');
  if (end <= start) return null;
  try { return JSON.parse(cleaned.slice(start, end + 1)); } catch { return null; }
}

// Ask for a JSON shape the page renders; if the model answers in prose, wrap the prose
// into the shape's main text field so the page still shows something useful.
async function structured(req, res, { key, prompt, shape, fallback, facts = false, normalise = (v) => v }) {
  try {
    const context = await jurisdictionContext(req, prompt);
    const records = facts ? `\n\n${await companyFacts(req)}` : '';
    const full = `${context}${records}\n\n${prompt}\n\nRespond with ONLY valid JSON (no markdown) in exactly this shape:\n${shape}\nWrite the text values in the user's interface language.`;
    const result = await generateText(full, { override: { temperature: 0.2 }, cache: req.body?.refresh !== true });
    const parsed = parseJson(result.text);
    const value = parsed && typeof parsed === 'object' ? normalise(parsed) : fallback(result.text);
    res.json({ success: true, provider: result.provider, model: result.model, cached: Boolean(result.cached), [key]: value });
  } catch (error) {
    publicError(res, error);
  }
}

const list = (v) => (Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : x?.text || x?.title || JSON.stringify(x))).filter(Boolean) : []);

router.post('/insights', (req, res) => structured(req, res, {
  key: 'insights',
  facts: true,
  prompt: 'Give three to five practical insights for this company\'s compliance workspace based only on the records above (overdue items first, then upcoming deadlines, then setup gaps). If there are no records, explain how to start. Never claim the company is compliant.',
  shape: '[{"type":"warning|action|info|success","title":"short title","message":"one or two sentences","module":"optional module key"}]',
  normalise: (v) => (Array.isArray(v) ? v : v.insights || []).slice(0, 6).map((i) => ({
    type: ['warning', 'action', 'info', 'success'].includes(i?.type) ? i.type : 'info',
    title: String(i?.title || 'Insight'), message: String(i?.message || i?.description || ''), module: i?.module || undefined,
  })),
  fallback: (text) => [{ type: 'info', title: 'Emma-i recommendations', message: text }],
}));

router.post('/risk-analysis', (req, res) => structured(req, res, {
  key: 'analysis',
  facts: true,
  prompt: 'Assess compliance risk using only the records above. Do not infer missing facts; name what evidence is missing.',
  shape: '{"overallRisk":"low|medium|high|critical","recommendation":"two or three sentences","topRisks":[{"title":"","module":"","explanation":"","mitigation":""}]}',
  normalise: (v) => ({
    overallRisk: ['low', 'medium', 'high', 'critical'].includes(String(v.overallRisk).toLowerCase()) ? String(v.overallRisk).toLowerCase() : 'medium',
    recommendation: String(v.recommendation || ''),
    topRisks: (Array.isArray(v.topRisks) ? v.topRisks : []).slice(0, 6).map((r) => ({
      title: String(r?.title || 'Risk'), module: String(r?.module || 'general'), explanation: String(r?.explanation || ''), mitigation: r?.mitigation ? String(r.mitigation) : '',
    })),
  }),
  fallback: (text) => ({ overallRisk: null, recommendation: text, topRisks: [] }),
}));

router.post('/audit-narrative', (req, res) => structured(req, res, {
  key: 'narrative',
  facts: true,
  prompt: 'Draft an audit narrative from the records above. Mark missing evidence; do not state compliance is achieved without proof.',
  shape: '{"summary":"one paragraph","strengths":["..."],"risks":["..."],"recommendations":["..."]}',
  normalise: (v) => ({ summary: String(v.summary || ''), strengths: list(v.strengths), risks: list(v.risks), recommendations: list(v.recommendations) }),
  fallback: (text) => ({ summary: text, strengths: [], risks: [], recommendations: [] }),
}));

router.post('/maturity-advice', (req, res) => {
  const level = safeText(String(req.body?.currentLevel ?? ''), 'not provided');
  return structured(req, res, {
    key: 'advice',
    facts: true,
    prompt: `Give practical next-step compliance maturity advice. Current maturity level: ${level} (scale 1 to 5). Do not assign a score or claim certification.`,
    shape: '{"currentAssessment":"two sentences","quickWins":["..."],"nextLevel":{"level":2,"name":"","description":"","estimatedMonths":3}}',
    normalise: (v) => ({
      currentAssessment: String(v.currentAssessment || ''),
      quickWins: list(v.quickWins),
      nextLevel: v.nextLevel && typeof v.nextLevel === 'object' ? {
        level: Number(v.nextLevel.level) || null, name: String(v.nextLevel.name || ''), description: String(v.nextLevel.description || ''),
        estimatedMonths: Number(v.nextLevel.estimatedMonths) || null,
      } : null,
    }),
    fallback: (text) => ({ currentAssessment: text, quickWins: [], nextLevel: null }),
  });
});

router.post('/filing-guidance', (req, res) => {
  const filingType = safeText(req.body?.filingType, 'not specified');
  return structured(req, res, {
    key: 'guidance',
    prompt: `Give general process guidance for this filing: ${filingType}. Do not invent deadlines, fees or legal requirements; if the deadline is not in the supplied context, leave it empty. Only include URLs of official authorities that appear in the supplied context.`,
    shape: '{"deadline":"","steps":[{"step":1,"title":"","description":"","url":""}],"commonMistakes":["..."]}',
    normalise: (v) => ({
      deadline: v.deadline ? String(v.deadline) : '',
      steps: (Array.isArray(v.steps) ? v.steps : []).slice(0, 12).map((s, i) => ({
        step: Number(s?.step) || i + 1, title: String(s?.title || ''), description: String(s?.description || ''), url: /^https:\/\//.test(s?.url || '') ? s.url : '',
      })),
      commonMistakes: list(v.commonMistakes),
    }),
    fallback: (text) => ({ deadline: '', steps: [{ step: 1, title: filingType, description: text, url: '' }], commonMistakes: [] }),
  });
});

router.post('/document-categorize', async (req, res) => {
  try {
    const prompt = `Suggest a document category from filename and description. Return a concise category and rationale. Do not infer unseen contents. Filename: ${safeText(req.body?.filename, 'not supplied')}\nDescription: ${safeText(req.body?.description, 'not supplied')}`;
    const result = await generateText(prompt);
    res.json({ success: true, provider: result.provider, categorization: result.text, model: result.model });
  } catch (error) {
    publicError(res, error);
  }
});

router.get('/', async (req, res) => {
  const status = await aiStatus();
  res.json({ success: true, provider: status.provider, model: status.model, configured: status.configured });
});

export default router;
