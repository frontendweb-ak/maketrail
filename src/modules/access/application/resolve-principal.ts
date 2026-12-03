import type { PrismaClient } from "@prisma/client";
import type { Principal, PrincipalKind } from "../domain/authorization";

/**
 * A verified identity must be constructed only by a trusted server-side
 * authentication adapter after validating issuer, audience, signature,
 * expiry and the provider's subject claim. Never build this from request data.
 */
export interface VerifiedExternalIdentity {
  readonly issuer: string;
  readonly subject: string;
}

const capabilityMap = {
  CREATOR_MANAGE_OWN_LISTING: { role: "CREATOR", capability: null },
  CREATOR_RESPOND_TO_ROUTED_INQUIRY: {
    role: "CREATOR",
    capability: "creator.respond_to_routed_inquiry",
  },
  REVIEWER_REVIEW_ASSIGNED_SUBMISSION: {
    role: "REVIEWER",
    capability: "reviewer.review_assigned_submission",
  },
  OPERATIONS_ASSIGN_LISTING_REVIEWER: { role: null, capability: "operations.assign_listing_reviewer" },
  PUBLISHER_PUBLISH_APPROVED_REVISION: {
    role: "PUBLISHER",
    capability: "publisher.publish_approved_revision",
  },
  SUPPORT_HANDLE_ASSIGNED_CASE: {
    role: "SUPPORT",
    capability: "support.handle_assigned_case",
  },
  SUPPORT_REASSIGN_CASE: { role: "SUPPORT", capability: null },
  OPERATIONS_SUSPEND_OR_RESTORE_LISTING: { role: null, capability: "operations.suspend_or_restore_listing" },
  ACCESS_GRANT_OR_REVOKE_CAPABILITY: { role: null, capability: "access.grant_or_revoke_capability" },
  ADMIN_EMERGENCY_ACCESS: { role: null, capability: "admin.emergency_access" },
} as const;

const visitor: Principal = {
  userId: null,
  roles: ["VISITOR"],
  capabilities: [],
};

/**
 * Resolves an already-verified external identity into Maketrail authorization.
 *
 * Only active, non-expired PLATFORM grants are placed in the global principal.
 * Resource-scoped grants must be checked against their resource in the
 * application use case; flattening them here would leak authority across
 * unrelated listings, creator profiles or inquiries.
 */
export async function resolvePrincipal(
  db: PrismaClient,
  identity: VerifiedExternalIdentity | null,
  now: Date = new Date(),
): Promise<Principal> {
  if (
    !identity ||
    !identity.issuer.trim() ||
    !identity.subject.trim() ||
    identity.issuer.length > 500 ||
    identity.subject.length > 500
  ) {
    return visitor;
  }

  const externalIdentity = await db.externalIdentity.findUnique({
    where: {
      issuer_subject: {
        issuer: identity.issuer,
        subject: identity.subject,
      },
    },
    select: {
      user: {
        select: {
          id: true,
          status: true,
          grantsReceived: {
            where: {
              scopeType: "PLATFORM",
              scopeId: null,
              revokedAt: null,
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            },
            select: { capability: true },
          },
        },
      },
    },
  });

  const user = externalIdentity?.user;
  if (!user || user.status !== "ACTIVE") return visitor;

  const roles = new Set<PrincipalKind>(["BUYER"]);
  const capabilities = new Set<string>();

  for (const grant of user.grantsReceived) {
    const mapped = capabilityMap[grant.capability];
    if (!mapped) continue;
    if (mapped.role) roles.add(mapped.role);
    if (mapped.capability) capabilities.add(mapped.capability);
  }

  return {
    userId: user.id,
    roles: [...roles],
    capabilities: [...capabilities],
  };
}
