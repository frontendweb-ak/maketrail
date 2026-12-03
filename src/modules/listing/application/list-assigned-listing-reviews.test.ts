import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { listAssignedListingReviews } from "./list-assigned-listing-reviews";

describe("listAssignedListingReviews", () => {
  it("rejects invalid reviewer identity before querying", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(listAssignedListingReviews(db, "forged")).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("rejects invalid pagination input before querying", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(
      listAssignedListingReviews(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        limit: 500,
        includeUnassigned: true,
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("returns only assigned listings covered by an active platform or exact listing grant", async () => {
    const reviewerId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
    const listingId = "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
    const submissionId = "3f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
    const tx = {
      user: {
        findUnique: vi.fn().mockResolvedValue({ id: reviewerId, status: "ACTIVE" }),
      },
      listingSubmission: {
        findMany: vi.fn().mockResolvedValue([{
          id: submissionId,
          submittedAt: new Date("2026-12-03T10:00:00.000Z"),
          assignedAt: new Date("2026-12-03T10:05:00.000Z"),
          listing: {
            id: listingId,
            slug: "approved-tool",
            product: {
              name: "Developer Tool",
              creatorProfile: { publicName: "Creator" },
            },
            category: { name: "Developer Tools", slug: "developer-tools" },
          },
          revision: {
            id: "4f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
            revisionNumber: 1,
            submittedAt: new Date("2026-12-03T10:00:00.000Z"),
            content: {},
            rightsDeclaration: null,
            rightsEvidence: [],
          },
          submittedByUserId: "5f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        }]),
      },
      capabilityGrant: {
        findMany: vi.fn().mockResolvedValue([{
          capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION",
          scopeType: "LISTING",
          scopeId: listingId,
        }]),
      },
      listingConflict: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const db = tx as unknown as PrismaClient;

    const result = await listAssignedListingReviews(db, reviewerId);

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe(submissionId);
    expect(tx.capabilityGrant.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        userId: reviewerId,
        capability: { in: ["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"] },
        revokedAt: null,
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "LISTING", scopeId: listingId },
        ],
      }),
      select: { capability: true, scopeType: true, scopeId: true },
    }));
  });

  it("does not trust caller-supplied reviewer identifiers", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(
      listAssignedListingReviews(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        reviewerUserId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(findUnique).not.toHaveBeenCalled();
  });
});
