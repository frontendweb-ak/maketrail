# Database conventions

**Status:** Accepted engineering standard  
**Applies to:** All Maketrail PostgreSQL schemas and Prisma migrations

## Naming

| Concern | Application / Prisma name | PostgreSQL name |
|---|---|---|
| Models / tables | `PascalCase` models | plural lowercase `snake_case` tables |
| Fields / columns | `camelCase` fields | lowercase `snake_case` columns |
| Enum types | `PascalCase` enums | singular lowercase `snake_case` types |
| Enum values | `UPPER_SNAKE_CASE` | unchanged |
| Primary keys, foreign keys, unique constraints and indexes | Explicit Prisma `map` names | lowercase `snake_case` |

Examples: `CreatorProfile` maps to `creator_profiles`; `createdAt` maps to `created_at`; `InquiryStatus` maps to `inquiry_status`.

## Prisma mapping rules

- Use `@@map("table_name")` on every model.
- Use `@map("column_name")` whenever a Prisma field differs from its PostgreSQL column name.
- Map enum types with `@@map("enum_type")`.
- Give primary keys, unique constraints and indexes explicit, stable names with Prisma `map` arguments.
- Keep application code on Prisma model and field names; raw SQL must use PostgreSQL names.

## Migration safety

1. Never modify a migration that has been applied in any shared or persistent environment.
2. Make schema changes through reviewed, forward-only migrations.
3. Preserve existing data; use explicit rename operations rather than drop-and-recreate when changing identifiers.
4. Verify the complete migration chain on a fresh PostgreSQL database.
5. Verify the new migration against a database that has already applied the previous migration.
6. Keep Prisma schema mappings, migration SQL, generated client, CI and setup documentation synchronized.
7. Do not use `prisma db push` as a replacement for the migration workflow.

This standard is in effect from the initial schema baseline onward. Future changes require an explicit decision record if they depart from it.
