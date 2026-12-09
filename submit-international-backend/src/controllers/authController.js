import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import db from '../config/database.js';
import { getJwtSecret } from '../config/jwt.js';
import { AppError } from '../middleware/errorHandler.js';
import { africanJurisdictions, languageCatalogue } from '../data/africa-catalogue.js';
import { ensureCompanyObligations } from '../services/complianceService.js';
import { log as audit } from '../services/auditService.js';
import { publish } from '../services/realtime.js';

const supportedLocales = new Set([
  ...languageCatalogue.map((item) => item.tag),
  'af-ZA', 'en-ZA', 'zu-ZA', 'xh-ZA', 'nso-ZA', 'tn-ZA', 'st-ZA', 'ts-ZA', 'ss-ZA', 've-ZA', 'nr-ZA',
]);
const supportedLanguageCodes = new Set(languageCatalogue.map((item) => item.tag.split('-')[0].toLowerCase()));
const JWT_EXPIRY = '24h';

function validatePreferences(countryCode, locale) {
  if (!africanJurisdictions.some((item) => item.code === countryCode)) {
    throw new AppError('Select a country from the supported African jurisdiction catalogue', 400);
  }
  const localeMatch = /^([a-z]{2})(?:-([A-Z]{2}))?$/.exec(locale);
  if (!localeMatch || (!supportedLocales.has(locale) && !supportedLanguageCodes.has(localeMatch[1]))) {
    throw new AppError('Select a language from the supported language catalogue', 400);
  }
}

function accountPayload(user) {
  const firstName = user.first_name || '';
  const lastName = user.last_name || '';
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    isSuperAdmin: Boolean(user.is_super_admin),
    isActive: user.is_active === undefined ? true : Boolean(user.is_active),
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`.trim(),
    companyName: user.company_name,
    companyId: user.company_id,
    preferredCountryCode: user.preferred_country_code || 'ZA',
    preferredLocale: user.preferred_locale || 'en-ZA',
    onboardingComplete: Boolean(user.onboarding_complete),
  };
}

function issueToken(user, secret) {
  return jwt.sign({
    userId: user.id,
    email: user.email,
    role: user.role,
    isSuperAdmin: Boolean(user.is_super_admin),
    companyId: user.company_id,
    preferredCountryCode: user.preferred_country_code || 'ZA',
    preferredLocale: user.preferred_locale || 'en-ZA',
    onboardingComplete: Boolean(user.onboarding_complete),
  }, secret, { expiresIn: JWT_EXPIRY });
}

function normalizeOptional(value, label, maxLength) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || value.trim().length > maxLength) {
    throw new AppError(`${label} must be ${maxLength} characters or fewer`, 400);
  }
  return value.trim() || null;
}

export const login = async (req, res, next) => {
  try {
    const jwtSecret = getJwtSecret();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password;
    if (!email || typeof password !== 'string' || !password) {
      throw new AppError('Email and password required', 400);
    }

    const user = await db.oneOrNone(
      `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.company_name,
        u.role, u.company_id, u.preferred_country_code, u.preferred_locale, u.onboarding_complete, u.is_active, u.is_super_admin
       FROM users u WHERE LOWER(u.email) = $1`,
      [email]
    );
    if (!user || !await bcryptjs.compare(password, user.password_hash)) {
      throw new AppError('Invalid credentials', 401);
    }
    if (user.is_active === 0 || user.is_active === false) throw new AppError('This account has been deactivated. Contact your administrator.', 403);
    await db.none('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    await audit({ userId: user.id, action: 'login', entityType: 'user', entityId: user.id, newValue: { email: user.email } }).catch(() => {});
    publish({ type: 'user.login', scope: 'admin', data: { email: user.email } });

    const currentUser = accountPayload(user);
    res.json({ token: issueToken(user, jwtSecret), user: currentUser });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const jwtSecret = getJwtSecret();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password;
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const countryCode = String(req.body?.countryCode || 'ZA').toUpperCase();
    const locale = String(req.body?.locale || 'en-ZA');

    if (!email || typeof password !== 'string' || !fullName || !companyName) {
      throw new AppError('Email, password, name, and company name required', 400);
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError('Invalid email format', 400);
    }
    if (fullName.length > 160) throw new AppError('Name must be 160 characters or fewer', 400);
    if (companyName.length > 200) throw new AppError('Company name must be 200 characters or fewer', 400);
    if (password.length < 8 || password.length > 128 || !/(?=.*[A-Z])/.test(password) || !/(?=.*[0-9])/.test(password)) {
      throw new AppError('Password must be 8–128 characters and contain an uppercase letter and a number', 400);
    }
    validatePreferences(countryCode, locale);

    const passwordHash = await bcryptjs.hash(password, 12);
    const nameParts = fullName.split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || nameParts[0];

    const user = await db.tx(async (transaction) => {
      // The first account on an installation administers the platform (desktop installs have no other admin).
      const firstAccount = !(await transaction.oneOrNone('SELECT 1 AS found FROM users WHERE is_super_admin = 1 LIMIT 1'));
      const createdUser = await transaction.one(
        `INSERT INTO users
          (email, password_hash, first_name, last_name, company_name, role, preferred_country_code, preferred_locale, is_super_admin)
         VALUES ($1, $2, $3, $4, $5, 'admin', $6, $7, $8)
         RETURNING id, email, first_name, last_name, company_name, role, company_id,
           preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin`,
        [email, passwordHash, firstName, lastName, companyName, countryCode, locale, firstAccount ? 1 : 0]
      );
      const company = await transaction.one(
        `INSERT INTO companies (id, owner_user_id, name, country_code)
         VALUES (gen_random_uuid(), $1, $2, $3)
         RETURNING id`,
        [String(createdUser.id), companyName, countryCode]
      );
      return transaction.one(
        `UPDATE users SET company_id = $1 WHERE id = $2
         RETURNING id, email, first_name, last_name, company_name, role, company_id,
           preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin`,
        [company.id, createdUser.id]
      );
    });

    await audit({ userId: user.id, action: 'register', entityType: 'user', entityId: user.id, newValue: { email: user.email, companyName } }).catch(() => {});
    publish({ type: 'user.registered', scope: 'admin', data: { email: user.email, companyName } });
    const currentUser = accountPayload(user);
    res.status(201).json({ token: issueToken(user, jwtSecret), user: currentUser });
  } catch (error) {
      const isUniqueViolation = error.code === '23505'
        || error.code === 'SQLITE_CONSTRAINT_UNIQUE'
        || error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY'
        || String(error.code || '').includes('SQLITE_CONSTRAINT');
      if (isUniqueViolation) return next(new AppError('Email already registered', 409));
      return next(error);
    }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body || {};
    if (!token) throw new AppError('Token required', 400);
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);
    const user = await db.oneOrNone(
      `SELECT id, email, role, company_id, preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin
       FROM users WHERE id = $1`, [decoded.userId]);
    if (!user || user.is_active === 0) throw new AppError('Invalid or expired token', 401);
    res.json({ token: issueToken(user, secret) });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token', 401));
    }
    next(error);
  }
};

export const logout = async (_req, res) => {
  res.json({ message: 'Logged out successfully' });
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await db.oneOrNone(
      `SELECT id, email, first_name, last_name, role, company_id, company_name,
        preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin
       FROM users WHERE id = $1`,
      [req.user.userId]
    );
    if (!user) throw new AppError('User not found', 404);
    res.json(accountPayload(user));
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const countryCode = String(req.body?.countryCode || '').toUpperCase();
    const locale = String(req.body?.locale || '');
    validatePreferences(countryCode, locale);
    const current = await db.oneOrNone(
      'SELECT id, company_id, preferred_country_code FROM users WHERE id = $1',
      [req.user.userId]
    );
    if (!current) throw new AppError('User not found', 404);

    const user = await db.one(
      `UPDATE users SET preferred_country_code = $1, preferred_locale = $2
       WHERE id = $3
       RETURNING id, email, first_name, last_name, role, company_id, company_name,
         preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin`,
      [countryCode, locale, req.user.userId]
    );

    if (current.preferred_country_code !== countryCode && current.company_id) {
      await db.none('DELETE FROM compliance_tasks WHERE company_id = $1', [current.company_id]);
      await db.none('DELETE FROM compliance_obligations WHERE company_id = $1', [current.company_id]);
      await ensureCompanyObligations(current.company_id, countryCode, req.user.userId);
    }

    res.json({ success: true, data: accountPayload(user) });
  } catch (error) {
    next(error);
  }
};

export const completeOnboarding = async (req, res, next) => {
  try {
    const entityType = normalizeOptional(req.body?.entityType, 'Entity type', 120);
    const registrationNumber = normalizeOptional(req.body?.registrationNumber, 'Registration number', 120);
    const taxReference = normalizeOptional(req.body?.taxReference, 'Tax reference', 120);

    const user = await db.tx(async (transaction) => {
      const account = await transaction.oneOrNone(
        'SELECT company_id FROM users WHERE id = $1',
        [req.user.userId]
      );
      if (!account?.company_id) throw new AppError('Company not found for this account', 404);

      const company = await transaction.oneOrNone(
        `UPDATE companies SET entity_type = $1, registration_number = $2, tax_reference = $3, updated_at = NOW()
         WHERE id = $4 AND owner_user_id = $5 RETURNING id`,
        [entityType, registrationNumber, taxReference, account.company_id, String(req.user.userId)]
      );
      if (!company) throw new AppError('Company not found or access denied', 404);

      return transaction.one(
        `UPDATE users SET onboarding_complete = TRUE WHERE id = $1
         RETURNING id, email, first_name, last_name, role, company_id, company_name,
           preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin`,
        [req.user.userId]
      );
    });

        let obligationsSeeded = 0;
        try {
          const seeded = await ensureCompanyObligations(user.company_id, user.preferred_country_code || 'ZA', user.id);
          obligationsSeeded = seeded.seeded;
        } catch (error) {
          console.error(`Compliance obligation seeding failed for ${user.company_id}:`, error.message);
        }

        res.json({
          success: true,
          token: issueToken(user, getJwtSecret()),
          data: accountPayload(user),
          obligationsSeeded,
        });
  } catch (error) {
    next(error);
  }
};
