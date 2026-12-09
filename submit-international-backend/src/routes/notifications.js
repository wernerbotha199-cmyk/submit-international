import { Router } from 'express';
import db from '../config/database.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import * as notificationService from '../services/notificationService.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete);

const companyOf = (req) => {
  const companyId = req.user.companyId || req.user.company_id;
  if (!companyId) throw new AppError('No company assigned to user', 400);
  return companyId;
};

const DEFAULT_PREFERENCES = {
  in_app_enabled: true,
  email_enabled: true,
  whatsapp_enabled: false,
  deadline_3d: true,
  deadline_7d: true,
  deadline_overdue: true,
  score_change: true,
  score_weekly: false,
  penalty_risk: true,
  regulation_update: true,
  filing_confirm: true,
  audit_summary: false,
  quiet_hours_from: '20:00',
  quiet_hours_to: '07:00',
};
const PHONE = /^\+?[0-9][0-9 ()-]{6,19}$/;

router.get('/', async (req, res, next) => {
  try {
    const companyId = companyOf(req);
    await notificationService.scanDeadlines(companyId);
    res.json(notificationService.listNotifications(companyId));
  } catch (error) { next(error); }
});

// Delivery channels. In-app alerts always work; email/WhatsApp need gateway credentials
// supplied through the environment, which the desktop build does not ship.
router.get('/status', (_req, res) => {
  const env = process.env;
  res.json({
    inApp: { configured: true },
    email: { configured: Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) },
    whatsapp: { configured: Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) },
  });
});

function readPreferences(userId) {
  const row = db.oneOrNone('SELECT * FROM notification_preferences WHERE user_id = $1', [userId]);
  let stored = {};
  try { stored = row ? JSON.parse(row.preferences || '{}') : {}; } catch { stored = {}; }
  return { row, preferences: { ...DEFAULT_PREFERENCES, ...stored } };
}

function writePreferences(req, patch) {
  const userId = req.user.userId;
  const { row, preferences } = readPreferences(userId);
  const next = {
    preferences: JSON.stringify({ ...preferences, ...(patch.preferences || {}) }),
    phone: patch.phoneNumber !== undefined ? patch.phoneNumber : row?.phone_number ?? null,
    whatsapp: patch.whatsappNumber !== undefined ? patch.whatsappNumber : row?.whatsapp_number ?? null,
  };
  db.run(`INSERT INTO notification_preferences (user_id, company_id, preferences, phone_number, whatsapp_number, updated_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    ON CONFLICT(user_id) DO UPDATE SET company_id = excluded.company_id, preferences = excluded.preferences,
      phone_number = excluded.phone_number, whatsapp_number = excluded.whatsapp_number, updated_at = excluded.updated_at`,
  [userId, companyOf(req), next.preferences, next.phone, next.whatsapp]);
  return readPreferences(userId);
}

router.get('/preferences', (req, res, next) => {
  try {
    const { row, preferences } = readPreferences(req.user.userId);
    res.json({ preferences, phoneNumber: row?.phone_number || '', whatsappNumber: row?.whatsapp_number || '' });
  } catch (error) { next(error); }
});

router.put('/preferences', (req, res, next) => {
  try {
    const body = req.body || {};
    const clean = {};
    for (const [key, value] of Object.entries(body)) {
      if (!(key in DEFAULT_PREFERENCES)) continue;
      if (key.startsWith('quiet_hours_')) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(value))) throw new AppError('Quiet hours must be HH:MM', 400);
        clean[key] = String(value);
      } else {
        clean[key] = Boolean(value);
      }
    }
    const { row, preferences } = writePreferences(req, { preferences: clean });
    res.json({ success: true, preferences, phoneNumber: row?.phone_number || '', whatsappNumber: row?.whatsapp_number || '' });
  } catch (error) { next(error); }
});

router.put('/phone', (req, res, next) => {
  try {
    const normalise = (value, label) => {
      if (value === undefined) return undefined;
      const text = String(value || '').trim();
      if (!text) return null;
      if (!PHONE.test(text)) throw new AppError(`${label} must be a phone number in international format, e.g. +27 82 123 4567`, 400);
      return text;
    };
    const { row } = writePreferences(req, {
      phoneNumber: normalise(req.body?.phoneNumber, 'Phone number'),
      whatsappNumber: normalise(req.body?.whatsappNumber, 'WhatsApp number'),
    });
    res.json({ success: true, phoneNumber: row?.phone_number || '', whatsappNumber: row?.whatsapp_number || '' });
  } catch (error) { next(error); }
});

router.put('/read-all', (req, res, next) => {
  try {
    res.json({ success: true, updated: notificationService.markAllRead(companyOf(req)) });
  } catch (error) { next(error); }
});

router.put('/:id/read', (req, res, next) => {
  try {
    if (!notificationService.markRead(companyOf(req), req.params.id)) throw new AppError('Notification not found', 404);
    res.json({ success: true });
  } catch (error) { next(error); }
});

export default router;
