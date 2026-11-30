# Backups, portability and recovery

The editorial library is the main business asset. Do not assume a free or entry plan includes recoverable backups — check your Supabase plan (daily backups / point-in-time recovery are plan-dependent).

## What to back up

| Asset | Where | How |
| --- | --- | --- |
| Database | Supabase PostgreSQL | Plan backups + monthly `pg_dump` kept off-platform |
| Images | Supabase Storage bucket `media` | Monthly download of the bucket |
| Content (portable) | Admin → Exportar conteúdo | Monthly JSON + Markdown export |
| Source code | GitHub | Already versioned; optionally mirror |
| Configuration | Vercel env vars, Admin → Definições | Keep a private, encrypted copy of env var **names and where to obtain values** (never commit values) |

## Monthly routine (≈15 minutes)

```bash
# 1. Database dump (connection string from Supabase → Settings → Database)
pg_dump "$SUPABASE_DB_URL" --no-owner --no-privileges -Fc -f backup-$(date +%F).dump

# 2. Images (Supabase CLI; check `npx supabase storage --help` as the syntax may change)
npx supabase storage cp -r ss:///media ./media-backup-$(date +%F) --experimental
```
If the CLI command fails, download the bucket from the Supabase dashboard (Storage → media).
3. Admin → Exportar conteúdo → download JSON and Markdown.
4. Store everything in two places (e.g. encrypted external disk + a different cloud provider).

## Recovery

1. **Database**: create a new Supabase project (EU region), then
   `pg_restore --no-owner --no-privileges -d "$NEW_DB_URL" backup-YYYY-MM-DD.dump`
   (or run the migrations on an empty project and import the JSON export).
2. **Images**: recreate the `media` bucket (first migration does it) and upload the backup folder with the same paths.
3. **Application**: in Vercel, update `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and redeploy.
4. **Domain**: if the Vercel project was lost, import the repo again and re-add the domain (DNS records as shown by Vercel).
5. **Environment variables**: restore from your private record; generate a new `CRON_SECRET`.
6. **Administrator access**: create the user in Auth and re-insert the UUID into `admin_users`; enrol MFA again.

## Moving away from Vercel or Supabase

- The app is a standard Next.js project: it can run on any Node.js host (`npm run build && npm start`) or a container. Replace `vercel.json` cron with any scheduler calling `/api/cron/publish` with the `Authorization: Bearer $CRON_SECRET` header.
- The database is plain PostgreSQL. RLS policies use `auth.uid()`/`auth.jwt()`; on another platform you would replace Supabase Auth or keep it standalone. The JSON/Markdown exports are platform-independent.
