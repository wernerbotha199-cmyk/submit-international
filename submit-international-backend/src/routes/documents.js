import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAuth, requireOnboardingComplete } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import documentService from '../services/documentService.js';
import db from '../config/database.js';
import { generateText } from '../services/aiProvider.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });
router.use(requireAuth, requireOnboardingComplete);

const companyOf = (req) => {
  const companyId = req.user.companyId || req.user.company_id;
  if (!companyId) throw new AppError('No company assigned to user', 400);
  return companyId;
};

// Shape a documents row for the Vault page.
function present(row) {
  let analysis = null;
  try { analysis = row.ai_analysis ? JSON.parse(row.ai_analysis) : null; } catch { analysis = null; }
  return {
    ...row,
    file_size: row.size,
    uploaded_by_name: row.uploaded_by_name || null,
    extraction_status: row.extraction_status || 'pending',
    ai_analysis: analysis,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const rows = await db.all(
      `SELECT d.*, TRIM(COALESCE(u.first_name, '') || ' ' || COALESCE(u.last_name, '')) AS uploaded_by_name
         FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by_user_id
        WHERE d.company_id = $1 ${category ? 'AND d.category = $2' : ''}
        ORDER BY d.created_at DESC`,
      category ? [companyOf(req), category] : [companyOf(req)]
    );
    res.json({ documents: rows.map(present) });
  } catch (error) { next(error); }
});

async function handleUpload(req, res, next) {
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
}

router.post('/', upload.single('file'), handleUpload);
router.post('/upload', upload.single('file'), handleUpload);

router.get('/:id/download', async (req, res, next) => {
  try {
    const found = await documentService.openDocument(req.params.id, companyOf(req));
    if (!found) throw new AppError('Document not found', 404);
    res.download(found.absolutePath, path.basename(found.document.original_name));
  } catch (error) { next(error); }
});

async function extractText(absolutePath, mime, name) {
  const lower = String(name || '').toLowerCase();
  if (mime === 'application/pdf' || lower.endsWith('.pdf')) {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: await fs.readFile(absolutePath) });
    try { return (await parser.getText()).text || ''; } finally { await parser.destroy?.(); }
  }
  if (lower.endsWith('.docx')) {
    const mammoth = (await import('mammoth')).default;
    return (await mammoth.extractRawText({ path: absolutePath })).value || '';
  }
  if (/^text\//.test(mime || '') || /\.(txt|csv|md)$/.test(lower)) return fs.readFile(absolutePath, 'utf8');
  return null;
}

// Extract the document's text and ask Emma-i for a structured summary.
router.post('/:id/analyze', async (req, res) => {
  let docId = null;
  try {
    const companyId = companyOf(req);
    const found = await documentService.openDocument(req.params.id, companyId);
    if (!found) throw new AppError('Document not found', 404);
    docId = found.document.id;
    await db.run("UPDATE documents SET extraction_status = 'processing' WHERE id = $1", [docId]);
    const text = await extractText(found.absolutePath, found.document.mime_type, found.document.original_name).catch(() => null);
    if (text === null || !text.trim()) {
      const status = /^image\//.test(found.document.mime_type || '') ? 'image_ready' : 'unsupported';
      await db.run('UPDATE documents SET extraction_status = $1 WHERE id = $2', [status, docId]);
      return res.status(422).json({ status: 'error', message: 'Text could not be extracted from this file. Analysis works for PDF, DOCX and text files that contain selectable text.' });
    }
    const prompt = `Analyse this compliance document. Use ONLY its text; do not guess values that are not present.
File name: ${found.document.original_name}
Text (truncated):
"""${text.slice(0, 14000)}"""

Respond with ONLY valid JSON in this shape:
{"documentType":"","riskLevel":"low|medium|high","companyName":"","taxRefNumber":"","relevantModules":["tax|payrollAndSocialSecurity|businessFormation|employmentAndOhs|dataProtectionAndCyber|accountingAuditAndRecords|amlAndBeneficialOwnership|enforcementAndPenalties|sectorCustomsEnvironment"],"extractedDates":["YYYY-MM-DD"],"extractedAmounts":[""],"summary":"two or three sentences","recommendations":[""]}`;
    const result = await generateText(prompt);
    const raw = result.text.replace(/```(?:json)?/gi, '');
    let analysis;
    try { analysis = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { analysis = { summary: result.text }; }
    analysis.riskLevel = ['low', 'medium', 'high'].includes(analysis.riskLevel) ? analysis.riskLevel : 'medium';
    for (const key of ['relevantModules', 'extractedDates', 'extractedAmounts', 'recommendations']) {
      analysis[key] = Array.isArray(analysis[key]) ? analysis[key].filter(Boolean).map(String) : [];
    }
    await db.run("UPDATE documents SET extraction_status = 'done', ai_analysis = $1, updated_at = NOW() WHERE id = $2", [JSON.stringify(analysis), docId]);
    res.json({ status: 'success', analysis, provider: result.provider, model: result.model });
  } catch (error) {
    if (docId) {
      try { db.run("UPDATE documents SET extraction_status = 'failed' WHERE id = $1", [docId]); } catch { /* keep the original error */ }
    }
    res.status(error.status || error.statusCode || 500).json({ status: 'error', code: error.code, message: error.message });
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!(await documentService.deleteDocument(req.params.id, companyOf(req)))) throw new AppError('Document not found', 404);
    res.json({ success: true });
  } catch (error) { next(error); }
});

export default router;
