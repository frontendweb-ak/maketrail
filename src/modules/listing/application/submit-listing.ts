import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const submitListingSchema = z.object({
  listingId: z.string().uuid(),
  revisionId: z.string().uuid(),
  expectedUpdatedAt: z.string().datetime(),
  rightsDeclarationAccepted: z.literal(true),
  creatorTermsAccepted: z.literal(true),
}).strict();

const RIGHTS_DECLARATION_VERSION = "developer-tools-rights-v1";
const CREATOR_TERMS_VERSION = "maketrail-creator-terms-v1";
const RIGHTS_DECLARATION_TEXT =
  "I declare that I own or am authorized to distribute and offer this product and its submitted materials. I have identified applicable third-party components and license restrictions to the best of my knowledge. I will promptly notify Maketrail if this authority changes. I understand that this declaration is not independent verification or legal certification.";

const requiredText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export function getDeveloperToolsSubmissionMissingFields(
  content: Record<string, unknown>,
  hasMatchingProductVersion: boolean,
): string[] {
  const missingFields: string[] = [];
  const requiredFields: Array<[string, unknown]> = [
    ["summary", content.summary],
    ["problemUseCase", content.problemUseCase],
    ["audience", content.audience],
    ["description", content.description],
    ["licenseName", content.licenseName],
    ["licenseUrl", content.licenseUrl],
    ["deliveryMethod", content.deliveryMethod],
    ["supportScope", content.supportScope],
    ["maintenanceStatus", content.maintenanceStatus],
  ];
  for (const [field, value] of requiredFields) {
    if (!requiredText(value)) missingFields.push(field);
  }
  if (!Array.isArray(content.technologyTags) || !content.technologyTags.some(requiredText)) {
    missingFields.push("technologyTags");
  }
  if (!Array.isArray(content.supportedEnvironments) || !content.supportedEnvironments.some(requiredText)) {
    missingFields.push("supportedEnvironments");
  }
  if (!["FREE", "FIXED_PRICE", "QUOTE_REQUIRED", "UNDISCLOSED"].includes(String(content.priceModel))) {
    missingFields.push("priceModel");
  }
  if (content.priceModel === "FIXED_PRICE") {
    if (typeof content.priceAmount !== "number" || !Number.isFinite(content.priceAmount) || content.priceAmount < 0) {
      missingFields.push("priceAmount");
    }
    if (typeof content.currency !== "string" || !/^[A-Z]{3}$/.test(content.currency)) {
      missingFields.push("currency");
    }
  }
  if (!hasMatchingProductVersion) missingFields.push("versionLabel");
  return missingFields;
}

export function getRevisionSubmissionBlocker(input: {
  revisionId: string;
  revisionNumber: number;
  latestRevisionId: string | null;
  previousRevisionStatus?: string | null;
  previousSubmissionStatus?: string | null;
}): "REVISION_NOT_LATEST" | "RESUBMISSION_NOT_ELIGIBLE" | null {
  if (input.latestRevisionId !== input.revisionId) return "REVISION_NOT_LATEST";
  if (
    input.revisionNumber > 1 &&
    (input.previousRevisionStatus !== "CHANGES_REQUESTED" ||
      input.previousSubmissionStatus !== "CHANGES_REQUESTED")
  ) {
    return "RESUBMISSION_NOT_ELIGIBLE";
  }
  return null;
}

export class SubmitListingError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "CREATOR_CAPABILITY_REQUIRED"
      | "LISTING_NOT_FOUND"
      | "DRAFT_NOT_EDITABLE"
      | "DRAFT_CHANGED"
      | "PROFILE_INCOMPLETE"
      | "CATEGORY_NOT_SUPPORTED"
      | "SUBMISSION_INCOMPLETE"
      | "REVISION_NOT_LATEST"
      | "RESUBMISSION_NOT_ELIGIBLE",
    public readonly missingFields: string[] = [],
  ) {
    super(code);
    this.name = "SubmitListingError";
  }
}

/**
 * Submits the exact current draft revision for review. The revision is frozen
 * by status transition; later creator changes must use a separate revision.
 */
export async function submitListing(
  db: PrismaClient,
  authenticatedUserId: string,
  untrustedInput: unknown,
): Promise<{ submissionId: string; listingId: string; revisionId: string; submittedAt: Date }> {
  const userId = z.string().uuid().safeParse(authenticatedUserId);
  const parsed = submitListingSchema.safeParse(untrustedInput);
  if (!userId.success || !parsed.success) throw new SubmitListingError("INVALID_INPUT");

  const input = parsed.data;
  const expectedUpdatedAt = new Date(input.expectedUpdatedAt);
  const now = new Date();

  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId.data },
      include: { creatorProfile: true },
    });

    if (!user || user.status !== "ACTIVE" || !user.creatorProfile || user.creatorProfile.status !== "ACTIVE") {
      throw new SubmitListingError("CREATOR_UNAVAILABLE");
    }
    if (!user.creatorProfile.publicName.trim()) throw new SubmitListingError("PROFILE_INCOMPLETE");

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
    if (grants.length === 0) throw new SubmitListingError("CREATOR_CAPABILITY_REQUIRED");

    const listing = await tx.listing.findFirst({
      where: {
        id: input.listingId,
        status: "DRAFT",
        product: { creatorProfileId: user.creatorProfile.id },
      },
      include: {
        category: { select: { slug: true } },
        product: {
          select: { id: true },
        },
      },
    });
    if (!listing) throw new SubmitListingError("LISTING_NOT_FOUND");
    if (listing.category.slug !== "developer-tools") throw new SubmitListingError("CATEGORY_NOT_SUPPORTED");

    const revision = await tx.listingRevision.findFirst({
      where: {
        id: input.revisionId,
        listingId: listing.id,
        createdByUserId: user.id,
        status: "DRAFT",
      },
      select: {
        id: true,
        revisionNumber: true,
        content: true,
        updatedAt: true,
        productVersionId: true,
        productVersion: { select: { productId: true } },
      },
    });
    if (!revision) throw new SubmitListingError("DRAFT_NOT_EDITABLE");
    if (revision.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
      throw new SubmitListingError("DRAFT_CHANGED");
    }

    // Only the newest revision may be submitted. Revisions after the initial
    // draft must directly follow a creator-visible CHANGES_REQUESTED decision.
    const latestRevision = await tx.listingRevision.findFirst({
      where: { listingId: listing.id },
      orderBy: { revisionNumber: "desc" },
      select: { id: true, revisionNumber: true },
    });
    let previousRevisionStatus: string | null = null;
    let previousSubmissionStatus: string | null = null;
    if (revision.revisionNumber > 1) {
      const previousRevision = await tx.listingRevision.findFirst({
        where: {
          listingId: listing.id,
          revisionNumber: revision.revisionNumber - 1,
        },
        select: {
          status: true,
          submission: { select: { status: true } },
        },
      });
      previousRevisionStatus = previousRevision?.status ?? null;
      previousSubmissionStatus = previousRevision?.submission?.status ?? null;
    }
    const submissionBlocker = getRevisionSubmissionBlocker({
      revisionId: revision.id,
      revisionNumber: revision.revisionNumber,
      latestRevisionId: latestRevision?.id ?? null,
      previousRevisionStatus,
      previousSubmissionStatus,
    });
    if (submissionBlocker) throw new SubmitListingError(submissionBlocker);

    const contentValue: unknown = revision.content;
    const content = (
      typeof contentValue === "object" &&
      contentValue !== null &&
      !Array.isArray(contentValue)
    ) ? contentValue as Record<string, unknown> : {};
    const hasMatchingProductVersion = revision.productVersion?.productId === listing.product.id;
    const missingFields = getDeveloperToolsSubmissionMissingFields(content, hasMatchingProductVersion);

    if (missingFields.length > 0) {
      throw new SubmitListingError("SUBMISSION_INCOMPLETE", missingFields);
    }

    const submittedAt = new Date();
    const updated = await tx.listingRevision.updateMany({
      where: {
        id: revision.id,
        listingId: listing.id,
        createdByUserId: user.id,
        status: "DRAFT",
        updatedAt: expectedUpdatedAt,
      },
      data: { status: "SUBMITTED", submittedAt },
    });
    if (updated.count !== 1) throw new SubmitListingError("DRAFT_CHANGED");

    await tx.rightsDeclaration.create({
      data: {
        revisionId: revision.id,
        declaredByUserId: user.id,
        declarationVersion: RIGHTS_DECLARATION_VERSION,
        declarationText: RIGHTS_DECLARATION_TEXT,
        context: { creatorTermsVersion: CREATOR_TERMS_VERSION },
      },
    });

    const submission = await tx.listingSubmission.create({
      data: {
        listingId: listing.id,
        revisionId: revision.id,
        submittedByUserId: user.id,
        status: "SUBMITTED",
        submittedAt,
      },
      select: { id: true },
    });

    const listingUpdate = await tx.listing.updateMany({
      where: { id: listing.id, status: "DRAFT" },
      data: { status: "IN_REVIEW", acceptsInquiries: false },
    });
    if (listingUpdate.count !== 1) throw new SubmitListingError("DRAFT_CHANGED");

    await tx.auditEvent.create({
      data: {
        actorUserId: user.id,
        action: "LISTING_SUBMITTED",
        resourceType: "LISTING",
        resourceId: listing.id,
        reason: "Creator submitted a Developer Tools listing revision for review",
        metadata: {
          submissionId: submission.id,
          revisionId: revision.id,
          rightsDeclarationVersion: RIGHTS_DECLARATION_VERSION,
          creatorTermsVersion: CREATOR_TERMS_VERSION,
        },
      },
    });

    return { submissionId: submission.id, listingId: listing.id, revisionId: revision.id, submittedAt };
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  });
}
