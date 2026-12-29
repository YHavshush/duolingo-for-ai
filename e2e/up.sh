#!/usr/bin/env bash
# Builds the app and starts it on :3100 against its own login and database in Docker, so the
# play test never touches the real Supabase project. Run again after a code change.
set -euo pipefail
cd "$(dirname "$0")/.."
log=${TMPDIR:-/tmp}/luktie-play
mkdir -p "$log"

docker info >/dev/null 2>&1 || { nohup dockerd >"$log/dockerd.log" 2>&1 & for _ in $(seq 30); do docker info >/dev/null 2>&1 && break; sleep 1; done; }

# The schedule only makes the live database call the live mail function, so it stays out.
migrations=$(ls supabase/migrations/*.sql | grep -v _reminder_schedule)
version=$(cat $migrations supabase/templates/* e2e/up.sh | sha256sum | cut -c1-12)
if ! docker ps --filter "label=luktie=$version" --format '{{.Names}}' | grep -qx luktie-rest; then
  docker rm -f luktie-db luktie-auth luktie-rest luktie-mail luktie-templates >/dev/null 2>&1 || true
  docker network create luktie >/dev/null 2>&1 || true
  # Made up on the spot: these only open a throwaway database on this machine.
  db=$(openssl rand -hex 16) jwt=$(openssl rand -hex 32)
  docker run -d --name luktie-db --network luktie -e POSTGRES_PASSWORD="$db" -e JWT_SECRET="$jwt" supabase/postgres:17.6.1.063 >/dev/null
  docker run -d --name luktie-mail --network luktie -p 127.0.0.1:8025:8025 axllent/mailpit >/dev/null
  docker run -d --name luktie-templates --network luktie -v "$PWD/supabase/templates:/www:ro" busybox httpd -f -h /www >/dev/null
  sql() { docker exec -i -e PGPASSWORD="$db" luktie-db psql -h 127.0.0.1 -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q "$@"; }
  for _ in $(seq 60); do sql -c "select 1" >/dev/null 2>&1 && break; sleep 1; done
  sql -c "alter role supabase_auth_admin password '$db'; alter role authenticator password '$db';"
  docker run -d --name luktie-auth --network luktie -p 127.0.0.1:9999:9999 \
    -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL=http://localhost:54321/auth/v1 \
    -e GOTRUE_SITE_URL=http://localhost:3100 -e GOTRUE_URI_ALLOW_LIST="http://localhost:3100/**" \
    -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_DATABASE_URL="postgres://supabase_auth_admin:$db@luktie-db:5432/postgres" \
    -e GOTRUE_JWT_SECRET="$jwt" -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated \
    -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_JWT_ADMIN_ROLES=service_role \
    -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=true -e GOTRUE_RATE_LIMIT_EMAIL_SENT=1000 \
    -e GOTRUE_SMTP_HOST=luktie-mail -e GOTRUE_SMTP_PORT=1025 -e GOTRUE_SMTP_ADMIN_EMAIL=app@example.test \
    -e GOTRUE_SMTP_SENDER_NAME=Luktie -e GOTRUE_MAILER_TEMPLATES_RECOVERY=http://luktie-templates/recovery.html \
    supabase/gotrue:v2.186.0 >/dev/null
  for _ in $(seq 60); do curl -sf localhost:9999/health >/dev/null && break; sleep 1; done
  cat $migrations | sql
  # From 14.18 on: older ones can refuse a token that was just made ("JWT issued at future", a 401 right after sign-up).
  docker run -d --name luktie-rest --label "luktie=$version" --network luktie -p 127.0.0.1:3001:3000 \
    -e PGRST_DB_URI="postgres://authenticator:$db@luktie-db:5432/postgres" -e PGRST_DB_SCHEMAS=public \
    -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$jwt" postgrest/postgrest:v14.18 >/dev/null
fi

for name in gateway next; do
  pid=$(cat "$log/$name.pid" 2>/dev/null || true)
  # Only what this script started: after a restart the number may belong to something else.
  if [ -n "$pid" ] && ps -p "$pid" -o args= 2>/dev/null | grep -qE 'e2e/gateway|next'; then kill "$pid"; fi
done
sleep 1
for port in 3100 54321; do
  if curl -s -o /dev/null "localhost:$port"; then echo "Poort $port is al in gebruik door iets anders. Stop dat eerst."; exit 1; fi
done
nohup node e2e/gateway.mjs >"$log/gateway.log" 2>&1 & echo $! >"$log/gateway.pid"

# These win over .env.local. No Cloudflare key: feedback comes from the rule-based coach.
export NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_local
export CLOUDFLARE_ACCOUNT_ID= CLOUDFLARE_API_TOKEN=
# Shows the notice and the switch. Browsers driven by a test are never counted, and the key is made up.
export NEXT_PUBLIC_POSTHOG_KEY=phc_local
node scripts/ui-review.mjs files >"$log/built.json"
npx next build >"$log/build.log" 2>&1 || { tail -30 "$log/build.log"; exit 1; }
nohup node node_modules/next/dist/bin/next start -p 3100 >"$log/next.log" 2>&1 & echo $! >"$log/next.pid"
for _ in $(seq 30); do curl -sf localhost:3100 >/dev/null && echo "App op http://localhost:3100, mail op http://localhost:8025" && exit 0; sleep 1; done
tail -20 "$log/next.log"; exit 1
