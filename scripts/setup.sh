#!/usr/bin/env bash
# Prepares the project for local development. Safe to run more than once:
# existing .env files, the virtual environment and your data are kept.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="$ROOT/etmsBackend"
FRONTEND="$ROOT/etms-frontend"
PY="$ROOT/env/bin/python"

step() { printf '\n==> %s\n' "$*"; }
die() { printf '\nError: %s\n' "$*" >&2; exit 1; }

# ask VARIABLE "Question" default: uses the environment variable if it is set,
# and the default when there is no terminal to ask on.
ask() {
    local name="$1" question="$2" default="$3" reply=""
    if [ -z "${!name:-}" ]; then
        if [ -t 0 ]; then read -r -p "$question [$default]: " reply; fi
        printf -v "$name" '%s' "${reply:-$default}"
    fi
    export "${name?}"
}

step "Checking requirements"
command -v python3 >/dev/null || die "Python 3.10 or newer is required."
command -v node >/dev/null || die "Node.js 20 or newer is required."
command -v npm >/dev/null || die "npm is required."
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || die "Python 3.10 or newer is required."
node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 20 ? 1 : 0)' || die "Node.js 20 or newer is required."
echo "$(python3 --version), Node.js $(node --version)"

step "Creating the Python virtual environment"
if "$PY" -m pip --version >/dev/null 2>&1; then
    echo "Using the existing env/"
elif [ -e "$ROOT/env" ]; then
    die "env/ exists but is not a working virtual environment. Remove it and run this again."
elif python3 -c 'import ensurepip, venv' 2>/dev/null; then
    python3 -m venv "$ROOT/env"
else
    # Debian and Ubuntu ship Python without ensurepip. Use a temporary copy of
    # virtualenv, so nothing is installed outside this project.
    python3 -m pip --version >/dev/null 2>&1 || die "Install python3-venv (sudo apt install python3-venv) and run this again."
    tmp="$(mktemp -d)"
    trap 'rm -rf "$tmp"' EXIT
    python3 -m pip install --quiet --disable-pip-version-check --target "$tmp" virtualenv
    PYTHONPATH="$tmp" python3 -m virtualenv --quiet "$ROOT/env"
fi

step "Installing backend packages"
"$PY" -m pip install --quiet --disable-pip-version-check -r "$BACKEND/requirements.txt"

step "Installing frontend packages"
(cd "$FRONTEND" && npm ci --no-audit --no-fund)

step "Configuring the environment"
if [ -f "$BACKEND/.env" ]; then
    echo "Keeping the existing etmsBackend/.env"
else
    echo "PostgreSQL connection details:"
    ask DJANGO_DB_HOST "  Host" localhost
    ask DJANGO_DB_PORT "  Port" 5432
    ask DJANGO_DB_NAME "  Database" expense_manager
    ask DJANGO_DB_USER "  User" postgres
    if [ -z "${DJANGO_DB_PASSWORD:-}" ] && [ -t 0 ]; then
        read -r -s -p "  Password: " DJANGO_DB_PASSWORD
        echo
    fi
    export DJANGO_DB_PASSWORD="${DJANGO_DB_PASSWORD:-}"
    "$PY" - "$BACKEND/.env" <<'PYTHON'
import os
import secrets
import sys

names = ["NAME", "USER", "PASSWORD", "HOST", "PORT"]
values = {f"DJANGO_DB_{n}": os.environ[f"DJANGO_DB_{n}"] for n in names}
for name, value in values.items():
    if value.startswith("$"):
        sys.exit(f"Error: {name} cannot start with $ (django-environ treats it as a variable).")

fd = os.open(sys.argv[1], os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(f"DJANGO_SECRET_KEY='{secrets.token_urlsafe(50)}'\nDJANGO_DEBUG=True\n")
    for name, value in values.items():
        f.write(f"{name}='{value}'\n")
PYTHON
    echo "Created etmsBackend/.env"
fi
if [ -f "$FRONTEND/.env" ]; then
    echo "Keeping the existing etms-frontend/.env"
else
    cp "$FRONTEND/.env.example" "$FRONTEND/.env"
    echo "Created etms-frontend/.env"
fi

step "Preparing the database"
cd "$BACKEND"
"$PY" - <<'PYTHON'
import os
import sys

sys.path.insert(0, os.getcwd())
os.environ["DJANGO_SETTINGS_MODULE"] = "etmsBackend.settings"
from django.conf import settings

db = settings.DATABASES["default"]
if "postgresql" not in db["ENGINE"]:
    sys.exit(0)

import psycopg
from psycopg import sql

login = dict(host=db["HOST"], port=db["PORT"], user=db["USER"], password=db["PASSWORD"], connect_timeout=10)
where = f"{db['HOST']}:{db['PORT']}"
try:
    with psycopg.connect(dbname="postgres", autocommit=True, **login) as conn:
        found = conn.execute("SELECT 1 FROM pg_database WHERE datname = %s", [db["NAME"]]).fetchone()
        if found:
            print(f"Using the existing database {db['NAME']} on {where}")
        else:
            conn.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db["NAME"])))
            print(f"Created the database {db['NAME']} on {where}")
except psycopg.Error as error:
    # The user may only have access to the project's own database.
    try:
        psycopg.connect(dbname=db["NAME"], **login).close()
    except psycopg.Error:
        sys.exit(f"\nError: could not open or create the database on {where}.\n{error}\n"
                 "Check that PostgreSQL is running, correct etmsBackend/.env and run this again.")
    print(f"Using the existing database {db['NAME']} on {where}")
PYTHON
"$PY" manage.py migrate --verbosity 1
"$PY" manage.py shell -c "
from expenses.models import Category
for name in ['Food', 'Entertainment', 'Transport', 'Shopping', 'Bills', 'Health', 'Event']:
    Category.objects.get_or_create(name=name)
print('Categories ready:', Category.objects.count())
"

printf '\nSetup complete. Start the app with ./scripts/start.sh\n'
