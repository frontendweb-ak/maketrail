import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { listMyListingStatuses } from "./list-my-listing-statuses";

const creatorId = "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10";

describe("listMyListingStatuses", () => {
  it("rejects invalid authenticated identity before querying", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(listMyListingStatuses(db, "forged")).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("rejects caller-supplied owner and disclosure fields", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(
      listMyListingStatuses(db, creatorId, {
        creatorUserId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        includeInternalNotes: true,
        limit: 10,
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("rejects excessive page size before querying", async () => {
    const findUnique = vi.fn();
    const db = { user: { findUnique } } as unknown as PrismaClient;

    await expect(
      listMyListingStatuses(db, creatorId, { limit: 1000 }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(findUnique).not.toHaveBeenCalled();
  });
});
