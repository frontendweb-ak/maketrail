import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { assignListingReviewer } from "./assign-listing-reviewer";

describe("assignListingReviewer", () => {
  it("rejects forged actor identity before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      assignListingReviewer(db, "not-a-user", {
        submissionId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reviewerUserId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reason: "Assign this submission for review",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects unapproved assignment fields", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      assignListingReviewer(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        submissionId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reviewerUserId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reason: "Assign this submission for review",
        status: "APPROVED",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });
});
