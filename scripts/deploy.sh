#!/usr/bin/env bash
set -euo pipefail

BRANCH="${1:-staging}"
APP_DIR="/var/www/maternity"
cd "$APP_DIR"

echo "▶ Fetching latest $BRANCH..."
git fetch --prune origin "+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}"
git checkout --force -B "$BRANCH" "origin/$BRANCH"

echo "▶ Installing dependencies..."
npm ci

echo "▶ Building (tsc + prisma generate + vite + esbuild)..."
NODE_OPTIONS="--max-old-space-size=3072" npm run build

echo "▶ Applying database migrations..."
npx prisma migrate deploy

echo "▶ Reloading PM2..."
pm2 reload ecosystem.config.cjs --update-env
pm2 save

echo "✅ Deploy complete."
