import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import {
  getPublicListingBySlug,
  listPublicListings,
} from "./public-listings";

describe("public listing read models", () => {
  it("rejects malformed catalog filters before querying", async () => {
    const findMany = vi.fn();
    const db = { listing: { findMany } } as unknown as PrismaClient;

    await expect(listPublicListings(db, {
      limit: 500,
      creatorUserId: "forged",
    })).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findMany).not.toHaveBeenCalled();
  });

  it("rejects malformed public slugs before querying", async () => {
    const findFirst = vi.fn();
    const db = { listing: { findFirst } } as unknown as PrismaClient;

    await expect(getPublicListingBySlug(db, "../private-draft"))
      .rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findFirst).not.toHaveBeenCalled();
  });

  it("returns the same unavailable result for an unknown or non-public slug", async () => {
    const findFirst = vi.fn().mockResolvedValue(null);
    const db = { listing: { findFirst } } as unknown as PrismaClient;

    await expect(getPublicListingBySlug(db, "not-public-product")).resolves.toBeNull();
    expect(findFirst).toHaveBeenCalledOnce();
  });

  it("does not accept caller-supplied publication or identity state", async () => {
    const findMany = vi.fn();
    const db = { listing: { findMany } } as unknown as PrismaClient;

    await expect(listPublicListings(db, {
      status: "PUBLISHED",
      creatorId: "forged",
      includePrivate: true,
    })).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findMany).not.toHaveBeenCalled();
  });
});
