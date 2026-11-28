#!/usr/bin/env bash
# Apply the Supabase stub, all migrations and the RLS checks to a throwaway
# PostgreSQL database. Usage: DATABASE_URL=postgres://... scripts/verify-db.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DATABASE_URL:?DATABASE_URL must point to an empty PostgreSQL database}"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f supabase/tests/supabase-stub.sql
for f in supabase/migrations/*.sql; do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f"
done
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f supabase/tests/rls.sql
