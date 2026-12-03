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
