import {
  type Capability,
  type CapabilityScopeType,
  type Prisma,
} from "@prisma/client";

export interface CapabilityGrantScope {
  scopeType: CapabilityScopeType;
  scopeId: string | null;
}

export interface ActiveCapabilityGrant extends CapabilityGrantScope {
  capability: Capability;
}

/**
 * Reads only currently active grants for the requested actor, capabilities and
 * explicit resource scopes. Callers must derive scope IDs from trusted records,
 * never request payloads. Role assignment is intentionally outside this helper.
 */
export async function findActiveCapabilityGrants(
  tx: Pick<Prisma.TransactionClient, "capabilityGrant">,
  userId: string,
  capabilities: readonly Capability[],
  scopes: readonly CapabilityGrantScope[],
  now = new Date(),
): Promise<ActiveCapabilityGrant[]> {
  if (capabilities.length === 0 || scopes.length === 0) return [];

  return tx.capabilityGrant.findMany({
    where: {
      userId,
      capability: { in: [...capabilities] },
      revokedAt: null,
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
      OR: scopes.map(({ scopeType, scopeId }) => ({ scopeType, scopeId })),
    },
    select: { capability: true, scopeType: true, scopeId: true },
  });
}

export async function findActiveCapabilities(
  tx: Pick<Prisma.TransactionClient, "capabilityGrant">,
  userId: string,
  capabilities: readonly Capability[],
  scopes: readonly CapabilityGrantScope[],
  now = new Date(),
): Promise<Set<Capability>> {
  const grants = await findActiveCapabilityGrants(tx, userId, capabilities, scopes, now);
  return new Set(grants.map(({ capability }) => capability));
}

export async function hasActiveCapability(
  tx: Pick<Prisma.TransactionClient, "capabilityGrant">,
  userId: string,
  capability: Capability,
  scopes: readonly CapabilityGrantScope[],
  now = new Date(),
): Promise<boolean> {
  const grants = await findActiveCapabilities(tx, userId, [capability], scopes, now);
  return grants.has(capability);
}
