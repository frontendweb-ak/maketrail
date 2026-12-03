import { type PrismaClient } from "@prisma/client";
import { z } from "zod";

const reviewerQueueInputSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20),
  afterSubmissionId: z.string().uuid().optional(),
}).strict();

export class ListAssignedReviewsError extends Error {
  constructor(public readonly code: "INVALID_INPUT" | "REVIEWER_UNAVAILABLE" | "REVIEWER_PERMISSION_REQUIRED") {
    super(code);
    this.name = "ListAssignedReviewsError";
  }
}

/**
 * Returns only the reviewer's currently assigned, in-review submissions.
 * Permission and conflict checks are repeated for every page; client-side
 * route guards are not an authorization boundary.
 */
export async function listAssignedListingReviews(
  db: PrismaClient,
  authenticatedReviewerUserId: string,
  untrustedInput: unknown = {},
) {
  const reviewerId = z.string().uuid().safeParse(authenticatedReviewerUserId);
  const parsed = reviewerQueueInputSchema.safeParse(untrustedInput);
  if (!reviewerId.success || !parsed.success) throw new ListAssignedReviewsError("INVALID_INPUT");

  const reviewer = await db.user.findUnique({
    where: { id: reviewerId.data },
    select: { id: true, status: true },
  });
  if (!reviewer || reviewer.status !== "ACTIVE") {
    throw new ListAssignedReviewsError("REVIEWER_UNAVAILABLE");
  }

  const now = new Date();
  const platformGrant = await db.capabilityGrant.findFirst({
    where: {
      userId: reviewer.id,
      capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION",
      scopeType: "PLATFORM",
      scopeId: null,
      revokedAt: null,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
  });

  const page = await db.listingSubmission.findMany({
    where: {
      assignedReviewerUserId: reviewer.id,
      status: "IN_REVIEW",
      ...(parsed.data.afterSubmissionId
        ? { id: { not: parsed.data.afterSubmissionId } }
        : {}),
      listing: {
        status: "IN_REVIEW",
        product: { creatorProfile: { userId: { not: reviewer.id } } },
        revisions: { none: { createdByUserId: reviewer.id } },
      },
      revision: {
        status: "IN_REVIEW",
        createdByUserId: { not: reviewer.id },
      },
    },
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
    ...(parsed.data.afterSubmissionId
      ? { cursor: { id: parsed.data.afterSubmissionId }, skip: 1 }
      : {}),
    take: parsed.data.limit + 1,
    select: {
      id: true,
      submittedAt: true,
      assignedAt: true,
      listing: {
        select: {
          id: true,
          slug: true,
          product: {
            select: {
              name: true,
              creatorProfile: { select: { publicName: true } },
            },
          },
          category: { select: { name: true, slug: true } },
        },
      },
      revision: {
        select: {
          id: true,
          revisionNumber: true,
          submittedAt: true,
          content: true,
          rightsDeclaration: {
            select: {
              declarationVersion: true,
              declarationText: true,
              context: true,
              acceptedAt: true,
            },
          },
          rightsEvidence: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              label: true,
              referenceUrl: true,
              description: true,
              createdAt: true,
            },
          },
        },
      },
      submittedByUserId: true,
    },
  });

  const hasMore = page.length > parsed.data.limit;
  const candidates = page.slice(0, parsed.data.limit);
  const listingIds = candidates.map((item) => item.listing.id);

  const [listingGrants, conflicts] = await Promise.all([
    platformGrant || listingIds.length === 0
      ? Promise.resolve([])
      : db.capabilityGrant.findMany({
          where: {
            userId: reviewer.id,
            capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION",
            scopeType: "LISTING",
            scopeId: { in: listingIds },
            revokedAt: null,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          },
          select: { scopeId: true },
        }),
    listingIds.length === 0
      ? Promise.resolve([])
      : db.listingConflict.findMany({
          where: {
            listingId: { in: listingIds },
            conflictedUserId: reviewer.id,
            resolvedAt: null,
          },
          select: { listingId: true },
        }),
  ]);

  const grantedListingIds = new Set(listingGrants.map((grant) => grant.scopeId));
  const conflictedListingIds = new Set(conflicts.map((conflict) => conflict.listingId));

  const items = candidates
    .filter((item) =>
      item.submittedByUserId !== reviewer.id &&
      (platformGrant || grantedListingIds.has(item.listing.id)) &&
      !conflictedListingIds.has(item.listing.id)
    )
    .map(({ submittedByUserId: _submitter, ...item }) => item);

  return {
    items,
    nextCursor: hasMore && candidates.length > 0
      ? candidates[candidates.length - 1].id
      : null,
  };
}
