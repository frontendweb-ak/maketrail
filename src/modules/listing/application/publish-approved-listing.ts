import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const publishSchema = z.object({
  listingId: z.string().uuid(),
  revisionId: z.string().uuid(),
  reason: z.string().trim().min(10).max(1000),
}).strict();

export class PublishApprovedListingError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "PUBLISHER_UNAVAILABLE"
      | "PUBLISH_PERMISSION_REQUIRED"
      | "APPROVED_REVISION_NOT_FOUND"
      | "PUBLISHER_CONFLICT"
      | "ALREADY_PUBLISHED"
      | "PUBLICATION_CONFLICT",
  ) {
    super(code);
    this.name = "PublishApprovedListingError";
  }
}

/**
 * Publishes only the exact approved revision. Publishing is a separate duty
 * from review and is denied to the reviewer who decided this submission.
 */
export async function publishApprovedListing(
  db: PrismaClient,
  authenticatedPublisherUserId: string,
  untrustedInput: unknown,
): Promise<{ publicationId: string; listingId: string; revisionId: string; publishedAt: Date }> {
  const publisherId = z.string().uuid().safeParse(authenticatedPublisherUserId);
  const parsed = publishSchema.safeParse(untrustedInput);
  if (!publisherId.success || !parsed.success) {
    throw new PublishApprovedListingError("INVALID_INPUT");
  }

  return db.$transaction(async (tx) => {
    const publisher = await tx.user.findUnique({
      where: { id: publisherId.data },
      select: { id: true, status: true },
    });
    if (!publisher || publisher.status !== "ACTIVE") {
      throw new PublishApprovedListingError("PUBLISHER_UNAVAILABLE");
    }

    const now = new Date();
    const grant = await tx.capabilityGrant.findFirst({
      where: {
        userId: publisher.id,
        capability: "PUBLISHER_PUBLISH_APPROVED_REVISION",
        revokedAt: null,
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "LISTING", scopeId: parsed.data.listingId },
        ],
      },
      select: { id: true },
    });
    if (!grant) throw new PublishApprovedListingError("PUBLISH_PERMISSION_REQUIRED");

    const listing = await tx.listing.findUnique({
      where: { id: parsed.data.listingId },
      include: {
        category: { select: { isActive: true } },
        product: {
          select: {
            creatorProfile: {
              select: { userId: true, status: true, publicName: true },
            },
          },
        },
        revisions: {
          where: { id: parsed.data.revisionId },
          select: {
            id: true,
            status: true,
            createdByUserId: true,
            rightsDeclaration: { select: { id: true } },
            submission: {
              select: {
                id: true,
                status: true,
                assignedReviewerUserId: true,
                decisions: {
                  where: { outcome: "APPROVE" },
                  orderBy: { createdAt: "desc" },
                  take: 1,
                  select: { reviewerUserId: true },
                },
              },
            },
          },
        },
      },
    });

    const revision = listing?.revisions[0];
    if (
      !listing ||
      listing.status !== "APPROVED" ||
      listing.currentPublishedRevisionId !== null ||
      !listing.category.isActive ||
      listing.product.creatorProfile.status !== "ACTIVE" ||
      !revision ||
      revision.status !== "APPROVED" ||
      !revision.rightsDeclaration ||
      revision.submission?.status !== "APPROVED" ||
      revision.submission.assignedReviewerUserId === null ||
      revision.submission.decisions.length !== 1
    ) {
      throw new PublishApprovedListingError("APPROVED_REVISION_NOT_FOUND");
    }

    const creatorUserId = listing.product.creatorProfile.userId;
    if (
      publisher.id === creatorUserId ||
      publisher.id === revision.createdByUserId ||
      publisher.id === revision.submission.decisions[0].reviewerUserId
    ) {
      throw new PublishApprovedListingError("PUBLISHER_CONFLICT");
    }

    const contribution = await tx.listingRevision.findFirst({
      where: { listingId: listing.id, createdByUserId: publisher.id },
      select: { id: true },
    });
    const declaredConflict = await tx.listingConflict.findFirst({
      where: { listingId: listing.id, conflictedUserId: publisher.id, resolvedAt: null },
      select: { id: true },
    });
    if (contribution || declaredConflict) {
      throw new PublishApprovedListingError("PUBLISHER_CONFLICT");
    }

    const publishedAt = new Date();
    const changed = await tx.listing.updateMany({
      where: {
        id: listing.id,
        status: "APPROVED",
        currentPublishedRevisionId: null,
      },
      data: {
        status: "PUBLISHED",
        currentPublishedRevisionId: revision.id,
        acceptsInquiries: true,
      },
    });
    if (changed.count !== 1) throw new PublishApprovedListingError("PUBLICATION_CONFLICT");

    const publication = await tx.listingPublication.create({
      data: {
        listingId: listing.id,
        revisionId: revision.id,
        publisherUserId: publisher.id,
        publishedAt,
        reason: parsed.data.reason,
      },
      select: { id: true },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: publisher.id,
        action: "LISTING_PUBLISHED",
        resourceType: "LISTING",
        resourceId: listing.id,
        reason: parsed.data.reason,
        metadata: {
          publicationId: publication.id,
          revisionId: revision.id,
          reviewerUserId: revision.submission.decisions[0].reviewerUserId,
          publishedAt: publishedAt.toISOString(),
        },
      },
    });

    return {
      publicationId: publication.id,
      listingId: listing.id,
      revisionId: revision.id,
      publishedAt,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
