#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

create() {
  local example=$1 target=$2
  if [ -f "$target" ]; then
    echo "Kept $target (already exists)"
    return
  fi
  cp "$example" "$target"
  echo "Created $target"
}

create apps/server/.env.example apps/server/.env
create apps/dashboard/.env.example apps/dashboard/.env

if grep -q '^JWT_SECRET=change-me' apps/server/.env; then
  secret=$(node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")
  node -e "
    const fs = require('node:fs');
    const file = 'apps/server/.env';
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^JWT_SECRET=.*$/m, 'JWT_SECRET=$secret'));
  "
  echo "Generated JWT_SECRET in apps/server/.env"
fi
