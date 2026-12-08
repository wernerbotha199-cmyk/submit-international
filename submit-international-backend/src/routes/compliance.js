import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import * as controller from '../controllers/complianceController.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

router.use(requireAuth, requireOnboardingComplete);

router.get('/dashboard', controller.getDashboard);
router.get('/calendar', controller.getCalendar);
router.get('/report/generate', controller.generateReport);
router.get('/requirement/:id', controller.getRequirement);
router.post('/resolve-all', controller.resolveAll);
router.put('/:id', controller.updateComplianceStatus);
router.post('/:id/documents', upload.single('file'), controller.uploadDocument);
router.get('/:module', controller.getComplianceByModule);

export default router;