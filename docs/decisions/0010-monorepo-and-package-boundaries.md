# ADR-0010: Monorepo and package boundaries

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decision scope:** Repository and workspace structure

## Context

The approved application structure has multiple web surfaces and a mobile application. They need coordinated dependency management, consistent tooling, and explicit reuse boundaries without coupling unrelated application logic.

## Decision

Use **pnpm Workspaces** with **Turborepo**.

Initial application directories:

```text
apps/
  marketplace-web/
  workspace-web/
  operations-web/
  mobile/
```

Initial shared package boundaries:

```text
packages/
  api-contracts/
  api-client/
  validation/
  design-tokens/
  web-ui/
  mobile-ui/
  shared-utils/
  types/
  typescript-config/
```

Package responsibilities:

- `api-contracts`: generated or hand-authored API contract types; no runtime application behavior.
- `api-client`: typed transport and API integration shared where platform-compatible.
- `validation`: reusable schemas and validation rules that are genuinely shared.
- `design-tokens`: canonical, platform-neutral design values and theme definitions.
- `web-ui`: accessible reusable web components and compositions.
- `mobile-ui`: reusable React Native components and compositions.
- `shared-utils`: platform-neutral utilities only.
- `types`: shared domain types only when they do not duplicate API contract definitions.
- `typescript-config`: centrally maintained TypeScript configuration presets.

## Boundary rules

1. No circular package dependencies.
2. Applications may depend on shared packages; shared packages must not depend on applications.
3. Do not put application-specific business logic in shared packages.
4. Do not import web UI into mobile or mobile UI into web.
5. Expose intentional package entry points; do not rely on deep imports into package internals.
6. Add a package only when a real consumer and responsibility exist. The list above is the planned initial boundary map, not a requirement to create empty packages prematurely.

## Consequences

- Tooling and dependency versions can be coordinated.
- Reuse is explicit and reviewable.
- Workspace configuration and dependency boundaries need automated checks as the repository grows.

## Alternatives considered

- Separate repositories: stronger isolation, but more friction for coordinated changes and shared contracts at this stage.
- A monorepo without task orchestration: possible, but less suitable for coordinated builds and caching as the workspace grows.

## Revisit when

Repository scale, team ownership, or deployment constraints show that a different workspace strategy is materially better.
