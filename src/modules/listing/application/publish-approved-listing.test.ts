import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { publishApprovedListing } from "./publish-approved-listing";

const publisherId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const listingId = "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const revisionId = "3f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";

describe("publishApprovedListing", () => {
  it("rejects invalid publisher identity before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      publishApprovedListing(db, "forged", {
        listingId,
        revisionId,
        reason: "Publish the approved developer tool listing",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects client-supplied publication state", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      publishApprovedListing(db, publisherId, {
        listingId,
        revisionId,
        reason: "Publish the approved developer tool listing",
        status: "PUBLISHED",
        acceptsInquiries: true,
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("requires an active publisher grant scoped to the exact listing", async () => {
    const tx = {
      user: { findUnique: vi.fn().mockResolvedValue({ id: publisherId, status: "ACTIVE" }) },
      capabilityGrant: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const db = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => callback(tx)),
    } as unknown as PrismaClient;

    await expect(publishApprovedListing(db, publisherId, {
      listingId,
      revisionId,
      reason: "Publish the approved developer tool listing",
    })).rejects.toMatchObject({ code: "PUBLISH_PERMISSION_REQUIRED" });

    expect(tx.capabilityGrant.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        userId: publisherId,
        capability: { in: ["PUBLISHER_PUBLISH_APPROVED_REVISION"] },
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
