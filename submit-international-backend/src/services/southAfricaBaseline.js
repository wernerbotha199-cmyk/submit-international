import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../data/south-africa-baseline.json'
);

export const southAfricaBaseline = JSON.parse(fs.readFileSync(file, 'utf8'));

export function getSouthAfricaObligations() {
  return Array.isArray(southAfricaBaseline.obligations)
    ? southAfricaBaseline.obligations
    : [];
}