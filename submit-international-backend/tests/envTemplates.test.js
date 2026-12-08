import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from '@jest/globals';
import { validateProductionConfig } from '../src/config/runtimeConfig.js';

// Tracked .env.example files are templates. They must never carry a usable
// secret: the desktop app generates JWT_SECRET per install at first run.
const repoRoot = path.resolve(process.cwd(), '..');
const templates = [
  '.env.example',
  'submit-international-backend/.env.example',
  'submit-international-frontend/.env.example',
].map((rel) => path.join(repoRoot, rel)).filter((file) => fs.existsSync(file));

function parse(file) {
  return Object.fromEntries(
    fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/)
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()]),
  );
}

describe('tracked environment templates', () => {
  it('finds at least the root template', () => {
    expect(templates.length).toBeGreaterThan(0);
  });

  it.each(templates)('%s carries no usable secret', (file) => {
    const env = parse(file);
    for (const [key, value] of Object.entries(env)) {
      if (/SECRET|PASSWORD|TOKEN|API_KEY/i.test(key)) {
        expect(value === '' || /^replace-with/i.test(value)).toBe(true);
      }
    }
    if (env.JWT_SECRET !== undefined) {
      expect(() => validateProductionConfig({ JWT_SECRET: env.JWT_SECRET })).toThrow();
    }
  });
});
