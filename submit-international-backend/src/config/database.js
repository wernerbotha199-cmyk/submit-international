import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.resolve(__dirname, '../../migrations');
const defaultDatabasePath = path.resolve(
  process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'submit.sqlite')
);

function convertSql(sql) {
  return sql
    .replace(/\$(\d+)/g, (_match, index) => `:p${index}`)
    .replace(/\bgen_random_uuid\(\)/g, 'lower(hex(randomblob(16)))')
    .replace(/::(?:int|integer|bigint|text|jsonb|uuid|boolean)/gi, '')
    .replace(/\bNOW\(\)/gi, () => "strftime('%Y-%m-%dT%H:%M:%fZ','now')")
    .replace(/\bCURRENT_DATE\s*\+\s*30\b/gi, () => "date('now','+30 days')")
    .replace(/\bCURRENT_DATE\b/gi, () => "date('now')");
}

function bindValue(value) {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value !== null && typeof value === 'object' && !Buffer.isBuffer(value)) return JSON.stringify(value);
  return value;
}

class SqliteDatabase {
  constructor(filename) {
    this.sqlite = new Database(filename);
    this.sqlite.pragma('journal_mode = WAL');
    this.sqlite.pragma('foreign_keys = ON');
    this.sqlite.pragma('busy_timeout = 5000');
    this.inTransaction = false;
  }

  get filename() {
    return this.sqlite.name;
  }

  _statement(sql) {
    return this.sqlite.prepare(convertSql(sql));
  }

  _bind(sql, params) {
      if (/\$\d+/.test(sql)) {
        const values = {};
        for (const match of sql.matchAll(/\$(\d+)/g)) {
          const key = `p${match[1]}`;
          if (!(key in values)) values[key] = bindValue(params[Number(match[1]) - 1]);
        }
        return values;
      }
      const placeholders = sql.match(/\?/g) || [];
      return Array.from({ length: placeholders.length }, (_value, index) => bindValue(params[index]));
    }

    all(sql, params = []) {
      return this._statement(sql).all(this._bind(sql, params));
    }

    get(sql, params = []) {
      return this._statement(sql).get(this._bind(sql, params));
    }

  one(sql, params = []) {
    const row = this.get(sql, params);
    if (!row) throw new Error('No data returned');
    return row;
  }

  oneOrNone(sql, params = []) {
    return this.get(sql, params) ?? null;
  }

  run(sql, params = []) {
      return this._statement(sql).run(this._bind(sql, params));
    }

  none(sql, params = []) {
    this.run(sql, params);
  }

  any(sql, params = []) {
    return this.all(sql, params);
  }

  exec(sql) {
    this.sqlite.exec(sql);
  }

  async tx(callback) {
    if (this.inTransaction) return callback(this);
    this.sqlite.exec('BEGIN IMMEDIATE');
    this.inTransaction = true;
    try {
      const result = await callback(this);
      this.sqlite.exec('COMMIT');
      return result;
    } catch (error) {
      try { this.sqlite.exec('ROLLBACK'); } catch { /* the transaction may already be closed */ }
      throw error;
    } finally {
      this.inTransaction = false;
    }
  }

  close() {
    this.sqlite.close();
  }
}

let database = null;

function applyMigrations(instance) {
  instance.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )
  `);

  const files = fs.readdirSync(migrationsDirectory)
    .filter((name) => /^\d+_.+\.sql$/.test(name))
    .sort();

  for (const filename of files) {
    const applied = instance.get('SELECT filename FROM schema_migrations WHERE filename = ?', [filename]);
    if (applied) continue;

    const sql = fs.readFileSync(path.join(migrationsDirectory, filename), 'utf8');
    instance.exec('BEGIN IMMEDIATE');
    try {
      instance.exec(sql);
      instance.run('INSERT INTO schema_migrations (filename) VALUES (?)', [filename]);
      instance.exec('COMMIT');
    } catch (error) {
      try { instance.exec('ROLLBACK'); } catch { /* ignore a failed rollback */ }
      throw new Error(`Migration ${filename} failed: ${error.message}`);
    }
  }
}

function getDatabase() {
  if (database) return database;
  fs.mkdirSync(path.dirname(defaultDatabasePath), { recursive: true });
  database = new SqliteDatabase(defaultDatabasePath);
  applyMigrations(database);
  return database;
}

export function migrateDatabase() {
  applyMigrations(getDatabase());
}

export const testConnection = async () => {
  try {
    getDatabase().get('SELECT 1 AS ok');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
};

export const healthCheck = async () => {
  try {
    getDatabase().get('SELECT 1 AS ok');
    return true;
  } catch {
    return false;
  }
};

export const closeConnection = async () => {
  if (database) {
    database.close();
    database = null;
  }
};

export default getDatabase();