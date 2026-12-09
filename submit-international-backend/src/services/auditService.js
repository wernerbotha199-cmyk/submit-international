import db from '../config/database.js';

function jurisdictionCode(value) {
  if (value) return String(value).slice(0, 2).toUpperCase();
  return null;
}

export async function log({
  userId = null,
  companyId = null,
  action,
  entityType,
  entityId = null,
  newValue = {},
  req = null,
  jurisdictionCode: code,
} = {}) {
  await db.none(
    `INSERT INTO audit_events
      (actor_user_id, action, resource_type, resource_id, jurisdiction_code, details, occurred_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [
      userId,
      action,
      entityType,
      // audit_events.resource_id is NOT NULL: fall back to the company, then the actor.
      String(entityId ?? companyId ?? userId ?? 'system'),
      jurisdictionCode(code || req?.jurisdictionCode || req?.user?.preferredCountryCode),
      JSON.stringify(newValue || {}),
      new Date().toISOString(),
    ]
  );
  return { companyId, action, entityType, entityId };
}

export async function listAuditEvents(limit = 100) {
  return db.all(
    'SELECT * FROM audit_events ORDER BY occurred_at DESC LIMIT $1',
    [Math.max(1, Math.min(Number(limit) || 100, 1000))]
  );
}

export default { log, listAuditEvents };