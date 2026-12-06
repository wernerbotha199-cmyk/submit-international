import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import db from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';

const router = Router();
function actor(req) { return String(req.user?.id || req.user?.userId || 'unknown'); }
function validateCompany(body) {
  const name = String(body.name || body.companyName || '').trim();
  const countryCode = String(body.countryCode || body.jurisdictionCode || 'ZA').toUpperCase();
  if (name.length < 2 || name.length > 200) throw new AppError('Company name must contain 2–200 characters', 400);
  if (!/^[A-Z]{2}$/.test(countryCode)) throw new AppError('countryCode must be a two-letter ISO country code', 400);
  return { name, countryCode, registrationNumber: body.registrationNumber ? String(body.registrationNumber).trim() : null,
    entityType: body.entityType ? String(body.entityType).trim() : null, taxReference: body.taxReference ? String(body.taxReference).trim() : null };
}
router.use(requireAuth, requireOnboardingComplete);

router.get('/', async (req, res, next) => {
  try {
    const rows = await db.any(
      'SELECT id, name, country_code AS "countryCode", registration_number AS "registrationNumber", entity_type AS "entityType", tax_reference AS "taxReference", created_at AS "createdAt", updated_at AS "updatedAt" FROM companies WHERE owner_user_id = $1 ORDER BY name',
      [actor(req)],
    );
    return res.json({ success: true, data: rows });
  } catch (error) { return next(error); }
});
router.post('/', async (req, res, next) => {
  try {
    const input = validateCompany(req.body || {});
    const id = randomUUID();
    const row = await db.one(
      `INSERT INTO companies (id, owner_user_id, name, country_code, registration_number, entity_type, tax_reference)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, name, country_code AS "countryCode", registration_number AS "registrationNumber", entity_type AS "entityType", tax_reference AS "taxReference", created_at AS "createdAt", updated_at AS "updatedAt"`,
      [id, actor(req), input.name, input.countryCode, input.registrationNumber, input.entityType, input.taxReference],
    );
    await db.none('INSERT INTO audit_events (actor_user_id, action, resource_type, resource_id, jurisdiction_code, details) VALUES ($1,$2,$3,$4,$5,$6)',
      [actor(req), 'company.created', 'company', id, input.countryCode, { name: input.name }]);
    return res.status(201).json({ success: true, data: row });
  } catch (error) { return next(error); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const row = await db.oneOrNone(
      'SELECT id, name, country_code AS "countryCode", registration_number AS "registrationNumber", entity_type AS "entityType", tax_reference AS "taxReference", created_at AS "createdAt", updated_at AS "updatedAt" FROM companies WHERE id = $1 AND owner_user_id = $2',
      [req.params.id, actor(req)],
    );
    if (!row) throw new AppError('Company not found', 404);
    return res.json({ success: true, data: row });
  } catch (error) { return next(error); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const input = validateCompany(req.body || {});
    const row = await db.oneOrNone(
      `UPDATE companies SET name=$3, country_code=$4, registration_number=$5, entity_type=$6, tax_reference=$7, updated_at=NOW()
       WHERE id=$1 AND owner_user_id=$2
       RETURNING id, name, country_code AS "countryCode", registration_number AS "registrationNumber", entity_type AS "entityType", tax_reference AS "taxReference", created_at AS "createdAt", updated_at AS "updatedAt"`,
      [req.params.id, actor(req), input.name, input.countryCode, input.registrationNumber, input.entityType, input.taxReference],
    );
    if (!row) throw new AppError('Company not found', 404);
    await db.none('INSERT INTO audit_events (actor_user_id, action, resource_type, resource_id, jurisdiction_code, details) VALUES ($1,$2,$3,$4,$5,$6)',
      [actor(req), 'company.updated', 'company', row.id, input.countryCode, { name: input.name }]);
    return res.json({ success: true, data: row });
  } catch (error) { return next(error); }
});
export default router;
