#!/usr/bin/env bash
# Starts the database, backend and frontend. Press Ctrl+C to stop both servers.
# If either server stops, the other one is stopped too.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="$ROOT/etmsBackend"
FRONTEND="$ROOT/etms-frontend"
PY="$BACKEND/.venv/bin/python"
BACKEND_PORT=8000
FRONTEND_PORT=5173 # The only origin the backend's CORS settings allow

die() { printf 'Error: %s\n' "$*" >&2; exit 1; }

if [ ! -x "$PY" ] || [ ! -d "$FRONTEND/node_modules" ] || [ ! -f "$BACKEND/.env" ] || [ ! -f "$FRONTEND/.env" ]; then
    die "the project is not set up yet. Run ./scripts/setup.sh first."
fi

port_in_use() {
    "$PY" - "$1" <<'PYTHON'
import socket
import sys

for host in ("127.0.0.1", "::1"):
    try:
        socket.create_connection((host, int(sys.argv[1])), timeout=1).close()
        sys.exit(0)
    except OSError:
        pass
sys.exit(1)
PYTHON
}
for port in "$BACKEND_PORT" "$FRONTEND_PORT"; do
    if port_in_use "$port"; then die "port $port is already in use. Stop what is using it and try again."; fi
done

docker compose -f "$ROOT/docker-compose.yml" --env-file "$BACKEND/.env" up -d --wait \
    || die "PostgreSQL and Mailpit did not start. Check that Docker is running."

backend_pid=""
frontend_pid=""
stop() {
    trap - EXIT
    trap '' INT TERM HUP
    set +e # Keep going if the terminal was closed and printing fails
    printf '\nStopping servers...\n'
    # Ask each server to shut down its own children, then clean up its process
    # group in case anything is still running after five seconds.
    for pid in $backend_pid $frontend_pid; do kill -TERM "$pid" 2>/dev/null || true; done
    for _ in {1..25}; do
        running=""
        for pid in $backend_pid $frontend_pid; do
            if kill -0 -- "-$pid" 2>/dev/null; then running=yes; fi
        done
        [ -n "$running" ] || break
        sleep 0.2
    done
    for pid in $backend_pid $frontend_pid; do kill -KILL -- "-$pid" 2>/dev/null || true; done
    wait 2>/dev/null || true
}
trap stop EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

set -m # Give each background job its own process group
(cd "$BACKEND" && exec "$PY" manage.py runserver "localhost:$BACKEND_PORT") </dev/null &
backend_pid=$!
(cd "$FRONTEND" && exec node_modules/.bin/vite --port "$FRONTEND_PORT" --strictPort) </dev/null &
frontend_pid=$!
set +m

cat <<INFO
App: http://localhost:$FRONTEND_PORT
API: http://localhost:$BACKEND_PORT
Emails: http://localhost:8026
Press Ctrl+C to stop both servers.
INFO

while true; do
    kill -0 "$backend_pid" 2>/dev/null || { echo "The backend stopped." >&2; exit 1; }
    kill -0 "$frontend_pid" 2>/dev/null || { echo "The frontend stopped." >&2; exit 1; }
    sleep 1
done
