import { Router } from 'express';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { unavailable } from '../middleware/unavailable.js';

const router = Router();
router.use(requireAuth, requireOnboardingComplete, unavailable('Administration module'));
export default router;
