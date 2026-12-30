#!/usr/bin/env bash
# Prepares the project for local development. Safe to run more than once:
# existing .env files and your data are kept.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="$ROOT/etmsBackend"
FRONTEND="$ROOT/etms-frontend"

step() { printf '\n==> %s\n' "$*"; }
die() { printf '\nError: %s\n' "$*" >&2; exit 1; }

step "Checking requirements"
command -v uv >/dev/null || die "uv is required. See https://docs.astral.sh/uv/getting-started/installation/"
command -v npm >/dev/null || die "Node.js 22.22 or newer is required."
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 22) ? 0 : 1)' \
    || die "Node.js 22.22 or newer is required. You have $(node --version)."
docker compose version >/dev/null 2>&1 || die "Docker with Compose is required. See https://docs.docker.com/get-docker/"
docker info >/dev/null 2>&1 || die "Docker is not running, or you do not have permission to use it."
echo "$(uv --version), Node.js $(node --version), Docker is running"

step "Installing backend packages"
# uv also downloads the right Python version if it is missing
(cd "$BACKEND" && uv sync --locked)

step "Installing frontend packages"
(cd "$FRONTEND" && npm ci --no-audit --no-fund)

step "Configuring the environment"
if [ -f "$BACKEND/.env" ]; then
    echo "Keeping the existing etmsBackend/.env"
else
    "$BACKEND/.venv/bin/python" - "$BACKEND/.env.example" "$BACKEND/.env" <<'PYTHON'
import os
import secrets
import sys
from pathlib import Path

example, target = sys.argv[1:]
content = Path(example).read_text()
content = content.replace("your-secret-key", secrets.token_urlsafe(50))
content = content.replace("your_password", secrets.token_urlsafe(24))
fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(content)
PYTHON
    echo "Created etmsBackend/.env with a new secret key and database password"
fi
if [ -f "$FRONTEND/.env" ]; then
    echo "Keeping the existing etms-frontend/.env"
else
    cp "$FRONTEND/.env.example" "$FRONTEND/.env"
    echo "Created etms-frontend/.env"
fi

step "Starting PostgreSQL and Mailpit"
docker compose -f "$ROOT/docker-compose.yml" --env-file "$BACKEND/.env" up -d --wait \
    || die "PostgreSQL or Mailpit did not start. If the database port is in use, change DJANGO_DB_PORT in etmsBackend/.env and run this again."

step "Preparing the database"
(cd "$BACKEND" && .venv/bin/python manage.py migrate) \
    || die "The database could not be prepared. If the password in etmsBackend/.env does not match the one the database was created with, see 'Resetting the database' in README.md."

printf '\nSetup complete. Start the app with ./scripts/start.sh\n'
