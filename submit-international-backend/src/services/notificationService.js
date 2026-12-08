import db from '../config/database.js';
import { ensureTasks } from './complianceService.js';

const DUE_SOON_DAYS = 7;
const todayISO = () => new Date().toISOString().slice(0, 10);
const daysAheadISO = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

// Create deadline alerts for open tasks. Idempotent: one alert per task per kind (dedupe_key).
export async function scanDeadlines(companyId) {
  await ensureTasks(companyId);
  const today = todayISO();
  const tasks = db.all(
    `SELECT id, title, due_date FROM compliance_tasks
      WHERE company_id = $1 AND due_date IS NOT NULL
        AND status NOT IN ('completed','waived') AND due_date <= $2`,
    [companyId, daysAheadISO(DUE_SOON_DAYS)]
  );
  let created = 0;
  for (const task of tasks) {
    const overdue = task.due_date < today;
    const days = daysBetween(today, task.due_date);
    const kind = overdue ? 'overdue' : 'due_soon';
    const result = db.run(
      `INSERT OR IGNORE INTO notifications (company_id, task_id, kind, severity, title, message, dedupe_key)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        companyId, task.id, kind, overdue ? 'critical' : 'high',
        overdue ? `Overdue: ${task.title}` : `Due ${days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`}: ${task.title}`,
        overdue ? `This obligation was due on ${task.due_date}.` : `This obligation is due on ${task.due_date}.`,
        `${task.id}:${kind}`,
      ]
    );
    created += result.changes || 0;
  }
  return created;
}

export function listNotifications(companyId) {
  const rows = db.all(
    'SELECT * FROM notifications WHERE company_id = $1 ORDER BY is_read ASC, created_at DESC LIMIT 100',
    [companyId]
  ).map((row) => ({ ...row, is_read: Boolean(row.is_read) }));
  return { notifications: rows, unreadCount: rows.filter((row) => !row.is_read).length };
}

export function markRead(companyId, id) {
  return db.run('UPDATE notifications SET is_read = 1 WHERE id = $1 AND company_id = $2', [id, companyId]).changes > 0;
}

export function markAllRead(companyId) {
  return db.run('UPDATE notifications SET is_read = 1 WHERE company_id = $1 AND is_read = 0', [companyId]).changes;
}

export default { scanDeadlines, listNotifications, markRead, markAllRead };
