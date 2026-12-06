import { Router } from 'express';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { unavailable } from '../middleware/unavailable.js';

const router = Router();

// No legacy compliance data service is currently configured. Fail explicitly
// instead of returning empty/demo values that could be mistaken for real status.
router.use(requireAuth, requireOnboardingComplete);
router.use(unavailable('The compliance workspace'));

export default router;
