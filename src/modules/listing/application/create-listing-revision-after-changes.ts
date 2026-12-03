import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const createRevisionSchema = z.object({
  listingId: z.string().uuid(),
  previousRevisionId: z.string().uuid(),
}).strict();

export class CreateListingRevisionError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "CREATOR_CAPABILITY_REQUIRED"
      | "LISTING_NOT_FOUND"
      | "CHANGES_NOT_REQUESTED"
      | "REVISION_CHANGED",
  ) {
    super(code);
    this.name = "CreateListingRevisionError";
  }
}

/**
 * Starts a new editable revision only after the previous submission received
 * REQUEST_CHANGES. The reviewed revision and its decision remain immutable.
 */
export async function createListingRevisionAfterChanges(
  db: PrismaClient,
  authenticatedUserId: string,
  untrustedInput: unknown,
): Promise<{ listingId: string; revisionId: string; revisionNumber: number; updatedAt: Date }> {
  const userId = z.string().uuid().safeParse(authenticatedUserId);
  const parsed = createRevisionSchema.safeParse(untrustedInput);
  if (!userId.success || !parsed.success) throw new CreateListingRevisionError("INVALID_INPUT");

  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId.data },
      include: { creatorProfile: true },
    });
    if (!user || user.status !== "ACTIVE" || !user.creatorProfile || user.creatorProfile.status !== "ACTIVE") {
      throw new CreateListingRevisionError("CREATOR_UNAVAILABLE");
    }

    const now = new Date();
    const grant = await tx.capabilityGrant.findFirst({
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
    if (!grant) throw new CreateListingRevisionError("CREATOR_CAPABILITY_REQUIRED");

    const listing = await tx.listing.findFirst({
      where: {
        id: parsed.data.listingId,
        status: "DRAFT",
        product: { creatorProfileId: user.creatorProfile.id },
      },
      select: { id: true },
    });
    if (!listing) throw new CreateListingRevisionError("LISTING_NOT_FOUND");

    const previousRevision = await tx.listingRevision.findFirst({
      where: {
        id: parsed.data.previousRevisionId,
        listingId: listing.id,
        createdByUserId: user.id,
        status: "CHANGES_REQUESTED",
        submission: { is: { status: "CHANGES_REQUESTED" } },
      },
      select: {
        id: true,
        revisionNumber: true,
        content: true,
        productVersionId: true,
      },
    });
    if (!previousRevision) throw new CreateListingRevisionError("CHANGES_NOT_REQUESTED");

    const latestRevision = await tx.listingRevision.findFirst({
      where: { listingId: listing.id },
      orderBy: { revisionNumber: "desc" },
      select: { id: true, revisionNumber: true },
    });
    if (!latestRevision || latestRevision.id !== previousRevision.id) {
      throw new CreateListingRevisionError("REVISION_CHANGED");
    }

    const revision = await tx.listingRevision.create({
      data: {
        listingId: listing.id,
        ...(previousRevision.productVersionId
          ? { productVersionId: previousRevision.productVersionId }
          : {}),
        revisionNumber: previousRevision.revisionNumber + 1,
        status: "DRAFT",
        content: previousRevision.content as Prisma.InputJsonObject,
        createdByUserId: user.id,
      },
      select: { id: true, revisionNumber: true, updatedAt: true },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: user.id,
        action: "LISTING_REVISION_CREATED_AFTER_CHANGES",
        resourceType: "LISTING_REVISION",
        resourceId: revision.id,
        reason: "Creator created a new revision after requested changes",
        metadata: {
          listingId: listing.id,
          previousRevisionId: previousRevision.id,
          revisionNumber: revision.revisionNumber,
        },
      },
    });

    return {
      listingId: listing.id,
      revisionId: revision.id,
      revisionNumber: revision.revisionNumber,
      updatedAt: revision.updatedAt,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
