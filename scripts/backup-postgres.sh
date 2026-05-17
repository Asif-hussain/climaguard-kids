#!/bin/bash

set -e

# Configuration
BACKUP_DIR="${BACKUP_DIR:=/backups}"
DB_NAME="${DB_NAME:=climateguard}"
DB_USER="${DB_USER:=climateguard}"
DB_HOST="${DB_HOST:=postgres}"
RETENTION_DAYS="${RETENTION_DAYS:=30}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "Starting PostgreSQL backup at $(date)"

# Create backup
if PGPASSWORD="$DB_PASSWORD" pg_dump \
  -h "$DB_HOST" \
  -U "$DB_USER" \
  -d "$DB_NAME" \
  --no-password \
  --verbose \
  | gzip > "$BACKUP_FILE"; then

  echo "✅ Backup created successfully: $BACKUP_FILE"
  ls -lh "$BACKUP_FILE"

  # Calculate size
  SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
  echo "Backup size: $SIZE"
else
  echo "❌ Backup failed!"
  exit 1
fi

# Cleanup old backups
echo "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -mtime +$RETENTION_DAYS -delete -print

# List remaining backups
echo "Current backups:"
ls -lh "$BACKUP_DIR"/${DB_NAME}_*.sql.gz | tail -10

# Optional: Upload to S3
if [ -n "$S3_BUCKET" ]; then
  echo "Uploading to S3..."
  aws s3 cp "$BACKUP_FILE" "s3://$S3_BUCKET/backups/" \
    --storage-class GLACIER \
    --sse AES256
  echo "✅ Uploaded to S3"
fi

echo "Backup completed at $(date)"
