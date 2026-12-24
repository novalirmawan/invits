#!/usr/bin/env bash
# Menguji migrasi di PostgreSQL lokal (bukan Supabase). Database uji dibuat
# ulang setiap kali. Atur koneksi lewat PGHOST, PGPORT, dan PGUSER.
set -euo pipefail
cd "$(dirname "$0")/.."
db=invits_uji
export PGOPTIONS="-c client_min_messages=warning"

psql -qd postgres -c "drop database if exists $db" -c "create database $db"
for role in anon authenticated service_role supabase_auth_admin; do
  psql -qd postgres -c "drop role if exists $role"
done
psql -qd "$db" -v ON_ERROR_STOP=1 -f tests/tiruan-supabase.sql
for file in migrations/*.sql; do
  psql -qd "$db" -v ON_ERROR_STOP=1 -f "$file"
done
psql -qd "$db" -f tests/keamanan.sql
echo "Semua uji keamanan lolos."
