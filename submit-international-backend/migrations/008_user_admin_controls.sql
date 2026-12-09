-- Platform administration: account status and a platform-wide super-admin flag.
-- role stays the per-company role (admin / compliance_officer / viewer);
-- is_super_admin grants platform operations across all companies.
ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN is_super_admin INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS users_super_admin_idx ON users(is_super_admin);
