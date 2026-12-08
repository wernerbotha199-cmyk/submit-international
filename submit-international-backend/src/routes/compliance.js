import { Router } from 'express';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import * as controller from '../controllers/complianceController.js';

const router = Router();

router.use(requireAuth, requireOnboardingComplete);

router.get('/dashboard', controller.getDashboard);
router.get('/report/generate', controller.generateReport);
router.get('/requirement/:id', controller.getRequirement);
router.post('/resolve-all', controller.resolveAll);
router.put('/:id', controller.updateComplianceStatus);
router.post('/:id/documents', controller.uploadDocument);
router.get('/:module', controller.getComplianceByModule);

export default router;