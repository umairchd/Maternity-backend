#!/usr/bin/env bash
set -euo pipefail

npm run build

if [ "${VERCEL_ENV:-}" = "production" ]; then
  if [ -z "${DATABASE_URL:-}" ]; then
    echo "✖ DATABASE_URL is not set for the Production environment in Vercel." >&2
    exit 1
  fi
  echo "▶ Applying database migrations..."
  npx prisma migrate deploy
else
  echo "▶ Skipping database migrations (VERCEL_ENV=${VERCEL_ENV:-unset})."
fi
