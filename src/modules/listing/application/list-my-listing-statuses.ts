import { type PrismaClient } from "@prisma/client";
import { z } from "zod";

const creatorListingStatusSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20),
  afterListingId: z.string().uuid().optional(),
}).strict();

export class ListMyListingStatusError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "CREATOR_CAPABILITY_REQUIRED",
  ) {
    super(code);
    this.name = "ListMyListingStatusError";
  }
}

/**
 * Returns the authenticated creator's own listing lifecycle and creator-facing
 * review feedback. Reviewer identities, internal audit events and private
 * operational notes are deliberately excluded from this read model.
 */
export async function listMyListingStatuses(
  db: PrismaClient,
  authenticatedUserId: string,
  untrustedInput: unknown = {},
) {
  const userId = z.string().uuid().safeParse(authenticatedUserId);
  const parsed = creatorListingStatusSchema.safeParse(untrustedInput);
  if (!userId.success || !parsed.success) throw new ListMyListingStatusError("INVALID_INPUT");

  const user = await db.user.findUnique({
    where: { id: userId.data },
    select: {
      id: true,
      status: true,
      creatorProfile: { select: { id: true, status: true } },
    },
  });
  if (
    !user ||
    user.status !== "ACTIVE" ||
    !user.creatorProfile ||
    user.creatorProfile.status !== "ACTIVE"
  ) {
    throw new ListMyListingStatusError("CREATOR_UNAVAILABLE");
  }

  const now = new Date();
  const grant = await db.capabilityGrant.findFirst({
    where: {
      userId: user.id,
      capability: "CREATOR_MANAGE_OWN_LISTING",
      revokedAt: null,
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
      OR: [
        { scopeType: "PLATFORM", scopeId: null },
        { scopeType: "CREATOR_PROFILE", scopeId: user.creatorProfile.id },
      ],
    },
    select: { id: true },
  });
  if (!grant) throw new ListMyListingStatusError("CREATOR_CAPABILITY_REQUIRED");

  const rows = await db.listing.findMany({
    where: {
      product: { creatorProfileId: user.creatorProfile.id },
    },
    ...(parsed.data.afterListingId
      ? { cursor: { id: parsed.data.afterListingId }, skip: 1 }
      : {}),
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: parsed.data.limit + 1,
    select: {
      id: true,
      slug: true,
      status: true,
      acceptsInquiries: true,
      updatedAt: true,
      product: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      revisions: {
        orderBy: { revisionNumber: "desc" },
        select: {
          id: true,
          revisionNumber: true,
          status: true,
          submittedAt: true,
          updatedAt: true,
          submission: {
            select: {
              id: true,
              status: true,
              submittedAt: true,
              decisions: {
                orderBy: { createdAt: "desc" },
                select: {
                  id: true,
                  outcome: true,
                  reasonCode: true,
                  explanation: true,
                  createdAt: true,
                },
              },
            },
          },
        },
      },
      publications: {
        orderBy: { publishedAt: "desc" },
        take: 1,
        select: {
          id: true,
          revisionId: true,
          publishedAt: true,
          unpublishedAt: true,
        },
      },
    },
  });

  const hasMore = rows.length > parsed.data.limit;
  const items = rows.slice(0, parsed.data.limit);

  return {
    items,
    nextCursor: hasMore && items.length > 0
      ? items[items.length - 1].id
      : null,
  };
}
