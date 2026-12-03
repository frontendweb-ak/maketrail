import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { saveListingDraft } from "./save-listing-draft";

const userId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const profileId = "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const listingId = "3f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const revisionId = "4f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const expectedUpdatedAt = "2026-12-03T10:00:00.000Z";

const validInput = {
  listingId,
  revisionId,
  expectedUpdatedAt,
  content: { summary: "Updated summary" },
};

describe("saveListingDraft", () => {
  it("rejects an invalid principal before opening a transaction", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      saveListingDraft(db, "forged-user", validInput),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects client-supplied workflow or ownership fields", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      saveListingDraft(db, userId, {
        ...validInput,
        status: "PUBLISHED",
        creatorId: userId,
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects stale draft writes instead of overwriting newer content", async () => {
    const updateMany = vi.fn();
    const tx = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: userId,
          status: "ACTIVE",
          creatorProfile: { id: profileId, status: "ACTIVE" },
        }),
      },
      capabilityGrant: {
        findMany: vi.fn().mockResolvedValue([{ capability: "CREATOR_MANAGE_OWN_LISTING" }]),
      },
      listing: {
        findFirst: vi.fn().mockResolvedValue({ id: listingId }),
      },
      listingRevision: {
        findFirst: vi.fn().mockResolvedValue({
          id: revisionId,
          updatedAt: new Date("2026-12-03T10:00:01.000Z"),
        }),
        updateMany,
      },
    };
    const db = {
      $transaction: (callback: (client: typeof tx) => Promise<unknown>) => callback(tx),
    } as unknown as PrismaClient;

    await expect(
      saveListingDraft(db, userId, validInput),
    ).rejects.toMatchObject({ code: "DRAFT_CHANGED" });

    expect(updateMany).not.toHaveBeenCalled();
  });
});
