#!/bin/bash
# SA-iLabs™ SQLite Database Backup Script
# Run daily via cron: 0 1 * * * /path/to/backup-db.sh

set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backups}"
DB_PATH="${DATABASE_PATH:-$ROOT_DIR/submit-international-backend/data/submit.sqlite}"
RETENTION_DAYS=30

case "$DB_PATH" in
  /*) ;;
  *) DB_PATH="$ROOT_DIR/$DB_PATH" ;;
esac

# Create backup directory
mkdir -p "$BACKUP_DIR"
BACKUP_DIR="$(cd "$BACKUP_DIR" && pwd)"

# Generate filename with timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/submit_${TIMESTAMP}.sqlite"

echo "Starting backup: $DB_PATH → $BACKUP_FILE"

# Use the application's SQLite driver to take a consistent snapshot while the
# database is live.
if [ ! -f "$DB_PATH" ]; then
  echo "✗ Database not found: $DB_PATH"
  exit 1
fi

(
  cd "$ROOT_DIR/submit-international-backend"
  DATABASE_PATH="$DB_PATH" BACKUP_FILE="$BACKUP_FILE" node <<'NODE'
const Database = require('better-sqlite3');
const db = new Database(process.env.DATABASE_PATH, { fileMustExist: true });
const destination = process.env.BACKUP_FILE;
db.exec(`VACUUM INTO '${destination}'`);
db.close();
NODE
)

gzip -f "$BACKUP_FILE"

# Check if backup was successful
if [ -f "$BACKUP_FILE.gz" ] && [ -s "$BACKUP_FILE.gz" ]; then
  SIZE=$(du -h "$BACKUP_FILE.gz" | cut -f1)
  echo "✓ Backup complete: $BACKUP_FILE.gz ($SIZE)"
else
  echo "✗ Backup FAILED"
  exit 1
fi

# Remove backups older than retention period
echo "Cleaning backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "*.sqlite.gz" -mtime +$RETENTION_DAYS -delete
REMAINING=$(find "$BACKUP_DIR" -name "*.sqlite.gz" | wc -l)
echo "✓ $REMAINING backup files retained"