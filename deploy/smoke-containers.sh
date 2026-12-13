#!/usr/bin/env bash
set -euo pipefail
api_image=${1:-sidekick-api:ci}
web_image=${2:-sidekick-web:ci}
smoke_id="sidekick-smoke-${GITHUB_RUN_ID:-$$}"
network="$smoke_id-network"
volume="$smoke_id-data"
api="$smoke_id-api"
worker="$smoke_id-worker"
web="$smoke_id-web"
cleanup() {
  docker rm --force "$web" "$worker" "$api" >/dev/null 2>&1 || true
  docker network rm "$network" >/dev/null 2>&1 || true
  docker volume rm "$volume" >/dev/null 2>&1 || true
}
trap cleanup EXIT
docker network create "$network" >/dev/null
docker volume create "$volume" >/dev/null
settings=(
  --env APP_ENV=production --env PASSWORD_POLICY=strict --env COOKIE_SECURE=true
  --env TRUSTED_ORIGINS=https://www.sidekickedu.com --env FRONTEND_ORIGIN=https://www.sidekickedu.com
  --env APP_PUBLIC_URL=https://www.sidekickedu.com --env REQUIRE_EMAIL_VERIFICATION=true
  --env PASSWORD_SIGNUP_ENABLED=false --env DATABASE_URL=sqlite:////var/lib/sidekick/sidekick.db
  --env SIDEKICK_PRIVATE_UPLOAD_DIR=/var/lib/sidekick/uploads --env SIDEKICK_PROCESSING_MODE=worker
  --env SIDEKICK_FIXTURE_MODE=false --env SIDEKICK_GAMES_AUTOGENERATE=false
  --env SIDEKICK_GAMES_REQUIRE_APPROVAL=true --env SIDEKICK_GAMES_PLAYGROUND=false
  --env VISION_API_KEY= --env ANTHROPIC_API_KEY= --env GOOGLE_CLIENT_ID= --env GOOGLE_CLIENT_SECRET= --env GOOGLE_REDIRECT_URI=
  --env SMTP_HOST= --env SMTP_USERNAME= --env SMTP_PASSWORD= --env SMTP_FROM=
)
docker run --rm "${settings[@]}" --mount "type=volume,source=$volume,target=/var/lib/sidekick" "$api_image" python -m backend.accounts migrate
docker run --rm "${settings[@]}" --mount "type=volume,source=$volume,target=/var/lib/sidekick" "$api_image" python -m backend.gap seed-catalog >/dev/null
# The new-piece gate needs Node.js, the acorn parser and its browser check inside the api image.
docker run --rm "${settings[@]}" "$api_image" python -c "from backend.lessons.engine.kit import gate; assert gate.available(), 'the new-piece gate cannot run in the api image'"
docker run --detach --name "$api" --network "$network" --network-alias api --init \
  "${settings[@]}" --mount "type=volume,source=$volume,target=/var/lib/sidekick" "$api_image" >/dev/null
docker run --detach --name "$worker" --network "$network" --init \
  "${settings[@]}" --mount "type=volume,source=$volume,target=/var/lib/sidekick" \
  "$api_image" python -m backend.worker >/dev/null
docker run --detach --name "$web" --network "$network" --init \
  --publish 127.0.0.1:18080:3000 --env BACKEND_URL=http://api:8000 "$web_image" >/dev/null
for attempt in {1..30}; do
  if docker exec "$worker" python -m backend.worker --health >/dev/null 2>&1; then
    echo 'Durable worker heartbeat passed on the shared private volume.'
    python3 deploy/smoke_http.py http://127.0.0.1:18080
    exit 0
  fi
  sleep 1
done
echo 'Durable worker did not become healthy.' >&2
docker logs --tail 50 "$worker" >&2
exit 1
