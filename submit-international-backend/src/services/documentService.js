import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import db from '../config/database.js';

// Documents live beside the database (the Electron user-data folder in the desktop app) so that
// they survive reinstalls and are backed up with it.
function documentDirectory() {
  if (process.env.DOCUMENT_STORAGE_DIR) return process.env.DOCUMENT_STORAGE_DIR;
  const base = process.env.DATABASE_PATH ? path.dirname(path.resolve(process.env.DATABASE_PATH)) : path.join(process.cwd(), 'data');
  return path.join(base, 'documents');
}

function safeName(value) {
  return path.basename(String(value || 'document')).replace(/[^\w.\- ]+/g, '_').slice(0, 180) || 'document';
}

export async function storeDocument(file, metadata = {}) {
  if (!file) throw new Error('No file uploaded');
  const data = file.buffer || (file.path ? await fs.readFile(file.path) : null);
  if (!data || data.length === 0) throw new Error('Uploaded file is empty');

  const directory = documentDirectory();
  await fs.mkdir(directory, { recursive: true });
  const sha256 = createHash('sha256').update(data).digest('hex');
  const storedName = `${Date.now()}-${randomUUID().slice(0, 8)}-${safeName(file.originalname || file.filename || 'document')}`;
  await fs.writeFile(path.join(directory, storedName), data);

  const document = {
    id: randomUUID(),
    company_id: metadata.companyId || null,
    requirement_id: metadata.statusId || null,
    category: metadata.category || 'evidence',
    description: metadata.description || null,
    filename: storedName,
    original_name: file.originalname || file.filename || 'document',
    mime_type: file.mimetype || null,
    size: data.length,
    uploaded_by_user_id: metadata.uploadedBy || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  await db.none(
    `INSERT INTO documents
      (id, company_id, requirement_id, category, description, filename, original_name,
       mime_type, size, uploaded_by_user_id, created_at, updated_at, sha256)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      document.id,
      document.company_id,
      document.requirement_id,
      document.category,
      document.description,
      document.filename,
      document.original_name,
      document.mime_type,
      document.size,
      document.uploaded_by_user_id,
      document.created_at,
      document.updated_at,
      sha256,
    ]
  );

  return {
    id: document.id,
    original_name: document.original_name,
    filename: document.filename,
    mime_type: document.mime_type,
    size: document.size,
    category: document.category,
    description: document.description,
    created_at: document.created_at,
    sha256,
  };
}

export async function listDocuments(companyId) {
  return db.all(
    'SELECT * FROM documents WHERE company_id = $1 ORDER BY created_at DESC',
    [companyId]
  );
}

export async function getDocument(id, companyId) {
  return db.oneOrNone(
    'SELECT * FROM documents WHERE id = $1 AND company_id = $2',
    [id, companyId]
  );
}

export async function openDocument(id, companyId) {
  const document = await getDocument(id, companyId);
  if (!document) return null;
  const absolutePath = path.join(documentDirectory(), path.basename(document.filename));
  try { await fs.access(absolutePath); } catch { return null; }
  return { document, absolutePath };
}

export async function deleteDocument(id, companyId) {
  const document = await getDocument(id, companyId);
  if (!document) return false;
  await fs.rm(path.join(documentDirectory(), path.basename(document.filename)), { force: true });
  await db.run('DELETE FROM documents WHERE id = $1 AND company_id = $2', [id, companyId]);
  return true;
}

export default { storeDocument, listDocuments, getDocument, openDocument, deleteDocument };