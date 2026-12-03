import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { decideListingReview } from "./decide-listing-review";

const reviewerId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const submissionId = "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const listingId = "3f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";

describe("decideListingReview", () => {
  it("rejects invalid reviewer identity before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      decideListingReview(db, "forged", {
        submissionId,
        outcome: "APPROVE",
        explanation: "The submission passed the required review checks.",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("requires an explicit reason code for rejection and change requests", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      decideListingReview(db, reviewerId, {
        submissionId,
        outcome: "REJECT",
        explanation: "The submission does not meet the publishing requirements.",
      }),
    ).rejects.toMatchObject({ code: "DECISION_REASON_REQUIRED" });

    await expect(
      decideListingReview(db, reviewerId, {
        submissionId,
        outcome: "REQUEST_CHANGES",
        explanation: "Please correct the license and compatibility details.",
      }),
    ).rejects.toMatchObject({ code: "DECISION_REASON_REQUIRED" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects client-supplied reviewer and status fields", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      decideListingReview(db, reviewerId, {
        submissionId,
        outcome: "APPROVE",
        explanation: "The submission passed the required review checks.",
        reviewerUserId: reviewerId,
        status: "PUBLISHED",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("requires an active review grant scoped to the exact assigned listing", async () => {
    const tx = {
      user: { findUnique: vi.fn().mockResolvedValue({ id: reviewerId, status: "ACTIVE" }) },
      listingSubmission: { findUnique: vi.fn().mockResolvedValue({
        id: submissionId,
        status: "IN_REVIEW",
        assignedReviewerUserId: reviewerId,
        submittedByUserId: "4f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        listing: {
          id: listingId,
          product: { creatorProfile: { userId: "5f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10" } },
        },
        revision: { id: "6f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", status: "IN_REVIEW" },
      }) },
      capabilityGrant: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const db = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => callback(tx)),
    } as unknown as PrismaClient;

    await expect(decideListingReview(db, reviewerId, {
      submissionId,
      outcome: "APPROVE",
      explanation: "The submission passed the required review checks.",
    })).rejects.toMatchObject({ code: "REVIEWER_PERMISSION_REQUIRED" });

    expect(tx.capabilityGrant.findMany).toHaveBeenCalledWith(expect.objectContaining({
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
