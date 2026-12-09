// Realtime updates over Server-Sent Events. Each signed-in browser keeps one
// EventSource open on /api/events; the server pushes small "something changed"
// events and the client refetches what it shows. Events are scoped so a user only
// receives events for their own company (super admins also receive admin events).
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt.js';

const clients = new Set();
let nextId = 1;

function canReceive(client, event) {
  if (event.scope === 'admin') return client.isSuperAdmin;
  if (event.scope === 'user') return client.userId === event.userId;
  if (event.scope === 'company') return Boolean(event.companyId) && client.companyId === event.companyId;
  return true; // 'all'
}

export function publish({ type, scope = 'company', companyId = null, userId = null, data = {} }) {
  const event = { id: nextId++, type, scope, companyId, userId, data, at: new Date().toISOString() };
  const payload = `id: ${event.id}\nevent: update\ndata: ${JSON.stringify({ type, data, at: event.at })}\n\n`;
  for (const client of clients) {
    if (!canReceive(client, event)) continue;
    try { client.res.write(payload); } catch { clients.delete(client); }
  }
  return event;
}

export function clientCount() {
  return clients.size;
}

// GET /api/events?token=... (EventSource cannot send an Authorization header).
export function eventStream(req, res) {
  let claims;
  try {
    const token = String(req.query.token || req.headers.authorization?.replace('Bearer ', '') || '');
    claims = jwt.verify(token, getJwtSecret());
  } catch {
    return res.status(401).json({ error: { status: 401, message: 'Invalid or expired token' } });
  }
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders?.();
  res.write('retry: 5000\n\n');
  res.write(`event: ready\ndata: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);
  const client = {
    res,
    userId: claims.userId,
    companyId: claims.companyId || null,
    isSuperAdmin: Boolean(claims.isSuperAdmin),
  };
  clients.add(client);
  const heartbeat = setInterval(() => { try { res.write(': ping\n\n'); } catch { /* closed */ } }, 25000);
  req.on('close', () => { clearInterval(heartbeat); clients.delete(client); });
  return undefined;
}

// After any successful write under /api, tell the user's company that data changed.
const SKIP = /^\/api\/(auth|ai|ai-settings|events|i18n)(\/|$)/;
export function publishWrites(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) || SKIP.test(req.originalUrl)) return next();
  res.on('finish', () => {
    if (res.statusCode >= 400 || !req.user) return;
    const resource = req.originalUrl.split('?')[0].split('/')[2] || 'data';
    publish({ type: `${resource}.changed`, scope: 'company', companyId: req.user.companyId, data: { method: req.method, path: req.originalUrl.split('?')[0] } });
    if (resource === 'admin') publish({ type: 'admin.changed', scope: 'admin', data: { path: req.originalUrl.split('?')[0] } });
  });
  return next();
}
