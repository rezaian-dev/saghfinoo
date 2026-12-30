#!/usr/bin/env bash
# Push the environment variables that the app needs into the linked Vercel project.
#
# Usage:
#   scripts/vercel/set-env.sh https://your-domain.example
#   DRY_RUN=1 scripts/vercel/set-env.sh https://your-domain.example   # print what would change, no writes
#
# Requirements:
#   - Vercel CLI:  npm i -g vercel   (or use npx)
#   - Logged in and linked once:  vercel login && vercel link
#   - .env.local with MONGODB_URI (values are read from there and never printed)
#
# What it sets:
#   MONGODB_URI          copied from .env.local (production + preview)
#   BETTER_AUTH_SECRET   a NEW random secret per target (never reuse the local one in production)
#   BETTER_AUTH_URL      the public URL you pass in (production only)
#   SITE_URL             the public URL you pass in (production only)
#
# Note: MongoDB Atlas must allow connections from Vercel (Network Access: 0.0.0.0/0,
# or a restricted list). Builds pre-render pages from the database, so MONGODB_URI
# must also be available during the build. Vercel injects env vars at build time too.
set -euo pipefail

PUBLIC_URL="${1:-}"
ENV_FILE="${ENV_FILE:-.env.local}"
DRY_RUN="${DRY_RUN:-0}"

if [[ -z "$PUBLIC_URL" || ! "$PUBLIC_URL" =~ ^https:// ]]; then
  echo "Usage: $0 https://your-domain.example" >&2
  exit 1
fi
PUBLIC_URL="${PUBLIC_URL%/}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE. Copy .env.example and fill it in first." >&2
  exit 1
fi

# Read one key from the env file without executing it.
read_key() {
  local key="$1"
  grep -E "^${key}=" "$ENV_FILE" | head -n1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
}

MONGODB_URI_VALUE="$(read_key MONGODB_URI)"
if [[ -z "$MONGODB_URI_VALUE" ]]; then
  echo "MONGODB_URI is empty in $ENV_FILE." >&2
  exit 1
fi

if [[ "$DRY_RUN" == "1" ]]; then
  echo "DRY RUN. No changes will be written."
  for target in production preview; do
    echo "[$target] MONGODB_URI, BETTER_AUTH_SECRET"
  done
  echo "[production] BETTER_AUTH_URL=$PUBLIC_URL, SITE_URL=$PUBLIC_URL"
  exit 0
fi

VERCEL=(npx --yes vercel@latest)

# set_var NAME VALUE TARGET
# Replaces the variable for one target. The value is passed on stdin so it never appears in the process list.
set_var() {
  local name="$1" value="$2" target="$3"
  "${VERCEL[@]}" env rm "$name" "$target" --yes >/dev/null 2>&1 || true
  printf '%s' "$value" | "${VERCEL[@]}" env add "$name" "$target" >/dev/null
  echo "  set $name ($target)"
}

for target in production preview; do
  echo "Target: $target"
  set_var MONGODB_URI "$MONGODB_URI_VALUE" "$target"
  set_var BETTER_AUTH_SECRET "$(openssl rand -base64 32)" "$target"
done

echo "Target: production (public URL)"
set_var BETTER_AUTH_URL "$PUBLIC_URL" production
set_var SITE_URL "$PUBLIC_URL" production

echo "Done. Redeploy so the new variables take effect:  npx vercel@latest --prod"
