import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'provision-postgres.cjs');
const runExternal = process.env.SUBMIT_TEST_DATABASE_URL ? test : test.skip;

describe('provision-postgres CLI contract', () => {
  test('rejects an unknown mode with a JSON error and exit code 1', async () => {
    await expect(
      execFileAsync(process.execPath, [script, '--mode', 'bogus', '--database', 'x'])
    ).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringContaining('"ok":false'),
    });
  });

  runExternal('runs migrations and sync against an explicitly supplied external database', async () => {
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--mode', 'external', '--database-url', process.env.SUBMIT_TEST_DATABASE_URL],
      { timeout: 120000 }
    );
    const lines = stdout.trim().split(/\r?\n/).filter(Boolean);
    expect(JSON.parse(lines[lines.length - 1])).toMatchObject({ ok: true, mode: 'external' });
  });
});