import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const httpsUrlSchema = z.string().url().max(2_000).refine(
  (value) => value.startsWith("https://"),
  "URL must use HTTPS",
);

export const listingDraftContentSchema = z.object({
  summary: z.string().trim().max(300).optional(),
  problemUseCase: z.string().trim().max(2_000).optional(),
  audience: z.string().trim().max(500).optional(),
  description: z.string().trim().max(8_000).optional(),
  technologyTags: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  supportedEnvironments: z.array(z.string().trim().min(1).max(120)).max(30).optional(),
  dependencies: z.array(z.string().trim().min(1).max(180)).max(50).optional(),
  prerequisites: z.string().trim().max(2_000).optional(),
  limitations: z.string().trim().max(2_000).optional(),
  demoUrl: httpsUrlSchema.optional(),
  documentationUrl: httpsUrlSchema.optional(),
  licenseName: z.string().trim().max(160).optional(),
  licenseUrl: httpsUrlSchema.optional(),
  priceModel: z.enum(["FREE", "FIXED_PRICE", "QUOTE_REQUIRED", "UNDISCLOSED"]).optional(),
  priceAmount: z.number().finite().nonnegative().optional(),
  currency: z.string().trim().length(3).toUpperCase().optional(),
  deliveryMethod: z.string().trim().max(500).optional(),
  supportScope: z.string().trim().max(1_000).optional(),
  maintenanceStatus: z.string().trim().max(300).optional(),
}).strict();

const createListingDraftSchema = z.object({
  productName: z.string().trim().min(2).max(180),
  categorySlug: z.literal("developer-tools"),
  listingSlug: z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  versionLabel: z.string().trim().min(1).max(80).optional(),
  releaseNotes: z.string().trim().max(4_000).optional(),
  content: listingDraftContentSchema.default({}),
}).strict();

export type CreateListingDraftInput = z.infer<typeof createListingDraftSchema>;

export class CreateListingDraftError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "CREATOR_CAPABILITY_REQUIRED"
      | "CATEGORY_UNAVAILABLE"
      | "LISTING_SLUG_UNAVAILABLE",
  ) {
    super(code);
    this.name = "CreateListingDraftError";
  }
}

/**
 * Creates a private first draft. The creator identity is supplied by the
 * authenticated server-side principal; ownership and capability are checked
 * again inside the transaction. An incomplete draft is intentionally allowed.
 */
export async function createListingDraft(
  db: PrismaClient,
  authenticatedUserId: string,
  untrustedInput: unknown,
): Promise<{ listingId: string; revisionId: string; revisionNumber: number; updatedAt: Date }> {
  const userId = z.string().uuid().safeParse(authenticatedUserId);
  const parsed = createListingDraftSchema.safeParse(untrustedInput);
  if (!userId.success || !parsed.success) {
    throw new CreateListingDraftError("INVALID_INPUT");
  }

  const input = parsed.data;
  const now = new Date();

  try {
    return await db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId.data },
        include: { creatorProfile: true },
      });

      if (!user || user.status !== "ACTIVE" || !user.creatorProfile || user.creatorProfile.status !== "ACTIVE") {
        throw new CreateListingDraftError("CREATOR_UNAVAILABLE");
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

      if (grants.length === 0) {
        throw new CreateListingDraftError("CREATOR_CAPABILITY_REQUIRED");
      }

      const category = await tx.category.findFirst({
        where: { slug: input.categorySlug, isActive: true },
        select: { id: true },
      });

      if (!category) throw new CreateListingDraftError("CATEGORY_UNAVAILABLE");

      const existingListing = await tx.listing.findUnique({
        where: { slug: input.listingSlug },
        select: { id: true },
      });
      if (existingListing) throw new CreateListingDraftError("LISTING_SLUG_UNAVAILABLE");

      const product = await tx.product.create({
        data: {
          creatorProfileId: user.creatorProfile.id,
          name: input.productName,
        },
        select: { id: true },
      });

      const productVersion = input.versionLabel
        ? await tx.productVersion.create({
            data: {
              productId: product.id,
              versionLabel: input.versionLabel,
              releaseNotes: input.releaseNotes,
            },
            select: { id: true },
          })
        : null;

      const listing = await tx.listing.create({
        data: {
          productId: product.id,
          categoryId: category.id,
          slug: input.listingSlug,
          status: "DRAFT",
          acceptsInquiries: false,
        },
        select: { id: true },
      });

      const revision = await tx.listingRevision.create({
        data: {
          listingId: listing.id,
          ...(productVersion ? { productVersionId: productVersion.id } : {}),
          revisionNumber: 1,
          status: "DRAFT",
          content: input.content as Prisma.InputJsonObject,
          createdByUserId: user.id,
        },
        select: { id: true, revisionNumber: true, updatedAt: true },
      });
      await tx.auditEvent.create({
        data: {
          actorUserId: user.id,
          action: "LISTING_DRAFT_CREATED",
          resourceType: "LISTING",
          resourceId: listing.id,
          metadata: {
            productId: product.id,
            revisionId: revision.id,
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
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new CreateListingDraftError("LISTING_SLUG_UNAVAILABLE");
    }
    throw error;
  }
}
