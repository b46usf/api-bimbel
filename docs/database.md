# Database Architecture

PostgreSQL is the primary database for this project. The NestJS API, Prisma schema, and root `schema.sql` are all PostgreSQL-first:

- `api/prisma/schema.prisma` uses `provider = "postgresql"`.
- `api/src/prisma.service.ts` uses `@prisma/adapter-pg`.
- `schema.sql` is the canonical PostgreSQL DDL until formal Prisma migrations are introduced.

The MySQL/MariaDB files in the repository root are for local mirror/dev export only:

- `schema.mysql.sql`
- `seed.mysql.sql`

Do not use MySQL as an active failover target for production writes. Cross-engine bidirectional sync is harder to reason about than it looks: data types, trigger behavior, constraints, and transaction semantics differ. If both databases accept writes, conflict handling becomes an application-level problem.

## Recommended Topology

```text
Next.js web
  |
NestJS API
  |
Prisma + PostgreSQL adapter
  |
PostgreSQL primary
  |
  +-- PostgreSQL standby/replica for failover
  +-- pg_dump/WAL/PITR backups to separate storage
  +-- optional MySQL read-only mirror for dev/reporting
```

Sync is not a backup. If bad writes or deletes sync immediately, the second database receives the same damage. Backups must be restorable to a previous point in time.

## Local PostgreSQL Setup

Create a PostgreSQL database and set a direct connection string:

```powershell
createdb bimbel
copy .env.example .env
```

Use this shape in `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bimbel
DIRECT_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bimbel
```

If `DATABASE_URL` uses a `prisma+postgres://...` proxy URL, keep it for application runtime and set `DIRECT_DATABASE_URL` for `psql`, `pg_dump`, and `pg_restore`.

Apply schema and seed:

```powershell
npm run db:postgres:schema
npm run db:postgres:seed
```

Seeded sample users use this password:

```text
password123
```

## Backup

Default backup uses PostgreSQL custom format and writes to `api/backups/postgres`:

```powershell
npm run db:postgres:backup
```

Plain SQL backup:

```powershell
npm run db:postgres:backup -- -Plain
```

Use `DB_BACKUP_DIR` to choose a different target:

```env
DB_BACKUP_DIR=D:\db-backups\bimbel
```

Production backup should also include managed PostgreSQL PITR/WAL archiving, not only manual dumps.

## Restore

Restore a custom-format dump:

```powershell
npm run db:postgres:restore -- -InputFile .\backups\postgres\bimbel_20260507_210000.dump
```

Restore and clean objects first:

```powershell
npm run db:postgres:restore -- -InputFile .\backups\postgres\bimbel_20260507_210000.dump -Clean
```

Restore a plain SQL backup:

```powershell
npm run db:postgres:restore -- -InputFile .\backups\postgres\bimbel_20260507_210000.sql -Plain
```

Always test restore regularly in a separate database. A backup that has not been restored is only a hope with a filename.

## MySQL Mirror

The root MySQL files can rebuild a local MariaDB/XAMPP mirror:

```powershell
Get-Content -Raw -Encoding UTF8 ..\schema.mysql.sql | C:\xampp\mysql\bin\mysql.exe --default-character-set=utf8mb4 -u root
Get-Content -Raw -Encoding UTF8 ..\seed.mysql.sql | C:\xampp\mysql\bin\mysql.exe --default-character-set=utf8mb4 -u root
```

Treat that mirror as read-only/dev data. For production resilience, use PostgreSQL replica/failover plus versioned backups.
