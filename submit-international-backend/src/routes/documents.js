import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import documentService from '../services/documentService.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
router.use(requireAuth, requireOnboardingComplete);

const companyOf = (req) => {
  const companyId = req.user.companyId || req.user.company_id;
  if (!companyId) throw new AppError('No company assigned to user', 400);
  return companyId;
};

router.get('/', async (req, res, next) => {
  try {
    const documents = await documentService.listDocuments(companyOf(req));
    res.json({ documents });
  } catch (error) { next(error); }
});

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No file uploaded', 400);
    const document = await documentService.storeDocument(req.file, {
      companyId: companyOf(req),
      uploadedBy: req.user.userId,
      statusId: req.body.requirementId || null,
      category: req.body.category || 'evidence',
      description: req.body.description,
    });
    res.status(201).json({ document });
  } catch (error) { next(error); }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const found = await documentService.openDocument(req.params.id, companyOf(req));
    if (!found) throw new AppError('Document not found', 404);
    res.download(found.absolutePath, path.basename(found.document.original_name));
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!(await documentService.deleteDocument(req.params.id, companyOf(req)))) throw new AppError('Document not found', 404);
    res.json({ success: true });
  } catch (error) { next(error); }
});

export default router;
