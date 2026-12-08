import { randomUUID } from 'node:crypto';
import db from '../config/database.js';
import { getCountryProfile } from './africaComplianceCatalogue.js';
import { getSouthAfricaObligations } from './southAfricaBaseline.js';
import { loadCountryRules, occurrencesBetween } from './deadlineRules.js';

const COMPLETED_STATUSES = new Set(['completed', 'complete', 'closed', 'done']);
const MODULE_ALIASES = {
  'bbee': 'bbbee',
  'tax-engine': 'tax_engine',
  'tax_engine': 'tax-engine',
  'bbbee': 'bbee',
};

const FALLBACK_DASHBOARD = {
  complianceScore: 0,
  complianceTrend: 0,
  previousScore: 0,
  pendingFilings: 0,
  pendingTrend: 0,
  dueThisMonth: 0,
  actionRequired: false,
  allUpToDate: 0,
  upToDateTrend: 0,
  overdue: 0,
  total: 0,
  scoreTrend: [],
  moduleHealth: {},
  upcomingDeadlines: [],
  overdueItems: [],
  maturityLevel: 1,
};

const FALLBACK_MODULE_SUMMARY = {
  total: 0,
  completed: 0,
  pending: 0,
  overdue: 0,
  atRisk: 0,
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(days) {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

function daysAheadISO(days) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

function endOfMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
}

function isCompleted(task) {
  return COMPLETED_STATUSES.has(String(task.status || '').toLowerCase());
}

function normalizeModuleKey(moduleKey) {
  return MODULE_ALIASES[String(moduleKey || '').toLowerCase()] || String(moduleKey || '');
}

function canonicalModuleKey(moduleKey) {
  const key = String(moduleKey || '').toLowerCase();
  if (key === 'tax-engine') return 'tax_engine';
  if (key === 'bbee') return 'bbbee';
  return key;
}

function parseJson(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function daysBetween(fromISO, toISO) {
  const from = new Date(`${fromISO}T00:00:00Z`).getTime();
  const to = new Date(`${toISO}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86400000);
}

async function getCompany(companyId) {
  return db.oneOrNone('SELECT * FROM companies WHERE id = $1', [companyId]);
}

async function getObligations(companyId) {
  return db.all(
    'SELECT * FROM compliance_obligations WHERE company_id = $1 AND is_active = 1 ORDER BY module_key, obligation_code',
    [companyId]
  );
}

async function getTasks(companyId) {
  return db.all(
    'SELECT * FROM compliance_tasks WHERE company_id = $1 ORDER BY due_date IS NULL, due_date ASC, created_at ASC',
    [companyId]
  );
}

const RULE_HORIZON_DAYS = 400;

// Seed rule-backed obligations for the company's country (idempotent, by obligation code).
async function ensureRuleObligations(company) {
  const rules = loadCountryRules(company.country_code);
  const now = new Date().toISOString();
  for (const entry of rules) {
    const exists = await db.oneOrNone(
      'SELECT id FROM compliance_obligations WHERE company_id = $1 AND obligation_code = $2',
      [company.id, entry.code]
    );
    if (exists) continue;
    const description = [
      entry.authority && `Authority: ${entry.authority}`,
      entry.portal && `Form/portal: ${entry.portal}`,
      entry.openItems?.length && `Open items: ${entry.openItems.join(' ')}`,
    ].filter(Boolean).join('\n\n');
    await db.none(
      `INSERT INTO compliance_obligations
        (id, company_id, country_code, module_key, obligation_code, title, description, cadence,
         effective_from, source_references, verification_status, is_active, deadline_rule, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,1,$12,$13,$13)`,
      [
        randomUUID(), company.id, company.country_code, entry.module, entry.code, entry.title, description,
        entry.rule.type === 'monthly' ? 'monthly' : entry.rule.type === 'instalments' ? 'quarterly' : 'annual',
        '1970-01-01', JSON.stringify(entry.sources || []), entry.verificationStatus, JSON.stringify(entry.rule), now,
      ]
    );
  }
}

// Create one task per upcoming due date for every rule-backed obligation (dedupe by period_key).
async function ensureRuleTasks(company, obligations) {
  const from = todayISO();
  const to = daysAheadISO(RULE_HORIZON_DAYS);
  const now = new Date().toISOString();
  for (const obligation of obligations) {
    const rule = parseJson(obligation.deadline_rule);
    if (!rule || typeof rule !== 'object') continue;
    const dates = occurrencesBetween(rule, from, to, { fiscalYearEndMonth: company.fiscal_year_end_month || 12 });
    for (const { dueDate, periodKey } of dates) {
      await db.run(
        `INSERT OR IGNORE INTO compliance_tasks
          (id, company_id, obligation_id, title, description, due_date, status, priority, evidence, period_key, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,'open','normal','',$7,$8,$8)`,
        [randomUUID(), company.id, obligation.id, `${obligation.title} (${periodKey})`, obligation.description || '', dueDate, periodKey, now]
      );
    }
  }
}

export async function ensureTasks(companyId) {
  const company = await getCompany(companyId);
  if (company) await ensureRuleObligations(company);
  const obligations = await getObligations(companyId);
  if (!obligations.length) return;
  if (company) await ensureRuleTasks(company, obligations);

  const existing = await db.all(
    'SELECT DISTINCT obligation_id FROM compliance_tasks WHERE company_id = $1 AND obligation_id IS NOT NULL',
    [companyId]
  );
  const seen = new Set(existing.map((row) => row.obligation_id));
  const now = new Date().toISOString();

  for (const obligation of obligations) {
    if (seen.has(obligation.id) || obligation.deadline_rule) continue;
    const dueDate = obligation.effective_from || obligation.effective_to || todayISO();
    await db.run(
      `INSERT INTO compliance_tasks
        (id, company_id, obligation_id, title, description, due_date, status, priority, evidence, created_by_user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'open', 'normal', '', $7, $8, $8)`,
      [
        randomUUID(),
        companyId,
        obligation.id,
        obligation.title,
        obligation.description || '',
        dueDate,
        obligation.created_by_user_id || null,
        now,
      ]
    );
    seen.add(obligation.id);
  }
}

function toTaskDto(task, obligation) {
  const dueDate = task.due_date || null;
  const isDone = isCompleted(task);
  const daysUntil = dueDate ? daysBetween(todayISO(), dueDate) : null;
  return {
    id: task.id,
    name: task.title,
    title: task.title,
    description: task.description,
    status: task.status,
    dueDate,
    due_date: dueDate,
    priority: task.priority,
    evidence: task.evidence,
    completed_at: task.completed_at,
    module: obligation ? normalizeModuleKey(obligation.module_key) : null,
    regulationCode: obligation ? obligation.obligation_code : null,
    obligationId: obligation ? obligation.id : task.obligation_id,
    daysUntil,
    daysOverdue: !isDone && dueDate && dueDate < todayISO() ? daysBetween(dueDate, todayISO()) : 0,
    penaltyAmount: 0,
  };
}

function toRequirement(obligation, tasks) {
  const completed = tasks.filter(isCompleted).length;
  const overdue = tasks.filter((task) => !isCompleted(task) && task.due_date && task.due_date < todayISO()).length;
  const dueDates = tasks.map((task) => task.due_date).filter(Boolean).sort();
  const dueDate = dueDates[0] || obligation.effective_from || obligation.effective_to || null;
  const status = tasks.length
    ? completed === tasks.length
      ? 'completed'
      : completed > 0
        ? 'in_progress'
        : 'pending'
    : 'pending';
  return {
    id: obligation.id,
    name: obligation.title,
    title: obligation.title,
    description: obligation.description,
    regulationCode: obligation.obligation_code,
    module: normalizeModuleKey(obligation.module_key),
    cadence: obligation.cadence,
    status,
    dueDate,
    due_date: dueDate,
    verificationStatus: obligation.verification_status,
    sourceReferences: parseJson(obligation.source_references),
    summary: {
      total: tasks.length,
      completed,
      pending: tasks.length - completed,
      overdue,
    },
    tasks: tasks.map((task) => toTaskDto(task, obligation)),
  };
}

async function getRequirementRow(id, companyId) {
  const task = await db.oneOrNone(
    'SELECT * FROM compliance_tasks WHERE id = $1 AND company_id = $2',
    [id, companyId]
  );
  if (task) {
    const obligation = await db.oneOrNone('SELECT * FROM compliance_obligations WHERE id = $1', [task.obligation_id]);
    return { type: 'task', task, obligation: obligation || null };
  }

  const obligation = await db.oneOrNone(
    'SELECT * FROM compliance_obligations WHERE id = $1 AND company_id = $2',
    [id, companyId]
  );
  if (obligation) {
    const tasks = await db.all(
      'SELECT * FROM compliance_tasks WHERE company_id = $1 AND obligation_id = $2 ORDER BY due_date ASC, created_at ASC',
      [companyId, obligation.id]
    );
    return { type: 'obligation', obligation, tasks };
  }

  return null;
}

const TASK_STATUSES = new Set(['open', 'in_progress', 'blocked', 'completed', 'waived']);
function coerceStatus(status) {
  const value = String(status || '').toLowerCase().replace('-', '_');
  if (value === 'pending') return 'open';
  if (['complete', 'closed', 'done'].includes(value)) return 'completed';
  return TASK_STATUSES.has(value) ? value : 'open';
}

async function updateTask(task, data, userId) {
  data = { ...data, status: coerceStatus(data.status) };
  const now = new Date().toISOString();
  const sets = ['status = $1', 'updated_at = $2'];
  const params = [data.status, now];
  if (data.status === 'completed') {
    sets.push('completed_at = $3');
    params.push(data.completionDate || now);
  } else {
    sets.push('completed_at = NULL');
  }
  params.push(task.id, task.company_id);
  await db.run(
    `UPDATE compliance_tasks SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND company_id = $${params.length}`,
    params
  );
  const updated = await db.one('SELECT * FROM compliance_tasks WHERE id = $1', [task.id]);
  return toTaskDto(updated, await db.oneOrNone('SELECT * FROM compliance_obligations WHERE id = $1', [task.obligation_id]));
}

function formatObligation(obligation) {
  const lines = [];
  if (obligation.authority) lines.push(`Authority: ${obligation.authority}`);
  if (obligation.applicability) lines.push(`Applicability: ${obligation.applicability}`);
  if (obligation.trigger) lines.push(`Trigger: ${obligation.trigger}`);
  if (obligation.requiredAction) lines.push(`Required action: ${obligation.requiredAction}`);
  if (obligation.formOrPortal) lines.push(`Form/portal: ${obligation.formOrPortal}`);
  if (obligation.deadline) lines.push(`Deadline: ${obligation.deadline}`);
  if (obligation.deadlineStatus) lines.push(`Deadline status: ${obligation.deadlineStatus}`);
  if (obligation.legalInstrument) lines.push(`Legal instrument: ${obligation.legalInstrument}`);
  if (obligation.unresolvedQuestions) lines.push(`Open items: ${obligation.unresolvedQuestions}`);
  if (obligation.effectiveFrom) lines.push(`Effective from: ${obligation.effectiveFrom}`);
  if (obligation.effectiveTo) lines.push(`Effective to: ${obligation.effectiveTo}`);
  return lines.join('\n\n');
}

function obligationSourceReferences(obligation) {
  const citations = obligation.sourceCitations || obligation.source_references || [];
  if (Array.isArray(citations)) return JSON.stringify(citations);
  if (typeof citations === 'string') {
    try { return JSON.parse(citations) && JSON.stringify(JSON.parse(citations)); }
    catch { return JSON.stringify([{ url: citations, citation: 'Official source' }]); }
  }
  return JSON.stringify(citations);
}

function stringList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') return JSON.stringify(item);
        return String(item);
      })
      .filter(Boolean);
  }
  if (typeof value === 'string') return value ? [value] : [];
  return [];
}

function firstValue(value) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (Array.isArray(value)) return firstValue(value[0]);
  if (value && typeof value === 'object') return firstValue(value.title || value.name || value.authority || '');
  return '';
}

const DOMAIN_META = {
  businessFormation: 'Business formation',
  tax: 'Tax and finance',
  payrollAndSocialSecurity: 'Payroll and social security',
  employmentAndOhs: 'Employment and OHS',
  dataProtectionAndCyber: 'Data protection and cyber',
  amlAndBeneficialOwnership: 'AML and beneficial ownership',
  accountingAuditAndRecords: 'Accounting, audit and records',
  sectorCustomsEnvironment: 'Sector, customs and environment',
  enforcementAndPenalties: 'Enforcement and penalties',
};

function profileObligations(entry, countryCode) {
  const profile = entry?.profile;
  if (!profile) return [];
  const today = new Date().toISOString().slice(0, 10);
  const obligations = [];
  for (const [moduleKey, label] of Object.entries(DOMAIN_META)) {
    const domain = profile[moduleKey];
    if (!domain || typeof domain !== 'object') continue;
    const items = stringList(domain.requirements).length
      ? stringList(domain.requirements)
      : stringList(domain.obligations);
    if (!items.length) continue;
    const authority = firstValue(domain.authority) || firstValue(domain.authorities) || '';
    const legalInstrument = firstValue(domain.primaryLaw)
      || stringList(domain.framework).join('; ')
      || stringList(domain.mechanisms).join('; ')
      || '';
    const citations = stringList(domain.sourceUrls).map((url) => ({ url, citation: url }));
    const status = domain.status || profile.coverageStatus || 'research';
    items.slice(0, 20).forEach((text, index) => {
      obligations.push({
        category: moduleKey,
        id: `${countryCode}-${moduleKey}-${index + 1}`,
        title: text.length > 240 ? `${text.slice(0, 237)}...` : text,
        description: formatObligation({
          authority,
          applicability: `Applies to businesses in ${profile.name || countryCode}.`,
          requiredAction: text,
          legalInstrument,
          deadline: 'Confirm the current filing calendar with the responsible authority before acting.',
        }),
        effectiveFrom: today,
        effectiveTo: null,
        sourceCitations: citations,
        publicationStatus: 'research',
        status,
      });
    });
  }
  return obligations;
}

export async function ensureCompanyObligations(companyId, countryCode, userId) {
  const existing = await db.oneOrNone(
    'SELECT COUNT(*)::int AS count FROM compliance_obligations WHERE company_id = $1',
    [companyId]
  );
  if (existing && Number(existing.count || 0) > 0) return { seeded: 0 };

  const code = String(countryCode || '').toUpperCase();
  let obligations = [];
  if (code === 'ZA') {
    obligations = getSouthAfricaObligations();
  } else {
    const entry = await getCountryProfile(code);
    obligations = entry?.profile?.obligations?.length
      ? entry.profile.obligations
      : profileObligations(entry, code);
  }
  if (!obligations.length) return { seeded: 0 };

  const now = new Date().toISOString().slice(0, 10);
  for (const obligation of obligations) {
    const effectiveFrom = obligation.effectiveFrom || now;
    await db.none(
      `INSERT INTO compliance_obligations
        (id, company_id, country_code, module_key, obligation_code, title, description,
         cadence, effective_from, effective_to, source_references, verification_status,
         is_active, created_by_user_id, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'ad-hoc',$8,$9,$10,$11,1,$12,$13,$13)`,
      [
        randomUUID(),
        companyId,
        code,
        obligation.category || 'other',
        obligation.id,
        obligation.title,
        formatObligation(obligation),
        effectiveFrom,
        obligation.effectiveTo || null,
        obligationSourceReferences(obligation),
        obligation.publicationStatus === 'production-verified'
          ? 'production-verified'
          : obligation.publicationStatus === 'legally-reviewed'
            ? 'legally-reviewed'
            : 'research',
        userId || null,
        now,
      ]
    );
  }
  return { seeded: obligations.length };
}

export async function getDashboardMetrics(companyId) {
  const company = await getCompany(companyId);
  if (!company) return { ...FALLBACK_DASHBOARD };

  await ensureTasks(companyId);
  const obligations = await getObligations(companyId);
  const tasks = await getTasks(companyId);
  if (!tasks.length) return { ...FALLBACK_DASHBOARD };

  const obligationById = new Map(obligations.map((obligation) => [obligation.id, obligation]));
  const completed = tasks.filter(isCompleted).length;
  const pending = tasks.length - completed;
  const overdueTasks = tasks.filter((task) => !isCompleted(task) && task.due_date && task.due_date < todayISO());
  const overdue = overdueTasks.length;
  const dueThisMonth = tasks.filter(
    (task) => !isCompleted(task) && task.due_date && task.due_date >= todayISO() && task.due_date <= endOfMonthISO()
  ).length;
  const score = Math.round((completed / tasks.length) * 100);
    const history = db.all(
      'SELECT score, captured_at FROM compliance_score_history WHERE company_id = $1 ORDER BY captured_at DESC, id DESC LIMIT 12',
      [companyId]
    );
    const scoreTrend = history.length
      ? history.slice().reverse().map((row) => ({ month: String(row.captured_at).slice(0, 7), score: row.score }))
      : [{ month: new Date().toISOString().slice(0, 7), score }];
    const rawModuleHealth = {};

  for (const obligation of obligations) {
    const moduleTasks = tasks.filter((task) => task.obligation_id === obligation.id);
    if (!moduleTasks.length) continue;
    const moduleCompleted = moduleTasks.filter(isCompleted).length;
    const key = normalizeModuleKey(obligation.module_key);
    rawModuleHealth[key] = Math.round((moduleCompleted / moduleTasks.length) * 100);
  }

  const moduleHealth = {};
  for (const [key, value] of Object.entries(rawModuleHealth)) {
    moduleHealth[key] = value;
    if (key === 'tax_engine') moduleHealth['tax-engine'] = value;
    if (key === 'bbbee') moduleHealth['bbee'] = value;
  }

  const upcomingDeadlines = tasks
    .filter((task) => !isCompleted(task) && task.due_date && task.due_date >= todayISO() && task.due_date <= daysAheadISO(30))
    .map((task) => toTaskDto(task, obligationById.get(task.obligation_id) || null));

  const overdueItems = overdueTasks.map((task) => toTaskDto(task, obligationById.get(task.obligation_id) || null));

  return {
    complianceScore: score,
    complianceTrend: 0,
    previousScore: 0,
    pendingFilings: pending,
    pendingTrend: 0,
    dueThisMonth,
    actionRequired: overdue > 0,
    allUpToDate: completed,
    upToDateTrend: 0,
    overdue,
    total: tasks.length,
        scoreTrend,
        moduleHealth,
    upcomingDeadlines,
    overdueItems,
    maturityLevel: score >= 80 ? 4 : score >= 50 ? 3 : score >= 20 ? 2 : 1,
  };
}

export async function getModuleRequirements(companyId, module) {
  const canonical = canonicalModuleKey(module);
  await ensureTasks(companyId);
  const obligations = (await getObligations(companyId))
    .filter((obligation) => canonicalModuleKey(obligation.module_key) === canonical);
  const tasks = await getTasks(companyId);
  if (!obligations.length) {
    return { module, requirements: [], summary: { ...FALLBACK_MODULE_SUMMARY } };
  }

  const requirements = obligations.map((obligation) => {
    const obligationTasks = tasks.filter((task) => task.obligation_id === obligation.id);
    return toRequirement(obligation, obligationTasks);
  });

  const allTasks = obligations.flatMap((obligation) =>
    tasks.filter((task) => task.obligation_id === obligation.id)
  );
  const completed = allTasks.filter(isCompleted).length;
  const overdue = allTasks.filter(
    (task) => !isCompleted(task) && task.due_date && task.due_date < todayISO()
  ).length;
  const atRisk = allTasks.filter(
    (task) => !isCompleted(task) && task.due_date && task.due_date < daysAgoISO(7)
  ).length;

  return {
    module,
    requirements,
    summary: {
      total: allTasks.length || requirements.length,
      completed,
      pending: allTasks.length - completed,
      overdue,
      atRisk,
    },
  };
}

export async function getRequirementDetail(id, companyId) {
  const row = await getRequirementRow(id, companyId);
  if (!row) return null;
  if (row.type === 'task') {
    return toTaskDto(row.task, row.obligation);
  }
  const completed = row.tasks.filter(isCompleted).length;
  return toRequirement(row.obligation, row.tasks);
}

export async function updateStatus(id, data, userId) {
  const user = await db.oneOrNone('SELECT company_id FROM users WHERE id = $1', [userId]);
  if (!user) return null;

  const row = await getRequirementRow(id, user.company_id);
  if (!row) return null;

  if (row.type === 'task') {
    return updateTask(row.task, data, userId);
  }

  // The request identifies an obligation rather than a task: create the first task if needed,
  // then keep all tasks for that obligation in sync.
  const existing = row.tasks || [];
  if (!existing.length) {
    const now = new Date().toISOString();
    const taskId = randomUUID();
    await db.run(
      `INSERT INTO compliance_tasks
        (id, company_id, obligation_id, title, description, due_date, status, priority, evidence, created_by_user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'medium', '', $8, $9, $9)`,
      [
        taskId,
        user.company_id,
        row.obligation.id,
        row.obligation.title,
        row.obligation.description || '',
        row.obligation.effective_from || row.obligation.effective_to || todayISO(),
        coerceStatus(data.status),
        userId,
        now,
      ]
    );
    const task = await db.one('SELECT * FROM compliance_tasks WHERE id = $1', [taskId]);
    return toTaskDto(task, row.obligation);
  }

  const updatedTasks = [];
  for (const task of existing) {
    updatedTasks.push(toTaskDto(await updateTask(task, data, userId), row.obligation));
  }
  return toRequirement(row.obligation, updatedTasks);
}

export async function recalculateScore(companyId) {
  const metrics = await getDashboardMetrics(companyId);
  if (metrics.total) {
    await db.none(
      'INSERT INTO compliance_score_history (company_id, score, captured_at) VALUES ($1, $2, $3)',
      [companyId, metrics.complianceScore, new Date().toISOString()]
    );
  }
  return metrics;
}

export async function getCalendar(companyId, fromISO, toISO) {
  await ensureTasks(companyId);
  const obligations = await getObligations(companyId);
  const byId = new Map(obligations.map((o) => [o.id, o]));
  const tasks = (await getTasks(companyId)).filter(
    (t) => t.due_date && t.due_date >= fromISO && t.due_date <= toISO
  );
  return tasks.map((task) => {
    const obligation = byId.get(task.obligation_id) || null;
    return {
      ...toTaskDto(task, obligation),
      periodKey: task.period_key || null,
      ruleBacked: Boolean(obligation?.deadline_rule),
      verificationStatus: obligation?.verification_status || 'unverified',
      sourceReferences: obligation ? parseJson(obligation.source_references) : [],
    };
  });
}

export default {
  getCalendar,
  getDashboardMetrics,
  getModuleRequirements,
  getRequirementDetail,
  updateStatus,
  recalculateScore,
  ensureCompanyObligations,
};