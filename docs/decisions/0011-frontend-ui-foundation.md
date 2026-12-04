# ADR-0011: Frontend UI foundation

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decision scope:** Web and mobile presentation foundations

## Context

Maketrail needs consistent, accessible, reusable UI across web and mobile while respecting the differences between browser and native platforms. Approved mockups are the visual source of truth for screen implementation.

## Decision

### Web

- Use **Tailwind CSS** for styling.
- Use **shadcn/ui** patterns and **Radix UI** primitives for accessible web interactions where appropriate.
- Own and maintain the application components rather than treating generated component code as an unreviewed dependency.

### Mobile

- Use **NativeWind** with **React Native** and Expo.
- Maintain platform-native interaction patterns and components.

### Shared visual foundation

- Maintain canonical design tokens in TypeScript, including color, typography, spacing, radius, elevation, and theme values.
- Support light and dark themes through the token system.
- Target **WCAG 2.2 AA** for applicable web experiences.
- Build platform-specific reusable component libraries: `web-ui` and `mobile-ui`.
- Use explicit typed props and variants. Avoid inline one-off styling, duplicated components, and premature abstractions.
- Create components when required by an approved screen or a real reuse case; do not pre-build a speculative component catalogue.
- Match approved mockups rather than independently redesigning screens.

## Consequences

- Shared tokens provide visual consistency while platform-specific components preserve native behavior.
- Component APIs and token changes require review because they affect multiple screens.
- Accessibility must be tested in actual components and workflows; selecting accessible primitives alone does not establish WCAG conformance.

## Alternatives considered

- One universal UI component library for web and native: rejected because platform semantics and interaction patterns differ.
- Unstructured per-screen styling: rejected because it creates visual drift and repeated maintenance.

## Revisit when

Design-system scale or accessibility evidence shows that the selected primitives or token architecture are inadequate.
