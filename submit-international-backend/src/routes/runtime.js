import { Router } from 'express';
import db from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';

const router = Router();
const actor = (req) => String(req.user?.id || req.user?.userId || 'unknown');
async function assertCompanyAccess(companyId, userId) {
  const company = await db.oneOrNone('SELECT id, country_code FROM companies WHERE id=$1 AND owner_user_id=$2', [companyId, userId]);
  if (!company) throw new AppError('Company not found or access denied', 404);
  return company;
}
router.use(requireAuth, requireOnboardingComplete);

router.get('/companies/:companyId/obligations', async (req, res, next) => {
  try {
    await assertCompanyAccess(req.params.companyId, actor(req));
    const rows = await db.any(`SELECT id, country_code AS "countryCode", module_key AS "moduleKey", obligation_code AS "obligationCode",
      title, description, cadence, effective_from AS "effectiveFrom", effective_to AS "effectiveTo",
      source_references AS "sourceReferences", verification_status AS "verificationStatus", is_active AS "isActive",
      created_at AS "createdAt" FROM compliance_obligations WHERE company_id=$1 ORDER BY module_key,title`, [req.params.companyId]);
    return res.json({ success: true, data: rows });
  } catch (error) { return next(error); }
});
router.post('/companies/:companyId/obligations', async (req, res, next) => {
  try {
    const company = await assertCompanyAccess(req.params.companyId, actor(req));
    const { moduleKey, obligationCode, title, description = null, cadence = 'ad-hoc', effectiveFrom = null, effectiveTo = null, sourceReferences = [], verificationStatus = 'unverified' } = req.body || {};
    if (!moduleKey || !obligationCode || !title) throw new AppError('moduleKey, obligationCode and title are required', 400);
    if (!['daily','weekly','monthly','quarterly','annual','ad-hoc'].includes(cadence)) throw new AppError('Unsupported cadence', 400);
    if (!['unverified','research','legally-reviewed','production-verified'].includes(verificationStatus)) throw new AppError('Invalid verificationStatus', 400);
    const row = await db.one(`INSERT INTO compliance_obligations
      (company_id,country_code,module_key,obligation_code,title,description,cadence,effective_from,effective_to,source_references,verification_status,created_by_user_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING id,company_id AS "companyId",country_code AS "countryCode",module_key AS "moduleKey",obligation_code AS "obligationCode",
      title,description,cadence,effective_from AS "effectiveFrom",effective_to AS "effectiveTo",source_references AS "sourceReferences",
      verification_status AS "verificationStatus",is_active AS "isActive"`,
      [company.id,company.country_code,String(moduleKey),String(obligationCode),String(title),description,cadence,effectiveFrom,effectiveTo,JSON.stringify(sourceReferences),verificationStatus,actor(req)]);
    await db.none('INSERT INTO audit_events (actor_user_id,action,resource_type,resource_id,jurisdiction_code,details) VALUES ($1,$2,$3,$4,$5,$6)',
      [actor(req),'obligation.created','compliance_obligation',row.id,company.country_code,{ obligationCode }]);
    return res.status(201).json({ success: true, data: row });
  } catch (error) { return next(error); }
});
router.get('/companies/:companyId/tasks', async (req, res, next) => {
  try {
    await assertCompanyAccess(req.params.companyId, actor(req));
    const rows = await db.any(`SELECT t.id,t.obligation_id AS "obligationId",o.title AS "obligationTitle",t.title,t.description,
      t.due_date AS "dueDate",t.status,t.priority,t.assigned_user_id AS "assignedUserId",t.completed_at AS "completedAt",
      t.evidence,t.created_at AS "createdAt",t.updated_at AS "updatedAt"
      FROM compliance_tasks t LEFT JOIN compliance_obligations o ON o.id=t.obligation_id
      WHERE t.company_id=$1 ORDER BY t.due_date NULLS LAST,t.created_at DESC`, [req.params.companyId]);
    return res.json({ success: true, data: rows });
  } catch (error) { return next(error); }
});
router.post('/companies/:companyId/tasks', async (req, res, next) => {
  try {
    await assertCompanyAccess(req.params.companyId, actor(req));
    const { obligationId = null, title, description = null, dueDate = null, priority = 'normal', assignedUserId = null } = req.body || {};
    if (!title || String(title).trim().length < 3) throw new AppError('Task title must contain at least 3 characters', 400);
    if (!['low','normal','high','critical'].includes(priority)) throw new AppError('Invalid task priority', 400);
    if (obligationId) {
      const linked = await db.oneOrNone('SELECT id FROM compliance_obligations WHERE id=$1 AND company_id=$2', [obligationId,req.params.companyId]);
      if (!linked) throw new AppError('Obligation does not belong to this company', 400);
    }
    const row = await db.one(`INSERT INTO compliance_tasks (company_id,obligation_id,title,description,due_date,priority,assigned_user_id,created_by_user_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id,company_id AS "companyId",obligation_id AS "obligationId",title,description,due_date AS "dueDate",status,priority,assigned_user_id AS "assignedUserId",created_at AS "createdAt"`,
      [req.params.companyId,obligationId,String(title).trim(),description,dueDate,priority,assignedUserId,actor(req)]);
    await db.none('INSERT INTO audit_events (actor_user_id,action,resource_type,resource_id,details) VALUES ($1,$2,$3,$4,$5)',
      [actor(req),'task.created','compliance_task',row.id,{ companyId:req.params.companyId,title:row.title }]);
    return res.status(201).json({ success: true, data: row });
  } catch (error) { return next(error); }
});
router.patch('/companies/:companyId/tasks/:taskId', async (req, res, next) => {
  try {
    await assertCompanyAccess(req.params.companyId, actor(req));
    const allowed = ['open','in_progress','blocked','completed','waived'];
        const { status, priority, dueDate, description } = req.body || {};
        if (status && !allowed.includes(status)) throw new AppError('Invalid task status', 400);
        if (priority && !['low','normal','high','critical'].includes(priority)) throw new AppError('Invalid task priority', 400);
        const existing = await db.oneOrNone(
          'SELECT id,status,priority,due_date,description,completed_at FROM compliance_tasks WHERE id=$1 AND company_id=$2',
          [req.params.taskId, req.params.companyId],
        );
        if (!existing) throw new AppError('Task not found', 404);
        const nextStatus = status || existing.status;
        const nextPriority = priority || existing.priority;
        const nextDueDate = dueDate === undefined ? existing.due_date : dueDate;
        const nextDescription = description === undefined ? existing.description : description;
        const nextCompletedAt = nextStatus === 'completed'
          ? new Date().toISOString()
          : status ? null : existing.completed_at;
        const row = await db.one(
          `UPDATE compliance_tasks SET
            status=$3, priority=$4, due_date=$5, description=$6, completed_at=$7, updated_at=NOW()
           WHERE id=$1 AND company_id=$2
           RETURNING id,title,status,priority,due_date AS "dueDate",description,completed_at AS "completedAt",updated_at AS "updatedAt"`,
          [req.params.taskId, req.params.companyId, nextStatus, nextPriority, nextDueDate, nextDescription, nextCompletedAt],
        );
    await db.none('INSERT INTO audit_events (actor_user_id,action,resource_type,resource_id,details) VALUES ($1,$2,$3,$4,$5)',
      [actor(req),'task.updated','compliance_task',row.id,{ status:row.status,priority:row.priority }]);
    return res.json({ success: true, data: row });
  } catch (error) { return next(error); }
});
router.get('/companies/:companyId/dashboard', async (req, res, next) => {
  try {
    await assertCompanyAccess(req.params.companyId, actor(req));
    const counts = await db.one(`SELECT COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status='completed')::int AS completed,
      COUNT(*) FILTER (WHERE status='open' AND due_date < CURRENT_DATE)::int AS overdue,
      COUNT(*) FILTER (WHERE status IN ('open','in_progress','blocked') AND due_date BETWEEN CURRENT_DATE AND CURRENT_DATE+30)::int AS due_next_30_days
      FROM compliance_tasks WHERE company_id=$1`, [req.params.companyId]);
    return res.json({ success:true,data:{...counts,completionRate:counts.total ? Math.round(counts.completed*100/counts.total) : 0} });
  } catch (error) { return next(error); }
});
router.get('/health', (_req,res) => res.json({ status:'ready',module:'international-runtime-core' }));
export default router;
