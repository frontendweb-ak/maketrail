import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { listingDraftContentSchema } from "./create-listing-draft";

const saveListingDraftSchema = z.object({
  listingId: z.string().uuid(),
  revisionId: z.string().uuid(),
  expectedUpdatedAt: z.string().datetime(),
  productName: z.string().trim().min(2).max(180).optional(),
  versionLabel: z.string().trim().min(1).max(80).optional(),
  releaseNotes: z.string().trim().max(4_000).optional(),
  content: listingDraftContentSchema,
}).strict();

export class SaveListingDraftError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "CREATOR_CAPABILITY_REQUIRED"
      | "LISTING_NOT_FOUND"
      | "DRAFT_NOT_EDITABLE"
      | "DRAFT_CHANGED",
  ) {
    super(code);
    this.name = "SaveListingDraftError";
  }
}

/**
 * Updates only a creator-owned DRAFT revision. Submitted/reviewed revisions
 * are immutable. expectedUpdatedAt prevents silent overwrites from stale tabs.
 */
export async function saveListingDraft(
  db: PrismaClient,
  authenticatedUserId: string,
  untrustedInput: unknown,
): Promise<{ listingId: string; revisionId: string; updatedAt: Date }> {
  const userId = z.string().uuid().safeParse(authenticatedUserId);
  const parsed = saveListingDraftSchema.safeParse(untrustedInput);
  if (!userId.success || !parsed.success) throw new SaveListingDraftError("INVALID_INPUT");

  const input = parsed.data;
  const expectedUpdatedAt = new Date(input.expectedUpdatedAt);
  const now = new Date();

  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId.data },
      include: { creatorProfile: true },
    });

    if (!user || user.status !== "ACTIVE" || !user.creatorProfile || user.creatorProfile.status !== "ACTIVE") {
      throw new SaveListingDraftError("CREATOR_UNAVAILABLE");
    }

    const grants = await tx.capabilityGrant.findMany({
      where: {
        userId: user.id,
        capability: "CREATOR_MANAGE_OWN_LISTING",
        revokedAt: null,
        AND: [{
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: now } },
          ],
        }],
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "CREATOR_PROFILE", scopeId: user.creatorProfile.id },
        ],
      },
      select: { id: true },
    });

    if (grants.length === 0) throw new SaveListingDraftError("CREATOR_CAPABILITY_REQUIRED");

    const listing = await tx.listing.findFirst({
      where: {
        id: input.listingId,
        status: "DRAFT",
        product: { creatorProfileId: user.creatorProfile.id },
      },
      select: { id: true, productId: true },
    });

    if (!listing) throw new SaveListingDraftError("LISTING_NOT_FOUND");

    const revision = await tx.listingRevision.findFirst({
      where: {
        id: input.revisionId,
        listingId: listing.id,
        createdByUserId: user.id,
        status: "DRAFT",
      },
      select: { id: true, updatedAt: true },
    });

    if (!revision) throw new SaveListingDraftError("DRAFT_NOT_EDITABLE");
    if (revision.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
      throw new SaveListingDraftError("DRAFT_CHANGED");
    }

    const updated = await tx.listingRevision.updateMany({
      where: {
        id: revision.id,
        listingId: listing.id,
        status: "DRAFT",
        updatedAt: expectedUpdatedAt,
      },
      data: {
        content: input.content as Prisma.InputJsonObject,
        ...(input.versionLabel ? {
          productVersionId: (await tx.productVersion.upsert({
            where: {
              productId_versionLabel: {
                productId: listing.productId,
                versionLabel: input.versionLabel,
              },
            },
            create: {
              productId: listing.productId,
              versionLabel: input.versionLabel,
              releaseNotes: input.releaseNotes,
            },
            update: { releaseNotes: input.releaseNotes },
            select: { id: true },
          })).id,
        } : {}),
      },
    });

    if (updated.count !== 1) throw new SaveListingDraftError("DRAFT_CHANGED");

    if (input.productName) {
      await tx.product.update({
        where: { id: listing.productId },
        data: { name: input.productName },
      });
    }

    const saved = await tx.listingRevision.findUniqueOrThrow({
      where: { id: revision.id },
      select: { updatedAt: true },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: user.id,
        action: "LISTING_DRAFT_UPDATED",
        resourceType: "LISTING_REVISION",
        resourceId: revision.id,
        metadata: { listingId: listing.id },
      },
    });

    return {
      listingId: listing.id,
      revisionId: revision.id,
      updatedAt: saved.updatedAt,
    };
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  });
}
