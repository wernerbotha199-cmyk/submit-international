import { Router } from 'express';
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

router.get('/', async (req, res, next) => {
  try {
    const companyId = companyOf(req);
    await notificationService.scanDeadlines(companyId);
    res.json(notificationService.listNotifications(companyId));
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
