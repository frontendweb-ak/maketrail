# Maketrail

**Find solutions. Build further.**

Maketrail is a curated marketplace where development agencies discover reusable software solutions, evaluate whether they fit their needs, and contact their creators through structured inquiries.

The marketplace brings together:
- **Buyers** — initially development agencies looking for reusable software modules.
- **Creators** — independent developers and studios publishing legitimate solutions they own or are authorized to distribute and support.
- **Maketrail operators** — reviewing listings, maintaining marketplace quality and handling restricted support actions.

## Current status

**Product scope:** Inquiry-first MVP approved  
**Architecture:** Modular monolith baseline accepted in ADR-0001  
**Engineering:** Controlled first-slice implementation authorized on `develop`  
**Release boundary:** Production deployment and live public inquiry intake are not authorized

The first end-to-end outcome is: discover a published solution → evaluate it → sign in → submit a product-specific inquiry → creator responds → buyer sees the persisted response.

The MVP deliberately excludes checkout, payments, orders, quote acceptance, entitlements, managed downloads, wallets, escrow, payouts, refunds, attachments, real-time chat, organizations/team workspaces, native apps, AI features, advanced search and analytics dashboards.

## Database conventions

Prisma models use `PascalCase` and Prisma fields use `camelCase`; PostgreSQL tables, columns, enum types, indexes and constraints use explicit lowercase `snake_case` mappings. These mappings are part of the schema contract and must be preserved in future migrations. Existing database objects are renamed through forward-only migrations; never rewrite an applied migration or reset a database containing data.

## Development setup

Requirements: Node.js `>=22.15.0` and the repository-pinned pnpm `10.24.0` (available through Corepack).

1. Install dependencies from the committed lockfile:

   ```powershell
   corepack pnpm install --frozen-lockfile
   ```

2. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Start a local PostgreSQL instance and ensure `DATABASE_URL` in `.env` points to it. The example value expects a database named `maketrail`, user `maketrail`, and password `maketrail` on `localhost:5432`.

4. Validate the Prisma schema, apply the checked-in migrations, and generate the client:

   ```powershell
   corepack pnpm db:validate
   corepack pnpm db:migrate:deploy
   corepack pnpm db:generate
   ```

   For future schema changes during development, use `corepack pnpm db:migrate:dev --name <change-name>` against a local development database, review the generated migration, and commit it. Use `db:migrate:deploy` to apply committed migrations in shared or deployment environments.

5. Start the application:

   ```powershell
   corepack pnpm dev
   ```

Run the project checks with `corepack pnpm typecheck`, `corepack pnpm lint`, `corepack pnpm test`, and `corepack pnpm build`. Do not point development migration commands at a database containing data you need to preserve. CI applies the checked-in migrations to a fresh PostgreSQL service before running the application checks.

## Delivery

The active delivery plan is [Sprint 001 — inquiry-first vertical slice](docs/sprints/001-inquiry-first-vertical-slice.md). Work proceeds in dependency order, with existing implementation reused rather than rebuilt. Public intake remains gated on the legal/privacy, support, security and operational readiness requirements in the sprint plan.

## Documentation

- [Product vision](docs/product/vision.md)
- [Approved MVP scope](docs/product/mvp-scope.md)
- [Documentation index](docs/README.md)
- [Decision records](docs/decisions/README.md)
- [Sprint planning](docs/sprints/README.md)
- [Agent instructions](AGENTS.md)

## Working principles

1. Build only the approved inquiry-first MVP; do not expand into deferred commerce or future-state capabilities.
2. Treat accepted decisions and feature contracts as authoritative unless new evidence requires a formal change.
3. Reuse existing code, policies, tests and documentation; avoid duplicate implementations.
4. Enforce authorization, privacy, auditability and data integrity as part of each feature.
5. Never publish products without appropriate ownership and distribution-rights evidence.
6. Treat submitted code and packages as untrusted; never execute them as a verification shortcut.
7. Report only implementation and validation work actually completed.

## Contributing and workflow

Read [AGENTS.md](AGENTS.md) and the relevant feature specification before changing code. Implement the next approved Sprint 001 task and its acceptance criteria. Do not reopen settled architecture or product decisions without concrete evidence.

## Brand note

“Maketrail” is the working product name. Domain, company-name and trademark clearance have not been completed; do not represent the name as legally available or registered.
