import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createListingRevisionAfterChanges } from "./create-listing-revision-after-changes";

describe("createListingRevisionAfterChanges", () => {
  it("rejects invalid principal before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      createListingRevisionAfterChanges(db, "forged-user", {
        listingId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        previousRevisionId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects unapproved revision-control fields", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      createListingRevisionAfterChanges(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        listingId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        previousRevisionId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        revisionNumber: 99,
        status: "APPROVED",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });
});
