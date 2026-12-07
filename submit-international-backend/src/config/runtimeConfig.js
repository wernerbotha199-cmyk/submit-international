export function validateProductionConfig(env = process.env) {
  const problems = [];
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 64 || new Set(env.JWT_SECRET).size < 12 || env.JWT_SECRET === 'secret') {
    problems.push('set JWT_SECRET to a unique random value of at least 64 characters');
  }
  if (problems.length) {
    throw new Error(`Production configuration is incomplete: ${problems.join('; ')}.`);
  }
}

export async function assertProductionReady(env = process.env, checkDatabase = async () => false) {
  validateProductionConfig(env);
  if (!await checkDatabase()) {
    throw new Error('The local SQLite database is unavailable. Check the database path and try again.');
  }
}