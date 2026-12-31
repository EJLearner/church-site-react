#!/usr/bin/env bash
# Backs up the API's SQLite database while it is running.
# Usage: scripts/backup-db.sh [folder]   (default: ./backups)
set -euo pipefail
umask 077

# Resolve the folder before moving to the repo root, where compose.yml is
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
backup_dir="$(realpath -m "${1:-$repo_root/backups}")"
cd "$repo_root"

mkdir -p "$backup_dir"
backup_file="$backup_dir/church-$(date +%Y%m%d-%H%M%S).db"
partial_file="$backup_file.partial"
trap 'rm -f "$partial_file"' EXIT

# .backup makes a consistent copy even if the API writes during it. The copy is
# checked inside the container, then streamed out.
docker compose exec -T api bash -c '
  set -euo pipefail
  copy="$(mktemp)"
  trap "rm -f \"$copy\"" EXIT
  sqlite3 -bail -cmd ".timeout 10000" "file:$DB_PATH?mode=ro" ".backup $copy" >&2
  result="$(sqlite3 "$copy" "PRAGMA integrity_check;")"
  if [ "$result" != ok ]; then
    echo "Integrity check failed: $result" >&2
    exit 1
  fi
  cat "$copy"
' > "$partial_file"

if [ ! -s "$partial_file" ]; then
  echo 'Backup is empty' >&2
  exit 1
fi

mv "$partial_file" "$backup_file"
echo "Saved $backup_file"
