import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load the environment that matches the process mode. In production this is
// .env.production; development/test fall back to .env so local and CI runs
// retain their existing behaviour.
const isProduction = process.env.NODE_ENV === 'production';
const envFilePath = path.resolve(process.cwd(), isProduction ? '.env.production' : '.env');

dotenv.config({ path: envFilePath });

export const envFilePath_ = envFilePath;
export const isProductionEnvironment = isProduction;