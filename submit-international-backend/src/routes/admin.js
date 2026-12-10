// Administration: user management, audit trail, platform overview.
// Platform super admins (users.is_super_admin = 1) see and manage every company;
// company admins (role 'admin') manage only the users of their own company.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { Router } from 'express';
import bcryptjs from 'bcryptjs';
import db from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { log as audit } from '../services/auditService.js';
import { publish, clientCount } from '../services/realtime.js';
import { aiStatus } from '../services/aiProvider.js';
import { countryRuntimeSummary } from '../services/deadlineRules.js';
import { africanJurisdictions } from '../data/africa-catalogue.js';

const router = Router();
const ROLES = ['admin', 'compliance_officer', 'viewer'];
const USER_COLUMNS = `u.id, u.email, u.first_name, u.last_name, u.role, u.company_id, u.company_name,
  u.is_active, u.is_super_admin, u.preferred_country_code, u.preferred_locale, u.last_login_at, u.created_at`;

router.use(requireAuth, (req, _res, next) => {
  if (req.user.isSuperAdmin || req.user.role === 'admin') return next();
  return next(new AppError('Administrator access required', 403));
});

const isSuper = (req) => Boolean(req.user.isSuperAdmin);
const handle = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (error) { next(error); } };
const limitOffset = (req, max = 100) => ({
  limit: Math.max(1, Math.min(Number(req.query.limit) || 20, max)),
  offset: Math.max(0, Number(req.query.offset) || 0),
});
const shapeUser = (u) => ({
  id: u.id,
  email: u.email,
  name: `${u.first_name || ''} ${u.last_name || ''}`.trim(),
  role: u.role,
  companyId: u.company_id,
  companyName: u.company_name,
  is_active: Boolean(u.is_active),
  isSuperAdmin: Boolean(u.is_super_admin),
  country: u.preferred_country_code,
  locale: u.preferred_locale,
  lastLoginAt: u.last_login_at,
  created_at: u.created_at,
});

function count(sql, params = []) {
  return db.sqlite.prepare(sql).get(...params)?.n ?? 0;
}

router.get('/stats', handle(async (req, res) => {
  const superView = isSuper(req);
  const companyFilter = superView ? '' : ' WHERE company_id = ?';
  const p = superView ? [] : [req.user.companyId];
  const today = new Date().toISOString().slice(0, 10);
  const dbFile = db.sqlite?.name;
  let dbSizeBytes = null;
  try { if (dbFile) dbSizeBytes = fs.statSync(dbFile).size; } catch { /* in-memory or missing */ }
  const coverage = africanJurisdictions.map((c) => countryRuntimeSummary(c.code));
  const ai = await aiStatus().catch(() => ({ configured: false }));
  res.json({
    scope: superView ? 'platform' : 'company',
    users: count(`SELECT COUNT(*) n FROM users${companyFilter}`, p),
    activeUsers: count(`SELECT COUNT(*) n FROM users${companyFilter ? `${companyFilter} AND is_active = 1` : ' WHERE is_active = 1'}`, p),
    companies: superView ? count('SELECT COUNT(*) n FROM companies') : 1,
    openTasks: count(`SELECT COUNT(*) n FROM compliance_tasks WHERE status IN ('open','in_progress','blocked')${superView ? '' : ' AND company_id = ?'}`, p),
    overdueTasks: count(`SELECT COUNT(*) n FROM compliance_tasks WHERE status IN ('open','in_progress','blocked') AND due_date < ?${superView ? '' : ' AND company_id = ?'}`, [today, ...p]),
    documents: count(`SELECT COUNT(*) n FROM documents${companyFilter}`, p),
    unreadNotifications: count(`SELECT COUNT(*) n FROM notifications WHERE is_read = 0${superView ? '' : ' AND company_id = ?'}`, p),
    auditEntries: superView
      ? count('SELECT COUNT(*) n FROM audit_events')
      : count('SELECT COUNT(*) n FROM audit_events a JOIN users u ON u.id = a.actor_user_id WHERE u.company_id = ?', p),
    system: superView ? {
      database: { connected: true, engine: 'SQLite (WAL)', sizeBytes: dbSizeBytes },
      realtimeClients: clientCount(),
      ai: { provider: ai.provider || 'local', configured: Boolean(ai.configured), model: ai.model || null },
      deadlineEngines: { live: coverage.filter((c) => c.deadlineEngine === 'live').length, total: coverage.length, rules: coverage.reduce((s, c) => s + c.ruleCount, 0) },
      uptimeSeconds: Math.round(process.uptime()),
      nodeVersion: process.version,
    } : null,
  });
}));

router.get('/users', handle(async (req, res) => {
  const { limit, offset } = limitOffset(req);
  const search = String(req.query.search || '').trim().toLowerCase();
  const where = [];
  const params = [];
  if (!isSuper(req)) { where.push('u.company_id = ?'); params.push(req.user.companyId); }
  if (search) {
    where.push("(LOWER(u.email) LIKE ? OR LOWER(u.first_name || ' ' || u.last_name) LIKE ? OR LOWER(u.company_name) LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = count(`SELECT COUNT(*) n FROM users u ${clause}`, params);
  const rows = db.sqlite.prepare(`SELECT ${USER_COLUMNS} FROM users u ${clause} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  res.json({ users: rows.map(shapeUser), total });
}));

router.post('/users', handle(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const name = String(req.body?.name || '').trim();
  const role = ROLES.includes(req.body?.role) ? req.body.role : 'viewer';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new AppError('Enter a valid email address', 400);
  if (!name || name.length > 160) throw new AppError('Enter the user\'s full name', 400);
  let password = typeof req.body?.password === 'string' ? req.body.password : '';
  const generated = !password;
  if (generated) password = `${crypto.randomBytes(9).toString('base64url')}A1!`;
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new AppError('Password must be at least 8 characters with an uppercase letter and a number', 400);
  }
  const companyId = isSuper(req) && req.body?.companyId ? String(req.body.companyId) : req.user.companyId;
  const company = companyId ? await db.oneOrNone('SELECT id, name, country_code FROM companies WHERE id = $1', [companyId]) : null;
  if (!company) throw new AppError('Company not found', 404);
  const [firstName, ...rest] = name.split(/\s+/);
  try {
    const created = await db.one(
      `INSERT INTO users (email, password_hash, first_name, last_name, company_name, role, company_id,
         preferred_country_code, preferred_locale, onboarding_complete)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'en-ZA',1) RETURNING id`,
      [email, await bcryptjs.hash(password, 12), firstName, rest.join(' ') || firstName, company.name, role, company.id, company.country_code]
    );
    await audit({ userId: req.user.userId, action: 'create', entityType: 'user', entityId: created.id, newValue: { email, role, companyId: company.id } });
    publish({ type: 'admin.users.changed', scope: 'admin' });
    res.status(201).json({ success: true, id: created.id, temporaryPassword: generated ? password : undefined });
  } catch (error) {
    if (String(error.code || '').includes('SQLITE_CONSTRAINT')) throw new AppError('A user with that email already exists', 409);
    throw error;
  }
}));

router.put('/users/:id', handle(async (req, res) => {
  const target = await db.oneOrNone('SELECT id, email, company_id, is_super_admin FROM users WHERE id = $1', [req.params.id]);
  if (!target || (!isSuper(req) && target.company_id !== req.user.companyId)) throw new AppError('User not found', 404);
  const self = target.id === req.user.userId;
  const changes = {};
  if (req.body?.role !== undefined) {
    if (!ROLES.includes(req.body.role)) throw new AppError('Unknown role', 400);
    if (self && req.body.role !== 'admin' && !isSuper(req)) throw new AppError('You cannot remove your own admin role', 400);
    changes.role = req.body.role;
  }
  if (req.body?.is_active !== undefined) {
    if (self && !req.body.is_active) throw new AppError('You cannot deactivate your own account', 400);
    if (target.is_super_admin && !isSuper(req)) throw new AppError('Only a platform administrator can change this account', 403);
    changes.is_active = req.body.is_active ? 1 : 0;
  }
  if (req.body?.isSuperAdmin !== undefined) {
    if (!isSuper(req)) throw new AppError('Platform administrator access required', 403);
    if (self && !req.body.isSuperAdmin) throw new AppError('You cannot remove your own platform administrator access', 400);
    changes.is_super_admin = req.body.isSuperAdmin ? 1 : 0;
  }
  const keys = Object.keys(changes);
  if (!keys.length) throw new AppError('Nothing to update', 400);
  db.sqlite.prepare(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = ? WHERE id = ?`)
    .run(...keys.map((k) => changes[k]), new Date().toISOString(), target.id);
  await audit({ userId: req.user.userId, action: 'update', entityType: 'user', entityId: target.id, newValue: changes });
  publish({ type: 'admin.users.changed', scope: 'admin' });
  publish({ type: 'account.changed', scope: 'user', userId: target.id, data: changes });
  res.json({ success: true });
}));

router.get('/companies', handle(async (req, res) => {
  if (!isSuper(req)) throw new AppError('Platform administrator access required', 403);
  const rows = db.sqlite.prepare(`SELECT c.id, c.name, c.country_code, c.created_at,
      (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS users,
      (SELECT COUNT(*) FROM compliance_tasks t WHERE t.company_id = c.id AND t.status IN ('open','in_progress','blocked')) AS open_tasks
    FROM companies c ORDER BY c.created_at DESC LIMIT 500`).all();
  res.json({ companies: rows });
}));

router.get('/audit-log', handle(async (req, res) => {
  const { limit, offset } = limitOffset(req, 200);
  const join = 'FROM audit_events a LEFT JOIN users u ON u.id = a.actor_user_id';
  const where = isSuper(req) ? '' : 'WHERE u.company_id = ?';
  const params = isSuper(req) ? [] : [req.user.companyId];
  const total = count(`SELECT COUNT(*) n ${join} ${where}`, params);
  const rows = db.sqlite.prepare(`SELECT a.id, a.actor_user_id, a.action, a.resource_type, a.resource_id, a.jurisdiction_code,
      a.details, a.occurred_at, u.email, u.first_name, u.last_name
    ${join} ${where} ORDER BY a.occurred_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  res.json({
    total,
    entries: rows.map((r) => {
      let details = null;
      try { details = JSON.parse(r.details); } catch { details = r.details; }
      return {
        id: r.id, action: r.action, resource_type: r.resource_type, resource_id: r.resource_id,
        jurisdiction: r.jurisdiction_code, details, created_at: r.occurred_at,
        user_id: r.actor_user_id, user_name: r.email ? `${r.first_name || ''} ${r.last_name || ''}`.trim() || r.email : null, user_email: r.email,
      };
    }),
  });
}));

export default router;
