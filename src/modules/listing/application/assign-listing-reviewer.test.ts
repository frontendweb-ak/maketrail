import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { assignListingReviewer } from "./assign-listing-reviewer";

const actorId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const reviewerId = "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const submissionId = "3f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const listingId = "4f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const revisionId = "5f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";

describe("assignListingReviewer", () => {
  it("rejects forged actor identity before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      assignListingReviewer(db, "not-a-user", {
        submissionId,
        reviewerUserId: reviewerId,
        reason: "Assign this submission for review",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects unapproved assignment fields", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      assignListingReviewer(db, actorId, {
        submissionId,
        reviewerUserId: reviewerId,
        reason: "Assign this submission for review",
        status: "APPROVED",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("requires reviewer authority scoped to the exact listing", async () => {
    const tx = {
      user: { findUnique: vi.fn() },
      capabilityGrant: { findMany: vi.fn() },
      listingSubmission: { findUnique: vi.fn() },
    };
    tx.user.findUnique
      .mockResolvedValueOnce({ id: actorId, status: "ACTIVE" })
      .mockResolvedValueOnce({ id: reviewerId, status: "ACTIVE" });
    tx.capabilityGrant.findMany
      .mockResolvedValueOnce([{ capability: "OPERATIONS_ASSIGN_LISTING_REVIEWER" }])
      .mockResolvedValueOnce([]);
    tx.listingSubmission.findUnique.mockResolvedValue({
      id: submissionId,
      status: "IN_REVIEW",
      assignedReviewerUserId: null,
      submittedByUserId: "6f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
      listing: {
        id: listingId,
        status: "IN_REVIEW",
        product: { creatorProfile: { userId: "8f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10" } },
      },
      revision: { id: revisionId, status: "IN_REVIEW" },
    });
    const db = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => callback(tx)),
    } as unknown as PrismaClient;

    await expect(assignListingReviewer(db, actorId, {
      submissionId,
      reviewerUserId: reviewerId,
      reason: "Assign this submission for review",
    })).rejects.toMatchObject({ code: "REVIEWER_PERMISSION_REQUIRED" });

    expect(tx.capabilityGrant.findMany).toHaveBeenNthCalledWith(2, expect.objectContaining({
      where: expect.objectContaining({
        userId: reviewerId,
        capability: { in: ["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"] },
        revokedAt: null,
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: expect.any(Date) } }] }],
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "LISTING", scopeId: listingId },
        ],
      }),
    }));
  });
});
