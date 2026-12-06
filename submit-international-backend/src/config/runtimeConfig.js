export function validateProductionConfig(env = process.env) {
  const problems = [];
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 64 || new Set(env.JWT_SECRET).size < 12 || env.JWT_SECRET === 'secret') {
    problems.push('set JWT_SECRET to a unique random value of at least 64 characters');
  }
  const hasDatabaseUrl = Boolean(env.DATABASE_URL?.trim());
  const hasDatabaseParts = ['DATABASE_HOST', 'DATABASE_NAME', 'DATABASE_USER', 'DATABASE_PASSWORD']
    .every((key) => Boolean(env[key]?.trim()));
  if (!hasDatabaseUrl && !hasDatabaseParts) {
    problems.push('set DATABASE_URL or configure DATABASE_HOST, DATABASE_NAME, DATABASE_USER, and DATABASE_PASSWORD');
  }
  if (problems.length) {
    throw new Error(`Production configuration is incomplete: ${problems.join('; ')}.`);
  }
}

export async function assertProductionReady(env = process.env, checkDatabase = async () => false) {
  validateProductionConfig(env);
  if (!await checkDatabase()) {
    throw new Error('PostgreSQL is unavailable. Check DATABASE_URL/connection settings and start the database before launching SubMIT.');
  }
}
