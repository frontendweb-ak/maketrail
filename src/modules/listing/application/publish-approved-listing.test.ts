import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { publishApprovedListing } from "./publish-approved-listing";

describe("publishApprovedListing", () => {
  it("rejects invalid publisher identity before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      publishApprovedListing(db, "forged", {
        listingId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        revisionId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reason: "Publish the approved developer tool listing",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects client-supplied publication state", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      publishApprovedListing(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        listingId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        revisionId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        reason: "Publish the approved developer tool listing",
        status: "PUBLISHED",
        acceptsInquiries: true,
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(transaction).not.toHaveBeenCalled();
  });
});
