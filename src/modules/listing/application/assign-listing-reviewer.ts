import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const assignReviewerSchema = z.object({
  submissionId: z.string().uuid(),
  reviewerUserId: z.string().uuid(),
  reason: z.string().trim().min(10).max(1000),
}).strict();

export class AssignReviewerError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "ASSIGNMENT_PERMISSION_REQUIRED"
      | "ASSIGNOR_UNAVAILABLE"
      | "REVIEWER_UNAVAILABLE"
      | "REVIEWER_PERMISSION_REQUIRED"
      | "SUBMISSION_NOT_ASSIGNABLE"
      | "REVIEWER_SELF_CONFLICT"
      | "REVIEWER_DECLARED_CONFLICT",
  ) {
    super(code);
    this.name = "AssignReviewerError";
  }
}

async function hasCapability(
  tx: Prisma.TransactionClient,
  userId: string,
  capability: "OPERATIONS_ASSIGN_LISTING_REVIEWER" | "REVIEWER_REVIEW_ASSIGNED_SUBMISSION",
  listingId?: string,
): Promise<boolean> {
  const now = new Date();
  const grant = await tx.capabilityGrant.findFirst({
    where: {
      userId,
      capability,
      revokedAt: null,
      AND: [{
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      }],
      OR: [
        { scopeType: "PLATFORM", scopeId: null },
        ...(listingId ? [{ scopeType: "LISTING" as const, scopeId: listingId }] : []),
      ],
    },
    select: { id: true },
  });
  return Boolean(grant);
}

/**
 * Assigns or reassigns a submitted listing to a qualified, conflict-free
 * reviewer. Assignment authority is independent from review authority.
 */
export async function assignListingReviewer(
  db: PrismaClient,
  authenticatedActorUserId: string,
  untrustedInput: unknown,
): Promise<{ submissionId: string; reviewerUserId: string; assignedAt: Date }> {
  const actorId = z.string().uuid().safeParse(authenticatedActorUserId);
  const parsed = assignReviewerSchema.safeParse(untrustedInput);
  if (!actorId.success || !parsed.success) throw new AssignReviewerError("INVALID_INPUT");

  const input = parsed.data;
  return db.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: { id: actorId.data },
      select: { id: true, status: true },
    });
    if (!actor || actor.status !== "ACTIVE") throw new AssignReviewerError("ASSIGNOR_UNAVAILABLE");
    if (!await hasCapability(tx, actor.id, "OPERATIONS_ASSIGN_LISTING_REVIEWER")) {
      throw new AssignReviewerError("ASSIGNMENT_PERMISSION_REQUIRED");
    }

    const reviewer = await tx.user.findUnique({
      where: { id: input.reviewerUserId },
      select: { id: true, status: true },
    });
    if (!reviewer || reviewer.status !== "ACTIVE") {
      throw new AssignReviewerError("REVIEWER_UNAVAILABLE");
    }

    const submission = await tx.listingSubmission.findUnique({
      where: { id: input.submissionId },
      include: {
        listing: { select: { id: true, status: true, product: { select: { creatorProfile: { select: { userId: true } } } } } },
        revision: { select: { id: true, status: true } },
      },
    });
    if (
      !submission ||
      !["SUBMITTED", "IN_REVIEW"].includes(submission.status) ||
      !["SUBMITTED", "IN_REVIEW"].includes(submission.revision.status) ||
      submission.listing.status !== "IN_REVIEW"
    ) {
      throw new AssignReviewerError("SUBMISSION_NOT_ASSIGNABLE");
    }

    if (submission.submittedByUserId === reviewer.id ||
        submission.listing.product.creatorProfile.userId === reviewer.id) {
      throw new AssignReviewerError("REVIEWER_SELF_CONFLICT");
    }

    if (!await hasCapability(tx, reviewer.id, "REVIEWER_REVIEW_ASSIGNED_SUBMISSION", submission.listing.id)) {
      throw new AssignReviewerError("REVIEWER_PERMISSION_REQUIRED");
    }

    const priorContribution = await tx.listingRevision.findFirst({
      where: { listingId: submission.listing.id, createdByUserId: reviewer.id },
      select: { id: true },
    });
    if (priorContribution) throw new AssignReviewerError("REVIEWER_SELF_CONFLICT");

    const activeConflict = await tx.listingConflict.findFirst({
      where: {
        listingId: submission.listing.id,
        conflictedUserId: reviewer.id,
        resolvedAt: null,
      },
      select: { id: true },
    });
    if (activeConflict) throw new AssignReviewerError("REVIEWER_DECLARED_CONFLICT");

    const assignedAt = new Date();
    const updated = await tx.listingSubmission.updateMany({
      where: {
        id: submission.id,
        status: submission.status,
        assignedReviewerUserId: submission.assignedReviewerUserId,
      },
      data: {
        assignedReviewerUserId: reviewer.id,
        assignedAt,
        status: "IN_REVIEW",
      },
    });
    if (updated.count !== 1) throw new AssignReviewerError("SUBMISSION_NOT_ASSIGNABLE");

    const revisionUpdate = await tx.listingRevision.updateMany({
      where: { id: submission.revision.id, status: { in: ["SUBMITTED", "IN_REVIEW"] } },
      data: { status: "IN_REVIEW" },
    });
    if (revisionUpdate.count !== 1) throw new AssignReviewerError("SUBMISSION_NOT_ASSIGNABLE");

    await tx.auditEvent.create({
      data: {
        actorUserId: actor.id,
        action: "LISTING_REVIEWER_ASSIGNED",
        resourceType: "LISTING_SUBMISSION",
        resourceId: submission.id,
        reason: input.reason,
        metadata: {
          listingId: submission.listing.id,
          revisionId: submission.revision.id,
          reviewerUserId: reviewer.id,
          previousReviewerUserId: submission.assignedReviewerUserId,
          assignedAt: assignedAt.toISOString(),
        },
      },
    });

    return { submissionId: submission.id, reviewerUserId: reviewer.id, assignedAt };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
