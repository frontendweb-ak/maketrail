# ADR-0009: Application platforms and boundaries

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decision scope:** Application platform architecture

## Context

Maketrail needs a public discovery and purchasing experience, authenticated buyer and creator workflows, internal operations capabilities, and a mobile experience. These surfaces have different access patterns and operational responsibilities, but should share stable contracts and visual foundations.

## Decision

- Use **Next.js, React, and TypeScript** for web applications.
- Use **Expo, React Native, and TypeScript** for the mobile application.
- Keep the public marketplace, authenticated workspace, and internal operations surfaces as separately deployable web applications:
  - `marketplace-web`
  - `workspace-web`
  - `operations-web`
- Maintain a single role-aware mobile application in `mobile`.
- Share API contracts, design tokens, and platform-neutral utilities where appropriate.
- Keep platform-specific UI implementations separate. Web UI must not be imported into the mobile application, and mobile UI must not be imported into web applications.

## Consequences

- Web and mobile can evolve and deploy independently.
- Shared contracts and tokens reduce drift without forcing platform-specific UI into one implementation.
- Authentication, authorization, and role access must be enforced by trusted backend services; hiding UI alone is not authorization.
- The number of deployable applications introduces build and release coordination that must be managed by workspace tooling.

## Alternatives considered

- A single web application containing all surfaces: simpler initially, but weaker deployment and operational boundaries.
- A single cross-platform UI implementation: rejected because web and native interaction/accessibility requirements differ.

## Revisit when

Product validation demonstrates that one or more application boundaries create unnecessary operational cost, or a platform requirement materially changes.
