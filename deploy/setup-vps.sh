#!/usr/bin/env bash
# One-shot setup for running bumblebee on a fresh Oracle Cloud (Ubuntu) VM.
#
# Usage, after copying the project to /tmp/bumblebee (including your .env):
#   sudo bash /tmp/bumblebee/deploy/setup-vps.sh
#
# Idempotent: safe to re-run after pulling updates (it reinstalls deps and
# restarts the service).

set -euo pipefail

REPO_SRC="${1:-/tmp/bumblebee}"
APP_DIR="/opt/bumblebee"
APP_USER="bumblebee"

if [[ $EUID -ne 0 ]]; then
  echo "error: run this with sudo (sudo bash $0)" >&2
  exit 1
fi

if [[ ! -f "$REPO_SRC/package.json" ]]; then
  echo "error: no package.json in $REPO_SRC" >&2
  echo "       copy the repo there first (rsync/scp), or pass the path as \$1" >&2
  exit 1
fi

if [[ ! -f "$REPO_SRC/.env" ]]; then
  echo "error: $REPO_SRC/.env is missing (BOT_TOKEN etc. live there)" >&2
  exit 1
fi

echo "==> Node.js 22"
current_major=0
if command -v node >/dev/null 2>&1; then
  current_major="$(node -p 'process.versions.node.split(".")[0]')"
fi
if [[ "$current_major" -lt 20 ]]; then
  apt-get update -y
  apt-get install -y ca-certificates curl gnupg
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "    node $(node -v) / npm $(npm -v)"

echo "==> Service user"
if ! id -u "$APP_USER" >/dev/null 2>&1; then
  useradd --system --create-home --shell /usr/sbin/nologin "$APP_USER"
fi

echo "==> Copying app to $APP_DIR"
mkdir -p "$APP_DIR"
cp -a "$REPO_SRC/." "$APP_DIR/"
rm -rf "$APP_DIR/node_modules" "$APP_DIR/dashboard" "$APP_DIR/.git" "$APP_DIR/.github"
chown -R "$APP_USER:$APP_USER" "$APP_DIR"
chmod 600 "$APP_DIR/.env"

echo "==> Installing production dependencies"
sudo -u "$APP_USER" npm install --prefix "$APP_DIR" --omit=dev --no-audit --no-fund

echo "==> systemd unit"
install -m 644 "$APP_DIR/deploy/bumblebee.service" /etc/systemd/system/bumblebee.service
systemctl daemon-reload
systemctl enable bumblebee >/dev/null
systemctl restart bumblebee

echo "==> Waiting for login..."
for _ in $(seq 1 20); do
  if curl -fsS -m 5 http://127.0.0.1:10000/health 2>/dev/null | grep -q '"bot":"online"'; then
    break
  fi
  sleep 3
done

echo
curl -sS -m 10 http://127.0.0.1:10000/health || true
echo
echo "==> Last log lines"
journalctl -u bumblebee --no-pager -n 15 || true
echo
echo "If it says \"bot\":\"online\", verify Discord next:"
echo "  curl -s localhost:10000/diag | head -c 400"
echo "Then suspend the Render service, or both will fight over the gateway."
