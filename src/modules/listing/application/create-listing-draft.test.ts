import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createListingDraft, CreateListingDraftError } from "./create-listing-draft";

const validUserId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";
const validInput = {
  productName: "Starter Kit",
  categorySlug: "developer-tools",
  listingSlug: "starter-kit",
  content: {},
};

describe("createListingDraft", () => {
  it("rejects an invalid authenticated principal before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      createListingDraft(db, "client-supplied-user", validInput),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects fields outside the listing draft contract", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      createListingDraft(db, validUserId, {
        ...validInput,
        ownerId: "attacker-controlled",
        status: "PUBLISHED",
      }),
    ).rejects.toBeInstanceOf(CreateListingDraftError);

    expect(transaction).not.toHaveBeenCalled();
  });

  it("denies a creator without an active listing capability", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const findUnique = vi.fn().mockResolvedValue({
      id: validUserId,
      status: "ACTIVE",
      creatorProfile: {
        id: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        status: "ACTIVE",
      },
    });
    const categoryFindFirst = vi.fn();
    const tx = {
      user: { findUnique },
      capabilityGrant: { findMany },
      category: { findFirst: categoryFindFirst },
    };
    const db = {
      $transaction: (callback: (client: typeof tx) => Promise<unknown>) => callback(tx),
    } as unknown as PrismaClient;

    await expect(
      createListingDraft(db, validUserId, validInput),
    ).rejects.toMatchObject({ code: "CREATOR_CAPABILITY_REQUIRED" });

    expect(categoryFindFirst).not.toHaveBeenCalled();
  });
});
