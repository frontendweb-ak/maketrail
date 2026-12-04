# Sprint planning

## Current phase: validation plus development foundation

Market validation remains necessary to confirm the first buyer problem and product wedge. In parallel, the owner has authorized a bounded engineering-foundation task based on the accepted architecture decisions. This does not authorize speculative marketplace feature development or unapproved infrastructure.

### Validation cycle — 30 days

**Goal:** collect enough buyer, creator, product, and transaction evidence to select a narrow initial marketplace problem.

Workstreams, schedule, interview prompts, metrics, and decision criteria are in [the market validation plan](../strategy/market-validation.md).

### Authorized engineering foundation

**Goal:** prepare the repository for implementation using the accepted ADRs, without inventing product scope.

**Progress:** architecture records and initial root workspace configuration have been added on the `chore/architecture-baseline` branch. The workspace has not yet been installed or validated in a local environment.

Remaining work:
1. Install dependencies and generate the pnpm lockfile.
2. Add shared lint, formatting, and test conventions.
3. Add the minimum app/package scaffolding needed to verify workspace boundaries.
4. Add a minimal CI workflow and verify workspace commands.
5. Record exact setup commands and actual validation results.

Do not add backend infrastructure, database, authentication provider, cloud resources, payment integrations, or marketplace features as part of this foundation task. Keep packages minimal; do not create speculative component catalogues or empty abstractions.

### Weekly review format

At each weekly review, record:
- Goal and planned outcomes.
- Completed work and links/evidence.
- Buyer interviews and qualified requirements.
- Creator interviews and qualified products.
- Transactions and integration outcomes.
- Risks, blockers, and changed assumptions.
- Next week's priorities.

Do not mark an activity complete without evidence.

## Product engineering sprints

Product feature sprints require an agreed MVP scope and feature specification. Each sprint must have a goal, prioritized issues, dependencies, acceptance criteria, test expectations, and a demo/review outcome.
