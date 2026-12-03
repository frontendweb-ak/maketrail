import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const decideReviewSchema = z.object({
  submissionId: z.string().uuid(),
  outcome: z.enum(["REQUEST_CHANGES", "REJECT", "APPROVE"]),
  explanation: z.string().trim().min(20).max(4000),
  reasonCode: z.string().trim().min(2).max(80).optional(),
  checklist: z.record(z.string(), z.boolean()).optional(),
}).strict();

const REVIEW_POLICY_VERSION = "developer-tools-review-v1";

export class DecideListingReviewError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "REVIEWER_UNAVAILABLE"
      | "REVIEWER_PERMISSION_REQUIRED"
      | "SUBMISSION_NOT_ASSIGNED"
      | "SUBMISSION_NOT_IN_REVIEW"
      | "REVIEWER_SELF_CONFLICT"
      | "REVIEWER_DECLARED_CONFLICT"
      | "DECISION_REASON_REQUIRED"
      | "DECISION_CONFLICT",
  ) {
    super(code);
    this.name = "DecideListingReviewError";
  }
}

function validateDecisionInput(input: z.infer<typeof decideReviewSchema>): void {
  if (input.outcome !== "APPROVE" && !input.reasonCode) {
    throw new DecideListingReviewError("DECISION_REASON_REQUIRED");
  }
}

async function hasReviewCapability(
  tx: Prisma.TransactionClient,
  reviewerUserId: string,
  listingId: string,
): Promise<boolean> {
  const now = new Date();
  const grant = await tx.capabilityGrant.findFirst({
    where: {
      userId: reviewerUserId,
      capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION",
      revokedAt: null,
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
      OR: [
        { scopeType: "PLATFORM", scopeId: null },
        { scopeType: "LISTING", scopeId: listingId },
      ],
    },
    select: { id: true },
  });
  return Boolean(grant);
}

/**
 * Records an append-only review decision for the exact assigned revision.
 * Reviewer permission, assignment and conflict status are rechecked at decision
 * time; a prior assignment is not treated as permanent authorization.
 */
export async function decideListingReview(
  db: PrismaClient,
  authenticatedReviewerUserId: string,
  untrustedInput: unknown,
): Promise<{ decisionId: string; submissionId: string; outcome: "REQUEST_CHANGES" | "REJECT" | "APPROVE"; decidedAt: Date }> {
  const reviewerId = z.string().uuid().safeParse(authenticatedReviewerUserId);
  const parsed = decideReviewSchema.safeParse(untrustedInput);
  if (!reviewerId.success || !parsed.success) {
    throw new DecideListingReviewError("INVALID_INPUT");
  }
  validateDecisionInput(parsed.data);

  return db.$transaction(async (tx) => {
    const reviewer = await tx.user.findUnique({
      where: { id: reviewerId.data },
      select: { id: true, status: true },
    });
    if (!reviewer || reviewer.status !== "ACTIVE") {
      throw new DecideListingReviewError("REVIEWER_UNAVAILABLE");
    }

    const submission = await tx.listingSubmission.findUnique({
      where: { id: parsed.data.submissionId },
      include: {
        listing: {
          select: {
            id: true,
            product: { select: { creatorProfile: { select: { userId: true } } } },
          },
        },
        revision: { select: { id: true, status: true } },
      },
    });
    if (
      !submission ||
      submission.assignedReviewerUserId !== reviewer.id
    ) {
      throw new DecideListingReviewError("SUBMISSION_NOT_ASSIGNED");
    }
    if (submission.status !== "IN_REVIEW" || submission.revision.status !== "IN_REVIEW") {
      throw new DecideListingReviewError("SUBMISSION_NOT_IN_REVIEW");
    }

    if (
      submission.submittedByUserId === reviewer.id ||
      submission.listing.product.creatorProfile.userId === reviewer.id
    ) {
      throw new DecideListingReviewError("REVIEWER_SELF_CONFLICT");
    }

    if (!await hasReviewCapability(tx, reviewer.id, submission.listing.id)) {
      throw new DecideListingReviewError("REVIEWER_PERMISSION_REQUIRED");
    }

    const priorContribution = await tx.listingRevision.findFirst({
      where: { listingId: submission.listing.id, createdByUserId: reviewer.id },
      select: { id: true },
    });
    if (priorContribution) throw new DecideListingReviewError("REVIEWER_SELF_CONFLICT");

    const activeConflict = await tx.listingConflict.findFirst({
      where: {
        listingId: submission.listing.id,
        conflictedUserId: reviewer.id,
        resolvedAt: null,
      },
      select: { id: true },
    });
    if (activeConflict) throw new DecideListingReviewError("REVIEWER_DECLARED_CONFLICT");

    const decidedAt = new Date();
    const updatedSubmission = await tx.listingSubmission.updateMany({
      where: {
        id: submission.id,
        assignedReviewerUserId: reviewer.id,
        status: "IN_REVIEW",
      },
      data: {
        status: parsed.data.outcome === "REQUEST_CHANGES"
          ? "CHANGES_REQUESTED"
          : parsed.data.outcome === "REJECT" ? "REJECTED" : "APPROVED",
      },
    });
    if (updatedSubmission.count !== 1) {
      throw new DecideListingReviewError("DECISION_CONFLICT");
    }

    const revisionStatus = parsed.data.outcome === "REQUEST_CHANGES"
      ? "CHANGES_REQUESTED"
      : parsed.data.outcome === "REJECT" ? "REJECTED" : "APPROVED";
    const updatedRevision = await tx.listingRevision.updateMany({
      where: { id: submission.revision.id, status: "IN_REVIEW" },
      data: { status: revisionStatus },
    });
    if (updatedRevision.count !== 1) {
      throw new DecideListingReviewError("DECISION_CONFLICT");
    }

    if (parsed.data.outcome === "APPROVE") {
      const updatedListing = await tx.listing.updateMany({
        where: { id: submission.listing.id, status: "IN_REVIEW" },
        data: { status: "APPROVED", acceptsInquiries: false },
      });
      if (updatedListing.count !== 1) {
        throw new DecideListingReviewError("DECISION_CONFLICT");
      }
    } else {
      const updatedListing = await tx.listing.updateMany({
        where: { id: submission.listing.id, status: "IN_REVIEW" },
        data: { status: "DRAFT", acceptsInquiries: false },
      });
      if (updatedListing.count !== 1) {
        throw new DecideListingReviewError("DECISION_CONFLICT");
      }
    }

    const decision = await tx.reviewDecision.create({
      data: {
        submissionId: submission.id,
        reviewerUserId: reviewer.id,
        outcome: parsed.data.outcome,
        reasonCode: parsed.data.reasonCode,
        explanation: parsed.data.explanation,
        checklist: parsed.data.checklist
          ? parsed.data.checklist as Prisma.InputJsonObject
          : Prisma.JsonNull,
        policyVersion: REVIEW_POLICY_VERSION,
        createdAt: decidedAt,
      },
      select: { id: true },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: reviewer.id,
        action: "LISTING_REVIEW_DECIDED",
        resourceType: "LISTING_SUBMISSION",
        resourceId: submission.id,
        reason: parsed.data.explanation,
        metadata: {
          decisionId: decision.id,
          listingId: submission.listing.id,
          revisionId: submission.revision.id,
          outcome: parsed.data.outcome,
          reasonCode: parsed.data.reasonCode ?? null,
          policyVersion: REVIEW_POLICY_VERSION,
          decidedAt: decidedAt.toISOString(),
        },
      },
    });

    return {
      decisionId: decision.id,
      submissionId: submission.id,
      outcome: parsed.data.outcome,
      decidedAt,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
